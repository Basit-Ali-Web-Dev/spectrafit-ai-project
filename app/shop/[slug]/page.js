import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import AddToCartBox from "@/components/AddToCartBox";
import ProductHero3D from "@/components/ProductHero3D";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

function safeJson(value) {
  if (!value) return [];
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product || !product.active) notFound();

  const bestFaceShapes = safeJson(product.bestFaceShapes);
  const occasions = safeJson(product.occasions);
  const styleKeywords = safeJson(product.styleKeywords);

  // Similar frames — try a strong match first, then top up with same-category
  // frames so the strip is never empty.
  const strongOr = [
    product.styleFamily ? { styleFamily: product.styleFamily } : null,
    ...styleKeywords.map((k) => ({ styleKeywords: { contains: `"${k}"` } })),
  ].filter(Boolean);

  const strongMatches = strongOr.length
    ? await prisma.product.findMany({
        where: { slug: { not: slug }, active: true, OR: strongOr },
        take: 4,
        orderBy: { trendScore: "desc" },
      })
    : [];

  let similar = strongMatches;
  if (similar.length < 4) {
    const excludeSlugs = [slug, ...similar.map((s) => s.slug)];
    const filler = await prisma.product.findMany({
      where: {
        slug: { notIn: excludeSlugs },
        active: true,
        category: product.category,
      },
      take: 4 - similar.length,
      orderBy: { trendScore: "desc" },
    });
    similar = [...similar, ...filler];
  }

  const specs = [
    { label: "Frame shape", value: product.frameShape },
    { label: "Lens", value: product.lensType },
    { label: "Material", value: product.material },
    { label: "Fit", value: product.fit },
    { label: "Bridge", value: product.bridgeFit },
    { label: "Style family", value: product.styleFamily },
  ].filter((s) => s.value);

  return (
    <main className="min-h-[calc(100dvh-72px)] bg-slate-950 text-white">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <Link
          href="/shop"
          className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-slate-400 transition hover:text-white"
        >
          <ChevronLeft size={16} />
          Back to shop
        </Link>

        {/* Hero */}
        <section className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative overflow-hidden rounded-lg border border-white/10 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.14),transparent_45%),linear-gradient(135deg,#020617_0%,#111827_52%,#1e293b_100%)] shadow-xl shadow-slate-950/30">
            <div className="aspect-square">
              <ProductHero3D product={product} />
            </div>
          </div>
          <AddToCartBox product={product} />
        </section>

        {/* Specs */}
        {specs.length > 0 && (
          <section className="mt-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
              Specifications
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-white">
              The technical bits
            </h2>
            <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {specs.map((s) => (
                <div
                  key={s.label}
                  className="rounded-lg border border-white/10 bg-white/5 p-4"
                >
                  <dt className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                    {s.label}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-white">{s.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {/* Style guide */}
        {(bestFaceShapes.length || occasions.length || styleKeywords.length) > 0 && (
          <section className="mt-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-300">
              Style guide
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-white">
              Who and when this frame is for
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              <ChipCard title="Best for face shapes" items={bestFaceShapes} tone="cyan" />
              <ChipCard title="Occasions" items={occasions} tone="fuchsia" />
              <ChipCard title="Style keywords" items={styleKeywords} tone="orange" muted />
            </div>
          </section>
        )}

        {/* AI recommendation */}
        {product.recommendationSummary && (
          <section className="mt-12 rounded-lg border border-violet-400/20 bg-gradient-to-br from-violet-500/15 via-violet-500/5 to-transparent p-6 ring-1 ring-violet-400/20">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/25 text-violet-200 ring-1 ring-violet-400/30">
                <Sparkles size={18} />
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-200">
                AI recommendation
              </p>
            </div>
            <p className="mt-3 text-sm leading-7 text-slate-200">
              {product.recommendationSummary}
            </p>
          </section>
        )}

        {/* Similar */}
        {similar.length > 0 && (
          <section className="mt-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-300">
              You might also like
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-white">
              Similar frames
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {similar.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

const TONE_STYLES = {
  cyan: "border-cyan-400/20 bg-cyan-500/10 text-cyan-200",
  fuchsia: "border-fuchsia-400/20 bg-fuchsia-500/10 text-fuchsia-200",
  orange: "border-white/10 bg-white/5 text-slate-300",
};

function ChipCard({ title, items, tone = "cyan", muted = false }) {
  if (items.length === 0) return null;
  const chipStyle = muted
    ? "border-white/10 bg-white/5 text-slate-300"
    : TONE_STYLES[tone];
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-5">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
        {title}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {items.map((it) => (
          <span
            key={it}
            className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${chipStyle}`}
          >
            {it}
          </span>
        ))}
      </div>
    </div>
  );
}
