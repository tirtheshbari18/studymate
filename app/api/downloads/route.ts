import { NextRequest, NextResponse } from "next/server";
import { AuthError, getCurrentUser, requireAuth } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";

export async function GET() {
  try {
    const user = await requireAuth();
    const db = readDemoDb();
    const downloads = db.downloads.filter((d) => d.user_id === user.id).slice(0, 40);
    return NextResponse.json({ downloads });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to fetch download history." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ tracked: false });
  const body = await req.json().catch(() => ({}));
  const title = String(body.title || "Study Resource").trim();
  const resourceKind = String(body.resource_kind || "pdf");

  const entry = await mutateDemoDb((db) => {
    const item = {
      id: `dl-${Date.now()}`,
      user_id: user.id,
      material_id: typeof body.material_id === "string" ? body.material_id : null,
      question_id: typeof body.question_id === "string" ? body.question_id : null,
      title,
      resource_kind: resourceKind,
      downloaded_at: new Date().toISOString(),
    };
    db.downloads.unshift(item);
    if (db.downloads.length > 200) db.downloads.length = 200;
    return item;
  });

  return NextResponse.json({ tracked: true, download: entry });
}
