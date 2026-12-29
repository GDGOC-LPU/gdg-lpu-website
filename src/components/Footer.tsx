import Image from "next/image";
import Link from "next/link";
import { Mail } from "lucide-react";
import { safeHttpUrl, safeMailtoEmail } from "@/lib/safeUrl";
import type { SiteContent } from "@/lib/types";

interface FooterProps {
  siteContent?: SiteContent;
}

function SocialBrandSvg({ id }: { id: string }) {
  switch (id) {
    case "whatsapp":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.82 14.08c-.24.68-1.42 1.31-1.97 1.39-.51.07-1.15.1-1.86-.12-.43-.14-.98-.32-1.69-.63-2.98-1.29-4.92-4.29-5.07-4.49-.15-.2-1.21-1.61-1.21-3.07s.76-2.18 1.03-2.48c.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.33.02.53-.1.2-.15.33-.3.51-.15.18-.31.4-.44.54-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.05 1.13 1.01 2.08 1.32 2.38 1.47.3.15.48.13.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.07.12.07.72-.17 1.4z" />
        </svg>
      );
    case "gdg_community":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M8.7 16.6 4.1 12l4.6-4.6L7.3 6l-6 6 6 6 1.4-1.4zm6.6 0 4.6-4.6-4.6-4.6L16.7 6l6 6-6 6-1.4-1.4z" />
        </svg>
      );
    case "github":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05a9.35 9.35 0 0 1 5 0c1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
        </svg>
      );
    case "twitter":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
        </svg>
      );
    default:
      return null;
  }
}

export function Footer({ siteContent }: FooterProps) {
  const socials = siteContent?.social_links || {
    instagram: "https://www.instagram.com/gdglpu/",
    linkedin: "https://www.linkedin.com/company/gdgoclpu/",
    github: "https://github.com/GDGOC-LPU",
    facebook: "https://www.facebook.com/gdglpu/",
    twitter: "https://x.com/Gdglpu",
    whatsapp: "https://chat.whatsapp.com/Cq4aE8mkt2dINSzqXZPVQj",
    gdg_community:
      "https://gdg.community.dev/gdg-on-campus-lovely-professional-university-phagwara-india/",
  };

  const socialItems = [
    { id: "whatsapp", name: "WhatsApp Community", url: socials.whatsapp || "https://chat.whatsapp.com/Cq4aE8mkt2dINSzqXZPVQj" },
    { id: "gdg_community", name: "GDG Community", url: socials.gdg_community || "https://gdg.community.dev/gdg-on-campus-lovely-professional-university-phagwara-india/" },
    { id: "github", name: "GitHub", url: socials.github || "https://github.com/GDGOC-LPU" },
    { id: "linkedin", name: "LinkedIn", url: socials.linkedin || "https://www.linkedin.com/company/gdgoclpu/" },
    { id: "instagram", name: "Instagram", url: socials.instagram || "https://www.instagram.com/gdglpu/" },
    { id: "twitter", name: "X / Twitter", url: socials.twitter || "https://x.com/Gdglpu" },
    { id: "facebook", name: "Facebook", url: socials.facebook || "https://www.facebook.com/gdglpu/" },
  ];

  return (
    <footer className="border-t border-[#E8EAED] bg-[#F8F9FA] text-[#202124]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <Image
                src="/brand/gdg-lpu-logo.png"
                alt="GDG LPU"
                width={44}
                height={44}
                style={{ width: "auto" }}
                className="h-10 object-contain"
              />
              <div>
                <p className="text-lg font-bold tracking-tight">GDG LPU</p>
                <p className="text-xs font-medium text-[#5F6368]">
                  Learn. Build. Connect. Innovate.
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#5F6368]">
              Google Developer Groups on Campus
              <br />
              Lovely Professional University
              <br />
              Phagwara, Punjab, India
            </p>
            {safeMailtoEmail(siteContent?.contact_email) && (
              <a
                href={`mailto:${safeMailtoEmail(siteContent?.contact_email)}`}
                className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-[#4285F4] hover:underline"
              >
                <Mail className="h-4 w-4" />
                {safeMailtoEmail(siteContent?.contact_email)}
              </a>
            )}
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5F6368]">
              Explore
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {[
                { href: "/", label: "Home" },
                { href: "/about", label: "About Us" },
                { href: "/events", label: "Events" },
                { href: "/our-team", label: "Our Team" },
                { href: "/join", label: "Apply to Join Team" },
                { href: "/verify", label: "Verify Certificate" },
                { href: "/projects", label: "Projects" },
                { href: "/resources", label: "Resources" },
                { href: "/login", label: "Portal Sign In" },
                { href: "/contact", label: "Contact" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[#5F6368] transition-colors hover:text-[#4285F4]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5F6368]">
              Connect with GDG LPU
            </h3>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {socialItems.map((item) => {
                const safeUrl = safeHttpUrl(item.url);
                if (!safeUrl) return null;
                return (
                  <a
                    key={item.id}
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={item.name}
                    aria-label={`GDG LPU on ${item.name}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E8EAED] bg-white text-[#5F6368] shadow-xs transition-all hover:border-[#4285F4] hover:text-[#4285F4]"
                  >
                    <SocialBrandSvg id={item.id} />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#E8EAED] pt-8 text-xs text-[#5F6368] sm:flex-row">
          <div className="flex flex-wrap items-center gap-4">
            <p>Made with passion by the GDG LPU community.</p>
            <Link href="/privacy-policy" className="font-medium hover:text-[#4285F4] hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="font-medium hover:text-[#4285F4] hover:underline">
              Terms &amp; Conditions
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#4285F4]" />
            <span className="h-2 w-2 rounded-full bg-[#EA4335]" />
            <span className="h-2 w-2 rounded-full bg-[#FBBC04]" />
            <span className="h-2 w-2 rounded-full bg-[#34A853]" />
          </div>
        </div>
      </div>
    </footer>
  );
}
