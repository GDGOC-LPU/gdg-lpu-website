import { Calendar, CheckCircle2, Clock, Sparkles, Users } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { RecruitmentPortal, type RecruitmentConfig } from "@/components/recruitment/RecruitmentPortal";
import { getSiteContent } from "@/lib/api";

export const dynamic = "force-dynamic";

const BACKEND_API_URL = process.env.BACKEND_API_URL || "http://localhost:8000/api/v1";
const BACKEND_API_KEY = process.env.BACKEND_API_KEY || "";

async function getRecruitmentConfig(): Promise<RecruitmentConfig> {
  try {
    const res = await fetch(`${BACKEND_API_URL}/recruitment/config`, {
      headers: { "X-API-KEY": BACKEND_API_KEY },
      cache: "no-store",
    });
    if (res.ok) return (await res.json()) as RecruitmentConfig;
  } catch {
    // fallback below
  }
  return {
    is_open: true,
    deadline: "",
    max_cgpa: 10.0,
    departments: [],
  };
}

export default async function JoinPage() {
  const [siteContent, recruitmentConfig] = await Promise.all([
    getSiteContent(),
    getRecruitmentConfig(),
  ]);

  const activeDepts = recruitmentConfig.departments.filter((d) => d.is_active);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-[#E8EAED] bg-[#F8F9FA] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-widest text-[#4285F4]">
              GDG LPU Team Recruitment
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#202124] sm:text-5xl">
              BE PART OF SOMETHING BIGGER.
            </h1>
            <p className="mt-4 max-w-2xl text-lg font-medium text-[#202124]">
              We&apos;re looking for passionate students who want to learn, create, collaborate and
              make an impact.
            </p>
            <p className="mt-2 max-w-2xl text-base text-[#5F6368]">
              Whether you&apos;re a developer, designer, marketer, organizer, writer or creative
              thinker, there&apos;s a place for you at GDG LPU.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <a
                href="#apply-form"
                className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-7 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#1967D2]"
              >
                APPLY TO JOIN GDG LPU
              </a>
              {recruitmentConfig.deadline && (
                <span className="inline-flex items-center gap-2 rounded-full border border-[#DADCE0] bg-white px-4 py-2 text-xs font-semibold text-[#5F6368]">
                  <Clock className="h-4 w-4 text-[#EA4335]" />
                  Deadline: {new Date(recruitmentConfig.deadline).toLocaleDateString("en-IN")}
                </span>
              )}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
          {/* Open Departments & Process */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
              <Sparkles className="h-6 w-6 text-[#4285F4]" />
              <h2 className="mt-3 text-lg font-bold">Recruitment Process &amp; Timeline</h2>
              <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-sm text-[#5F6368]">
                <li>Complete the 6-step application form below.</li>
                <li>Role-specific portfolio &amp; resume link review.</li>
                <li>
                  Shortlisting &amp; interviews: <strong className="text-[#202124]">6 Jan – 14 Jan</strong>.
                </li>
                <li>
                  Final results announcement: <strong className="text-[#202124]">18 Jan</strong>, followed by team onboarding.
                </li>
              </ol>
            </div>
            <div className="rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
              <Users className="h-6 w-6 text-[#34A853]" />
              <h2 className="mt-3 text-lg font-bold">Eligibility</h2>
              <ul className="mt-3 space-y-2 text-sm text-[#5F6368]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#34A853]" />
                  <span>Enrolled student at Lovely Professional University.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#34A853]" />
                  <span>Committed to learning, collaboration, and community impact.</span>
                </li>
              </ul>
            </div>
            <div className="rounded-3xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
              <Calendar className="h-6 w-6 text-[#FBBC04]" />
              <h2 className="mt-3 text-lg font-bold">Submission Instructions</h2>
              <p className="mt-3 text-sm text-[#5F6368]">
                Keep your LPU registration number, an accessible resume link (Google Drive / OneDrive / Dropbox),
                and relevant GitHub/LinkedIn/portfolio links ready. Your draft is saved automatically in your browser.
              </p>
            </div>
          </div>

          {activeDepts.length > 0 && (
            <div className="rounded-3xl border border-[#E8EAED] bg-[#F8F9FA] p-6 sm:p-8">
              <h2 className="text-xl font-bold text-[#202124]">Open Departments & Roles</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {activeDepts.map((dept) => (
                  <div key={dept.name} className="rounded-2xl border border-[#E8EAED] bg-white p-5">
                    <h3 className="text-sm font-bold text-[#4285F4]">{dept.name}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#5F6368]">
                      {dept.roles.filter((r) => r.is_active).map((r) => r.name).join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6-Step Application Form */}
          <RecruitmentPortal initialConfig={recruitmentConfig} />

          {/* FAQs */}
          <div className="rounded-3xl border border-[#E8EAED] bg-white p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#202124]">Frequently Asked Questions</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2 text-sm text-[#5F6368]">
              <div>
                <p className="font-bold text-[#202124]">Can I apply to more than one department?</p>
                <p className="mt-1">Yes, you can choose a first preference and an optional second preference.</p>
              </div>
              <div>
                <p className="font-bold text-[#202124]">What is the interview and result timeline?</p>
                <p className="mt-1">Interviews take place from 6 January to 14 January, and final results will be announced on 18 January. Next updates will be sent via email.</p>
              </div>
              <div>
                <p className="font-bold text-[#202124]">When do I get access to the Team Portal?</p>
                <p className="mt-1">Only after your application is marked Selected and onboarded by an administrator.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer siteContent={siteContent} />
    </div>
  );
}
