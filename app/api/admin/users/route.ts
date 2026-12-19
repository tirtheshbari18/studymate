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
      facultyProfile: db.faculty.find((f) => f.user_id === p.id) ?? null,
      studentRecord: db.students.find((s) => s.user_id === p.id) ?? null,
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
      if (
        (body.role === "student" || body.role === "faculty" || body.role === "admin") &&
        userId !== admin.id
      ) {
        profile.role = body.role;
      }
      if (typeof body.department_id === "string") profile.department_id = body.department_id || null;
      if (typeof body.course_id === "string") profile.course_id = body.course_id || null;
      if (typeof body.branch_id === "string") profile.branch_id = body.branch_id || null;
      if (typeof body.semester_id === "string") profile.semester_id = body.semester_id || null;

      const fac = db.faculty.find((f) => f.user_id === userId);
      if (
        typeof body.can_approve === "boolean" ||
        typeof body.can_publish_notices === "boolean" ||
        Array.isArray(body.subject_ids)
      ) {
        if (fac) {
          if (typeof body.can_approve === "boolean") fac.can_approve = body.can_approve;
          if (typeof body.can_publish_notices === "boolean")
            fac.can_publish_notices = body.can_publish_notices;
          if (Array.isArray(body.subject_ids)) fac.subject_ids = body.subject_ids;
          fac.updated_at = new Date().toISOString();
        } else {
          const dept = db.departments.find((d) => d.id === profile.department_id) ?? db.departments[0];
          db.faculty.push({
            id: `fac-${Date.now()}`,
            user_id: userId,
            display_name: profile.full_name,
            designation: "Faculty Member (Assigned)",
            department_id: dept?.id || "dept-comp",
            department_name: dept?.name || "Engineering",
            qualification: "Editable Placeholder",
            experience: "Editable Placeholder",
            email: profile.email,
            photo_url: "/images/faculty-placeholder.svg",
            areas_of_expertise: [],
            subject_ids: Array.isArray(body.subject_ids) ? body.subject_ids : [],
            can_approve: Boolean(body.can_approve),
            can_publish_notices: Boolean(body.can_publish_notices),
            public_display_authorized: true,
            is_demo: true,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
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
      details: `Updated role/permissions/status for ${updated.email}`,
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update user." }, { status: 500 });
  }
}
