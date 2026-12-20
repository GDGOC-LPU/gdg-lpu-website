"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { formatApiError } from "@/lib/formatApiError";

function ResetPasswordInner() {
  const params = useSearchParams();
  const initialToken = params.get("token") || "";
  const isActivation = params.get("mode") === "activate";

  const [mode, setMode] = useState<"request" | "confirm">(initialToken ? "confirm" : "request");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleRequest(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(formatApiError(data, "Unable to process password reset request."));
        return;
      }
      setMsg(data.message || "If an account exists, a reset link has been sent.");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    if (newPassword.length < 12) {
      setErr("Password must be at least 12 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErr("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, new_password: newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErr(formatApiError(data, "Invalid or expired reset token."));
        return;
      }
      setMsg(data.message || "Password reset successfully. You can now sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F9FA] px-4">
      <div className="w-full max-w-md rounded-3xl border border-[#E8EAED] bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <Image src="/brand/gdg-lpu-logo.png" alt="GDG LPU" width={40} height={40} style={{ width: "auto" }} className="h-9 object-contain" />
          <div>
            <h1 className="text-xl font-bold text-[#202124]">
              {isActivation ? "Activate Your Account" : "Account Recovery"}
            </h1>
            <p className="text-xs text-[#5F6368]">GDG LPU Internal Portals</p>
          </div>
        </div>

        {err && <div className="mt-5 rounded-xl border border-[#EA4335]/30 bg-[#FCE8E6] p-3 text-xs text-[#C5221F]">{err}</div>}
        {msg && (
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#34A853]/30 bg-[#E6F4EA] p-3 text-xs text-[#137333]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{msg}</span>
          </div>
        )}

        {mode === "request" ? (
          <form onSubmit={handleRequest} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-bold">Account Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@gdglpu.in" className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
            </div>
            <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4285F4] px-6 py-3 text-sm font-bold text-white">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              Send Reset Link
            </button>
          </form>
        ) : (
          <form onSubmit={handleConfirm} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-bold">Reset Token</label>
              <input required value={token} onChange={(e) => setToken(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm font-mono" />
            </div>
            <div>
              <label className="text-xs font-bold">New Password (min 12 chars)</label>
              <input type="password" required minLength={12} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold">Confirm New Password</label>
              <input type="password" required minLength={12} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
            </div>
            <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#34A853] px-6 py-3 text-sm font-bold text-white">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              {isActivation ? "Set Password & Activate" : "Reset Password"}
            </button>
          </form>
        )}

        <div className="mt-6 flex justify-between text-xs text-[#5F6368]">
          <button type="button" onClick={() => setMode(mode === "request" ? "confirm" : "request")} className="font-semibold text-[#4285F4] hover:underline">
            {mode === "request" ? "Already have a reset token?" : "Request a new link"}
          </button>
          <Link href="/" className="hover:underline">Home</Link>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8F9FA]" />}>
      <ResetPasswordInner />
    </Suspense>
  );
}
