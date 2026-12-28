import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AttendeeDashboardClient } from "@/components/attendee/AttendeeDashboardClient";
import { getPublicEvents } from "@/lib/api";
import type { EventItem } from "@/lib/types";

export const dynamic = "force-dynamic";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";
const BACKEND_API_KEY = process.env.BACKEND_API_KEY || process.env.X_API_KEY || "";

export default async function AttendeePortalPage() {
  const cookieStore = await cookies();
  let token = cookieStore.get("gdg_access_token")?.value;
  const refreshToken = cookieStore.get("gdg_refresh_token")?.value;

  if (!token && refreshToken) {
    try {
      const refreshRes = await fetch(`${BACKEND_API_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
        cache: "no-store",
      });
      if (refreshRes.ok) {
        const refreshed = await refreshRes.json();
        token = refreshed?.access_token;
      }
    } catch {
      token = undefined;
    }
  }

  if (!token) {
    redirect("/login?next=/attendee");
  }

  let user = null;
  try {
    const res = await fetch(`${BACKEND_API_URL}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (res.ok) {
      user = await res.json();
    }
  } catch {
    user = null;
  }

  if (!user) {
    redirect("/login?next=/attendee");
  }

  let myApplication = null;
  try {
    const appRes = await fetch(`${BACKEND_API_URL}/recruitment/my-application`, {
      headers: {
        Authorization: `Bearer ${token}`,
        ...(BACKEND_API_KEY ? { "X-API-KEY": BACKEND_API_KEY } : {}),
      },
      cache: "no-store",
    });
    if (appRes.ok) {
      const appData = await appRes.json();
      myApplication = appData?.application || null;
    }
  } catch {
    myApplication = null;
  }

  let myCertificates = [];
  try {
    const certRes = await fetch(`${BACKEND_API_URL}/certificates/my`, {
      headers: {
        Authorization: `Bearer ${token}`,
        ...(BACKEND_API_KEY ? { "X-API-KEY": BACKEND_API_KEY } : {}),
      },
      cache: "no-store",
    });
    if (certRes.ok) {
      const certData = await certRes.json();
      myCertificates = Array.isArray(certData) ? certData : [];
    }
  } catch {
    myCertificates = [];
  }

  const events: EventItem[] = await getPublicEvents();
  const upcoming = events.filter(
    (ev) => ev.publication_status === "published" && ev.status !== "completed" && ev.status !== "cancelled"
  );

  return (
    <AttendeeDashboardClient
      user={user}
      myApplication={myApplication}
      myCertificates={myCertificates}
      upcomingEvents={upcoming.slice(0, 10)}
    />
  );
}
