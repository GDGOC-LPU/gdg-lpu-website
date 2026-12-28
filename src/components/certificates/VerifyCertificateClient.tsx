"use client";

import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Search, ShieldAlert, XCircle } from "lucide-react";
import { CertificatePreview } from "@/components/certificates/CertificatePreview";
import type { CertificateRenderData } from "@/lib/certificateSvg";

interface PublicCertificate extends CertificateRenderData {
  recipient_email_masked?: string;
  issued_at?: string | null;
  revoked?: boolean;
  revoked_reason?: string | null;
}

interface VerifyResponse {
  valid: boolean;
  status: "valid" | "revoked" | "not_found";
  certificate_id: string;
  certificate: PublicCertificate | null;
}

export function VerifyCertificateClient({ data }: { data: VerifyResponse }) {
  const cert = data.certificate;
  const verifyUrl = `https://gdglpu.in/verify/${data.certificate_id}`;

  const linkedinShareUrl = cert
    ? `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(
        `I earned a ${cert.certificate_title || "Certificate of Participation"} for ${cert.event_title} with Google Developer Groups on Campus — Lovely Professional University (GDG LPU)!\n\nVerify my certificate (${data.certificate_id}): ${verifyUrl}\n\n#GDGLPU #GoogleDeveloperGroups #GDGOnCampus #LPU`
      )}`
    : "";

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#202124]">
      <header className="border-b border-[#E8EAED] bg-white print:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/brand/gdg-lpu-logo.png"
              alt="GDG LPU"
              width={180}
              height={40}
              style={{ width: "auto" }}
              className="h-8 object-contain"
            />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/verify"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] px-4 py-1.5 text-xs font-semibold text-[#5F6368] hover:text-[#202124]"
            >
              <Search className="h-3.5 w-3.5" />
              Verify Another
            </Link>
            <Link
              href="/"
              className="rounded-full bg-[#4285F4] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1967D2]"
            >
              GDG LPU Home
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-6">
        {data.status === "not_found" || !cert ? (
          <div className="rounded-3xl border border-[#EA4335]/30 bg-white p-8 text-center shadow-sm space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCE8E6] text-[#C5221F]">
              <XCircle className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-bold text-[#202124]">Certificate Not Found</h1>
            <p className="text-sm text-[#5F6368]">
              No certificate was found matching ID{" "}
              <code className="font-mono font-bold text-[#202124]">{data.certificate_id}</code>.
              Please check the ID and try again.
            </p>
            <Link
              href="/verify"
              className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#1967D2]"
            >
              Search Again
            </Link>
          </div>
        ) : (
          <>
            {/* Verification Status Banner */}
            <section
              className={`rounded-3xl border p-6 shadow-2xs print:hidden ${
                data.valid
                  ? "border-[#34A853]/30 bg-[#E6F4EA]/70"
                  : "border-[#EA4335]/30 bg-[#FCE8E6]/70"
              }`}
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white ${
                      data.valid ? "bg-[#34A853]" : "bg-[#C5221F]"
                    }`}
                  >
                    {data.valid ? (
                      <CheckCircle2 className="h-6 w-6" />
                    ) : (
                      <ShieldAlert className="h-6 w-6" />
                    )}
                  </div>
                  <div>
                    <p
                      className={`text-xs font-bold uppercase tracking-wider ${
                        data.valid ? "text-[#137333]" : "text-[#C5221F]"
                      }`}
                    >
                      {data.valid
                        ? "Verified Authentic GDG LPU Certificate"
                        : "Certificate Revoked"}
                    </p>
                    <h1 className="mt-0.5 text-xl font-bold text-[#202124]">
                      Issued to {cert.recipient_name}
                    </h1>
                    <p className="mt-1 text-xs text-[#3C4043]">
                      <strong>Event:</strong> {cert.event_title} · <strong>Date:</strong>{" "}
                      {cert.event_date} ({cert.start_time} – {cert.end_time}, {cert.hours})
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-[#5F6368]">
                      ID: {cert.certificate_id}
                      {cert.recipient_email_masked
                        ? ` · Recipient: ${cert.recipient_email_masked}`
                        : ""}
                    </p>
                  </div>
                </div>

                {data.valid && (
                  <a
                    href={linkedinShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0A66C2] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#004182]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Share on LinkedIn
                  </a>
                )}
              </div>
            </section>

            {/* Full SVG Certificate Preview & Download */}
            {data.valid && (
              <section className="rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-2xs print:border-0 print:p-0 print:shadow-none">
                <CertificatePreview certificate={cert} />
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
