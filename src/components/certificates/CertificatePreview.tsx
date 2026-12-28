"use client";

import { useEffect, useState } from "react";
import { Download, FileCode2, Printer, RefreshCw } from "lucide-react";
import {
  buildCertificateSvgString,
  downloadPngFromSvg,
  downloadSvgFile,
  type CertificateRenderData,
} from "@/lib/certificateSvg";

interface CertificatePreviewProps {
  certificate: CertificateRenderData;
  showDownloads?: boolean;
}

export function CertificatePreview({
  certificate,
  showDownloads = true,
}: CertificatePreviewProps) {
  const [svgMarkup, setSvgMarkup] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    buildCertificateSvgString(certificate)
      .then((svg) => {
        if (active) setSvgMarkup(svg);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [
    certificate.certificate_id,
    certificate.certificate_title,
    certificate.template_theme,
    certificate.recipient_name,
    certificate.event_title,
    certificate.event_date,
    certificate.start_time,
    certificate.end_time,
    certificate.hours,
    certificate.issuer_name_role,
    certificate.include_signature,
  ]);

  const svgDataUrl = svgMarkup
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`
    : "";

  return (
    <div className="space-y-4">
      {showDownloads && (
        <div className="flex flex-wrap items-center justify-end gap-2 print:hidden">
          <button
            type="button"
            disabled={!svgMarkup}
            onClick={() =>
              downloadSvgFile(svgMarkup, `${certificate.certificate_id}.svg`)
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-4 py-2 text-xs font-bold text-[#202124] hover:border-[#4285F4] disabled:opacity-50"
          >
            <FileCode2 className="h-3.5 w-3.5 text-[#4285F4]" />
            Download SVG
          </button>
          <button
            type="button"
            disabled={!svgMarkup}
            onClick={() =>
              downloadPngFromSvg(svgMarkup, `${certificate.certificate_id}.png`)
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-[#4285F4] px-4 py-2 text-xs font-bold text-white hover:bg-[#1967D2] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Download PNG
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-4 py-2 text-xs font-bold text-[#202124] hover:border-[#34A853]"
          >
            <Printer className="h-3.5 w-3.5 text-[#34A853]" />
            Print / PDF
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] shadow-sm print:border-0 print:shadow-none">
        {loading || !svgDataUrl ? (
          <div className="flex aspect-[2112/1632] w-full items-center justify-center gap-2 text-xs font-semibold text-[#5F6368]">
            <RefreshCw className="h-4 w-4 animate-spin text-[#4285F4]" />
            Rendering SVG certificate...
          </div>
        ) : (
          <img
            src={svgDataUrl}
            alt={`Certificate ${certificate.certificate_id} for ${certificate.recipient_name}`}
            className="block h-auto w-full"
          />
        )}
      </div>
    </div>
  );
}
