import { CrmDashboard } from "@/components/admin/CrmDashboard";
import { requireOrganizerSession } from "@/lib/organizerSession";

export const dynamic = "force-dynamic";

export default async function OrganizerPortalPage() {
  const { user, backendOrigin } = await requireOrganizerSession("/organizer");
  return <CrmDashboard initialUser={user} backendOrigin={backendOrigin} initialTab="overview" />;
}
