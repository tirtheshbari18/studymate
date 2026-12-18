import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";
import { hydrateQuestionDetails } from "@/lib/search/engine";
import { slugify } from "@/lib/utils";
import { questionSubmissionSchema } from "@/lib/validation/schemas";
import type { Answer, Question } from "@/types";

export async function GET() {
  try {
    const user = await requireRole(["teacher", "admin"]);
    const db = readDemoDb();
    const teacherProfile = db.teacher_profiles.find((tp) => tp.user_id === user.id) ?? null;

    const mySubmissions = db.questions
      .filter((q) => !q.is_archived && q.author_id === user.id)
      .map((q) => hydrateQuestionDetails(db, q.id))
      .filter((d) => d !== null);

    const reviewQueue = db.questions
      .filter(
        (q) =>
          !q.is_archived &&
          ["SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED"].includes(q.verification_status)
      )
      .map((q) => ({
        details: hydrateQuestionDetails(db, q.id),
        reviews: db.verification_reviews.filter((r) => r.question_id === q.id),
      }))
      .filter((item) => item.details !== null);

    return NextResponse.json({
      teacherProfile,
      mySubmissions,
      reviewQueue,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load teacher workspace." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireRole(["teacher", "admin"]);
    const body = await req.json();
    const parsed = questionSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid submission fields." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const db = readDemoDb();
    const subject = db.subjects.find((s) => s.id === input.subject_id);
    const chapter = db.chapters.find(
      (c) => c.id === input.chapter_id && c.subject_id === input.subject_id
    );
    if (!subject || !chapter) {
      return NextResponse.json(
        { error: "Selected subject and chapter do not match." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const qId = `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const aId = `ans-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const baseSlug = slugify(input.title) || `question-${Date.now()}`;
    const uniqueSlug = db.questions.some((q) => q.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const status = input.submit_for_review ? "SUBMITTED" : "DRAFT";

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
      is_teacher_verified: false,
      verified_by_id: null,
      verified_by_name: null,
      verified_at: null,
      author_id: user.id,
      author_name: user.full_name,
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
      state.teacher_submissions.unshift({
        id: `ts-${Date.now()}`,
        teacher_id: user.id,
        question_id: qId,
        status,
        notes: input.submit_for_review
          ? "Submitted via Teacher Portal for peer review."
          : "Saved as teacher draft.",
        submitted_at: now,
        updated_at: now,
      });
    });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: status === "SUBMITTED" ? "TEACHER_SUBMITTED_QUESTION" : "TEACHER_SAVED_DRAFT",
      entityType: "question",
      entityId: qId,
      details: `${question.title} (${question.marks}M)`,
    });

    return NextResponse.json({ question, answer }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to save teacher submission." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireRole(["teacher", "admin"]);
    const body = await req.json();
    const questionId = typeof body.question_id === "string" ? body.question_id : "";
    if (!questionId) {
      return NextResponse.json({ error: "question_id is required." }, { status: 400 });
    }

    const parsed = questionSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    const input = parsed.data;
    const now = new Date().toISOString();

    const updated = await mutateDemoDb((db) => {
      const q = db.questions.find((item) => item.id === questionId);
      const a = db.answers.find((item) => item.question_id === questionId);
      if (!q || !a) return null;
      if (user.role !== "admin" && q.author_id !== user.id) {
        return "FORBIDDEN";
      }

      q.title = input.title;
      q.question_text = input.question_text;
      q.marks = input.marks;
      q.difficulty = input.difficulty;
      q.estimated_length = input.estimated_length;
      q.is_important = input.is_important;
      q.verification_status = input.submit_for_review ? "SUBMITTED" : "DRAFT";
      q.is_teacher_verified = false;
      q.verified_at = null;
      q.verified_by_id = null;
      q.verified_by_name = null;
      q.updated_at = now;

      a.template_type = input.template_type;
      a.introduction = input.introduction;
      a.definition = input.definition;
      a.sections = input.sections;
      a.steps = input.steps;
      a.code_blocks = input.code_blocks;
      a.formulas = input.formulas;
      a.examples = input.examples;
      a.applications = input.applications;
      a.conclusion = input.conclusion;
      a.exam_tip = input.exam_tip;
      a.keywords = input.keywords;
      a.diagram_ids = input.diagram_ids;
      a.references = input.references;
      a.version += 1;
      a.updated_at = now;

      return q;
    });

    if (updated === "FORBIDDEN") {
      return NextResponse.json({ error: "You can only edit your own submissions." }, { status: 403 });
    }
    if (!updated) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    return NextResponse.json({ question: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update submission." }, { status: 500 });
  }
}
