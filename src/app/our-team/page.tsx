import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { Team } from "@/components/Team";
import {
  getPublicOrganisers,
  getPublicTeamMembers,
  getSiteContent,
  getTeamDepartments,
} from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const [organisers, departments, members, siteContent] = await Promise.all([
    getPublicOrganisers(),
    getTeamDepartments(),
    getPublicTeamMembers(),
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
            <p className="text-xs font-bold uppercase tracking-widest text-[#34A853]">
              People & Leadership
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#202124] sm:text-5xl">
              MEET THE PEOPLE BEHIND GDG LPU
            </h1>
            <p className="mt-4 max-w-2xl text-base text-[#5F6368] sm:text-lg">
              Organisers, leads, and core team contributors building the developer ecosystem at
              Lovely Professional University.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <Team
            organisers={organisers}
            departments={departments}
            members={members}
            backendOrigin={backendOrigin}
          />
        </section>
      </main>
      <Footer siteContent={siteContent} />
    </div>
  );
}
