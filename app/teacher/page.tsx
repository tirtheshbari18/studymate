import { redirect } from "next/navigation";
import { TeacherPortalClient } from "@/components/dashboard/teacher-portal-client";
import { ErrorState } from "@/components/ui/state-blocks";
import { getCurrentUser } from "@/lib/auth/server";
import { readDemoDb } from "@/lib/database/demo-store";
import { getAcademicHierarchy, getAllDiagrams } from "@/lib/database/queries";
import { hydrateQuestionDetails } from "@/lib/search/engine";
import type { QuestionWithDetails } from "@/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Teacher Portal",
};

export default async function TeacherPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  if (user.role !== "teacher" && user.role !== "admin") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <ErrorState
          title="Teacher Access Required"
          description="Only registered educator and administrator accounts can access the Teacher Contribution & Verification Portal."
        />
      </div>
    );
  }

  const hierarchy = getAcademicHierarchy();
  const diagrams = getAllDiagrams();
  const db = readDemoDb();

  const teacherProfile = db.teacher_profiles.find((tp) => tp.user_id === user.id) ?? null;
  const mySubmissions = db.questions
    .filter((q) => !q.is_archived && q.author_id === user.id)
    .map((q) => hydrateQuestionDetails(db, q.id))
    .filter((d): d is QuestionWithDetails => d !== null);

  const reviewQueue = db.questions
    .filter(
      (q) =>
        !q.is_archived &&
        ["SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"].includes(q.verification_status)
    )
    .map((q) => ({
      details: hydrateQuestionDetails(db, q.id)!,
      reviews: db.verification_reviews.filter((r) => r.question_id === q.id),
    }))
    .filter((item) => Boolean(item.details));

  return (
    <TeacherPortalClient
      user={user}
      subjects={hierarchy.subjects}
      chapters={hierarchy.chapters}
      diagrams={diagrams}
      initialTeacherProfile={teacherProfile}
      initialMySubmissions={mySubmissions}
      initialReviewQueue={reviewQueue}
    />
  );
}
