interface ValidationItem {
  loc?: (string | number)[];
  msg?: string;
}

export function formatApiError(data: unknown, fallback = "Request failed"): string {
  if (!data || typeof data !== "object") return fallback;
  const obj = data as { message?: string; detail?: unknown; errors?: unknown };

  if (Array.isArray(obj.errors) && obj.errors.length > 0) {
    return obj.errors
      .map((item: ValidationItem) => {
        const field = Array.isArray(item.loc)
          ? item.loc
              .filter((p) => p !== "body" && p !== "query" && p !== "path")
              .join(".")
              .replace(/_/g, " ")
          : "";
        const msg = (item.msg || "Invalid value").replace(/^Value error,\s*/i, "");
        return field ? `${field}: ${msg}` : msg;
      })
      .join(" | ");
  }

  if (Array.isArray(obj.detail) && obj.detail.length > 0) {
    return obj.detail
      .map((item: ValidationItem) => {
        const field = Array.isArray(item.loc)
          ? item.loc.filter((p) => p !== "body").join(".").replace(/_/g, " ")
          : "";
        const msg = (item.msg || "Invalid value").replace(/^Value error,\s*/i, "");
        return field ? `${field}: ${msg}` : msg;
      })
      .join(" | ");
  }

  if (typeof obj.detail === "string" && obj.detail.trim()) return obj.detail;
  if (typeof obj.message === "string" && obj.message.trim()) return obj.message;
  return fallback;
}
