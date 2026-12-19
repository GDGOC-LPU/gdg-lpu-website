import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { Resources } from "@/components/Resources";
import { getPublicResources, getSiteContent } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function ResourcesPage() {
  const [cmsResources, siteContent] = await Promise.all([
    getPublicResources(),
    getSiteContent(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-[#E8EAED] bg-[#F8F9FA] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-widest text-[#34A853]">
              Learning Hub
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#202124] sm:text-5xl">
              DEVELOPER RESOURCES
            </h1>
            <p className="mt-4 max-w-2xl text-base text-[#5F6368] sm:text-lg">
              Verified documentation, official Google developer pathways, and curated roadmaps for
              LPU students.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <Resources cmsResources={cmsResources} />
        </section>
      </main>
      <Footer siteContent={siteContent} />
    </div>
  );
}
