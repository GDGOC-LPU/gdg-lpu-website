"use client";

import { useMemo, useState } from "react";
import { Eye, Loader2, Monitor, Search, Smartphone, Upload, Users, X } from "lucide-react";
import { EventPublicView } from "@/components/EventPublicView";
import { toIsoFromTimezone } from "@/lib/eventTime";
import type { EventItem, OrganiserItem, TeamMember } from "@/lib/types";
import { BannerCropper } from "./BannerCropper";

export interface EventFormState {
  title: string;
  short_description: string;
  full_description: string;
  start_date: string;
  start_time: string;
  end_date: string;
  end_time: string;
  timezone: string;
  venue: string;
  location_details: string;
  category: string;
  tags: string;
  what_you_will_learn: string;
  speaker_name: string;
  speaker_role: string;
  registration_url: string;
  status: EventItem["status"];
  publication_status: EventItem["publication_status"];
  is_featured: boolean;
  banner_focal_point: string;
  organiser_ids: string[];
  assigned_team_member_ids: string[];
}

interface EventModalProps {
  editingEvent: EventItem | null;
  form: EventFormState;
  setForm: React.Dispatch<React.SetStateAction<EventFormState>>;
  members: TeamMember[];
  organisers: OrganiserItem[];
  coverPreview: string | null;
  onCoverConfirmed: (file: File, previewUrl: string) => void;
  validateImageFile: (file: File) => boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  backendOrigin: string;
}

const TIMEZONES = [
  "Asia/Kolkata",
  "UTC",
  "Asia/Singapore",
  "Europe/London",
  "America/New_York",
];

function resolveImg(url: string | null | undefined, backendOrigin: string) {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:") || url.startsWith("blob:")) {
    return url;
  }
  if (url.startsWith("/uploads/")) return `${backendOrigin}${url}`;
  return url;
}

export function EventModal({
  editingEvent,
  form,
  setForm,
  members,
  organisers,
  coverPreview,
  onCoverConfirmed,
  validateImageFile,
  onClose,
  onSubmit,
  backendOrigin,
}: EventModalProps) {
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [teamSearch, setTeamSearch] = useState("");
  const [cropSource, setCropSource] = useState<{ src: string; name: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const activeMembers = useMemo(
    () => members.filter((m) => m.is_active),
    [members]
  );
  const activeOrganisers = useMemo(
    () => organisers.filter((o) => o.is_active),
    [organisers]
  );

  const filteredMembers = useMemo(() => {
    const q = teamSearch.trim().toLowerCase();
    if (!q) return activeMembers;
    return activeMembers.filter(
      (m) =>
        m.full_name.toLowerCase().includes(q) ||
        m.designation.toLowerCase().includes(q) ||
        (m.department_name || "").toLowerCase().includes(q)
    );
  }, [activeMembers, teamSearch]);

  const dateValidationError = useMemo(() => {
    if (!form.start_date || !form.start_time) return null;
    if (!form.end_date) return null;
    const startIso = new Date(`${form.start_date}T${form.start_time}`);
    const endTime = form.end_time || form.start_time;
    const endIso = new Date(`${form.end_date}T${endTime}`);
    if (!Number.isNaN(startIso.getTime()) && !Number.isNaN(endIso.getTime()) && endIso < startIso) {
      return "End date & time cannot be earlier than start date & time.";
    }
    return null;
  }, [form.start_date, form.start_time, form.end_date, form.end_time]);

  const previewAssignedTeam = useMemo(() => {
    const list: {
      id: string;
      full_name: string;
      designation: string;
      department_name?: string | null;
      profile_picture?: string | null;
    }[] = [];
    for (const id of form.assigned_team_member_ids) {
      const m = activeMembers.find((x) => x.id === id);
      if (m) {
        list.push({
          id: m.id,
          full_name: m.full_name,
          designation: m.designation,
          department_name: m.department_name,
          profile_picture: resolveImg(m.profile_picture, backendOrigin),
        });
      }
    }
    for (const id of form.organiser_ids) {
      const o = activeOrganisers.find((x) => x.id === id);
      if (o) {
        list.push({
          id: o.id,
          full_name: o.full_name,
          designation: o.role,
          department_name: o.department,
          profile_picture: resolveImg(o.profile_picture, backendOrigin),
        });
      }
    }
    return list;
  }, [form.assigned_team_member_ids, form.organiser_ids, activeMembers, activeOrganisers, backendOrigin]);

  function toggleMember(id: string) {
    setForm((prev) => {
      const exists = prev.assigned_team_member_ids.includes(id);
      return {
        ...prev,
        assigned_team_member_ids: exists
          ? prev.assigned_team_member_ids.filter((x) => x !== id)
          : [...prev.assigned_team_member_ids, id],
      };
    });
  }

  function toggleOrganiser(id: string) {
    setForm((prev) => {
      const exists = prev.organiser_ids.includes(id);
      return {
        ...prev,
        organiser_ids: exists
          ? prev.organiser_ids.filter((x) => x !== id)
          : [...prev.organiser_ids, id],
      };
    });
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (dateValidationError) return;
    setSubmitting(true);
    try {
      await onSubmit(e);
    } finally {
      setSubmitting(false);
    }
  }

  const startIso =
    form.start_date && form.start_time
      ? toIsoFromTimezone(form.start_date, form.start_time, form.timezone || "Asia/Kolkata")
      : new Date().toISOString();
  const endIso =
    form.end_date && (form.end_time || form.start_time)
      ? toIsoFromTimezone(form.end_date, form.end_time || form.start_time, form.timezone || "Asia/Kolkata")
      : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4">
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-5 shadow-xl sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EAED] pb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-[#202124]">
              {editingEvent ? "Edit Event" : "Create New Event"}
            </h2>
            <div className="flex rounded-full border border-[#DADCE0] bg-[#F8F9FA] p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setMode("edit")}
                className={`rounded-full px-3.5 py-1 transition-colors ${
                  mode === "edit" ? "bg-[#202124] text-white" : "text-[#5F6368]"
                }`}
              >
                Edit Details
              </button>
              <button
                type="button"
                onClick={() => setMode("preview")}
                className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1 transition-colors ${
                  mode === "preview" ? "bg-[#4285F4] text-white" : "text-[#5F6368]"
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                Live Public Preview
              </button>
            </div>
          </div>

          <button type="button" onClick={onClose} aria-label="Close modal">
            <X className="h-5 w-5 text-[#5F6368]" />
          </button>
        </div>

        {mode === "preview" ? (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] px-4 py-2.5">
              <span className="text-xs font-semibold text-[#5F6368]">
                Realistic preview of <code className="font-mono">/events/[id]</code> (Draft events remain hidden from public visitors)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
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
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                    previewDevice === "mobile"
                      ? "bg-[#202124] text-white"
                      : "border border-[#DADCE0] bg-white text-[#5F6368]"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" /> Mobile
                </button>
              </div>
            </div>

            <div className={previewDevice === "mobile" ? "mx-auto max-w-[390px]" : "w-full"}>
              <EventPublicView
                isPreview
                compact={previewDevice === "mobile"}
                previewBadge={
                  form.publication_status === "published"
                    ? "Published Preview"
                    : "Draft Preview (Not Public)"
                }
                event={{
                  title: form.title,
                  short_description: form.short_description,
                  full_description: form.full_description,
                  cover_image_url: coverPreview,
                  banner_focal_point: form.banner_focal_point || "50% 50%",
                  start_datetime: startIso,
                  end_datetime: endIso,
                  timezone: form.timezone,
                  venue: form.venue,
                  location_details: form.location_details,
                  category: form.category,
                  tags: form.tags.split(",").map((s) => s.trim()).filter(Boolean),
                  what_you_will_learn: form.what_you_will_learn
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                  speakers: form.speaker_name
                    ? [{ name: form.speaker_name, role: form.speaker_role || null }]
                    : [],
                  registration_url: form.registration_url || null,
                  status: form.status,
                  publication_status: form.publication_status,
                  assigned_team: previewAssignedTeam,
                }}
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-[#E8EAED] pt-4">
              <button
                type="button"
                onClick={() => setMode("edit")}
                className="rounded-full border border-[#DADCE0] px-5 py-2 text-xs font-bold"
              >
                Back to Edit
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-bold">Event Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold">Short Description *</label>
                <input
                  required
                  value={form.short_description}
                  onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold">Full Description *</label>
                <textarea
                  required
                  rows={3}
                  value={form.full_description}
                  onChange={(e) => setForm({ ...form, full_description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
                />
              </div>

              {/* Scheduling & Timezone */}
              <div className="sm:col-span-2 rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-4 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5F6368]">
                  Schedule & Timezone
                </p>
                <div className="grid gap-3 sm:grid-cols-5">
                  <div>
                    <label className="text-[11px] font-bold text-[#202124]">Start Date *</label>
                    <input
                      type="date"
                      required
                      value={form.start_date}
                      onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] bg-white px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#202124]">Start Time *</label>
                    <input
                      type="time"
                      required
                      value={form.start_time}
                      onChange={(e) => setForm({ ...form, start_time: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] bg-white px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#202124]">End Date</label>
                    <input
                      type="date"
                      min={form.start_date || undefined}
                      value={form.end_date}
                      onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] bg-white px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#202124]">End Time</label>
                    <input
                      type="time"
                      value={form.end_time}
                      onChange={(e) => setForm({ ...form, end_time: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] bg-white px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#202124]">Timezone</label>
                    <select
                      value={form.timezone}
                      onChange={(e) => setForm({ ...form, timezone: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-[#DADCE0] bg-white px-2.5 py-2 text-xs"
                    >
                      {TIMEZONES.map((tz) => (
                        <option key={tz} value={tz}>
                          {tz}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                {dateValidationError && (
                  <p className="text-xs font-semibold text-[#C5221F]">{dateValidationError}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-bold">Venue *</label>
                <input
                  required
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                >
                  <option>Workshop</option>
                  <option>Hackathon</option>
                  <option>Technical Talk</option>
                  <option>Community Meetup</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold">Event Status</label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as EventItem["status"] })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold">Publication Status</label>
                <select
                  value={form.publication_status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      publication_status: e.target.value as EventItem["publication_status"],
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold">Registration URL (Free External Link)</label>
                <input
                  value={form.registration_url}
                  onChange={(e) => setForm({ ...form, registration_url: e.target.value })}
                  placeholder="https://gdg.community.dev/..."
                  className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold">Speaker Name (Optional)</label>
                <input
                  value={form.speaker_name}
                  onChange={(e) => setForm({ ...form, speaker_name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold">Speaker Role (Optional)</label>
                <input
                  value={form.speaker_role}
                  onChange={(e) => setForm({ ...form, speaker_role: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold">What Participants Will Learn (one per line)</label>
                <textarea
                  rows={2}
                  value={form.what_you_will_learn}
                  onChange={(e) => setForm({ ...form, what_you_will_learn: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
                />
              </div>

              {/* Team Assignment */}
              <div className="sm:col-span-2 rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#34A853]" />
                    <span className="text-xs font-bold text-[#202124]">
                      Assign Active Team Members & Organisers ({previewAssignedTeam.length} selected)
                    </span>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-[#5F6368]" />
                    <input
                      value={teamSearch}
                      onChange={(e) => setTeamSearch(e.target.value)}
                      placeholder="Search team members..."
                      className="rounded-xl border border-[#DADCE0] bg-white py-1.5 pl-8 pr-3 text-xs"
                    />
                  </div>
                </div>

                {previewAssignedTeam.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {form.assigned_team_member_ids.map((id) => {
                      const m = activeMembers.find((x) => x.id === id);
                      if (!m) return null;
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1 rounded-full bg-[#E6F4EA] px-3 py-1 text-[11px] font-bold text-[#137333]"
                        >
                          {m.full_name}
                          <button type="button" onClick={() => toggleMember(id)}>
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      );
                    })}
                    {form.organiser_ids.map((id) => {
                      const o = activeOrganisers.find((x) => x.id === id);
                      if (!o) return null;
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1 rounded-full bg-[#E8F0FE] px-3 py-1 text-[11px] font-bold text-[#1967D2]"
                        >
                          {o.full_name} (Organizer)
                          <button type="button" onClick={() => toggleOrganiser(id)}>
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}

                <div className="max-h-36 overflow-y-auto rounded-xl border border-[#E8EAED] bg-white p-2 space-y-1">
                  {activeOrganisers.map((o) => {
                    const checked = form.organiser_ids.includes(o.id);
                    return (
                      <label
                        key={`org-${o.id}`}
                        className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs hover:bg-[#F8F9FA]"
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleOrganiser(o.id)}
                          />
                          <strong className="text-[#202124]">{o.full_name}</strong>
                          <span className="text-[#4285F4]">{o.role}</span>
                        </span>
                        <span className="text-[10px] font-bold uppercase text-[#5F6368]">Organizer</span>
                      </label>
                    );
                  })}
                  {filteredMembers.map((m) => {
                    const checked = form.assigned_team_member_ids.includes(m.id);
                    return (
                      <label
                        key={`mem-${m.id}`}
                        className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs hover:bg-[#F8F9FA]"
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleMember(m.id)}
                          />
                          <strong className="text-[#202124]">{m.full_name}</strong>
                          <span className="text-[#5F6368]">{m.designation}</span>
                        </span>
                        <span className="text-[10px] text-[#5F6368]">
                          {m.department_name || "Team"}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Cover Banner Upload + Cropper */}
              <div className="sm:col-span-2 space-y-3">
                <label className="text-xs font-bold">
                  Cover Banner Image (PNG/JPG/WebP, max 5MB — crop & adjust before saving)
                </label>
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DADCE0] px-4 py-2 text-xs font-bold hover:bg-[#F8F9FA]">
                    <Upload className="h-4 w-4" />
                    {coverPreview ? "Replace Cover Image" : "Choose Cover Image"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file && validateImageFile(file)) {
                          setCropSource({ src: URL.createObjectURL(file), name: file.name });
                        }
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {coverPreview && !cropSource && (
                    <img
                      src={coverPreview}
                      alt="Cover Preview"
                      className="h-16 w-36 rounded-xl border border-[#E8EAED] object-cover"
                    />
                  )}
                </div>

                {cropSource && (
                  <BannerCropper
                    imageSrc={cropSource.src}
                    fileName={cropSource.name}
                    onCancel={() => setCropSource(null)}
                    onConfirm={(croppedFile, previewUrl) => {
                      onCoverConfirmed(croppedFile, previewUrl);
                      setCropSource(null);
                    }}
                  />
                )}

                {coverPreview && !cropSource && (
                  <div className="space-y-3 rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#202124]">
                          Focal Point &amp; Responsive Banner Previews
                        </p>
                        <p className="text-[11px] text-[#5F6368]">
                          Click on the focal preview below to set the crop anchor ({form.banner_focal_point || "50% 50%"}).
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { label: "Center", value: "50% 50%" },
                          { label: "Top", value: "50% 20%" },
                          { label: "Bottom", value: "50% 80%" },
                          { label: "Left", value: "20% 50%" },
                          { label: "Right", value: "80% 50%" },
                        ].map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() =>
                              setForm((f) => ({ ...f, banner_focal_point: preset.value }))
                            }
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                              (form.banner_focal_point || "50% 50%") === preset.value
                                ? "bg-[#4285F4] text-white"
                                : "border border-[#DADCE0] bg-white text-[#5F6368] hover:border-[#4285F4]"
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-3 md:grid-cols-3">
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                          Public Card (16:9) — Click to set focal point
                        </p>
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                            const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
                            const clampedX = Math.max(0, Math.min(100, x));
                            const clampedY = Math.max(0, Math.min(100, y));
                            setForm((f) => ({
                              ...f,
                              banner_focal_point: `${clampedX}% ${clampedY}%`,
                            }));
                          }}
                          className="relative aspect-[16/9] cursor-crosshair overflow-hidden rounded-xl border border-[#DADCE0] bg-white"
                        >
                          <img
                            src={coverPreview}
                            alt="16:9 Card Preview"
                            style={{ objectPosition: form.banner_focal_point || "50% 50%" }}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                          Detail Hero (21:9)
                        </p>
                        <div className="relative aspect-[21/9] overflow-hidden rounded-xl border border-[#DADCE0] bg-white">
                          <img
                            src={coverPreview}
                            alt="21:9 Hero Preview"
                            style={{ objectPosition: form.banner_focal_point || "50% 50%" }}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                          Mobile Card (4:3)
                        </p>
                        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#DADCE0] bg-white">
                          <img
                            src={coverPreview}
                            alt="4:3 Mobile Preview"
                            style={{ objectPosition: form.banner_focal_point || "50% 50%" }}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-[#E8EAED] pt-4">
              <button
                type="button"
                onClick={() => setMode("preview")}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#4285F4] px-5 py-2.5 text-xs font-bold text-[#4285F4]"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview Public Page
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#DADCE0] px-5 py-2.5 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || Boolean(dateValidationError)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#4285F4] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#1967D2] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {editingEvent ? "Save Changes" : "Create Event"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
