"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Award, Search } from "lucide-react";

export default function VerifyLookupPage() {
  const router = useRouter();
  const [certId, setCertId] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = certId.trim().toUpperCase();
    if (!trimmed) return;
    router.push(`/verify/${encodeURIComponent(trimmed)}`);
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#202124]">
      <header className="border-b border-[#E8EAED] bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/brand/gdg-lpu-logo.png"
              alt="GDG LPU"
              width={180}
              height={40}
              style={{ width: "auto" }}
              className="h-8 object-contain"
            />
          </Link>
          <Link
            href="/"
            className="rounded-full border border-[#DADCE0] px-4 py-1.5 text-xs font-semibold text-[#5F6368] hover:text-[#202124]"
          >
            Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-[#E8EAED] bg-white p-8 shadow-sm text-center space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F0FE] text-[#1967D2]">
            <Award className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#202124]">
              Verify GDG LPU Certificate
            </h1>
            <p className="mt-1.5 text-sm text-[#5F6368]">
              Enter a Certificate ID (for example, <code className="font-mono font-semibold">GDGLPU-CERT-2026-XXXXXXXX</code>) to verify its authenticity.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="relative">
              <Search className="absolute left-4 top-3.5 h-4 w-4 text-[#5F6368]" />
              <input
                value={certId}
                onChange={(e) => setCertId(e.target.value)}
                placeholder="GDGLPU-CERT-2026-..."
                required
                className="w-full rounded-2xl border border-[#DADCE0] py-3 pl-11 pr-4 font-mono text-sm uppercase focus:border-[#4285F4] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4285F4] px-6 py-3 text-sm font-bold text-white hover:bg-[#1967D2]"
            >
              Verify Certificate
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
