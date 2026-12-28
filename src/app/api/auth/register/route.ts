import { NextRequest, NextResponse } from "next/server";
import { safeJson } from "@/lib/safeJson";
import { setAuthCookies, validateCsrfOrigin } from "@/lib/security";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";
const BACKEND_API_KEY = process.env.BACKEND_API_KEY || process.env.X_API_KEY || "";

export async function POST(request: NextRequest) {
  const csrfError = validateCsrfOrigin(request);
  if (csrfError) return csrfError;

  try {
    const raw = await request.json();
    let phone = String(raw?.phone || "").trim().replace(/[\s-]/g, "");
    if (/^\d{10}$/.test(phone)) {
      phone = `+91${phone}`;
    } else if (!phone.startsWith("+") && /^\d{11,15}$/.test(phone)) {
      phone = `+${phone}`;
    }
    // Strictly allowlist signup fields; role is always assigned server-side as ["attendee"]
    const payload = {
      first_name: String(raw?.first_name || "").trim(),
      last_name: String(raw?.last_name || "").trim(),
      email: String(raw?.email || "").trim().toLowerCase(),
      phone,
      password: String(raw?.password || ""),
    };

    const backendRes = await fetch(`${BACKEND_API_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(BACKEND_API_KEY ? { "X-API-KEY": BACKEND_API_KEY } : {}),
      },
      body: JSON.stringify(payload),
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
    setAuthCookies(
      response,
      { access_token: data.access_token, refresh_token: data.refresh_token },
      request
    );
    return response;
  } catch (err) {
    return NextResponse.json(
      { detail: err instanceof Error ? err.message : "Registration failed" },
      { status: 500 }
    );
  }
}
