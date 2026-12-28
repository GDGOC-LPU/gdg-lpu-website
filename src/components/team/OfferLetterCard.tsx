"use client";

import Image from "next/image";
import { useState } from "react";
import { Download, Globe, ImageDown, Mail } from "lucide-react";
import { downloadSignedNdaPng } from "@/lib/ndaImage";

interface OfferLetterCardProps {
  fullName: string;
  designation: string;
  departmentName: string;
  offerLetterId?: string | null;
  acceptedAt?: string | null;
  ndaSignatureName?: string | null;
  ndaSignatureDataUrl?: string | null;
}

export function OfferLetterCard({
  fullName,
  designation,
  departmentName,
  offerLetterId,
  acceptedAt,
  ndaSignatureName,
  ndaSignatureDataUrl,
}: OfferLetterCardProps) {
  const [orgSigMissing, setOrgSigMissing] = useState(false);

  const formattedDate = acceptedAt
    ? new Date(acceptedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

  return (
    <div className="space-y-4">
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 8mm;
          }
          body {
            background: #ffffff !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>

      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h3 className="text-base font-bold text-[#202124]">
            Official GDG LPU Offer Letter (A4)
          </h3>
          <p className="text-xs text-[#5F6368]">
            Use Download / Print PDF and choose &ldquo;Save as PDF&rdquo; (A4 paper size).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              downloadSignedNdaPng({
                fullName,
                designation,
                departmentName,
                offerLetterId,
                acceptedAt,
                ndaSignatureName,
                ndaSignatureDataUrl,
              })
            }
            className="inline-flex items-center gap-2 rounded-full border border-[#DADCE0] bg-white px-4 py-2 text-xs font-bold text-[#202124] hover:border-[#34A853]"
          >
            <ImageDown className="h-3.5 w-3.5 text-[#34A853]" />
            Download NDA (PNG)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-5 py-2 text-xs font-bold text-white hover:bg-[#1967D2]"
          >
            <Download className="h-3.5 w-3.5" />
            Download / Print A4 PDF
          </button>
        </div>
      </div>

      {/* A4 Sheet Container */}
      <div className="relative mx-auto w-full max-w-[210mm] min-h-[296mm] overflow-hidden rounded-2xl border border-[#E8EAED] bg-white p-8 shadow-sm sm:p-12 flex flex-col justify-between print:block print:min-h-0 print:h-auto print:overflow-visible print:rounded-none print:border-0 print:p-6 print:shadow-none">
        {/* Decorative GDG Corner Accents */}
        <div aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-32 w-8 rounded-bl-3xl bg-[#EA4335]/85" />
        <div aria-hidden="true" className="pointer-events-none absolute right-0 top-28 h-16 w-3 rounded-l-2xl bg-[#4285F4]/85" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-3 w-40 rounded-tr-full bg-[#34A853]/85" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-36 h-3 w-24 rounded-tr-full bg-[#FBBC04]/90" />

        <div>
          {/* Header: Single Official Logo + Contact Info */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#E8EAED] pb-5 pr-8 sm:flex-row sm:items-center sm:pr-10">
            <Image
              src="/brand/gdg-lpu-logo.png"
              alt="Google Developer Groups on Campus · Lovely Professional University"
              width={240}
              height={56}
              style={{ width: "auto" }}
              className="h-12 object-contain"
            />

            <div className="space-y-1 text-xs text-[#5F6368] sm:text-right">
              <p className="inline-flex items-center gap-1.5 sm:justify-end">
                <Mail className="h-3.5 w-3.5 text-[#4285F4]" />
                contact@gdglpu.in
              </p>
              <br />
              <p className="inline-flex items-center gap-1.5 sm:justify-end">
                <Globe className="h-3.5 w-3.5 text-[#34A853]" />
                https://gdglpu.in
              </p>
            </div>
          </div>

          {/* Title & Date */}
          <div className="mt-6 space-y-4 text-[13px] leading-relaxed text-[#202124] print:mt-4 print:space-y-3 print:text-[12px] print:leading-snug">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#4285F4]">
                Official Appointment &amp; Offer of Membership
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#202124]">
                Offer Letter — {designation}
              </h2>
              <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#5F6368]">
                <span>
                  <strong>Date:</strong> {formattedDate}
                </span>
                {offerLetterId && (
                  <span>
                    <strong>Reference ID:</strong>{" "}
                    <span className="font-mono font-semibold text-[#202124]">
                      {offerLetterId}
                    </span>
                  </span>
                )}
              </div>
            </div>

            <div>
              <p className="font-semibold">To,</p>
              <p className="text-base font-bold text-[#202124]">Dear {fullName},</p>
            </div>

            <p>
              We are delighted to offer you the position of{" "}
              <strong>
                {designation} — {departmentName || "GDG LPU"}
              </strong>{" "}
              at{" "}
              <strong>
                Google Developer Groups on Campus — Lovely Professional University (GDG LPU)
              </strong>
              , in recognition of your technical enthusiasm, leadership potential, and commitment to
              growing our campus developer ecosystem.
            </p>

            <div className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5F6368]">
                Role &amp; Key Responsibilities
              </p>
              <ul className="list-disc space-y-1.5 pl-5 text-[13px] text-[#3C4043]">
                <li>
                  Represent GDG on Campus LPU with professionalism, inclusivity, and adherence to
                  official GDG branding and community standards.
                </li>
                <li>
                  Collaborate with your department leads and fellow team members to plan, build,
                  and execute workshops, study jams, hackathons, and technical sessions.
                </li>
                <li>
                  Contribute actively to assigned deliverables, chapter meetings, and peer mentorship
                  initiatives throughout the academic term.
                </li>
              </ul>
            </div>

            <p>
              <strong>Terms, Confidentiality (NDA) &amp; Voluntary Nature:</strong> Your role with
              GDG LPU is a voluntary student community leadership position and does not constitute
              employment or agency with Google or Lovely Professional University. By accepting this
              offer and digitally signing the GDG LPU Non-Disclosure Agreement (NDA), you agree to
              protect confidential chapter data, uphold our Anti-Harassment Policy, and abide by the
              GDG LPU Code of Conduct.
            </p>

            <p>
              <strong>Recognition &amp; Growth:</strong> Active members who fulfill their chapter
              responsibilities in good standing are eligible for official GDG LPU tenure
              recognition, mentorship from industry/community peers, and hands-on leadership
              experience across campus-wide developer initiatives.
            </p>

            <p className="font-semibold">
              Congratulations on becoming part of GDG LPU! We look forward to building, learning,
              and innovating together.
            </p>
          </div>
        </div>

        {/* Dual Signature Footer */}
        <div className="mt-6 grid grid-cols-2 gap-6 border-t border-[#E8EAED] pt-5 break-inside-avoid print:mt-6 print:pt-4">
          <div>
            <p className="text-xs text-[#5F6368]">Issued on behalf of GDG LPU,</p>
            <div className="mt-3 flex h-16 items-end">
              {!orgSigMissing ? (
                <img
                  src="/brand/organizer-signature.png"
                  alt="GDG LPU Organizer Signature"
                  onError={() => setOrgSigMissing(true)}
                  className="max-h-14 w-auto object-contain"
                />
              ) : (
                <div className="border-b border-dashed border-[#DADCE0] pb-1 pr-10 text-xs italic text-[#80868B]">
                  Organizer Signature
                </div>
              )}
            </div>
            <p className="mt-2 text-sm font-bold text-[#202124]">
              GDG on Campus Organizer
            </p>
            <p className="text-xs text-[#5F6368]">
              Google Developer Groups on Campus · LPU
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-xs text-[#5F6368]">
              Offer &amp; NDA Digitally Signed by
            </p>
            <div className="mt-3 flex h-16 items-end sm:justify-end">
              {ndaSignatureDataUrl ? (
                <img
                  src={ndaSignatureDataUrl}
                  alt={`${ndaSignatureName || fullName} Signature`}
                  className="max-h-14 w-auto object-contain"
                />
              ) : (
                <span className="font-serif text-lg italic text-[#202124]">
                  {ndaSignatureName || fullName}
                </span>
              )}
            </div>
            <p className="mt-2 text-sm font-bold text-[#202124]">
              {ndaSignatureName || fullName}
            </p>
            <p className="text-xs text-[#137333] font-semibold">
              ✓ Accepted &amp; NDA Executed ({formattedDate})
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
