"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Award,
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Eye,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Save,
  Shield,
  Sparkles,
  User,
  Users,
  X,
} from "lucide-react";
import { ChangePasswordCard } from "@/components/ChangePasswordCard";
import { CertificatePreview } from "@/components/certificates/CertificatePreview";
import type { CertificateRenderData } from "@/lib/certificateSvg";
import type { EventItem } from "@/lib/types";
import { ORGANIZER_PORTAL_ROLES, TEAM_PORTAL_ROLES } from "@/lib/portalRedirect";

interface MemberUser {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  bio?: string | null;
  profile_picture?: string | null;
  registration_number?: string | null;
  academic?: {
    institution?: string | null;
    uid?: string | null;
    degree?: string | null;
    department?: string | null;
    graduation_year?: number | null;
  } | null;
  socials?: {
    linkedin?: string | null;
    github?: string | null;
    portfolio?: string | null;
  } | null;
  roles: string[];
}

interface MyApplication {
  id: string;
  application_code: string;
  full_name: string;
  first_department: string;
  first_role: string;
  second_department?: string | null;
  second_role?: string | null;
  status: string;
  interview_at?: string | null;
  info_request_message?: string | null;
  rejection_reason?: string | null;
  onboarded?: boolean;
  created_at?: string | null;
}

type MemberTab = "overview" | "application" | "certificates" | "events" | "profile";

interface MemberCertificate extends CertificateRenderData {
  id: string;
  issued_at?: string | null;
}

function formatRoleLabel(roles: string[]): string {
  return roles
    .map((r) => (r === "attendee" ? "Community Member" : r.replaceAll("_", " ")))
    .join(", ");
}

export function AttendeeDashboardClient({
  user,
  myApplication,
  myCertificates = [],
  upcomingEvents,
}: {
  user: MemberUser;
  myApplication: MyApplication | null;
  myCertificates?: MemberCertificate[];
  upcomingEvents: EventItem[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<MemberTab>("overview");
  const [selectedCert, setSelectedCert] = useState<MemberCertificate | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [profileForm, setProfileForm] = useState({
    first_name: user.first_name || "",
    last_name: user.last_name || "",
    phone: user.phone || "",
    registration_number: user.academic?.uid || user.registration_number || "",
    university_name: user.academic?.institution || "Lovely Professional University",
    course: user.academic?.degree || "",
    school_department: user.academic?.department || "",
    graduation_year: user.academic?.graduation_year ? String(user.academic.graduation_year) : "",
    bio: user.bio || "",
    linkedin: user.socials?.linkedin || "",
    github: user.socials?.github || "",
    portfolio: user.socials?.portfolio || "",
  });

  const fullName =
    `${profileForm.first_name || ""} ${profileForm.last_name || ""}`.trim() || user.email;
  const hasOrganizer = user.roles.some((r) => ORGANIZER_PORTAL_ROLES.has(r));
  const hasTeam = user.roles.some((r) => TEAM_PORTAL_ROLES.has(r));

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setProfileErr(null);
    try {
      let cleanPhone = profileForm.phone.trim().replace(/[\s-]/g, "");
      if (/^\d{10}$/.test(cleanPhone)) {
        cleanPhone = `+91${cleanPhone}`;
      }
      const res = await fetch("/api/crm/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: profileForm.first_name,
          last_name: profileForm.last_name,
          phone: cleanPhone || undefined,
          bio: profileForm.bio,
          academic: {
            uid: profileForm.registration_number || null,
            institution: profileForm.university_name || null,
            degree: profileForm.course || null,
            department: profileForm.school_department || null,
            graduation_year: profileForm.graduation_year ? Number(profileForm.graduation_year) : null,
          },
          socials: {
            linkedin: profileForm.linkedin || null,
            github: profileForm.github || null,
            portfolio: profileForm.portfolio || null,
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setProfileErr(data?.detail || "Could not update profile.");
        return;
      }
      setToast("Profile updated successfully.");
      setTimeout(() => setToast(null), 3000);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const navItems: { id: MemberTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "application", label: "My Application", icon: ClipboardList },
    { id: "certificates", label: "My Certificates", icon: Award },
    { id: "events", label: "Events", icon: Calendar },
    { id: "profile", label: "My Profile", icon: User },
  ];

  const activeTitle = navItems.find((n) => n.id === activeTab)?.label || "Overview";

  return (
    <div className="flex min-h-screen bg-[#F8F9FA] text-[#202124]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#E8EAED] bg-white transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#E8EAED] px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/brand/gdg-lpu-logo.png"
              alt="GDG LPU"
              width={140}
              height={32}
              style={{ width: "auto" }}
              className="h-7 object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#E8F0FE] text-[#1967D2]"
                    : "text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            );
          })}

          {(hasTeam || hasOrganizer) && (
            <div className="mt-4 space-y-1 border-t border-[#E8EAED] pt-3">
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#80868B]">
                Assigned Portals
              </p>
              {hasTeam && (
                <Link
                  href="/team/dashboard"
                  className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#137333] hover:bg-[#E6F4EA]"
                >
                  <Users className="h-4 w-4" />
                  Team Portal
                </Link>
              )}
              {hasOrganizer && (
                <Link
                  href="/organizer"
                  className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#1967D2] hover:bg-[#E8F0FE]"
                >
                  <Shield className="h-4 w-4" />
                  Organizer CRM
                </Link>
              )}
            </div>
          )}
        </nav>

        <div className="space-y-2 border-t border-[#E8EAED] p-3">
          <Link
            href="/"
            className="flex w-full items-center justify-center rounded-xl border border-[#DADCE0] px-3 py-2 text-xs font-semibold text-[#202124] hover:bg-[#F8F9FA]"
          >
            View Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FCE8E6] px-3 py-2 text-xs font-bold text-[#C5221F] hover:bg-[#FAD2CF]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
        />
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-[#E8EAED] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 hover:bg-[#F1F3F4] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[11px] font-medium text-[#5F6368]">
                Community Member Portal / {activeTitle}
              </p>
              <h1 className="text-base font-bold text-[#202124]">{activeTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold text-[#202124]">{fullName}</p>
              <p className="text-[11px] capitalize text-[#5F6368]">
                {formatRoleLabel(user.roles)}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#4285F4] text-xs font-bold text-white">
              {fullName.slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>

        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-[#34A853] px-4 py-3 text-xs font-bold text-white shadow-lg">
            <CheckCircle2 className="h-4 w-4" />
            {toast}
          </div>
        )}

        <main className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
                <span className="inline-flex items-center rounded-full bg-[#E8F0FE] px-3 py-1 text-[11px] font-bold text-[#1967D2]">
                  {formatRoleLabel(user.roles)}
                </span>
                <h2 className="mt-2 text-2xl font-bold text-[#202124]">
                  Welcome, {fullName}
                </h2>
                <p className="mt-1 text-sm text-[#5F6368]">
                  Manage your profile, track your GDG LPU team application, and explore upcoming events.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#E8EAED] border-t-4 border-t-[#4285F4] bg-white p-5 shadow-2xs">
                  <p className="text-xs font-semibold text-[#5F6368]">Application Status</p>
                  <p className="mt-1 text-lg font-bold text-[#202124]">
                    {myApplication ? myApplication.status.replaceAll("_", " ") : "Not Applied"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("application")}
                    className="mt-3 text-xs font-bold text-[#4285F4] hover:underline"
                  >
                    {myApplication ? "View Application Details →" : "Apply to Join Team →"}
                  </button>
                </div>

                <div className="rounded-2xl border border-[#E8EAED] border-t-4 border-t-[#34A853] bg-white p-5 shadow-2xs">
                  <p className="text-xs font-semibold text-[#5F6368]">Upcoming Events</p>
                  <p className="mt-1 text-lg font-bold text-[#202124]">{upcomingEvents.length}</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("events")}
                    className="mt-3 text-xs font-bold text-[#34A853] hover:underline"
                  >
                    Explore Events →
                  </button>
                </div>

                <div className="rounded-2xl border border-[#E8EAED] border-t-4 border-t-[#FBBC04] bg-white p-5 shadow-2xs">
                  <p className="text-xs font-semibold text-[#5F6368]">Account Profile</p>
                  <p className="mt-1 truncate text-sm font-bold text-[#202124]">{user.email}</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("profile")}
                    className="mt-3 text-xs font-bold text-[#B06000] hover:underline"
                  >
                    Manage Profile &amp; Password →
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "application" && (
            <div className="rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#202124]">My Recruitment Application</h2>
                  <p className="text-xs text-[#5F6368]">
                    Live status and details of your GDG LPU team application.
                  </p>
                </div>
                {!myApplication && (
                  <Link
                    href="/join"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#4285F4] px-5 py-2 text-xs font-bold text-white hover:bg-[#1967D2]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Apply to Join GDG LPU
                  </Link>
                )}
              </div>

              {!myApplication ? (
                <div className="rounded-2xl border border-dashed border-[#DADCE0] bg-[#F8F9FA] p-6 text-center text-sm text-[#5F6368]">
                  You have not submitted a recruitment application under <strong>{user.email}</strong> yet.
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid gap-4 rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-5 sm:grid-cols-3 text-xs">
                    <div>
                      <p className="text-[#5F6368]">Application ID</p>
                      <p className="mt-1 font-mono text-sm font-bold text-[#1967D2]">
                        {myApplication.application_code}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#5F6368]">Current Status</p>
                      <span className="mt-1 inline-flex rounded-full bg-[#E8F0FE] px-3 py-1 text-xs font-bold text-[#1967D2]">
                        {myApplication.status.replaceAll("_", " ")}
                      </span>
                    </div>
                    <div>
                      <p className="text-[#5F6368]">Preferred Role</p>
                      <p className="mt-1 font-bold text-[#202124]">
                        {myApplication.first_role} ({myApplication.first_department})
                      </p>
                    </div>
                  </div>

                  {myApplication.interview_at && (
                    <div className="rounded-2xl border border-[#9334E6]/30 bg-[#F3E8FD] p-4 text-xs text-[#202124]">
                      <strong>Interview Scheduled:</strong> {myApplication.interview_at}
                    </div>
                  )}
                  {myApplication.info_request_message && (
                    <div className="rounded-2xl border border-[#FBBC04]/40 bg-[#FEF7E0] p-4 text-xs text-[#202124]">
                      <strong>Additional Information Requested:</strong> {myApplication.info_request_message}
                    </div>
                  )}
                  {myApplication.rejection_reason && (
                    <div className="rounded-2xl border border-[#EA4335]/30 bg-[#FCE8E6] p-4 text-xs text-[#C5221F]">
                      <strong>Review Note:</strong> {myApplication.rejection_reason}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === "events" && (
            <div className="space-y-4">
              {upcomingEvents.length === 0 ? (
                <div className="rounded-2xl border border-[#E8EAED] bg-white p-6 text-sm text-[#5F6368]">
                  No upcoming events published right now.
                </div>
              ) : (
                upcomingEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8EAED] bg-white p-5 shadow-2xs sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <span className="rounded-full bg-[#F1F3F4] px-2.5 py-0.5 text-[11px] font-bold text-[#202124]">
                        {ev.category}
                      </span>
                      <h3 className="text-base font-bold text-[#202124]">{ev.title}</h3>
                      <div className="flex flex-wrap gap-4 text-xs text-[#5F6368]">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#4285F4]" />
                          {new Date(ev.start_datetime).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            timeZone: ev.timezone || "Asia/Kolkata",
                          })}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#EA4335]" />
                          {ev.venue}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        href={`/events/${ev.slug || ev.id}`}
                        className="rounded-full border border-[#DADCE0] px-4 py-2 text-xs font-bold text-[#202124]"
                      >
                        Details
                      </Link>
                      {ev.registration_url && (
                        <a
                          href={`/api/events-public/${encodeURIComponent(ev.id)}/register?source=%2Fattendee`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-[#4285F4] px-4 py-2 text-xs font-bold text-white hover:bg-[#1967D2]"
                        >
                          Register <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* MY CERTIFICATES */}
          {activeTab === "certificates" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
                <div className="flex items-center gap-2.5">
                  <Award className="h-5 w-5 text-[#4285F4]" />
                  <div>
                    <h2 className="text-base font-bold text-[#202124]">My Event Certificates</h2>
                    <p className="text-xs text-[#5F6368]">
                      Verified GDG LPU certificates issued to {user.email}. Download as SVG, PNG, or PDF anytime.
                    </p>
                  </div>
                </div>

                {myCertificates.length === 0 ? (
                  <p className="mt-6 text-sm text-[#5F6368]">
                    No certificates have been issued to your email yet. Attend GDG LPU events to earn verifiable certificates!
                  </p>
                ) : (
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    {myCertificates.map((cert) => (
                      <div
                        key={cert.id}
                        className="flex flex-col justify-between rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-4"
                      >
                        <div>
                          <span className="inline-block rounded-full bg-[#E8F0FE] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#1967D2]">
                            {cert.certificate_id}
                          </span>
                          <h3 className="mt-2 text-sm font-bold text-[#202124]">
                            {cert.event_title}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#5F6368]">
                            {cert.event_date} · {cert.start_time} – {cert.end_time} ({cert.hours})
                          </p>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedCert(cert)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#4285F4] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1967D2]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View &amp; Download
                          </button>
                          <Link
                            href={`/verify/${cert.certificate_id}`}
                            target="_blank"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-4 py-1.5 text-xs font-semibold text-[#202124] hover:border-[#4285F4]"
                          >
                            <ExternalLink className="h-3.5 w-3.5 text-[#4285F4]" />
                            Public Verify Link
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {selectedCert && (
                <div className="rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#202124]">
                      {selectedCert.event_title} — {selectedCert.certificate_id}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSelectedCert(null)}
                      className="rounded-full border border-[#DADCE0] px-3 py-1 text-xs font-semibold"
                    >
                      Close
                    </button>
                  </div>
                  <CertificatePreview certificate={selectedCert} />
                </div>
              )}
            </div>
          )}

          {activeTab === "profile" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleSaveProfile}
                className="space-y-4 rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs lg:col-span-7"
              >
                <h2 className="text-base font-bold text-[#202124]">Manage Your Profile</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold">First Name</label>
                    <input
                      value={profileForm.first_name}
                      onChange={(e) => setProfileForm({ ...profileForm, first_name: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold">Last Name</label>
                    <input
                      value={profileForm.last_name}
                      onChange={(e) => setProfileForm({ ...profileForm, last_name: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold">Phone</label>
                    <input
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold">
                      Registration Number (University Roll No)
                    </label>
                    <input
                      value={profileForm.registration_number}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, registration_number: e.target.value })
                      }
                      placeholder="e.g. 12345678"
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold">University Name</label>
                    <input
                      value={profileForm.university_name}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, university_name: e.target.value })
                      }
                      placeholder="Lovely Professional University"
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold">Course / Program</label>
                    <input
                      value={profileForm.course}
                      onChange={(e) => setProfileForm({ ...profileForm, course: e.target.value })}
                      placeholder="e.g. B.Tech CSE"
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold">School / Department</label>
                    <input
                      value={profileForm.school_department}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, school_department: e.target.value })
                      }
                      placeholder="e.g. School of Computer Science"
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold">Graduation Year</label>
                    <input
                      type="number"
                      min={2000}
                      max={2100}
                      value={profileForm.graduation_year}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, graduation_year: e.target.value })
                      }
                      placeholder="e.g. 2027"
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold">LinkedIn URL</label>
                    <input
                      value={profileForm.linkedin}
                      onChange={(e) => setProfileForm({ ...profileForm, linkedin: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold">GitHub URL</label>
                    <input
                      value={profileForm.github}
                      onChange={(e) => setProfileForm({ ...profileForm, github: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold">Portfolio URL</label>
                    <input
                      value={profileForm.portfolio}
                      onChange={(e) => setProfileForm({ ...profileForm, portfolio: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold">Short Bio</label>
                  <textarea
                    rows={3}
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
                  />
                </div>
                {profileErr && (
                  <p className="rounded-xl bg-[#FCE8E6] px-4 py-2 text-xs font-semibold text-[#C5221F]">
                    {profileErr}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#1967D2] disabled:opacity-60"
                >
                  <Save className="h-3.5 w-3.5" />
                  {saving ? "Saving..." : "Save Profile"}
                </button>
              </form>

              <div className="lg:col-span-5">
                <ChangePasswordCard />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
