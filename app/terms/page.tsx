import Link from "next/link";
import { FileCheck2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Terms and Conditions",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <div className="border-b border-[#dfdcd5] dark:border-[#252e3d] pb-5 space-y-2">
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
          Institutional Terms of Use
        </div>
        <h1 className="font-serif-display text-3xl font-bold text-[#0f2544] dark:text-white">
          Terms and Conditions — Terna Engineering College
        </h1>
      </div>

      <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] p-6 sm:p-8 space-y-4 text-sm text-[#374151] dark:text-[#cbd5e1] leading-relaxed max-w-[68ch]">
        <div className="flex items-center gap-2 font-bold text-[#0f2544] dark:text-white">
          <FileCheck2 className="h-5 w-5 text-[#9b1c24]" />
          Portal Usage &amp; Academic Disclaimer
        </div>
        <p>
          This application hosts the digital institutional portal for Terna Engineering College, Sector-22, Nerul, Navi Mumbai. Verified public information (founding year 1991, DTE Code 03190, University of Mumbai affiliation, Autonomous status, NAAC B++, NBA accredited programs) is presented alongside configurable academic schedules, placeholder faculty records, and demonstration study workbooks.
        </p>
        <p>
          Sample study answers and demonstration circulars do not substitute for official Fee Regulating Authority (FRA), State CET Cell (CAP), or University of Mumbai / Autonomous examination notifications.
        </p>
        <p>
          Users must uphold institutional academic integrity when accessing study materials, question banks, and faculty-shared resources.
        </p>
        <div className="pt-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/about">Return to Institution Profile</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
