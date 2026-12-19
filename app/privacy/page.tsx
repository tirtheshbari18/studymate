import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <Badge variant="gold">Governance &amp; Data Protection</Badge>
      <h1 className="font-serif-display text-3xl font-bold text-[#0b1f3a] dark:text-white">
        Privacy &amp; Account Deletion Policy — Kasturi College of Engineering
      </h1>
      <Card>
        <CardContent className="p-6 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <div className="flex items-center gap-2 font-bold text-[#0b1f3a] dark:text-[#e5be67]">
            <ShieldCheck className="h-5 w-5" />
            Data Minimization &amp; Portal Security
          </div>
          <p>
            Kasturi College of Engineering portal collects only the personal information required for
            academic profile identification, admissions enquiries, feedback submissions, and
            personalized study tools (such as name, institutional email, enrolled course/semester,
            and study bookmarks or notes).
          </p>
          <p>
            Public visitors never have access to private student accounts, personal notes,
            admissions enquiries, or administrative audit records. All protected dashboards enforce
            role-based access control on the server.
          </p>
          <p>
            <strong>Export &amp; Account Deletion:</strong> Authenticated students and faculty can
            download a copy of their personal data in JSON format or deactivate/purge their account
            and personal study records directly from their Student Dashboard → Profile Settings.
          </p>
          <div className="pt-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/contact">Contact Data Protection Desk</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
