"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BookOpen, Calendar, CheckCircle2, Download, ExternalLink, Eye, FileText, LogOut, Megaphone, Save, ShieldCheck, Upload, X } from "lucide-react";
import { ChangePasswordCard } from "@/components/ChangePasswordCard";
import { GDG_NDA_RULES, GDG_TERMS_SECTIONS } from "@/lib/gdgLegal";
import { safeHttpUrl } from "@/lib/safeUrl";
import { OfferLetterCard } from "./OfferLetterCard";
import { SignaturePad } from "./SignaturePad";

interface TeamDashboardData {
  profile: {
    id: string;
    full_name: string;
    email: string;
    phone: string;
    dob?: string | null;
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
  const [ndaSignatureDataUrl, setNdaSignatureDataUrl] = useState<string | null>(
    initialData.profile.nda_signature_data_url || null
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
    router.push("/team/login");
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
        setTermsError("Please enter your full name for your digital NDA signature.");
        return;
      }
      if (!ndaSignatureDataUrl) {
        setTermsError("Please draw your digital signature in the NDA signature pad.");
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
          nda_signature_data_url: offerChoice === "accept" ? ndaSignatureDataUrl : null,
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

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#202124]">
      <header className="border-b border-[#E8EAED] bg-white print:hidden">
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
        <section className="rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-2xs sm:p-8 print:hidden">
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
          {data.profile.must_change_password && (
            <div className="mt-4 rounded-2xl border border-[#FBBC04]/40 bg-[#FEF7E0] px-4 py-3 text-xs text-[#202124]">
              <strong>Action Recommended:</strong> You signed in with a temporary password. Please update your password in the <strong>Password &amp; Security</strong> section below.
            </div>
          )}
        </section>

        {/* Terms & Conditions + Digital NDA + Joining Acceptance */}
        {(!data.profile.terms_accepted || !data.profile.offer_accepted || !data.profile.nda_signed || showTermsModal) && (
          <section className="rounded-3xl border border-[#4285F4]/30 bg-white p-6 shadow-sm sm:p-8 space-y-5 print:hidden">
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
              {data.profile.terms_accepted && data.profile.offer_accepted && data.profile.nda_signed && (
                <button
                  type="button"
                  onClick={() => setShowTermsModal(false)}
                  className="rounded-full border border-[#DADCE0] px-4 py-1.5 text-xs font-bold"
                >
                  Close
                </button>
              )}
            </div>

            <div className="max-h-60 overflow-y-auto rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-5 space-y-4 text-xs leading-relaxed text-[#3C4043]">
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

              <div className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-4 space-y-2">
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

              {/* Digital NDA Step (shown when accepting) */}
              {offerChoice === "accept" && (
                <div className="rounded-2xl border border-[#34A853]/30 bg-[#E6F4EA]/35 p-5 space-y-4">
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
                      Full Legal Name (Digital Signature) *
                    </label>
                    <input
                      value={ndaSignatureName}
                      onChange={(e) => setNdaSignatureName(e.target.value)}
                      placeholder="Enter your full name"
                      className="mt-1 w-full max-w-md rounded-xl border border-[#DADCE0] bg-white px-3 py-2 text-sm"
                    />
                  </div>

                  <SignaturePad onChange={setNdaSignatureDataUrl} />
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

        {/* Compact Offer Letter Action Bar (View / Download A4 PDF) */}
        {data.profile.terms_accepted && data.profile.offer_accepted && data.profile.nda_signed && (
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
                onClick={() => setShowOfferModal(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#4285F4] px-5 py-2 text-xs font-bold text-white hover:bg-[#1967D2]"
              >
                <Eye className="h-3.5 w-3.5" />
                View &amp; Download Offer Letter
              </button>
            </div>
          </section>
        )}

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

        <div className="grid gap-8 lg:grid-cols-12 print:hidden">
          {/* Permitted Profile Editor */}
          <form onSubmit={saveProfile} className="space-y-4 rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-2xs lg:col-span-7">
            <h2 className="text-base font-bold">Manage Your Profile</h2>
            <p className="text-xs text-[#5F6368]">
              Sensitive fields (registration number, department, permissions) are managed by administrators.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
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
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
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
            {profileError && (
              <p className="rounded-xl bg-[#FCE8E6] px-4 py-2 text-xs font-semibold text-[#C5221F]">
                {profileError}
              </p>
            )}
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

            <ChangePasswordCard />
          </div>
        </div>
      </main>
    </div>
  );
}
