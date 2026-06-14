"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { CheckCircle2, Lock, ShieldCheck, UserPlus } from "lucide-react";

export default function ClaimOrderForm({ orderNumber, email, defaultName }) {
  const router = useRouter();
  const [name, setName] = useState(defaultName || "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setLoading(true);
    const res = await fetch(`/api/orders/${orderNumber}/claim`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password, name }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Could not create your account.");
      setLoading(false);
      return;
    }

    // Auto-sign-in
    const signInRes = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);
    if (signInRes?.error) {
      setError("Account created but sign-in failed. Try signing in manually.");
      return;
    }
    setDone(true);
    router.push("/account/orders");
    router.refresh();
  };

  if (done) {
    return (
      <div className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-6 text-center">
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
          <CheckCircle2 size={20} />
        </div>
        <p className="text-sm font-semibold text-white">Account created!</p>
        <p className="mt-1 text-xs text-slate-400">Taking you to your orders…</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-violet-400/20 bg-gradient-to-br from-violet-500/15 via-violet-500/5 to-transparent p-6 text-left ring-1 ring-violet-400/20">
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/25 text-violet-200 ring-1 ring-violet-400/30">
          <ShieldCheck size={18} />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-200">
            Save your details
          </p>
          <p className="text-sm font-semibold text-white">Create your account</p>
        </div>
      </div>

      <p className="mt-3 text-sm text-slate-300">
        Set a password to save{" "}
        <span className="font-semibold text-white">{email}</span> as an account.
        Your shipping &amp; billing addresses will be saved, and this order will
        appear in your dashboard.
      </p>

      <form onSubmit={onSubmit} className="mt-5 space-y-3">
        <Field
          label="Full name"
          value={name}
          onChange={setName}
          autoComplete="name"
          required
        />
        <Field
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          minLength={6}
          required
        />
        <Field
          label="Confirm password"
          type="password"
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
          minLength={6}
          required
        />

        {error && (
          <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-950/30 transition hover:bg-orange-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-700"
        >
          {loading ? (
            <>
              <Lock size={15} />
              Creating account…
            </>
          ) : (
            <>
              <UserPlus size={15} />
              Save and continue
            </>
          )}
        </button>
      </form>
    </div>
  );
}

function Field({ label, value, onChange, required, ...rest }) {
  return (
    <label className="block text-left">
      <span className="mb-1 block text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
        {label}
        {required && <span className="ml-0.5 text-rose-400">*</span>}
      </span>
      <input
        {...rest}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="block w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-orange-500/60 focus:bg-white/10 focus:ring-2 focus:ring-orange-500/20"
      />
    </label>
  );
}
