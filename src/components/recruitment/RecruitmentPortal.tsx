"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Loader2,
  Search,
  Send,
  Upload,
} from "lucide-react";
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
  resume_required: boolean;
  max_resume_mb: number;
  departments: DeptCfg[];
  custom_role_questions?: Record<string, string[]>;
}

const DRAFT_STORAGE_KEY = "gdg_lpu_recruitment_draft_v1";

const STEP_LABELS = [
  "Personal Details",
  "Department & Role",
  "Motivation",
  "Role Questions",
  "Resume & Portfolio",
  "Review & Submit",
];

export function RecruitmentPortal({ initialConfig }: { initialConfig: RecruitmentConfig }) {
  const [config, setConfig] = useState<RecruitmentConfig>(initialConfig);
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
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
    university_email: "",
    personal_email: "",
    mobile_number: "",
    whatsapp_number: "",
    course: "",
    school_department: "",
    year_of_study: "2nd Year",
    semester: "3",
    city: "",
    profile_picture: "",
    linkedin_url: "",
    github_url: "",
    portfolio_url: "",
    first_department: activeDepts[0]?.name || "Technical Team",
    first_role: activeDepts[0]?.roles.find((r) => r.is_active)?.name || "Frontend Developer",
    second_department: "",
    second_role: "",
    why_join: "",
    why_department: "",
    suitability: "",
    skills_contribution: "",
    previous_team_work: "",
    proud_project: "",
    hope_to_learn: "",
    weekly_hours: "",
    handle_deadlines: "",
    additional_notes: "",
    role_specific_answers: {} as Record<string, string>,
    resume_storage_path: "",
    resume_filename: "",
    behance_url: "",
    dribbble_url: "",
    drive_portfolio_url: "",
    project_links: "",
    other_samples: "",
    consent_confirmed: false,
  });

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  // Load draft & live config
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setForm((prev) => ({ ...prev, ...parsed }));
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

  // Save draft automatically
  useEffect(() => {
    if (submittedCode) return;
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(form));
    } catch {
      // Ignore storage quota errors
    }
  }, [form, submittedCode]);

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

  async function handleResumeUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Resume must be a PDF file.");
      return;
    }
    if (file.size > config.max_resume_mb * 1024 * 1024) {
      setError(`Resume must be ${config.max_resume_mb} MB or smaller.`);
      return;
    }
    setUploadingResume(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/recruitment-public/upload-resume", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail || "Failed to upload resume PDF.");
        return;
      }
      setForm((prev) => ({
        ...prev,
        resume_storage_path: data.resume_storage_path,
        resume_filename: data.resume_filename,
      }));
    } finally {
      setUploadingResume(false);
    }
  }

  function validateStep(currentStep: number): boolean {
    setError(null);
    if (currentStep === 1) {
      if (!form.full_name.trim() || !/^[1-9]\d{7}$/.test(form.registration_number.trim())) {
        setError("Enter your full name and a valid 8-digit LPU registration number.");
        return false;
      }
      if (!form.university_email.includes("@") || !form.mobile_number.trim() || !form.course.trim() || !form.school_department.trim() || !form.semester.trim()) {
        setError("Please complete all required personal and academic fields.");
        return false;
      }
    }
    if (currentStep === 2) {
      if (!form.first_department || !form.first_role) {
        setError("Select your first preference department and role.");
        return false;
      }
    }
    if (currentStep === 3) {
      for (const q of MOTIVATION_QUESTIONS) {
        if (q.required && (!form[q.key] || String(form[q.key]).trim().length < 2)) {
          setError(`Please answer: ${q.label}`);
          return false;
        }
      }
    }
    if (currentStep === 4) {
      for (const q of dynamicQuestions) {
        if (q.required && !(form.role_specific_answers[q.key] || "").trim()) {
          setError(`Please answer: ${q.label}`);
          return false;
        }
      }
    }
    if (currentStep === 5) {
      if (config.resume_required && !form.resume_storage_path) {
        setError("Please upload your resume in PDF format.");
        return false;
      }
    }
    return true;
  }

  function goNext() {
    if (validateStep(step)) {
      setStep((s) => Math.min(6, s + 1));
      window.scrollTo({ top: 300, behavior: "smooth" });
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
        personal_email: form.personal_email || null,
        whatsapp_number: form.whatsapp_number || null,
        city: form.city || null,
        profile_picture: form.profile_picture || null,
        linkedin_url: form.linkedin_url || null,
        github_url: form.github_url || null,
        portfolio_url: form.portfolio_url || null,
        second_department: form.second_department || null,
        second_role: form.second_role || null,
        additional_notes: form.additional_notes || null,
        behance_url: form.behance_url || null,
        dribbble_url: form.dribbble_url || null,
        drive_portfolio_url: form.drive_portfolio_url || null,
        project_links: form.project_links || null,
        other_samples: form.other_samples || null,
      };
      const res = await fetch("/api/recruitment-public/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = Array.isArray(data.detail)
          ? data.detail.map((d: { msg?: string }) => d.msg).join(" ")
          : data.detail || "Submission failed.";
        setError(msg);
        return;
      }
      localStorage.removeItem(DRAFT_STORAGE_KEY);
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
      <div className="rounded-3xl border border-[#E8EAED] bg-white p-8 text-center shadow-sm sm:p-12">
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
          Our recruitment team will review your application. Team dashboard access is granted only after selection and onboarding approval.
        </p>
      </div>
    );
  }

  return (
    <div id="apply-form" className="space-y-12">
      {/* Main Form Card */}
      <div className="rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-sm sm:p-10">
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
            <div className="mb-8">
              <div className="flex items-center justify-between text-xs font-bold text-[#5F6368]">
                <span>Step {step} of 6: {STEP_LABELS[step - 1]}</span>
                <span>{Math.round((step / 6) * 100)}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F1F3F4]">
                <div
                  className="h-full rounded-full bg-[#4285F4] transition-all duration-300"
                  style={{ width: `${(step / 6) * 100}%` }}
                />
              </div>
              <div className="mt-3 hidden grid-cols-6 gap-2 sm:grid">
                {STEP_LABELS.map((lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => idx + 1 < step && setStep(idx + 1)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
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
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* STEP 1 */}
              {step === 1 && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold">Full Name *</label>
                    <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-bold">University Registration Number (8 digits) *</label>
                    <input required placeholder="12201234" value={form.registration_number} onChange={(e) => setForm({ ...form, registration_number: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-bold">University Email *</label>
                    <input type="email" required value={form.university_email} onChange={(e) => setForm({ ...form, university_email: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-bold">Personal Email (Optional)</label>
                    <input type="email" value={form.personal_email} onChange={(e) => setForm({ ...form, personal_email: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-bold">Mobile Number *</label>
                    <input required placeholder="+919876543210" value={form.mobile_number} onChange={(e) => setForm({ ...form, mobile_number: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-bold">WhatsApp Number (if different)</label>
                    <input value={form.whatsapp_number} onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-bold">Course / Program *</label>
                    <input required placeholder="B.Tech CSE" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-bold">School / Department *</label>
                    <input required placeholder="School of Computer Science" value={form.school_department} onChange={(e) => setForm({ ...form, school_department: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-bold">Current Year of Study *</label>
                    <select value={form.year_of_study} onChange={(e) => setForm({ ...form, year_of_study: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm">
                      <option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option><option>Postgraduate</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold">Current Semester *</label>
                    <input required placeholder="e.g., 3" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-bold">City (Optional)</label>
                    <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-bold">LinkedIn Profile (Optional)</label>
                    <input type="url" value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-bold">GitHub Profile (Optional)</label>
                    <input type="url" value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-bold">Personal Portfolio (Optional)</label>
                    <input type="url" value={form.portfolio_url} onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })} className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold">Profile Picture (Optional)</label>
                    <div className="mt-1 flex items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DADCE0] px-4 py-2 text-xs font-bold hover:bg-[#F8F9FA]">
                        {uploadingAvatar ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                        Upload Photo
                        <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                      </label>
                      {form.profile_picture && <span className="text-xs font-semibold text-[#34A853]">Photo uploaded</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-bold text-[#202124]">Which department would you like to join?</h3>
                    <p className="text-xs text-[#5F6368]">Your Step 4 questions will dynamically adapt to your first preference.</p>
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

              {/* STEP 3 */}
              {step === 3 && (
                <div className="space-y-4">
                  {MOTIVATION_QUESTIONS.map((q) => (
                    <div key={q.key}>
                      <label className="text-xs font-bold">{q.label} {q.required ? "*" : ""}</label>
                      <textarea
                        rows={2}
                        maxLength={q.maxLength}
                        required={q.required}
                        placeholder={q.placeholder}
                        value={form[q.key]}
                        onChange={(e) => setForm({ ...form, [q.key]: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* STEP 4 */}
              {step === 4 && (
                <div className="space-y-4">
                  <div className="rounded-xl bg-[#E8F0FE] px-4 py-3 text-xs font-bold text-[#1967D2]">
                    Role-Specific Questions for {form.first_role} ({form.first_department})
                  </div>
                  {dynamicQuestions.map((q) => (
                    <div key={q.key}>
                      <label className="text-xs font-bold">{q.label} {q.required ? "*" : ""}</label>
                      {q.type === "select" ? (
                        <select
                          value={form.role_specific_answers[q.key] || ""}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              role_specific_answers: { ...form.role_specific_answers, [q.key]: e.target.value },
                            })
                          }
                          className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                        >
                          <option value="">Select...</option>
                          {q.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                        </select>
                      ) : q.type === "textarea" ? (
                        <textarea
                          rows={2}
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
                          className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* STEP 5 */}
              {step === 5 && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-dashed border-[#DADCE0] bg-[#F8F9FA] p-6">
                    <label className="block text-sm font-bold text-[#202124]">
                      Resume Upload (PDF, max {config.max_resume_mb} MB) {config.resume_required ? "*" : ""}
                    </label>
                    <p className="mt-1 text-xs text-[#5F6368]">
                      Your resume is stored privately and accessible only to authorized GDG LPU recruitment reviewers.
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#4285F4] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1967D2]">
                        {uploadingResume ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                        {form.resume_filename ? "Replace PDF" : "Upload Resume PDF"}
                        <input type="file" accept="application/pdf" className="hidden" onChange={handleResumeUpload} />
                      </label>
                      {form.resume_filename && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4EA] px-3.5 py-1.5 text-xs font-bold text-[#137333]">
                          <FileText className="h-3.5 w-3.5" />
                          {form.resume_filename}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input placeholder="Behance URL (Optional)" value={form.behance_url} onChange={(e) => setForm({ ...form, behance_url: e.target.value })} className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                    <input placeholder="Dribbble URL (Optional)" value={form.dribbble_url} onChange={(e) => setForm({ ...form, dribbble_url: e.target.value })} className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                    <input placeholder="Google Drive Portfolio URL (Optional)" value={form.drive_portfolio_url} onChange={(e) => setForm({ ...form, drive_portfolio_url: e.target.value })} className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                    <input placeholder="Other Work Sample Links (Optional)" value={form.other_samples} onChange={(e) => setForm({ ...form, other_samples: e.target.value })} className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                  </div>
                  <textarea rows={2} placeholder="Project Links (Optional)" value={form.project_links} onChange={(e) => setForm({ ...form, project_links: e.target.value })} className="w-full rounded-xl border border-[#DADCE0] p-3 text-sm" />
                </div>
              )}

              {/* STEP 6 */}
              {step === 6 && (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-5 text-sm space-y-2">
                    <p><strong>Applicant:</strong> {form.full_name} ({form.registration_number})</p>
                    <p><strong>Email & Phone:</strong> {form.university_email} · {form.mobile_number}</p>
                    <p><strong>Academic:</strong> {form.course}, {form.school_department} ({form.year_of_study}, Sem {form.semester})</p>
                    <p><strong>1st Preference:</strong> {form.first_role} — {form.first_department}</p>
                    {form.second_department && <p><strong>2nd Preference:</strong> {form.second_role} — {form.second_department}</p>}
                    <p><strong>Resume:</strong> {form.resume_filename || "Not uploaded"}</p>
                  </div>

                  <div className="rounded-xl border border-[#E8EAED] bg-white p-4 text-xs text-[#5F6368]">
                    <strong>Privacy Notice:</strong> Your application data and resume are accessible only to authorized GDG LPU recruitment administrators.
                  </div>

                  <label className="flex items-start gap-2.5 text-xs font-medium text-[#202124]">
                    <input
                      type="checkbox"
                      checked={form.consent_confirmed}
                      onChange={(e) => setForm({ ...form, consent_confirmed: e.target.checked })}
                      className="mt-0.5"
                    />
                    <span>
                      I confirm that the information provided in this application is accurate and that my submitted work samples belong to me or are shared with appropriate permission.
                    </span>
                  </label>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-[#E8EAED] pt-5">
                <button
                  type="button"
                  disabled={step === 1}
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] px-5 py-2.5 text-xs font-bold disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous
                </button>
                {step < 6 ? (
                  <button
                    type="button"
                    onClick={goNext}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#4285F4] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#1967D2]"
                  >
                    Next Step
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-full bg-[#34A853] px-7 py-3 text-xs font-bold text-white hover:bg-[#137333] disabled:opacity-60"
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
      <div className="rounded-3xl border border-[#E8EAED] bg-[#F8F9FA] p-6 sm:p-8">
        <h3 className="text-base font-bold text-[#202124]">Check Your Application Status</h3>
        <p className="mt-1 text-xs text-[#5F6368]">
          Enter your Application ID and University Email to check your current stage.
        </p>
        <form onSubmit={handleStatusLookup} className="mt-4 grid gap-3 sm:grid-cols-3">
          <input
            required
            placeholder="Application ID (e.g., GDGLPU-2026-...)"
            value={statusCode}
            onChange={(e) => setStatusCode(e.target.value)}
            className="rounded-xl border border-[#DADCE0] bg-white px-3 py-2 text-sm"
          />
          <input
            type="email"
            required
            placeholder="University Email"
            value={statusEmail}
            onChange={(e) => setStatusEmail(e.target.value)}
            className="rounded-xl border border-[#DADCE0] bg-white px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#202124] px-4 py-2 text-xs font-bold text-white"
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
