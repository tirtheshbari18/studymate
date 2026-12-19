import Link from "next/link";
import { FileCheck2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";
import { getWebsiteSettings } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Academic Regulations",
};

export default function AcademicRegulationsPage() {
  const s = getWebsiteSettings();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <Badge variant="gold">Governance &amp; Standards</Badge>
        <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white">
          Academic Regulations
        </h1>
      </div>

      <DemoNoticeBanner compact />

      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-2 font-bold text-[#0b1f3a] dark:text-[#e5be67]">
            <FileCheck2 className="h-5 w-5" />
            Regulations Overview (Editable Placeholder)
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {s.academic_regulations_summary}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 pt-2 text-xs">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1">
              <div className="font-bold text-[#0b1f3a] dark:text-white">
                Credit &amp; Grading Framework (Placeholder)
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                Configure credit distribution across Theory, Laboratory, Tutorial, and Project
                credits from the Admin Dashboard once approved by the Academic Council.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1">
              <div className="font-bold text-[#0b1f3a] dark:text-white">
                Attendance &amp; Assessment Norms (Placeholder)
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                No fabricated attendance percentages or penalty rules are hardcoded. Update verified
                university/college rules in Website Management.
              </p>
            </div>
          </div>
          <div className="pt-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/academics/examinations">View Examination Info</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
