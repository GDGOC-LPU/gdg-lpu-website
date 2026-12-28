"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Search,
  Send,
  Upload,
} from "lucide-react";
import { formatApiError } from "@/lib/formatApiError";
import { safeHttpUrl } from "@/lib/safeUrl";
import { getRoleSpecificQuestions, MOTIVATION_QUESTIONS, type RoleQuestion } from "./roleQuestions";

interface RoleCfg {
  name: string;
  is_active: boolean;
}
interface DeptCfg {
  name: string;
  is_active: boolean;
  roles: RoleCfg[];
}
export interface RecruitmentConfig {
  is_open: boolean;
  deadline: string;
  max_cgpa: number;
  departments: DeptCfg[];
  custom_role_questions?: Record<string, string[]>;
}

const DRAFT_STORAGE_KEY = "gdg_lpu_recruitment_draft_v2";

const STEP_LABELS = [
  "Personal Details",
  "Department & Role",
  "General Questions",
  "Role Questions",
  "Resume & Portfolio",
  "Review & Submit",
];

function isValidUrl(val: string): boolean {
  const v = val.trim();
  return v.startsWith("https://") || v.startsWith("http://");
}

export function RecruitmentPortal({ initialConfig }: { initialConfig: RecruitmentConfig }) {
  const [config, setConfig] = useState<RecruitmentConfig>(initialConfig);
  const [step, setStep] = useState(1);
  const wizardRef = useRef<HTMLDivElement>(null);
  const didMountStepScroll = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  // Status checker
  const [statusCode, setStatusCode] = useState("");
  const [statusEmail, setStatusEmail] = useState("");
  const [statusResult, setStatusResult] = useState<Record<string, string> | null>(null);
  const [statusErr, setStatusErr] = useState<string | null>(null);

  const activeDepts = useMemo(
    () => config.departments.filter((d) => d.is_active),
    [config.departments]
  );

  const [form, setForm] = useState({
    full_name: "",
    registration_number: "",
    personal_email: "",
    mobile_number: "",
    course: "",
    school_department: "",
    year_of_study: "2nd Year",
    semester: "3",
    cgpa: "",
    linkedin_url: "",
    github_url: "",
    portfolio_url: "",
    city: "",
    profile_picture: "",
    first_department: activeDepts[0]?.name || "Technical Team",
    first_role: activeDepts[0]?.roles.find((r) => r.is_active)?.name || "Frontend Developer",
    second_department: "",
    second_role: "",
    why_join_and_department: "",
    suitability: "",
    proud_project: "",
    contribute_and_learn: "",
    weekly_time_and_deadlines: "",
    role_specific_answers: {} as Record<string, string>,
    resume_url: "",
    behance_url: "",
    dribbble_url: "",
    other_samples: "",
    consent_confirmed: false,
  });

  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Load draft & live config
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.form) setForm((prev) => ({ ...prev, ...parsed.form }));
        if (parsed.step && parsed.step >= 1 && parsed.step <= 6) setStep(parsed.step);
      }
    } catch {
      // Ignore draft parse error
    }
    fetch("/api/recruitment-public/config")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setConfig(d);
      })
      .catch(() => {});
  }, []);

  // Save draft automatically for the current browser tab session only
  useEffect(() => {
    if (submittedCode) return;
    try {
      sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ form, step }));
    } catch {
      // Ignore storage quota errors
    }
  }, [form, step, submittedCode]);

  const firstDeptRoles = useMemo(() => {
    const d = activeDepts.find((item) => item.name === form.first_department);
    return d ? d.roles.filter((r) => r.is_active) : [];
  }, [activeDepts, form.first_department]);

  const secondDeptRoles = useMemo(() => {
    const d = activeDepts.find((item) => item.name === form.second_department);
    return d ? d.roles.filter((r) => r.is_active) : [];
  }, [activeDepts, form.second_department]);

  const dynamicQuestions = useMemo(() => {
    const base = getRoleSpecificQuestions(form.first_department, form.first_role);
    const custom = config.custom_role_questions?.[form.first_role] || [];
    const customMapped: RoleQuestion[] = custom.map((q, idx) => ({
      key: `custom_${idx}`,
      label: q,
      type: "textarea",
      required: false,
    }));
    return [...base, ...customMapped];
  }, [form.first_department, form.first_role, config.custom_role_questions]);

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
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
    setUploadingAvatar(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/recruitment-public/upload-avatar", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail || "Failed to upload profile picture.");
        return;
      }
      setForm((prev) => ({ ...prev, profile_picture: data.profile_picture }));
    } finally {
      setUploadingAvatar(false);
    }
  }

  function toggleMultiselectOption(qKey: string, option: string) {
    const current = (form.role_specific_answers[qKey] || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = current.includes(option);
    const updated = exists ? current.filter((x) => x !== option) : [...current, option];
    setForm((prev) => ({
      ...prev,
      role_specific_answers: { ...prev.role_specific_answers, [qKey]: updated.join(", ") },
    }));
  }

  function validateStep(currentStep: number): boolean {
    const errs: Record<string, string> = {};
    setError(null);

    if (currentStep === 1) {
      if (!form.full_name.trim()) errs.full_name = "Full name is required.";
      if (!/^[1-9]\d{7}$/.test(form.registration_number.trim())) {
        errs.registration_number = "Enter a valid 8-digit LPU registration number.";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.personal_email.trim())) {
        errs.personal_email = "Enter a valid personal email address.";
      }
      if (!form.mobile_number.trim() || form.mobile_number.trim().length < 8) {
        errs.mobile_number = "Enter a valid mobile number.";
      }
      if (!form.course.trim()) errs.course = "Course / Programme is required.";
      if (!form.school_department.trim()) errs.school_department = "School / Department is required.";
      if (!form.semester.trim()) errs.semester = "Current semester is required.";

      const cgpaNum = Number(form.cgpa);
      const maxCgpa = config.max_cgpa || 10;
      if (form.cgpa.trim() === "" || Number.isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > maxCgpa) {
        errs.cgpa = `Enter a valid CGPA between 0 and ${maxCgpa} (e.g., 8.25).`;
      }
      if (!isValidUrl(form.linkedin_url)) errs.linkedin_url = "Enter a valid LinkedIn URL (https://...).";
      if (!isValidUrl(form.github_url)) errs.github_url = "Enter a valid GitHub URL (https://...).";
      if (!isValidUrl(form.portfolio_url)) errs.portfolio_url = "Enter a valid Portfolio URL (https://...).";
    }

    if (currentStep === 2) {
      if (!form.first_department) errs.first_department = "Select a preferred department.";
      if (!form.first_role) errs.first_role = "Select a preferred role.";
    }

    if (currentStep === 3) {
      for (const q of MOTIVATION_QUESTIONS) {
        const minLen = q.key === "weekly_time_and_deadlines" ? 5 : 10;
        if (q.required && (!form[q.key] || form[q.key].trim().length < minLen)) {
          errs[q.key] = `Please provide at least ${minLen} characters.`;
        }
      }
    }

    if (currentStep === 4) {
      for (const q of dynamicQuestions) {
        if (q.required && !(form.role_specific_answers[q.key] || "").trim()) {
          errs[q.key] = "This question is required.";
        }
      }
    }

    if (currentStep === 5) {
      if (!isValidUrl(form.resume_url)) {
        errs.resume_url = "Enter a valid public/shared Resume URL (https://...).";
      }
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      setError("Please fix the highlighted fields before continuing.");
      return false;
    }
    return true;
  }

  useEffect(() => {
    if (!didMountStepScroll.current) {
      didMountStepScroll.current = true;
      return;
    }
    const el = wizardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < 72 || rect.top > window.innerHeight * 0.65) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [step]);

  function goNext() {
    if (validateStep(step)) {
      setStep((s) => Math.min(6, s + 1));
    } else {
      requestAnimationFrame(() => {
        const invalidEl = wizardRef.current?.querySelector<HTMLElement>(
          ".border-\\[\\#EA4335\\], [aria-invalid='true']"
        );
        if (invalidEl) {
          invalidEl.scrollIntoView({ behavior: "smooth", block: "center" });
          invalidEl.focus({ preventScroll: true });
        }
      });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.consent_confirmed) {
      setError("You must confirm the consent statement before submitting.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        ...form,
        cgpa: Number(form.cgpa),
        city: form.city || null,
        profile_picture: form.profile_picture || null,
        second_department: form.second_department || null,
        second_role: form.second_role || null,
        behance_url: form.behance_url || null,
        dribbble_url: form.dribbble_url || null,
        other_samples: form.other_samples || null,
      };
      const res = await fetch("/api/recruitment-public/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(formatApiError(data, "Submission failed."));
        return;
      }
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      setSubmittedCode(data.application_code);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusLookup(e: React.FormEvent) {
    e.preventDefault();
    setStatusErr(null);
    setStatusResult(null);
    const res = await fetch(
      `/api/recruitment-public/status?application_code=${encodeURIComponent(statusCode)}&email=${encodeURIComponent(statusEmail)}`
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatusErr(data.detail || "Application not found.");
      return;
    }
    setStatusResult(data);
  }

  if (submittedCode) {
    return (
      <div className="rounded-3xl border border-[#E8EAED] bg-white p-6 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6F4EA] text-[#137333]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-2xl font-bold text-[#202124]">Application Submitted Successfully!</h2>
        <p className="mt-2 text-sm text-[#5F6368]">
          Your application status is <strong>PENDING_REVIEW</strong>. Save your unique Application ID below:
        </p>
        <div className="mx-auto mt-5 w-fit rounded-2xl border border-[#4285F4]/30 bg-[#E8F0FE] px-6 py-3 font-mono text-lg font-bold text-[#1967D2]">
          {submittedCode}
        </div>
        <p className="mt-4 text-xs text-[#5F6368]">
          We have sent a confirmation email with your portal login email and temporary password so you can sign in and track your application status anytime.
        </p>
        <div className="mt-5 flex justify-center">
          <a
            href="/login"
            className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#1967D2]"
          >
            Sign In to Track Status
          </a>
        </div>
      </div>
    );
  }

  return (
    <div id="apply-form" className="space-y-10 overflow-x-hidden">
      <div className="rounded-3xl border border-[#E8EAED] bg-white p-4 shadow-sm sm:p-8 lg:p-10">
        {!config.is_open ? (
          <div className="rounded-2xl border border-[#EA4335]/30 bg-[#FCE8E6] p-6 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-[#C5221F]" />
            <h3 className="mt-2 text-lg font-bold text-[#C5221F]">Recruitment Currently Closed</h3>
            <p className="mt-1 text-sm text-[#5F6368]">
              Applications are currently paused by GDG LPU administrators. Check back soon!
            </p>
          </div>
        ) : (
          <>
            {/* Progress Indicator */}
            <div ref={wizardRef} className="mb-6 scroll-mt-24 sm:mb-8">
              <div className="flex items-center justify-between text-xs font-bold text-[#5F6368]">
                <span>Step {step} of 6: {STEP_LABELS[step - 1]}</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
                      setStep(1);
                      setError(null);
                      setFieldErrors({});
                      setForm({
                        full_name: "",
                        registration_number: "",
                        personal_email: "",
                        mobile_number: "",
                        course: "",
                        school_department: "",
                        year_of_study: "2nd Year",
                        semester: "3",
                        cgpa: "",
                        linkedin_url: "",
                        github_url: "",
                        portfolio_url: "",
                        city: "",
                        profile_picture: "",
                        first_department: activeDepts[0]?.name || "Technical Team",
                        first_role: activeDepts[0]?.roles.find((r) => r.is_active)?.name || "Frontend Developer",
                        second_department: "",
                        second_role: "",
                        why_join_and_department: "",
                        suitability: "",
                        proud_project: "",
                        contribute_and_learn: "",
                        weekly_time_and_deadlines: "",
                        role_specific_answers: {},
                        resume_url: "",
                        behance_url: "",
                        dribbble_url: "",
                        other_samples: "",
                        consent_confirmed: false,
                      });
                    }}
                    className="font-semibold text-[#5F6368] underline hover:text-[#C5221F]"
                  >
                    Clear draft
                  </button>
                  <span>{Math.round((step / 6) * 100)}%</span>
                </div>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F1F3F4]">
                <div
                  className="h-full rounded-full bg-[#4285F4] transition-all duration-300"
                  style={{ width: `${(step / 6) * 100}%` }}
                />
              </div>
              <div className="mt-3 hidden grid-cols-6 gap-2 md:grid">
                {STEP_LABELS.map((lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => idx + 1 < step && setStep(idx + 1)}
                    className={`rounded-lg px-2 py-1.5 text-[11px] font-semibold ${
                      step === idx + 1
                        ? "bg-[#E8F0FE] text-[#1967D2]"
                        : idx + 1 < step
                        ? "text-[#34A853]"
                        : "text-[#80868B]"
                    }`}
                  >
                    {idx + 1}. {lbl}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="mb-6 flex items-center gap-2 rounded-xl border border-[#EA4335]/30 bg-[#FCE8E6] px-4 py-3 text-xs font-medium text-[#C5221F]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* STEP 1: PERSONAL DETAILS */}
              {step === 1 && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label className="text-xs font-bold">Full Name *</label>
                    <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
                    {fieldErrors.full_name && <p className="mt-1 text-[11px] text-[#C5221F]">{fieldErrors.full_name}</p>}
                  </div>
                  <div className="min-w-0">
                    <label className="text-xs font-bold">University Registration Number (8 digits) *</label>
                    <input inputMode="numeric" placeholder="12201234" value={form.registration_number} onChange={(e) => setForm({ ...form, registration_number: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
                    {fieldErrors.registration_number && <p className="mt-1 text-[11px] text-[#C5221F]">{fieldErrors.registration_number}</p>}
                  </div>
                  <div className="min-w-0">
                    <label className="text-xs font-bold">Personal Email *</label>
                    <input type="email" inputMode="email" value={form.personal_email} onChange={(e) => setForm({ ...form, personal_email: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
                    {fieldErrors.personal_email && <p className="mt-1 text-[11px] text-[#C5221F]">{fieldErrors.personal_email}</p>}
                  </div>
                  <div className="min-w-0">
                    <label className="text-xs font-bold">Mobile Number *</label>
                    <input type="tel" inputMode="tel" placeholder="+919876543210" value={form.mobile_number} onChange={(e) => setForm({ ...form, mobile_number: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
                    {fieldErrors.mobile_number && <p className="mt-1 text-[11px] text-[#C5221F]">{fieldErrors.mobile_number}</p>}
                  </div>
                  <div className="min-w-0">
                    <label className="text-xs font-bold">Course / Programme *</label>
                    <input placeholder="B.Tech CSE" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
                    {fieldErrors.course && <p className="mt-1 text-[11px] text-[#C5221F]">{fieldErrors.course}</p>}
                  </div>
                  <div className="min-w-0">
                    <label className="text-xs font-bold">School / Department *</label>
                    <input placeholder="School of Computer Science" value={form.school_department} onChange={(e) => setForm({ ...form, school_department: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
                    {fieldErrors.school_department && <p className="mt-1 text-[11px] text-[#C5221F]">{fieldErrors.school_department}</p>}
                  </div>
                  <div className="min-w-0">
                    <label className="text-xs font-bold">Current Year *</label>
                    <select value={form.year_of_study} onChange={(e) => setForm({ ...form, year_of_study: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm">
                      <option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option><option>Postgraduate</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3 min-w-0">
                    <div>
                      <label className="text-xs font-bold">Current Semester *</label>
                      <input inputMode="numeric" placeholder="e.g., 4" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
                      {fieldErrors.semester && <p className="mt-1 text-[11px] text-[#C5221F]">{fieldErrors.semester}</p>}
                    </div>
                    <div>
                      <label className="text-xs font-bold">Current CGPA * (/{config.max_cgpa})</label>
                      <input type="number" step="0.01" min="0" max={config.max_cgpa} inputMode="decimal" placeholder="8.25" value={form.cgpa} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
                      {fieldErrors.cgpa && <p className="mt-1 text-[11px] text-[#C5221F]">{fieldErrors.cgpa}</p>}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <label className="text-xs font-bold">LinkedIn Profile URL *</label>
                    <input type="url" inputMode="url" placeholder="https://linkedin.com/in/username" value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
                    {fieldErrors.linkedin_url && <p className="mt-1 text-[11px] text-[#C5221F]">{fieldErrors.linkedin_url}</p>}
                  </div>
                  <div className="min-w-0">
                    <label className="text-xs font-bold">GitHub Profile URL *</label>
                    <input type="url" inputMode="url" placeholder="https://github.com/username" value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
                    {fieldErrors.github_url && <p className="mt-1 text-[11px] text-[#C5221F]">{fieldErrors.github_url}</p>}
                  </div>
                  <div className="min-w-0">
                    <label className="text-xs font-bold">Portfolio URL *</label>
                    <input type="url" inputMode="url" placeholder="https://yourportfolio.com" value={form.portfolio_url} onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
                    {fieldErrors.portfolio_url && <p className="mt-1 text-[11px] text-[#C5221F]">{fieldErrors.portfolio_url}</p>}
                  </div>
                  <div className="min-w-0">
                    <label className="text-xs font-bold">City (Optional)</label>
                    <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold">Profile Picture (Optional)</label>
                    <div className="mt-1 flex items-center gap-3">
                      <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#DADCE0] px-4 py-2 text-xs font-bold hover:bg-[#F8F9FA]">
                        {uploadingAvatar ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                        Upload Photo
                        <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleAvatarUpload} />
                      </label>
                      {form.profile_picture && <span className="text-xs font-semibold text-[#34A853]">Photo uploaded</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: DEPARTMENT & ROLE */}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-bold text-[#202124]">Which department would you like to join?</h3>
                    <p className="text-xs text-[#5F6368]">Your Step 4 questions will dynamically adapt to your selected role without erasing your other answers.</p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold">First Preference Department *</label>
                      <select
                        value={form.first_department}
                        onChange={(e) => {
                          const d = activeDepts.find((x) => x.name === e.target.value);
                          const firstActiveRole = d?.roles.find((r) => r.is_active)?.name || "";
                          setForm({ ...form, first_department: e.target.value, first_role: firstActiveRole });
                        }}
                        className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm"
                      >
                        {activeDepts.map((d) => <option key={d.name} value={d.name}>{d.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold">First Preference Role *</label>
                      <select
                        value={form.first_role}
                        onChange={(e) => setForm({ ...form, first_role: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm"
                      >
                        {firstDeptRoles.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold">Second Preference Department (Optional)</label>
                      <select
                        value={form.second_department}
                        onChange={(e) => setForm({ ...form, second_department: e.target.value, second_role: "" })}
                        className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm"
                      >
                        <option value="">None</option>
                        {activeDepts.map((d) => <option key={d.name} value={d.name}>{d.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold">Second Preference Role (Optional)</label>
                      <select
                        disabled={!form.second_department}
                        value={form.second_role}
                        onChange={(e) => setForm({ ...form, second_role: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm disabled:bg-[#F8F9FA]"
                      >
                        <option value="">None</option>
                        {secondDeptRoles.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: 5 GENERAL QUESTIONS */}
              {step === 3 && (
                <div className="space-y-5">
                  {MOTIVATION_QUESTIONS.map((q) => (
                    <div key={q.key}>
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-bold">{q.label} *</label>
                        <span className="shrink-0 text-[11px] text-[#80868B]">{form[q.key].length}/{q.maxLength}</span>
                      </div>
                      <textarea
                        rows={3}
                        maxLength={q.maxLength}
                        placeholder={q.placeholder}
                        value={form[q.key]}
                        onChange={(e) => setForm({ ...form, [q.key]: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
                      />
                      {fieldErrors[q.key] && <p className="mt-1 text-[11px] text-[#C5221F]">{fieldErrors[q.key]}</p>}
                    </div>
                  ))}
                </div>
              )}

              {/* STEP 4: DYNAMIC ROLE-SPECIFIC QUESTIONS */}
              {step === 4 && (
                <div className="space-y-5">
                  <div className="rounded-xl bg-[#E8F0FE] px-4 py-3 text-xs font-bold text-[#1967D2]">
                    Role-Specific Questions for {form.first_role} ({form.first_department})
                  </div>
                  {dynamicQuestions.map((q) => (
                    <div key={q.key}>
                      <label className="text-xs font-bold">{q.label} {q.required ? "*" : ""}</label>
                      {q.type === "multiselect" ? (
                        <div className="mt-2 space-y-2">
                          <div className="flex flex-wrap gap-2">
                            {q.options?.map((opt) => {
                              const selected = (form.role_specific_answers[q.key] || "")
                                .split(",")
                                .map((s) => s.trim())
                                .includes(opt);
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => toggleMultiselectOption(q.key, opt)}
                                  className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                    selected
                                      ? "bg-[#4285F4] text-white"
                                      : "border border-[#DADCE0] bg-white text-[#5F6368]"
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          <input
                            type="text"
                            placeholder="Selected or type additional technologies..."
                            value={form.role_specific_answers[q.key] || ""}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                role_specific_answers: { ...form.role_specific_answers, [q.key]: e.target.value },
                              })
                            }
                            className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                          />
                        </div>
                      ) : q.type === "select" ? (
                        <select
                          value={form.role_specific_answers[q.key] || ""}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              role_specific_answers: { ...form.role_specific_answers, [q.key]: e.target.value },
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm"
                        >
                          <option value="">Select...</option>
                          {q.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                        </select>
                      ) : q.type === "textarea" ? (
                        <textarea
                          rows={3}
                          placeholder={q.placeholder}
                          value={form.role_specific_answers[q.key] || ""}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              role_specific_answers: { ...form.role_specific_answers, [q.key]: e.target.value },
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
                        />
                      ) : (
                        <input
                          type="text"
                          placeholder={q.placeholder}
                          value={form.role_specific_answers[q.key] || ""}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              role_specific_answers: { ...form.role_specific_answers, [q.key]: e.target.value },
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm"
                        />
                      )}
                      {fieldErrors[q.key] && <p className="mt-1 text-[11px] text-[#C5221F]">{fieldErrors[q.key]}</p>}
                    </div>
                  ))}
                </div>
              )}

              {/* STEP 5: RESUME LINK & PORTFOLIO */}
              {step === 5 && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-5">
                    <label className="block text-sm font-bold text-[#202124]">
                      Resume Link (Google Drive / OneDrive / Dropbox / Other) *
                    </label>
                    <p className="mt-1 text-xs text-[#5F6368]">
                      Ensure link sharing is set to &ldquo;Anyone with the link can view&rdquo; so authorized GDG LPU recruitment reviewers can open it.
                    </p>
                    <input
                      type="url"
                      inputMode="url"
                      placeholder="https://drive.google.com/file/d/..."
                      value={form.resume_url}
                      onChange={(e) => setForm({ ...form, resume_url: e.target.value })}
                      className="mt-3 w-full rounded-xl border border-[#DADCE0] bg-white px-3 py-2.5 text-sm"
                    />
                    {fieldErrors.resume_url && <p className="mt-1 text-[11px] text-[#C5221F]">{fieldErrors.resume_url}</p>}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input type="url" inputMode="url" placeholder="Behance URL (Optional)" value={form.behance_url} onChange={(e) => setForm({ ...form, behance_url: e.target.value })} className="rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
                    <input type="url" inputMode="url" placeholder="Dribbble URL (Optional)" value={form.dribbble_url} onChange={(e) => setForm({ ...form, dribbble_url: e.target.value })} className="rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm" />
                  </div>
                  <textarea rows={2} placeholder="Other Work Sample Links (Optional)" value={form.other_samples} onChange={(e) => setForm({ ...form, other_samples: e.target.value })} className="w-full rounded-xl border border-[#DADCE0] p-3 text-sm" />
                </div>
              )}

              {/* STEP 6: REVIEW & SUBMIT */}
              {step === 6 && (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-5 text-sm space-y-2 break-words">
                    <p><strong>Applicant:</strong> {form.full_name} ({form.registration_number})</p>
                    <p><strong>Email & Mobile:</strong> {form.personal_email} · {form.mobile_number}</p>
                    <p><strong>Academic:</strong> {form.course}, {form.school_department} ({form.year_of_study}, Sem {form.semester}) · <strong>CGPA:</strong> {form.cgpa}</p>
                    <p><strong>1st Preference:</strong> {form.first_role} — {form.first_department}</p>
                    {form.second_department && <p><strong>2nd Preference:</strong> {form.second_role} — {form.second_department}</p>}
                    <p className="break-all"><strong>LinkedIn:</strong> {form.linkedin_url}</p>
                    <p className="break-all"><strong>GitHub:</strong> {form.github_url}</p>
                    <p className="break-all"><strong>Portfolio:</strong> {form.portfolio_url}</p>
                    <p className="break-all">
                      <strong>Resume Link:</strong>{" "}
                      {safeHttpUrl(form.resume_url) ? (
                        <a href={safeHttpUrl(form.resume_url)!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#4285F4] underline">
                          {form.resume_url} <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-[#C5221F]">Invalid URL</span>
                      )}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#E8EAED] bg-white p-4 text-xs text-[#5F6368]">
                    <strong>Privacy Notice:</strong> Your application data is accessible only to authorized GDG LPU recruitment administrators.
                  </div>

                  <label className="flex items-start gap-2.5 text-xs font-medium text-[#202124]">
                    <input
                      type="checkbox"
                      checked={form.consent_confirmed}
                      onChange={(e) => setForm({ ...form, consent_confirmed: e.target.checked })}
                      className="mt-0.5 h-4 w-4"
                    />
                    <span>
                      I confirm that the information provided in this application is accurate and that my submitted work samples belong to me or are shared with appropriate permission.
                    </span>
                  </label>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 border-t border-[#E8EAED] pt-5">
                <button
                  type="button"
                  disabled={step === 1}
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#DADCE0] px-5 py-2.5 text-xs font-bold disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous
                </button>
                {step < 6 ? (
                  <button
                    type="button"
                    onClick={goNext}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#4285F4] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#1967D2]"
                  >
                    Next Step
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#34A853] px-7 py-3 text-xs font-bold text-white hover:bg-[#137333] disabled:opacity-60"
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    Submit Application
                  </button>
                )}
              </div>
            </form>
          </>
        )}
      </div>

      {/* Secure Application Status Checker */}
      <div className="rounded-3xl border border-[#E8EAED] bg-[#F8F9FA] p-5 sm:p-8">
        <h3 className="text-base font-bold text-[#202124]">Check Your Application Status</h3>
        <p className="mt-1 text-xs text-[#5F6368]">
          Enter your Application ID and Personal Email to check your current stage.
        </p>
        <form onSubmit={handleStatusLookup} className="mt-4 grid gap-3 sm:grid-cols-3">
          <input
            required
            placeholder="Application ID (e.g., GDGLPU-2026-...)"
            value={statusCode}
            onChange={(e) => setStatusCode(e.target.value)}
            className="rounded-xl border border-[#DADCE0] bg-white px-3 py-2.5 text-sm"
          />
          <input
            type="email"
            required
            placeholder="Personal Email"
            value={statusEmail}
            onChange={(e) => setStatusEmail(e.target.value)}
            className="rounded-xl border border-[#DADCE0] bg-white px-3 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#202124] px-4 py-2.5 text-xs font-bold text-white"
          >
            <Search className="h-3.5 w-3.5" />
            Check Status
          </button>
        </form>
        {statusErr && <p className="mt-3 text-xs font-semibold text-[#C5221F]">{statusErr}</p>}
        {statusResult && (
          <div className="mt-4 rounded-2xl border border-[#E8EAED] bg-white p-4 text-xs space-y-1">
            <p><strong>{statusResult.full_name}</strong> ({statusResult.application_code})</p>
            <p>Role: {statusResult.first_role} — {statusResult.first_department}</p>
            <p>Status: <strong className="text-[#1967D2]">{statusResult.status}</strong></p>
            {statusResult.interview_at && <p>Interview Scheduled: {statusResult.interview_at}</p>}
            {statusResult.info_request_message && <p>Info Requested: {statusResult.info_request_message}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
