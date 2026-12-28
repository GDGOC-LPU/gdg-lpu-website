import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { TeamDashboardClient } from "@/components/team/TeamDashboardClient";
import { refreshTokens } from "@/lib/security";

export const dynamic = "force-dynamic";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

export default async function TeamDashboardPage() {
  const cookieStore = await cookies();
  let token = cookieStore.get("gdg_access_token")?.value;
  const refreshToken = cookieStore.get("gdg_refresh_token")?.value;

  if (!token && refreshToken) {
    const refreshed = await refreshTokens(refreshToken);
    token = refreshed?.access_token;
  }

  if (!token) {
    redirect("/login?next=/team/dashboard");
  }

  let data = null;
  try {
    let res = await fetch(`${BACKEND_API_URL}/team-portal/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (res.status === 401 && refreshToken) {
      const refreshed = await refreshTokens(refreshToken);
      if (refreshed) {
        res = await fetch(`${BACKEND_API_URL}/team-portal/me`, {
          headers: { Authorization: `Bearer ${refreshed.access_token}` },
          cache: "no-store",
        });
      }
    }
    if (res.ok) {
      data = await res.json();
    }
  } catch {
    data = null;
  }

  if (!data) {
    redirect("/login?next=/team/dashboard");
  }

  const backendOrigin =
    process.env.NEXT_PUBLIC_BACKEND_ORIGIN || process.env.BACKEND_ORIGIN || "http://localhost:8000";

  return <TeamDashboardClient initialData={data} backendOrigin={backendOrigin} />;
}
