import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Privacy & Data Protection Policy",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <div className="border-b border-[#dfdcd5] dark:border-[#252e3d] pb-5 space-y-2">
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b1c24] dark:text-[#ef9a9f]">
          Governance &amp; Data Protection
        </div>
        <h1 className="font-serif-display text-3xl font-bold text-[#0f2544] dark:text-white">
          Privacy &amp; Account Deletion Policy — Terna Engineering College
        </h1>
      </div>

      <div className="rounded-[4px] border border-[#dfdcd5] dark:border-[#252e3d] bg-white dark:bg-[#141a23] p-6 sm:p-8 space-y-4 text-sm text-[#374151] dark:text-[#cbd5e1] leading-relaxed max-w-[68ch]">
        <div className="flex items-center gap-2 font-bold text-[#0f2544] dark:text-white">
          <ShieldCheck className="h-5 w-5 text-[#9b1c24]" />
          Data Minimization &amp; Portal Security
        </div>
        <p>
          Terna Engineering College digital portal collects only the personal information required for academic profile identification, admissions enquiries, feedback submissions, and personalized study tools (name, institutional email, enrolled branch/semester, and study bookmarks or notes).
        </p>
        <p>
          Public visitors never have access to private student accounts, personal notes, admissions enquiries, or administrative audit logs. Protected dashboards enforce strict server-side role verification and Row Level Security.
        </p>
        <p>
          <strong>Data Export &amp; Account Deletion:</strong> Authenticated students and faculty can download a JSON export of their personal portal records or deactivate/purge their personal account directly from Student Dashboard → Profile &amp; Privacy.
        </p>
        <div className="pt-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/contact">Contact Institutional Administration</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
