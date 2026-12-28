"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, ExternalLink, RefreshCw, Share2 } from "lucide-react";
import Lanyard from "./Lanyard";

interface TeamIdCardProps {
  fullName: string;
  designation: string;
  departmentName: string;
  universityName: string;
  gdgId: string;
  avatarUrl?: string | null;
  linkedinUrl?: string | null;
}

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function downloadDataUrl(dataUrl: string, fileName: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = fileName;
  a.click();
}

export function TeamIdCardSection({
  fullName,
  designation,
  departmentName,
  universityName,
  gdgId,
  avatarUrl,
  linkedinUrl,
}: TeamIdCardProps) {
  const [frontImage, setFrontImage] = useState<string | undefined>(undefined);
  const [backImage, setBackImage] = useState<string | undefined>(undefined);
  const [linkedinPostImage, setLinkedinPostImage] = useState<string | undefined>(undefined);
  const [generating, setGenerating] = useState(true);
  const [linkedinNotice, setLinkedinNotice] = useState<string | null>(null);

  const scanTarget =
    linkedinUrl && linkedinUrl.trim().startsWith("http")
      ? linkedinUrl.trim()
      : "https://www.linkedin.com/company/gdgoclpu/";

  useEffect(() => {
    let active = true;

    async function renderCards() {
      setGenerating(true);
      const W = 1024;
      const H = 1440;

      const [logoImg, avatarImg, qrDataUrl] = await Promise.all([
        loadImg("/brand/gdg-lpu-logo.png"),
        avatarUrl ? loadImg(avatarUrl) : Promise.resolve(null),
        QRCode.toDataURL(scanTarget, {
          width: 440,
          margin: 1,
          color: { dark: "#202124", light: "#FFFFFF" },
        }),
      ]);
      const qrImg = await loadImg(qrDataUrl);

      // 1. FRONT CARD (1024x1440)
      const fc = document.createElement("canvas");
      fc.width = W;
      fc.height = H;
      const fctx = fc.getContext("2d");
      if (fctx) {
        fctx.fillStyle = "#FFFFFF";
        fctx.fillRect(0, 0, W, H);

        // GDG 4-color top bar (leaving lanyard slot room at top)
        const colors = ["#4285F4", "#EA4335", "#FBBC04", "#34A853"];
        colors.forEach((c, idx) => {
          fctx.fillStyle = c;
          fctx.fillRect((W / 4) * idx, 0, W / 4 + 1, 22);
        });

        // Subtle dot pattern background
        fctx.fillStyle = "rgba(66, 133, 244, 0.05)";
        for (let y = 160; y < H - 140; y += 44) {
          for (let x = 56; x < W - 56; x += 44) {
            fctx.beginPath();
            fctx.arc(x, y, 2.5, 0, Math.PI * 2);
            fctx.fill();
          }
        }

        // GDG LPU logo
        if (logoImg) {
          const maxLogoW = 540;
          const ratio = Math.min(maxLogoW / logoImg.width, 130 / logoImg.height);
          const lw = logoImg.width * ratio;
          const lh = logoImg.height * ratio;
          fctx.drawImage(logoImg, (W - lw) / 2, 165, lw, lh);
        }

        // Avatar circle
        const cx = W / 2;
        const cy = 530;
        const r = 185;
        fctx.save();
        fctx.beginPath();
        fctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
        fctx.fillStyle = "#E8F0FE";
        fctx.fill();
        fctx.beginPath();
        fctx.arc(cx, cy, r, 0, Math.PI * 2);
        fctx.clip();
        if (avatarImg) {
          const sc = Math.max((r * 2) / avatarImg.width, (r * 2) / avatarImg.height);
          const dw = avatarImg.width * sc;
          const dh = avatarImg.height * sc;
          fctx.drawImage(avatarImg, cx - dw / 2, cy - dh / 2, dw, dh);
        } else {
          fctx.fillStyle = "#4285F4";
          fctx.fillRect(cx - r, cy - r, r * 2, r * 2);
          fctx.fillStyle = "#FFFFFF";
          fctx.font = "bold 120px sans-serif";
          fctx.textAlign = "center";
          fctx.textBaseline = "middle";
          fctx.fillText(fullName.slice(0, 2).toUpperCase(), cx, cy);
        }
        fctx.restore();

        // Name
        fctx.fillStyle = "#202124";
        fctx.font = "bold 62px sans-serif";
        fctx.textAlign = "center";
        fctx.fillText(fullName, cx, 810, W - 110);

        // Role pill
        fctx.fillStyle = "#E8F0FE";
        const roleText = designation || "Team Member";
        fctx.font = "bold 34px sans-serif";
        const roleW = Math.min(W - 140, Math.max(320, fctx.measureText(roleText).width + 88));
        fctx.beginPath();
        fctx.roundRect(cx - roleW / 2, 855, roleW, 68, 34);
        fctx.fill();
        fctx.fillStyle = "#1967D2";
        fctx.fillText(roleText, cx, 901, W - 160);

        // Department & University
        fctx.fillStyle = "#34A853";
        fctx.font = "bold 34px sans-serif";
        fctx.fillText(departmentName || "GDG LPU Team", cx, 985, W - 120);

        fctx.fillStyle = "#5F6368";
        fctx.font = "600 28px sans-serif";
        fctx.fillText(universityName || "Lovely Professional University", cx, 1045, W - 120);

        // Bottom GDG ID bar
        fctx.fillStyle = "#F8F9FA";
        fctx.fillRect(0, H - 220, W, 220);
        fctx.fillStyle = "#E8EAED";
        fctx.fillRect(0, H - 220, W, 3);

        fctx.fillStyle = "#5F6368";
        fctx.font = "bold 24px sans-serif";
        fctx.fillText("OFFICIAL GDG LPU ID", cx, H - 150);

        fctx.fillStyle = "#202124";
        fctx.font = "bold 46px monospace";
        fctx.fillText(gdgId, cx, H - 85);
      }

      // 2. BACK CARD (1024x1440) - Scannable LinkedIn QR
      const bc = document.createElement("canvas");
      bc.width = W;
      bc.height = H;
      const bctx = bc.getContext("2d");
      if (bctx) {
        bctx.fillStyle = "#202124";
        bctx.fillRect(0, 0, W, H);

        const colors = ["#4285F4", "#EA4335", "#FBBC04", "#34A853"];
        colors.forEach((c, idx) => {
          bctx.fillStyle = c;
          bctx.fillRect((W / 4) * idx, 0, W / 4 + 1, 22);
        });

        bctx.fillStyle = "#FFFFFF";
        bctx.font = "bold 42px sans-serif";
        bctx.textAlign = "center";
        bctx.fillText("Google Developer Groups", W / 2, 220);
        bctx.fillStyle = "#9AA0A6";
        bctx.font = "600 28px sans-serif";
        bctx.fillText("On Campus · Lovely Professional University", W / 2, 272);

        // White QR Card
        bctx.fillStyle = "#FFFFFF";
        bctx.beginPath();
        bctx.roundRect(W / 2 - 250, 370, 500, 500, 36);
        bctx.fill();

        if (qrImg) {
          bctx.drawImage(qrImg, W / 2 - 215, 405, 430, 430);
        }

        bctx.fillStyle = "#FFFFFF";
        bctx.font = "bold 34px sans-serif";
        bctx.fillText("Scan to Connect on LinkedIn", W / 2, 955);

        bctx.fillStyle = "#8AB4F8";
        bctx.font = "500 24px sans-serif";
        const shortLi = scanTarget.replace(/^https?:\/\/(www\.)?/, "");
        bctx.fillText(shortLi, W / 2, 1005, W - 140);

        bctx.fillStyle = "#9AA0A6";
        bctx.font = "bold 26px monospace";
        bctx.fillText(gdgId, W / 2, H - 150);

        bctx.fillStyle = "#E8EAED";
        bctx.font = "600 26px sans-serif";
        bctx.fillText("gdglpu.in  ·  contact@gdglpu.in", W / 2, H - 90);
      }

      // 3. LINKEDIN POST SHARE CARD (1200x1200)
      const lc = document.createElement("canvas");
      lc.width = 1200;
      lc.height = 1200;
      const lctx = lc.getContext("2d");
      if (lctx) {
        lctx.fillStyle = "#F8F9FA";
        lctx.fillRect(0, 0, 1200, 1200);

        // Left side copy + Right side ID Card
        lctx.fillStyle = "#4285F4";
        lctx.fillRect(0, 0, 1200, 18);

        if (logoImg) {
          const r = Math.min(380 / logoImg.width, 90 / logoImg.height);
          lctx.drawImage(logoImg, 72, 72, logoImg.width * r, logoImg.height * r);
        }

        lctx.fillStyle = "#1967D2";
        lctx.font = "bold 26px sans-serif";
        lctx.textAlign = "left";
        lctx.fillText("NEW TEAM APPOINTMENT", 72, 240);

        lctx.fillStyle = "#202124";
        lctx.font = "bold 56px sans-serif";
        lctx.fillText("Officially part of", 72, 320);
        lctx.fillText("GDG on Campus", 72, 390);
        lctx.fillText("LPU!", 72, 460);

        lctx.fillStyle = "#5F6368";
        lctx.font = "600 30px sans-serif";
        lctx.fillText(fullName, 72, 560, 500);
        lctx.fillStyle = "#34A853";
        lctx.font = "bold 32px sans-serif";
        lctx.fillText(designation || "Team Member", 72, 610, 500);
        lctx.fillStyle = "#5F6368";
        lctx.font = "600 26px sans-serif";
        lctx.fillText(departmentName || "GDG LPU", 72, 655, 500);

        lctx.fillStyle = "#202124";
        lctx.font = "bold 26px monospace";
        lctx.fillText(`ID: ${gdgId}`, 72, 740);

        lctx.fillStyle = "#4285F4";
        lctx.font = "bold 26px sans-serif";
        lctx.fillText("Learn. Build. Connect. Innovate.", 72, 1080);
        lctx.fillStyle = "#5F6368";
        lctx.font = "500 24px sans-serif";
        lctx.fillText("gdglpu.in", 72, 1122);

        // Draw front card preview tilted slightly on the right
        lctx.save();
        lctx.translate(880, 610);
        lctx.rotate(0.03);
        lctx.shadowColor = "rgba(0,0,0,0.18)";
        lctx.shadowBlur = 40;
        lctx.shadowOffsetY = 18;
        lctx.drawImage(fc, -255, -360, 510, 720);
        lctx.restore();
      }

      if (!active) return;
      setFrontImage(fc.toDataURL("image/png"));
      setBackImage(bc.toDataURL("image/png"));
      setLinkedinPostImage(lc.toDataURL("image/png"));
      setGenerating(false);
    }

    void renderCards();
    return () => {
      active = false;
    };
  }, [fullName, designation, departmentName, universityName, gdgId, avatarUrl, scanTarget]);

  return (
    <section className="rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-2xs sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8EAED] pb-4">
        <div>
          <span className="inline-flex items-center rounded-full bg-[#E8F0FE] px-3 py-1 text-[11px] font-bold text-[#1967D2]">
            {gdgId}
          </span>
          <h2 className="mt-2 text-lg font-bold text-[#202124]">
            Your Official GDG LPU 3D ID Card
          </h2>
          <p className="text-xs text-[#5F6368]">
            Drag to swing or click the card to flip it and scan your LinkedIn QR code on the back.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {frontImage && (
            <button
              type="button"
              onClick={() => downloadDataUrl(frontImage, `${gdgId}-id-front.png`)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-4 py-2 text-xs font-bold text-[#202124] hover:border-[#4285F4]"
            >
              <Download className="h-3.5 w-3.5" />
              Front PNG
            </button>
          )}
          {backImage && (
            <button
              type="button"
              onClick={() => downloadDataUrl(backImage, `${gdgId}-id-back.png`)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-4 py-2 text-xs font-bold text-[#202124] hover:border-[#4285F4]"
            >
              <Download className="h-3.5 w-3.5" />
              Back QR PNG
            </button>
          )}
          {linkedinPostImage && (
            <>
              <button
                type="button"
                onClick={() => downloadDataUrl(linkedinPostImage, `${gdgId}-linkedin-post.png`)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] bg-white px-4 py-2 text-xs font-bold text-[#202124] hover:border-[#0A66C2]"
              >
                <Share2 className="h-3.5 w-3.5 text-[#0A66C2]" />
                Download LinkedIn Post
              </button>
              <button
                type="button"
                onClick={async () => {
                  const postText = `Excited to share that I am part of Google Developer Groups on Campus — Lovely Professional University (GDG LPU) as ${designation}${departmentName ? ` (${departmentName})` : ""}! 🚀\n\nOfficial GDG ID: ${gdgId}\nLooking forward to building, learning, and innovating with the community at https://gdglpu.in\n\n#GDGLPU #GoogleDeveloperGroups #GDGOnCampus #LPU #TechCommunity`;
                  try {
                    if (linkedinPostImage && navigator.clipboard && "ClipboardItem" in window) {
                      const res = await fetch(linkedinPostImage);
                      const blob = await res.blob();
                      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
                      setLinkedinNotice("Post image copied to clipboard! Press Ctrl+V / Cmd+V in LinkedIn to attach it, review, and click Post.");
                      setTimeout(() => setLinkedinNotice(null), 7000);
                    }
                  } catch {
                    setLinkedinNotice("LinkedIn opened! Use 'Download LinkedIn Post' if your browser blocks clipboard image copy.");
                    setTimeout(() => setLinkedinNotice(null), 6000);
                  }
                  window.open(
                    `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(postText)}`,
                    "_blank",
                    "noopener,noreferrer"
                  );
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0A66C2] px-4 py-2 text-xs font-bold text-white hover:bg-[#004182]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Post on LinkedIn
              </button>
            </>
          )}
        </div>
      </div>

      {linkedinNotice && (
        <div className="mt-3 rounded-2xl border border-[#0A66C2]/30 bg-[#E8F0FE] px-4 py-2.5 text-xs font-semibold text-[#1967D2]">
          {linkedinNotice}
        </div>
      )}

      <div className="mt-4 grid gap-6 lg:grid-cols-12 lg:items-center">
        <div className="relative h-[540px] w-full overflow-hidden rounded-2xl border border-[#E8EAED] bg-gradient-to-b from-[#F8F9FA] to-[#EEF2F6] lg:col-span-8">
          {generating ? (
            <div className="flex h-full items-center justify-center gap-2 text-xs font-semibold text-[#5F6368]">
              <RefreshCw className="h-4 w-4 animate-spin text-[#4285F4]" />
              Generating your 3D GDG LPU ID Card...
            </div>
          ) : (
            <Lanyard
              frontImage={frontImage}
              backImage={backImage}
              strapImage={undefined}
              style={undefined}
              orientation="portrait"
              finish="glossy"
              cardColor="#ffffff"
              strapColor="#202124"
              metal="silver"
              size={0.62}
            />
          )}
        </div>

        <div className="space-y-4 lg:col-span-4 text-xs">
          <div className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-4 space-y-2">
            <p className="font-bold text-[#202124]">ID Card Details</p>
            <p><span className="text-[#5F6368]">Name:</span> <strong>{fullName}</strong></p>
            <p><span className="text-[#5F6368]">Role:</span> <strong>{designation}</strong></p>
            <p><span className="text-[#5F6368]">Team:</span> <strong>{departmentName}</strong></p>
            <p><span className="text-[#5F6368]">University:</span> <strong>{universityName}</strong></p>
            <p><span className="text-[#5F6368]">GDG ID:</span> <strong className="font-mono text-[#1967D2]">{gdgId}</strong></p>
          </div>

          <div className="rounded-2xl border border-[#0A66C2]/25 bg-[#E8F0FE]/60 p-4 space-y-1.5">
            <p className="font-bold text-[#0A66C2]">LinkedIn QR Code</p>
            <p className="text-[#3C4043] break-all">
              Back QR scans to: <strong>{scanTarget}</strong>
            </p>
            {!linkedinUrl && (
              <p className="text-[#B06000]">
                Tip: Add your personal LinkedIn URL under <strong>Profile Details</strong> to link the QR directly to your profile.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
