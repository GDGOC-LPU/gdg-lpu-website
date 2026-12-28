"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  CheckCircle2,
  Copy,
  Eye,
  Mail,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { CertificatePreview } from "@/components/certificates/CertificatePreview";
import type { EventItem } from "@/lib/types";

interface CertificateRecord {
  id: string;
  certificate_id: string;
  event_id: string;
  event_title: string;
  event_date: string;
  start_time: string;
  end_time: string;
  hours: string;
  certificate_title: string;
  template_theme: "light" | "dark";
  recipient_name: string;
  recipient_email: string;
  issuer_name_role: string;
  include_signature: boolean;
  issued_at?: string | null;
  email_status: string;
  email_sent_at?: string | null;
  email_error?: string | null;
  revoked: boolean;
}

interface RecipientRow {
  name: string;
  email: string;
}

function formatEventTiming(ev: EventItem) {
  const tz = ev.timezone || "Asia/Kolkata";
  if (!ev.start_datetime) {
    return { date: "TBA", start: "10:00 AM", end: "12:00 PM", hours: "2 hours" };
  }
  const start = new Date(ev.start_datetime);
  if (Number.isNaN(start.getTime())) {
    return { date: "TBA", start: "10:00 AM", end: "12:00 PM", hours: "2 hours" };
  }
  const dateStr = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: tz,
  }).format(start);
  const startStr = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: tz,
  }).format(start);

  if (ev.end_datetime) {
    const end = new Date(ev.end_datetime);
    if (!Number.isNaN(end.getTime()) && end > start) {
      const endStr = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: tz,
      }).format(end);
      const diffHrs = (end.getTime() - start.getTime()) / 3600000;
      const hoursStr = Number.isInteger(diffHrs)
        ? `${diffHrs} ${diffHrs === 1 ? "hour" : "hours"}`
        : `${diffHrs.toFixed(1)} hours`;
      return { date: dateStr, start: startStr, end: endStr, hours: hoursStr };
    }
  }
  return { date: dateStr, start: startStr, end: "TBA", hours: "2 hours" };
}

function parseSheetText(raw: string): RecipientRow[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const parsed: RecipientRow[] = [];
  for (const line of lines) {
    const parts = line.includes("\t")
      ? line.split("\t")
      : line.split(",").map((s) => s.trim().replace(/^"|"$/g, ""));
    if (parts.length < 2) continue;
    const maybeEmail = parts.find((p) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p));
    if (!maybeEmail) continue;
    const emailIdx = parts.indexOf(maybeEmail);
    const name = parts.filter((_, idx) => idx !== emailIdx).join(" ").trim();
    if (name.toLowerCase() === "name" && maybeEmail.toLowerCase() === "email") continue;
    if (name.length >= 2) {
      parsed.push({ name, email: maybeEmail.toLowerCase() });
    }
  }
  return parsed;
}

export function CertificatesTab({
  events,
  onNotify,
}: {
  events: EventItem[];
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [selectedEventId, setSelectedEventId] = useState<string>(events[0]?.id || "");
  const [eventTitle, setEventTitle] = useState<string>(events[0]?.title || "");
  const [eventDate, setEventDate] = useState<string>("");
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");
  const [hours, setHours] = useState<string>("");
  const [certificateTitle, setCertificateTitle] = useState<string>("Certificate of Participation");
  const [templateTheme, setTemplateTheme] = useState<"light" | "dark">("light");
  const [issuerNameRole, setIssuerNameRole] = useState<string>(
    "Paramjit Singh · GDG On Campus Organizer"
  );
  const [includeSignature, setIncludeSignature] = useState<boolean>(true);
  const [sendEmail, setSendEmail] = useState<boolean>(true);

  const [bulkText, setBulkText] = useState<string>("");
  const [manualName, setManualName] = useState<string>("");
  const [manualEmail, setManualEmail] = useState<string>("");
  const [recipients, setRecipients] = useState<RecipientRow[]>([]);
  const [issuing, setIssuing] = useState<boolean>(false);

  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [loadingList, setLoadingList] = useState<boolean>(true);
  const [filterEventId, setFilterEventId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [previewCert, setPreviewCert] = useState<CertificateRecord | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const applyEventFields = useCallback(
    (evId: string) => {
      const ev = events.find((e) => e.id === evId);
      if (!ev) return;
      const timing = formatEventTiming(ev);
      setEventTitle(ev.title);
      setEventDate(timing.date);
      setStartTime(timing.start);
      setEndTime(timing.end);
      setHours(timing.hours);
    },
    [events]
  );

  useEffect(() => {
    if (!selectedEventId && events.length > 0) {
      setSelectedEventId(events[0].id);
      setFilterEventId(events[0].id);
      applyEventFields(events[0].id);
    } else if (selectedEventId && !eventDate) {
      applyEventFields(selectedEventId);
    }
  }, [events, selectedEventId, eventDate, applyEventFields]);

  const loadCertificates = useCallback(async () => {
    setLoadingList(true);
    try {
      const params = new URLSearchParams();
      if (filterEventId) params.set("event_id", filterEventId);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());
      const res = await fetch(`/api/crm/certificates?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setCertificates(Array.isArray(data) ? data : []);
      }
    } finally {
      setLoadingList(false);
    }
  }, [filterEventId, searchQuery]);

  useEffect(() => {
    loadCertificates();
  }, [loadCertificates]);

  function handleCsvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const parsed = parseSheetText(text);
      if (parsed.length === 0) {
        onNotify("No valid 'Name, Email' rows found in the uploaded CSV.", true);
        return;
      }
      setRecipients((prev) => {
        const existingEmails = new Set(prev.map((r) => r.email));
        const unique = parsed.filter((p) => !existingEmails.has(p.email));
        return [...prev, ...unique];
      });
      onNotify(`Added ${parsed.length} recipient(s) from CSV.`);
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleParseBulkText() {
    const parsed = parseSheetText(bulkText);
    if (parsed.length === 0) {
      onNotify("Paste rows in 'Name, Email' or tab-separated sheet format.", true);
      return;
    }
    setRecipients((prev) => {
      const existingEmails = new Set(prev.map((r) => r.email));
      const unique = parsed.filter((p) => !existingEmails.has(p.email));
      return [...prev, ...unique];
    });
    setBulkText("");
    onNotify(`Added ${parsed.length} recipient(s) to list.`);
  }

  function handleAddManual() {
    const name = manualName.trim();
    const email = manualEmail.trim().toLowerCase();
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      onNotify("Enter a valid recipient name and email address.", true);
      return;
    }
    if (recipients.some((r) => r.email === email)) {
      onNotify("That email is already in the list.", true);
      return;
    }
    setRecipients((prev) => [...prev, { name, email }]);
    setManualName("");
    setManualEmail("");
  }

  async function handleIssueCertificates(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedEventId) {
      onNotify("Please select an event.", true);
      return;
    }
    if (recipients.length === 0) {
      onNotify("Add at least one recipient before issuing certificates.", true);
      return;
    }
    setIssuing(true);
    try {
      const res = await fetch("/api/crm/certificates/issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_id: selectedEventId,
          event_title: eventTitle.trim() || undefined,
          event_date: eventDate.trim() || undefined,
          start_time: startTime.trim() || undefined,
          end_time: endTime.trim() || undefined,
          hours: hours.trim() || undefined,
          certificate_title: certificateTitle.trim(),
          template_theme: templateTheme,
          issuer_name_role: issuerNameRole.trim(),
          include_signature: includeSignature,
          send_email: sendEmail,
          recipients,
        }),
      });
      const resData = await res.json().catch(() => ({}));
      if (!res.ok) {
        onNotify(resData?.detail || "Failed to issue certificates.", true);
        return;
      }
      onNotify(
        `Issued ${resData.issued_count} certificate(s)${
          resData.skipped_count ? ` (${resData.skipped_count} duplicate(s) skipped)` : ""
        }.`
      );
      setRecipients([]);
      await loadCertificates();
    } finally {
      setIssuing(false);
    }
  }

  async function handleResend(certId: string) {
    setBusyId(certId);
    try {
      const res = await fetch(`/api/crm/certificates/${certId}/resend`, { method: "POST" });
      if (res.ok) {
        onNotify("Certificate email resent.");
        await loadCertificates();
      } else {
        const err = await res.json().catch(() => ({}));
        onNotify(err?.detail || "Could not resend email.", true);
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleRevoke(cert: CertificateRecord) {
    setBusyId(cert.id);
    try {
      const res = await fetch(`/api/crm/certificates/${cert.id}/revoke`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revoked: !cert.revoked }),
      });
      if (res.ok) {
        onNotify(cert.revoked ? "Certificate restored." : "Certificate revoked.");
        await loadCertificates();
      } else {
        const err = await res.json().catch(() => ({}));
        onNotify(err?.detail || "Could not update certificate status.", true);
      }
    } finally {
      setBusyId(null);
    }
  }

  const livePreviewData = useMemo(
    () => ({
      certificate_id: "GDGLPU-CERT-PREVIEW",
      certificate_title: certificateTitle || "Certificate of Participation",
      template_theme: templateTheme,
      recipient_name: recipients[0]?.name || "Aarav Sharma",
      event_title: eventTitle || "GDG LPU Tech Workshop",
      event_date: eventDate || "29 December 2026",
      start_time: startTime || "10:00 AM",
      end_time: endTime || "1:00 PM",
      hours: hours || "3 hours",
      issuer_name_role: issuerNameRole || "Paramjit Singh · GDG On Campus Organizer",
      include_signature: includeSignature,
    }),
    [
      certificateTitle,
      templateTheme,
      recipients,
      eventTitle,
      eventDate,
      startTime,
      endTime,
      hours,
      issuerNameRole,
      includeSignature,
    ]
  );

  return (
    <div className="space-y-8">
      {/* Event-Wise Workspace Selector */}
      <div className="rounded-2xl border border-[#E8EAED] bg-white p-5 shadow-2xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-[#202124]">Event-Wise Certificate Manager</h2>
            <p className="text-xs text-[#5F6368]">
              Choose the event you are issuing or managing certificates for. Date, time, and the issued list update automatically.
            </p>
          </div>
          <div className="w-full sm:w-96">
            <select
              value={selectedEventId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedEventId(nextId);
                setFilterEventId(nextId);
                applyEventFields(nextId);
              }}
              className="w-full rounded-xl border border-[#DADCE0] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#202124]"
            >
              {events.length === 0 ? (
                <option value="">No events available</option>
              ) : (
                events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title} ({ev.status})
                  </option>
                ))
              )}
            </select>
          </div>
        </div>
      </div>

      {/* Certificate Generator + Live SVG Preview */}
      <div className="grid gap-6 xl:grid-cols-12">
        <form
          onSubmit={handleIssueCertificates}
          className="space-y-5 rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs xl:col-span-6"
        >
          <div className="flex items-center gap-2.5">
            <Award className="h-5 w-5 text-[#4285F4]" />
            <div>
              <h2 className="text-base font-bold text-[#202124]">
                Issue Event Certificates (SVG Template)
              </h2>
              <p className="text-xs text-[#5F6368]">
                Select an event to auto-fill date &amp; time, import recipients from CSV/Sheets, and send verifiable certificate emails.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-xs font-bold">Select Event *</label>
              <select
                value={selectedEventId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setSelectedEventId(nextId);
                  setFilterEventId(nextId);
                  applyEventFields(nextId);
                }}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] bg-white px-3 py-2 text-sm"
              >
                {events.length === 0 ? (
                  <option value="">No events available</option>
                ) : (
                  events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold">Certificate Heading</label>
              <input
                value={certificateTitle}
                onChange={(e) => setCertificateTitle(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold">SVG Template Theme</label>
              <select
                value={templateTheme}
                onChange={(e) => setTemplateTheme(e.target.value === "dark" ? "dark" : "light")}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] bg-white px-3 py-2 text-sm"
              >
                <option value="light">Light Theme (Official GDG)</option>
                <option value="dark">Dark Theme (Official GDG)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold">Event Title on Certificate</label>
              <input
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold">Event Date</label>
              <input
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold">Total Duration / Hours</label>
              <input
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                placeholder="e.g. 3 hours"
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold">Start Time</label>
              <input
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold">End Time</label>
              <input
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold">Issuer Name &amp; Role</label>
              <input
                value={issuerNameRole}
                onChange={(e) => setIssuerNameRole(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#202124]">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={includeSignature}
                onChange={(e) => setIncludeSignature(e.target.checked)}
                className="accent-[#4285F4]"
              />
              Include Organizer Signature
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={sendEmail}
                onChange={(e) => setSendEmail(e.target.checked)}
                className="accent-[#34A853]"
              />
              Email Certificate &amp; Verify Link to Recipients
            </label>
          </div>

          {/* Recipient Sheet / CSV / Manual Input */}
          <div className="space-y-3 rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#202124]">
                Recipients ({recipients.length})
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-3 py-1.5 text-xs font-bold text-[#202124] hover:border-[#4285F4]">
                <Upload className="h-3.5 w-3.5 text-[#4285F4]" />
                Upload CSV (Name, Email)
                <input type="file" accept=".csv,.txt" className="hidden" onChange={handleCsvUpload} />
              </label>
            </div>

            <div className="grid gap-2 sm:grid-cols-5">
              <input
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                placeholder="Full Name"
                className="rounded-xl border border-[#DADCE0] bg-white px-3 py-1.5 text-xs sm:col-span-2"
              />
              <input
                value={manualEmail}
                onChange={(e) => setManualEmail(e.target.value)}
                placeholder="Email Address"
                className="rounded-xl border border-[#DADCE0] bg-white px-3 py-1.5 text-xs sm:col-span-2"
              />
              <button
                type="button"
                onClick={handleAddManual}
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#202124] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#3C4043]"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>

            <div>
              <textarea
                rows={3}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={"Paste from Excel/Google Sheets or CSV:\nAarav Sharma, aarav@example.com\nPriya Verma, priya@example.com"}
                className="w-full rounded-xl border border-[#DADCE0] bg-white p-2.5 text-xs"
              />
              {bulkText.trim() && (
                <button
                  type="button"
                  onClick={handleParseBulkText}
                  className="mt-1.5 rounded-full border border-[#4285F4] bg-[#E8F0FE] px-3 py-1 text-[11px] font-bold text-[#1967D2]"
                >
                  Parse &amp; Add Pasted Rows
                </button>
              )}
            </div>

            {recipients.length > 0 && (
              <div className="max-h-40 space-y-1 overflow-y-auto rounded-xl border border-[#E8EAED] bg-white p-2">
                {recipients.map((r) => (
                  <div
                    key={r.email}
                    className="flex items-center justify-between rounded-lg px-2.5 py-1 text-xs hover:bg-[#F8F9FA]"
                  >
                    <span>
                      <strong>{r.name}</strong>{" "}
                      <span className="text-[#5F6368]">({r.email})</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setRecipients((prev) => prev.filter((x) => x.email !== r.email))
                      }
                      className="text-[#C5221F] hover:opacity-75"
                      aria-label={`Remove ${r.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={issuing || recipients.length === 0}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4285F4] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#1967D2] disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {issuing
              ? "Issuing Certificates..."
              : `Generate & Issue ${recipients.length || ""} Certificate${recipients.length === 1 ? "" : "s"}`}
          </button>
        </form>

        {/* Live Customizable SVG Preview */}
        <div className="space-y-3 rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs xl:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#202124]">Live SVG Certificate Preview</h3>
              <p className="text-xs text-[#5F6368]">
                Includes customizable title, theme, organizer signature, Certificate ID &amp; verification QR.
              </p>
            </div>
          </div>
          <CertificatePreview certificate={livePreviewData} showDownloads={true} />
        </div>
      </div>

      {/* Issued Certificates Table */}
      <div className="rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#202124]">Issued Certificates</h3>
            <p className="text-xs text-[#5F6368]">
              Track email delivery, preview SVG/PNG, copy public verification links, or revoke certificates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filterEventId}
              onChange={(e) => setFilterEventId(e.target.value)}
              className="rounded-full border border-[#DADCE0] bg-white px-3 py-1.5 text-xs"
            >
              <option value="">All Events</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title}
                </option>
              ))}
            </select>
            <div className="relative">
              <Search className="absolute left-3 top-2 h-3.5 w-3.5 text-[#5F6368]" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, email, or ID..."
                className="rounded-full border border-[#DADCE0] py-1.5 pl-8 pr-3 text-xs"
              />
            </div>
            <button
              type="button"
              onClick={loadCertificates}
              className="inline-flex items-center gap-1 rounded-full border border-[#DADCE0] px-3 py-1.5 text-xs font-semibold hover:bg-[#F8F9FA]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>
        </div>

        {loadingList ? (
          <p className="py-6 text-center text-xs text-[#5F6368]">Loading issued certificates...</p>
        ) : certificates.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#5F6368]">
            No certificates issued yet for this filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E8EAED] text-[#5F6368]">
                  <th className="py-2.5 pr-3 font-semibold">Certificate ID</th>
                  <th className="py-2.5 pr-3 font-semibold">Recipient</th>
                  <th className="py-2.5 pr-3 font-semibold">Event</th>
                  <th className="py-2.5 pr-3 font-semibold">Email</th>
                  <th className="py-2.5 pr-3 font-semibold">Status</th>
                  <th className="py-2.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAED]">
                {certificates.map((cert) => (
                  <tr key={cert.id} className="hover:bg-[#F8F9FA]">
                    <td className="py-2.5 pr-3 font-mono font-bold text-[#1967D2]">
                      {cert.certificate_id}
                    </td>
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold text-[#202124]">{cert.recipient_name}</p>
                      <p className="text-[11px] text-[#5F6368]">{cert.recipient_email}</p>
                    </td>
                    <td className="py-2.5 pr-3">
                      <p className="font-medium">{cert.event_title}</p>
                      <p className="text-[11px] text-[#5F6368]">{cert.event_date}</p>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          cert.email_status === "sent"
                            ? "bg-[#E6F4EA] text-[#137333]"
                            : cert.email_status === "failed"
                            ? "bg-[#FCE8E6] text-[#C5221F]"
                            : "bg-[#F1F3F4] text-[#5F6368]"
                        }`}
                      >
                        {cert.email_status}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">
                      {cert.revoked ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FCE8E6] px-2.5 py-0.5 text-[11px] font-bold text-[#C5221F]">
                          <ShieldAlert className="h-3 w-3" /> Revoked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4EA] px-2.5 py-0.5 text-[11px] font-bold text-[#137333]">
                          <CheckCircle2 className="h-3 w-3" /> Valid
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewCert(cert)}
                          title="Preview & Download SVG/PNG"
                          className="rounded-lg border border-[#DADCE0] p-1.5 hover:bg-white"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#4285F4]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const url = `${window.location.origin}/verify/${cert.certificate_id}`;
                            navigator.clipboard?.writeText(url);
                            onNotify(`Copied verify link: ${url}`);
                          }}
                          title="Copy Public Verification Link"
                          className="rounded-lg border border-[#DADCE0] p-1.5 hover:bg-white"
                        >
                          <Copy className="h-3.5 w-3.5 text-[#5F6368]" />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === cert.id || cert.revoked}
                          onClick={() => handleResend(cert.id)}
                          title="Resend Email"
                          className="rounded-lg border border-[#DADCE0] p-1.5 hover:bg-white disabled:opacity-40"
                        >
                          <Mail className="h-3.5 w-3.5 text-[#34A853]" />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === cert.id}
                          onClick={() => handleToggleRevoke(cert)}
                          title={cert.revoked ? "Restore Certificate" : "Revoke Certificate"}
                          className="rounded-lg border border-[#DADCE0] p-1.5 hover:bg-white disabled:opacity-40"
                        >
                          {cert.revoked ? (
                            <RotateCcw className="h-3.5 w-3.5 text-[#137333]" />
                          ) : (
                            <ShieldAlert className="h-3.5 w-3.5 text-[#C5221F]" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 print:static print:bg-white print:p-0">
          <div className="relative w-full max-w-4xl rounded-3xl bg-white p-6 shadow-2xl print:max-w-none print:rounded-none print:p-0 print:shadow-none">
            <div className="mb-3 flex items-center justify-between print:hidden">
              <div>
                <h4 className="text-sm font-bold text-[#202124]">
                  {previewCert.recipient_name} — {previewCert.certificate_id}
                </h4>
                <p className="text-xs text-[#5F6368]">{previewCert.event_title}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                className="rounded-full border border-[#DADCE0] p-1.5 text-[#5F6368] hover:text-[#202124]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <CertificatePreview certificate={previewCert} />
          </div>
        </div>
      )}
    </div>
  );
}
