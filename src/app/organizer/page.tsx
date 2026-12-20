import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CrmDashboard } from "@/components/admin/CrmDashboard";
import type { UserItem } from "@/lib/types";

export const dynamic = "force-dynamic";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";
const ORGANIZER_ROLES = new Set([
  "super_admin",
  "admin",
  "organizer",
  "event_manager",
  "content_manager",
  "viewer",
]);

export default async function OrganizerPortalPage() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("gdg_access_token")?.value;

  if (!accessToken) {
    redirect("/organizer/login");
  }

  let user: UserItem | null = null;
  try {
    const res = await fetch(`${BACKEND_API_URL}/users/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (res.ok) {
      user = await res.json();
    }
  } catch {
    user = null;
  }

  if (!user || !user.roles?.some((r) => ORGANIZER_ROLES.has(r))) {
    redirect("/organizer/login");
  }

  const backendOrigin =
    process.env.NEXT_PUBLIC_BACKEND_ORIGIN || process.env.BACKEND_ORIGIN || "http://localhost:8000";

  return <CrmDashboard initialUser={user} backendOrigin={backendOrigin} />;
}
