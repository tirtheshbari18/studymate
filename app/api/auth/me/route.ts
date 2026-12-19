import { NextRequest, NextResponse } from "next/server";
import { AuthError, getCurrentUser, requireAuth, SESSION_COOKIE_NAME } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";
import { getInitials } from "@/lib/utils";
import { profileUpdateSchema } from "@/lib/validation/schemas";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  if (req.nextUrl.searchParams.get("export") === "1") {
    const db = readDemoDb();
    const payload = {
      exported_at: new Date().toISOString(),
      institution: "Terna Engineering College, Nerul, Navi Mumbai",
      profile: user,
      bookmarks: db.bookmarks.filter((b) => b.user_id === user.id),
      personal_notes: db.personal_notes.filter((n) => n.user_id === user.id),
      progress: db.student_progress.filter((p) => p.user_id === user.id),
      downloads: db.downloads.filter((d) => d.user_id === user.id),
    };
    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": 'attachment; filename="terna-engineering-my-data.json"',
      },
    });
  }

  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile update." },
        { status: 400 }
      );
    }

    const updated = await mutateDemoDb((db) => {
      const target = db.profiles.find((p) => p.id === user.id);
      if (!target) return null;
      target.full_name = parsed.data.full_name;
      target.avatar_initials = getInitials(parsed.data.full_name);
      target.department_id = parsed.data.department_id ?? target.department_id ?? null;
      target.course_id = parsed.data.course_id ?? target.course_id ?? null;
      target.branch_id = parsed.data.branch_id ?? target.branch_id ?? null;
      target.semester_id = parsed.data.semester_id ?? target.semester_id ?? null;
      if (parsed.data.roll_number !== undefined) target.roll_number = parsed.data.roll_number;
      if (parsed.data.phone !== undefined) target.phone = parsed.data.phone;
      target.preferred_language = parsed.data.preferred_language;
      if (parsed.data.bio !== undefined) target.bio = parsed.data.bio;
      target.updated_at = new Date().toISOString();
      return target;
    });

    if (!updated) {
      return NextResponse.json({ error: "Profile not found." }, { status: 404 });
    }
    return NextResponse.json({ user: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await requireAuth();
    if (user.role === "admin") {
      return NextResponse.json(
        { error: "Administrator accounts cannot self-delete via this endpoint." },
        { status: 403 }
      );
    }

    await mutateDemoDb((db) => {
      const target = db.profiles.find((p) => p.id === user.id);
      if (target) {
        target.is_active = false;
        target.updated_at = new Date().toISOString();
      }
      db.bookmarks = db.bookmarks.filter((b) => b.user_id !== user.id);
      db.personal_notes = db.personal_notes.filter((n) => n.user_id !== user.id);
      db.student_progress = db.student_progress.filter((p) => p.user_id !== user.id);
      db.revision_targets = db.revision_targets.filter((r) => r.user_id !== user.id);
    });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "USER_ACCOUNT_DEACTIVATED",
      entityType: "profile",
      entityId: user.id,
      details: "Self-service privacy deactivation & personal study data purge.",
    });

    const isHttps =
      req.nextUrl.protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
    const res = NextResponse.json({
      ok: true,
      message: "Your account has been deactivated and personal study data removed.",
    });
    res.cookies.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 0,
    });
    return res;
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to process account deletion." }, { status: 500 });
  }
}
