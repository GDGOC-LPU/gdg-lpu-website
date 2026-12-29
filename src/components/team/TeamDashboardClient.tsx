"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  Home,
  ImageDown,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  Save,
  ShieldCheck,
  Upload,
  User,
  X,
} from "lucide-react";
import { ChangePasswordCard } from "@/components/ChangePasswordCard";
import { GDG_NDA_RULES, GDG_TERMS_SECTIONS } from "@/lib/gdgLegal";
import { downloadSignedNdaPng } from "@/lib/ndaImage";
import { safeHttpUrl } from "@/lib/safeUrl";
import { OfferLetterCard } from "./OfferLetterCard";
import { TeamIdCardSection } from "./TeamIdCardSection";

type TeamTab = "dashboard" | "profile" | "nda" | "security" | "activities";

interface TeamDashboardData {
  profile: {
    id: string;
    gdg_id?: string | null;
    full_name: string;
    email: string;
    phone: string;
    dob?: string | null;
    registration_number?: string | null;
    university_name?: string | null;
    course?: string | null;
    school_department?: string | null;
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
    must_change_password?: boolean;
    terms_accepted?: boolean;
    terms_accepted_at?: string | null;
    offer_accepted?: boolean;
    offer_accepted_at?: string | null;
    nda_signed?: boolean;
    nda_signed_at?: string | null;
    nda_signature_name?: string | null;
    nda_signature_data_url?: string | null;
    offer_letter_id?: string | null;
    joined_at?: string | null;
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
  const [activeTab, setActiveTab] = useState<TeamTab>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Terms, NDA & Joining Acceptance state
  const [termsChecked, setTermsChecked] = useState(Boolean(initialData.profile.terms_accepted));
  const [offerChoice, setOfferChoice] = useState<"accept" | "decline" | "">(
    initialData.profile.offer_accepted ? "accept" : ""
  );
  const [ndaChecked, setNdaChecked] = useState(Boolean(initialData.profile.nda_signed));
  const [ndaSignatureName, setNdaSignatureName] = useState(
    initialData.profile.nda_signature_name || initialData.profile.full_name || ""
  );
  const [updatesChecked, setUpdatesChecked] = useState(true);
  const [acceptingTerms, setAcceptingTerms] = useState(false);
  const [termsError, setTermsError] = useState<string | null>(null);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showOfferModal, setShowOfferModal] = useState(false);

  const [form, setForm] = useState({
    email: initialData.profile.email || "",
    phone: initialData.profile.phone || "",
    dob: initialData.profile.dob || "",
    registration_number: initialData.profile.registration_number || "",
    university_name: initialData.profile.university_name || "Lovely Professional University",
    course: initialData.profile.course || "",
    school_department: initialData.profile.school_department || "",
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
    setProfileError(null);
    try {
      const res = await fetch("/api/crm/team-portal/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const resData = await res.json().catch(() => ({}));
      if (res.ok) {
        setData(resData);
        setToast("Profile updated.");
        setTimeout(() => setToast(null), 3000);
      } else {
        setProfileError(resData?.detail || "Failed to update profile.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function uploadAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!allowed.includes(file.type)) {
      setProfileError("Profile picture must be PNG, JPG, JPEG, or WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProfileError("Profile picture must be 5 MB or smaller.");
      return;
    }
    setProfileError(null);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/crm/team-portal/me/avatar", { method: "POST", body: fd });
    if (res.ok) {
      const updated = await res.json();
      setData(updated);
      setToast("Profile picture updated.");
      setTimeout(() => setToast(null), 3000);
    } else {
      const err = await res.json().catch(() => ({}));
      setProfileError(err?.detail || "Failed to upload profile picture.");
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handleAcceptTermsSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTermsError(null);
    if (!termsChecked) {
      setTermsError("Please confirm that you have read and understood the Terms & Conditions.");
      return;
    }
    if (!offerChoice) {
      setTermsError("Please select whether you accept to be part of GDG LPU.");
      return;
    }
    if (offerChoice === "accept") {
      if (!ndaChecked) {
        setTermsError("Please review and agree to the Non-Disclosure Agreement (NDA).");
        return;
      }
      if (ndaSignatureName.trim().length < 2) {
        setTermsError("Please type your full name as your digital NDA signature.");
        return;
      }
    }
    setAcceptingTerms(true);
    try {
      const res = await fetch("/api/crm/team-portal/me/accept-terms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          terms_accepted: termsChecked,
          offer_accepted: offerChoice === "accept",
          nda_signed: offerChoice === "accept" ? ndaChecked : false,
          nda_signature_name: offerChoice === "accept" ? ndaSignatureName.trim() : null,
          nda_signature_data_url: null,
          receive_updates: updatesChecked,
        }),
      });
      const resData = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTermsError(resData?.detail || "Could not save your response.");
        return;
      }
      setData(resData);
      setShowTermsModal(false);
      setToast(
        offerChoice === "accept"
          ? "Confirmed! Offer Letter & NDA confirmation sent to your email."
          : "Your response has been recorded."
      );
      setTimeout(() => setToast(null), 4500);
    } finally {
      setAcceptingTerms(false);
    }
  }

  const avatar = resolveImg(data.profile.profile_picture, backendOrigin);
  const onboardingComplete = Boolean(
    data.profile.terms_accepted && data.profile.offer_accepted && data.profile.nda_signed
  );
  const resolvedGdgId =
    data.profile.gdg_id || `GDGLPU-${new Date().getFullYear()}-${(data.profile.id || "000000").slice(-6).toUpperCase()}`;

  const navItems: { id: TeamTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "dashboard", label: "Dashboard & ID Card", icon: LayoutDashboard },
    { id: "profile", label: "Profile Details", icon: User },
    { id: "nda", label: "NDA & Offer Letter", icon: FileText },
    { id: "security", label: "Password & Security", icon: Lock },
    { id: "activities", label: "Activities & Resources", icon: Calendar },
  ];

  const handleSelectTab = (tab: TeamTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#F8F9FA] text-[#202124]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#E8EAED] bg-white lg:flex print:hidden">
        <div className="flex h-16 items-center gap-3 border-b border-[#E8EAED] px-5">
          <Image
            src="/brand/gdg-lpu-logo.png"
            alt="GDG LPU"
            width={32}
            height={32}
            style={{ width: "auto" }}
            className="h-7 object-contain"
          />
          <span className="text-sm font-bold text-[#202124]">Team Portal</span>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#E8F0FE] text-[#1967D2]"
                    : "text-[#5F6368] hover:bg-[#F8F9FA] hover:text-[#202124]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-1.5 border-t border-[#E8EAED] p-3">
          <Link
            href="/"
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#5F6368] hover:bg-[#F8F9FA] hover:text-[#202124]"
          >
            <Home className="h-4 w-4 shrink-0" />
            <span>View Public Site</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#C5221F] hover:bg-[#FCE8E6]"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden print:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative flex w-64 flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-[#E8EAED] px-5">
              <span className="text-sm font-bold text-[#202124]">Team Portal</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-[#5F6368] hover:bg-[#F8F9FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold ${
                      active
                        ? "bg-[#E8F0FE] text-[#1967D2]"
                        : "text-[#5F6368] hover:bg-[#F8F9FA]"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="space-y-1.5 border-t border-[#E8EAED] p-3">
              <Link
                href="/"
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#5F6368] hover:bg-[#F8F9FA]"
              >
                <Home className="h-4 w-4 shrink-0" />
                <span>View Public Site</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#C5221F] hover:bg-[#FCE8E6]"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-[#E8EAED] bg-white px-4 sm:px-6 print:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="rounded-lg border border-[#E8EAED] p-2 text-[#5F6368] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="text-sm font-bold text-[#202124]">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-[#E8F0FE] px-3 py-1 font-mono text-[11px] font-bold text-[#1967D2] sm:inline-block">
              {resolvedGdgId}
            </span>
            <span className="hidden text-xs font-semibold text-[#5F6368] sm:inline">
              {data.profile.full_name}
            </span>
            {avatar ? (
              <img
                src={avatar}
                alt={data.profile.full_name}
                className="h-8 w-8 rounded-full border border-[#E8EAED] object-cover"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4285F4] text-xs font-bold text-white">
                {data.profile.full_name.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
        </header>

        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-[#34A853] px-4 py-3 text-xs font-bold text-white shadow-lg print:hidden">
            <CheckCircle2 className="h-4 w-4" />
            {toast}
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
          {/* TAB 1: DASHBOARD & ID CARD */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* Welcome Card */}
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
                      <h2 className="text-2xl font-bold">Welcome, {data.profile.full_name}</h2>
                      <p className="text-sm font-semibold text-[#4285F4]">
                        {data.profile.designation} · {data.profile.department_name || "GDG LPU"}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#5F6368]">
                        <span className="rounded-full bg-[#E6F4EA] px-2.5 py-0.5 font-bold text-[#137333]">
                          {data.profile.approval_status}
                        </span>
                        <span className="rounded-full bg-[#E8F0FE] px-2.5 py-0.5 font-mono font-bold text-[#1967D2]">
                          {resolvedGdgId}
                        </span>
                        {data.profile.registration_number && (
                          <span className="font-mono">Roll No: {data.profile.registration_number}</span>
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

                {data.profile.must_change_password && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FBBC04]/40 bg-[#FEF7E0] px-4 py-3 text-xs text-[#202124]">
                    <span>
                      <strong>Action Recommended:</strong> You signed in with a temporary password. Please update your password for security.
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectTab("security")}
                      className="inline-flex items-center gap-1 font-bold text-[#1967D2] hover:underline"
                    >
                      Change Password <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {!onboardingComplete && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#4285F4]/30 bg-[#E8F0FE] px-4 py-3 text-xs text-[#202124]">
                    <span>
                      <strong>Onboarding Pending:</strong> Accept the Terms &amp; Conditions and sign your NDA to unlock your A4 Offer Letter.
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectTab("nda")}
                      className="inline-flex items-center gap-1 font-bold text-[#1967D2] hover:underline"
                    >
                      Complete NDA &amp; Offer <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </section>

              {/* 3D Interactive Lanyard ID Card & LinkedIn Post Generator */}
              <TeamIdCardSection
                fullName={data.profile.full_name}
                designation={data.profile.designation || "Team Member"}
                departmentName={data.profile.department_name || "GDG LPU"}
                universityName={data.profile.university_name || "Lovely Professional University"}
                gdgId={resolvedGdgId}
                avatarUrl={avatar}
                linkedinUrl={data.profile.socials?.linkedin}
              />
            </div>
          )}

          {/* TAB 2: PROFILE DETAILS */}
          {activeTab === "profile" && (
            <form onSubmit={saveProfile} className="space-y-4 rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-2xs sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold">Manage Your Profile</h2>
                  <p className="text-xs text-[#5F6368]">
                    Keep your contact, university, and social links up to date. Your LinkedIn URL is encoded into the QR code on your ID card.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#DADCE0] px-4 py-2 text-xs font-bold hover:bg-[#F8F9FA]">
                  <Upload className="h-4 w-4" />
                  Update Photo
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={uploadAvatar} />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold">Phone</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold">Date of Birth (DOB) *</label>
                  <input
                    type="date"
                    required
                    max={new Date().toISOString().slice(0, 10)}
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold">
                    Registration Number (University Roll No)
                  </label>
                  <input
                    value={form.registration_number}
                    onChange={(e) => setForm({ ...form, registration_number: e.target.value })}
                    placeholder="e.g. 12345678"
                    className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold">University Name</label>
                  <input
                    value={form.university_name}
                    onChange={(e) => setForm({ ...form, university_name: e.target.value })}
                    placeholder="Lovely Professional University"
                    className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold">Course / Program</label>
                  <input
                    value={form.course}
                    onChange={(e) => setForm({ ...form, course: e.target.value })}
                    placeholder="e.g. B.Tech CSE"
                    className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold">School / Department</label>
                  <input
                    value={form.school_department}
                    onChange={(e) => setForm({ ...form, school_department: e.target.value })}
                    placeholder="e.g. School of Computer Science"
                    className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold">Skills</label>
                  <input
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold">GitHub URL</label>
                  <input
                    value={form.github_url}
                    onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold">LinkedIn URL</label>
                  <input
                    value={form.linkedin_url}
                    onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold">Instagram URL</label>
                  <input
                    value={form.instagram_url}
                    onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold">Portfolio URL</label>
                  <input
                    value={form.portfolio_url}
                    onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold">Short Bio</label>
                <textarea
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
                />
              </div>

              {profileError && (
                <p className="rounded-xl bg-[#FCE8E6] px-4 py-2 text-xs font-semibold text-[#C5221F]">
                  {profileError}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#1967D2]"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </form>
          )}

          {/* TAB 3: NDA & OFFER LETTER */}
          {activeTab === "nda" && (
            <div className="space-y-6">
              {onboardingComplete && (
                <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#34A853]/30 bg-[#E6F4EA]/50 p-5 shadow-2xs print:hidden">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#34A853] text-white">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-[#202124]">
                        Offer Letter &amp; NDA Confirmed ({data.profile.offer_letter_id || "GDG LPU"})
                      </h2>
                      <p className="text-xs text-[#5F6368]">
                        A confirmation email has been sent to {data.profile.email}. You can view or download your A4 Offer Letter anytime.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowTermsModal((v) => !v)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-4 py-2 text-xs font-semibold text-[#5F6368] hover:text-[#202124]"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-[#34A853]" />
                      {showTermsModal ? "Hide Terms" : "View Terms & NDA"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadSignedNdaPng({
                          fullName: data.profile.full_name,
                          designation: data.profile.designation,
                          departmentName: data.profile.department_name || "GDG LPU",
                          offerLetterId: data.profile.offer_letter_id,
                          acceptedAt: data.profile.offer_accepted_at,
                          ndaSignatureName: data.profile.nda_signature_name,
                          ndaSignatureDataUrl: data.profile.nda_signature_data_url,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-4 py-2 text-xs font-semibold text-[#202124] hover:border-[#34A853]"
                    >
                      <ImageDown className="h-3.5 w-3.5 text-[#34A853]" />
                      Download NDA (PNG)
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowOfferModal(true)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#4285F4] px-5 py-2 text-xs font-bold text-white hover:bg-[#1967D2]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View &amp; Download Offer Letter
                    </button>
                  </div>
                </section>
              )}

              {onboardingComplete && showTermsModal && (
                <section className="space-y-4 rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-sm sm:p-8 print:hidden">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-[#202124]">
                        Signed Terms &amp; Non-Disclosure Agreement (Locked)
                      </h2>
                      <p className="text-xs text-[#5F6368]">
                        Your NDA was digitally signed and locked on{" "}
                        {data.profile.nda_signed_at
                          ? new Date(data.profile.nda_signed_at).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })
                          : "record"}{" "}
                        and cannot be re-signed.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowTermsModal(false)}
                      className="rounded-full border border-[#DADCE0] px-4 py-1.5 text-xs font-bold"
                    >
                      Close
                    </button>
                  </div>

                  <div className="max-h-56 space-y-4 overflow-y-auto rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-5 text-xs leading-relaxed text-[#3C4043]">
                    {GDG_TERMS_SECTIONS.map((sec) => (
                      <div key={sec.title} className="space-y-1.5">
                        <h3 className="text-sm font-bold text-[#202124]">{sec.title}</h3>
                        <p>{sec.intro}</p>
                        <ul className="list-disc space-y-1 pl-5">
                          {sec.bullets.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    <div className="space-y-1.5 border-t border-[#E8EAED] pt-3">
                      <h3 className="text-sm font-bold text-[#202124]">GDG LPU NDA Rules</h3>
                      <ul className="list-disc space-y-1 pl-5 font-semibold text-[#202124]">
                        {GDG_NDA_RULES.map((rule) => (
                          <li key={rule}>{rule}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-4">
                    <p className="text-xs font-bold text-[#5F6368]">Recorded Digital Signature</p>
                    <p className="mt-1.5 text-lg font-semibold italic text-[#202124]">
                      {data.profile.nda_signature_name || data.profile.full_name}
                    </p>
                  </div>
                </section>
              )}

              {!onboardingComplete && (
                <section className="space-y-5 rounded-3xl border border-[#4285F4]/30 bg-white p-6 shadow-sm sm:p-8 print:hidden">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="h-5 w-5 text-[#4285F4]" />
                      <div>
                        <h2 className="text-lg font-bold text-[#202124]">
                          Step 1 &amp; 2: Terms &amp; Conditions, NDA &amp; Joining Acceptance
                        </h2>
                        <p className="text-xs text-[#5F6368]">
                          Accept the Terms &amp; Conditions, digitally sign the NDA, and confirm to unlock your A4 Offer Letter.
                        </p>
                      </div>
                    </div>
                    {onboardingComplete && (
                      <button
                        type="button"
                        onClick={() => setShowTermsModal(false)}
                        className="rounded-full border border-[#DADCE0] px-4 py-1.5 text-xs font-bold"
                      >
                        Close
                      </button>
                    )}
                  </div>

                  <div className="max-h-60 space-y-4 overflow-y-auto rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-5 text-xs leading-relaxed text-[#3C4043]">
                    {GDG_TERMS_SECTIONS.map((sec) => (
                      <div key={sec.title} className="space-y-1.5">
                        <h3 className="text-sm font-bold text-[#202124]">{sec.title}</h3>
                        <p>{sec.intro}</p>
                        <ul className="list-disc space-y-1 pl-5">
                          {sec.bullets.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleAcceptTermsSubmit} className="space-y-4">
                    <label className="flex items-start gap-2.5 text-xs font-semibold text-[#202124]">
                      <input
                        type="checkbox"
                        checked={termsChecked}
                        onChange={(e) => setTermsChecked(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#4285F4]"
                      />
                      <span>
                        I have read &amp; understood these Terms &amp; Conditions, Confidentiality Agreement,
                        Community Guidelines &amp; Anti-Harassment Policy, and Code of Conduct.
                      </span>
                    </label>

                    <div className="space-y-2 rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-4">
                      <p className="text-xs font-bold text-[#202124]">
                        Do you accept to be part of Google Developer Groups on Campus — Lovely Professional University (GDG LPU)? *
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#DADCE0] bg-white px-4 py-2 text-xs font-semibold">
                          <input
                            type="radio"
                            name="offerChoice"
                            value="accept"
                            checked={offerChoice === "accept"}
                            onChange={() => setOfferChoice("accept")}
                            className="accent-[#34A853]"
                          />
                          Yes, I accept to be part of GDG LPU
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#DADCE0] bg-white px-4 py-2 text-xs font-semibold">
                          <input
                            type="radio"
                            name="offerChoice"
                            value="decline"
                            checked={offerChoice === "decline"}
                            onChange={() => setOfferChoice("decline")}
                            className="accent-[#EA4335]"
                          />
                          No, I decline
                        </label>
                      </div>
                    </div>

                    {offerChoice === "accept" && (
                      <div className="space-y-4 rounded-2xl border border-[#34A853]/30 bg-[#E6F4EA]/35 p-5">
                        <div>
                          <h3 className="text-sm font-bold text-[#202124]">
                            Non-Disclosure Agreement (NDA) — Digital Signature
                          </h3>
                          <p className="mt-1 text-xs text-[#5F6368]">
                            By signing this NDA, you agree to the following GDG LPU chapter confidentiality rules:
                          </p>
                          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs font-bold text-[#202124]">
                            {GDG_NDA_RULES.map((rule) => (
                              <li key={rule}>{rule}</li>
                            ))}
                          </ul>
                        </div>

                        <label className="flex items-start gap-2.5 text-xs font-semibold text-[#202124]">
                          <input
                            type="checkbox"
                            checked={ndaChecked}
                            onChange={(e) => setNdaChecked(e.target.checked)}
                            className="mt-0.5 h-4 w-4 accent-[#34A853]"
                          />
                          <span>
                            I agree to the GDG LPU Non-Disclosure Agreement (NDA) rules above.
                          </span>
                        </label>

                        <div>
                          <label className="text-xs font-bold text-[#202124]">
                            Type Your Full Name (Digital Signature) *
                          </label>
                          <input
                            type="text"
                            required
                            value={ndaSignatureName}
                            onChange={(e) => setNdaSignatureName(e.target.value)}
                            placeholder="Enter your full name to sign"
                            className="mt-1 w-full max-w-md rounded-xl border border-[#DADCE0] bg-white px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    )}

                    <label className="flex items-start gap-2.5 text-xs text-[#5F6368]">
                      <input
                        type="checkbox"
                        checked={updatesChecked}
                        onChange={(e) => setUpdatesChecked(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#4285F4]"
                      />
                      <span>
                        By checking this box, you agree to receive news and updates from Google Developer Groups on Campus LPU
                        in accordance with our Privacy Policy (<a href="/privacy-policy" className="text-[#4285F4] underline">gdglpu.in/privacy-policy</a>).
                        Questions or unsubscribe anytime via <a href="mailto:contact@gdglpu.in" className="text-[#4285F4] underline">contact@gdglpu.in</a>.
                      </span>
                    </label>

                    {termsError && (
                      <p className="rounded-xl bg-[#FCE8E6] px-4 py-2 text-xs font-semibold text-[#C5221F]">
                        {termsError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={acceptingTerms}
                      className="inline-flex items-center gap-2 rounded-full bg-[#34A853] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#137333] disabled:opacity-60"
                    >
                      <FileText className="h-4 w-4" />
                      {acceptingTerms ? "Confirming..." : "Confirm, Sign NDA & Unlock Offer Letter"}
                    </button>
                  </form>
                </section>
              )}
            </div>
          )}

          {/* TAB 4: PASSWORD & SECURITY */}
          {activeTab === "security" && (
            <div className="max-w-2xl space-y-6">
              <ChangePasswordCard />
              <div className="rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
                <h3 className="text-sm font-bold text-[#202124]">Forgot or Need to Reset via Email?</h3>
                <p className="mt-1 text-xs text-[#5F6368]">
                  If you forgot your current password or want a one-time reset link sent to {data.profile.email}, you can initiate a secure password reset on the sign-in page.
                </p>
                <Link
                  href="/login"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] px-4 py-2 text-xs font-bold text-[#1967D2] hover:bg-[#E8F0FE]"
                >
                  Open Password Reset Flow <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}

          {/* TAB 5: ACTIVITIES & RESOURCES */}
          {activeTab === "activities" && (
            <div className="grid gap-6 lg:grid-cols-2">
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

              <div className="rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-2xs lg:col-span-2">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[#34A853]" />
                  <h2 className="text-base font-bold">Team Resources</h2>
                </div>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {data.resources.length === 0 ? (
                    <p className="text-xs text-[#5F6368]">No internal resources published yet.</p>
                  ) : (
                    data.resources.map((r) => {
                      const href = safeHttpUrl(r.resource_url);
                      if (!href) return null;
                      return (
                        <a
                          key={r.id}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between rounded-xl bg-[#F8F9FA] p-3 text-xs hover:bg-[#E8F0FE]"
                        >
                          <span className="font-bold">{r.topic}</span>
                          <ExternalLink className="h-3.5 w-3.5 text-[#4285F4]" />
                        </a>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* A4 Offer Letter Modal */}
      {showOfferModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 sm:p-6 print:static print:block print:overflow-visible print:bg-white print:p-0">
          <div className="relative w-full max-w-[225mm] rounded-3xl bg-[#F8F9FA] p-4 shadow-2xl sm:p-6 print:max-w-none print:overflow-visible print:rounded-none print:bg-white print:p-0 print:shadow-none">
            <button
              type="button"
              onClick={() => setShowOfferModal(false)}
              aria-label="Close Offer Letter"
              className="absolute right-4 top-4 rounded-full border border-[#DADCE0] bg-white p-2 text-[#5F6368] hover:text-[#202124] print:hidden"
            >
              <X className="h-4 w-4" />
            </button>
            <OfferLetterCard
              fullName={data.profile.full_name}
              designation={data.profile.designation}
              departmentName={data.profile.department_name || "GDG LPU"}
              offerLetterId={data.profile.offer_letter_id}
              acceptedAt={data.profile.offer_accepted_at}
              ndaSignatureName={data.profile.nda_signature_name}
              ndaSignatureDataUrl={data.profile.nda_signature_data_url}
            />
          </div>
        </div>
      )}
    </div>
  );
}
