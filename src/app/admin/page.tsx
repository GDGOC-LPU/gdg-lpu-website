import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CrmDashboard } from "@/components/admin/CrmDashboard";
import type { UserItem } from "@/lib/types";

export const dynamic = "force-dynamic";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";

export default async function AdminPage() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("gdg_access_token")?.value;

  if (!accessToken) {
    redirect("/admin/login");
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

  if (!user) {
    redirect("/admin/login");
  }

  const backendOrigin =
    process.env.NEXT_PUBLIC_BACKEND_ORIGIN || process.env.BACKEND_ORIGIN || "http://localhost:8000";

  return <CrmDashboard initialUser={user} backendOrigin={backendOrigin} />;
}
