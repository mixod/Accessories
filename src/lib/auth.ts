import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export type SessionData = { userId?: string };

function getOptions() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters.");
  }
  //gg
  return {
    cookieName: "accessories_hub_session",
    password: secret,
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    },
  };
}

export async function getSession() {
  return getIronSession<SessionData>(await cookies(), getOptions());
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session.userId) return null;
  // Keep the cookie minimal and read the current role from the database on each request.
  return prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, role: true },
  });
}

export async function requireUser(admin = false) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (admin && user.role !== "ADMIN") redirect("/");
  return user;
}

export async function apiUser(admin = false) {
  const user = await getCurrentUser();
  if (!user)
    return {
      user: null,
      response: Response.json(
        { success: false, error: "Authentication required." },
        { status: 401 },
      ),
    };
  if (admin && user.role !== "ADMIN")
    return {
      user: null,
      response: Response.json(
        { success: false, error: "Administrator access required." },
        { status: 403 },
      ),
    };
  return { user, response: null };
}
