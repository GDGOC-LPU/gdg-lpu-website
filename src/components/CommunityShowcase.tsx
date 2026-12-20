import Link from "next/link";
import { ArrowRight, Award, Code2, Megaphone, Sparkles, Terminal } from "lucide-react";
import { resolveMediaUrl } from "@/lib/api";
import type { AnnouncementItem, OrganiserItem, ProjectItem } from "@/lib/types";

interface CommunityShowcaseProps {
  announcements: AnnouncementItem[];
  projects: ProjectItem[];
  organisers: OrganiserItem[];
}

const HIGHLIGHTS = [
  {
    title: "Student Projects",
    description: "Open-source apps, campus utilities, and developer tools built by LPU students.",
    icon: Code2,
    color: "text-[#4285F4]",
    bg: "bg-[#E8F0FE]",
  },
  {
    title: "Hackathon Participation",
    description: "24-hour build sprints, Solution Challenge teams, and campus innovation jams.",
    icon: Terminal,
    color: "text-[#EA4335]",
    bg: "bg-[#FCE8E6]",
  },
  {
    title: "Workshop Highlights",
    description: "Hands-on labs covering Flutter, Gemini AI, Cloud, and modern Web engineering.",
    icon: Sparkles,
    color: "text-[#FBBC04]",
    bg: "bg-[#FEF7E0]",
  },
  {
    title: "Community Achievements",
    description: "Peer mentorship, open-source contributions, and student speaker milestones.",
    icon: Award,
    color: "text-[#34A853]",
    bg: "bg-[#E6F4EA]",
  },
];

export function CommunityShowcase({
  announcements,
  projects,
  organisers,
}: CommunityShowcaseProps) {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {announcements.length > 0 && (
          <div className="mb-14 space-y-3">
            {announcements.slice(0, 2).map((ann) => (
              <div
                key={ann.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#4285F4]/30 bg-[#E8F0FE]/60 px-6 py-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <Megaphone className="mt-0.5 h-5 w-5 shrink-0 text-[#1967D2]" />
                  <div>
                    <p className="text-sm font-bold text-[#202124]">{ann.title}</p>
                    <p className="text-sm text-[#5F6368]">{ann.message}</p>
                  </div>
                </div>
                {ann.link_url && (
                  <a
                    href={ann.link_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#4285F4] px-4 py-2 text-xs font-bold text-white hover:bg-[#1967D2]"
                  >
                    {ann.link_label || "Learn More"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FBBC04]">
              Community Showcase
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
              Built by Students, for the Campus
            </h2>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#4285F4] hover:underline"
          >
            Explore Projects
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs"
              >
                <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${item.bg}`}>
                  <Icon className={`h-5 w-5 ${item.color}`} />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#202124]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#5F6368]">{item.description}</p>
              </div>
            );
          })}
        </div>

        {projects.length > 0 && (
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {projects.slice(0, 3).map((project) => {
              const thumb = resolveMediaUrl(project.thumbnail_url);
              return (
                <div
                  key={project.id}
                  className="overflow-hidden rounded-2xl border border-[#E8EAED] bg-white shadow-xs"
                >
                  <div className="aspect-[16/9] bg-[#F8F9FA]">
                    {thumb ? (
                      <img src={thumb} alt={project.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Code2 className="h-8 w-8 text-[#4285F4]" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#4285F4]">
                      {project.category}
                    </span>
                    <h4 className="mt-1 text-base font-bold text-[#202124]">{project.title}</h4>
                    <p className="mt-1.5 line-clamp-2 text-sm text-[#5F6368]">
                      {project.short_description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {organisers.length > 0 && (
          <div className="mt-14 rounded-3xl border border-[#E8EAED] bg-[#F8F9FA] p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-xl font-bold text-[#202124]">Chapter Organisers</h3>
                <p className="text-sm text-[#5F6368]">
                  Meet the student leaders behind GDG on Campus LPU.
                </p>
              </div>
              <Link
                href="/our-team"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4285F4] hover:underline"
              >
                Full Team Directory
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {organisers.slice(0, 4).map((org) => {
                const avatar = resolveMediaUrl(org.profile_picture);
                const initials = org.full_name
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase() || "")
                  .join("");
                return (
                  <div
                    key={org.id}
                    className="flex items-center gap-3 rounded-2xl border border-[#E8EAED] bg-white p-4"
                  >
                    {avatar ? (
                      <img
                        src={avatar}
                        alt={org.full_name}
                        className="h-12 w-12 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#4285F4] text-sm font-bold text-white">
                        {initials || "GD"}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#202124]">{org.full_name}</p>
                      <p className="truncate text-xs font-medium text-[#5F6368]">{org.role}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
