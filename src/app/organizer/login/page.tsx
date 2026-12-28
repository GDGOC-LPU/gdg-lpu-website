import { redirect } from "next/navigation";

export default async function OrganizerLoginRedirect({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await searchParams;
  const next = sp?.next ? `?next=${encodeURIComponent(sp.next)}` : "?next=/organizer";
  redirect(`/login${next}`);
}
