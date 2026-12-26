import { NextRequest, NextResponse } from "next/server";
import { validateCsrfOrigin } from "@/lib/security";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";
const BACKEND_API_KEY = process.env.BACKEND_API_KEY || "";

const ALLOWED_PUBLIC_TEAM_PATHS = new Set([
  "form-config",
  "upload-avatar",
  "register",
]);

async function handle(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const csrfError = validateCsrfOrigin(request);
  if (csrfError) return csrfError;

  const { path } = await context.params;
  const joined = path.join("/");
  if (!ALLOWED_PUBLIC_TEAM_PATHS.has(joined)) {
    return NextResponse.json({ detail: "Not found" }, { status: 404 });
  }

  const targetUrl = `${BACKEND_API_URL}/team-portal/${joined}`;
  const contentType = request.headers.get("content-type") || "";
  const headers: Record<string, string> = {
    "X-API-KEY": BACKEND_API_KEY,
  };

  let body: BodyInit | undefined;
  if (request.method !== "GET" && request.method !== "HEAD") {
    if (contentType.includes("multipart/form-data")) {
      body = await request.formData();
    } else {
      headers["Content-Type"] = "application/json";
      const text = await request.text();
      if (text) body = text;
    }
  }

  const backendRes = await fetch(targetUrl, {
    method: request.method,
    headers,
    body,
    cache: "no-store",
  });

  const data = await backendRes.json().catch(() => ({ detail: "Invalid backend response" }));
  return NextResponse.json(data, { status: backendRes.status });
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return handle(req, ctx);
}
export async function POST(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return handle(req, ctx);
}
