import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { StudyToolsClient } from "@/components/workbooks/study-tools-client";
import { readDemoDb } from "@/lib/database/demo-store";
import { getAcademicHierarchy, getAllDiagrams, getAllFormulas } from "@/lib/database/queries";
import { hydrateQuestionDetails } from "@/lib/search/engine";
import type { QuestionWithDetails } from "@/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Study Tools & Exam Preparation",
};

export default function StudyToolsPage() {
  const hierarchy = getAcademicHierarchy();
  const formulas = getAllFormulas();
  const diagrams = getAllDiagrams();
  const db = readDemoDb();

  const questions = db.questions
    .filter((q) => !q.is_archived && q.verification_status === "PUBLISHED")
    .map((q) => hydrateQuestionDetails(db, q.id))
    .filter((d): d is QuestionWithDetails => d !== null);

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10">
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <StudyToolsClient
        subjects={hierarchy.subjects}
        chapters={hierarchy.chapters}
        questions={questions}
        formulas={formulas}
        diagrams={diagrams}
      />
    </Suspense>
  );
}
