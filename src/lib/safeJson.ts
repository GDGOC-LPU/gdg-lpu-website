export async function safeJson<T = Record<string, unknown>>(
  res: Response
): Promise<{ ok: true; data: T } | { ok: false; status: number; detail: string }> {
  const contentType = res.headers.get("content-type") || "";
  const raw = await res.text();

  if (!raw) {
    return {
      ok: false,
      status: res.status,
      detail: `Empty response from server (HTTP ${res.status}).`,
    };
  }

  try {
    const parsed = JSON.parse(raw) as T;
    return { ok: true, data: parsed };
  } catch {
    const looksLikeHtml =
      contentType.includes("text/html") || raw.trimStart().startsWith("<");
    return {
      ok: false,
      status: res.status,
      detail: looksLikeHtml
        ? `Service returned HTML instead of JSON (HTTP ${res.status}). Check that BACKEND_API_URL points to the FastAPI /api/v1 endpoint.`
        : `Invalid JSON response from server (HTTP ${res.status}).`,
    };
  }
}
