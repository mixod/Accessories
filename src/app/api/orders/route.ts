import { Prisma } from "@prisma/client";
import { apiUser } from "@/lib/auth";
import { failure, success } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/utils";
import { checkoutSchema } from "@/lib/validation";

export async function GET() {
  const access = await apiUser();
  if (!access.user) return access.response;
  const orders = await prisma.order.findMany({
    where: access.user.role === "ADMIN" ? {} : { userId: access.user.id },
    include: { user: { select: { name: true, email: true } }, items: true },
    orderBy: { createdAt: "desc" },
  });
  return success(orders);
}

export async function POST(request: Request) {
  const access = await apiUser();
  if (!access.user) return access.response;
  const parsed = checkoutSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return failure(parsed.error.issues[0]?.message ?? "Complete all delivery details.");
  const data = parsed.data;
  try {
    // Order creation, stock changes, and cart clearing must succeed or roll back together.
    const order = await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({
        where: { userId: access.user!.id },
        include: { items: { include: { product: true } } },
      });
      if (!cart?.items.length) throw new Error("CART_EMPTY");

      const items = cart.items.map((item) => {
        if (item.quantity > item.product.stock) throw new Error("INSUFFICIENT_STOCK");
        const unitPrice = item.product.discountPrice ?? item.product.price;
        const lineTotal = new Prisma.Decimal(unitPrice).mul(item.quantity);
        return { item, unitPrice, lineTotal };
      });
      const subtotal = items.reduce((sum, line) => sum.add(line.lineTotal), new Prisma.Decimal(0));
      const shippingFee = subtotal.greaterThanOrEqualTo(FREE_SHIPPING_THRESHOLD)
        ? new Prisma.Decimal(0)
        : new Prisma.Decimal(SHIPPING_FEE);
      const created = await tx.order.create({
        data: {
          userId: access.user!.id,
          subtotal,
          shippingFee,
          total: subtotal.add(shippingFee),
          fullName: data.fullName,
          phone: data.phone,
          email: data.email,
          address: data.address,
          city: data.city,
          postalCode: data.postalCode || null,
          paymentMethod: "COD",
          items: {
            create: items.map(({ item, unitPrice, lineTotal }) => ({
              productId: item.productId,
              productName: item.product.name,
              productImage: item.product.imageUrl,
              unitPrice,
              quantity: item.quantity,
              lineTotal,
            })),
          },
        },
        select: { id: true, total: true, status: true, createdAt: true },
      });

      for (const { item } of items) {
        // The conditional decrement catches stock consumed by a concurrent checkout.
        const updated = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (updated.count !== 1) throw new Error("INSUFFICIENT_STOCK");
      }
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      return created;
    });
    return success(order, 201);
  } catch (error) {
    if (error instanceof Error && error.message === "CART_EMPTY") return failure("Your cart is empty.", 400);
    if (error instanceof Error && error.message === "INSUFFICIENT_STOCK") return failure("One or more items no longer have enough stock. Refresh your cart.", 409);
    throw error;
  }
}
