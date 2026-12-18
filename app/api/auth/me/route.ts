import { NextRequest, NextResponse } from "next/server";
import { AuthError, getCurrentUser, requireAuth } from "@/lib/auth/server";
import { mutateDemoDb } from "@/lib/database/demo-store";
import { getInitials } from "@/lib/utils";
import { profileUpdateSchema } from "@/lib/validation/schemas";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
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
      target.education_level_id = parsed.data.education_level_id ?? null;
      target.university_id = parsed.data.university_id ?? null;
      target.education_board_id = parsed.data.education_board_id ?? null;
      target.course_id = parsed.data.course_id ?? null;
      target.branch_id = parsed.data.branch_id ?? null;
      target.semester_id = parsed.data.semester_id ?? null;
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
