import { NextRequest, NextResponse } from "next/server";
import { safeJson } from "@/lib/safeJson";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

export interface RefreshedTokens {
  access_token: string;
  refresh_token?: string;
}

export function shouldUseSecureCookies(request?: NextRequest): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  if (process.env.NODE_ENV === "production") return true;
  if (request?.nextUrl.protocol === "https:") return true;
  return false;
}

export function setAuthCookies(
  response: NextResponse,
  tokens: RefreshedTokens,
  request?: NextRequest
): void {
  const secure = shouldUseSecureCookies(request);
  response.cookies.set("gdg_access_token", tokens.access_token, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 60 * 60 * 24,
  });

  if (tokens.refresh_token) {
    response.cookies.set("gdg_refresh_token", tokens.refresh_token, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }
}

export function clearAuthCookies(response: NextResponse, request?: NextRequest): void {
  const secure = shouldUseSecureCookies(request);
  for (const name of ["gdg_access_token", "gdg_refresh_token"]) {
    response.cookies.set(name, "", {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: 0,
    });
  }
}

function getAllowedOrigins(request: NextRequest): Set<string> {
  const allowed = new Set<string>();
  allowed.add(request.nextUrl.origin);

  const host = request.headers.get("host");
  if (host) {
    allowed.add(`https://${host}`);
    if (process.env.NODE_ENV !== "production") {
      allowed.add(`http://${host}`);
    }
  }

  for (const raw of [process.env.FRONTEND_URL, process.env.FRONTEND_ORIGIN, process.env.ALLOWED_ORIGINS]) {
    if (!raw) continue;
    for (const part of raw.split(",")) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      try {
        allowed.add(new URL(trimmed).origin);
      } catch {
        // Ignore malformed env origins
      }
    }
  }

  return allowed;
}

export function validateCsrfOrigin(request: NextRequest): NextResponse | null {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return null;
  }

  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite === "cross-site") {
    return NextResponse.json({ detail: "Cross-site request blocked." }, { status: 403 });
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    return null;
  }

  const allowed = getAllowedOrigins(request);
  if (!allowed.has(origin)) {
    return NextResponse.json({ detail: "Invalid request origin." }, { status: 403 });
  }

  return null;
}

export async function refreshTokens(refreshToken: string): Promise<RefreshedTokens | null> {
  try {
    const refreshRes = await fetch(`${BACKEND_API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
    });
    if (!refreshRes.ok) return null;
    const parsed = await safeJson<{ access_token?: string; refresh_token?: string }>(refreshRes);
    if (!parsed.ok || !parsed.data.access_token) return null;
    return {
      access_token: parsed.data.access_token,
      refresh_token: parsed.data.refresh_token,
    };
  } catch {
    return null;
  }
}
