"use client";

import { useMemo, useState } from "react";
import { Code2, ExternalLink, GitBranch, Users } from "lucide-react";
import { safeHttpUrl } from "@/lib/safeUrl";
import type { ProjectItem } from "@/lib/types";

interface ProjectsProps {
  projects: ProjectItem[];
  backendOrigin: string;
}

function resolveImg(url: string | null | undefined, backendOrigin: string) {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) return url;
  if (url.startsWith("/uploads/")) return `${backendOrigin}${url}`;
  return url;
}

export function Projects({ projects, backendOrigin }: ProjectsProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    projects.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
              selectedCategory === cat
                ? "bg-[#4285F4] text-white"
                : "border border-[#DADCE0] bg-white text-[#5F6368] hover:border-[#4285F4]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-[#DADCE0] bg-[#F8F9FA] p-12 text-center">
          <Code2 className="mx-auto h-10 w-10 text-[#5F6368]" />
          <h3 className="mt-4 text-lg font-bold text-[#202124]">
            Community Projects Coming Soon
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5F6368]">
            Student-built projects published in the GDG LPU CRM will be showcased here.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => {
            const thumb = resolveImg(project.thumbnail_url, backendOrigin);
            return (
              <article
                key={project.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E8EAED] bg-white shadow-xs transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#F1F3F4]">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={project.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#E8F0FE] via-white to-[#FEF7E0]">
                      <Code2 className="h-10 w-10 text-[#4285F4]" />
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <span className="w-fit rounded-full bg-[#E8F0FE] px-3 py-1 text-[11px] font-bold text-[#1967D2]">
                    {project.category}
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-[#202124]">{project.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#5F6368]">
                    {project.short_description}
                  </p>

                  {project.tech_stack.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.tech_stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md bg-[#F8F9FA] px-2.5 py-1 font-mono text-[11px] text-[#5F6368]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  {project.contributors.length > 0 && (
                    <div className="mt-4 flex items-center gap-2 text-xs text-[#5F6368]">
                      <Users className="h-3.5 w-3.5" />
                      <span className="truncate">{project.contributors.join(", ")}</span>
                    </div>
                  )}

                  <div className="mt-5 flex items-center gap-3 border-t border-[#F1F3F4] pt-4">
                    {safeHttpUrl(project.github_url) && (
                      <a
                        href={safeHttpUrl(project.github_url)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] px-4 py-1.5 text-xs font-bold text-[#202124] hover:border-[#202124]"
                      >
                        <GitBranch className="h-3.5 w-3.5" />
                        GitHub
                      </a>
                    )}
                    {safeHttpUrl(project.live_demo_url) && (
                      <a
                        href={safeHttpUrl(project.live_demo_url)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#34A853] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#137333]"
                      >
                        Live Demo
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
