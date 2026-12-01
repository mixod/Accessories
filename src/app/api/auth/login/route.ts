import bcrypt from "bcryptjs";
import { getSession } from "@/lib/auth";
import { failure, success } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return failure("Enter a valid email and password.");

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return failure("Email or password is incorrect.", 401);
  }
  const session = await getSession();
  session.userId = user.id;
  await session.save();
  return success({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}
