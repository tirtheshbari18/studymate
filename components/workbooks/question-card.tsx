import Link from "next/link";
import { ArrowRight, CheckCircle2, FileText, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { QuestionWithDetails } from "@/types";

export function QuestionCard({ item }: { item: QuestionWithDetails }) {
  const { question, answer, subject, chapter } = item;
  const href = `/subjects/${subject.slug}/${chapter.slug}/${question.slug}`;

  return (
    <Card className="group transition-all hover:border-[#c89b3c] hover:shadow-md">
      <CardContent className="p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="navy">{question.marks} {question.marks === 1 ? "Mark" : "Marks"}</Badge>
            <Badge variant="outline" className="capitalize">
              {question.difficulty}
            </Badge>
            {question.is_important && (
              <Badge variant="gold">
                <Sparkles className="h-3 w-3" /> Important
              </Badge>
            )}
          </div>

          {question.is_faculty_reviewed ? (
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" /> Faculty Reviewed (Demo)
            </Badge>
          ) : (
            <Badge variant="warning">
              <FileText className="h-3 w-3" /> Demo Sample (Not Official)
            </Badge>
          )}
        </div>

        <div>
          <div className="text-xs font-medium text-blue-800 dark:text-[#e5be67]">
            {subject.title} ({subject.code}) • {chapter.title}
          </div>
          <Link
            href={href}
            className="mt-1 block text-base font-bold text-[#0b1f3a] dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-[#e5be67] transition-colors"
          >
            {question.question_number}: {question.title}
          </Link>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
            {answer.definition || question.question_text}
          </p>
        </div>

        {answer.keywords.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {answer.keywords.slice(0, 4).map((kw) => (
              <span
                key={kw}
                className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300"
              >
                {kw}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
          <span>Est. Length: {question.estimated_length}</span>
          <Link
            href={href}
            className="inline-flex items-center gap-1 font-semibold text-[#0b1f3a] dark:text-[#e5be67] hover:underline"
          >
            Open Structured Answer <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
