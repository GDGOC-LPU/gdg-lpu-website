import Link from "next/link";
import { CheckCircle2, Clock } from "lucide-react";

export default function TeamPendingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F9FA] px-4">
      <div className="w-full max-w-lg rounded-3xl border border-[#E8EAED] bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEF7E0] text-[#B06000]">
          <Clock className="h-7 w-7" />
        </div>
        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#E6F4EA] px-3 py-1 text-xs font-bold text-[#137333]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Application Submitted · PENDING_APPROVAL
        </span>
        <h1 className="mt-4 text-2xl font-bold text-[#202124]">
          Thank You for Applying to GDG LPU
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5F6368]">
          Your team application has been received and is awaiting review by a GDG LPU
          administrator. You will only be able to sign in to the Team Dashboard once your
          application is approved.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/team/login"
            className="rounded-full bg-[#4285F4] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#1967D2]"
          >
            Go to Team Sign In
          </Link>
          <Link
            href="/"
            className="rounded-full border border-[#DADCE0] px-6 py-2.5 text-xs font-bold text-[#202124]"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
