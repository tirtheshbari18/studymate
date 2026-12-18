import Link from "next/link";
import { CheckCircle2, ShieldCheck, Sparkles, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DemoNoticeBanner } from "@/components/ui/state-blocks";

export const metadata = {
  title: "About Us",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-3">
        <Badge variant="default">Nirman Lab Project</Badge>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
          About ExamEase
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          ExamEase was built to solve a critical gap in academic preparation: students often
          understand concepts yet lose marks because they do not know how to structure answers
          according to marks weightage, keywords, diagrams, and examiner expectations.
        </p>
      </div>

      <DemoNoticeBanner />

      <div className="grid gap-5 md:grid-cols-3">
        {[
          {
            icon: Target,
            title: "Structured by Syllabus",
            desc: "Every answer maps cleanly from University/Board down to Chapter and Question Marks.",
          },
          {
            icon: ShieldCheck,
            title: "Honest Verification",
            desc: "Unreviewed drafts are never marked as Teacher Verified. Every approval is logged.",
          },
          {
            icon: Sparkles,
            title: "Free & Accessible",
            desc: "Built for mobile phones, low-bandwidth connections, light/dark modes, and A4 PDF printing.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <CardContent className="p-5 space-y-2">
                <Icon className="h-6 w-6 text-blue-600" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{item.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">{item.desc}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardContent className="p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Core Academic Principles
          </h2>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
            {[
              "No fabricated official university syllabus promises — demonstration datasets are always clearly identified.",
              "Original explanations tailored for 2-mark, 5-mark, and 10-mark exam scoring.",
              "Open error-reporting pipeline so learners and educators continuously improve clarity.",
            ].map((rule) => (
              <li key={rule} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
          <div className="pt-3 flex gap-3">
            <Button asChild>
              <Link href="/browse">Browse Workbooks</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/contact">Contact Team</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
