export function safeHttpUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export function safeMailtoEmail(email?: string | null): string | null {
  if (!email) return null;
  const trimmed = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return null;
  return trimmed;
}

export function safeInternalOrganizerPath(raw?: string | null): string {
  if (!raw) return "/organizer";
  const trimmed = raw.trim();
  if (!/^\/organizer(\/[a-z0-9-]+)*\/?$/i.test(trimmed)) {
    return "/organizer";
  }
  if (trimmed.toLowerCase().startsWith("/organizer/login")) {
    return "/organizer";
  }
  return trimmed;
}
