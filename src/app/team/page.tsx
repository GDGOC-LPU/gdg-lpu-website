import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowRight, Lock, UserPlus } from "lucide-react";
import { refreshTokens } from "@/lib/security";

export const dynamic = "force-dynamic";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

export default async function TeamPortalEntryPage() {
  const cookieStore = await cookies();
  let token = cookieStore.get("gdg_access_token")?.value;
  const refreshToken = cookieStore.get("gdg_refresh_token")?.value;

  if (!token && refreshToken) {
    const refreshed = await refreshTokens(refreshToken);
    token = refreshed?.access_token;
  }

  if (token) {
    try {
      let res = await fetch(`${BACKEND_API_URL}/team-portal/me`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (res.status === 401 && refreshToken) {
        const refreshed = await refreshTokens(refreshToken);
        if (refreshed) {
          res = await fetch(`${BACKEND_API_URL}/team-portal/me`, {
            headers: { Authorization: `Bearer ${refreshed.access_token}` },
            cache: "no-store",
          });
        }
      }
      if (res.ok) {
        redirect("/team/dashboard");
      }
    } catch {
      // Fall through to portal entry
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F9FA] px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-[#E8EAED] bg-white p-8 shadow-sm sm:p-10">
        <div className="flex items-center gap-3">
          <Image
            src="/brand/gdg-lpu-logo.png"
            alt="GDG LPU"
            width={40}
            height={40}
            style={{ width: "auto" }}
            className="h-9 object-contain"
          />
          <div>
            <h1 className="text-xl font-bold text-[#202124]">GDG LPU Team Portal</h1>
            <p className="text-xs text-[#5F6368]">Private Internal Portal · Approved Team Members</p>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#5F6368]">
          Sign in with your approved GDG LPU team account, or submit a team membership application
          for administrator review.
        </p>

        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <Link
            href="/login?next=/team/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4285F4] px-6 py-3 text-sm font-bold text-white shadow-xs hover:bg-[#1967D2]"
          >
            <Lock className="h-4 w-4" />
            Team Sign In
          </Link>
          <Link
            href="/team/register"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DADCE0] bg-white px-6 py-3 text-sm font-bold text-[#202124] hover:border-[#34A853] hover:text-[#137333]"
          >
            <UserPlus className="h-4 w-4" />
            Apply to Join
          </Link>
        </div>

        <div className="mt-6 border-t border-[#F1F3F4] pt-4 text-center">
          <Link href="/" className="inline-flex items-center gap-1 text-xs font-medium text-[#5F6368] hover:text-[#202124]">
            Return to Public Website <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
