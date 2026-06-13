"use client";

/* eslint-disable @next/next/no-img-element -- Order summary uses the same local product images as the cart. */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ChevronLeft, Lock, ShoppingBag, Truck, Wallet } from "lucide-react";
import { formatPrice } from "@/lib/productCatalog";
import { useCartStore } from "@/stores/useCartStore";

const emptyAddress = {
  fullName: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  postalCode: "",
  country: "Pakistan",
};

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [shipping, setShipping] = useState(emptyAddress);
  const [billing, setBilling] = useState(emptyAddress);
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (status === "authenticated" && session?.user?.email) {
      setEmail((current) => current || session.user.email);
      setShipping((current) =>
        current.fullName ? current : { ...current, fullName: session.user.name || "" }
      );
    }
  }, [status, session]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );
  const shippingFee = 0;
  const total = subtotal + shippingFee;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!items.length) {
      setError("Your cart is empty.");
      return;
    }

    setSubmitting(true);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        phone,
        shipping,
        billing: sameAsShipping ? shipping : billing,
        notes,
        items: items.map((it) => ({ id: it.id, quantity: it.quantity })),
      }),
    });
    const data = await res.json().catch(() => null);

    if (!res.ok) {
      setError(data?.error || "Could not place your order.");
      setSubmitting(false);
      return;
    }

    clearCart();
    router.push(`/orders/${data.order.orderNumber}/success`);
  };

  if (!items.length) {
    return (
      <main className="min-h-[calc(100dvh-72px)] bg-slate-50 px-4 py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <ShoppingBag size={36} className="mx-auto mb-3 text-slate-400" />
          <h1 className="text-xl font-bold text-slate-900">Your cart is empty</h1>
          <p className="mt-2 text-sm text-slate-500">Pick a frame to try on, then come back here.</p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 font-semibold text-white hover:bg-orange-600"
          >
            <ChevronLeft size={16} />
            Continue shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100dvh-72px)] bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900">
          <ChevronLeft size={16} />
          Back to shop
        </Link>

        <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
        <p className="mt-1 text-sm text-slate-500">
          {session?.user
            ? `Signed in as ${session.user.email}.`
            : "Checking out as a guest? "}
          {!session?.user && (
            <Link
              href={`/login?callbackUrl=${encodeURIComponent("/checkout")}`}
              className="font-semibold text-orange-600 hover:underline"
            >
              Sign in to save this order to your account.
            </Link>
          )}
        </p>

        <form
          onSubmit={onSubmit}
          className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]"
        >
          <div className="space-y-6">
            <Section
              icon={<Truck size={18} />}
              title="Contact"
              subtitle="We'll use this to send you order updates."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" required />
                <Field label="Phone" value={phone} onChange={setPhone} autoComplete="tel" required />
              </div>
            </Section>

            <Section icon={<Truck size={18} />} title="Shipping address">
              <AddressFields address={shipping} onChange={setShipping} />
            </Section>

            <Section
              icon={<Wallet size={18} />}
              title="Billing address"
              right={
                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={sameAsShipping}
                    onChange={(e) => setSameAsShipping(e.target.checked)}
                    className="h-4 w-4 cursor-pointer rounded border-slate-300 text-orange-500 focus:ring-orange-500"
                  />
                  Same as shipping
                </label>
              }
            >
              {sameAsShipping ? (
                <p className="text-sm text-slate-500">
                  Billing address will match your shipping address.
                </p>
              ) : (
                <AddressFields address={billing} onChange={setBilling} />
              )}
            </Section>

            <Section title="Order notes (optional)">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                maxLength={500}
                placeholder="Anything we should know? Delivery instructions, gift wrap, etc."
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
              />
            </Section>

            <Section icon={<Wallet size={18} />} title="Payment">
              <div className="flex items-start gap-3 rounded-lg border border-orange-200 bg-orange-50 p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-white">
                  <Wallet size={16} />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Cash on Delivery</p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    Pay in cash when your order arrives. No card needed.
                  </p>
                </div>
              </div>
            </Section>
          </div>

          {/* Summary sidebar */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Order summary</h2>

              <ul className="mt-4 space-y-4">
                {items.map((item) => (
                  <li key={item.id} className="flex gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-14 w-20 shrink-0 rounded-lg bg-slate-100 object-contain"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">Qty {item.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </li>
                ))}
              </ul>

              <dl className="mt-6 space-y-2 border-t border-slate-200 pt-4 text-sm">
                <Row label="Subtotal" value={formatPrice(subtotal)} />
                <Row
                  label="Shipping"
                  value={shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
                />
                <Row label="Total" value={formatPrice(total)} bold />
              </dl>

              {error && (
                <p className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-orange-500 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <Lock size={16} />
                {submitting ? "Placing order..." : `Place order — ${formatPrice(total)}`}
              </button>
              <p className="mt-3 text-center text-xs text-slate-500">
                By placing this order you agree to pay on delivery.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </main>
  );
}

function Section({ icon, title, subtitle, right, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <header className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {icon && (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              {icon}
            </div>
          )}
          <div>
            <h2 className="font-bold text-slate-900">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
          </div>
        </div>
        {right}
      </header>
      {children}
    </section>
  );
}

function AddressFields({ address, onChange }) {
  const set = (key) => (value) => onChange({ ...address, [key]: value });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Full name" value={address.fullName} onChange={set("fullName")} autoComplete="name" required />
      <Field label="Phone" value={address.phone} onChange={set("phone")} autoComplete="tel" required />
      <div className="sm:col-span-2">
        <Field label="Street address" value={address.street} onChange={set("street")} autoComplete="street-address" required />
      </div>
      <Field label="City" value={address.city} onChange={set("city")} autoComplete="address-level2" required />
      <Field label="State / region" value={address.state} onChange={set("state")} autoComplete="address-level1" required />
      <Field label="Postal code" value={address.postalCode} onChange={set("postalCode")} autoComplete="postal-code" required />
      <Field label="Country" value={address.country} onChange={set("country")} autoComplete="country-name" required />
    </div>
  );
}

function Field({ label, value, onChange, ...rest }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      <input
        {...rest}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
      />
    </label>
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
