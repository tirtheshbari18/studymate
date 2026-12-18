import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAuth } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { hydrateQuestionDetails } from "@/lib/search/engine";
import { bookmarkToggleSchema } from "@/lib/validation/schemas";

export async function GET() {
  try {
    const user = await requireAuth();
    const db = readDemoDb();
    const bookmarks = db.bookmarks
      .filter((b) => b.user_id === user.id)
      .map((b) => ({
        ...b,
        details: hydrateQuestionDetails(db, b.question_id),
      }))
      .filter((item) => item.details !== null);

    return NextResponse.json({ bookmarks });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load bookmarks." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = bookmarkToggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid bookmark request." }, { status: 400 });
    }

    const { question_id, marked_for_revision } = parsed.data;
    const db = readDemoDb();
    const q = db.questions.find((item) => item.id === question_id);
    if (!q) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    const result = await mutateDemoDb((state) => {
      const idx = state.bookmarks.findIndex(
        (b) => b.user_id === user.id && b.question_id === question_id
      );

      if (idx >= 0) {
        if (marked_for_revision !== undefined) {
          state.bookmarks[idx].marked_for_revision = marked_for_revision;
          return { bookmarked: true, marked_for_revision };
        }
        state.bookmarks.splice(idx, 1);
        return { bookmarked: false, marked_for_revision: false };
      }

      state.bookmarks.unshift({
        id: `bm-${Date.now()}`,
        user_id: user.id,
        question_id,
        marked_for_revision: marked_for_revision ?? false,
        created_at: new Date().toISOString(),
      });
      return { bookmarked: true, marked_for_revision: marked_for_revision ?? false };
    });

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update bookmark." }, { status: 500 });
  }
}
