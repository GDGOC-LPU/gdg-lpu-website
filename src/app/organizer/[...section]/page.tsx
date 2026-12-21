import { notFound } from "next/navigation";
import { CrmDashboard } from "@/components/admin/CrmDashboard";
import { requireOrganizerSession, resolveOrganizerTab } from "@/lib/organizerSession";

export const dynamic = "force-dynamic";

export default async function OrganizerSectionPage({
  params,
}: {
  params: Promise<{ section: string[] }>;
}) {
  const { section } = await params;
  const tab = resolveOrganizerTab(section);
  if (!tab) {
    notFound();
  }
  const nextPath = `/organizer/${section.join("/")}`;
  const { user, backendOrigin } = await requireOrganizerSession(nextPath);
  return <CrmDashboard initialUser={user} backendOrigin={backendOrigin} initialTab={tab} />;
}
