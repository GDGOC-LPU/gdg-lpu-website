import type {
  AnnouncementItem,
  EventItem,
  OrganiserItem,
  ProjectItem,
  ResourceItem,
  SiteContent,
  TeamDepartment,
  TeamMember,
} from "./types";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";
const BACKEND_ORIGIN = process.env.BACKEND_ORIGIN || process.env.NEXT_PUBLIC_BACKEND_ORIGIN || "http://localhost:8000";
const BACKEND_API_KEY = process.env.BACKEND_API_KEY || "";

export function resolveMediaUrl(url?: string | null): string | null {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  if (url.startsWith("/uploads/")) {
    return `${BACKEND_ORIGIN}${url}`;
  }
  return url;
}

async function serverFetch<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${BACKEND_API_URL}${path}`, {
      headers: {
        "X-API-KEY": BACKEND_API_KEY,
        "Content-Type": "application/json",
      },
      next: { revalidate: 30 },
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  about_summary:
    "Google Developer Groups on Campus at Lovely Professional University brings together students who are passionate about technology, development and innovation.",
  mission:
    "To create an inclusive environment where students can learn, experiment, collaborate and grow as technology creators.",
  vision:
    "To empower the next generation of developers and innovators through knowledge sharing, collaboration and real-world experiences.",
  join_us_url: "https://chat.whatsapp.com/Cq4aE8mkt2dINSzqXZPVQj",
  contact_email: "contact@gdglpu.in",
  stats_members: "[Number]",
  stats_events: "[Number]",
  stats_projects: "[Number]",
  stats_workshops: "[Number]",
  social_links: {
    instagram: "https://www.instagram.com/gdglpu/",
    linkedin: "https://www.linkedin.com/company/gdgoclpu/",
    github: "https://github.com/GDGOC-LPU",
    facebook: "https://www.facebook.com/gdglpu/",
    twitter: "https://x.com/Gdglpu",
    whatsapp: "https://chat.whatsapp.com/Cq4aE8mkt2dINSzqXZPVQj",
    gdg_community:
      "https://gdg.community.dev/gdg-on-campus-lovely-professional-university-phagwara-india/",
  },
};

export async function getPublicEvents(params?: {
  category?: string;
  timeframe?: "upcoming" | "past" | "all";
  search?: string;
  featured_only?: boolean;
}): Promise<EventItem[]> {
  const sp = new URLSearchParams();
  if (params?.category && params.category !== "all") sp.set("category", params.category);
  if (params?.timeframe) sp.set("timeframe", params.timeframe);
  if (params?.search) sp.set("search", params.search);
  if (params?.featured_only) sp.set("featured_only", "true");
  const qs = sp.toString();
  return serverFetch<EventItem[]>(`/events/${qs ? `?${qs}` : ""}`, []);
}

export async function getPublicEventDetail(identifier: string): Promise<EventItem | null> {
  return serverFetch<EventItem | null>(`/events/${encodeURIComponent(identifier)}?public_only=true`, null);
}

export async function getPublicOrganisers(): Promise<OrganiserItem[]> {
  return serverFetch<OrganiserItem[]>("/organisers/", []);
}

export async function getTeamDepartments(): Promise<TeamDepartment[]> {
  return serverFetch<TeamDepartment[]>("/team/departments", []);
}

export async function getPublicTeamMembers(departmentId?: string): Promise<TeamMember[]> {
  const qs = departmentId && departmentId !== "all" ? `?department_id=${encodeURIComponent(departmentId)}` : "";
  return serverFetch<TeamMember[]>(`/team/members${qs}`, []);
}

export async function getPublicProjects(category?: string): Promise<ProjectItem[]> {
  const qs = category && category !== "all" ? `?category=${encodeURIComponent(category)}` : "";
  return serverFetch<ProjectItem[]>(`/cms/projects${qs}`, []);
}

export async function getPublicResources(category?: string): Promise<ResourceItem[]> {
  const qs = category && category !== "all" ? `?category=${encodeURIComponent(category)}` : "";
  return serverFetch<ResourceItem[]>(`/cms/resources${qs}`, []);
}

export async function getPublicAnnouncements(): Promise<AnnouncementItem[]> {
  return serverFetch<AnnouncementItem[]>("/cms/announcements", []);
}

export async function getSiteContent(): Promise<SiteContent> {
  return serverFetch<SiteContent>("/cms/site-content", DEFAULT_SITE_CONTENT);
}
