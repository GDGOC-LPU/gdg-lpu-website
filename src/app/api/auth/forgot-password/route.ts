import { NextRequest, NextResponse } from "next/server";
import { safeJson } from "@/lib/safeJson";
import { validateCsrfOrigin } from "@/lib/security";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";
const BACKEND_API_KEY = process.env.BACKEND_API_KEY || "";

export async function POST(request: NextRequest) {
  const csrfError = validateCsrfOrigin(request);
  if (csrfError) return csrfError;

  const body = await request.json().catch(() => ({}));
  const res = await fetch(`${BACKEND_API_URL}/auth/forgot-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": BACKEND_API_KEY,
    },
    body: JSON.stringify(body),
  });
  const parsed = await safeJson(res);
  if (!parsed.ok) {
    return NextResponse.json({ detail: parsed.detail }, { status: res.status >= 400 ? res.status : 502 });
  }
  return NextResponse.json(parsed.data, { status: res.status });
}
