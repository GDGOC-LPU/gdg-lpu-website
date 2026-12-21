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
  "email",
  "speakers",
  "sponsors",
]);

async function refreshAccessToken(refreshToken: string): Promise<string | null> {
  try {
    const refreshRes = await fetch(`${BACKEND_API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
    });
    if (!refreshRes.ok) return null;
    const parsed = await safeJson<{ access_token?: string }>(refreshRes);
    return parsed.ok && parsed.data.access_token ? parsed.data.access_token : null;
  } catch {
    return null;
  }
}

async function fetchBackend(
  targetUrl: string,
  method: string,
  token: string,
  body: BodyInit | undefined,
  isJsonBody: boolean
) {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };
  if (isJsonBody) {
    headers["Content-Type"] = "application/json";
  }

  let res = await fetch(targetUrl, {
    method,
    headers,
    body,
    cache: "no-store",
    redirect: "manual",
  });

  if (res.status === 307 || res.status === 308) {
    const location = res.headers.get("location");
    if (location) {
      let redirectUrl = location.startsWith("http")
        ? location
        : `${new URL(BACKEND_API_URL).origin}${location}`;
      if (BACKEND_API_URL.startsWith("https://") && redirectUrl.startsWith("http://")) {
        redirectUrl = `https://${redirectUrl.slice("http://".length)}`;
      }
      res = await fetch(redirectUrl, {
        method,
        headers,
        body,
        cache: "no-store",
      });
    }
  }
  return res;
}

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get("gdg_access_token")?.value;
  const refreshToken = cookieStore.get("gdg_refresh_token")?.value;
  let refreshedToken: string | null = null;

  if (!accessToken && refreshToken) {
    refreshedToken = await refreshAccessToken(refreshToken);
    accessToken = refreshedToken || undefined;
  }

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
  const isMultipart = contentType.includes("multipart/form-data");
  const isJsonBody = request.method !== "GET" && request.method !== "HEAD" && !isMultipart;

  let body: BodyInit | undefined;
  if (request.method !== "GET" && request.method !== "HEAD") {
    if (isMultipart) {
      body = await request.formData();
    } else {
      const text = await request.text();
      if (text) body = text;
    }
  }

  let backendRes = await fetchBackend(targetUrl, request.method, accessToken, body, isJsonBody);

  if (backendRes.status === 401 && refreshToken && !refreshedToken) {
    refreshedToken = await refreshAccessToken(refreshToken);
    if (refreshedToken) {
      backendRes = await fetchBackend(targetUrl, request.method, refreshedToken, body, isJsonBody);
    }
  }

  if (request.method !== "GET" && backendRes.ok) {
    revalidatePath("/");
    revalidatePath("/events");
    revalidatePath("/our-team");
    revalidatePath("/team");
    revalidatePath("/projects");
    revalidatePath("/resources");
    revalidatePath("/about");
    revalidatePath("/join");
  }

  const attachCookie = (res: NextResponse) => {
    if (refreshedToken) {
      res.cookies.set("gdg_access_token", refreshedToken, {
        httpOnly: true,
        sameSite: "lax",
        secure:
          request.headers.get("x-forwarded-proto") === "https" ||
          request.nextUrl.protocol === "https:" ||
          process.env.COOKIE_SECURE === "true",
        path: "/",
        maxAge: 60 * 60,
      });
    }
    return res;
  };

  const resContentType = backendRes.headers.get("content-type") || "";
  if (resContentType.includes("application/json")) {
    const parsed = await safeJson(backendRes);
    if (parsed.ok) {
      return attachCookie(NextResponse.json(parsed.data, { status: backendRes.status }));
    }
    return attachCookie(
      NextResponse.json(
        { detail: parsed.detail },
        { status: backendRes.status >= 400 ? backendRes.status : 502 }
      )
    );
  }
  if (resContentType.includes("text/html")) {
    return attachCookie(
      NextResponse.json(
        {
          detail: `Backend returned HTML instead of JSON (HTTP ${backendRes.status}). Verify BACKEND_API_URL points to the FastAPI /api/v1 endpoint.`,
        },
        { status: backendRes.status >= 400 ? backendRes.status : 502 }
      )
    );
  }
  const buf = await backendRes.arrayBuffer();
  const outHeaders: Record<string, string> = {};
  if (resContentType) outHeaders["Content-Type"] = resContentType;
  const disp = backendRes.headers.get("content-disposition");
  if (disp) outHeaders["Content-Disposition"] = disp;
  return attachCookie(new NextResponse(buf, { status: backendRes.status, headers: outHeaders }));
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
