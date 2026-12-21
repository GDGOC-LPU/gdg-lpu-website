"use client";

import { useRef, useState } from "react";
import { Check, Crop, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

interface BannerCropperProps {
  imageSrc: string;
  fileName: string;
  onConfirm: (croppedFile: File, previewUrl: string) => void;
  onCancel: () => void;
}

const ASPECT_OPTIONS = [
  { label: "21:9 (Event Detail)", value: 21 / 9, width: 1470, height: 630 },
  { label: "16:9 (Wide Card)", value: 16 / 9, width: 1280, height: 720 },
  { label: "16:10 (Balanced)", value: 16 / 10, width: 1280, height: 800 },
];

export function BannerCropper({
  imageSrc,
  fileName,
  onConfirm,
  onCancel,
}: BannerCropperProps) {
  const [aspectIdx, setAspectIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);

  const aspect = ASPECT_OPTIONS[aspectIdx];

  function handlePointerDown(e: React.PointerEvent) {
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!dragging || !dragStart.current) return;
    setOffset({
      x: dragStart.current.ox + (e.clientX - dragStart.current.x),
      y: dragStart.current.oy + (e.clientY - dragStart.current.y),
    });
  }

  function handlePointerUp(e: React.PointerEvent) {
    setDragging(false);
    dragStart.current = null;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
  }

  function handleReset() {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }

  function handleApply() {
    const img = imgRef.current;
    const frame = frameRef.current;
    if (!img || !frame) return;

    const frameRect = frame.getBoundingClientRect();
    const canvas = document.createElement("canvas");
    canvas.width = aspect.width;
    canvas.height = aspect.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#F8F9FA";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const frameRatio = frameRect.width / frameRect.height;

    let baseDrawW: number;
    let baseDrawH: number;
    if (imgRatio > frameRatio) {
      baseDrawH = frameRect.height;
      baseDrawW = baseDrawH * imgRatio;
    } else {
      baseDrawW = frameRect.width;
      baseDrawH = baseDrawW / imgRatio;
    }

    const scaleX = canvas.width / frameRect.width;
    const scaleY = canvas.height / frameRect.height;

    const drawW = baseDrawW * zoom * scaleX;
    const drawH = baseDrawH * zoom * scaleY;
    const centerX = canvas.width / 2 + offset.x * scaleX;
    const centerY = canvas.height / 2 + offset.y * scaleY;

    ctx.drawImage(img, centerX - drawW / 2, centerY - drawH / 2, drawW, drawH);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const cleanName = fileName.replace(/\.[^.]+$/, "") || "event-banner";
        const file = new File([blob], `${cleanName}-cropped.png`, { type: "image/png" });
        const preview = URL.createObjectURL(blob);
        onConfirm(file, preview);
      },
      "image/png",
      0.92
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[#4285F4]/40 bg-[#F8F9FA] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Crop className="h-4 w-4 text-[#4285F4]" />
          <span className="text-xs font-bold text-[#202124]">
            Adjust & Crop Event Banner (drag to reposition)
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ASPECT_OPTIONS.map((opt, idx) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => {
                setAspectIdx(idx);
                handleReset();
              }}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                aspectIdx === idx
                  ? "bg-[#4285F4] text-white"
                  : "border border-[#DADCE0] bg-white text-[#5F6368] hover:border-[#4285F4]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[#4285F4]/25 bg-[#E8F0FE]/60 px-3 py-2 text-[11px] text-[#1967D2]">
        <strong>Recommended dimensions:</strong> 1470×630 (21:9) or 1280×720 (16:9). Keep faces, titles, and logos inside the inner dashed safe area so mobile (4:3) and desktop (21:9) crops do not clip them.
      </div>

      <div
        ref={frameRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={{ aspectRatio: String(aspect.value) }}
        className="relative w-full cursor-grab overflow-hidden rounded-xl border-2 border-dashed border-[#4285F4] bg-white active:cursor-grabbing touch-none select-none"
      >
        <img
          ref={imgRef}
          src={imageSrc}
          alt="Crop source"
          draggable={false}
          style={{
            transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${zoom})`,
          }}
          className="pointer-events-none absolute left-1/2 top-1/2 h-full w-auto max-w-none min-w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[12%] inset-y-[10%] rounded-lg border border-dashed border-white/80 shadow-[0_0_0_9999px_rgba(32,33,36,0.12)]"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ZoomOut className="h-4 w-4 text-[#5F6368]" />
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Zoom"
            className="w-32 accent-[#4285F4]"
          />
          <ZoomIn className="h-4 w-4 text-[#5F6368]" />
          <span className="text-xs font-semibold text-[#5F6368]">{zoom.toFixed(2)}x</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-full border border-[#DADCE0] bg-white px-3.5 py-1.5 text-xs font-bold text-[#5F6368] hover:text-[#202124]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Crop
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-[#DADCE0] bg-white px-3.5 py-1.5 text-xs font-bold text-[#5F6368]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="inline-flex items-center gap-1 rounded-full bg-[#34A853] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#137333]"
          >
            <Check className="h-3.5 w-3.5" />
            Confirm & Apply
          </button>
        </div>
      </div>
    </div>
  );
}
