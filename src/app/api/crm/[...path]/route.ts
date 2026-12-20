import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { safeJson } from "@/lib/safeJson";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

const ALLOWED_CRM_PREFIXES = new Set([
  "events",
  "organisers",
  "team",
  "cms",
  "users",
  "team-portal",
  "recruitment",
  "bulk-email",
  "speakers",
  "sponsors",
]);

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("gdg_access_token")?.value;

  if (!accessToken) {
    return NextResponse.json({ detail: "Authentication required" }, { status: 401 });
  }

  const { path } = await context.params;
  if (
    path.length === 0 ||
    path.some((seg) => seg === ".." || seg === "." || seg.includes("\\") || seg.includes("\0")) ||
    !ALLOWED_CRM_PREFIXES.has(path[0])
  ) {
    return NextResponse.json({ detail: "Invalid API route" }, { status: 400 });
  }

  const joinedPath = path.join("/");
  const search = request.nextUrl.search;
  const targetUrl = `${BACKEND_API_URL}/${joinedPath}${search}`;

  const contentType = request.headers.get("content-type") || "";
  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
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

  let backendRes = await fetch(targetUrl, {
    method: request.method,
    headers,
    body,
    cache: "no-store",
    redirect: "manual",
  });

  if (backendRes.status === 307 || backendRes.status === 308) {
    const location = backendRes.headers.get("location");
    if (location) {
      const redirectUrl = location.startsWith("http")
        ? location
        : `${new URL(BACKEND_API_URL).origin}${location}`;
      backendRes = await fetch(redirectUrl, {
        method: request.method,
        headers,
        body,
        cache: "no-store",
      });
    }
  }

  if (request.method !== "GET" && backendRes.ok) {
    revalidatePath("/");
    revalidatePath("/events");
    revalidatePath("/team");
    revalidatePath("/projects");
    revalidatePath("/resources");
    revalidatePath("/about");
    revalidatePath("/join");
  }

  const resContentType = backendRes.headers.get("content-type") || "";
  if (resContentType.includes("application/json")) {
    const parsed = await safeJson(backendRes);
    if (parsed.ok) {
      return NextResponse.json(parsed.data, { status: backendRes.status });
    }
    return NextResponse.json(
      { detail: parsed.detail },
      { status: backendRes.status >= 400 ? backendRes.status : 502 }
    );
  }
  if (resContentType.includes("text/html")) {
    return NextResponse.json(
      {
        detail: `Backend returned HTML instead of JSON (HTTP ${backendRes.status}). Verify BACKEND_API_URL points to the FastAPI /api/v1 endpoint.`,
      },
      { status: backendRes.status >= 400 ? backendRes.status : 502 }
    );
  }
  const buf = await backendRes.arrayBuffer();
  const outHeaders: Record<string, string> = {};
  if (resContentType) outHeaders["Content-Type"] = resContentType;
  const disp = backendRes.headers.get("content-disposition");
  if (disp) outHeaders["Content-Disposition"] = disp;
  return new NextResponse(buf, { status: backendRes.status, headers: outHeaders });
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, ctx);
}
export async function POST(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, ctx);
}
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, ctx);
}
export async function PUT(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, ctx);
}
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(req, ctx);
}
