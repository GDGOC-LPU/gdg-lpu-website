import Image from "next/image";
import Link from "next/link";
import { Calendar, GitBranch, Globe, Mail, MessageCircle, Share2 } from "lucide-react";
import { safeHttpUrl, safeMailtoEmail } from "@/lib/safeUrl";
import type { SiteContent } from "@/lib/types";

interface FooterProps {
  siteContent?: SiteContent;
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
    { name: "WhatsApp Community", url: socials.whatsapp || "https://chat.whatsapp.com/Cq4aE8mkt2dINSzqXZPVQj", icon: MessageCircle },
    { name: "GDG Community", url: socials.gdg_community || "https://gdg.community.dev/gdg-on-campus-lovely-professional-university-phagwara-india/", icon: Calendar },
    { name: "GitHub", url: socials.github || "https://github.com/GDGOC-LPU", icon: GitBranch },
    { name: "LinkedIn", url: socials.linkedin || "https://www.linkedin.com/company/gdgoclpu/", icon: Globe },
    { name: "Instagram", url: socials.instagram || "https://www.instagram.com/gdglpu/", icon: Share2 },
    { name: "X / Twitter", url: socials.twitter || "https://x.com/Gdglpu", icon: Globe },
    { name: "Facebook", url: socials.facebook || "https://www.facebook.com/gdglpu/", icon: Share2 },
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

          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5F6368]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { href: "/about", label: "About Us" },
                { href: "/events", label: "Events" },
                { href: "/our-team", label: "Our Team" },
                { href: "/join", label: "Apply to Join Team" },
                { href: "/projects", label: "Projects" },
                { href: "/resources", label: "Resources" },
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

          <div className="md:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#5F6368]">
              Connect with GDG LPU
            </h3>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {socialItems.map((item) => {
                const Icon = item.icon;
                const safeUrl = safeHttpUrl(item.url);
                if (safeUrl) {
                  return (
                    <a
                      key={item.name}
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`GDG LPU on ${item.name}`}
                      className="inline-flex items-center gap-2 rounded-full border border-[#E8EAED] bg-white px-3.5 py-2 text-xs font-medium text-[#202124] shadow-xs transition-all hover:border-[#4285F4] hover:text-[#4285F4]"
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {item.name}
                    </a>
                  );
                }
                return (
                  <span
                    key={item.name}
                    title={`${item.name} URL editable in CRM Settings`}
                    className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#DADCE0] bg-white/60 px-3.5 py-2 text-xs font-medium text-[#80868B]"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.name}
                  </span>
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
