import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { refreshTokens } from "@/lib/security";
import type { UserItem } from "@/lib/types";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

const ORGANIZER_ROLES = new Set([
  "super_admin",
  "admin",
  "organizer",
  "event_manager",
  "content_manager",
  "viewer",
]);

const ORGANIZER_PERMISSIONS = new Set([
  "manage_events",
  "manage_recruitment",
  "manage_team",
  "manage_content",
  "send_bulk_mail",
  "view_analytics",
]);

export type OrganizerTabId =
  | "overview"
  | "recruitment"
  | "applications"
  | "events"
  | "certificates"
  | "organisers"
  | "team"
  | "cms"
  | "bulk_mail"
  | "users"
  | "security"
  | "audit"
  | "profile";

const SEGMENT_TO_TAB: Record<string, OrganizerTabId> = {
  overview: "overview",
  recruitment: "recruitment",
  applications: "applications",
  events: "events",
  certificates: "certificates",
  organisers: "organisers",
  organizers: "organisers",
  team: "team",
  cms: "cms",
  "bulk-mail": "bulk_mail",
  bulk_mail: "bulk_mail",
  users: "users",
  security: "security",
  audit: "audit",
  profile: "profile",
};

export function resolveOrganizerTab(segments?: string[]): OrganizerTabId | null {
  if (!segments || segments.length === 0) return "overview";
  const first = segments[0]?.toLowerCase() || "";
  return SEGMENT_TO_TAB[first] || null;
}

export async function requireOrganizerSession(nextPath: string): Promise<{
  user: UserItem;
  backendOrigin: string;
}> {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get("gdg_access_token")?.value;
  const refreshToken = cookieStore.get("gdg_refresh_token")?.value;

  if (!accessToken && refreshToken) {
    const refreshed = await refreshTokens(refreshToken);
    accessToken = refreshed?.access_token;
  }

  const loginUrl =
    nextPath && nextPath !== "/organizer"
      ? `/login?next=${encodeURIComponent(nextPath)}`
      : "/login";

  if (!accessToken) {
    redirect(loginUrl);
  }

  let user: UserItem | null = null;
  try {
    let res = await fetch(`${BACKEND_API_URL}/users/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (res.status === 401 && refreshToken) {
      const refreshed = await refreshTokens(refreshToken);
      if (refreshed) {
        res = await fetch(`${BACKEND_API_URL}/users/me`, {
          headers: { Authorization: `Bearer ${refreshed.access_token}` },
          cache: "no-store",
        });
      }
    }
    if (res.ok) {
      user = await res.json();
    }
  } catch {
    user = null;
  }

  const hasOrganizerRole = Boolean(user?.roles?.some((r) => ORGANIZER_ROLES.has(r)));
  const hasOrganizerPerm = Boolean(user?.permissions?.some((p) => ORGANIZER_PERMISSIONS.has(p)));
  if (!user || (!hasOrganizerRole && !hasOrganizerPerm)) {
    redirect(loginUrl);
  }

  const backendOrigin =
    process.env.NEXT_PUBLIC_BACKEND_ORIGIN || process.env.BACKEND_ORIGIN || "http://localhost:8000";

  return { user, backendOrigin };
}
