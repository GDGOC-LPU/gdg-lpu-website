"use client";

import { useEffect, useRef } from "react";
import { Calendar, CheckCircle2, Clock, ExternalLink, MapPin, User, Users } from "lucide-react";
import { safeHttpUrl } from "@/lib/safeUrl";
import type { EventSpeakerItem } from "@/lib/types";

export interface EventPublicViewData {
  id?: string;
  title: string;
  short_description: string;
  full_description: string;
  cover_image_url?: string | null;
  banner_focal_point?: string | null;
  start_datetime: string;
  end_datetime?: string | null;
  timezone?: string;
  venue: string;
  location_details?: string | null;
  category: string;
  tags: string[];
  what_you_will_learn: string[];
  speakers: EventSpeakerItem[];
  registration_url?: string | null;
  status: string;
  publication_status?: string;
  assigned_team?: {
    id: string;
    full_name: string;
    designation: string;
    department_name?: string | null;
    profile_picture?: string | null;
  }[];
}

interface EventPublicViewProps {
  event: EventPublicViewData;
  isPreview?: boolean;
  previewBadge?: string;
  compact?: boolean;
}

export function EventPublicView({
  event,
  isPreview = false,
  previewBadge,
  compact = false,
}: EventPublicViewProps) {
  const trackedViewRef = useRef(false);

  useEffect(() => {
    if (isPreview || !event.id || trackedViewRef.current) return;
    trackedViewRef.current = true;
    fetch(`/api/events-public/${encodeURIComponent(event.id)}/track-view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source_page: `/events/${event.id}` }),
    }).catch(() => {});
  }, [event.id, isPreview]);
  const startDate = event.start_datetime ? new Date(event.start_datetime) : new Date();
  const endDate = event.end_datetime ? new Date(event.end_datetime) : null;
  const validStart = !Number.isNaN(startDate.getTime());
  const validEnd = endDate && !Number.isNaN(endDate.getTime());
  const tz = event.timezone || "Asia/Kolkata";

  const dateFormatted = validStart
    ? startDate.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: tz,
      })
    : "Date TBD";

  const endDateFormatted =
    validEnd && endDate.toDateString() !== startDate.toDateString()
      ? endDate.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: tz,
        })
      : null;

  const startTimeFormatted = validStart
    ? startDate.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: tz,
      })
    : "TBD";

  const endTimeFormatted = validEnd
    ? endDate.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: tz,
      })
    : null;

  return (
    <div className="overflow-hidden rounded-3xl border border-[#E8EAED] bg-white shadow-sm">
      {event.cover_image_url ? (
        <div className="aspect-[21/9] w-full overflow-hidden bg-[#F1F3F4]">
          <img
            src={event.cover_image_url}
            alt={event.title || "Event Banner"}
            style={{ objectPosition: event.banner_focal_point || "50% 50%" }}
            className="h-full w-full object-cover"
          />
        </div>
      ) : (
        <div className="flex aspect-[21/7] w-full items-center justify-center bg-gradient-to-r from-[#E8F0FE] via-white to-[#E6F4EA]">
          <span className="rounded-full border border-[#E8EAED] bg-white px-5 py-2 text-sm font-bold text-[#4285F4]">
            {event.category || "Workshop"}
          </span>
        </div>
      )}

      <div className={compact ? "p-5" : "p-6 sm:p-10"}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#E8F0FE] px-3.5 py-1 text-xs font-bold text-[#1967D2]">
            {event.category || "Workshop"}
          </span>
          <span className="rounded-full bg-[#F8F9FA] px-3.5 py-1 text-xs font-semibold capitalize text-[#5F6368]">
            {event.status || "draft"}
          </span>
          {isPreview && (
            <span className="rounded-full border border-[#FBBC04] bg-[#FEF7E0] px-3.5 py-1 text-xs font-bold uppercase text-[#B06000]">
              {previewBadge || (event.publication_status === "published" ? "Published Preview" : "Draft Preview")}
            </span>
          )}
          {(event.tags || []).map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[#E8EAED] px-3 py-1 text-xs text-[#5F6368]"
            >
              #{tag}
            </span>
          ))}
        </div>

        <h1
          className={`mt-4 font-bold tracking-tight text-[#202124] ${
            compact ? "text-2xl" : "text-3xl sm:text-4xl"
          }`}
        >
          {event.title || "Untitled Event"}
        </h1>
        <p className="mt-3 text-base text-[#5F6368] sm:text-lg">
          {event.short_description || "Event summary will appear here."}
        </p>

        <div
          className={`mt-6 grid gap-4 rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-5 ${
            compact ? "grid-cols-1" : "sm:grid-cols-3"
          }`}
        >
          <div className="flex items-start gap-3">
            <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-[#4285F4]" />
            <div>
              <p className="text-xs font-bold uppercase text-[#5F6368]">Date</p>
              <p className="mt-0.5 text-sm font-semibold text-[#202124]">
                {dateFormatted}
                {endDateFormatted ? ` – ${endDateFormatted}` : ""}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#34A853]" />
            <div>
              <p className="text-xs font-bold uppercase text-[#5F6368]">Time</p>
              <p className="mt-0.5 text-sm font-semibold text-[#202124]">
                {startTimeFormatted}
                {endTimeFormatted ? ` – ${endTimeFormatted}` : ""}
              </p>
              <p className="text-[11px] text-[#5F6368]">{tz}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#EA4335]" />
            <div>
              <p className="text-xs font-bold uppercase text-[#5F6368]">Venue</p>
              <p className="mt-0.5 text-sm font-semibold text-[#202124]">
                {event.venue || "Venue TBD"}
              </p>
              {event.location_details && (
                <p className="text-xs text-[#5F6368]">{event.location_details}</p>
              )}
            </div>
          </div>
        </div>

        {safeHttpUrl(event.registration_url) && event.status !== "cancelled" && (
          <div className="mt-6">
            <a
              href={
                isPreview
                  ? undefined
                  : event.id
                  ? `/api/events-public/${encodeURIComponent(event.id)}/register?source=${encodeURIComponent(`/events/${event.id}`)}`
                  : safeHttpUrl(event.registration_url)!
              }
              target={isPreview ? undefined : "_blank"}
              rel={isPreview ? undefined : "noopener noreferrer"}
              onClick={isPreview ? (e) => e.preventDefault() : undefined}
              className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-8 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#1967D2]"
            >
              Register for Free
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        )}

        <div className="mt-8 space-y-8 border-t border-[#E8EAED] pt-8">
          <div>
            <h2 className="text-xl font-bold text-[#202124]">About the Event</h2>
            <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#5F6368]">
              {event.full_description || "Detailed event description will appear here."}
            </div>
          </div>

          {event.what_you_will_learn?.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-[#202124]">What Participants Will Learn</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {event.what_you_will_learn.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 rounded-xl border border-[#E8EAED] bg-[#F8F9FA] p-3.5 text-sm text-[#202124]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#34A853]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {event.speakers?.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-[#202124]">Speakers</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {event.speakers.map((speaker, idx) => (
                  <div
                    key={`${speaker.name}-${idx}`}
                    className="flex items-center gap-4 rounded-2xl border border-[#E8EAED] bg-white p-4"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E8F0FE] text-[#4285F4]">
                      <User className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#202124]">{speaker.name}</p>
                      {(speaker.role || speaker.organization) && (
                        <p className="text-xs text-[#5F6368]">
                          {[speaker.role, speaker.organization].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {event.assigned_team && event.assigned_team.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-[#202124]">Organizing Team</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {event.assigned_team.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-3 rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-3.5"
                  >
                    {member.profile_picture ? (
                      <img
                        src={member.profile_picture}
                        alt={member.full_name}
                        className="h-10 w-10 rounded-xl border border-[#FBBC04] object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#34A853] text-white">
                        <Users className="h-4 w-4" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#202124]">{member.full_name}</p>
                      <p className="truncate text-xs text-[#5F6368]">
                        {[member.designation, member.department_name].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
