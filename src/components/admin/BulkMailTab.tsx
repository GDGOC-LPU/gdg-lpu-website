"use client";

import { useState } from "react";
import { ExternalLink, Loader2, Mail, Send, Users } from "lucide-react";
import { formatApiError } from "@/lib/formatApiError";
import type { TeamDepartment } from "@/lib/types";

interface BulkMailTabProps {
  departments: TeamDepartment[];
  onNotify: (type: "success" | "error", text: string) => void;
}

export function BulkMailTab({ departments, onNotify }: BulkMailTabProps) {
  const [audience, setAudience] = useState<
    "all_users" | "organizers" | "team_members" | "recruitment_applicants" | "custom"
  >("all_users");
  const [department, setDepartment] = useState("ALL");
  const [recruitmentStatus, setRecruitmentStatus] = useState("ALL");
  const [customEmails, setCustomEmails] = useState("");
  const [headerColor, setHeaderColor] = useState<"blue" | "green" | "yellow" | "red">("blue");
  const [badgeType, setBadgeType] = useState<"none" | "organizer" | "speaker" | "member">("none");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [ctaLabel, setCtaLabel] = useState("");
  const [ctaUrl, setCtaUrl] = useState("");

  const [previewCount, setPreviewCount] = useState<number | null>(null);
  const [previewEmails, setPreviewEmails] = useState<string[]>([]);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [sending, setSending] = useState(false);
  const [lastResult, setLastResult] = useState<{
    total_recipients: number;
    sent_count: number;
    failed_count: number;
    errors: string[];
  } | null>(null);

  async function handlePreview() {
    setLoadingPreview(true);
    try {
      const params = new URLSearchParams({ audience });
      if (department !== "ALL") params.set("department", department);
      if (recruitmentStatus !== "ALL") params.set("recruitment_status", recruitmentStatus);
      if (audience === "custom" && customEmails.trim()) {
        params.set("custom_emails", customEmails.trim());
      }
      const res = await fetch(`/api/crm/bulk-email/recipients?${params.toString()}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onNotify("error", formatApiError(data, "Failed to preview recipients."));
        return;
      }
      setPreviewCount(data.total ?? 0);
      setPreviewEmails(data.emails || []);
    } finally {
      setLoadingPreview(false);
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!confirm("Send this Mailtrap email campaign to the selected recipients?")) return;
    setSending(true);
    setLastResult(null);
    try {
      const res = await fetch("/api/crm/bulk-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audience,
          department: department === "ALL" ? null : department,
          recruitment_status: recruitmentStatus === "ALL" ? null : recruitmentStatus,
          custom_emails: audience === "custom" ? customEmails : null,
          subject,
          message,
          header_color: headerColor,
          badge_type: badgeType,
          cta_label: ctaLabel.trim() || null,
          cta_url: ctaUrl.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onNotify("error", formatApiError(data, "Failed to send bulk email."));
        return;
      }
      setLastResult(data);
      onNotify(
        "success",
        `Sent ${data.sent_count}/${data.total_recipients} emails via Mailtrap.`
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#202124]">Bulk Mailing (Mailtrap)</h2>
          <p className="text-xs text-[#5F6368]">
            Send GDG-branded announcements from <code>noreply@gdglpu.in</code> (Google Developer Group On Campus LPU).
          </p>
        </div>
        <a
          href="https://mailtrap.io/sending/email_logs"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DADCE0] bg-white px-3.5 py-2 text-xs font-bold text-[#202124] hover:border-[#4285F4] hover:text-[#4285F4]"
        >
          Check Mailtrap Email Logs
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <form
        onSubmit={handleSend}
        className="space-y-5 rounded-2xl border border-[#E8EAED] bg-white p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="text-xs font-bold text-[#202124]">Target Audience</label>
            <select
              value={audience}
              onChange={(e) => {
                setAudience(e.target.value as typeof audience);
                setPreviewCount(null);
              }}
              className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm"
            >
              <option value="all_users">All Active Users</option>
              <option value="organizers">Organizers & Admins</option>
              <option value="team_members">Team Members</option>
              <option value="recruitment_applicants">Recruitment Applicants</option>
              <option value="custom">Custom Email List</option>
            </select>
          </div>

          {(audience === "team_members" || audience === "recruitment_applicants") && (
            <div>
              <label className="text-xs font-bold text-[#202124]">Department Filter</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm"
              >
                <option value="ALL">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {audience === "recruitment_applicants" && (
            <div>
              <label className="text-xs font-bold text-[#202124]">Application Status</label>
              <select
                value={recruitmentStatus}
                onChange={(e) => setRecruitmentStatus(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING_REVIEW">Pending Review</option>
                <option value="SHORTLISTED">Shortlisted</option>
                <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
                <option value="SELECTED">Selected</option>
                <option value="ON_HOLD">On Hold</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-[#202124]">GDG Email Header Banner</label>
            <select
              value={headerColor}
              onChange={(e) => setHeaderColor(e.target.value as typeof headerColor)}
              className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm"
            >
              <option value="blue">Blue Header</option>
              <option value="green">Green Header</option>
              <option value="yellow">Yellow Header</option>
              <option value="red">Red Header</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-[#202124]">Include Role Badge</label>
            <select
              value={badgeType}
              onChange={(e) => setBadgeType(e.target.value as typeof badgeType)}
              className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm"
            >
              <option value="none">No Badge</option>
              <option value="organizer">Organizer Badge</option>
              <option value="speaker">Speaker Badge</option>
              <option value="member">Team Member Badge</option>
            </select>
          </div>
        </div>

        {audience === "custom" && (
          <div>
            <label className="text-xs font-bold text-[#202124]">
              Recipient Emails (comma or newline separated)
            </label>
            <textarea
              rows={3}
              value={customEmails}
              onChange={(e) => setCustomEmails(e.target.value)}
              placeholder="alice@example.com, bob@example.com"
              className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handlePreview}
            disabled={loadingPreview}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DADCE0] bg-[#F8F9FA] px-4 py-2 text-xs font-bold text-[#202124] hover:border-[#4285F4]"
          >
            {loadingPreview ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Users className="h-3.5 w-3.5 text-[#4285F4]" />
            )}
            Preview Recipients
          </button>
          {previewCount !== null && (
            <span className="text-xs font-semibold text-[#137333]">
              {previewCount} recipient(s) matched
              {previewEmails.length > 0 ? `: ${previewEmails.slice(0, 5).join(", ")}${previewCount > 5 ? "..." : ""}` : ""}
            </span>
          )}
        </div>

        <div>
          <label className="text-xs font-bold text-[#202124]">Email Subject *</label>
          <input
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Important Update from Google Developer Group On Campus LPU"
            className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-[#202124]">Message Body *</label>
          <textarea
            required
            rows={7}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your announcement here. Each line becomes a clean paragraph in the branded GDG email template..."
            className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-bold text-[#202124]">CTA Button Label (Optional)</label>
            <input
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              placeholder="e.g. Open Team Portal"
              className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#202124]">CTA Button URL (Optional)</label>
            <input
              type="url"
              value={ctaUrl}
              onChange={(e) => setCtaUrl(e.target.value)}
              placeholder="https://www.gdglpu.in/team"
              className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#F1F3F4] pt-4">
          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#1967D2] disabled:opacity-60"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {sending ? "Sending via Mailtrap..." : "Send Bulk Email"}
          </button>
        </div>
      </form>

      {lastResult && (
        <div className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-5 text-sm">
          <div className="flex items-center gap-2 font-bold text-[#202124]">
            <Mail className="h-4 w-4 text-[#34A853]" />
            Campaign Summary
          </div>
          <p className="mt-2 text-xs text-[#5F6368]">
            Sent: <strong className="text-[#137333]">{lastResult.sent_count}</strong> /{" "}
            {lastResult.total_recipients} &middot; Failed:{" "}
            <strong className="text-[#C5221F]">{lastResult.failed_count}</strong>
          </p>
          {lastResult.errors?.length > 0 && (
            <ul className="mt-2 list-disc pl-5 text-xs text-[#C5221F]">
              {lastResult.errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
