import { CommunityShowcase } from "@/components/CommunityShowcase";
import { Events } from "@/components/Events";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { JoinCommunity } from "@/components/JoinCommunity";
import { Navbar } from "@/components/Navbar";
import { Stats } from "@/components/Stats";
import { TechEcosystem } from "@/components/TechEcosystem";
import { WhatWeDo } from "@/components/WhatWeDo";
import {
  getPublicAnnouncements,
  getPublicEvents,
  getPublicOrganisers,
  getPublicProjects,
  getSiteContent,
} from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [siteContent, upcomingEvents, announcements, projects, organisers] = await Promise.all([
    getSiteContent(),
    getPublicEvents({ timeframe: "upcoming" }),
    getPublicAnnouncements(),
    getPublicProjects(),
    getPublicOrganisers(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Stats siteContent={siteContent} />
        <WhatWeDo />
        <Events events={upcomingEvents.slice(0, 6)} />
        <TechEcosystem />
        <CommunityShowcase
          announcements={announcements}
          projects={projects}
          organisers={organisers}
        />
        <JoinCommunity joinUrl={siteContent.join_us_url} />
      </main>
      <Footer siteContent={siteContent} />
    </div>
  );
}
