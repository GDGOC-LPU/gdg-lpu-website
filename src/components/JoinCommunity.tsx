import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";

interface JoinCommunityProps {
  joinUrl?: string;
}

export function JoinCommunity({ joinUrl }: JoinCommunityProps) {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#E8EAED] bg-[#202124] px-6 py-16 text-center text-white shadow-lg sm:px-12">
          <div className="mx-auto max-w-2xl">
            <div className="mb-6 flex justify-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#4285F4]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#EA4335]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FBBC04]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#34A853]" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              YOUR NEXT BIG IDEA STARTS HERE.
            </h2>
            <p className="mt-4 text-base text-white/80 sm:text-lg">
              Join a community that learns together, builds together and grows together.
            </p>
            <div className="mt-8 flex justify-center">
              {joinUrl ? (
                <a
                  href={joinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-8 py-4 text-sm font-bold tracking-wide text-white shadow-md transition-all hover:bg-[#1967D2]"
                >
                  JOIN GDG LPU
                  <ExternalLink className="h-4 w-4" />
                </a>
              ) : (
                <Link
                  href="/join"
                  className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-8 py-4 text-sm font-bold tracking-wide text-white shadow-md transition-all hover:bg-[#1967D2]"
                >
                  JOIN GDG LPU
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
