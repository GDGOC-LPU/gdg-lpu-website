import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { TeamDashboardClient } from "@/components/team/TeamDashboardClient";

export const dynamic = "force-dynamic";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

export default async function TeamDashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("gdg_access_token")?.value;

  if (!token) {
    redirect("/team/login");
  }

  let data = null;
  try {
    const res = await fetch(`${BACKEND_API_URL}/team-portal/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (res.ok) {
      data = await res.json();
    }
  } catch {
    data = null;
  }

  if (!data) {
    redirect("/team/login");
  }

  const backendOrigin =
    process.env.NEXT_PUBLIC_BACKEND_ORIGIN || process.env.BACKEND_ORIGIN || "http://localhost:8000";

  return <TeamDashboardClient initialData={data} backendOrigin={backendOrigin} />;
}
