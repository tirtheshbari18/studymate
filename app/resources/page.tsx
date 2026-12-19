import { ResourcesHubClient } from "@/components/workbooks/resources-hub-client";
import { readDemoDb } from "@/lib/database/demo-store";
import { getAcademicHierarchy } from "@/lib/database/queries";
import { hydrateQuestionDetails } from "@/lib/search/engine";
import type { QuestionWithDetails } from "@/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Study Resources & Question Bank",
  description:
    "Navigate Course, Branch, Semester, Subject, Chapter, Topic, Notes, Syllabus PDFs, and 2/4/5/8/10-mark Question Bank at Terna Engineering College, Nerul, Navi Mumbai.",
};

export default function ResourcesPage() {
  const h = getAcademicHierarchy();
  const db = readDemoDb();

  const questions = db.questions
    .filter((q) => !q.is_archived && q.verification_status === "PUBLISHED")
    .map((q) => hydrateQuestionDetails(db, q.id))
    .filter((d): d is QuestionWithDetails => d !== null);

  const materials = db.study_materials.filter((m) => m.is_published);

  return (
    <ResourcesHubClient
      departments={h.departments}
      courses={h.courses}
      branches={h.branches}
      semesters={h.semesters}
      subjects={h.subjects}
      chapters={h.chapters}
      materials={materials}
      questions={questions}
    />
  );
}
