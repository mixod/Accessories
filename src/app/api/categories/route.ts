import { apiUser } from "@/lib/auth";
import { failure, success } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { categorySchema } from "@/lib/validation";

export async function GET() {
  return success(await prisma.category.findMany({ orderBy: { name: "asc" } }));
}

export async function POST(request: Request) {
  const access = await apiUser(true);
  if (!access.user) return access.response;
  const parsed = categorySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return failure("Enter a valid category name.");
  const data = parsed.data;
  try {
    return success(await prisma.category.create({
      data: { ...data, slug: slugify(data.name) },
    }), 201);
  } catch {
    return failure("A category with this name already exists.", 409);
  }
}
