import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";
import { productCreateSchema, arraysToJson } from "@/lib/productSchema";
import { saveProductImage, saveProductGlb } from "@/lib/productImage";

// POST /api/admin/products — create a new product.
// Accepts either application/json (no image) or multipart/form-data
// with an optional "image" file. The JSON payload key is "data".
export async function POST(request) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;
  const session = guard.session;

  const contentType = request.headers.get("content-type") || "";
  let raw;
  let imageFile = null;
  let glbFile = null;

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    const dataStr = form.get("data");
    if (!dataStr) {
      return NextResponse.json({ error: "Missing form field `data`." }, { status: 400 });
    }
    try {
      raw = JSON.parse(String(dataStr));
    } catch {
      return NextResponse.json({ error: "`data` is not valid JSON." }, { status: 400 });
    }
    imageFile = form.get("image");
    glbFile = form.get("glb");
  } else {
    raw = await request.json().catch(() => null);
  }

  const parsed = productCreateSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid product data" },
      { status: 400 }
    );
  }

  const exists = await prisma.product.findUnique({ where: { slug: parsed.data.slug } });
  if (exists) {
    return NextResponse.json(
      { error: `A product with slug "${parsed.data.slug}" already exists.` },
      { status: 409 }
    );
  }

  let previewSrc = parsed.data.previewSrc ?? null;
  let glbSrc = parsed.data.glbSrc ?? null;
  try {
    if (imageFile) {
      const url = await saveProductImage(imageFile, parsed.data.slug);
      if (url) previewSrc = url;
    }
    if (glbFile) {
      const url = await saveProductGlb(glbFile, parsed.data.slug);
      if (url) glbSrc = url;
    }
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }

  const dataJson = arraysToJson(parsed.data);
  const initialStock = parsed.data.stock;

  const product = await prisma.$transaction(async (tx) => {
    const p = await tx.product.create({
      data: { ...dataJson, previewSrc, glbSrc },
      select: { id: true, slug: true, stock: true, name: true },
    });
    if (initialStock > 0) {
      await tx.stockMovement.create({
        data: {
          productId: p.id,
          delta: initialStock,
          before: 0,
          after: initialStock,
          reason: "INITIAL_SEED",
          userId: session.user.id,
          note: "Created via admin panel",
        },
      });
    }
    return p;
  });

  return NextResponse.json({ product }, { status: 201 });
}
