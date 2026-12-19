import { CheckCircle2, Compass, HeartHandshake, Target } from "lucide-react";
import type { SiteContent } from "@/lib/types";

interface AboutProps {
  siteContent: SiteContent;
}

export function About({ siteContent }: AboutProps) {
  return (
    <div className="space-y-16">
      <section className="rounded-3xl border border-[#E8EAED] bg-[#F8F9FA] p-8 sm:p-12">
        <p className="text-xs font-bold uppercase tracking-widest text-[#4285F4]">Who We Are</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#202124]">
          ABOUT GDG LPU
        </h2>
        <div className="mt-4 max-w-3xl space-y-4 text-base leading-relaxed text-[#5F6368]">
          <p>{siteContent.about_summary}</p>
          <p>
            Our community provides opportunities to learn new technologies, collaborate on projects,
            participate in technical events and connect with fellow developers.
          </p>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-[#E8EAED] bg-white p-8 shadow-xs">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F0FE]">
            <Target className="h-6 w-6 text-[#4285F4]" />
          </div>
          <h3 className="mt-5 text-2xl font-bold text-[#202124]">Our Mission</h3>
          <p className="mt-3 text-base leading-relaxed text-[#5F6368]">
            {siteContent.mission}
          </p>
        </div>

        <div className="rounded-3xl border border-[#E8EAED] bg-white p-8 shadow-xs">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F4EA]">
            <Compass className="h-6 w-6 text-[#34A853]" />
          </div>
          <h3 className="mt-5 text-2xl font-bold text-[#202124]">Our Vision</h3>
          <p className="mt-3 text-base leading-relaxed text-[#5F6368]">
            {siteContent.vision}
          </p>
        </div>
      </section>

      <section className="grid gap-8 md:grid-cols-2">
        <div className="rounded-3xl border border-[#E8EAED] bg-white p-8 shadow-xs">
          <div className="flex items-center gap-3">
            <HeartHandshake className="h-6 w-6 text-[#EA4335]" />
            <h3 className="text-xl font-bold text-[#202124]">What We Believe</h3>
          </div>
          <ul className="mt-5 space-y-3 text-sm text-[#5F6368]">
            {[
              "Openness and inclusivity for students of every skill level and branch.",
              "Learning by building real-world software, not just reading slides.",
              "Peer-to-peer mentorship and knowledge sharing across campus.",
              "Ethical engineering, open-source collaboration, and community impact.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#34A853]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border border-[#E8EAED] bg-white p-8 shadow-xs">
          <h3 className="text-xl font-bold text-[#202124]">Why Join GDG LPU</h3>
          <ul className="mt-5 space-y-3 text-sm text-[#5F6368]">
            {[
              "Hands-on technical workshops, study jams, and hackathons.",
              "Collaborate on team projects and open-source repositories.",
              "Connect with student developers, speakers, and industry mentors.",
              "Build leadership, communication, and engineering experience.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4285F4]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
