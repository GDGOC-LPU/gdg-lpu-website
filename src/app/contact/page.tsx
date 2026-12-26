import { Calendar, ExternalLink, GitBranch, Globe, Mail, MapPin, MessageCircle, Share2 } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getSiteContent } from "@/lib/api";
import { safeHttpUrl, safeMailtoEmail } from "@/lib/safeUrl";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const siteContent = await getSiteContent();
  const socials = siteContent.social_links;

  const links = [
    {
      name: "WhatsApp Community",
      description: "Join our active student developer community chat.",
      url: socials.whatsapp || "https://chat.whatsapp.com/Cq4aE8mkt2dINSzqXZPVQj",
      icon: MessageCircle,
      color: "text-[#34A853]",
      bg: "bg-[#E6F4EA]",
    },
    {
      name: "GDG Community Platform",
      description: "RSVP to official GDG on Campus LPU events and sessions.",
      url:
        socials.gdg_community ||
        "https://gdg.community.dev/gdg-on-campus-lovely-professional-university-phagwara-india/",
      icon: Calendar,
      color: "text-[#4285F4]",
      bg: "bg-[#E8F0FE]",
    },
    {
      name: "GitHub Organization",
      description: "Explore open-source projects and chapter repositories.",
      url: socials.github || "https://github.com/GDGOC-LPU",
      icon: GitBranch,
      color: "text-[#202124]",
      bg: "bg-[#F1F3F4]",
    },
    {
      name: "LinkedIn",
      description: "Connect with GDG LPU leadership and campus updates.",
      url: socials.linkedin || "https://www.linkedin.com/company/gdgoclpu/",
      icon: Globe,
      color: "text-[#1967D2]",
      bg: "bg-[#E8F0FE]",
    },
    {
      name: "Instagram",
      description: "Event highlights, reels, and campus community moments.",
      url: socials.instagram || "https://www.instagram.com/gdglpu/",
      icon: Share2,
      color: "text-[#EA4335]",
      bg: "bg-[#FCE8E6]",
    },
    {
      name: "X / Twitter",
      description: "Announcements, tech threads, and live event updates.",
      url: socials.twitter || "https://x.com/Gdglpu",
      icon: Globe,
      color: "text-[#202124]",
      bg: "bg-[#F1F3F4]",
    },
    {
      name: "Facebook",
      description: "Follow GDG LPU community posts and event albums.",
      url: socials.facebook || "https://www.facebook.com/gdglpu/",
      icon: Share2,
      color: "text-[#4285F4]",
      bg: "bg-[#E8F0FE]",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-[#E8EAED] bg-[#F8F9FA] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-widest text-[#4285F4]">
              Get In Touch
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#202124] sm:text-5xl">
              CONTACT GDG LPU
            </h1>
            <p className="mt-4 max-w-2xl text-base text-[#5F6368] sm:text-lg">
              Connect with Google Developer Groups on Campus at Lovely Professional University.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 text-[#EA4335]" />
                <div>
                  <h2 className="text-base font-bold text-[#202124]">Campus Location</h2>
                  <p className="mt-1 text-sm text-[#5F6368]">
                    Google Developer Groups on Campus
                    <br />
                    Lovely Professional University
                    <br />
                    Phagwara, Punjab, India
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
              <div className="flex items-start gap-3">
                <Mail className="mt-1 h-5 w-5 text-[#4285F4]" />
                <div>
                  <h2 className="text-base font-bold text-[#202124]">Direct Contact</h2>
                  {safeMailtoEmail(siteContent.contact_email) ? (
                    <a
                      href={`mailto:${safeMailtoEmail(siteContent.contact_email)}`}
                      className="mt-1 inline-block text-sm font-medium text-[#4285F4] hover:underline"
                    >
                      {safeMailtoEmail(siteContent.contact_email)}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm text-[#5F6368]">
                      Reach out to our team via our official WhatsApp community or social
                      channels below.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {links.map((item) => {
              const Icon = item.icon;
              const safeUrl = safeHttpUrl(item.url);
              if (!safeUrl) return null;
              return (
                <a
                  key={item.name}
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`GDG LPU ${item.name}`}
                  className="group flex flex-col justify-between rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#4285F4] hover:shadow-md"
                >
                  <div>
                    <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${item.bg}`}>
                      <Icon className={`h-5 w-5 ${item.color}`} />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#202124] group-hover:text-[#4285F4]">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#5F6368]">{item.description}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#4285F4]">
                    Open Link <ExternalLink className="h-3.5 w-3.5" />
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      </main>
      <Footer siteContent={siteContent} />
    </div>
  );
}
