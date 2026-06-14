"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Check, Lock, Save } from "lucide-react";

export default function ProfileEditor({ initial }) {
  const router = useRouter();
  const { update } = useSession();
  const [name, setName] = useState(initial.name);
  const [savingName, setSavingName] = useState(false);
  const [nameOk, setNameOk] = useState(false);
  const [nameError, setNameError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPw, setSavingPw] = useState(false);
  const [pwOk, setPwOk] = useState(false);
  const [pwError, setPwError] = useState("");

  const saveName = async (e) => {
    e.preventDefault();
    setNameError("");
    setNameOk(false);
    if (name.trim() === initial.name) return;
    setSavingName(true);
    const res = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setSavingName(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setNameError(data.error || "Could not save.");
      return;
    }
    setNameOk(true);
    update?.();
    router.refresh();
  };

  const savePw = async (e) => {
    e.preventDefault();
    setPwError("");
    setPwOk(false);
    if (newPassword !== confirmPassword) {
      setPwError("New passwords don't match.");
      return;
    }
    setSavingPw(true);
    const res = await fetch("/api/account/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    setSavingPw(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setPwError(data.error || "Could not change password.");
      return;
    }
    setPwOk(true);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="space-y-4">
      {/* Profile section */}
      <section className="rounded-lg border border-white/10 bg-white/5 p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-300">
          Profile
        </p>
        <h2 className="mt-1 text-lg font-semibold text-white">Your details</h2>

        <form onSubmit={saveName} className="mt-5 space-y-4">
          <Field label="Email" value={initial.email} readOnly />
          <Field
            label="Full name"
            value={name}
            onChange={setName}
            required
            minLength={2}
          />

          {nameError && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
              {nameError}
            </p>
          )}
          {nameOk && (
            <p className="flex items-center gap-1.5 text-sm text-emerald-300">
              <Check size={14} />
              Saved
            </p>
          )}

          <button
            type="submit"
            disabled={savingName || name.trim() === initial.name}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-950/30 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 disabled:shadow-none"
          >
            <Save size={15} />
            {savingName ? "Saving..." : "Save name"}
          </button>
        </form>
      </section>

      {/* Password section */}
      <section className="rounded-lg border border-white/10 bg-white/5 p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-300">
          Security
        </p>
        <h2 className="mt-1 text-lg font-semibold text-white">Change password</h2>

        <form onSubmit={savePw} className="mt-5 space-y-4">
          <Field
            label="Current password"
            type="password"
            value={currentPassword}
            onChange={setCurrentPassword}
            autoComplete="current-password"
            required
          />
          <Field
            label="New password"
            type="password"
            value={newPassword}
            onChange={setNewPassword}
            autoComplete="new-password"
            minLength={6}
            required
          />
          <Field
            label="Confirm new password"
            type="password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
            minLength={6}
            required
          />

          {pwError && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
              {pwError}
            </p>
          )}
          {pwOk && (
            <p className="flex items-center gap-1.5 text-sm text-emerald-300">
              <Check size={14} />
              Password changed
            </p>
          )}

          <button
            type="submit"
            disabled={savingPw}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-600 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400 disabled:shadow-none"
          >
            <Lock size={15} />
            {savingPw ? "Updating..." : "Change password"}
          </button>
        </form>
      </section>
    </div>
  );
}

function Field({ label, value, onChange, readOnly, required, ...rest }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
        {label}
        {required && <span className="ml-0.5 text-rose-400">*</span>}
      </span>
      <input
        {...rest}
        value={value}
        readOnly={readOnly}
        required={required}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        className={`block w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-orange-500/60 focus:bg-white/10 focus:ring-2 focus:ring-orange-500/20 ${
          readOnly ? "cursor-not-allowed text-slate-400" : ""
        }`}
      />
    </label>
  );
}
