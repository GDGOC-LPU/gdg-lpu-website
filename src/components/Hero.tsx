import Image from "next/image";
import { ArrowRight, Calendar, Code2, ExternalLink, GitBranch, Sparkles, Terminal, Users } from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-[#E8EAED] bg-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:24px_24px] opacity-55" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E8EAED] bg-[#F8F9FA] px-3.5 py-1.5 text-xs font-medium text-[#5F6368] shadow-2xs">
            <span className="flex gap-1">
              <span className="h-2 w-2 rounded-full bg-[#4285F4]" />
              <span className="h-2 w-2 rounded-full bg-[#EA4335]" />
              <span className="h-2 w-2 rounded-full bg-[#FBBC04]" />
              <span className="h-2 w-2 rounded-full bg-[#34A853]" />
            </span>
            Google Developer Groups on Campus · Lovely Professional University
          </div>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-[#202124] sm:text-5xl lg:text-6xl">
            BUILD.{" "}
            <span className="text-[#4285F4]">LEARN.</span>{" "}
            <span className="text-[#34A853]">INNOVATE.</span>
          </h1>

          <p className="mt-4 text-xl font-medium text-[#202124] sm:text-2xl">
            Welcome to GDG on Campus Lovely Professional University.
          </p>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5F6368] sm:text-lg">
            A community of developers, creators and problem solvers coming together to explore
            technology, build meaningful projects and shape the future.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="https://chat.whatsapp.com/Cq4aE8mkt2dINSzqXZPVQj"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-7 py-3.5 text-sm font-bold tracking-wide text-white shadow-sm transition-all hover:bg-[#1967D2] hover:shadow-md"
            >
              JOIN OUR COMMUNITY
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="https://gdg.community.dev/gdg-on-campus-lovely-professional-university-phagwara-india/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#DADCE0] bg-white px-6 py-3.5 text-sm font-bold tracking-wide text-[#202124] transition-all hover:border-[#4285F4] hover:bg-[#F8F9FA]"
            >
              <Calendar className="h-4 w-4 text-[#4285F4]" />
              EXPLORE EVENTS
              <ExternalLink className="h-3.5 w-3.5 text-[#5F6368]" />
            </a>
            <a
              href="https://github.com/GDGOC-LPU"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GDG LPU GitHub Organization"
              className="inline-flex items-center gap-2 rounded-full border border-[#DADCE0] bg-white px-5 py-3.5 text-sm font-bold tracking-wide text-[#202124] transition-all hover:border-[#202124] hover:bg-[#F8F9FA]"
            >
              <GitBranch className="h-4 w-4 text-[#202124]" />
              GITHUB
            </a>
          </div>
        </div>

        <div className="relative lg:col-span-5">
          <div className="relative rounded-3xl border border-[#E8EAED] bg-[#F8F9FA] p-5 shadow-lg">
            <div className="overflow-hidden rounded-2xl border border-[#E8EAED] bg-white">
              <Image
                src="/brand/hero-banner-blue.png"
                alt="GDG LPU Community Banner"
                width={720}
                height={250}
                className="h-auto w-full object-cover"
                priority
              />
            </div>

            <div className="mt-4 rounded-2xl border border-[#E8EAED] bg-[#202124] p-4 text-xs text-white shadow-sm">
              <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#EA4335]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FBBC04]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#34A853]" />
                </div>
                <span className="font-mono text-[11px] text-white/60">gdg-lpu.ts</span>
              </div>
              <pre className="overflow-x-auto font-mono leading-relaxed text-[#E8EAED]">
                <code>{`const chapter = {
  name: "GDG on Campus LPU",
  location: "Phagwara, Punjab",
  pillars: ["Learn", "Build", "Connect", "Innovate"],
  openToAllStudents: true,
};`}</code>
              </pre>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="animate-float-slow flex items-center gap-2 rounded-xl border border-[#E8EAED] bg-white px-3 py-2.5 shadow-2xs">
                <Code2 className="h-4 w-4 text-[#4285F4]" />
                <span className="text-xs font-medium">Open Source</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-[#E8EAED] bg-white px-3 py-2.5 shadow-2xs">
                <Terminal className="h-4 w-4 text-[#EA4335]" />
                <span className="text-xs font-medium">Hackathons</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-[#E8EAED] bg-white px-3 py-2.5 shadow-2xs">
                <Users className="h-4 w-4 text-[#34A853]" />
                <span className="text-xs font-medium">Peer Mentors</span>
              </div>
            </div>

            <div className="pointer-events-none absolute -right-3 -top-3 flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E8EAED] bg-white shadow-md">
              <Sparkles className="h-5 w-5 text-[#FBBC04]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
