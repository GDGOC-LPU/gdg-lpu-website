import { NextRequest, NextResponse } from "next/server";
import { safeJson } from "@/lib/safeJson";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const backendRes = await fetch(`${BACKEND_API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const parsed = await safeJson<{ access_token?: string; refresh_token?: string; detail?: string }>(backendRes);
    if (!parsed.ok) {
      return NextResponse.json(
        { detail: parsed.detail },
        { status: backendRes.status >= 400 ? backendRes.status : 502 }
      );
    }

    const data = parsed.data;
    if (!backendRes.ok || !data.access_token) {
      return NextResponse.json(data, { status: backendRes.ok ? 502 : backendRes.status });
    }

    const meRes = await fetch(`${BACKEND_API_URL}/users/me`, {
      headers: { Authorization: `Bearer ${data.access_token}` },
    });
    const meParsed = meRes.ok ? await safeJson(meRes) : null;
    const user = meParsed && meParsed.ok ? meParsed.data : null;

    const response = NextResponse.json({ success: true, user });
    const isHttps =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.nextUrl.protocol === "https:" ||
      process.env.COOKIE_SECURE === "true";

    response.cookies.set("gdg_access_token", data.access_token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60,
    });

    if (data.refresh_token) {
      response.cookies.set("gdg_refresh_token", data.refresh_token, {
        httpOnly: true,
        sameSite: "lax",
        secure: isHttps,
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return response;
  } catch (err) {
    return NextResponse.json(
      { detail: err instanceof Error ? err.message : "Login failed" },
      { status: 500 }
    );
  }
}
