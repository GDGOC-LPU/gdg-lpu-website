import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getSiteContent } from "@/lib/api";
import { GDG_PRIVACY_SECTIONS } from "@/lib/gdgLegal";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Privacy Policy | GDG LPU",
  description:
    "Privacy Policy for Google Developer Groups on Campus — Lovely Professional University (GDG LPU).",
};

export default async function PrivacyPolicyPage() {
  const siteContent = await getSiteContent();

  return (
    <div className="min-h-screen bg-white text-[#202124]">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="space-y-2 border-b border-[#E8EAED] pb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-[#4285F4]">
            Google Developer Groups on Campus · LPU
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="text-sm text-[#5F6368]">
            Effective for gdglpu.in and GDG LPU portals · Contact:{" "}
            <a href="mailto:contact@gdglpu.in" className="text-[#4285F4] underline">
              contact@gdglpu.in
            </a>
          </p>
        </div>

        <div className="mt-8 space-y-6">
          {GDG_PRIVACY_SECTIONS.map((sec) => (
            <section
              key={sec.title}
              className="rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-6"
            >
              <h2 className="text-base font-bold text-[#202124]">{sec.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5F6368]">{sec.body}</p>
            </section>
          ))}
        </div>
      </main>
      <Footer siteContent={siteContent} />
    </div>
  );
}
