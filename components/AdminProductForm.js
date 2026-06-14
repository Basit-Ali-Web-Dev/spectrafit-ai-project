"use client";

/* eslint-disable @next/next/no-img-element -- product image preview is a user-uploaded asset. */

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Boxes as Boxes3, Plus, Save, Trash2, Upload, X } from "lucide-react";
import FrameThumbnail from "./FrameThumbnail";

const CATEGORIES = ["Sunglasses", "Optical", "Fashion", "Sport"];
const FACE_SHAPES = ["Oval", "Round", "Square", "Heart", "Oblong", "Diamond"];

function slugify(s) {
  return (s || "")
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export default function AdminProductForm({ mode = "new", initial = null }) {
  const router = useRouter();
  const isEdit = mode === "edit";

  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(initial?.price ?? "");
  const [category, setCategory] = useState(initial?.category ?? CATEGORIES[0]);
  const [tag, setTag] = useState(initial?.tag ?? "");

  const [styleFamily, setStyleFamily] = useState(initial?.styleFamily ?? "");
  const [frameShape, setFrameShape] = useState(initial?.frameShape ?? "");
  const [lensType, setLensType] = useState(initial?.lensType ?? "");
  const [material, setMaterial] = useState(initial?.material ?? "");
  const [fit, setFit] = useState(initial?.fit ?? "");
  const [bridgeFit, setBridgeFit] = useState(initial?.bridgeFit ?? "");

  const [bestFaceShapes, setBestFaceShapes] = useState(initial?.bestFaceShapes ?? []);
  const [occasions, setOccasions] = useState(initial?.occasions ?? []);
  const [styleKeywords, setStyleKeywords] = useState(initial?.styleKeywords ?? []);

  const [recommendationSummary, setRecommendationSummary] = useState(
    initial?.recommendationSummary ?? ""
  );
  const [trendScore, setTrendScore] = useState(initial?.trendScore ?? 50);
  const [stock, setStock] = useState(initial?.stock ?? 10);
  const [active, setActive] = useState(initial?.active ?? true);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  const [glbFile, setGlbFile] = useState(null);
  const [glbName, setGlbName] = useState(null);
  const glbInputRef = useRef(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const onNameChange = (v) => {
    setName(v);
    if (!slugTouched && !isEdit) setSlug(slugify(v));
  };

  const onImagePick = (file) => {
    if (!file) {
      setImageFile(null);
      setImagePreview(null);
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const onGlbPick = (file) => {
    if (!file) {
      setGlbFile(null);
      setGlbName(null);
      return;
    }
    if (!file.name.toLowerCase().endsWith(".glb")) {
      setError("3D model must be a .glb file.");
      return;
    }
    setError("");
    setGlbFile(file);
    setGlbName(file.name);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const payload = {
      slug,
      name,
      description,
      price: Number(price),
      category,
      tag: tag.trim() || null,
      styleFamily: styleFamily.trim() || null,
      frameShape: frameShape.trim() || null,
      lensType: lensType.trim() || null,
      material: material.trim() || null,
      fit: fit.trim() || null,
      bridgeFit: bridgeFit.trim() || null,
      bestFaceShapes,
      occasions,
      styleKeywords,
      recommendationSummary: recommendationSummary.trim() || null,
      trendScore: Number(trendScore),
      active,
      // stock only set on create
      ...(isEdit ? {} : { stock: Number(stock) }),
    };

    setSubmitting(true);
    let res;
    if (imageFile || glbFile) {
      const form = new FormData();
      form.append("data", JSON.stringify(payload));
      if (imageFile) form.append("image", imageFile);
      if (glbFile) form.append("glb", glbFile);
      res = await fetch(isEdit ? `/api/admin/products/${initial.slug}` : "/api/admin/products", {
        method: isEdit ? "PATCH" : "POST",
        body: form,
      });
    } else {
      res = await fetch(isEdit ? `/api/admin/products/${initial.slug}` : "/api/admin/products", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }
    setSubmitting(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not save.");
      return;
    }
    const data = await res.json().catch(() => ({}));
    const newSlug = data.product?.slug ?? slug;
    router.push(`/admin/products/${newSlug}/edit?saved=1`);
    router.refresh();
  };

  const onDelete = async () => {
    if (!isEdit) return;
    if (!confirm(`Hide "${initial.name}" from the shop? You can re-enable it from the list.`)) return;
    const res = await fetch(`/api/admin/products/${initial.slug}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not delete.");
      return;
    }
    router.push("/admin/products");
    router.refresh();
  };

  const previewProduct = useMemo(
    () => ({
      slug,
      name,
      previewSrc: imagePreview ?? initial?.previewSrc ?? null,
    }),
    [slug, name, imagePreview, initial]
  );
  // Use the existing glb when no new file is staged; new glbs aren't
  // previewable from a blob URL without piping through model-viewer in
  // a streaming way, so we just show "ready to upload" + the existing.
  const previewGlbSrc = glbFile ? null : initial?.glbSrc ?? null;

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-white">
          {isEdit ? `Editing ${initial.name}` : "New product"}
        </h2>
        <div className="flex items-center gap-2">
          {isEdit && (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/20"
            >
              <Trash2 size={15} />
              Soft-delete
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-950/30 transition hover:bg-orange-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-700"
          >
            <Save size={15} />
            {submitting ? "Saving..." : isEdit ? "Save changes" : "Create product"}
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {/* Basics */}
          <Section title="Basics">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" value={name} onChange={onNameChange} required />
              <Field
                label="Slug"
                value={slug}
                onChange={(v) => { setSlugTouched(true); setSlug(v.toLowerCase().replace(/[^a-z0-9-]/g, "")); }}
                required
                helper={isEdit ? "Changing this changes the public URL." : "Auto-derived from name."}
              />
              <Field
                label="Price (USD)"
                type="number"
                step="0.01"
                value={price}
                onChange={setPrice}
                required
              />
              <Selector label="Category" value={category} onChange={setCategory} options={CATEGORIES} />
              <Field label='Tag (e.g. "Best for travel")' value={tag} onChange={setTag} />
              <Field
                label="Trend score (0-100)"
                type="number"
                min={0}
                max={100}
                value={trendScore}
                onChange={setTrendScore}
              />
              <div className="sm:col-span-2">
                <Textarea label="Description" value={description} onChange={setDescription} rows={3} />
              </div>
            </div>
          </Section>

          {/* Specs */}
          <Section title="Specs">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Style family" value={styleFamily} onChange={setStyleFamily} placeholder="Aviator, Wayfarer..." />
              <Field label="Frame shape" value={frameShape} onChange={setFrameShape} placeholder="Pilot teardrop, Round..." />
              <Field label="Lens type" value={lensType} onChange={setLensType} placeholder="Clear optical, Gradient sun..." />
              <Field label="Material" value={material} onChange={setMaterial} placeholder="Acetate, Metal, Titanium..." />
              <Field label="Fit" value={fit} onChange={setFit} placeholder="Medium, Wide..." />
              <Field label="Bridge fit" value={bridgeFit} onChange={setBridgeFit} placeholder="Adjustable, Saddle..." />
            </div>
          </Section>

          {/* Lifestyle / style guide */}
          <Section title="Style guide">
            <div className="space-y-4">
              <label className="block">
                <span className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                  Best for face shapes
                </span>
                <div className="flex flex-wrap gap-2">
                  {FACE_SHAPES.map((fs) => {
                    const on = bestFaceShapes.includes(fs);
                    return (
                      <button
                        type="button"
                        key={fs}
                        onClick={() =>
                          setBestFaceShapes((prev) =>
                            on ? prev.filter((p) => p !== fs) : [...prev, fs]
                          )
                        }
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          on
                            ? "border border-orange-400/40 bg-orange-500/20 text-orange-200"
                            : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                        }`}
                      >
                        {fs}
                      </button>
                    );
                  })}
                </div>
              </label>

              <ChipInput label="Occasions" items={occasions} onChange={setOccasions} placeholder="Add an occasion + Enter" />
              <ChipInput label="Style keywords" items={styleKeywords} onChange={setStyleKeywords} placeholder="Add a keyword + Enter" />

              <Textarea
                label="AI recommendation summary"
                value={recommendationSummary}
                onChange={setRecommendationSummary}
                rows={3}
                placeholder="One paragraph shown on the product page."
              />
            </div>
          </Section>
        </div>

        {/* Sidebar: image + inventory */}
        <div className="space-y-6">
          <Section title="Media">
            <div className="space-y-4">
              {/* Preview */}
              <div className="aspect-square overflow-hidden rounded-lg border border-white/10 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.12),transparent_45%),linear-gradient(135deg,#020617_0%,#111827_52%,#1e293b_100%)]">
                {imagePreview && !previewGlbSrc ? (
                  <img src={imagePreview} alt="preview" className="h-full w-full object-contain" />
                ) : (
                  <FrameThumbnail
                    productId={previewProduct.slug}
                    glbSrc={previewGlbSrc}
                    imageFallback={previewProduct.previewSrc}
                    alt={previewProduct.name || "preview"}
                  />
                )}
              </div>
              <p className="text-xs text-slate-500">
                {previewGlbSrc
                  ? "Showing 3D model. New uploads apply after Save."
                  : "Showing the static image. Upload a .glb below to enable 3D."}
              </p>

              {/* Image */}
              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                  Static image
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => onImagePick(e.target.files?.[0] ?? null)}
                  className="hidden"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    <Upload size={14} />
                    {imagePreview || initial?.previewSrc ? "Replace image" : "Upload image"}
                  </button>
                  {imageFile && (
                    <button
                      type="button"
                      onClick={() => onImagePick(null)}
                      className="rounded-lg border border-white/10 bg-white/5 px-2 text-slate-400 hover:bg-white/10"
                      title="Clear selection"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-500">PNG / JPEG / WebP, max 2 MB.</p>
              </div>

              {/* GLB */}
              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                  3D model
                </p>
                <input
                  ref={glbInputRef}
                  type="file"
                  accept=".glb,model/gltf-binary"
                  onChange={(e) => onGlbPick(e.target.files?.[0] ?? null)}
                  className="hidden"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => glbInputRef.current?.click()}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    <Boxes3 size={14} />
                    {glbName || initial?.glbSrc ? "Replace 3D model" : "Upload 3D model (.glb)"}
                  </button>
                  {glbFile && (
                    <button
                      type="button"
                      onClick={() => onGlbPick(null)}
                      className="rounded-lg border border-white/10 bg-white/5 px-2 text-slate-400 hover:bg-white/10"
                      title="Clear selection"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                {glbName ? (
                  <p className="mt-1 text-xs text-emerald-300">Ready to upload: {glbName}</p>
                ) : initial?.glbSrc ? (
                  <p className="mt-1 truncate text-xs text-slate-500" title={initial.glbSrc}>
                    Current: <span className="font-mono">{initial.glbSrc.split("/").pop()}</span>
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-slate-500">.glb file, max 10 MB. Optional.</p>
                )}
              </div>
            </div>
          </Section>

          <Section title="Inventory">
            {isEdit ? (
              <p className="rounded-lg border border-white/10 bg-white/5 px-3 py-3 text-sm text-slate-300">
                Stock for existing products is managed below this form so every
                change leaves an audit trail.
              </p>
            ) : (
              <Field
                label="Initial stock"
                type="number"
                min={0}
                value={stock}
                onChange={setStock}
              />
            )}
            <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded border-white/20 bg-white/10 text-orange-500 focus:ring-orange-500/40"
              />
              <span className="flex-1">
                <span className="font-semibold text-white">Active</span>
                <span className="block text-xs text-slate-500">When off, the product is hidden from /shop.</span>
              </span>
            </label>
          </Section>
        </div>
      </div>
    </form>
  );
}

function Section({ title, children }) {
  return (
    <section className="rounded-xl border border-white/5 bg-slate-900/60 p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-bold uppercase tracking-[0.14em] text-slate-300">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Field({ label, value, onChange, helper, required, ...rest }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
        {label}
        {required && <span className="ml-0.5 text-rose-400">*</span>}
      </span>
      <input
        {...rest}
        required={required}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/20"
      />
      {helper && <span className="mt-1 block text-xs text-slate-500">{helper}</span>}
    </label>
  );
}

function Textarea({ label, value, onChange, rows = 3, placeholder = "" }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </span>
      <textarea
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className="block w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/20"
      />
    </label>
  );
}

function Selector({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none transition focus:border-orange-500/60"
      >
        {options.map((o) => (
          <option key={o} value={o} className="bg-slate-900">{o}</option>
        ))}
      </select>
    </label>
  );
}

function ChipInput({ label, items, onChange, placeholder }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    if (items.includes(v)) return;
    onChange([...items, v]);
    setDraft("");
  };
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </span>
      <div className="flex flex-wrap gap-2 rounded-lg border border-white/10 bg-slate-950/60 p-2">
        {items.map((it) => (
          <span key={it} className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-slate-200">
            {it}
            <button
              type="button"
              onClick={() => onChange(items.filter((x) => x !== it))}
              className="text-slate-400 hover:text-rose-300"
            >
              <X size={10} />
            </button>
          </span>
        ))}
        <div className="flex items-center gap-1">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); add(); }
            }}
            placeholder={placeholder}
            className="bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
            size={Math.max(placeholder?.length ?? 12, 12)}
          />
          {draft && (
            <button
              type="button"
              onClick={add}
              className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-orange-500 text-white"
            >
              <Plus size={12} />
            </button>
          )}
        </div>
      </div>
    </label>
  );
}
