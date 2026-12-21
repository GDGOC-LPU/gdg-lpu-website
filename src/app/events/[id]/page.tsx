import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { EventPublicView } from "@/components/EventPublicView";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getPublicEventDetail, getSiteContent, resolveMediaUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [event, siteContent] = await Promise.all([
    getPublicEventDetail(id),
    getSiteContent(),
  ]);

  if (!event) {
    notFound();
  }

  const hydratedTeam = (event.assigned_team || []).map((m) => ({
    ...m,
    profile_picture: resolveMediaUrl(m.profile_picture),
  }));

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#5F6368] hover:text-[#202124]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Events
          </Link>

          <div className="mt-6">
            <EventPublicView
              event={{
                ...event,
                cover_image_url: resolveMediaUrl(event.cover_image_url),
                assigned_team: hydratedTeam,
              }}
            />
          </div>
        </div>
      </main>
      <Footer siteContent={siteContent} />
    </div>
  );
}
