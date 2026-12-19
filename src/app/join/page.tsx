import { CheckCircle2, Code2, ExternalLink, Sparkles, Users } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getSiteContent } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function JoinPage() {
  const siteContent = await getSiteContent();
  const joinUrl = siteContent.join_us_url?.trim();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-[#E8EAED] bg-[#F8F9FA] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-widest text-[#4285F4]">
              Membership · Free & Open to All Students
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#202124] sm:text-5xl">
              BE PART OF SOMETHING BIGGER.
            </h1>
            <p className="mt-4 max-w-2xl text-base text-[#5F6368] sm:text-lg">
              Whether you&apos;re an experienced developer or just starting your journey, there&apos;s
              a place for you in GDG LPU.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="rounded-3xl border border-[#E8EAED] bg-white p-8 shadow-xs">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F0FE]">
                <Sparkles className="h-5 w-5 text-[#4285F4]" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-[#202124]">Why Join GDG LPU?</h2>
              <ul className="mt-4 space-y-3 text-sm text-[#5F6368]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#34A853]" />
                  <span>Learn modern technologies directly through hands-on campus sessions.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#34A853]" />
                  <span>Build real projects with peers across Web, Android, AI/ML, and Cloud.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#34A853]" />
                  <span>Grow your portfolio with open-source contributions and hackathons.</span>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-[#E8EAED] bg-white p-8 shadow-xs">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6F4EA]">
                <Users className="h-5 w-5 text-[#34A853]" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-[#202124]">Who Can Participate?</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5F6368]">
                All Lovely Professional University students — regardless of year, branch, or prior
                coding experience. Designers, writers, builders, and curious beginners are equally
                welcome.
              </p>
              <h3 className="mt-6 text-base font-bold text-[#202124]">Opportunities to Contribute</h3>
              <p className="mt-2 text-sm text-[#5F6368]">
                Speak at study jams, mentor juniors, contribute to community repositories, or help
                organize campus hackathons.
              </p>
            </div>
          </div>

          <div className="mt-10 rounded-3xl border border-[#E8EAED] bg-[#202124] p-8 text-center text-white sm:p-12">
            <Code2 className="mx-auto h-10 w-10 text-[#4285F4]" />
            <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
              Ready to join GDG on Campus LPU?
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-white/80">
              Membership is completely free. Use the official chapter registration link below when
              open.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href={joinUrl || "https://chat.whatsapp.com/Cq4aE8mkt2dINSzqXZPVQj"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-8 py-3.5 text-sm font-bold text-white hover:bg-[#1967D2]"
              >
                JOIN OUR COMMUNITY
                <ExternalLink className="h-4 w-4" />
              </a>
              <a
                href="https://gdg.community.dev/gdg-on-campus-lovely-professional-university-phagwara-india/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/20"
              >
                EXPLORE EVENTS
                <ExternalLink className="h-4 w-4" />
              </a>
              <a
                href="https://github.com/GDGOC-LPU"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/20"
              >
                GITHUB
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer siteContent={siteContent} />
    </div>
  );
}
