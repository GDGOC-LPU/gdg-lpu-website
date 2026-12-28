import QRCode from "qrcode";

export interface CertificateRenderData {
  certificate_id: string;
  certificate_title?: string | null;
  template_theme?: "light" | "dark" | string | null;
  recipient_name: string;
  event_title: string;
  event_date: string;
  start_time: string;
  end_time: string;
  hours: string;
  issuer_name_role?: string | null;
  include_signature?: boolean;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapLines(text: string, maxCharsPerLine: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const next = current ? `${current} ${w}` : w;
    if (next.length > maxCharsPerLine && current) {
      lines.push(current);
      current = w;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function fetchAsDataUrl(path: string): Promise<string | null> {
  try {
    const res = await fetch(path);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function buildCertificateSvgString(
  cert: CertificateRenderData,
  origin?: string
): Promise<string> {
  const isDark = cert.template_theme === "dark";
  const bgHex = isDark ? "#1e1e1e" : "#f0f0f0";
  const titleColor = isDark ? "#FFFFFF" : "#202124";
  const bodyColor = isDark ? "#E8EAED" : "#202124";
  const mutedColor = isDark ? "#9AA0A6" : "#5F6368";
  const accentBlue = isDark ? "#8AB4F8" : "#1A73E8";
  const lineColor = isDark ? "#E8EAED" : "#202124";

  const baseOrigin =
    origin ||
    (typeof window !== "undefined" ? window.location.origin : "https://www.gdglpu.in");

  const templatePath = isDark
    ? "/brand/certificates/template-dark.png"
    : "/brand/certificates/template-light.png";
  const templateDataUrl = await fetchAsDataUrl(templatePath);
  const templateHref = templateDataUrl || `${baseOrigin}${templatePath}`;

  const orgSigDataUrl =
    cert.include_signature !== false
      ? await fetchAsDataUrl("/brand/organizer-signature.png")
      : null;

  const verifyUrl = `https://gdglpu.in/verify/${cert.certificate_id}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    width: 240,
    margin: 1,
    color: {
      dark: isDark ? "#FFFFFF" : "#202124",
      light: isDark ? "#1e1e1e" : "#f0f0f0",
    },
  });

  const certTitle = (cert.certificate_title || "Certificate of Participation").trim();
  const recipient = (cert.recipient_name || "Participant").trim();
  const issuer = (cert.issuer_name_role || "Paramjit Singh · GDG On Campus Organizer").trim();

  const bodyText = `has successfully attended and contributed to ${cert.event_title} on ${cert.event_date}, from ${cert.start_time} to ${cert.end_time}, totaling ${cert.hours} of professional development. Hosted by Google Developer Groups at Lovely Professional University.`;
  const bodyLines = wrapLines(bodyText, 54);

  const bodyTspans = bodyLines
    .map(
      (line, idx) =>
        `<tspan x="122" dy="${idx === 0 ? 0 : 48}">${escapeXml(line)}</tspan>`
    )
    .join("");

  // Mask baked-in title & left placeholder text seamlessly using the exact template bg color
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="2112" height="1632" viewBox="0 0 2112 1632">
  <image href="${templateHref}" x="0" y="0" width="2112" height="1632" preserveAspectRatio="none" />

  <!-- Mask placeholder title & text areas -->
  <rect x="110" y="170" width="1280" height="150" fill="${bgHex}" />
  <rect x="110" y="640" width="1040" height="870" fill="${bgHex}" />

  <!-- Customizable Certificate Title -->
  <text x="122" y="275" fill="${titleColor}" font-family="'Google Sans', 'Plus Jakarta Sans', 'Inter', Arial, sans-serif" font-size="88" font-weight="700" letter-spacing="-1">${escapeXml(certTitle)}</text>

  <!-- Recipient Name -->
  <text x="122" y="730" fill="${titleColor}" font-family="'Google Sans', 'Plus Jakarta Sans', 'Inter', Arial, sans-serif" font-size="68" font-weight="700">${escapeXml(recipient)}</text>

  <!-- Event Details Paragraph -->
  <text x="122" y="835" fill="${bodyColor}" font-family="'Google Sans', 'Inter', Arial, sans-serif" font-size="34" font-weight="400">${bodyTspans}</text>

  <!-- Optional Organizer Signature -->
  ${
    orgSigDataUrl
      ? `<image href="${orgSigDataUrl}" x="122" y="1215" width="240" height="90" preserveAspectRatio="xMinYMid meet" />`
      : ""
  }

  <!-- Signature Line & Issuer -->
  <line x1="122" y1="1320" x2="695" y2="1320" stroke="${lineColor}" stroke-width="3.5" />
  <text x="122" y="1378" fill="${accentBlue}" font-family="'Google Sans', 'Inter', Arial, sans-serif" font-size="34" font-weight="600">${escapeXml(issuer)}</text>

  <!-- Verification ID & QR Code -->
  <text x="122" y="1445" fill="${mutedColor}" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="24" font-weight="600">Certificate ID: ${escapeXml(cert.certificate_id)}</text>
  <text x="122" y="1482" fill="${mutedColor}" font-family="'Google Sans', 'Inter', Arial, sans-serif" font-size="22">Verify at: https://gdglpu.in/verify/${escapeXml(cert.certificate_id)}</text>

  <image href="${qrDataUrl}" x="920" y="1275" width="175" height="175" />
  <text x="1007" y="1475" text-anchor="middle" fill="${mutedColor}" font-family="'Google Sans', 'Inter', Arial, sans-serif" font-size="18" font-weight="600">SCAN TO VERIFY</text>
</svg>`;
}

export function downloadSvgFile(svgString: string, fileName: string) {
  const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadPngFromSvg(svgString: string, fileName: string) {
  const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);
  try {
    const img = await new Promise<HTMLImageElement | null>((resolve) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => resolve(null);
      i.src = url;
    });
    if (!img) return;
    const canvas = document.createElement("canvas");
    canvas.width = 2112;
    canvas.height = 1632;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, 2112, 1632);
    const pngUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = pngUrl;
    a.download = fileName;
    a.click();
  } finally {
    URL.revokeObjectURL(url);
  }
}
