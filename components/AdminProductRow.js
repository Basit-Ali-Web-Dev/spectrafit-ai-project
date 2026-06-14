"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Pencil } from "lucide-react";
import FrameThumbnail from "./FrameThumbnail";

export default function AdminProductRow({ product }) {
  const router = useRouter();
  const [toggling, setToggling] = useState(false);

  const stockClass =
    product.stock === 0
      ? "text-rose-300"
      : product.stock <= 3
        ? "text-amber-300"
        : "text-emerald-300";

  const onToggle = async () => {
    setToggling(true);
    await fetch(`/api/admin/products/${product.slug}/toggle`, { method: "POST" });
    setToggling(false);
    router.refresh();
  };

  return (
    <tr className="transition hover:bg-white/5">
      <td className="px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-white/10">
            <FrameThumbnail
              productId={product.slug}
              glbSrc={product.glbSrc}
              imageFallback={product.previewSrc}
              alt={product.name}
            />
          </div>
          <div className="min-w-0">
            <Link
              href={`/admin/products/${product.slug}/edit`}
              className="block truncate font-semibold text-white hover:text-orange-300"
            >
              {product.name}
            </Link>
            <p className="font-mono text-xs text-slate-500">{product.slug}</p>
          </div>
        </div>
      </td>
      <td className="px-5 py-3 text-slate-300">{product.category}</td>
      <td className="px-5 py-3 font-semibold text-white">{product.priceFormatted}</td>
      <td className={`px-5 py-3 font-semibold ${stockClass}`}>{product.stock}</td>
      <td className="px-5 py-3">
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${
            product.active
              ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30"
              : "bg-slate-700/40 text-slate-400 ring-1 ring-slate-500/30"
          }`}
        >
          {product.active ? "Active" : "Inactive"}
        </span>
      </td>
      <td className="px-5 py-3 text-right">
        <div className="inline-flex items-center gap-1">
          <Link
            href={`/admin/products/${product.slug}/edit`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white"
            title="Edit"
          >
            <Pencil size={14} />
          </Link>
          <button
            type="button"
            onClick={onToggle}
            disabled={toggling}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
            title={product.active ? "Set inactive" : "Set active"}
          >
            {product.active ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
      </td>
    </tr>
  );
}
