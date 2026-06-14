import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const IMAGE_TYPES = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const IMAGE_MAX = 2 * 1024 * 1024; // 2 MB

const GLB_TYPES = new Set([
  "model/gltf-binary",
  "application/octet-stream", // browsers often report this for .glb
  "",                          // and sometimes nothing
]);
const GLB_MAX = 10 * 1024 * 1024; // 10 MB

async function saveAsset(file, slug, { ext, dirName }) {
  const dir = path.join(process.cwd(), "public", "uploads", dirName);
  await mkdir(dir, { recursive: true });
  const filename = `${slug}-${Date.now()}.${ext}`;
  await writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));
  return `/uploads/${dirName}/${filename}`;
}

// Saves an uploaded image File to public/uploads/products/ and returns the
// public URL path. Returns null when no file was provided.
export async function saveProductImage(file, slug) {
  if (!file || typeof file.arrayBuffer !== "function") return null;
  if (!file.size || file.size === 0) return null;
  if (file.size > IMAGE_MAX) {
    throw new Error(`Image too large (max ${IMAGE_MAX / 1024 / 1024} MB).`);
  }
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new Error("Image must be PNG, JPEG, or WebP.");
  return saveAsset(file, slug, { ext, dirName: "products" });
}

// Saves an uploaded .glb model File to public/uploads/models/ and returns the
// public URL path. Returns null when no file was provided.
export async function saveProductGlb(file, slug) {
  if (!file || typeof file.arrayBuffer !== "function") return null;
  if (!file.size || file.size === 0) return null;
  if (file.size > GLB_MAX) {
    throw new Error(`Model too large (max ${GLB_MAX / 1024 / 1024} MB).`);
  }
  // Browsers don't always set a mime for .glb — also check the extension.
  const name = (file.name || "").toLowerCase();
  if (!GLB_TYPES.has(file.type) || !name.endsWith(".glb")) {
    if (!name.endsWith(".glb")) {
      throw new Error("Model must be a .glb file.");
    }
  }
  return saveAsset(file, slug, { ext: "glb", dirName: "models" });
}
