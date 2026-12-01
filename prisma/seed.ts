import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import { slugify } from "../src/lib/utils";

const prisma = new PrismaClient();

const categories = [
  ["Watches", "Timeless watches for every occasion."],
  ["Sunglasses", "Modern frames with everyday UV protection."],
  ["Bags", "Thoughtfully designed bags for life on the go."],
  ["Wallets", "Slim, practical wallets made to last."],
  ["Jewelry", "Finishing touches with a little sparkle."],
  ["Belts", "Versatile essentials for a polished look."],
  ["Mobile Accessories", "Useful, stylish accessories for your devices."],
  ["Fashion Accessories", "Small details that make a big difference."],
] as const;

const products = [
  ["The Meridian Watch", "A clean, brushed steel watch with a reliable quartz movement and an easy-to-read dial.", 12999, 9999, 18, "Watches", "1523275335684-37898b6baf30"],
  ["Noir Frame Sunglasses", "Lightweight acetate frames with polarized lenses for bright days and late afternoons.", 5999, null, 25, "Sunglasses", "1511499767150-a48a237f0083"],
  ["Weekender Canvas Tote", "A spacious, durable canvas carryall with a secure interior pocket.", 6999, 5499, 12, "Bags", "1584917865442-de89df76afd3"],
  ["Classic Leather Wallet", "A refined everyday wallet with six card slots and a slim profile.", 4499, null, 31, "Wallets", "1627123424574-724758594e93"],
  ["Golden Hour Hoops", "Minimal gold-tone hoops with a comfortable, lightweight finish.", 3299, 2599, 20, "Jewelry", "1611652022419-a9419f74343d"],
  ["Everyday Leather Belt", "A versatile leather belt with a softly brushed buckle.", 4999, null, 16, "Belts", "1664286074176-5206ee5dc878"],
  ["Magnetic Phone Stand", "A compact magnetic stand designed for hands-free viewing at home or work.", 2299, 1899, 40, "Mobile Accessories", "1592750475338-74b7b21085ab"],
  ["Silk Touch Scarf", "A soft, color-rich scarf that layers beautifully through every season.", 3999, null, 22, "Fashion Accessories", "1601924994987-69e26d50dc26"],
  ["Contour Dial Watch", "A slim watch with a midnight dial, polished details, and an adjustable band.", 15999, 12999, 9, "Watches", "1524805444758-089113d48a6d"],
  ["Tortoise Shell Shades", "Classic tortoise-shell frames with comfortable nose pads and UV400 lenses.", 6499, null, 14, "Sunglasses", "1508296695146-257a814070b4"],
  ["City Crossbody Bag", "A hands-free crossbody with an adjustable strap and organized compartments.", 8999, 7499, 11, "Bags", "1548036328-c9fa89d128fa"],
  ["Softgrain Card Holder", "A compact leather card holder with a central cash pocket.", 2999, null, 28, "Wallets", "1622560480654-d96214fdc887"],
  ["Everyday Chain Bracelet", "A delicate, water-resistant chain bracelet for understated daily wear.", 3799, 3299, 17, "Jewelry", "1617038220319-276d3cfab638"],
  ["Reversible Signature Belt", "Two versatile finishes in one reversible belt with a polished metal buckle.", 5999, null, 13, "Belts", "1605100804763-247f67b3557e"],
  ["Braided USB-C Cable", "A durable, fast-charging cable with a woven exterior and reinforced ends.", 1299, null, 50, "Mobile Accessories", "1572721546624-05bf65ad7679"],
  ["Minimalist Hair Claw Set", "A set of three strong-hold clips in easy-to-style neutral colors.", 1499, 1199, 36, "Fashion Accessories", "1744177762258-c98418b7a4eb"],
] as const;

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword || adminPassword.length < 12) {
    throw new Error("Set SEED_ADMIN_EMAIL and a SEED_ADMIN_PASSWORD of at least 12 characters before seeding.");
  }

  for (const [name, description] of categories) {
    await prisma.category.upsert({
      where: { slug: slugify(name) },
      update: { name, description },
      create: { name, slug: slugify(name), description },
    });
  }

  for (const [name, description, price, discountPrice, stock, categoryName, photoId] of products) {
    const category = await prisma.category.findUniqueOrThrow({ where: { slug: slugify(categoryName) } });
    const slug = slugify(name);
    const imageUrl = `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=900&q=85`;
    await prisma.product.upsert({
      where: { slug },
      update: { description, price, discountPrice, categoryId: category.id, imageUrl },
      create: {
        name, slug, description, price, discountPrice, stock, categoryId: category.id,
        imageUrl,
      },
    });
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: "Accessories Store Admin", passwordHash, role: UserRole.ADMIN },
    create: { name: "Accessories Store Admin", email: adminEmail, passwordHash, role: UserRole.ADMIN },
  });
  console.log("Seed complete: categories, sample products, and administrator are ready.");
}

main()
  .catch((error: unknown) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
