import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminGuard";
import { productCreateSchema, arraysToJson } from "@/lib/productSchema";
import { saveProductImage, saveProductGlb } from "@/lib/productImage";

const updateSchema = productCreateSchema.partial();

// PATCH /api/admin/products/[slug] — update fields and/or replace image.
export async function PATCH(request, { params }) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;

  const { slug } = await params;
  const existing = await prisma.product.findUnique({ where: { slug } });
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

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

  // Don't allow stock to be silently changed through PATCH (use the stock route).
  if (raw && "stock" in raw) delete raw.stock;

  const parsed = updateSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid product data" },
      { status: 400 }
    );
  }

  let previewSrc;
  let glbSrc;
  try {
    if (imageFile) {
      const url = await saveProductImage(imageFile, parsed.data.slug ?? slug);
      if (url) previewSrc = url;
    } else if (parsed.data.previewSrc !== undefined) {
      previewSrc = parsed.data.previewSrc;
    }
    if (glbFile) {
      const url = await saveProductGlb(glbFile, parsed.data.slug ?? slug);
      if (url) glbSrc = url;
    } else if (parsed.data.glbSrc !== undefined) {
      glbSrc = parsed.data.glbSrc;
    }
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }

  // Reject slug change if it would collide with another product.
  if (parsed.data.slug && parsed.data.slug !== slug) {
    const conflict = await prisma.product.findUnique({
      where: { slug: parsed.data.slug },
    });
    if (conflict) {
      return NextResponse.json(
        { error: `Slug "${parsed.data.slug}" is taken.` },
        { status: 409 }
      );
    }
  }

  const updateData = arraysToJson(parsed.data);
  if (previewSrc !== undefined) updateData.previewSrc = previewSrc;
  if (glbSrc !== undefined) updateData.glbSrc = glbSrc;

  const product = await prisma.product.update({
    where: { slug },
    data: updateData,
    select: { id: true, slug: true, name: true, stock: true, active: true },
  });
  return NextResponse.json({ product });
}

// DELETE /api/admin/products/[slug] — soft delete (active=false).
export async function DELETE(request, { params }) {
  const guard = await requireAdmin();
  if (guard.response) return guard.response;
  const { slug } = await params;
  const existing = await prisma.product.findUnique({ where: { slug } });
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  await prisma.product.update({
    where: { slug },
    data: { active: false },
  });
  return NextResponse.json({ ok: true });
}
