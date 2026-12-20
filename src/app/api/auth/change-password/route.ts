import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { safeJson } from "@/lib/safeJson";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

async function refreshAccessToken(refreshToken: string): Promise<string | null> {
  try {
    const res = await fetch(`${BACKEND_API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const parsed = await safeJson<{ access_token?: string }>(res);
    return parsed.ok && parsed.data.access_token ? parsed.data.access_token : null;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get("gdg_access_token")?.value;
  const refreshToken = cookieStore.get("gdg_refresh_token")?.value;

  if (!accessToken && refreshToken) {
    accessToken = (await refreshAccessToken(refreshToken)) || undefined;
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

  if (backendRes.status === 401 && refreshToken) {
    const nextToken = await refreshAccessToken(refreshToken);
    if (nextToken) {
      backendRes = await fetch(`${BACKEND_API_URL}/auth/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${nextToken}`,
        },
        body: JSON.stringify(body),
        cache: "no-store",
      });
    }
  }

  const parsed = await safeJson(backendRes);
  if (!parsed.ok) {
    return NextResponse.json(
      { detail: parsed.detail },
      { status: backendRes.status >= 400 ? backendRes.status : 502 }
    );
  }
  return NextResponse.json(parsed.data, { status: backendRes.status });
}
