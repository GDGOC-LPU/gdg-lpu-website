import { NextRequest, NextResponse } from "next/server";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") || "";
  const res = await fetch(
    `${BACKEND_API_URL}/email/unsubscribe?token=${encodeURIComponent(token)}`,
    { cache: "no-store" }
  );
  const html = await res.text();
  return new NextResponse(html, {
    status: res.status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    },
  });
}

export async function POST(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") || "";
  const res = await fetch(
    `${BACKEND_API_URL}/email/unsubscribe?token=${encodeURIComponent(token)}`,
    { method: "POST", cache: "no-store" }
  );
  const body = await res.text();
  return new NextResponse(body, {
    status: res.status,
    headers: {
      "Content-Type": "application/json",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
