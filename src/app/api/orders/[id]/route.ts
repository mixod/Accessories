import { apiUser } from "@/lib/auth";
import { failure, success } from "@/lib/http";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const access = await apiUser();
  if (!access.user) return access.response;
  const { id } = await params;
  const order = await prisma.order.findFirst({
    where: { id, ...(access.user.role === "ADMIN" ? {} : { userId: access.user.id }) },
    include: { items: true, user: { select: { name: true, email: true } } },
  });
  return order ? success(order) : failure("Order not found.", 404);
}
