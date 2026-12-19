import { PrintClient } from "@/components/workbooks/print-client";
import { EmptyState } from "@/components/ui/state-blocks";
import { readDemoDb } from "@/lib/database/demo-store";
import { hydrateQuestionDetails } from "@/lib/search/engine";
import type { QuestionWithDetails } from "@/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Print A4 Workbook",
};

export default async function PrintPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; id?: string; ids?: string }>;
}) {
  const sp = await searchParams;
  const db = readDemoDb();
  let items: QuestionWithDetails[] = [];
  let title = "Terna Engineering College, Nerul — Printable Study Workbook";

  if (sp.ids) {
    const ids = sp.ids.split(",").filter(Boolean);
    items = ids
      .map((id) => hydrateQuestionDetails(db, id))
      .filter(
        (d): d is QuestionWithDetails =>
          d !== null && d.question.verification_status === "PUBLISHED"
      );
  } else if (sp.type === "subject" && sp.id) {
    const subj = db.subjects.find((s) => s.id === sp.id || s.slug === sp.id);
    if (subj) {
      title = `${subj.title} (${subj.code}) — Complete Subject Workbook`;
      items = db.questions
        .filter(
          (q) =>
            q.subject_id === subj.id &&
            !q.is_archived &&
            q.verification_status === "PUBLISHED"
        )
        .map((q) => hydrateQuestionDetails(db, q.id))
        .filter((d): d is QuestionWithDetails => d !== null);
    }
  } else {
    items = db.questions
      .filter((q) => !q.is_archived && q.verification_status === "PUBLISHED")
      .slice(0, 6)
      .map((q) => hydrateQuestionDetails(db, q.id))
      .filter((d): d is QuestionWithDetails => d !== null);
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState
          title="No questions selected for printing"
          description="Browse a subject or chapter and click Print to open an A4 workbook layout."
          actionLabel="Browse Workbooks"
          actionHref="/browse"
        />
      </div>
    );
  }

  return <PrintClient title={title} items={items} />;
}
