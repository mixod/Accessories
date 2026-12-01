import { apiUser } from "@/lib/auth";
import { failure, success } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { productSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const search = params.get("search")?.trim();
  const category = params.get("category");
  const products = await prisma.product.findMany({
    where: {
      ...(search ? { OR: [{ name: { contains: search, mode: "insensitive" } }, { description: { contains: search, mode: "insensitive" } }] } : {}),
      ...(category ? { category: { slug: category } } : {}),
    },
    include: { category: { select: { id: true, name: true, slug: true } } },
    orderBy: { createdAt: "desc" },
  });
  return success(products);
}

export async function POST(request: Request) {
  const access = await apiUser(true);
  if (!access.user) return access.response;
  const parsed = productSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return failure(parsed.error.issues[0]?.message ?? "Invalid product details.");
  const data = parsed.data;
  const product = await prisma.product.create({
    data: {
      ...data,
      price: data.price.toFixed(2),
      discountPrice: data.discountPrice == null ? null : data.discountPrice.toFixed(2),
      slug: `${slugify(data.name)}-${Date.now().toString(36)}`,
    },
  });
  return success(product, 201);
}
