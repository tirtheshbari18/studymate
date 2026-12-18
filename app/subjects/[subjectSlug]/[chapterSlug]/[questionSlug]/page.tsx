import { notFound } from "next/navigation";
import { PortalShell } from "@/components/layout/portal-sidebar";
import { AnswerWorkbookViewer } from "@/components/workbooks/answer-workbook-viewer";
import { getCurrentUser } from "@/lib/auth/server";
import { getQuestionBySlugs } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export default async function QuestionPage({
  params,
}: {
  params: Promise<{ subjectSlug: string; chapterSlug: string; questionSlug: string }>;
}) {
  const { subjectSlug, chapterSlug, questionSlug } = await params;
  const user = await getCurrentUser();
  const allowUnpublished = Boolean(user && (user.role === "teacher" || user.role === "admin"));

  const data = getQuestionBySlugs(subjectSlug, chapterSlug, questionSlug, allowUnpublished);
  if (!data) notFound();

  return (
    <PortalShell>
      <AnswerWorkbookViewer
        details={data.details}
        prevQuestion={data.prevQuestion}
        nextQuestion={data.nextQuestion}
        relatedQuestions={data.relatedQuestions}
      />
    </PortalShell>
  );
}
