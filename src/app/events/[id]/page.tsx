import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, CheckCircle2, Clock, ExternalLink, MapPin, User } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getPublicEventDetail, getSiteContent, resolveMediaUrl } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [event, siteContent] = await Promise.all([
    getPublicEventDetail(id),
    getSiteContent(),
  ]);

  if (!event) {
    notFound();
  }

  const cover = resolveMediaUrl(event.cover_image_url);
  const startDate = new Date(event.start_datetime);
  const dateFormatted = startDate.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const timeFormatted = startDate.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#5F6368] hover:text-[#202124]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Events
          </Link>

          <div className="mt-6 overflow-hidden rounded-3xl border border-[#E8EAED] bg-white shadow-sm">
            {cover ? (
              <div className="aspect-[21/9] w-full overflow-hidden bg-[#F1F3F4]">
                <img src={cover} alt={event.title} className="h-full w-full object-cover" />
              </div>
            ) : (
              <div className="flex aspect-[21/7] w-full items-center justify-center bg-gradient-to-r from-[#E8F0FE] via-white to-[#E6F4EA]">
                <span className="rounded-full border border-[#E8EAED] bg-white px-5 py-2 text-sm font-bold text-[#4285F4]">
                  {event.category}
                </span>
              </div>
            )}

            <div className="p-6 sm:p-10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#E8F0FE] px-3.5 py-1 text-xs font-bold text-[#1967D2]">
                  {event.category}
                </span>
                <span className="rounded-full bg-[#F8F9FA] px-3.5 py-1 text-xs font-semibold capitalize text-[#5F6368]">
                  {event.status}
                </span>
                {event.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#E8EAED] px-3 py-1 text-xs text-[#5F6368]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#202124] sm:text-4xl">
                {event.title}
              </h1>
              <p className="mt-3 text-base text-[#5F6368] sm:text-lg">{event.short_description}</p>

              <div className="mt-8 grid gap-4 rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-5 sm:grid-cols-3">
                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-5 w-5 text-[#4285F4]" />
                  <div>
                    <p className="text-xs font-bold uppercase text-[#5F6368]">Date</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#202124]">{dateFormatted}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 text-[#34A853]" />
                  <div>
                    <p className="text-xs font-bold uppercase text-[#5F6368]">Time</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#202124]">{timeFormatted}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 text-[#EA4335]" />
                  <div>
                    <p className="text-xs font-bold uppercase text-[#5F6368]">Venue</p>
                    <p className="mt-0.5 text-sm font-semibold text-[#202124]">{event.venue}</p>
                    {event.location_details && (
                      <p className="text-xs text-[#5F6368]">{event.location_details}</p>
                    )}
                  </div>
                </div>
              </div>

              {event.registration_url && event.status !== "cancelled" && (
                <div className="mt-6">
                  <a
                    href={event.registration_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-8 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#1967D2]"
                  >
                    Register for Free
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              )}

              <div className="mt-10 space-y-8 border-t border-[#E8EAED] pt-8">
                <div>
                  <h2 className="text-xl font-bold text-[#202124]">About the Event</h2>
                  <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#5F6368]">
                    {event.full_description}
                  </div>
                </div>

                {event.what_you_will_learn.length > 0 && (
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

                {event.speakers.length > 0 && (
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
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer siteContent={siteContent} />
    </div>
  );
}
