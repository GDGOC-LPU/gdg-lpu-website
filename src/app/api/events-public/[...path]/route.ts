import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";
const ALLOWED_ACTIONS = new Set(["track-view", "track-click", "register"]);

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  if (path.length !== 2 || path[1] !== "register") {
    return NextResponse.json({ detail: "Not found" }, { status: 404 });
  }
  const eventId = path[0];
  const cookieStore = await cookies();
  let vid = cookieStore.get("gdg_vid")?.value;
  const isNewVid = !vid;
  if (!vid) {
    vid = crypto.randomUUID();
  }

  const source = request.nextUrl.searchParams.get("source") || "/events";
  const backendUrl = `${BACKEND_API_URL}/events/${encodeURIComponent(eventId)}/register?source=${encodeURIComponent(source)}`;

  const apiKey = process.env.BACKEND_API_KEY || process.env.X_API_KEY || "";
  const res = await fetch(backendUrl, {
    method: "GET",
    headers: {
      ...(apiKey ? { "X-API-KEY": apiKey } : {}),
      "User-Agent": request.headers.get("user-agent") || "",
      Referer: request.headers.get("referer") || "",
      Cookie: `gdg_vid=${vid}`,
    },
    redirect: "manual",
    cache: "no-store",
  });

  const location = res.headers.get("location");
  if ((res.status === 302 || res.status === 307 || res.status === 308) && location) {
    const out = NextResponse.redirect(location, 302);
    if (isNewVid) {
      out.cookies.set("gdg_vid", vid, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 90,
      });
    }
    return out;
  }

  return NextResponse.json(
    { detail: "Registration link unavailable." },
    { status: res.status >= 400 ? res.status : 400 }
  );
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  if (path.length !== 2 || !ALLOWED_ACTIONS.has(path[1])) {
    return NextResponse.json({ detail: "Not found" }, { status: 404 });
  }

  const [eventId, action] = path;
  const cookieStore = await cookies();
  let vid = cookieStore.get("gdg_vid")?.value;
  const isNewVid = !vid;
  if (!vid) {
    vid = crypto.randomUUID();
  }

  const body = await request.json().catch(() => ({}));
  const apiKey = process.env.BACKEND_API_KEY || process.env.X_API_KEY || "";
  const backendRes = await fetch(
    `${BACKEND_API_URL}/events/${encodeURIComponent(eventId)}/${action}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(apiKey ? { "X-API-KEY": apiKey } : {}),
        "User-Agent": request.headers.get("user-agent") || "",
        Referer: request.headers.get("referer") || "",
      },
      body: JSON.stringify({ ...body, visitor_id: vid }),
      cache: "no-store",
    }
  );

  const data = await backendRes.json().catch(() => ({ recorded: false }));
  const out = NextResponse.json(data, { status: backendRes.status });
  if (isNewVid) {
    out.cookies.set("gdg_vid", vid, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 90,
    });
  }
  return out;
}
