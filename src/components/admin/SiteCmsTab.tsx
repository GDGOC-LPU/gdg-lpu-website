"use client";

import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import type {
  AnnouncementItem,
  ProjectItem,
  ResourceItem,
  SiteContent,
} from "@/lib/types";

interface SiteCmsTabProps {
  siteContent: SiteContent;
  announcements: AnnouncementItem[];
  projects: ProjectItem[];
  resources: ResourceItem[];
  canEditContent: boolean;
  onNotify: (type: "success" | "error", msg: string) => void;
  onRefresh: () => Promise<void>;
}

export function SiteCmsTab({
  siteContent,
  announcements,
  projects,
  resources,
  canEditContent,
  onNotify,
  onRefresh,
}: SiteCmsTabProps) {
  const [contentForm, setContentForm] = useState<SiteContent>(siteContent);
  const [savingSite, setSavingSite] = useState(false);

  const [annForm, setAnnForm] = useState({ title: "", message: "", link_url: "", link_label: "" });
  const [projForm, setProjForm] = useState({
    title: "",
    short_description: "",
    category: "Web Development",
    tech_stack: "",
    contributors: "",
    github_url: "",
    live_demo_url: "",
  });
  const [resForm, setResForm] = useState({
    topic: "",
    category: "Web Development",
    description: "",
    resource_url: "",
    skill_level: "Beginner",
  });

  async function saveSiteContent(e: React.FormEvent) {
    e.preventDefault();
    setSavingSite(true);
    try {
      const res = await fetch("/api/crm/cms/site-content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contentForm),
      });
      if (!res.ok) throw new Error("Failed to save site settings");
      onNotify("success", "Website settings updated.");
      await onRefresh();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Error saving settings");
    } finally {
      setSavingSite(false);
    }
  }

  async function createAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/crm/cms/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(annForm),
    });
    if (res.ok) {
      setAnnForm({ title: "", message: "", link_url: "", link_label: "" });
      onNotify("success", "Announcement added.");
      await onRefresh();
    } else {
      onNotify("error", "Failed to add announcement.");
    }
  }

  async function deleteAnnouncement(id: string) {
    if (!confirm("Delete this announcement?")) return;
    const res = await fetch(`/api/crm/cms/announcements/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("success", "Announcement deleted.");
      await onRefresh();
    }
  }

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/crm/cms/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...projForm,
        tech_stack: projForm.tech_stack.split(",").map((s) => s.trim()).filter(Boolean),
        contributors: projForm.contributors.split(",").map((s) => s.trim()).filter(Boolean),
      }),
    });
    if (res.ok) {
      setProjForm({
        title: "",
        short_description: "",
        category: "Web Development",
        tech_stack: "",
        contributors: "",
        github_url: "",
        live_demo_url: "",
      });
      onNotify("success", "Project published.");
      await onRefresh();
    } else {
      onNotify("error", "Failed to create project.");
    }
  }

  async function deleteProject(id: string) {
    if (!confirm("Delete this project?")) return;
    const res = await fetch(`/api/crm/cms/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("success", "Project deleted.");
      await onRefresh();
    }
  }

  async function createResource(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/crm/cms/resources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(resForm),
    });
    if (res.ok) {
      setResForm({
        topic: "",
        category: "Web Development",
        description: "",
        resource_url: "",
        skill_level: "Beginner",
      });
      onNotify("success", "Resource added.");
      await onRefresh();
    } else {
      onNotify("error", "Failed to add resource.");
    }
  }

  async function deleteResource(id: string) {
    if (!confirm("Delete this resource?")) return;
    const res = await fetch(`/api/crm/cms/resources/${id}`, { method: "DELETE" });
    if (res.ok) {
      onNotify("success", "Resource deleted.");
      await onRefresh();
    }
  }

  return (
    <div className="space-y-10">
      {/* Site Content & Socials */}
      <form
        onSubmit={saveSiteContent}
        className="rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#202124]">Website Content & Links</h2>
            <p className="text-xs text-[#5F6368]">
              Manage About text, Mission/Vision, editable stats, Join URL, and social links.
            </p>
          </div>
          {canEditContent && (
            <button
              type="submit"
              disabled={savingSite}
              className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-5 py-2 text-xs font-bold text-white hover:bg-[#1967D2]"
            >
              <Save className="h-3.5 w-3.5" />
              {savingSite ? "Saving..." : "Save Settings"}
            </button>
          )}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="text-xs font-bold text-[#202124]">About Summary</label>
            <textarea
              rows={2}
              value={contentForm.about_summary}
              onChange={(e) => setContentForm({ ...contentForm, about_summary: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#202124]">Mission</label>
            <textarea
              rows={2}
              value={contentForm.mission}
              onChange={(e) => setContentForm({ ...contentForm, mission: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#202124]">Vision</label>
            <textarea
              rows={2}
              value={contentForm.vision}
              onChange={(e) => setContentForm({ ...contentForm, vision: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#202124]">Join Community URL</label>
            <input
              type="text"
              value={contentForm.join_us_url}
              onChange={(e) => setContentForm({ ...contentForm, join_us_url: e.target.value })}
              placeholder="https://gdg.community.dev/..."
              className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#202124]">Contact Email</label>
            <input
              type="email"
              value={contentForm.contact_email}
              onChange={(e) => setContentForm({ ...contentForm, contact_email: e.target.value })}
              placeholder="gdglpu@example.com"
              className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 md:col-span-2 lg:grid-cols-4">
            <div>
              <label className="text-xs font-bold text-[#202124]">Members Stat</label>
              <input
                type="text"
                value={contentForm.stats_members}
                onChange={(e) => setContentForm({ ...contentForm, stats_members: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#202124]">Events Stat</label>
              <input
                type="text"
                value={contentForm.stats_events}
                onChange={(e) => setContentForm({ ...contentForm, stats_events: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#202124]">Projects Stat</label>
              <input
                type="text"
                value={contentForm.stats_projects}
                onChange={(e) => setContentForm({ ...contentForm, stats_projects: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#202124]">Workshops Stat</label>
              <input
                type="text"
                value={contentForm.stats_workshops}
                onChange={(e) => setContentForm({ ...contentForm, stats_workshops: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 md:col-span-2 sm:grid-cols-3 lg:grid-cols-4">
            {(["instagram", "linkedin", "github", "facebook", "twitter", "whatsapp", "gdg_community"] as const).map((net) => (
              <div key={net}>
                <label className="text-xs font-bold capitalize text-[#202124]">
                  {net.replace("_", " ")}
                </label>
                <input
                  type="text"
                  value={contentForm.social_links[net] || ""}
                  onChange={(e) =>
                    setContentForm({
                      ...contentForm,
                      social_links: { ...contentForm.social_links, [net]: e.target.value },
                    })
                  }
                  placeholder={`https://...`}
                  className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      </form>

      {/* Announcements */}
      <div className="rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
        <h3 className="text-base font-bold text-[#202124]">Homepage Announcements</h3>
        {canEditContent && (
          <form onSubmit={createAnnouncement} className="mt-4 grid gap-3 sm:grid-cols-4">
            <input
              required
              placeholder="Title"
              value={annForm.title}
              onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
              className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Message"
              value={annForm.message}
              onChange={(e) => setAnnForm({ ...annForm, message: e.target.value })}
              className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm sm:col-span-2"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#202124] px-4 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> Add Announcement
            </button>
          </form>
        )}
        <div className="mt-4 space-y-2">
          {announcements.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between rounded-xl border border-[#E8EAED] bg-[#F8F9FA] px-4 py-3 text-sm"
            >
              <div>
                <p className="font-bold text-[#202124]">{a.title}</p>
                <p className="text-xs text-[#5F6368]">{a.message}</p>
              </div>
              {canEditContent && (
                <button
                  type="button"
                  onClick={() => deleteAnnouncement(a.id)}
                  className="rounded-lg p-1.5 text-[#EA4335] hover:bg-[#FCE8E6]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Projects */}
      <div className="rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
        <h3 className="text-base font-bold text-[#202124]">Community Projects</h3>
        {canEditContent && (
          <form onSubmit={createProject} className="mt-4 grid gap-3 sm:grid-cols-3">
            <input
              required
              placeholder="Project title"
              value={projForm.title}
              onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
              className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Short description"
              value={projForm.short_description}
              onChange={(e) => setProjForm({ ...projForm, short_description: e.target.value })}
              className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
            <input
              placeholder="Tech stack (comma separated)"
              value={projForm.tech_stack}
              onChange={(e) => setProjForm({ ...projForm, tech_stack: e.target.value })}
              className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
            <input
              placeholder="Contributors (comma separated)"
              value={projForm.contributors}
              onChange={(e) => setProjForm({ ...projForm, contributors: e.target.value })}
              className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
            <input
              placeholder="GitHub URL"
              value={projForm.github_url}
              onChange={(e) => setProjForm({ ...projForm, github_url: e.target.value })}
              className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4285F4] px-4 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> Add Project
            </button>
          </form>
        )}
        <div className="mt-4 space-y-2">
          {projects.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-xl border border-[#E8EAED] bg-[#F8F9FA] px-4 py-3 text-sm"
            >
              <div>
                <p className="font-bold text-[#202124]">{p.title}</p>
                <p className="text-xs text-[#5F6368]">{p.short_description}</p>
              </div>
              {canEditContent && (
                <button
                  type="button"
                  onClick={() => deleteProject(p.id)}
                  className="rounded-lg p-1.5 text-[#EA4335] hover:bg-[#FCE8E6]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Resources */}
      <div className="rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
        <h3 className="text-base font-bold text-[#202124]">Custom Learning Resources</h3>
        {canEditContent && (
          <form onSubmit={createResource} className="mt-4 grid gap-3 sm:grid-cols-4">
            <input
              required
              placeholder="Topic"
              value={resForm.topic}
              onChange={(e) => setResForm({ ...resForm, topic: e.target.value })}
              className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Verified URL"
              value={resForm.resource_url}
              onChange={(e) => setResForm({ ...resForm, resource_url: e.target.value })}
              className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Description"
              value={resForm.description}
              onChange={(e) => setResForm({ ...resForm, description: e.target.value })}
              className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#34A853] px-4 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> Add Resource
            </button>
          </form>
        )}
        <div className="mt-4 space-y-2">
          {resources.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between rounded-xl border border-[#E8EAED] bg-[#F8F9FA] px-4 py-3 text-sm"
            >
              <div>
                <p className="font-bold text-[#202124]">{r.topic}</p>
                <p className="text-xs text-[#5F6368]">{r.resource_url}</p>
              </div>
              {canEditContent && (
                <button
                  type="button"
                  onClick={() => deleteResource(r.id)}
                  className="rounded-lg p-1.5 text-[#EA4335] hover:bg-[#FCE8E6]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
