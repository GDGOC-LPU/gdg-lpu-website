import { VerifyCertificateClient } from "@/components/certificates/VerifyCertificateClient";

export const dynamic = "force-dynamic";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";
const BACKEND_API_KEY = process.env.BACKEND_API_KEY || process.env.X_API_KEY || "";

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cleaned = decodeURIComponent(id).trim().toUpperCase();

  let data = {
    valid: false,
    status: "not_found" as const,
    certificate_id: cleaned,
    certificate: null,
  };

  try {
    const res = await fetch(
      `${BACKEND_API_URL}/certificates/verify/${encodeURIComponent(cleaned)}`,
      {
        headers: {
          ...(BACKEND_API_KEY ? { "X-API-KEY": BACKEND_API_KEY } : {}),
        },
        cache: "no-store",
      }
    );
    if (res.ok) {
      data = await res.json();
    }
  } catch {
    // fallback to not_found
  }

  return <VerifyCertificateClient data={data} />;
}
