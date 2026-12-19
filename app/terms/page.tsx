import Link from "next/link";
import { FileCheck2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = {
  title: "Terms and Conditions",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <Badge variant="gold">Institutional Terms</Badge>
      <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white">
        Terms and Conditions — Kasturi College of Engineering
      </h1>
      <Card>
        <CardContent className="p-6 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <div className="flex items-center gap-2 font-bold text-[#0b1f3a] dark:text-[#e5be67]">
            <FileCheck2 className="h-5 w-5" />
            Portal Usage &amp; Demonstration Content Disclaimer
          </div>
          <p>
            This web application serves the Kasturi College of Engineering digital portal. While
            running in Demonstration Mode, sample departments, schedules, fee placeholders, faculty
            placeholders, and study answers are provided solely to demonstrate academic workflows.
          </p>
          <p>
            No accreditation, university affiliation, or official fee/examination schedule should be
            assumed final unless confirmed and published by an authorized administrator.
          </p>
          <p>
            Users must uphold academic integrity when accessing study materials, question banks, and
            faculty-shared resources.
          </p>
          <div className="pt-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/about">Return to About College</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
