import { About } from "@/components/About";
import { Footer } from "@/components/Footer";
import { JoinCommunity } from "@/components/JoinCommunity";
import { Navbar } from "@/components/Navbar";
import { getSiteContent } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const siteContent = await getSiteContent();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-[#E8EAED] bg-[#F8F9FA] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-widest text-[#4285F4]">
              Google Developer Groups on Campus
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#202124] sm:text-5xl">
              ABOUT GDG LPU
            </h1>
            <p className="mt-4 max-w-2xl text-base text-[#5F6368] sm:text-lg">
              Lovely Professional University · Phagwara, Punjab, India
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <About siteContent={siteContent} />
        </div>

        <JoinCommunity joinUrl={siteContent.join_us_url} />
      </main>
      <Footer siteContent={siteContent} />
    </div>
  );
}
