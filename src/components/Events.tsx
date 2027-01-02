import Link from "next/link";
import { ArrowRight, Calendar, ExternalLink, MapPin } from "lucide-react";
import { resolveMediaUrl } from "@/lib/api";
import type { EventItem } from "@/lib/types";

interface EventsProps {
  events: EventItem[];
  title?: string;
  subtitle?: string;
  showViewAll?: boolean;
}

export function Events({
  events,
  title = "Upcoming Events",
  subtitle = "Workshops, hackathons, technical talks and community meetups at Lovely Professional University.",
  showViewAll = true,
}: EventsProps) {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#EA4335]">
              Community Calendar
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
              {title}
            </h2>
            <p className="mt-2 max-w-2xl text-base text-[#5F6368]">{subtitle}</p>
          </div>
          {showViewAll && (
            <Link
              href="/events"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#4285F4] hover:underline"
            >
              View All Events
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {events.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-[#DADCE0] bg-[#F8F9FA] p-12 text-center">
            <Calendar className="mx-auto h-10 w-10 text-[#5F6368]" />
            <h3 className="mt-4 text-lg font-bold text-[#202124]">
              New Events Coming Soon
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#5F6368]">
              Published events from the GDG LPU CRM will appear here automatically. Stay tuned or
              check back shortly.
            </p>
            <Link
              href="/join"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#1967D2]"
            >
              Join Community for Updates
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => {
              const cover = resolveMediaUrl(event.cover_image_url);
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
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E8EAED] bg-white shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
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
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#E8F0FE] via-white to-[#E6F4EA] p-6">
                          <span className="rounded-full border border-[#E8EAED] bg-white px-4 py-1.5 text-xs font-bold text-[#4285F4] shadow-2xs">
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
                      <h3 className="text-lg font-bold text-[#202124] transition-colors group-hover:text-[#4285F4]">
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
                        className="flex-1 rounded-full border border-[#DADCE0] px-4 py-2 text-center text-xs font-bold text-[#202124] transition-colors hover:border-[#4285F4] hover:text-[#4285F4]"
                      >
                        Details
                      </Link>
                      {event.registration_url && event.status !== "cancelled" && (
                        <a
                          href={`/api/events-public/${encodeURIComponent(event.id)}/register?source=%2F`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#4285F4] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1967D2]"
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
    </section>
  );
}
