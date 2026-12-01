import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(72),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(5000),
  price: z.coerce.number().positive().max(99999999),
  discountPrice: z.preprocess((value) => value === "" || value == null ? null : value, z.coerce.number().positive().nullable()),
  stock: z.coerce.number().int().min(0).max(100000),
  imageUrl: z.string().trim().min(1),
  categoryId: z.string().min(1),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).optional(),
});

export const cartSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(99).default(1),
});

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(30),
  email: z.string().trim().email(),
  address: z.string().trim().min(8).max(500),
  city: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().max(20).optional().or(z.literal("")),
});

export const statusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]),
});
