import { GDG_NDA_RULES } from "@/lib/gdgLegal";

interface NdaImageOptions {
  fullName: string;
  designation: string;
  departmentName: string;
  offerLetterId?: string | null;
  acceptedAt?: string | null;
  ndaSignatureName?: string | null;
  ndaSignatureDataUrl?: string | null;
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

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(" ");
  let line = "";
  let curY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

export async function downloadSignedNdaPng(opts: NdaImageOptions) {
  const W = 1240;
  const H = 1754;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // White A4 sheet
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, W, H);

  // Decorative GDG accents
  ctx.fillStyle = "#EA4335";
  ctx.fillRect(W - 36, 0, 36, 190);
  ctx.fillStyle = "#4285F4";
  ctx.fillRect(W - 14, 170, 14, 100);
  ctx.fillStyle = "#34A853";
  ctx.fillRect(0, H - 14, 240, 14);
  ctx.fillStyle = "#FBBC04";
  ctx.fillRect(220, H - 14, 140, 14);

  const padX = 96;
  const contentW = W - padX * 2;

  // Header Logo
  const logo = await loadImg("/brand/gdg-lpu-logo.png");
  if (logo) {
    const lh = 64;
    const lw = (logo.width / logo.height) * lh;
    ctx.drawImage(logo, padX, 76, lw, lh);
  } else {
    ctx.fillStyle = "#202124";
    ctx.font = "700 28px system-ui, sans-serif";
    ctx.fillText("Google Developer Groups · On Campus LPU", padX, 115);
  }

  ctx.textAlign = "right";
  ctx.fillStyle = "#5F6368";
  ctx.font = "500 20px system-ui, sans-serif";
  ctx.fillText("contact@gdglpu.in", W - padX, 98);
  ctx.fillText("https://gdglpu.in", W - padX, 128);
  ctx.textAlign = "left";

  // Header divider
  ctx.strokeStyle = "#E8EAED";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, 172);
  ctx.lineTo(W - padX, 172);
  ctx.stroke();

  // Title
  ctx.fillStyle = "#4285F4";
  ctx.font = "700 18px system-ui, sans-serif";
  ctx.fillText("OFFICIAL CHAPTER CONFIDENTIALITY AGREEMENT", padX, 232);

  ctx.fillStyle = "#202124";
  ctx.font = "800 42px system-ui, sans-serif";
  ctx.fillText("Non-Disclosure Agreement (NDA)", padX, 288);

  const formattedDate = opts.acceptedAt
    ? new Date(opts.acceptedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

  ctx.fillStyle = "#5F6368";
  ctx.font = "500 22px system-ui, sans-serif";
  ctx.fillText(
    `Date: ${formattedDate}${opts.offerLetterId ? `    |    Reference ID: ${opts.offerLetterId}` : ""}`,
    padX,
    334
  );

  // Signatory Info Card
  ctx.fillStyle = "#F8F9FA";
  ctx.fillRect(padX, 376, contentW, 136);
  ctx.strokeStyle = "#E8EAED";
  ctx.lineWidth = 2;
  ctx.strokeRect(padX, 376, contentW, 136);

  ctx.fillStyle = "#5F6368";
  ctx.font = "700 18px system-ui, sans-serif";
  ctx.fillText("TEAM MEMBER / SIGNATORY", padX + 28, 416);

  ctx.fillStyle = "#202124";
  ctx.font = "800 30px system-ui, sans-serif";
  ctx.fillText(opts.fullName, padX + 28, 456);

  ctx.fillStyle = "#1967D2";
  ctx.font = "600 22px system-ui, sans-serif";
  ctx.fillText(`${opts.designation} — ${opts.departmentName || "GDG LPU"}`, padX + 28, 490);

  // Intro paragraph
  let y = 576;
  ctx.fillStyle = "#202124";
  ctx.font = "500 23px system-ui, sans-serif";
  y = wrapText(
    ctx,
    `This Non-Disclosure Agreement ("Agreement") is entered into by ${opts.fullName} upon joining Google Developer Groups on Campus — Lovely Professional University (GDG LPU). By digitally signing below, the signatory agrees to strictly abide by the following confidentiality and intellectual property obligations:`,
    padX,
    y,
    contentW,
    36
  );

  y += 28;
  ctx.fillStyle = "#202124";
  ctx.font = "700 24px system-ui, sans-serif";
  ctx.fillText("Confidentiality & Chapter Rules", padX, y);
  y += 42;

  for (let i = 0; i < GDG_NDA_RULES.length; i++) {
    ctx.fillStyle = "#34A853";
    ctx.beginPath();
    ctx.arc(padX + 12, y - 8, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#202124";
    ctx.font = "600 22px system-ui, sans-serif";
    y = wrapText(ctx, GDG_NDA_RULES[i], padX + 36, y, contentW - 36, 34);
    y += 18;
  }

  // Signatures section at bottom
  const sigTop = Math.max(y + 40, H - 350);
  ctx.strokeStyle = "#E8EAED";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, sigTop);
  ctx.lineTo(W - padX, sigTop);
  ctx.stroke();

  // Left: Organizer signature
  const orgSig = await loadImg("/brand/organizer-signature.png");
  if (orgSig) {
    const sh = 76;
    const sw = (orgSig.width / orgSig.height) * sh;
    ctx.drawImage(orgSig, padX, sigTop + 32, sw, sh);
  }
  ctx.strokeStyle = "#DADCE0";
  ctx.beginPath();
  ctx.moveTo(padX, sigTop + 122);
  ctx.lineTo(padX + 380, sigTop + 122);
  ctx.stroke();

  ctx.fillStyle = "#202124";
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.fillText("Paramjit Singh", padX, sigTop + 156);
  ctx.fillStyle = "#5F6368";
  ctx.font = "500 19px system-ui, sans-serif";
  ctx.fillText("GDG On Campus Organizer, LPU", padX, sigTop + 186);

  // Right: Member digital signature
  const rightX = W - padX - 380;
  if (opts.ndaSignatureDataUrl) {
    const memSig = await loadImg(opts.ndaSignatureDataUrl);
    if (memSig) {
      const sh = 76;
      const sw = Math.min(340, (memSig.width / memSig.height) * sh);
      ctx.drawImage(memSig, rightX, sigTop + 32, sw, sh);
    }
  }
  ctx.strokeStyle = "#DADCE0";
  ctx.beginPath();
  ctx.moveTo(rightX, sigTop + 122);
  ctx.lineTo(W - padX, sigTop + 122);
  ctx.stroke();

  ctx.fillStyle = "#202124";
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.fillText(opts.ndaSignatureName || opts.fullName, rightX, sigTop + 156);
  ctx.fillStyle = "#5F6368";
  ctx.font = "500 19px system-ui, sans-serif";
  ctx.fillText(`Digitally Signed · ${formattedDate}`, rightX, sigTop + 186);

  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `${opts.offerLetterId || "GDGLPU"}-signed-nda.png`;
  link.click();
}
