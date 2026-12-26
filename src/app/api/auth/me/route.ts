import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { safeJson } from "@/lib/safeJson";
import { refreshTokens, setAuthCookies } from "@/lib/security";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("gdg_access_token")?.value;
  const refreshToken = cookieStore.get("gdg_refresh_token")?.value;

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ detail: "Not authenticated" }, { status: 401 });
  }

  if (accessToken) {
    const meRes = await fetch(`${BACKEND_API_URL}/users/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (meRes.ok) {
      const parsed = await safeJson(meRes);
      if (parsed.ok) {
        return NextResponse.json({ user: parsed.data });
      }
    }
  }

  if (refreshToken) {
    const tokens = await refreshTokens(refreshToken);
    if (tokens) {
      const meRes = await fetch(`${BACKEND_API_URL}/users/me`, {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
        cache: "no-store",
      });
      if (meRes.ok) {
        const meParsed = await safeJson(meRes);
        if (meParsed.ok) {
          const res = NextResponse.json({ user: meParsed.data });
          setAuthCookies(res, tokens, request);
          return res;
        }
      }
    }
  }

  return NextResponse.json({ detail: "Session expired" }, { status: 401 });
}
