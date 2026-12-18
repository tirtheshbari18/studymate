import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";
import { hydrateQuestionDetails } from "@/lib/search/engine";
import { slugify } from "@/lib/utils";
import { questionSubmissionSchema } from "@/lib/validation/schemas";
import type { Answer, Question, VerificationWorkflowStatus } from "@/types";

export async function GET() {
  try {
    await requireRole(["admin"]);
    const db = readDemoDb();
    const items = db.questions.map((q) => ({
      question: q,
      answer: db.answers.find((a) => a.question_id === q.id) ?? null,
      subject: db.subjects.find((s) => s.id === q.subject_id) ?? null,
      chapter: db.chapters.find((c) => c.id === q.chapter_id) ?? null,
      details: hydrateQuestionDetails(db, q.id),
    }));
    return NextResponse.json({ items });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to fetch questions." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireRole(["admin"]);
    const body = await req.json();
    const parsed = questionSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid question payload." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const db = readDemoDb();
    const duplicate = db.questions.find(
      (q) =>
        !q.is_archived &&
        q.chapter_id === input.chapter_id &&
        q.title.trim().toLowerCase() === input.title.trim().toLowerCase()
    );
    if (duplicate) {
      return NextResponse.json(
        { error: `Duplicate question detected in this chapter: "${duplicate.title}".` },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const qId = `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const aId = `ans-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const baseSlug = slugify(input.title) || `question-${Date.now()}`;
    const uniqueSlug = db.questions.some((q) => q.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const status: VerificationWorkflowStatus = input.publish_immediately ? "PUBLISHED" : "DRAFT";

    const question: Question = {
      id: qId,
      subject_id: input.subject_id,
      chapter_id: input.chapter_id,
      topic_id: input.topic_id || null,
      question_number: input.question_number,
      title: input.title,
      slug: uniqueSlug,
      question_text: input.question_text,
      marks: input.marks,
      difficulty: input.difficulty,
      estimated_length: input.estimated_length,
      is_important: input.is_important,
      verification_status: status,
      is_teacher_verified: false, // Admin creation alone never falsely claims teacher verification
      author_id: admin.id,
      author_name: admin.full_name,
      is_demo: true,
      translations: input.translations,
      created_at: now,
      updated_at: now,
    };

    const answer: Answer = {
      id: aId,
      question_id: qId,
      template_type: input.template_type,
      introduction: input.introduction,
      definition: input.definition,
      sections: input.sections,
      steps: input.steps,
      code_blocks: input.code_blocks,
      formulas: input.formulas,
      examples: input.examples,
      applications: input.applications,
      conclusion: input.conclusion,
      exam_tip: input.exam_tip,
      references: input.references,
      diagram_ids: input.diagram_ids,
      keywords: input.keywords,
      version: 1,
      updated_at: now,
    };

    await mutateDemoDb((state) => {
      state.questions.unshift(question);
      state.answers.unshift(answer);
    });

    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: status === "PUBLISHED" ? "ADMIN_PUBLISHED_QUESTION" : "ADMIN_CREATED_DRAFT",
      entityType: "question",
      entityId: qId,
      details: `${question.title} (${question.marks}M)`,
    });

    return NextResponse.json({ question, answer }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to save question." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireRole(["admin"]);
    const body = await req.json();
    const id = typeof body.id === "string" ? body.id : "";
    const action = typeof body.action === "string" ? body.action : "";
    if (!id) {
      return NextResponse.json({ error: "Question id is required." }, { status: 400 });
    }

    const now = new Date().toISOString();
    const updated = await mutateDemoDb((db) => {
      const q = db.questions.find((item) => item.id === id);
      if (!q) return null;

      if (action === "publish") {
        q.verification_status = "PUBLISHED";
        q.is_archived = false;
      } else if (action === "unpublish") {
        q.verification_status = "DRAFT";
      } else if (action === "archive") {
        q.is_archived = true;
      } else if (action === "restore") {
        q.is_archived = false;
      } else if (typeof body.title === "string") {
        q.title = body.title.trim();
        if (typeof body.marks === "number") q.marks = body.marks;
        if (typeof body.question_text === "string") q.question_text = body.question_text.trim();
        if (typeof body.is_important === "boolean") q.is_important = body.is_important;
        const ans = db.answers.find((a) => a.question_id === q.id);
        if (ans && typeof body.definition === "string") {
          ans.definition = body.definition;
          ans.version += 1;
          ans.updated_at = now;
        }
      }
      q.updated_at = now;
      return q;
    });

    if (!updated) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: `ADMIN_${(action || "EDIT").toUpperCase()}_QUESTION`,
      entityType: "question",
      entityId: id,
      details: updated.title,
    });

    return NextResponse.json({ question: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update question." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireRole(["admin"]);
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Question id is required." }, { status: 400 });
    }

    const ok = await mutateDemoDb((db) => {
      const idx = db.questions.findIndex((q) => q.id === id);
      if (idx < 0) return false;
      db.questions.splice(idx, 1);
      db.answers = db.answers.filter((a) => a.question_id !== id);
      return true;
    });

    if (!ok) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "ADMIN_DELETE_QUESTION",
      entityType: "question",
      entityId: id,
      details: `Permanently removed question ${id}`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to delete question." }, { status: 500 });
  }
}
