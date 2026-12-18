import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAuth } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { hydrateQuestionDetails } from "@/lib/search/engine";
import { progressUpdateSchema } from "@/lib/validation/schemas";

export async function GET() {
  try {
    const user = await requireAuth();
    const db = readDemoDb();
    const progress = db.student_progress.filter((p) => p.user_id === user.id);
    const history = db.study_history
      .filter((h) => h.user_id === user.id)
      .slice(0, 20)
      .map((h) => ({
        ...h,
        details: hydrateQuestionDetails(db, h.question_id),
      }))
      .filter((h) => h.details !== null);

    return NextResponse.json({ progress, history });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load progress." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();

    if (body.kind === "history" && typeof body.question_id === "string") {
      const db = readDemoDb();
      const q = db.questions.find((item) => item.id === body.question_id);
      if (!q) return NextResponse.json({ error: "Question not found." }, { status: 404 });

      await mutateDemoDb((state) => {
        state.study_history.unshift({
          id: `sh-${Date.now()}`,
          user_id: user.id,
          question_id: q.id,
          chapter_id: q.chapter_id,
          subject_id: q.subject_id,
          action:
            body.action === "practiced" || body.action === "downloaded_pdf"
              ? body.action
              : "viewed",
          created_at: new Date().toISOString(),
        });
        if (state.study_history.length > 100) state.study_history.length = 100;
      });
      return NextResponse.json({ ok: true });
    }

    const parsed = progressUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid progress payload." }, { status: 400 });
    }

    const { chapter_id, subject_id, completed, mastery_percent } = parsed.data;
    const now = new Date().toISOString();

    const record = await mutateDemoDb((db) => {
      const existing = db.student_progress.find(
        (p) => p.user_id === user.id && p.chapter_id === chapter_id
      );
      if (existing) {
        existing.completed = completed;
        existing.mastery_percent = mastery_percent ?? (completed ? 100 : 50);
        existing.last_studied_at = now;
        return existing;
      }
      const created = {
        id: `sp-${Date.now()}`,
        user_id: user.id,
        chapter_id,
        subject_id,
        completed,
        mastery_percent: mastery_percent ?? (completed ? 100 : 50),
        last_studied_at: now,
      };
      db.student_progress.push(created);
      return created;
    });

    return NextResponse.json({ progress: record });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to save progress." }, { status: 500 });
  }
}
