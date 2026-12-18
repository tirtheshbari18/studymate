import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAuth } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { hydrateQuestionDetails } from "@/lib/search/engine";
import { collectionCreateSchema, collectionItemSchema } from "@/lib/validation/schemas";

export async function GET() {
  try {
    const user = await requireAuth();
    const db = readDemoDb();
    const collections = db.collections
      .filter((c) => c.user_id === user.id)
      .map((c) => {
        const items = db.collection_questions
          .filter((cq) => cq.collection_id === c.id)
          .map((cq) => hydrateQuestionDetails(db, cq.question_id))
          .filter((d) => d !== null);
        return { ...c, items };
      });
    return NextResponse.json({ collections });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to fetch collections." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = collectionCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    const now = new Date().toISOString();
    const created = await mutateDemoDb((db) => {
      const col = {
        id: `col-${Date.now()}`,
        user_id: user.id,
        name: parsed.data.name,
        description: parsed.data.description,
        created_at: now,
        updated_at: now,
      };
      db.collections.unshift(col);
      return col;
    });

    return NextResponse.json({ collection: { ...created, items: [] } }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to create collection." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = collectionItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid collection item payload." }, { status: 400 });
    }

    const { collection_id, question_id } = parsed.data;
    const result = await mutateDemoDb((db) => {
      const col = db.collections.find((c) => c.id === collection_id && c.user_id === user.id);
      if (!col) return null;

      const idx = db.collection_questions.findIndex(
        (cq) => cq.collection_id === collection_id && cq.question_id === question_id
      );
      if (idx >= 0) {
        db.collection_questions.splice(idx, 1);
        return { added: false };
      }

      db.collection_questions.push({
        id: `cq-${Date.now()}`,
        collection_id,
        question_id,
        added_at: new Date().toISOString(),
      });
      return { added: true };
    });

    if (!result) {
      return NextResponse.json({ error: "Collection not found." }, { status: 404 });
    }
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update collection." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await requireAuth();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Collection ID required." }, { status: 400 });
    }

    const removed = await mutateDemoDb((db) => {
      const idx = db.collections.findIndex((c) => c.id === id && c.user_id === user.id);
      if (idx < 0) return false;
      db.collections.splice(idx, 1);
      db.collection_questions = db.collection_questions.filter((cq) => cq.collection_id !== id);
      return true;
    });

    if (!removed) {
      return NextResponse.json({ error: "Collection not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to delete collection." }, { status: 500 });
  }
}
