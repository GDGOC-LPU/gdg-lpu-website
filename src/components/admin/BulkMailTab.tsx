"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, Eye, Loader2, Mail, Monitor, RefreshCw, RotateCcw, Send, Smartphone, Users } from "lucide-react";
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

  // Live Email Preview Step state
  const [step, setStep] = useState<"compose" | "preview">("compose");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [previewHtml, setPreviewHtml] = useState<string>("");
  const [renderingHtml, setRenderingHtml] = useState(false);

  const [sending, setSending] = useState(false);
  const [lastResult, setLastResult] = useState<{
    total_recipients: number;
    sent_count: number;
    failed_count: number;
    errors: string[];
  } | null>(null);

  const [queueSummary, setQueueSummary] = useState<{
    provider: string;
    counts: Record<string, number>;
    total_suppressions: number;
  } | null>(null);
  const [loadingQueue, setLoadingQueue] = useState(false);

  const loadQueueStatus = useCallback(async () => {
    setLoadingQueue(true);
    try {
      const res = await fetch("/api/crm/email/queue/status", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setQueueSummary(data);
      }
    } finally {
      setLoadingQueue(false);
    }
  }, []);

  useEffect(() => {
    void loadQueueStatus();
  }, [loadQueueStatus]);

  async function handleRetryFailed() {
    const res = await fetch("/api/crm/email/queue/retry", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      onNotify("success", `Re-queued ${data.requeued ?? 0} failed message(s).`);
      void loadQueueStatus();
    } else {
      onNotify("error", formatApiError(data, "Failed to retry queued emails."));
    }
  }

  async function handlePreviewRecipients() {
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

  async function handleOpenEmailPreview(e: React.FormEvent) {
    e.preventDefault();
    setRenderingHtml(true);
    try {
      const res = await fetch("/api/crm/bulk-email/preview", {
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
        onNotify("error", formatApiError(data, "Failed to render email preview."));
        return;
      }
      setPreviewHtml(data.html || "");
      setPreviewCount(data.recipient_count ?? 0);
      setPreviewEmails(data.sample_recipients || []);
      setStep("preview");
    } finally {
      setRenderingHtml(false);
    }
  }

  async function handleConfirmedSend() {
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
      setStep("compose");
      onNotify(
        "success",
        `Sent ${data.sent_count}/${data.total_recipients} emails successfully.`
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#202124]">Bulk Mailing</h2>
          <p className="text-xs text-[#5F6368]">
            Compose, preview, and send branded announcements from{" "}
            <span className="font-semibold">Google Developer Groups On Campus LPU</span>.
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

      {step === "preview" ? (
        <div className="space-y-5 rounded-2xl border border-[#E8EAED] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EAED] pb-4">
            <div>
              <h3 className="text-base font-bold text-[#202124]">
                Email Preview — {subject}
              </h3>
              <p className="text-xs text-[#5F6368]">
                Target: <strong>{previewCount ?? 0}</strong> recipient(s)
                {previewEmails.length > 0 ? ` (${previewEmails.slice(0, 4).join(", ")}${(previewCount ?? 0) > 4 ? "..." : ""})` : ""}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPreviewDevice("desktop")}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold ${
                  previewDevice === "desktop"
                    ? "bg-[#202124] text-white"
                    : "border border-[#DADCE0] bg-white text-[#5F6368]"
                }`}
              >
                <Monitor className="h-3.5 w-3.5" /> Desktop
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice("mobile")}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold ${
                  previewDevice === "mobile"
                    ? "bg-[#202124] text-white"
                    : "border border-[#DADCE0] bg-white text-[#5F6368]"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" /> Mobile
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-4">
            <iframe
              title="GDG LPU Email Preview"
              srcDoc={previewHtml}
              sandbox=""
              referrerPolicy="no-referrer"
              className={`mx-auto block rounded-xl border border-[#E8EAED] bg-white shadow-xs transition-all ${
                previewDevice === "mobile" ? "h-[640px] w-[375px] max-w-full" : "h-[680px] w-full"
              }`}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F3F4] pt-4">
            <button
              type="button"
              onClick={() => setStep("compose")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] px-5 py-2.5 text-xs font-bold text-[#202124] hover:bg-[#F8F9FA]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Edit
            </button>

            <button
              type="button"
              disabled={sending || (previewCount ?? 0) === 0}
              onClick={handleConfirmedSend}
              className="inline-flex items-center gap-2 rounded-full bg-[#34A853] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#137333] disabled:opacity-60"
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {sending ? "Sending Email..." : `Confirm & Send (${previewCount ?? 0})`}
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleOpenEmailPreview}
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
              onClick={handlePreviewRecipients}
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
                {previewEmails.length > 0
                  ? `: ${previewEmails.slice(0, 5).join(", ")}${previewCount > 5 ? "..." : ""}`
                  : ""}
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
              className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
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
              disabled={renderingHtml}
              className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#1967D2] disabled:opacity-60"
            >
              {renderingHtml ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
              {renderingHtml ? "Rendering Preview..." : "Preview Email Before Sending"}
            </button>
          </div>
        </form>
      )}

      {lastResult && (
        <div className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-5 text-sm">
          <div className="flex items-center gap-2 font-bold text-[#202124]">
            <Mail className="h-4 w-4 text-[#34A853]" />
            Campaign Summary
          </div>
          <p className="mt-2 text-xs text-[#5F6368]">
            Queued / Sent: <strong className="text-[#137333]">{lastResult.sent_count}</strong> /{" "}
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

      {queueSummary && (
        <div className="rounded-2xl border border-[#E8EAED] bg-white p-5 text-sm shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-bold text-[#202124]">
                Delivery Queue &amp; Suppression Status
              </h4>
              <p className="text-xs text-[#5F6368]">
                Active provider: <strong className="uppercase">{queueSummary.provider}</strong> &middot; Suppressed addresses: <strong>{queueSummary.total_suppressions}</strong>
              </p>
            </div>
            <div className="flex items-center gap-2">
              {(queueSummary.counts.failed || 0) > 0 && (
                <button
                  type="button"
                  onClick={handleRetryFailed}
                  className="inline-flex items-center gap-1 rounded-full border border-[#F9AB00] bg-[#FEF7E0] px-3 py-1.5 text-xs font-bold text-[#B06000]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry Failed ({queueSummary.counts.failed})
                </button>
              )}
              <button
                type="button"
                onClick={loadQueueStatus}
                disabled={loadingQueue}
                className="inline-flex items-center gap-1 rounded-full border border-[#DADCE0] px-3 py-1.5 text-xs font-bold text-[#5F6368] hover:text-[#202124]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingQueue ? "animate-spin" : ""}`} />
                Refresh
              </button>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-6 text-xs">
            {[
              { label: "Queued", val: queueSummary.counts.queued || 0 },
              { label: "Sent", val: queueSummary.counts.sent || 0 },
              { label: "Delivered", val: queueSummary.counts.delivered || 0 },
              { label: "Failed", val: queueSummary.counts.failed || 0 },
              { label: "Bounced", val: queueSummary.counts.bounced || 0 },
              { label: "Complained", val: queueSummary.counts.complained || 0 },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-[#E8EAED] bg-[#F8F9FA] p-2.5 text-center">
                <p className="text-[10px] font-bold uppercase text-[#5F6368]">{item.label}</p>
                <p className="mt-0.5 text-base font-bold text-[#202124]">{item.val}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
