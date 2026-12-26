"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, CheckSquare, Download, ExternalLink, Eye, Loader2, Mail, Monitor, Search, Send, Settings, Smartphone, UserCheck, X } from "lucide-react";
import { formatApiError } from "@/lib/formatApiError";
import { safeHttpUrl } from "@/lib/safeUrl";
import type { RecruitmentConfig } from "@/components/recruitment/RecruitmentPortal";
import type { TeamDepartment } from "@/lib/types";

export interface RecruitmentAppItem {
  id: string;
  application_code: string;
  full_name: string;
  registration_number: string;
  personal_email: string;
  mobile_number: string;
  course: string;
  school_department: string;
  year_of_study: string;
  semester: string;
  cgpa: number;
  linkedin_url: string;
  github_url: string;
  portfolio_url: string;
  first_department: string;
  first_role: string;
  second_department?: string | null;
  second_role?: string | null;
  why_join_and_department: string;
  suitability: string;
  proud_project: string;
  contribute_and_learn: string;
  weekly_time_and_deadlines: string;
  role_specific_answers: Record<string, string>;
  resume_url: string;
  behance_url?: string | null;
  dribbble_url?: string | null;
  other_samples?: string | null;
  status: string;
  assigned_reviewer?: string | null;
  reviewed_by?: string | null;
  interview_at?: string | null;
  rejection_reason?: string | null;
  info_request_message?: string | null;
  internal_notes?: string | null;
  onboarded: boolean;
  created_at: string;
}

const STAGES = [
  { id: "ALL", label: "All Applications" },
  { id: "PENDING_REVIEW", label: "Pending Review" },
  { id: "SHORTLISTED", label: "Shortlisted" },
  { id: "INTERVIEW_SCHEDULED", label: "Interview Scheduled" },
  { id: "SELECTED", label: "Selected" },
  { id: "REJECTED", label: "Rejected" },
  { id: "ON_HOLD", label: "On Hold" },
];

export function RecruitmentTab({
  departments,
  onNotify,
  onRefreshAll,
}: {
  departments: TeamDepartment[];
  onNotify: (type: "success" | "error", msg: string) => void;
  onRefreshAll: () => Promise<void>;
}) {
  const [apps, setApps] = useState<RecruitmentAppItem[]>([]);
  const [config, setConfig] = useState<RecruitmentConfig | null>(null);
  const [stage, setStage] = useState("ALL");
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");

  const [detailApp, setDetailApp] = useState<RecruitmentAppItem | null>(null);
  const [onboardApp, setOnboardApp] = useState<RecruitmentAppItem | null>(null);
  const [showConfig, setShowConfig] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkUpdating, setBulkUpdating] = useState(false);
  const [bulkStatus, setBulkStatus] = useState("SHORTLISTED");

  // Direct Recruitment Mail Modal state
  const [mailModalOpen, setMailModalOpen] = useState(false);
  const [mailCategory, setMailCategory] = useState<string>("SHORTLISTED");
  const [mailDept, setMailDept] = useState<string>("ALL");
  const [excludedMailIds, setExcludedMailIds] = useState<string[]>([]);
  const [mailSubject, setMailSubject] = useState("");
  const [mailMessage, setMailMessage] = useState("");
  const [mailHeaderColor, setMailHeaderColor] = useState<"blue" | "green" | "yellow" | "red">("blue");
  const [mailCtaLabel, setMailCtaLabel] = useState("");
  const [mailCtaUrl, setMailCtaUrl] = useState("");
  const [mailStep, setMailStep] = useState<"compose" | "preview">("compose");
  const [mailPreviewDevice, setMailPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [mailPreviewHtml, setMailPreviewHtml] = useState("");
  const [mailRendering, setMailRendering] = useState(false);
  const [mailSending, setMailSending] = useState(false);

  const [reviewForm, setReviewForm] = useState({
    status: "SHORTLISTED",
    assigned_reviewer: "",
    interview_at: "",
    rejection_reason: "",
    info_request_message: "",
    internal_notes: "",
  });

  const [onboardForm, setOnboardForm] = useState({
    department_id: "",
    department_name: "",
    designation: "",
    permissions: "view_resources,edit_own_profile",
    internal_notes: "",
  });

  const loadRecruitment = useCallback(async () => {
    const [aRes, cRes] = await Promise.all([
      fetch(`/api/crm/recruitment/applications?sort_by=${sortBy}`),
      fetch("/api/crm/recruitment/config"),
    ]);
    if (aRes.ok) setApps(await aRes.json());
    if (cRes.ok) setConfig(await cRes.json());
  }, [sortBy]);

  useEffect(() => {
    loadRecruitment();
  }, [loadRecruitment]);

  const stageCounts = useMemo(() => {
    const counts: Record<string, number> = {
      ALL: apps.length,
      PENDING_REVIEW: 0,
      SHORTLISTED: 0,
      INTERVIEW_SCHEDULED: 0,
      SELECTED: 0,
      REJECTED: 0,
      ON_HOLD: 0,
    };
    for (const a of apps) {
      if (a.status in counts) {
        counts[a.status] += 1;
      } else {
        counts[a.status] = (counts[a.status] || 0) + 1;
      }
    }
    return counts;
  }, [apps]);

  const filtered = useMemo(() => {
    return apps.filter((a) => {
      if (stage !== "ALL" && a.status !== stage) return false;
      if (deptFilter !== "ALL" && a.first_department !== deptFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${a.full_name} ${a.registration_number} ${a.personal_email} ${a.application_code} ${a.first_role}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [apps, stage, deptFilter, search]);

  function openDetail(app: RecruitmentAppItem) {
    setDetailApp(app);
    setReviewForm({
      status: app.status,
      assigned_reviewer: app.assigned_reviewer || "",
      interview_at: app.interview_at || "",
      rejection_reason: app.rejection_reason || "",
      info_request_message: app.info_request_message || "",
      internal_notes: app.internal_notes || "",
    });
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!detailApp) return;
    const res = await fetch(`/api/crm/recruitment/applications/${detailApp.id}/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reviewForm),
    });
    if (res.ok) {
      const updated = await res.json();
      setDetailApp(updated);
      onNotify("success", `Application updated to ${updated.status}.`);
      await loadRecruitment();
    } else {
      onNotify("error", "Failed to save review.");
    }
  }

  function openOnboard(app: RecruitmentAppItem) {
    const matched = departments.find((d) => d.name.toLowerCase() === app.first_department.toLowerCase());
    setOnboardForm({
      department_id: matched?.id || departments[0]?.id || "",
      department_name: matched?.name || app.first_department,
      designation: app.first_role,
      permissions: "view_resources,edit_own_profile",
      internal_notes: "",
    });
    setOnboardApp(app);
  }

  async function submitOnboard(e: React.FormEvent) {
    e.preventDefault();
    if (!onboardApp) return;
    const res = await fetch(`/api/crm/recruitment/applications/${onboardApp.id}/onboard`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        department_id: onboardForm.department_id || null,
        department_name: onboardForm.department_name,
        designation: onboardForm.designation,
        permissions: onboardForm.permissions.split(",").map((s) => s.trim()).filter(Boolean),
        internal_notes: onboardForm.internal_notes || null,
      }),
    });
    if (res.ok) {
      setOnboardApp(null);
      setDetailApp(null);
      onNotify("success", "Applicant onboarded and added to Team Portal!");
      await loadRecruitment();
      await onRefreshAll();
    } else {
      const err = await res.json().catch(() => ({}));
      onNotify("error", formatApiError(err, "Onboarding failed."));
    }
  }

  async function saveConfig() {
    if (!config) return;
    const res = await fetch("/api/crm/recruitment/config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    if (res.ok) {
      onNotify("success", "Recruitment settings saved.");
      setShowConfig(false);
    } else {
      onNotify("error", "Failed to save recruitment settings.");
    }
  }

  const allVisibleSelected =
    filtered.length > 0 && filtered.every((a) => selectedIds.includes(a.id));

  function toggleSelectAllVisible() {
    if (allVisibleSelected) {
      const visibleSet = new Set(filtered.map((a) => a.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...filtered.map((a) => a.id)])));
    }
  }

  function toggleSelectOne(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleBulkReview(targetStatus: string) {
    if (selectedIds.length === 0) return;
    setBulkUpdating(true);
    try {
      const res = await fetch("/api/crm/recruitment/applications/bulk-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          application_ids: selectedIds,
          status: targetStatus,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onNotify("error", formatApiError(data, "Bulk update failed."));
        return;
      }
      onNotify(
        "success",
        `Updated ${data.updated_count ?? selectedIds.length} applicant(s) to ${targetStatus.replaceAll("_", " ")}.`
      );
      setSelectedIds([]);
      await loadRecruitment();
      await onRefreshAll();
    } finally {
      setBulkUpdating(false);
    }
  }

  const mailCategoryApps = useMemo(() => {
    return apps.filter((a) => {
      if (mailCategory === "SELECTED_ROWS") {
        if (!selectedIds.includes(a.id)) return false;
      } else if (mailCategory !== "ALL" && a.status !== mailCategory) {
        return false;
      }
      if (mailDept !== "ALL" && a.first_department !== mailDept) return false;
      return Boolean(a.personal_email && a.personal_email.trim());
    });
  }, [apps, mailCategory, mailDept, selectedIds]);

  const activeMailApps = useMemo(
    () => mailCategoryApps.filter((a) => !excludedMailIds.includes(a.id)),
    [mailCategoryApps, excludedMailIds]
  );

  const activeMailEmails = useMemo(
    () => Array.from(new Set(activeMailApps.map((a) => a.personal_email.trim().toLowerCase()))),
    [activeMailApps]
  );

  function openRecruitmentMail(initialCategory?: string) {
    setMailCategory(initialCategory || (selectedIds.length > 0 ? "SELECTED_ROWS" : stage !== "ALL" ? stage : "SHORTLISTED"));
    setMailDept(deptFilter);
    setExcludedMailIds([]);
    setMailStep("compose");
    setMailModalOpen(true);
  }

  async function handlePreviewRecruitmentMail(e: React.FormEvent) {
    e.preventDefault();
    if (activeMailEmails.length === 0) {
      onNotify("error", "No recipients selected for this category.");
      return;
    }
    setMailRendering(true);
    try {
      const res = await fetch("/api/crm/bulk-email/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audience: "custom",
          custom_emails: activeMailEmails.join(", "),
          subject: mailSubject,
          message: mailMessage,
          header_color: mailHeaderColor,
          badge_type: "none",
          cta_label: mailCtaLabel.trim() || null,
          cta_url: mailCtaUrl.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onNotify("error", formatApiError(data, "Failed to render email preview."));
        return;
      }
      setMailPreviewHtml(data.html || "");
      setMailStep("preview");
    } finally {
      setMailRendering(false);
    }
  }

  async function handleSendRecruitmentMail() {
    if (activeMailEmails.length === 0) return;
    setMailSending(true);
    try {
      const res = await fetch("/api/crm/bulk-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audience: "custom",
          custom_emails: activeMailEmails.join(", "),
          subject: mailSubject,
          message: mailMessage,
          header_color: mailHeaderColor,
          badge_type: "none",
          cta_label: mailCtaLabel.trim() || null,
          cta_url: mailCtaUrl.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onNotify("error", formatApiError(data, "Failed to send recruitment email."));
        return;
      }
      onNotify(
        "success",
        `Queued/sent ${data.sent_count ?? activeMailEmails.length} email(s) to ${mailCategory.replaceAll("_", " ")} candidates.`
      );
      setMailModalOpen(false);
      setMailSubject("");
      setMailMessage("");
      setMailCtaLabel("");
      setMailCtaUrl("");
    } finally {
      setMailSending(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Stage Summary Counts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {[
          { id: "ALL", label: "Total", accent: "border-t-[#202124]" },
          { id: "PENDING_REVIEW", label: "Pending", accent: "border-t-[#FBBC04]" },
          { id: "SHORTLISTED", label: "Shortlisted", accent: "border-t-[#4285F4]" },
          { id: "INTERVIEW_SCHEDULED", label: "Interview", accent: "border-t-[#9334E6]" },
          { id: "SELECTED", label: "Selected", accent: "border-t-[#34A853]" },
          { id: "REJECTED", label: "Rejected", accent: "border-t-[#EA4335]" },
          { id: "ON_HOLD", label: "On Hold", accent: "border-t-[#5F6368]" },
        ].map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => {
              setStage(card.id);
              setSelectedIds([]);
            }}
            className={`rounded-2xl border border-[#E8EAED] border-t-4 ${card.accent} bg-white p-3.5 text-left shadow-2xs transition-all hover:border-[#4285F4]/50 ${
              stage === card.id ? "ring-2 ring-[#4285F4]/30" : ""
            }`}
          >
            <p className="text-xl font-bold text-[#202124]">{stageCounts[card.id] ?? 0}</p>
            <p className="mt-0.5 text-[11px] font-semibold text-[#5F6368]">{card.label}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {STAGES.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                setStage(st.id);
                setSelectedIds([]);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                stage === st.id ? "bg-[#202124] text-white" : "border border-[#DADCE0] bg-white text-[#5F6368]"
              }`}
            >
              {st.label} ({stageCounts[st.id] ?? 0})
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openRecruitmentMail()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#4285F4] px-4 py-2 text-xs font-bold text-white hover:bg-[#1967D2]"
          >
            <Mail className="h-3.5 w-3.5" />
            Mail Candidates
          </button>
          <button
            type="button"
            onClick={() => setShowConfig((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-4 py-2 text-xs font-bold"
          >
            <Settings className="h-3.5 w-3.5" />
            Recruitment Config
          </button>
          <a
            href="/api/crm/recruitment/export"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#34A853] px-4 py-2 text-xs font-bold text-white"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
        </div>
      </div>

      {showConfig && config && (
        <div className="rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs space-y-4">
          <h3 className="text-base font-bold">Recruitment Configuration</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={config.is_open}
                onChange={(e) => setConfig({ ...config, is_open: e.target.checked })}
              />
              Recruitment Open
            </label>
            <div>
              <label className="text-xs font-bold">Max CGPA Scale</label>
              <input
                type="number"
                step="0.5"
                value={config.max_cgpa || 10}
                onChange={(e) => setConfig({ ...config, max_cgpa: Number(e.target.value) })}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold">Application Deadline</label>
              <input
                type="datetime-local"
                value={config.deadline ? config.deadline.slice(0, 16) : ""}
                onChange={(e) => setConfig({ ...config, deadline: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-1.5 text-xs"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {config.departments.map((d, idx) => (
              <label key={d.name} className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs">
                <input
                  type="checkbox"
                  checked={d.is_active}
                  onChange={(e) => {
                    const next = [...config.departments];
                    next[idx] = { ...d, is_active: e.target.checked };
                    setConfig({ ...config, departments: next });
                  }}
                />
                {d.name}
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowConfig(false)} className="rounded-full border px-4 py-1.5 text-xs font-bold">Cancel</button>
            <button type="button" onClick={saveConfig} className="rounded-full bg-[#4285F4] px-5 py-1.5 text-xs font-bold text-white">Save Config</button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6368]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, reg no, ID, role..."
            className="w-full rounded-full border border-[#DADCE0] bg-white py-2 pl-10 pr-4 text-sm"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => {
            setDeptFilter(e.target.value);
            setSelectedIds([]);
          }}
          className="rounded-full border border-[#DADCE0] bg-white px-4 py-2 text-xs font-semibold"
        >
          <option value="ALL">All Departments</option>
          {config?.departments.map((d) => <option key={d.name} value={d.name}>{d.name}</option>)}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as "newest" | "oldest")} className="rounded-full border border-[#DADCE0] bg-white px-4 py-2 text-xs font-semibold">
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#4285F4]/30 bg-[#E8F0FE]/70 px-4 py-3 text-xs">
          <div className="flex items-center gap-2 font-bold text-[#1967D2]">
            <CheckSquare className="h-4 w-4" />
            <span>{selectedIds.length} applicant(s) selected</span>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="ml-2 rounded-full border border-[#4285F4]/30 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#5F6368] hover:text-[#202124]"
            >
              Clear
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={bulkUpdating}
              onClick={() => handleBulkReview("SHORTLISTED")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4285F4] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1967D2] disabled:opacity-60"
            >
              {bulkUpdating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Shortlist Selected
            </button>
            <select
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value)}
              className="rounded-full border border-[#DADCE0] bg-white px-3 py-1.5 text-xs font-semibold"
            >
              <option value="SHORTLISTED">Shortlisted</option>
              <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
              <option value="SELECTED">Selected</option>
              <option value="PENDING_REVIEW">Pending Review</option>
              <option value="ON_HOLD">On Hold</option>
              <option value="REJECTED">Rejected</option>
            </select>
            <button
              type="button"
              disabled={bulkUpdating}
              onClick={() => handleBulkReview(bulkStatus)}
              className="rounded-full border border-[#DADCE0] bg-white px-4 py-1.5 text-xs font-bold text-[#202124] hover:border-[#4285F4] disabled:opacity-60"
            >
              Apply Status
            </button>
            <button
              type="button"
              onClick={() => openRecruitmentMail("SELECTED_ROWS")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#34A853] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#137333]"
            >
              <Mail className="h-3.5 w-3.5" />
              Email Selected
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#E8EAED] bg-white shadow-2xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E8EAED] bg-[#F8F9FA] text-xs uppercase text-[#5F6368]">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  aria-label="Select all visible applicants"
                  checked={allVisibleSelected}
                  onChange={toggleSelectAllVisible}
                  className="h-4 w-4 rounded border-[#DADCE0] accent-[#4285F4]"
                />
              </th>
              <th className="px-4 py-3">Applicant</th>
              <th className="px-4 py-3">Reg No., Course & CGPA</th>
              <th className="px-4 py-3">Preferred Dept & Role</th>
              <th className="px-4 py-3">Submitted</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F3F4]">
            {filtered.map((app) => (
              <tr key={app.id} className={`hover:bg-[#F8F9FA]/60 ${selectedIds.includes(app.id) ? "bg-[#E8F0FE]/30" : ""}`}>
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label={`Select ${app.full_name}`}
                    checked={selectedIds.includes(app.id)}
                    onChange={() => toggleSelectOne(app.id)}
                    className="h-4 w-4 rounded border-[#DADCE0] accent-[#4285F4]"
                  />
                </td>
                <td className="px-4 py-3">
                  <p className="font-bold text-[#202124]">{app.full_name}</p>
                  <p className="text-xs text-[#5F6368]">{app.personal_email}</p>
                  <p className="font-mono text-[11px] text-[#4285F4]">{app.application_code}</p>
                </td>
                <td className="px-4 py-3 text-xs">
                  <p className="font-mono font-bold">{app.registration_number} · CGPA: {app.cgpa}</p>
                  <p className="text-[#5F6368]">{app.course} ({app.year_of_study})</p>
                </td>
                <td className="px-4 py-3 text-xs">
                  <p className="font-bold">{app.first_role}</p>
                  <p className="text-[#5F6368]">{app.first_department}</p>
                </td>
                <td className="px-4 py-3 text-xs text-[#5F6368]">
                  {new Date(app.created_at).toLocaleDateString("en-IN")}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-[#E8F0FE] px-2.5 py-1 text-[11px] font-bold text-[#1967D2]">
                    {app.status}
                  </span>
                  {app.onboarded && (
                    <span className="ml-1 rounded-full bg-[#E6F4EA] px-2 py-0.5 text-[10px] font-bold text-[#137333]">
                      Onboarded
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button type="button" onClick={() => openDetail(app)} className="rounded-lg p-1.5 text-[#4285F4] hover:bg-[#E8F0FE]" title="Review">
                      <Eye className="h-4 w-4" />
                    </button>
                    {app.status === "SELECTED" && !app.onboarded && (
                      <button type="button" onClick={() => openOnboard(app)} className="inline-flex items-center gap-1 rounded-full bg-[#34A853] px-3 py-1 text-[11px] font-bold text-white">
                        <UserCheck className="h-3 w-3" />
                        Approve & Add to Team
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {detailApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#E8EAED] pb-4">
              <div>
                <h2 className="text-lg font-bold">{detailApp.full_name} ({detailApp.application_code})</h2>
                <p className="text-xs text-[#5F6368]">{detailApp.first_role} — {detailApp.first_department}</p>
              </div>
              <button type="button" onClick={() => setDetailApp(null)}><X className="h-5 w-5" /></button>
            </div>

            <div className="grid gap-3 rounded-2xl bg-[#F8F9FA] p-4 text-xs sm:grid-cols-2 break-all">
              <p><strong>Reg No:</strong> {detailApp.registration_number}</p>
              <p><strong>Personal Email:</strong> {detailApp.personal_email}</p>
              <p><strong>Mobile:</strong> {detailApp.mobile_number}</p>
              <p><strong>Academic:</strong> {detailApp.course} · {detailApp.year_of_study} (Sem {detailApp.semester}) · <strong>CGPA: {detailApp.cgpa}</strong></p>
              <p>
                {safeHttpUrl(detailApp.linkedin_url) ? (
                  <a href={safeHttpUrl(detailApp.linkedin_url)!} target="_blank" rel="noopener noreferrer" className="text-[#4285F4] underline">LinkedIn</a>
                ) : (
                  <span className="text-[#5F6368]">LinkedIn: N/A</span>
                )}
              </p>
              <p>
                {safeHttpUrl(detailApp.github_url) ? (
                  <a href={safeHttpUrl(detailApp.github_url)!} target="_blank" rel="noopener noreferrer" className="text-[#4285F4] underline">GitHub</a>
                ) : (
                  <span className="text-[#5F6368]">GitHub: N/A</span>
                )}
              </p>
              <p>
                {safeHttpUrl(detailApp.portfolio_url) ? (
                  <a href={safeHttpUrl(detailApp.portfolio_url)!} target="_blank" rel="noopener noreferrer" className="text-[#4285F4] underline">Portfolio</a>
                ) : (
                  <span className="text-[#5F6368]">Portfolio: N/A</span>
                )}
              </p>
              {safeHttpUrl(detailApp.resume_url) && (
                <a
                  href={safeHttpUrl(detailApp.resume_url)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-bold text-[#34A853] hover:underline"
                >
                  Open Resume Link <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            <div className="space-y-2 text-xs">
              <p><strong>Why GDG LPU & Dept:</strong> {detailApp.why_join_and_department}</p>
              <p><strong>Suitability:</strong> {detailApp.suitability}</p>
              <p><strong>Proud Project:</strong> {detailApp.proud_project}</p>
              <p><strong>Contribute & Learn:</strong> {detailApp.contribute_and_learn}</p>
              <p><strong>Weekly Time & Deadlines:</strong> {detailApp.weekly_time_and_deadlines}</p>
              {Object.entries(detailApp.role_specific_answers).map(([k, v]) => (
                v ? <p key={k}><strong>{k}:</strong> {v}</p> : null
              ))}
            </div>

            <form onSubmit={submitReview} className="space-y-3 border-t border-[#E8EAED] pt-4">
              <h3 className="text-sm font-bold">Review & Update Status</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <select value={reviewForm.status} onChange={(e) => setReviewForm({ ...reviewForm, status: e.target.value })} className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm">
                  <option value="PENDING_REVIEW">Pending Review</option>
                  <option value="SHORTLISTED">Shortlisted</option>
                  <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
                  <option value="SELECTED">Selected</option>
                  <option value="ON_HOLD">On Hold</option>
                  <option value="INFO_REQUESTED">Info Requested</option>
                  <option value="REJECTED">Rejected</option>
                </select>
                <input placeholder="Assign Reviewer" value={reviewForm.assigned_reviewer} onChange={(e) => setReviewForm({ ...reviewForm, assigned_reviewer: e.target.value })} className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                <input type="datetime-local" value={reviewForm.interview_at} onChange={(e) => setReviewForm({ ...reviewForm, interview_at: e.target.value })} className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                <input placeholder="Rejection Reason (sent if rejected)" value={reviewForm.rejection_reason} onChange={(e) => setReviewForm({ ...reviewForm, rejection_reason: e.target.value })} className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
                <input placeholder="Info Request Message (if requesting info)" value={reviewForm.info_request_message} onChange={(e) => setReviewForm({ ...reviewForm, info_request_message: e.target.value })} className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm sm:col-span-2" />
              </div>
              <textarea rows={2} placeholder="Private Internal Review Notes" value={reviewForm.internal_notes} onChange={(e) => setReviewForm({ ...reviewForm, internal_notes: e.target.value })} className="w-full rounded-xl border border-[#DADCE0] p-3 text-sm" />
              <div className="flex justify-between">
                {detailApp.status === "SELECTED" && !detailApp.onboarded && (
                  <button type="button" onClick={() => openOnboard(detailApp)} className="rounded-full bg-[#34A853] px-5 py-2 text-xs font-bold text-white">
                    Approve & Add to Team
                  </button>
                )}
                <button type="submit" className="ml-auto rounded-full bg-[#4285F4] px-6 py-2 text-xs font-bold text-white">Save Review</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {onboardApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold">Approve & Add {onboardApp.full_name} to Team</h2>
            <form onSubmit={submitOnboard} className="mt-4 space-y-3">
              <select
                value={onboardForm.department_id}
                onChange={(e) => {
                  const dept = departments.find((d) => d.id === e.target.value);
                  setOnboardForm({ ...onboardForm, department_id: e.target.value, department_name: dept?.name || onboardForm.department_name });
                }}
                className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              >
                <option value="">Select Department</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <input required placeholder="Designation" value={onboardForm.designation} onChange={(e) => setOnboardForm({ ...onboardForm, designation: e.target.value })} className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              <input placeholder="Permissions (comma-separated)" value={onboardForm.permissions} onChange={(e) => setOnboardForm({ ...onboardForm, permissions: e.target.value })} className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setOnboardApp(null)} className="rounded-full border px-4 py-2 text-xs font-bold">Cancel</button>
                <button type="submit" className="rounded-full bg-[#34A853] px-5 py-2 text-xs font-bold text-white">Complete Onboarding</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {mailModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#E8EAED] pb-4">
              <div>
                <h2 className="text-lg font-bold text-[#202124]">
                  Mail Recruitment Candidates
                </h2>
                <p className="text-xs text-[#5F6368]">
                  View shortlisted or any recruitment category candidates and send a branded email directly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMailModalOpen(false)}
                className="rounded-full p-2 hover:bg-[#F1F3F4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {mailStep === "preview" ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#202124]">Preview — {mailSubject}</p>
                    <p className="text-xs text-[#5F6368]">
                      Sending to <strong>{activeMailEmails.length}</strong> recipient(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setMailPreviewDevice("desktop")}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold ${
                        mailPreviewDevice === "desktop"
                          ? "bg-[#202124] text-white"
                          : "border border-[#DADCE0] bg-white text-[#5F6368]"
                      }`}
                    >
                      <Monitor className="h-3.5 w-3.5" /> Desktop
                    </button>
                    <button
                      type="button"
                      onClick={() => setMailPreviewDevice("mobile")}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold ${
                        mailPreviewDevice === "mobile"
                          ? "bg-[#202124] text-white"
                          : "border border-[#DADCE0] bg-white text-[#5F6368]"
                      }`}
                    >
                      <Smartphone className="h-3.5 w-3.5" /> Mobile
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-4 flex justify-center">
                  <div
                    className={`w-full overflow-hidden rounded-xl border border-[#DADCE0] bg-white transition-all ${
                      mailPreviewDevice === "mobile" ? "max-w-[390px]" : "max-w-[660px]"
                    }`}
                  >
                    <iframe
                      title="Recruitment Email Preview"
                      srcDoc={mailPreviewHtml}
                      sandbox=""
                      referrerPolicy="no-referrer"
                      className="h-[440px] w-full border-0"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setMailStep("compose")}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] px-5 py-2 text-xs font-bold"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back to Edit
                  </button>
                  <button
                    type="button"
                    disabled={mailSending}
                    onClick={handleSendRecruitmentMail}
                    className="inline-flex items-center gap-2 rounded-full bg-[#34A853] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#137333] disabled:opacity-60"
                  >
                    {mailSending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                    {mailSending ? "Sending..." : `Confirm & Send (${activeMailEmails.length})`}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handlePreviewRecruitmentMail} className="space-y-4">
                {/* Category Filter Pills */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-bold text-[#202124]">
                      Select Candidate Category
                    </label>
                    <select
                      value={mailDept}
                      onChange={(e) => {
                        setMailDept(e.target.value);
                        setExcludedMailIds([]);
                      }}
                      className="rounded-full border border-[#DADCE0] bg-white px-3 py-1 text-xs font-semibold"
                    >
                      <option value="ALL">All Departments</option>
                      {config?.departments.map((d) => (
                        <option key={d.name} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setMailCategory("SELECTED_ROWS");
                          setExcludedMailIds([]);
                        }}
                        className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                          mailCategory === "SELECTED_ROWS"
                            ? "bg-[#34A853] text-white"
                            : "border border-[#34A853]/40 bg-[#E6F4EA] text-[#137333]"
                        }`}
                      >
                        Selected Rows ({selectedIds.length})
                      </button>
                    )}
                    {[
                      { id: "SHORTLISTED", label: "Shortlisted" },
                      { id: "PENDING_REVIEW", label: "Pending Review" },
                      { id: "INTERVIEW_SCHEDULED", label: "Interview" },
                      { id: "SELECTED", label: "Selected" },
                      { id: "REJECTED", label: "Rejected" },
                      { id: "ON_HOLD", label: "On Hold" },
                      { id: "ALL", label: "All Applicants" },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setMailCategory(cat.id);
                          setExcludedMailIds([]);
                        }}
                        className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                          mailCategory === cat.id
                            ? "bg-[#202124] text-white"
                            : "border border-[#DADCE0] bg-white text-[#5F6368]"
                        }`}
                      >
                        {cat.label} ({stageCounts[cat.id] ?? 0})
                      </button>
                    ))}
                  </div>
                </div>

                {/* Visible Candidate List */}
                <div className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-3">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-bold text-[#202124]">
                      Recipients ({activeMailApps.length} / {mailCategoryApps.length} selected)
                    </span>
                    {excludedMailIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setExcludedMailIds([])}
                        className="font-semibold text-[#4285F4] hover:underline"
                      >
                        Include All
                      </button>
                    )}
                  </div>
                  {mailCategoryApps.length === 0 ? (
                    <p className="py-3 text-center text-xs text-[#5F6368]">
                      No candidates found in this category/department.
                    </p>
                  ) : (
                    <div className="max-h-44 overflow-y-auto divide-y divide-[#E8EAED] rounded-xl border border-[#E8EAED] bg-white">
                      {mailCategoryApps.map((cand) => {
                        const checked = !excludedMailIds.includes(cand.id);
                        return (
                          <label
                            key={cand.id}
                            className="flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-xs hover:bg-[#F8F9FA]"
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setExcludedMailIds((prev) =>
                                    checked
                                      ? [...prev, cand.id]
                                      : prev.filter((x) => x !== cand.id)
                                  )
                                }
                                className="h-3.5 w-3.5 accent-[#4285F4]"
                              />
                              <span className="truncate font-semibold text-[#202124]">
                                {cand.full_name}
                              </span>
                              <span className="truncate text-[#5F6368]">
                                {cand.personal_email}
                              </span>
                            </span>
                            <span className="shrink-0 text-[11px] font-medium text-[#5F6368]">
                              {cand.first_department} · {cand.status.replaceAll("_", " ")}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Email Content */}
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-[#202124]">Subject *</label>
                    <input
                      required
                      minLength={2}
                      value={mailSubject}
                      onChange={(e) => setMailSubject(e.target.value)}
                      placeholder="e.g. Congratulations! You are Shortlisted for GDG LPU Interviews"
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#202124]">Header Banner</label>
                    <select
                      value={mailHeaderColor}
                      onChange={(e) => setMailHeaderColor(e.target.value as "blue" | "green" | "yellow" | "red")}
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                    >
                      <option value="blue">Blue</option>
                      <option value="green">Green</option>
                      <option value="yellow">Yellow</option>
                      <option value="red">Red</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#202124]">Message Content *</label>
                  <textarea
                    required
                    minLength={4}
                    rows={5}
                    value={mailMessage}
                    onChange={(e) => setMailMessage(e.target.value)}
                    placeholder="Write your message for the selected candidates..."
                    className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold text-[#202124]">CTA Button Label (Optional)</label>
                    <input
                      value={mailCtaLabel}
                      onChange={(e) => setMailCtaLabel(e.target.value)}
                      placeholder="e.g. Book Interview Slot"
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#202124]">CTA Button URL (Optional)</label>
                    <input
                      type="url"
                      value={mailCtaUrl}
                      onChange={(e) => setMailCtaUrl(e.target.value)}
                      placeholder="https://www.gdglpu.in"
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-[#E8EAED] pt-3">
                  <button
                    type="button"
                    onClick={() => setMailModalOpen(false)}
                    className="rounded-full border border-[#DADCE0] px-5 py-2 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={mailRendering || activeMailEmails.length === 0}
                    className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-6 py-2 text-xs font-bold text-white hover:bg-[#1967D2] disabled:opacity-60"
                  >
                    {mailRendering ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Eye className="h-3.5 w-3.5" />}
                    Preview &amp; Send ({activeMailEmails.length})
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
