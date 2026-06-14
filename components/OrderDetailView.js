import { formatPrice } from "@/lib/productCatalog";
import FrameThumbnail from "./FrameThumbnail";

const STATUS_STYLES = {
  PENDING: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30",
  CONFIRMED: "bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/30",
  SHIPPED: "bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-400/30",
  DELIVERED: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30",
  CANCELLED: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/30",
};

const STATUS_FLOW = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"];

export default function OrderDetailView({ order }) {
  const cancelled = order.status === "CANCELLED";
  const flowIndex = cancelled ? -1 : STATUS_FLOW.indexOf(order.status);

  return (
    <div className="space-y-4">
      <header className="rounded-lg border border-white/10 bg-white/5 p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Order</p>
            <p className="mt-1 font-mono text-2xl font-bold text-white">{order.orderNumber}</p>
            <p className="mt-1 text-sm text-slate-400">
              Placed {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
              STATUS_STYLES[order.status] ?? "bg-slate-700/40 text-slate-300"
            }`}
          >
            {order.status}
          </span>
        </div>

        {!cancelled && (
          <ol className="mt-6 grid grid-cols-4 gap-2">
            {STATUS_FLOW.map((step, idx) => (
              <li key={step} className="flex flex-col items-center text-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                    idx <= flowIndex
                      ? "bg-orange-500 text-white shadow-lg shadow-orange-950/40"
                      : "bg-white/5 text-slate-500 ring-1 ring-white/10"
                  }`}
                >
                  {idx + 1}
                </div>
                <span
                  className={`mt-2 text-xs font-semibold ${
                    idx <= flowIndex ? "text-white" : "text-slate-500"
                  }`}
                >
                  {step}
                </span>
              </li>
            ))}
          </ol>
        )}
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <AddressCard tone="cyan" title="Shipping address" address={order.shippingAddress} />
        <AddressCard tone="fuchsia" title="Billing address" address={order.billingAddress} />
      </div>

      <section className="rounded-lg border border-white/10 bg-white/5 p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-300">Items</p>
        <h2 className="mt-1 text-base font-semibold text-white">
          {order.itemCount} item{order.itemCount !== 1 ? "s" : ""} in this order
        </h2>

        <ul className="mt-5 divide-y divide-white/10">
          {order.items.map((item) => (
            <li key={item.id} className="flex gap-4 py-4">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-white/10">
                <FrameThumbnail
                  productId={item.productId}
                  glbSrc={item.productGlb}
                  imageFallback={item.productImage}
                  alt={item.productName}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-white">{item.productName}</p>
                <p className="text-sm text-slate-400">
                  {formatPrice(item.price)} × {item.quantity}
                </p>
              </div>
              <p className="font-semibold text-white">{formatPrice(item.subtotal)}</p>
            </li>
          ))}
        </ul>

        <dl className="mt-6 space-y-2 border-t border-white/10 pt-4 text-sm">
          <Row label="Subtotal" value={formatPrice(order.subtotal)} />
          <Row
            label="Shipping"
            value={order.shipping === 0 ? "Free" : formatPrice(order.shipping)}
          />
          <Row
            label="Payment"
            value={order.paymentMethod === "COD" ? "Cash on Delivery" : order.paymentMethod}
          />
          <Row label="Total" value={formatPrice(order.total)} bold />
        </dl>

        {order.notes && (
          <div className="mt-6 rounded-lg border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Notes</p>
            <p className="mt-1 text-sm text-slate-300">{order.notes}</p>
          </div>
        )}
      </section>
    </div>
  );
}

const TONE_ACCENTS = {
  cyan: "text-cyan-300",
  fuchsia: "text-fuchsia-300",
};

function AddressCard({ tone = "cyan", title, address }) {
  return (
    <section className="rounded-lg border border-white/10 bg-white/5 p-6 shadow-sm">
      <p className={`text-xs font-bold uppercase tracking-[0.18em] ${TONE_ACCENTS[tone]}`}>{title}</p>
      <div className="mt-3 space-y-0.5 text-sm text-slate-300">
        <p className="font-semibold text-white">{address.fullName}</p>
        <p>{address.phone}</p>
        <p>{address.street}</p>
        <p>
          {address.city}, {address.state} {address.postalCode}
        </p>
        <p>{address.country}</p>
      </div>
    </section>
  );
}

function Row({ label, value, bold }) {
  return (
    <div className="flex items-center justify-between">
      <dt className={bold ? "font-semibold text-white" : "text-slate-400"}>{label}</dt>
      <dd className={bold ? "text-lg font-bold text-white" : "font-semibold text-white"}>{value}</dd>
    </div>
  );
}
