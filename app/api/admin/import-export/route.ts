import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";
import { slugify } from "@/lib/utils";
import type { Answer, Question } from "@/types";

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export async function GET(req: NextRequest) {
  try {
    await requireRole(["admin"]);
    const format = req.nextUrl.searchParams.get("format") || "json";
    const db = readDemoDb();

    const rows = db.questions
      .filter((q) => !q.is_archived)
      .map((q) => {
        const a = db.answers.find((ans) => ans.question_id === q.id);
        const s = db.subjects.find((sub) => sub.id === q.subject_id);
        const c = db.chapters.find((ch) => ch.id === q.chapter_id);
        return {
          id: q.id,
          subject_id: q.subject_id,
          subject_title: s?.title ?? "",
          chapter_id: q.chapter_id,
          chapter_title: c?.title ?? "",
          question_number: q.question_number,
          title: q.title,
          question_text: q.question_text,
          marks: q.marks,
          difficulty: q.difficulty,
          verification_status: q.verification_status,
          definition: a?.definition ?? "",
          keywords: a?.keywords.join("|") ?? "",
        };
      });

    if (format === "csv") {
      const headers = [
        "subject_id",
        "chapter_id",
        "question_number",
        "title",
        "question_text",
        "marks",
        "difficulty",
        "definition",
        "keywords",
      ];
      const lines = [
        headers.join(","),
        ...rows.map((r) =>
          [
            escapeCsvCell(r.subject_id),
            escapeCsvCell(r.chapter_id),
            escapeCsvCell(r.question_number),
            escapeCsvCell(r.title),
            escapeCsvCell(r.question_text),
            String(r.marks),
            escapeCsvCell(r.difficulty),
            escapeCsvCell(r.definition),
            escapeCsvCell(r.keywords),
          ].join(",")
        ),
      ];
      return new NextResponse(lines.join("\n"), {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="terna-engineering-questions-export.csv"',
        },
      });
    }

    return NextResponse.json({ count: rows.length, items: rows });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Export failed." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireRole(["admin"]);
    const body = await req.json();
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json({ error: "Provide an items array to import." }, { status: 400 });
    }

    const now = new Date().toISOString();
    const result = await mutateDemoDb((db) => {
      let imported = 0;
      let skippedDuplicates = 0;

      for (const raw of items.slice(0, 100)) {
        const title = String(raw.title || "").trim();
        const questionText = String(raw.question_text || title).trim();
        const subjectId = String(raw.subject_id || "").trim();
        const chapterId = String(raw.chapter_id || "").trim();
        const marks = Number(raw.marks || 5);

        if (!title || !subjectId || !chapterId) continue;

        const isDup = db.questions.some(
          (q) =>
            !q.is_archived &&
            q.chapter_id === chapterId &&
            q.title.toLowerCase() === title.toLowerCase()
        );
        if (isDup) {
          skippedDuplicates += 1;
          continue;
        }

        const qId = `q-imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const q: Question = {
          id: qId,
          subject_id: subjectId,
          chapter_id: chapterId,
          question_number: String(raw.question_number || "Q.Imp"),
          title,
          slug: `${slugify(title) || "imported"}-${Date.now().toString().slice(-4)}`,
          question_text: questionText,
          marks: Number.isNaN(marks) ? 5 : marks,
          difficulty:
            raw.difficulty === "easy" || raw.difficulty === "hard" ? raw.difficulty : "medium",
          estimated_length: marks <= 2 ? "45-65 words" : marks >= 8 ? "350-450 words" : "160-220 words",
          is_important: Boolean(raw.is_important),
          verification_status: "DRAFT",
          is_faculty_reviewed: false,
          author_id: admin.id,
          author_name: admin.full_name,
          is_demo: true,
          created_at: now,
          updated_at: now,
        };

        const ans: Answer = {
          id: `ans-imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          question_id: qId,
          template_type: marks <= 2 ? "2-mark" : marks >= 8 ? "10-mark" : "5-mark",
          introduction: String(raw.introduction || ""),
          definition: String(raw.definition || "Imported answer pending faculty review."),
          sections: [],
          steps: [],
          code_blocks: [],
          formulas: [],
          examples: [],
          applications: [],
          conclusion: String(raw.conclusion || ""),
          exam_tip: String(raw.exam_tip || ""),
          references: [{ title: "Bulk Import (Demo)", source: admin.full_name }],
          diagram_ids: [],
          keywords: String(raw.keywords || "")
            .split("|")
            .map((k) => k.trim())
            .filter(Boolean),
          version: 1,
          updated_at: now,
        };

        db.questions.unshift(q);
        db.answers.unshift(ans);
        imported += 1;
      }

      return { imported, skippedDuplicates };
    });

    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "BULK_IMPORT_QUESTIONS",
      entityType: "question",
      entityId: "bulk",
      details: `Imported ${result.imported}, skipped ${result.skippedDuplicates} duplicates.`,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Import failed." }, { status: 500 });
  }
}
