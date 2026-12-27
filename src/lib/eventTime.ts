export function formatIsoInTimezone(
  isoString: string | null | undefined,
  timeZone = "Asia/Kolkata"
): { date: string; time: string } {
  if (!isoString) return { date: "", time: "" };
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return { date: "", time: "" };

  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: timeZone || "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(parsed);

    const get = (type: string) => parts.find((p) => p.type === type)?.value || "";
    const year = get("year");
    const month = get("month");
    const day = get("day");
    const rawHour = get("hour");
    const hour = rawHour === "24" ? "00" : rawHour;
    const minute = get("minute");
    return {
      date: `${year}-${month}-${day}`,
      time: `${hour}:${minute}`,
    };
  } catch {
    return {
      date: parsed.toISOString().slice(0, 10),
      time: parsed.toISOString().slice(11, 16),
    };
  }
}

export function toIsoFromTimezone(
  dateStr: string,
  timeStr: string,
  timeZone = "Asia/Kolkata"
): string {
  const safeTime = timeStr || "00:00";
  const tz = timeZone || "Asia/Kolkata";
  try {
    // Determine the GMT offset (e.g. "GMT+05:30" -> "+05:30") for the target timezone at that date
    const probe = new Date(`${dateStr}T${safeTime}:00Z`);
    const tzPart =
      new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        timeZoneName: "longOffset",
      })
        .formatToParts(probe)
        .find((p) => p.type === "timeZoneName")?.value || "GMT";

    const match = tzPart.match(/GMT([+-]\d{2}:\d{2})/);
    const offset = match ? match[1] : "Z";
    const isoCandidate = `${dateStr}T${safeTime}:00${offset}`;
    const d = new Date(isoCandidate);
    if (!Number.isNaN(d.getTime())) {
      return d.toISOString();
    }
  } catch {
    // fallback below
  }
  return new Date(`${dateStr}T${safeTime}`).toISOString();
}
