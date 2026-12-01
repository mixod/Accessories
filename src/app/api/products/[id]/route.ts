import { apiUser } from "@/lib/auth";
import { failure, success } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { productSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id }, include: { category: true } });
  return product ? success(product) : failure("Product not found.", 404);
}

export async function PUT(request: Request, { params }: RouteContext) {
  const access = await apiUser(true);
  if (!access.user) return access.response;
  const { id } = await params;
  const parsed = productSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return failure(parsed.error.issues[0]?.message ?? "Invalid product details.");
  const data = parsed.data;
  try {
    const product = await prisma.product.update({
      where: { id },
      data: {
        ...data,
        price: data.price.toFixed(2),
        discountPrice: data.discountPrice == null ? null : data.discountPrice.toFixed(2),
        slug: `${slugify(data.name)}-${id.slice(-6)}`,
      },
    });
    return success(product);
  } catch {
    return failure("Product not found.", 404);
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const access = await apiUser(true);
  if (!access.user) return access.response;
  const { id } = await params;
  try {
    await prisma.product.delete({ where: { id } });
    return success({ message: "Product deleted." });
  } catch {
    return failure("Product could not be deleted. It may be part of an order.", 409);
  }
}
