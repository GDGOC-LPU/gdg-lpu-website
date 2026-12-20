"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BookOpen, Calendar, CheckCircle2, ExternalLink, LogOut, Megaphone, Save, Upload } from "lucide-react";
import { ChangePasswordCard } from "@/components/ChangePasswordCard";

interface TeamDashboardData {
  profile: {
    id: string;
    full_name: string;
    email: string;
    phone: string;
    registration_number?: string | null;
    course?: string | null;
    department_name?: string | null;
    designation: string;
    approval_status: string;
    roles: string[];
    permissions: string[];
    profile_picture?: string | null;
    bio?: string | null;
    skills?: string | null;
    socials?: {
      github?: string | null;
      linkedin?: string | null;
      instagram?: string | null;
      portfolio?: string | null;
    };
  };
  announcements: { id: string; title: string; message: string; link_url?: string | null }[];
  resources: { id: string; topic: string; category: string; description: string; resource_url: string; skill_level: string }[];
  upcoming_activities: { id: string; title: string; start_datetime?: string | null; venue: string; category: string }[];
}

function resolveImg(url: string | null | undefined, backendOrigin: string) {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) return url;
  if (url.startsWith("/uploads/")) return `${backendOrigin}${url}`;
  return url;
}

export function TeamDashboardClient({
  initialData,
  backendOrigin,
}: {
  initialData: TeamDashboardData;
  backendOrigin: string;
}) {
  const router = useRouter();
  const [data, setData] = useState<TeamDashboardData>(initialData);
  const [toast, setToast] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    phone: initialData.profile.phone || "",
    bio: initialData.profile.bio || "",
    skills: initialData.profile.skills || "",
    github_url: initialData.profile.socials?.github || "",
    linkedin_url: initialData.profile.socials?.linkedin || "",
    instagram_url: initialData.profile.socials?.instagram || "",
    portfolio_url: initialData.profile.socials?.portfolio || "",
  });

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/crm/team-portal/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const updated = await res.json();
        setData(updated);
        setToast("Profile updated.");
        setTimeout(() => setToast(null), 3000);
      }
    } finally {
      setSaving(false);
    }
  }

  async function uploadAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/crm/team-portal/me/avatar", { method: "POST", body: fd });
    if (res.ok) {
      const updated = await res.json();
      setData(updated);
      setToast("Profile picture updated.");
      setTimeout(() => setToast(null), 3000);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/team/login");
    router.refresh();
  }

  const avatar = resolveImg(data.profile.profile_picture, backendOrigin);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#202124]">
      <header className="border-b border-[#E8EAED] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Image
              src="/brand/gdg-lpu-logo.png"
              alt="GDG LPU"
              width={36}
              height={36}
              style={{ width: "auto" }}
              className="h-8 object-contain"
            />
            <span className="text-sm font-bold">GDG LPU Team Portal</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE8E6] px-4 py-1.5 text-xs font-bold text-[#C5221F]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-[#34A853] px-4 py-3 text-xs font-bold text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {/* Welcome & Profile Card */}
        <section className="rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-2xs sm:p-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              {avatar ? (
                <img src={avatar} alt={data.profile.full_name} className="h-20 w-20 rounded-2xl border object-cover" />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#4285F4] text-xl font-bold text-white">
                  {data.profile.full_name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <h1 className="text-2xl font-bold">Welcome, {data.profile.full_name}</h1>
                <p className="text-sm font-semibold text-[#4285F4]">
                  {data.profile.designation} · {data.profile.department_name || "GDG LPU"}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#5F6368]">
                  <span className="rounded-full bg-[#E6F4EA] px-2.5 py-0.5 font-bold text-[#137333]">
                    {data.profile.approval_status}
                  </span>
                  {data.profile.registration_number && (
                    <span className="font-mono">Reg No: {data.profile.registration_number}</span>
                  )}
                </div>
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#DADCE0] px-4 py-2 text-xs font-bold hover:bg-[#F8F9FA]">
              <Upload className="h-4 w-4" />
              Update Photo
              <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={uploadAvatar} />
            </label>
          </div>
        </section>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Permitted Profile Editor */}
          <form onSubmit={saveProfile} className="space-y-4 rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-2xs lg:col-span-7">
            <h2 className="text-base font-bold">Manage Your Profile</h2>
            <p className="text-xs text-[#5F6368]">
              Sensitive fields (registration number, department, permissions) are managed by administrators.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold">Phone</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold">Skills</label>
                <input value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold">GitHub URL</label>
                <input value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold">LinkedIn URL</label>
                <input value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold">Instagram URL</label>
                <input value={form.instagram_url} onChange={(e) => setForm({ ...form, instagram_url: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold">Portfolio URL</label>
                <input value={form.portfolio_url} onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold">Short Bio</label>
              <textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm" />
            </div>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#1967D2]">
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </form>

          {/* Announcements, Resources & Upcoming Team Activities */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
              <div className="flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-[#4285F4]" />
                <h2 className="text-base font-bold">Team Announcements</h2>
              </div>
              <div className="mt-3 space-y-2.5">
                {data.announcements.length === 0 ? (
                  <p className="text-xs text-[#5F6368]">No announcements right now.</p>
                ) : (
                  data.announcements.map((a) => (
                    <div key={a.id} className="rounded-xl bg-[#F8F9FA] p-3 text-xs">
                      <p className="font-bold">{a.title}</p>
                      <p className="mt-0.5 text-[#5F6368]">{a.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#EA4335]" />
                <h2 className="text-base font-bold">Upcoming Activities</h2>
              </div>
              <div className="mt-3 space-y-2.5">
                {data.upcoming_activities.length === 0 ? (
                  <p className="text-xs text-[#5F6368]">No upcoming activities scheduled.</p>
                ) : (
                  data.upcoming_activities.map((ev) => (
                    <div key={ev.id} className="rounded-xl bg-[#F8F9FA] p-3 text-xs">
                      <p className="font-bold">{ev.title}</p>
                      <p className="text-[#5F6368]">{ev.venue}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#34A853]" />
                <h2 className="text-base font-bold">Team Resources</h2>
              </div>
              <div className="mt-3 space-y-2">
                {data.resources.length === 0 ? (
                  <p className="text-xs text-[#5F6368]">No internal resources published yet.</p>
                ) : (
                  data.resources.map((r) => (
                    <a
                      key={r.id}
                      href={r.resource_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl bg-[#F8F9FA] p-3 text-xs hover:bg-[#E8F0FE]"
                    >
                      <span className="font-bold">{r.topic}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#4285F4]" />
                    </a>
                  ))
                )}
              </div>
            </div>

            <ChangePasswordCard />
          </div>
        </div>
      </main>
    </div>
  );
}
