import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const ALLOWED = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

// Saves an uploaded File to public/uploads/products/<slug>-<ts>.<ext>
// and returns the public URL path. Returns null when no file was provided.
export async function saveProductImage(file, slug) {
  if (!file || typeof file.arrayBuffer !== "function") return null;
  if (!file.size || file.size === 0) return null;
  if (file.size > MAX_BYTES) {
    throw new Error(`Image too large (max ${MAX_BYTES / 1024 / 1024} MB).`);
  }
  const ext = ALLOWED[file.type];
  if (!ext) throw new Error("Image must be PNG, JPEG, or WebP.");

  const dir = path.join(process.cwd(), "public", "uploads", "products");
  await mkdir(dir, { recursive: true });
  const filename = `${slug}-${Date.now()}.${ext}`;
  const filepath = path.join(dir, filename);
  const buf = Buffer.from(await file.arrayBuffer());
  await writeFile(filepath, buf);
  return `/uploads/products/${filename}`;
}
