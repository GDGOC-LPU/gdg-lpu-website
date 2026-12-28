import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { safeJson } from "@/lib/safeJson";
import { refreshTokens, setAuthCookies, validateCsrfOrigin, type RefreshedTokens } from "@/lib/security";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

export async function POST(request: NextRequest) {
  const csrfError = validateCsrfOrigin(request);
  if (csrfError) return csrfError;

  const cookieStore = await cookies();
  let accessToken = cookieStore.get("gdg_access_token")?.value;
  const refreshToken = cookieStore.get("gdg_refresh_token")?.value;
  let newTokens: RefreshedTokens | null = null;

  if (!accessToken && refreshToken) {
    newTokens = await refreshTokens(refreshToken);
    accessToken = newTokens?.access_token;
  }

  if (!accessToken) {
    return NextResponse.json({ detail: "Authentication required" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  let backendRes = await fetch(`${BACKEND_API_URL}/auth/change-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (backendRes.status === 401 && refreshToken && !newTokens) {
    newTokens = await refreshTokens(refreshToken);
    if (newTokens) {
      backendRes = await fetch(`${BACKEND_API_URL}/auth/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${newTokens.access_token}`,
        },
        body: JSON.stringify(body),
        cache: "no-store",
      });
    }
  }

  const parsed = await safeJson(backendRes);
  const res = !parsed.ok
    ? NextResponse.json(
        { detail: parsed.detail },
        { status: backendRes.status >= 400 ? backendRes.status : 502 }
      )
    : NextResponse.json(parsed.data, { status: backendRes.status });

  if (newTokens) {
    setAuthCookies(res, newTokens, request);
  }
  return res;
}
