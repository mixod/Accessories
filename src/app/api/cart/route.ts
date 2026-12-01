import { apiUser } from "@/lib/auth";
import { failure, success } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { cartSchema } from "@/lib/validation";

export async function GET() {
  const access = await apiUser();
  if (!access.user) return access.response;
  const cart = await prisma.cart.findUnique({
    where: { userId: access.user.id },
    include: { items: { include: { product: { include: { category: true } } }, orderBy: { createdAt: "desc" } } },
  });
  const items = (cart?.items ?? []).map(({ product, ...item }) => ({
    ...item,
    product: {
      id: product.id, name: product.name, imageUrl: product.imageUrl,
      price: product.discountPrice?.toString() ?? product.price.toString(),
      originalPrice: product.price.toString(), stock: product.stock,
    },
  }));
  return success({ items, subtotal: items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0) });
}

export async function POST(request: Request) {
  const access = await apiUser();
  if (!access.user) return access.response;
  const parsed = cartSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return failure("Choose a valid product quantity.");
  const { productId, quantity } = parsed.data;
  const result = await prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({ where: { id: productId } });
    if (!product) throw new Error("PRODUCT_NOT_FOUND");
    const cart = await tx.cart.upsert({ where: { userId: access.user!.id }, create: { userId: access.user!.id }, update: {} });
    const existing = await tx.cartItem.findUnique({ where: { cartId_productId: { cartId: cart.id, productId } } });
    const nextQuantity = (existing?.quantity ?? 0) + quantity;
    if (nextQuantity > product.stock) throw new Error("INSUFFICIENT_STOCK");
    if (existing) return tx.cartItem.update({ where: { id: existing.id }, data: { quantity: nextQuantity } });
    return tx.cartItem.create({ data: { cartId: cart.id, productId, quantity } });
  }).catch((error: unknown) => error);
  if (result instanceof Error) {
    if (result.message === "PRODUCT_NOT_FOUND") return failure("Product not found.", 404);
    if (result.message === "INSUFFICIENT_STOCK") return failure("The requested quantity is not available.", 409);
    throw result;
  }
  return success(result, 201);
}
