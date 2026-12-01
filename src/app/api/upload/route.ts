import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { apiUser } from "@/lib/auth";
import { failure, success } from "@/lib/http";

const allowedTypes: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};
const maxBytes = 5 * 1024 * 1024;

export async function POST(request: Request) {
  const access = await apiUser(true);
  if (!access.user) return access.response;
  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) return failure("Choose an image file.");
  const extension = allowedTypes[file.type];
  if (!extension || file.size === 0 || file.size > maxBytes) {
    return failure("Upload a JPG, PNG, or WebP image smaller than 5 MB.");
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  // Do not trust the browser-provided MIME type without checking the file signature.
  const isJpeg = extension === ".jpg" && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = extension === ".png" && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isWebp = extension === ".webp" && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
  if (!isJpeg && !isPng && !isWebp) return failure("The uploaded file content does not match a supported image format.");
  const directory = path.join(process.cwd(), "public", "uploads");
  await mkdir(directory, { recursive: true });
  const fileName = `${randomUUID()}${extension}`;
  await writeFile(path.join(process.cwd(), "public", "uploads", fileName), bytes, { flag: "wx" });
  return success({ imageUrl: `/uploads/${fileName}` }, 201);
}
