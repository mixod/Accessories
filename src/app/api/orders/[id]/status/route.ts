import { apiUser } from "@/lib/auth";
import { failure, success } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { statusSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const access = await apiUser(true);
  if (!access.user) return access.response;
  const { id } = await params;
  const parsed = statusSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return failure("Choose a valid order status.");
  try {
    return success(await prisma.order.update({ where: { id }, data: { status: parsed.data.status } }));
  } catch {
    return failure("Order not found.", 404);
  }
}
