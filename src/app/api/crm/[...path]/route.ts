import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { safeJson } from "@/lib/safeJson";
import {
  refreshTokens,
  setAuthCookies,
  validateCsrfOrigin,
  type RefreshedTokens,
} from "@/lib/security";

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
  "certificates",
]);

function isSafePathSegment(seg: string): boolean {
  if (!seg || seg === "." || seg === "..") return false;
  if (seg.includes("/") || seg.includes("\\") || seg.includes("\0")) return false;
  return true;
}

async function fetchBackend(
  targetUrl: string,
  method: string,
  token: string,
  body: BodyInit | undefined,
  isJsonBody: boolean
): Promise<Response | null> {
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
      const backendOrigin = new URL(BACKEND_API_URL).origin;
      let resolved: URL;
      try {
        resolved = new URL(location, backendOrigin);
      } catch {
        return null;
      }
      if (BACKEND_API_URL.startsWith("https://") && resolved.protocol === "http:") {
        resolved.protocol = "https:";
      }
      if (resolved.origin !== backendOrigin) {
        return null;
      }
      res = await fetch(resolved.toString(), {
        method,
        headers,
        body,
        cache: "no-store",
        redirect: "manual",
      });
    }
  }
  return res;
}

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const csrfError = validateCsrfOrigin(request);
  if (csrfError) return csrfError;

  const cookieStore = await cookies();
  let accessToken = cookieStore.get("gdg_access_token")?.value;
  const refreshToken = cookieStore.get("gdg_refresh_token")?.value;
  let refreshedTokens: RefreshedTokens | null = null;

  if (!accessToken && refreshToken) {
    refreshedTokens = await refreshTokens(refreshToken);
    accessToken = refreshedTokens?.access_token;
  }

  if (!accessToken) {
    return NextResponse.json({ detail: "Authentication required" }, { status: 401 });
  }

  const { path } = await context.params;
  if (
    path.length === 0 ||
    path.some((seg) => !isSafePathSegment(seg)) ||
    !ALLOWED_CRM_PREFIXES.has(path[0])
  ) {
    return NextResponse.json({ detail: "Invalid API route" }, { status: 400 });
  }

  const joinedPath = path.map((seg) => encodeURIComponent(seg)).join("/");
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
  if (!backendRes) {
    return NextResponse.json({ detail: "Blocked unsafe backend redirect." }, { status: 502 });
  }

  if (backendRes.status === 401 && refreshToken && !refreshedTokens) {
    refreshedTokens = await refreshTokens(refreshToken);
    if (refreshedTokens) {
      backendRes = await fetchBackend(
        targetUrl,
        request.method,
        refreshedTokens.access_token,
        body,
        isJsonBody
      );
      if (!backendRes) {
        return NextResponse.json({ detail: "Blocked unsafe backend redirect." }, { status: 502 });
      }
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
    if (refreshedTokens) {
      setAuthCookies(res, refreshedTokens, request);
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
  outHeaders["X-Content-Type-Options"] = "nosniff";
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
