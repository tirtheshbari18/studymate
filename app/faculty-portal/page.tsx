import { redirect } from "next/navigation";
import { FacultyPortalClient } from "@/components/dashboard/faculty-portal-client";
import { ErrorState } from "@/components/ui/state-blocks";
import { getCurrentUser } from "@/lib/auth/server";
import { readDemoDb } from "@/lib/database/demo-store";
import { getAcademicHierarchy, getAllDiagrams } from "@/lib/database/queries";
import { hydrateQuestionDetails } from "@/lib/search/engine";
import type { QuestionWithDetails } from "@/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Faculty Portal",
};

export default async function FacultyPortalPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  if (user.role !== "faculty" && user.role !== "admin") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <ErrorState
          title="403 — Faculty Access Required"
          description="Only registered faculty and administrator accounts can access the Kasturi College of Engineering Faculty Portal."
        />
      </div>
    );
  }

  const hierarchy = getAcademicHierarchy();
  const diagrams = getAllDiagrams();
  const db = readDemoDb();

  const facultyProfile = db.faculty.find((f) => f.user_id === user.id) ?? null;
  const authorizedSubjectIds =
    user.role === "admin"
      ? hierarchy.subjects.map((s) => s.id)
      : facultyProfile?.subject_ids ?? [];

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
      approvals: db.content_approvals.filter((r) => r.question_id === q.id),
    }))
    .filter((item) => Boolean(item.details));

  const myAssignments = db.assignments.filter(
    (a) => user.role === "admin" || a.faculty_id === user.id || authorizedSubjectIds.includes(a.subject_id)
  );
  const myMaterials = db.study_materials.filter(
    (m) =>
      user.role === "admin" ||
      m.uploaded_by === user.id ||
      (m.subject_id && authorizedSubjectIds.includes(m.subject_id))
  );
  const studentFeedback = db.feedback.filter(
    (fb) =>
      user.role === "admin" ||
      !fb.subject_id ||
      authorizedSubjectIds.includes(fb.subject_id) ||
      fb.department_id === facultyProfile?.department_id
  );

  return (
    <FacultyPortalClient
      user={user}
      subjects={hierarchy.subjects}
      chapters={hierarchy.chapters}
      diagrams={diagrams}
      initialFacultyProfile={facultyProfile}
      initialAuthorizedSubjectIds={authorizedSubjectIds}
      initialMySubmissions={mySubmissions}
      initialReviewQueue={reviewQueue}
      initialAssignments={myAssignments}
      initialMaterials={myMaterials}
      initialFeedback={studentFeedback}
    />
  );
}
