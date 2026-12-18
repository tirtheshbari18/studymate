import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";

export async function GET() {
  try {
    await requireRole(["admin"]);
    const db = readDemoDb();
    const users = db.profiles.map((p) => ({
      ...p,
      teacherProfile: db.teacher_profiles.find((tp) => tp.user_id === p.id) ?? null,
    }));
    return NextResponse.json({ users });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load users." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await requireRole(["admin"]);
    const body = await req.json();
    const userId = String(body.user_id || "");
    if (!userId) {
      return NextResponse.json({ error: "user_id required." }, { status: 400 });
    }

    const updated = await mutateDemoDb((db) => {
      const profile = db.profiles.find((p) => p.id === userId);
      if (!profile) return null;

      if (typeof body.is_active === "boolean" && userId !== admin.id) {
        profile.is_active = body.is_active;
      }
      if (typeof body.can_approve === "boolean") {
        let tp = db.teacher_profiles.find((t) => t.user_id === userId);
        if (!tp) {
          tp = {
            id: `tp-${Date.now()}`,
            user_id: userId,
            designation: "Reviewer",
            department: "Academic",
            institution_name: "ExamEase",
            subject_ids: [],
            can_approve: body.can_approve,
            public_display_authorized: true,
            created_at: new Date().toISOString(),
          };
          db.teacher_profiles.push(tp);
        } else {
          tp.can_approve = body.can_approve;
        }
      }
      profile.updated_at = new Date().toISOString();
      return profile;
    });

    if (!updated) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    await recordAuditLog({
      actorId: admin.id,
      actorEmail: admin.email,
      actorRole: admin.role,
      action: "ADMIN_UPDATE_USER",
      entityType: "profile",
      entityId: userId,
      details: `Updated permissions/status for ${updated.email}`,
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update user." }, { status: 500 });
  }
}
