import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import {
  generateInstitutionalDocumentPdfBuffer,
  generateWorkbookPdfBuffer,
} from "@/lib/pdf/server-pdf";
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
    const inline = sp.get("inline") === "1";

    const db = readDemoDb();

    // Special Institutional PDF exports: Academic Calendar & Admissions Info
    if (type === "calendar") {
      const pdfBuf = generateInstitutionalDocumentPdfBuffer({
        title: "Academic Calendar (Demo Placeholder)",
        subtitle: "Terna Engineering College, Nerul — Editable Academic Schedule",
        category: "Academic Calendar",
        sections: db.academic_calendar_events.map((ev) => ({
          heading: `${ev.title} (${ev.term_label})`,
          lines: [
            `Dates: ${ev.start_date} to ${ev.end_date} | Category: ${ev.category.toUpperCase()}`,
            ev.description,
          ],
        })),
      });
      return new NextResponse(Buffer.from(pdfBuf), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="terna-engineering-academic-calendar.pdf"`,
          "Cache-Control": "no-store",
        },
      });
    }

    if (type === "admissions") {
      const adm = db.website_settings.admissions_config;
      const pdfBuf = generateInstitutionalDocumentPdfBuffer({
        title: "Admissions Information Brochure (Configurable)",
        subtitle: "Terna Engineering College, Nerul — Courses, CAP Pathway & Enquiry Guide",
        category: "Admissions Guide",
        sections: [
          { heading: "Admissions Overview", lines: [adm.overview] },
          { heading: "Eligibility Criteria (Editable Placeholder)", lines: [adm.eligibility] },
          { heading: "Admission Procedure", lines: adm.procedure_steps },
          { heading: "Required Documents Checklist", lines: adm.required_documents },
          { heading: "Fee Information (Placeholder)", lines: [adm.fee_information] },
        ],
      });
      return new NextResponse(Buffer.from(pdfBuf), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="terna-engineering-admissions-guide.pdf"`,
          "Cache-Control": "no-store",
        },
      });
    }

    let items: QuestionWithDetails[] = [];
    let title = "Terna Engineering College Study Workbook";
    let subtitle = "Structured syllabus-oriented study material (Demo)";
    let institutionName = "Terna Engineering College, Nerul, Navi Mumbai";
    let subjectName = "Multi-Subject Selection";
    let semesterOrStandard = "All Semesters";
    let chapterName: string | undefined;

    if (type === "question" && id) {
      const detail = hydrateQuestionDetails(db, id);
      if (detail && detail.question.verification_status === "PUBLISHED") {
        items = [detail];
        title = detail.question.title;
        subtitle = `${detail.question.marks}-Mark Structured Study Answer`;
        institutionName = detail.department?.name
          ? `Terna Engineering College, Nerul — ${detail.department.name}`
          : institutionName;
        subjectName = `${detail.subject.title} (${detail.subject.code})`;
        semesterOrStandard = detail.semester?.name || semesterOrStandard;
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
        subtitle = marksFilter ? `Filtered for ${marksFilter}-Mark Questions` : chapter.overview;
        chapterName = chapter.title;
        if (subject) {
          subjectName = `${subject.title} (${subject.code})`;
          const dept = subject.department_id
            ? db.departments.find((d) => d.id === subject.department_id)
            : null;
          const sem = db.semesters.find((s) => s.id === subject.semester_id);
          if (dept) institutionName = `Terna Engineering College, Nerul — ${dept.name}`;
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
        title = `${subject.title} — Subject Study Workbook`;
        subtitle = marksFilter ? `All ${marksFilter}-Mark Questions & Answers` : subject.overview;
        subjectName = `${subject.title} (${subject.code})`;
        const dept = subject.department_id
          ? db.departments.find((d) => d.id === subject.department_id)
          : null;
        const sem = db.semesters.find((s) => s.id === subject.semester_id);
        if (dept) institutionName = `Terna Engineering College, Nerul — ${dept.name}`;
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
      title = `Terna Engineering College, Nerul — ${marksFilter}-Mark Question Bank`;
      subtitle = `All published ${marksFilter}-mark study answers`;
    } else if (type === "custom" && idsParam) {
      const idList = idsParam.split(",").filter(Boolean).slice(0, 40);
      items = idList
        .map((qId) => hydrateQuestionDetails(db, qId))
        .filter(
          (d): d is QuestionWithDetails =>
            d !== null && d.question.verification_status === "PUBLISHED"
        );
      title = "Terna Engineering College, Nerul — Selected Questions Workbook";
      subtitle = `${items.length} selected study answers`;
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
        state.downloads.unshift({
          id: `dl-${Date.now()}`,
          user_id: user.id,
          question_id: first.question.id,
          material_id: null,
          title,
          resource_kind: "workbook_pdf",
          downloaded_at: new Date().toISOString(),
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
        .slice(0, 60) || "terna-engineering-workbook";

    return new NextResponse(Buffer.from(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${safeFilename}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to generate PDF workbook." }, { status: 500 });
  }
}
