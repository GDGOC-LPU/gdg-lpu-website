"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowLeft, Loader2, Lock, UserPlus } from "lucide-react";
import { formatApiError } from "@/lib/formatApiError";
import { resolvePortalForRoles } from "@/lib/portalRedirect";
import { safeJson } from "@/lib/safeJson";

function CommonLoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedNext = searchParams.get("next");

  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const parsed = await safeJson<{ user?: { roles?: string[] }; detail?: string }>(res);
      if (!parsed.ok) {
        setError(parsed.detail);
        return;
      }
      if (!res.ok) {
        setError(formatApiError(parsed.data, "Invalid credentials"));
        return;
      }
      const roles = parsed.data.user?.roles || [];
      const target = resolvePortalForRoles(roles, requestedNext);
      router.push(target);
      router.refresh();
    } catch {
      setError("Unable to reach authentication service.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 12) {
      setError("Password must be at least 12 characters long.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          email,
          phone,
          password,
        }),
      });
      const parsed = await safeJson<{ user?: { roles?: string[] }; detail?: string }>(res);
      if (!parsed.ok) {
        setError(parsed.detail);
        return;
      }
      if (!res.ok) {
        setError(formatApiError(parsed.data, "Could not create account"));
        return;
      }
      const roles = parsed.data.user?.roles || ["attendee"];
      router.push(resolvePortalForRoles(roles, requestedNext));
      router.refresh();
    } catch {
      setError("Unable to reach registration service.");
    } finally {
      setLoading(false);
    }
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const parsed = await safeJson<{ message?: string; detail?: string }>(res);
      if (!res.ok) {
        setError(parsed.ok ? formatApiError(parsed.data, "Could not send reset link.") : parsed.detail);
        return;
      }
      setInfoMsg("If an account exists for that email, a password reset link has been sent.");
    } catch {
      setError("Unable to reach authentication service.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F9FA] px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-[#E8EAED] bg-white p-8 shadow-sm">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5F6368] hover:text-[#202124]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to GDG LPU Website
        </Link>

        <div className="mt-6 flex items-center justify-center">
          <Image
            src="/brand/gdg-lpu-logo.png"
            alt="GDG LPU"
            width={180}
            height={44}
            style={{ width: "auto" }}
            className="h-10 object-contain"
          />
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-full border border-[#DADCE0] bg-[#F8F9FA] p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`rounded-full py-2 transition-colors ${
              mode === "login" ? "bg-[#4285F4] text-white" : "text-[#5F6368]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`rounded-full py-2 transition-colors ${
              mode === "register" ? "bg-[#34A853] text-white" : "text-[#5F6368]"
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-[#EA4335]/30 bg-[#FCE8E6] px-4 py-3 text-xs font-medium text-[#C5221F]">
            {error}
          </div>
        )}
        {infoMsg && (
          <div className="mt-4 rounded-xl border border-[#34A853]/30 bg-[#E6F4EA] px-4 py-3 text-xs font-medium text-[#137333]">
            {infoMsg}
          </div>
        )}

        {mode === "forgot" ? (
          <form onSubmit={handleForgot} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#202124]">Registered Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-[#DADCE0] px-4 py-2.5 text-sm outline-none focus:border-[#4285F4]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4285F4] px-6 py-3 text-sm font-bold text-white hover:bg-[#1967D2] disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
            <div className="text-center text-xs">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                  setInfoMsg(null);
                }}
                className="text-[#4285F4] hover:underline"
              >
                Back to Sign In
              </button>
            </div>
          </form>
        ) : mode === "login" ? (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#202124]">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-[#DADCE0] px-4 py-2.5 text-sm outline-none focus:border-[#4285F4]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#202124]">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-1.5 w-full rounded-xl border border-[#DADCE0] px-4 py-2.5 text-sm outline-none focus:border-[#4285F4]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4285F4] px-6 py-3 text-sm font-bold text-white hover:bg-[#1967D2] disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              {loading ? "Signing In..." : "Sign In"}
            </button>
            <div className="text-center text-xs text-[#5F6368]">
              <button
                type="button"
                onClick={() => {
                  setMode("forgot");
                  setError(null);
                  setInfoMsg(null);
                }}
                className="text-[#4285F4] hover:underline"
              >
                Forgot password?
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="mt-6 space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#202124]">First Name *</label>
                <input
                  required
                  minLength={2}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#202124]">Last Name *</label>
                <input
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#202124]">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#202124]">Phone Number *</label>
              <input
                required
                minLength={8}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#202124]">Password (min 12 chars) *</label>
              <input
                type="password"
                required
                minLength={12}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#34A853] px-6 py-3 text-sm font-bold text-white hover:bg-[#137333] disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
              {loading ? "Creating Account..." : "Create Attendee Account"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function CommonLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8F9FA]" />}>
      <CommonLoginInner />
    </Suspense>
  );
}
