"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import { formatApiError } from "@/lib/formatApiError";
import { safeJson } from "@/lib/safeJson";

const ORGANIZER_ROLES = new Set([
  "super_admin",
  "admin",
  "organizer",
  "event_manager",
  "content_manager",
  "viewer",
]);

function OrganizerLoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextRaw = searchParams.get("next") || "";
  const safeNext =
    nextRaw.startsWith("/organizer") && !nextRaw.startsWith("/organizer/login")
      ? nextRaw
      : "/organizer";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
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
      const data = parsed.data;
      if (!res.ok) {
        setError(formatApiError(data, "Invalid credentials"));
        return;
      }
      const roles: string[] = data.user?.roles || [];
      if (!roles.some((r) => ORGANIZER_ROLES.has(r))) {
        await fetch("/api/auth/logout", { method: "POST" });
        setError("Access restricted. Use the Team Portal (/team) for team member accounts.");
        return;
      }
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Unable to reach authentication service.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F9FA] px-4">
      <div className="w-full max-w-md rounded-3xl border border-[#E8EAED] bg-white p-8 shadow-sm">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5F6368] hover:text-[#202124]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to GDG LPU Website
        </Link>

        <div className="mt-6 flex items-center gap-3">
          <Image
            src="/brand/gdg-lpu-logo.png"
            alt="GDG LPU"
            width={40}
            height={40}
            style={{ width: "auto" }}
            className="h-9 object-contain"
          />
          <div>
            <h1 className="text-xl font-bold text-[#202124]">Organizer CRM Portal</h1>
            <p className="text-xs text-[#5F6368]">Private Access · Authorized Organizers & Admins</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          {error && (
            <div className="rounded-xl border border-[#EA4335]/30 bg-[#FCE8E6] px-4 py-3 text-xs font-medium text-[#C5221F]">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#202124]">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="organizer@gdglpu.in"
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
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-[#DADCE0] px-4 py-2.5 text-sm outline-none focus:border-[#4285F4]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4285F4] px-6 py-3 text-sm font-bold text-white shadow-xs transition-all hover:bg-[#1967D2] disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            Sign In to Organizer Portal
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#5F6368]">
          <Link href="/reset-password" className="font-bold text-[#4285F4] hover:underline">
            Forgot password?
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function OrganizerLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8F9FA]" />}>
      <OrganizerLoginInner />
    </Suspense>
  );
}
