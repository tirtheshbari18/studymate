import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { generateWorkbookPdfBuffer } from "@/lib/pdf/server-pdf";
import { hydrateQuestionDetails } from "@/lib/search/engine";
import type { QuestionWithDetails } from "@/types";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const type = sp.get("type") || "question";
    const id = sp.get("id") || "";
    const idsParam = sp.get("ids") || "";
    const marksParam = sp.get("marks");
    const marksFilter = marksParam ? Number(marksParam) : null;

    const db = readDemoDb();
    let items: QuestionWithDetails[] = [];
    let title = "ExamEase Examination Answer Workbook";
    let subtitle = "Structured syllabus-oriented model answers";
    let institutionName = "ExamEase Demonstration Hierarchy";
    let subjectName = "Multi-Subject Selection";
    let semesterOrStandard = "All Semesters / Standards";
    let chapterName: string | undefined;

    if (type === "question" && id) {
      const detail = hydrateQuestionDetails(db, id);
      if (detail && detail.question.verification_status === "PUBLISHED") {
        items = [detail];
        title = detail.question.title;
        subtitle = `${detail.question.marks}-Mark Structured Model Answer`;
        institutionName =
          detail.university?.name || detail.education_board?.name || institutionName;
        subjectName = `${detail.subject.title} (${detail.subject.code})`;
        semesterOrStandard =
          detail.semester?.name || detail.standard?.name || semesterOrStandard;
        chapterName = detail.chapter.title;
      }
    } else if (type === "chapter" && id) {
      const chapter = db.chapters.find((c) => c.id === id || c.slug === id);
      if (chapter) {
        const subject = db.subjects.find((s) => s.id === chapter.subject_id);
        items = db.questions
          .filter(
            (q) =>
              q.chapter_id === chapter.id &&
              !q.is_archived &&
              q.verification_status === "PUBLISHED" &&
              (!marksFilter || q.marks === marksFilter)
          )
          .map((q) => hydrateQuestionDetails(db, q.id))
          .filter((d): d is QuestionWithDetails => d !== null);

        title = `${chapter.title} — Chapter Workbook`;
        subtitle = marksFilter
          ? `Filtered for ${marksFilter}-Mark Questions`
          : chapter.overview;
        chapterName = chapter.title;
        if (subject) {
          subjectName = `${subject.title} (${subject.code})`;
          const uni = subject.university_id
            ? db.universities.find((u) => u.id === subject.university_id)
            : null;
          const board = subject.education_board_id
            ? db.education_boards.find((b) => b.id === subject.education_board_id)
            : null;
          const sem = db.semesters.find((s) => s.id === subject.semester_id);
          institutionName = uni?.name || board?.name || institutionName;
          semesterOrStandard = sem?.name || semesterOrStandard;
        }
      }
    } else if (type === "subject" && id) {
      const subject = db.subjects.find((s) => s.id === id || s.slug === id);
      if (subject) {
        items = db.questions
          .filter(
            (q) =>
              q.subject_id === subject.id &&
              !q.is_archived &&
              q.verification_status === "PUBLISHED" &&
              (!marksFilter || q.marks === marksFilter)
          )
          .map((q) => hydrateQuestionDetails(db, q.id))
          .filter((d): d is QuestionWithDetails => d !== null);
        title = `${subject.title} — Complete Subject Workbook`;
        subtitle = marksFilter
          ? `All ${marksFilter}-Mark Questions & Answers`
          : subject.overview;
        subjectName = `${subject.title} (${subject.code})`;
        const uni = subject.university_id
          ? db.universities.find((u) => u.id === subject.university_id)
          : null;
        const board = subject.education_board_id
          ? db.education_boards.find((b) => b.id === subject.education_board_id)
          : null;
        const sem = db.semesters.find((s) => s.id === subject.semester_id);
        institutionName = uni?.name || board?.name || institutionName;
        semesterOrStandard = sem?.name || semesterOrStandard;
      }
    } else if (type === "collection" && id) {
      const col = db.collections.find((c) => c.id === id);
      if (col) {
        const qIds = db.collection_questions
          .filter((cq) => cq.collection_id === col.id)
          .map((cq) => cq.question_id);
        items = qIds
          .map((qId) => hydrateQuestionDetails(db, qId))
          .filter(
            (d): d is QuestionWithDetails =>
              d !== null && d.question.verification_status === "PUBLISHED"
          );
        title = `${col.name} — Custom Workbook`;
        subtitle = col.description || "Custom curated student question collection";
      }
    } else if (type === "marks" && marksFilter) {
      items = db.questions
        .filter(
          (q) =>
            !q.is_archived &&
            q.verification_status === "PUBLISHED" &&
            q.marks === marksFilter
        )
        .map((q) => hydrateQuestionDetails(db, q.id))
        .filter((d): d is QuestionWithDetails => d !== null);
      title = `ExamEase ${marksFilter}-Mark Question Workbook`;
      subtitle = `All published ${marksFilter}-mark examination model answers`;
    } else if (type === "custom" && idsParam) {
      const idList = idsParam.split(",").filter(Boolean).slice(0, 40);
      items = idList
        .map((qId) => hydrateQuestionDetails(db, qId))
        .filter(
          (d): d is QuestionWithDetails =>
            d !== null && d.question.verification_status === "PUBLISHED"
        );
      title = "Custom Selected Questions Workbook";
      subtitle = `${items.length} selected examination answers`;
    }

    if (items.length === 0) {
      return NextResponse.json(
        { error: "No published questions found for the requested PDF workbook." },
        { status: 404 }
      );
    }

    const user = await getCurrentUser();
    if (user && items[0]) {
      const first = items[0];
      await mutateDemoDb((state) => {
        state.study_history.unshift({
          id: `sh-${Date.now()}`,
          user_id: user.id,
          question_id: first.question.id,
          chapter_id: first.chapter.id,
          subject_id: first.subject.id,
          action: "downloaded_pdf",
          created_at: new Date().toISOString(),
        });
      });
    }

    const pdfBuffer = generateWorkbookPdfBuffer({
      title,
      subtitle,
      institutionName,
      subjectName,
      semesterOrStandard,
      chapterName,
      items,
    });

    const safeFilename =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60) || "examease-workbook";

    return new NextResponse(Buffer.from(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeFilename}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to generate PDF workbook." }, { status: 500 });
  }
}
