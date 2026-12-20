"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2, Upload, UserPlus } from "lucide-react";

interface FormConfig {
  personal_email_required: boolean;
  github_required: boolean;
  linkedin_required: boolean;
  instagram_required: boolean;
  portfolio_required: boolean;
  previous_experience_required: boolean;
}

export default function TeamRegisterPage() {
  const router = useRouter();
  const [config, setConfig] = useState<FormConfig>({
    personal_email_required: false,
    github_required: false,
    linkedin_required: false,
    instagram_required: false,
    portfolio_required: false,
    previous_experience_required: false,
  });

  const [form, setForm] = useState({
    full_name: "",
    university_email: "",
    personal_email: "",
    phone: "",
    registration_number: "",
    course: "",
    academic_year: "2nd Year",
    department: "",
    github_url: "",
    linkedin_url: "",
    instagram_url: "",
    portfolio_url: "",
    other_links: "",
    preferred_department: "Technical Team",
    preferred_role: "",
    skills: "",
    previous_experience: "",
    why_join: "",
    contribution: "",
    availability: "",
    password: "",
  });

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/team-public/form-config")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setConfig((prev) => ({ ...prev, ...d }));
      })
      .catch(() => {});
  }, []);

  function handleAvatarSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!allowed.includes(file.type)) {
      setError("Profile picture must be PNG, JPG, JPEG, or WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Profile picture must be 5 MB or smaller.");
      return;
    }
    setError(null);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      let profilePictureUrl: string | null = null;
      if (avatarFile) {
        const fd = new FormData();
        fd.append("file", avatarFile);
        const upRes = await fetch("/api/team-public/upload-avatar", {
          method: "POST",
          body: fd,
        });
        if (!upRes.ok) {
          const upErr = await upRes.json().catch(() => ({}));
          setError(upErr.detail || "Profile picture upload failed.");
          setLoading(false);
          return;
        }
        const upData = await upRes.json();
        profilePictureUrl = upData.profile_picture;
      }

      const payload = {
        ...form,
        personal_email: form.personal_email || null,
        github_url: form.github_url || null,
        linkedin_url: form.linkedin_url || null,
        instagram_url: form.instagram_url || null,
        portfolio_url: form.portfolio_url || null,
        other_links: form.other_links || null,
        previous_experience: form.previous_experience || null,
        profile_picture: profilePictureUrl,
      };

      const res = await fetch("/api/team-public/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detail = Array.isArray(data.detail)
          ? data.detail.map((d: { msg?: string }) => d.msg).join(" ")
          : data.detail || data.message || "Validation failed.";
        setError(detail);
        return;
      }

      router.push("/team/pending");
    } catch {
      setError("Failed to submit application.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] px-4 py-10">
      <div className="mx-auto max-w-3xl rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-sm sm:p-10">
        <Link
          href="/team"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5F6368] hover:text-[#202124]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Team Portal
        </Link>

        <div className="mt-5 flex items-center gap-3">
          <Image
            src="/brand/gdg-lpu-logo.png"
            alt="GDG LPU"
            width={40}
            height={40}
            style={{ width: "auto" }}
            className="h-9 object-contain"
          />
          <div>
            <h1 className="text-2xl font-bold text-[#202124]">GDG LPU Team Application</h1>
            <p className="text-xs text-[#5F6368]">
              Applications enter PENDING_APPROVAL until reviewed by an organizer.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-8">
          {error && (
            <div className="rounded-xl border border-[#EA4335]/30 bg-[#FCE8E6] px-4 py-3 text-xs font-medium text-[#C5221F]">
              {error}
            </div>
          )}

          {/* Personal Info */}
          <section className="space-y-4">
            <h2 className="border-b border-[#E8EAED] pb-2 text-sm font-bold uppercase tracking-wider text-[#4285F4]">
              1. Personal Information
            </h2>
            <div className="flex items-center gap-4">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DADCE0] px-4 py-2.5 text-xs font-bold hover:bg-[#F8F9FA]">
                <Upload className="h-4 w-4" />
                Upload Profile Picture
                <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleAvatarSelect} />
              </label>
              {avatarPreview && (
                <img src={avatarPreview} alt="Avatar Preview" className="h-14 w-14 rounded-2xl border object-cover" />
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold">Full Name *</label>
                <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold">LPU Registration Number (8 digits) *</label>
                <input required pattern="^[1-9][0-9]{7}$" placeholder="12201234" value={form.registration_number} onChange={(e) => setForm({ ...form, registration_number: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold">University Email *</label>
                <input type="email" required value={form.university_email} onChange={(e) => setForm({ ...form, university_email: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold">Personal Email {config.personal_email_required ? "*" : "(Optional)"}</label>
                <input type="email" required={config.personal_email_required} value={form.personal_email} onChange={(e) => setForm({ ...form, personal_email: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold">Contact Number *</label>
                <input required placeholder="+919876543210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold">Course / Program *</label>
                <input required placeholder="B.Tech CSE" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold">Academic Year *</label>
                <select value={form.academic_year} onChange={(e) => setForm({ ...form, academic_year: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm">
                  <option>1st Year</option>
                  <option>2nd Year</option>
                  <option>3rd Year</option>
                  <option>4th Year</option>
                  <option>Postgraduate</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold">Department / Specialization *</label>
                <input required placeholder="Computer Science" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
            </div>
          </section>

          {/* Professional Info */}
          <section className="space-y-4">
            <h2 className="border-b border-[#E8EAED] pb-2 text-sm font-bold uppercase tracking-wider text-[#34A853]">
              2. Professional & Social Profiles
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold">GitHub URL {config.github_required ? "*" : ""}</label>
                <input type="url" required={config.github_required} placeholder="https://github.com/username" value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold">LinkedIn URL {config.linkedin_required ? "*" : ""}</label>
                <input type="url" required={config.linkedin_required} placeholder="https://linkedin.com/in/username" value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold">Instagram URL {config.instagram_required ? "*" : ""}</label>
                <input type="url" required={config.instagram_required} placeholder="https://instagram.com/username" value={form.instagram_url} onChange={(e) => setForm({ ...form, instagram_url: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold">Portfolio URL {config.portfolio_required ? "*" : "(Optional)"}</label>
                <input type="url" required={config.portfolio_required} placeholder="https://..." value={form.portfolio_url} onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
            </div>
          </section>

          {/* Application Info */}
          <section className="space-y-4">
            <h2 className="border-b border-[#E8EAED] pb-2 text-sm font-bold uppercase tracking-wider text-[#EA4335]">
              3. Team Application Details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold">Preferred Department *</label>
                <select value={form.preferred_department} onChange={(e) => setForm({ ...form, preferred_department: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm">
                  <option>Technical Team</option>
                  <option>Design and Creative Team</option>
                  <option>Marketing and Outreach Team</option>
                  <option>Event Management Team</option>
                  <option>Core Team</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold">Preferred Role *</label>
                <input required placeholder="e.g., Web Developer, UI/UX Designer" value={form.preferred_role} onChange={(e) => setForm({ ...form, preferred_role: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold">Technical & Non-Technical Skills *</label>
              <input required placeholder="React, Kotlin, Python, Public Speaking..." value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold">Previous Experience {config.previous_experience_required ? "*" : "(Optional)"}</label>
              <textarea rows={2} required={config.previous_experience_required} value={form.previous_experience} onChange={(e) => setForm({ ...form, previous_experience: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold">Why do you want to join GDG LPU? *</label>
              <textarea required minLength={10} rows={2} value={form.why_join} onChange={(e) => setForm({ ...form, why_join: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold">What can you contribute to the community? *</label>
              <textarea required minLength={10} rows={2} value={form.contribution} onChange={(e) => setForm({ ...form, contribution: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold">Availability & Commitment *</label>
                <input required placeholder="e.g., 6-8 hrs/week" value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold">Account Password (min 8 chars) *</label>
                <input type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              </div>
            </div>
          </section>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4285F4] px-6 py-3.5 text-sm font-bold text-white shadow-xs hover:bg-[#1967D2] disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
            Submit Team Application
          </button>
        </form>
      </div>
    </div>
  );
}
