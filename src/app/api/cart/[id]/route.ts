import { apiUser } from "@/lib/auth";
import { failure, success } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: RouteContext) {
  const access = await apiUser();
  if (!access.user) return access.response;
  const { id } = await params;
  const parsed = z.object({ quantity: z.coerce.number().int().min(1).max(99) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return failure("Choose a quantity between 1 and 99.");
  const item = await prisma.cartItem.findFirst({
    where: { id, cart: { userId: access.user.id } },
    include: { product: true },
  });
  if (!item) return failure("Cart item not found.", 404);
  if (parsed.data.quantity > item.product.stock) return failure("The requested quantity is not available.", 409);
  return success(await prisma.cartItem.update({ where: { id }, data: { quantity: parsed.data.quantity } }));
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const access = await apiUser();
  if (!access.user) return access.response;
  const { id } = await params;
  const item = await prisma.cartItem.findFirst({ where: { id, cart: { userId: access.user.id } }, select: { id: true } });
  if (!item) return failure("Cart item not found.", 404);
  await prisma.cartItem.delete({ where: { id } });
  return success({ message: "Item removed." });
}
