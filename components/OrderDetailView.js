/* eslint-disable @next/next/no-img-element -- Item images are local product PNGs. */

import { formatPrice } from "@/lib/productCatalog";

const STATUS_STYLES = {
  PENDING: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-rose-100 text-rose-800",
};

const STATUS_FLOW = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"];

export default function OrderDetailView({ order }) {
  const cancelled = order.status === "CANCELLED";
  const flowIndex = cancelled ? -1 : STATUS_FLOW.indexOf(order.status);

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Order</p>
            <p className="font-mono text-2xl font-bold text-slate-900">{order.orderNumber}</p>
            <p className="mt-1 text-sm text-slate-500">
              Placed {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
              STATUS_STYLES[order.status] ?? "bg-slate-100 text-slate-700"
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
                      ? "bg-orange-500 text-white"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {idx + 1}
                </div>
                <span
                  className={`mt-2 text-xs font-semibold ${
                    idx <= flowIndex ? "text-slate-900" : "text-slate-500"
                  }`}
                >
                  {step}
                </span>
              </li>
            ))}
          </ol>
        )}
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <AddressCard title="Shipping address" address={order.shippingAddress} />
        <AddressCard title="Billing address" address={order.billingAddress} />
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Items</h2>
        <ul className="mt-4 divide-y divide-slate-200">
          {order.items.map((item) => (
            <li key={item.id} className="flex gap-4 py-4">
              <img
                src={item.productImage}
                alt={item.productName}
                className="h-16 w-24 shrink-0 rounded-lg bg-slate-100 object-contain"
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900">{item.productName}</p>
                <p className="text-sm text-slate-500">
                  {formatPrice(item.price)} × {item.quantity}
                </p>
              </div>
              <p className="font-semibold text-slate-900">{formatPrice(item.subtotal)}</p>
            </li>
          ))}
        </ul>

        <dl className="mt-6 space-y-2 border-t border-slate-200 pt-4 text-sm">
          <Row label="Subtotal" value={formatPrice(order.subtotal)} />
          <Row
            label="Shipping"
            value={order.shipping === 0 ? "Free" : formatPrice(order.shipping)}
          />
          <Row label="Payment" value={order.paymentMethod === "COD" ? "Cash on Delivery" : order.paymentMethod} />
          <Row label="Total" value={formatPrice(order.total)} bold />
        </dl>

        {order.notes && (
          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Notes</p>
            <p className="mt-1 text-sm text-slate-700">{order.notes}</p>
          </div>
        )}
      </section>
    </div>
  );
}

function AddressCard({ title, address }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-base font-bold text-slate-900">{title}</h2>
      <div className="mt-3 space-y-0.5 text-sm text-slate-700">
        <p className="font-semibold text-slate-900">{address.fullName}</p>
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
      <dt className={bold ? "font-bold text-slate-900" : "text-slate-600"}>{label}</dt>
      <dd className={bold ? "font-bold text-slate-900" : "font-semibold text-slate-900"}>{value}</dd>
    </div>
  );
}
