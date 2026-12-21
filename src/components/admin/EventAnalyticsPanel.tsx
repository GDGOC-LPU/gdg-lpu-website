"use client";

import { useCallback, useEffect, useState } from "react";
import { BarChart3, Download, ExternalLink, Eye, Loader2, MousePointerClick, Users } from "lucide-react";

interface EventSummary {
  event_id: string;
  event_title: string;
  category: string;
  cover_image_url?: string | null;
  has_external_registration: boolean;
  views: number;
  register_clicks: number;
  unique_register_clickers: number;
  completed_registrations: number | null;
  click_through_rate: number;
}

interface OverviewData {
  total_views: number;
  total_register_clicks: number;
  unique_register_clickers: number;
  completed_registrations: number | null;
  conversion_rate: number | null;
  click_through_rate: number;
  most_engaged_events: EventSummary[];
  high_views_low_clicks: EventSummary[];
  events: EventSummary[];
}

interface SingleEventAnalytics {
  event_id: string;
  event_title: string;
  cover_image_url?: string | null;
  total_views: number;
  unique_views: number;
  total_register_clicks: number;
  unique_register_clickers: number;
  outbound_clicks: number;
  completed_registrations: number | null;
  funnel: { stage: string; count: number | null; measured_directly: boolean; note?: string }[];
  daily_series: { date: string; views: number; clicks: number }[];
  device_breakdown: { desktop: number; mobile: number; tablet: number };
}

export function EventAnalyticsPanel({ backendOrigin }: { backendOrigin: string }) {
  const [rangePreset, setRangePreset] = useState<"7" | "30" | "90" | "custom">("30");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [detail, setDetail] = useState<SingleEventAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  const buildQuery = useCallback(() => {
    const p = new URLSearchParams();
    if (rangePreset === "custom" && startDate) {
      p.set("start_date", startDate);
      if (endDate) p.set("end_date", endDate);
    } else {
      p.set("days", rangePreset === "custom" ? "30" : rangePreset);
    }
    return p.toString();
  }, [rangePreset, startDate, endDate]);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/crm/events/analytics/overview?${buildQuery()}`);
      if (res.ok) {
        const data: OverviewData = await res.json();
        setOverview(data);
        if (!selectedEventId && data.events.length > 0) {
          setSelectedEventId(data.events[0].event_id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [buildQuery, selectedEventId]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (!selectedEventId) return;
    fetch(`/api/crm/events/${selectedEventId}/analytics?${buildQuery()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setDetail(d));
  }, [selectedEventId, buildQuery]);

  function resolveCover(url?: string | null) {
    if (!url) return null;
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    if (url.startsWith("/uploads/")) return `${backendOrigin}${url}`;
    return url;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#202124]">Event Registration & Engagement Analytics</h3>
          <p className="text-xs text-[#5F6368]">
            Directly measures page views and Register button clicks. External provider registrations are tracked as outbound clicks unless integrated.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["7", "30", "90", "custom"] as const).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setRangePreset(preset)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                rangePreset === preset
                  ? "bg-[#202124] text-white"
                  : "border border-[#DADCE0] bg-white text-[#5F6368]"
              }`}
            >
              {preset === "custom" ? "Custom" : `Last ${preset}d`}
            </button>
          ))}
          {rangePreset === "custom" && (
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="rounded-xl border border-[#DADCE0] px-2.5 py-1 text-xs"
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="rounded-xl border border-[#DADCE0] px-2.5 py-1 text-xs"
              />
            </div>
          )}
          <a
            href={`/api/crm/events/analytics/export.csv?${buildQuery()}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-4 py-1.5 text-xs font-bold text-[#202124] hover:border-[#4285F4]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
        </div>
      </div>

      {loading && !overview ? (
        <div className="flex items-center justify-center rounded-2xl border border-[#E8EAED] bg-white p-10">
          <Loader2 className="h-5 w-5 animate-spin text-[#4285F4]" />
        </div>
      ) : overview ? (
        <>
          {/* KPI Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#E8EAED] border-t-4 border-t-[#4285F4] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#5F6368]">
                <span>Total Event Views</span>
                <Eye className="h-4 w-4 text-[#4285F4]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#202124]">{overview.total_views}</p>
            </div>
            <div className="rounded-2xl border border-[#E8EAED] border-t-4 border-t-[#34A853] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#5F6368]">
                <span>Total Register Clicks</span>
                <MousePointerClick className="h-4 w-4 text-[#34A853]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#202124]">{overview.total_register_clicks}</p>
              <p className="mt-1 text-[11px] text-[#5F6368]">CTR: {overview.click_through_rate}%</p>
            </div>
            <div className="rounded-2xl border border-[#E8EAED] border-t-4 border-t-[#FBBC04] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#5F6368]">
                <span>Unique Register Clickers</span>
                <Users className="h-4 w-4 text-[#EA8600]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#202124]">{overview.unique_register_clickers}</p>
            </div>
            <div className="rounded-2xl border border-[#E8EAED] border-t-4 border-t-[#EA4335] bg-white p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#5F6368]">
                <span>Completed Registrations</span>
                <ExternalLink className="h-4 w-4 text-[#EA4335]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#202124]">
                {overview.completed_registrations !== null ? overview.completed_registrations : "External"}
              </p>
              <p className="mt-1 text-[11px] text-[#5F6368]">
                {overview.conversion_rate !== null
                  ? `Conversion: ${overview.conversion_rate}%`
                  : "Handled on external registration provider"}
              </p>
            </div>
          </div>

          {/* Individual Event Breakdown */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-3 rounded-2xl border border-[#E8EAED] bg-white p-5">
              <h4 className="text-sm font-bold text-[#202124]">Events Performance</h4>
              <div className="max-h-80 space-y-2 overflow-y-auto">
                {overview.events.map((ev) => (
                  <button
                    key={ev.event_id}
                    type="button"
                    onClick={() => setSelectedEventId(ev.event_id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors ${
                      selectedEventId === ev.event_id
                        ? "border-[#4285F4] bg-[#E8F0FE]/50"
                        : "border-[#E8EAED] hover:bg-[#F8F9FA]"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#202124]">{ev.event_title}</p>
                      <p className="text-[11px] text-[#5F6368]">
                        {ev.views} views · {ev.register_clicks} clicks ({ev.unique_register_clickers} unique)
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#F1F3F4] px-2.5 py-0.5 text-[11px] font-bold text-[#202124]">
                      {ev.click_through_rate}%
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5 rounded-2xl border border-[#E8EAED] bg-white p-5">
              {detail ? (
                <>
                  <div className="flex items-center gap-4">
                    {resolveCover(detail.cover_image_url) && (
                      <img
                        src={resolveCover(detail.cover_image_url)!}
                        alt={detail.event_title}
                        className="h-14 w-24 rounded-xl border border-[#E8EAED] object-cover"
                      />
                    )}
                    <div>
                      <h4 className="text-base font-bold text-[#202124]">{detail.event_title}</h4>
                      <p className="text-xs text-[#5F6368]">
                        {detail.total_views} views ({detail.unique_views} unique) · {detail.outbound_clicks} outbound Register clicks
                      </p>
                    </div>
                  </div>

                  {/* Funnel */}
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#5F6368]">
                      Registration Conversion Funnel
                    </p>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {detail.funnel.map((stage) => (
                        <div
                          key={stage.stage}
                          className="rounded-xl border border-[#E8EAED] bg-[#F8F9FA] p-3"
                        >
                          <p className="text-[11px] font-bold text-[#5F6368]">{stage.stage}</p>
                          <p className="mt-1 text-xl font-bold text-[#202124]">
                            {stage.count !== null ? stage.count : "External"}
                          </p>
                          <p className="mt-1 text-[10px] text-[#5F6368]">
                            {stage.measured_directly ? "Measured directly" : stage.note}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Daily Bar Series & Device Breakdown */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#E8EAED] p-3">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#202124]">
                        <BarChart3 className="h-3.5 w-3.5 text-[#4285F4]" />
                        Daily Engagement
                      </div>
                      {detail.daily_series.length === 0 ? (
                        <p className="mt-2 text-xs text-[#5F6368]">No activity in selected range.</p>
                      ) : (
                        <div className="mt-2 max-h-36 space-y-1.5 overflow-y-auto text-[11px]">
                          {detail.daily_series.map((d) => (
                            <div key={d.date} className="flex items-center justify-between">
                              <span className="font-mono text-[#5F6368]">{d.date}</span>
                              <span>
                                <strong>{d.views}</strong> views · <strong className="text-[#34A853]">{d.clicks}</strong> clicks
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="rounded-xl border border-[#E8EAED] p-3">
                      <p className="text-xs font-bold text-[#202124]">Click Device Breakdown</p>
                      <div className="mt-2 space-y-1.5 text-xs">
                        <div className="flex justify-between">
                          <span className="text-[#5F6368]">Desktop</span>
                          <strong>{detail.device_breakdown.desktop}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#5F6368]">Mobile</span>
                          <strong>{detail.device_breakdown.mobile}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#5F6368]">Tablet</span>
                          <strong>{detail.device_breakdown.tablet}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-xs text-[#5F6368]">Select an event to inspect its analytics.</p>
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
