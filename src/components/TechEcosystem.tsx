import {
  Brain,
  Cloud,
  Code,
  Cpu,
  GitBranch,
  Globe,
  Layers,
  Smartphone,
  Terminal,
} from "lucide-react";

const TECH_AREAS = [
  { name: "Web Development", icon: Globe, color: "text-[#4285F4]" },
  { name: "Android Development", icon: Smartphone, color: "text-[#34A853]" },
  { name: "Artificial Intelligence", icon: Brain, color: "text-[#EA4335]" },
  { name: "Machine Learning", icon: Cpu, color: "text-[#FBBC04]" },
  { name: "Cloud Computing", icon: Cloud, color: "text-[#4285F4]" },
  { name: "Google Technologies", icon: Code, color: "text-[#34A853]" },
  { name: "Open Source", icon: GitBranch, color: "text-[#202124]" },
  { name: "UI/UX Design", icon: Layers, color: "text-[#EA4335]" },
  { name: "Competitive Programming", icon: Terminal, color: "text-[#4285F4]" },
];

export function TechEcosystem() {
  return (
    <section className="border-y border-[#E8EAED] bg-[#F8F9FA] py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#34A853]">
            Technology Ecosystem
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
            Explore Domains & Developer Tracks
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-[#5F6368]">
            Collaborate with peers and mentors across modern engineering disciplines.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {TECH_AREAS.map((area) => {
            const Icon = area.icon;
            return (
              <div
                key={area.name}
                className="flex items-center gap-4 rounded-2xl border border-[#E8EAED] bg-white p-5 shadow-2xs transition-all hover:border-[#4285F4]/50 hover:shadow-sm"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F8F9FA]">
                  <Icon className={`h-5 w-5 ${area.color}`} />
                </div>
                <span className="text-base font-semibold text-[#202124]">{area.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
