import { EventsExplorer } from "@/components/EventsExplorer";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getPublicEvents, getSiteContent } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const [events, siteContent] = await Promise.all([
    getPublicEvents({ timeframe: "all" }),
    getSiteContent(),
  ]);
  const backendOrigin =
    process.env.NEXT_PUBLIC_BACKEND_ORIGIN || process.env.BACKEND_ORIGIN || "http://localhost:8000";

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-[#E8EAED] bg-[#F8F9FA] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-widest text-[#EA4335]">
              Events & Sessions
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#202124] sm:text-5xl">
              DISCOVER GDG LPU EVENTS
            </h1>
            <p className="mt-4 max-w-2xl text-base text-[#5F6368] sm:text-lg">
              Explore upcoming and past workshops, hackathons, technical talks, and community
              meetups at Lovely Professional University.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <EventsExplorer events={events} backendOrigin={backendOrigin} />
        </section>
      </main>
      <Footer siteContent={siteContent} />
    </div>
  );
}
