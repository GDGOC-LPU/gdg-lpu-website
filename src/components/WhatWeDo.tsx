import { BookOpen, Hammer, Lightbulb, Users } from "lucide-react";

const PILLARS = [
  {
    title: "LEARN",
    description: "Workshops, technical sessions and hands-on learning.",
    icon: BookOpen,
    color: "text-[#4285F4]",
    bg: "bg-[#E8F0FE]",
    border: "hover:border-[#4285F4]",
  },
  {
    title: "BUILD",
    description: "Projects, experimentation and practical development.",
    icon: Hammer,
    color: "text-[#EA4335]",
    bg: "bg-[#FCE8E6]",
    border: "hover:border-[#EA4335]",
  },
  {
    title: "CONNECT",
    description: "Meet developers, mentors and technology enthusiasts.",
    icon: Users,
    color: "text-[#FBBC04]",
    bg: "bg-[#FEF7E0]",
    border: "hover:border-[#FBBC04]",
  },
  {
    title: "INNOVATE",
    description: "Hackathons, open source and creative problem-solving.",
    icon: Lightbulb,
    color: "text-[#34A853]",
    bg: "bg-[#E6F4EA]",
    border: "hover:border-[#34A853]",
  },
];

export function WhatWeDo() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#4285F4]">
            What We Do
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
            Learn. Build. Connect. Innovate.
          </h2>
          <p className="mt-3 text-base text-[#5F6368]">
            Everything we do at GDG LPU is designed to help students bridge the gap between theory
            and real-world engineering.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className={`group rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${pillar.border}`}
              >
                <div
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${pillar.bg}`}
                >
                  <Icon className={`h-6 w-6 ${pillar.color}`} />
                </div>
                <h3 className="mt-5 text-lg font-bold tracking-tight text-[#202124]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5F6368]">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
