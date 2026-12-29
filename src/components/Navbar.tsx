"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { resolvePortalForRoles } from "@/lib/portalRedirect";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/events", label: "Events" },
  { href: "/our-team", label: "Our Team" },
  { href: "/projects", label: "Projects" },
  { href: "/resources", label: "Resources" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dashboardHref, setDashboardHref] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.user) {
          const perms: string[] = data.user.permissions || [];
          const hasOrgPerm = perms.some((p) =>
            ["manage_events", "manage_recruitment", "manage_team", "manage_content", "send_bulk_mail", "view_analytics"].includes(p)
          );
          setDashboardHref(hasOrgPerm ? "/organizer" : resolvePortalForRoles(data.user.roles || []));
        } else {
          setDashboardHref(null);
        }
      })
      .catch(() => {
        if (active) setDashboardHref(null);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E8EAED] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center transition-opacity hover:opacity-90">
          <Image
            src="/brand/gdg-lpu-logo.png"
            alt="GDG LPU Official Logo"
            width={160}
            height={40}
            style={{ width: "auto" }}
            className="h-9 object-contain"
            priority
          />
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-[#E8F0FE] text-[#1967D2]"
                    : "text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <a
            href="https://gdg.community.dev/gdg-on-campus-lovely-professional-university-phagwara-india/"
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2 rounded-full border border-[#DADCE0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#202124] transition-all hover:border-[#4285F4] hover:text-[#4285F4]"
          >
            Explore Events
          </a>
          <a
            href="https://chat.whatsapp.com/Cq4aE8mkt2dINSzqXZPVQj"
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1.5 rounded-full bg-[#4285F4] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#1967D2]"
          >
            Join Community
          </a>
          {dashboardHref ? (
            <Link
              href={dashboardHref}
              className="ml-2 rounded-full border border-[#4285F4]/40 bg-[#E8F0FE] px-3.5 py-1.5 text-xs font-bold text-[#1967D2] transition-colors hover:bg-[#D2E3FC]"
            >
              Go to Dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              className="ml-2 px-2 py-1.5 text-xs font-semibold text-[#5F6368] transition-colors hover:text-[#4285F4]"
            >
              Sign In
            </Link>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-[#5F6368] hover:bg-[#F1F3F4] lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E8EAED] bg-white px-4 pb-6 pt-3 lg:hidden">
          <div className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#E8F0FE] text-[#1967D2]"
                      : "text-[#5F6368] hover:bg-[#F8F9FA] hover:text-[#202124]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <a
              href="https://gdg.community.dev/gdg-on-campus-lovely-professional-university-phagwara-india/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="mt-3 block rounded-full border border-[#DADCE0] bg-white px-5 py-3 text-center text-xs font-bold tracking-wide text-[#202124]"
            >
              Explore Events
            </a>
            <a
              href="https://chat.whatsapp.com/Cq4aE8mkt2dINSzqXZPVQj"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="mt-2 block rounded-full bg-[#4285F4] px-5 py-3 text-center text-xs font-bold tracking-wide text-white shadow-sm"
            >
              Join Our Community
            </a>
            {dashboardHref ? (
              <Link
                href={dashboardHref}
                onClick={() => setMobileOpen(false)}
                className="mt-2 block rounded-full border border-[#4285F4]/40 bg-[#E8F0FE] px-5 py-3 text-center text-xs font-bold tracking-wide text-[#1967D2]"
              >
                Go to Dashboard
              </Link>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="mt-2 block rounded-full border border-[#DADCE0] bg-white px-5 py-3 text-center text-xs font-bold tracking-wide text-[#202124]"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
