"use client";

import { useState } from "react";
import { ArrowRight, Globe, Share2, X } from "lucide-react";
import { safeHttpUrl } from "@/lib/safeUrl";

export interface ProfileCardProps {
  name: string;
  role: string;
  department?: string | null;
  bio?: string | null;
  profilePicture?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  portfolioUrl?: string | null;
  instagramUrl?: string | null;
  isOrganizer?: boolean;
  backendOrigin?: string;
}

function resolveImageUrl(url?: string | null, backendOrigin?: string) {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  if (url.startsWith("/uploads/")) {
    const origin =
      backendOrigin ||
      process.env.NEXT_PUBLIC_BACKEND_ORIGIN ||
      "http://localhost:8000";
    return `${origin}${url}`;
  }
  return url;
}

function InitialsAvatar({ name, large = false }: { name: string; large?: boolean }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  return (
    <div
      className={`flex items-center justify-center rounded-2xl border-2 border-[#FBBC04] bg-gradient-to-br from-[#4285F4] to-[#34A853] font-bold text-white shadow-xs ${
        large ? "h-28 w-28 text-2xl" : "h-24 w-24 text-xl"
      }`}
    >
      {initials || "GD"}
    </div>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
    </svg>
  );
}

export function ProfileCard({
  name,
  role,
  department,
  bio,
  profilePicture,
  linkedinUrl,
  githubUrl,
  portfolioUrl,
  instagramUrl,
  isOrganizer = false,
  backendOrigin,
}: ProfileCardProps) {
  const [open, setOpen] = useState(false);
  const avatar = resolveImageUrl(profilePicture, backendOrigin);
  const safeLinkedin = safeHttpUrl(linkedinUrl);
  const safeGithub = safeHttpUrl(githubUrl);
  const safePortfolio = safeHttpUrl(portfolioUrl);
  const safeInstagram = safeHttpUrl(instagramUrl);

  return (
    <>
      <article className="group flex flex-col justify-between rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FBBC04]/80 hover:shadow-md">
        <div className="flex flex-col items-center text-center">
          {avatar ? (
            <img
              src={avatar}
              alt={name}
              className="h-28 w-28 rounded-2xl border-2 border-[#FBBC04] object-cover shadow-xs transition-transform duration-200 group-hover:scale-[1.02]"
            />
          ) : (
            <InitialsAvatar name={name} large />
          )}

          <h3 className="mt-4 text-base font-bold text-[#202124]">{name}</h3>

          {isOrganizer ? (
            <span className="mt-2 inline-flex items-center rounded-full border border-[#FBBC04] bg-[#FEF7E0] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#B06000]">
              Organizer
            </span>
          ) : department ? (
            <span className="mt-2 inline-flex items-center rounded-full bg-[#F1F3F4] px-3 py-0.5 text-[11px] font-semibold text-[#5F6368]">
              {department}
            </span>
          ) : null}

          <p className="mt-1.5 text-sm font-medium text-[#5F6368]">{role}</p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#F1F3F4] pt-4">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#EA8600] transition-colors hover:text-[#B06000]"
          >
            View profile
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-center gap-1">
            {safeLinkedin && (
              <a
                href={safeLinkedin}
                target="_blank"
                rel="noopener noreferrer"
                title="LinkedIn"
                aria-label={`${name} LinkedIn`}
                className="rounded-lg p-1.5 text-[#5F6368] transition-colors hover:bg-[#E8F0FE] hover:text-[#0A66C2]"
              >
                <LinkedInIcon />
              </a>
            )}
            {safeGithub && (
              <a
                href={safeGithub}
                target="_blank"
                rel="noopener noreferrer"
                title="GitHub"
                aria-label={`${name} GitHub`}
                className="rounded-lg p-1.5 text-[#5F6368] transition-colors hover:bg-[#F1F3F4] hover:text-[#202124]"
              >
                <GitHubIcon />
              </a>
            )}
            {safePortfolio && (
              <a
                href={safePortfolio}
                target="_blank"
                rel="noopener noreferrer"
                title="Portfolio"
                aria-label={`${name} Portfolio`}
                className="rounded-lg p-1.5 text-[#5F6368] transition-colors hover:bg-[#E6F4EA] hover:text-[#137333]"
              >
                <Globe className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </article>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`${name} profile`}
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close profile"
              className="absolute right-4 top-4 rounded-full p-2 text-[#5F6368] transition-colors hover:bg-[#F1F3F4] hover:text-[#202124]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-col items-center text-center">
              {avatar ? (
                <img
                  src={avatar}
                  alt={name}
                  className="h-28 w-28 rounded-2xl border-2 border-[#FBBC04] object-cover shadow-xs"
                />
              ) : (
                <InitialsAvatar name={name} large />
              )}

              <h3 className="mt-4 text-xl font-bold text-[#202124]">{name}</h3>

              {isOrganizer && (
                <span className="mt-2 inline-flex items-center rounded-full border border-[#FBBC04] bg-[#FEF7E0] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#B06000]">
                  Organizer
                </span>
              )}

              <p className="mt-1.5 text-sm font-semibold text-[#4285F4]">{role}</p>

              {department && (
                <p className="mt-1 text-xs font-medium text-[#5F6368]">{department}</p>
              )}
            </div>

            {bio ? (
              <p className="mt-5 rounded-2xl bg-[#F8F9FA] p-4 text-sm leading-relaxed text-[#5F6368]">
                {bio}
              </p>
            ) : (
              <p className="mt-5 rounded-2xl bg-[#F8F9FA] p-4 text-center text-xs text-[#5F6368]">
                Active contributor at GDG on Campus Lovely Professional University.
              </p>
            )}

            {(safeLinkedin || safeGithub || safePortfolio || safeInstagram) && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2 border-t border-[#F1F3F4] pt-4">
                {safeLinkedin && (
                  <a
                    href={safeLinkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] px-3.5 py-1.5 text-xs font-semibold text-[#202124] transition-colors hover:border-[#0A66C2] hover:text-[#0A66C2]"
                  >
                    <LinkedInIcon />
                    LinkedIn
                  </a>
                )}
                {safeGithub && (
                  <a
                    href={safeGithub}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] px-3.5 py-1.5 text-xs font-semibold text-[#202124] transition-colors hover:border-[#202124]"
                  >
                    <GitHubIcon />
                    GitHub
                  </a>
                )}
                {safePortfolio && (
                  <a
                    href={safePortfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] px-3.5 py-1.5 text-xs font-semibold text-[#202124] transition-colors hover:border-[#137333] hover:text-[#137333]"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Portfolio
                  </a>
                )}
                {safeInstagram && (
                  <a
                    href={safeInstagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DADCE0] px-3.5 py-1.5 text-xs font-semibold text-[#202124] transition-colors hover:border-[#EA4335] hover:text-[#EA4335]"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    Instagram
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
