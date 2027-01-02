"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, ExternalLink, MapPin, Search } from "lucide-react";
import type { EventItem } from "@/lib/types";

interface EventsExplorerProps {
  events: EventItem[];
  backendOrigin: string;
}

const CATEGORIES = ["All", "Workshop", "Hackathon", "Technical Talk", "Community Meetup"];

function resolveImg(url: string | null | undefined, backendOrigin: string) {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) return url;
  if (url.startsWith("/uploads/")) return `${backendOrigin}${url}`;
  return url;
}

export function EventsExplorer({ events, backendOrigin }: EventsExplorerProps) {
  const [timeframe, setTimeframe] = useState<"all" | "upcoming" | "past">("all");
  const [category, setCategory] = useState<string>("All");
  const [search, setSearch] = useState<string>("");

  const filtered = useMemo(() => {
    const now = Date.now();
    return events.filter((e) => {
      const startMs = new Date(e.start_datetime).getTime();
      if (timeframe === "upcoming") {
        if (e.status === "completed" || e.status === "cancelled" || startMs < now) return false;
      } else if (timeframe === "past") {
        if (e.status !== "completed" && startMs >= now) return false;
      }
      if (category !== "All" && e.category.toLowerCase() !== category.toLowerCase()) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${e.title} ${e.short_description} ${e.venue} ${e.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [events, timeframe, category, search]);

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "All Events" },
            { id: "upcoming", label: "Upcoming Events" },
            { id: "past", label: "Past Events" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTimeframe(tab.id as "all" | "upcoming" | "past")}
              className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                timeframe === tab.id
                  ? "bg-[#202124] text-white"
                  : "border border-[#DADCE0] bg-white text-[#5F6368] hover:border-[#202124]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6368]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events or venues..."
            className="w-full rounded-full border border-[#DADCE0] bg-white py-2 pl-10 pr-4 text-sm text-[#202124] outline-none focus:border-[#4285F4]"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              category === cat
                ? "bg-[#4285F4] text-white"
                : "border border-[#E8EAED] bg-white text-[#5F6368] hover:border-[#4285F4]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-[#DADCE0] bg-[#F8F9FA] p-12 text-center">
          <Calendar className="mx-auto h-10 w-10 text-[#5F6368]" />
          <h3 className="mt-4 text-lg font-bold text-[#202124]">No Matching Events</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5F6368]">
            Try adjusting your filters, or check back as organizers publish new events in the GDG LPU CRM.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((event) => {
            const cover = resolveImg(event.cover_image_url, backendOrigin);
            const tz = event.timezone || "Asia/Kolkata";
            const dateLabel = new Date(event.start_datetime).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
              timeZone: tz,
            });
            const timeLabel = new Date(event.start_datetime).toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
              timeZone: tz,
            });

            return (
              <article
                key={event.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E8EAED] bg-white shadow-xs transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <Link href={`/events/${event.slug || event.id}`} className="block">
                  <div className="relative aspect-[21/9] w-full overflow-hidden bg-[#F1F3F4]">
                    {cover ? (
                      <img
                        src={cover}
                        alt={event.title}
                        style={{ objectPosition: event.banner_focal_point || "50% 50%" }}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#E8F0FE] via-white to-[#E6F4EA]">
                        <span className="rounded-full border border-[#E8EAED] bg-white px-4 py-1.5 text-xs font-bold text-[#4285F4]">
                          {event.category}
                        </span>
                      </div>
                    )}
                    {event.status === "cancelled" && (
                      <span className="absolute right-3 top-3 rounded-full bg-[#EA4335] px-3 py-1 text-[11px] font-bold text-white">
                        Cancelled
                      </span>
                    )}
                  </div>
                </Link>

                <div className="flex flex-1 flex-col p-6">
                  <span className="mb-2 inline-flex w-fit rounded-full bg-[#F1F3F4] px-3 py-0.5 text-[11px] font-bold text-[#202124]">
                    {event.category}
                  </span>
                  <Link href={`/events/${event.slug || event.id}`}>
                    <h3 className="text-lg font-bold text-[#202124] group-hover:text-[#4285F4]">
                      {event.title}
                    </h3>
                  </Link>
                  <p className="mt-2 line-clamp-2 text-sm text-[#5F6368]">
                    {event.short_description}
                  </p>
                  <div className="mt-4 space-y-1.5 text-xs text-[#5F6368]">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[#4285F4]" />
                      <span>
                        {dateLabel} · {timeLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#EA4335]" />
                      <span className="truncate">{event.venue}</span>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-3 pt-2">
                    <Link
                      href={`/events/${event.slug || event.id}`}
                      className="flex-1 rounded-full border border-[#DADCE0] px-4 py-2 text-center text-xs font-bold text-[#202124] hover:border-[#4285F4] hover:text-[#4285F4]"
                    >
                      View Details
                    </Link>
                    {event.registration_url && event.status !== "cancelled" && (
                      <a
                        href={`/api/events-public/${encodeURIComponent(event.id)}/register?source=${encodeURIComponent("/events")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#4285F4] px-4 py-2 text-xs font-bold text-white hover:bg-[#1967D2]"
                      >
                        Register
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
