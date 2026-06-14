"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ChevronLeft, Lock, ShoppingBag, Truck, Wallet } from "lucide-react";
import { formatPrice } from "@/lib/productCatalog";
import { useCartStore } from "@/stores/useCartStore";
import FrameThumbnail from "@/components/FrameThumbnail";
import SavedAddressPicker from "@/components/SavedAddressPicker";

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
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedShippingId, setSelectedShippingId] = useState(null);
  const [selectedBillingId, setSelectedBillingId] = useState(null);

  useEffect(() => {
    if (status === "authenticated" && session?.user?.email) {
      setEmail((current) => current || session.user.email);
      setShipping((current) =>
        current.fullName ? current : { ...current, fullName: session.user.name || "" }
      );
    }
  }, [status, session]);

  // Fetch saved addresses for logged-in users; auto-apply the default.
  useEffect(() => {
    if (status !== "authenticated") return;
    let cancelled = false;
    fetch("/api/account/addresses")
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const list = data?.addresses ?? [];
        setSavedAddresses(list);
        const def = list.find((a) => a.isDefault) ?? list[0];
        if (def) {
          applyAddress(setShipping, def);
          setSelectedShippingId(def.id);
          setPhone((p) => p || def.phone);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [status]);

  const pickShipping = (a) => {
    applyAddress(setShipping, a);
    setSelectedShippingId(a.id);
    setPhone(a.phone);
  };
  const clearShipping = () => {
    setShipping(emptyAddress);
    setSelectedShippingId(null);
  };
  const pickBilling = (a) => {
    applyAddress(setBilling, a);
    setSelectedBillingId(a.id);
  };
  const clearBilling = () => {
    setBilling(emptyAddress);
    setSelectedBillingId(null);
  };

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
      <main className="min-h-[calc(100dvh-72px)] bg-slate-950 px-4 py-16 text-white">
        <div className="mx-auto max-w-md rounded-lg border border-white/10 bg-white/5 p-10 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-white/10 text-orange-200">
            <ShoppingBag size={28} />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-white">Your cart is empty</h1>
          <p className="mt-2 text-sm text-slate-400">Pick a frame to try on, then come back here.</p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-950/30 transition hover:bg-orange-600 active:scale-[0.98]"
          >
            <ChevronLeft size={16} />
            Continue shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100dvh-72px)] bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-slate-400 transition hover:text-white"
        >
          <ChevronLeft size={16} />
          Back to shop
        </Link>

        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-300">Checkout</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
          Place your order.
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          {session?.user ? (
            <>Signed in as <span className="text-slate-200">{session.user.email}</span>.</>
          ) : (
            <>
              Checking out as a guest?{" "}
              <Link
                href={`/login?callbackUrl=${encodeURIComponent("/checkout")}`}
                className="font-semibold text-orange-300 hover:text-orange-200"
              >
                Sign in to save this order to your account.
              </Link>
            </>
          )}
        </p>

        <form
          onSubmit={onSubmit}
          className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]"
        >
          <div className="space-y-4">
            <Section
              icon={<Truck size={18} />}
              tone="orange"
              title="Contact"
              subtitle="We'll use this to send you order updates."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" required />
                <Field label="Phone" value={phone} onChange={setPhone} autoComplete="tel" required />
              </div>
            </Section>

            <Section icon={<Truck size={18} />} tone="cyan" title="Shipping address">
              <SavedAddressPicker
                addresses={savedAddresses}
                selectedId={selectedShippingId}
                onPick={pickShipping}
                onClear={clearShipping}
              />
              <AddressFields
                address={shipping}
                onChange={(next) => {
                  setShipping(next);
                  setSelectedShippingId(null);
                }}
              />
            </Section>

            <Section
              icon={<Wallet size={18} />}
              tone="fuchsia"
              title="Billing address"
              right={
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-300">
                  <input
                    type="checkbox"
                    checked={sameAsShipping}
                    onChange={(e) => setSameAsShipping(e.target.checked)}
                    className="h-4 w-4 cursor-pointer rounded border-white/20 bg-white/10 text-orange-500 focus:ring-orange-500/40"
                  />
                  Same as shipping
                </label>
              }
            >
              {sameAsShipping ? (
                <p className="text-sm text-slate-400">
                  Billing address will match your shipping address.
                </p>
              ) : (
                <>
                  <SavedAddressPicker
                    addresses={savedAddresses}
                    selectedId={selectedBillingId}
                    onPick={pickBilling}
                    onClear={clearBilling}
                  />
                  <AddressFields
                    address={billing}
                    onChange={(next) => {
                      setBilling(next);
                      setSelectedBillingId(null);
                    }}
                  />
                </>
              )}
            </Section>

            <Section title="Order notes (optional)">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                maxLength={500}
                placeholder="Anything we should know? Delivery instructions, gift wrap, etc."
                className="block w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-orange-500/60 focus:bg-white/10 focus:ring-2 focus:ring-orange-500/20"
              />
            </Section>

            <Section icon={<Wallet size={18} />} tone="violet" title="Payment">
              <div className="flex items-start gap-3 rounded-lg border border-orange-400/30 bg-orange-500/10 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-white shadow-lg shadow-orange-950/30">
                  <Wallet size={18} />
                </div>
                <div>
                  <p className="font-semibold text-white">Cash on Delivery</p>
                  <p className="mt-0.5 text-sm text-slate-300">
                    Pay in cash when your order arrives. No card needed.
                  </p>
                </div>
              </div>
            </Section>
          </div>

          {/* Summary sidebar */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-lg border border-white/10 bg-white/5 p-6 shadow-xl shadow-slate-950/20 backdrop-blur">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-300">
                Order summary
              </p>
              <h2 className="mt-1 text-lg font-semibold text-white">
                {items.length} item{items.length !== 1 ? "s" : ""} in cart
              </h2>

              <ul className="mt-5 space-y-4">
                {items.map((item) => (
                  <li key={item.id} className="flex gap-3">
                    <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-white/10">
                      <FrameThumbnail
                        productId={item.id}
                        glbSrc={item.glbSrc}
                        imageFallback={item.image}
                        alt={item.name}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">{item.name}</p>
                      <p className="text-xs text-slate-400">Qty {item.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold text-white">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </li>
                ))}
              </ul>

              <dl className="mt-6 space-y-2 border-t border-white/10 pt-4 text-sm">
                <Row label="Subtotal" value={formatPrice(subtotal)} />
                <Row
                  label="Shipping"
                  value={shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
                />
                <Row label="Total" value={formatPrice(total)} bold />
              </dl>

              {error && (
                <p className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-950/30 transition hover:-translate-y-0.5 hover:bg-orange-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 disabled:shadow-none disabled:hover:translate-y-0"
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

const TONE_STYLES = {
  orange: "bg-white/10 text-orange-200",
  cyan: "bg-white/10 text-cyan-200",
  fuchsia: "bg-white/10 text-fuchsia-200",
  violet: "bg-white/10 text-violet-200",
};

function Section({ icon, tone = "orange", title, subtitle, right, children }) {
  return (
    <section className="rounded-lg border border-white/10 bg-white/5 p-6 shadow-sm">
      <header className="mb-5 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {icon && (
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${TONE_STYLES[tone]}`}>
              {icon}
            </div>
          )}
          <div>
            <h2 className="text-base font-semibold text-white">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-slate-400">{subtitle}</p>}
          </div>
        </div>
        {right}
      </header>
      {children}
    </section>
  );
}

// Map a saved Address row into the address-form shape used by AddressFields.
function applyAddress(setter, a) {
  setter({
    fullName: a.fullName,
    phone: a.phone,
    street: a.street,
    city: a.city,
    state: a.state,
    postalCode: a.postalCode,
    country: a.country,
  });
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

function Field({ label, value, onChange, required, ...rest }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
        {label}
        {required && <span className="ml-0.5 text-rose-400">*</span>}
      </span>
      <input
        {...rest}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-orange-500/60 focus:bg-white/10 focus:ring-2 focus:ring-orange-500/20"
      />
    </label>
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
