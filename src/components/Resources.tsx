"use client";

import { useMemo, useState } from "react";
import { BookOpen, ExternalLink } from "lucide-react";
import { safeHttpUrl } from "@/lib/safeUrl";
import type { ResourceItem } from "@/lib/types";

const VERIFIED_CURATED_RESOURCES: Omit<ResourceItem, "id" | "is_published" | "created_at" | "updated_at">[] = [
  {
    topic: "Modern Web Development (MDN)",
    category: "Web Development",
    description: "Comprehensive documentation and guides for HTML, CSS, JavaScript, and Web APIs.",
    resource_url: "https://developer.mozilla.org/",
    skill_level: "Beginner",
  },
  {
    topic: "Android Developers Training",
    category: "Android Development",
    description: "Official Kotlin, Jetpack Compose, and Android architecture pathways from Google.",
    resource_url: "https://developer.android.com/courses",
    skill_level: "Beginner",
  },
  {
    topic: "Google AI & Gemini API Docs",
    category: "AI and ML",
    description: "Official guides for building generative AI applications with Gemini and Google AI Studio.",
    resource_url: "https://ai.google.dev/docs",
    skill_level: "Intermediate",
  },
  {
    topic: "Google Cloud Skills Boost",
    category: "Cloud Computing",
    description: "Hands-on labs and learning paths for Cloud Architecture, Kubernetes, and DevOps.",
    resource_url: "https://www.cloudskillsboost.google/",
    skill_level: "Intermediate",
  },
  {
    topic: "Git & GitHub Documentation",
    category: "Git and GitHub",
    description: "Learn version control, branching, pull requests, and collaborative workflows.",
    resource_url: "https://docs.github.com/en/get-started",
    skill_level: "Beginner",
  },
  {
    topic: "Open Source Guides",
    category: "Open Source",
    description: "Community-curated guide on contributing to and maintaining open-source projects.",
    resource_url: "https://opensource.guide/",
    skill_level: "Beginner",
  },
  {
    topic: "Chrome DevTools & Web.dev",
    category: "Development Tools",
    description: "Performance auditing, Core Web Vitals, accessibility, and modern browser tooling.",
    resource_url: "https://web.dev/",
    skill_level: "Intermediate",
  },
  {
    topic: "Developer Roadmaps",
    category: "Learning Roadmaps",
    description: "Structured community roadmaps for Frontend, Backend, Android, AI, and DevOps.",
    resource_url: "https://roadmap.sh/",
    skill_level: "All Levels",
  },
];

interface ResourcesProps {
  cmsResources: ResourceItem[];
}

export function Resources({ cmsResources }: ResourcesProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const combined = useMemo(() => {
    const curated = VERIFIED_CURATED_RESOURCES.map((r, idx) => ({
      ...r,
      id: `curated-${idx}`,
    }));
    const fromCms = cmsResources.map((r) => ({
      id: r.id,
      topic: r.topic,
      category: r.category,
      description: r.description,
      resource_url: r.resource_url,
      skill_level: r.skill_level,
    }));
    return [...fromCms, ...curated];
  }, [cmsResources]);

  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    combined.forEach((r) => set.add(r.category));
    return Array.from(set);
  }, [combined]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return combined;
    return combined.filter((r) => r.category === selectedCategory);
  }, [combined, selectedCategory]);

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
                ? "bg-[#34A853] text-white"
                : "border border-[#DADCE0] bg-white text-[#5F6368] hover:border-[#34A853]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="flex flex-col rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[#E8F0FE] px-3 py-1 text-[11px] font-bold text-[#1967D2]">
                {item.category}
              </span>
              <span className="rounded-full bg-[#F8F9FA] px-2.5 py-1 text-[11px] font-semibold text-[#5F6368]">
                {item.skill_level}
              </span>
            </div>

            <div className="mt-4 flex items-start gap-3">
              <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-[#4285F4]" />
              <h3 className="text-base font-bold text-[#202124]">{item.topic}</h3>
            </div>

            <p className="mt-2 flex-1 text-sm leading-relaxed text-[#5F6368]">
              {item.description}
            </p>

            {safeHttpUrl(item.resource_url) && (
              <a
                href={safeHttpUrl(item.resource_url)!}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#4285F4] hover:underline"
              >
                Open Verified Resource
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
