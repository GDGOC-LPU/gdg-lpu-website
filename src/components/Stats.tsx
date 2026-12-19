import type { SiteContent } from "@/lib/types";

interface StatsProps {
  siteContent: SiteContent;
}

export function Stats({ siteContent }: StatsProps) {
  const items = [
    {
      value: siteContent.stats_members || "[Number]",
      label: "Community Members",
      accent: "border-t-[#4285F4]",
    },
    {
      value: siteContent.stats_events || "[Number]",
      label: "Events Conducted",
      accent: "border-t-[#EA4335]",
    },
    {
      value: siteContent.stats_projects || "[Number]",
      label: "Projects Built",
      accent: "border-t-[#FBBC04]",
    },
    {
      value: siteContent.stats_workshops || "[Number]",
      label: "Workshops Organized",
      accent: "border-t-[#34A853]",
    },
  ];

  return (
    <section className="bg-[#F8F9FA] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {items.map((stat) => (
            <div
              key={stat.label}
              className={`rounded-2xl border border-[#E8EAED] border-t-4 ${stat.accent} bg-white p-6 shadow-xs transition-shadow hover:shadow-md`}
            >
              <p className="text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
                {stat.value}
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#5F6368]">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
