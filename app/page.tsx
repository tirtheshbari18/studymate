import { HomeClient } from "@/components/home/home-client";
import { readDemoDb } from "@/lib/database/demo-store";
import { getAcademicHierarchy, getPlatformStats } from "@/lib/database/queries";
import { hydrateQuestionDetails } from "@/lib/search/engine";
import type { QuestionWithDetails } from "@/types";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const stats = getPlatformStats();
  const hierarchy = getAcademicHierarchy();
  const db = readDemoDb();

  const recentQuestions = db.questions
    .filter((q) => !q.is_archived && q.verification_status === "PUBLISHED")
    .slice(0, 6)
    .map((q) => hydrateQuestionDetails(db, q.id))
    .filter((d): d is QuestionWithDetails => d !== null);

  return (
    <HomeClient
      stats={stats}
      universities={hierarchy.universities}
      boards={hierarchy.education_boards}
      levels={hierarchy.education_levels}
      subjects={hierarchy.subjects}
      recentQuestions={recentQuestions}
      chapters={hierarchy.chapters}
    />
  );
}
