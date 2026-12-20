import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { safeJson } from "@/lib/safeJson";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get("gdg_access_token")?.value;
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
    const refreshRes = await fetch(`${BACKEND_API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (refreshRes.ok) {
      const refreshParsed = await safeJson<{ access_token?: string }>(refreshRes);
      if (refreshParsed.ok && refreshParsed.data.access_token) {
        const tokens = refreshParsed.data;
        accessToken = tokens.access_token;
        const meRes = await fetch(`${BACKEND_API_URL}/users/me`, {
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: "no-store",
        });
        if (meRes.ok) {
          const meParsed = await safeJson(meRes);
          if (meParsed.ok) {
            const res = NextResponse.json({ user: meParsed.data });
            res.cookies.set("gdg_access_token", tokens.access_token!, {
              httpOnly: true,
              sameSite: "lax",
              secure:
                request.headers.get("x-forwarded-proto") === "https" ||
                request.nextUrl.protocol === "https:" ||
                process.env.COOKIE_SECURE === "true",
              path: "/",
              maxAge: 60 * 60,
            });
            return res;
          }
        }
      }
    }
  }

  return NextResponse.json({ detail: "Session expired" }, { status: 401 });
}
