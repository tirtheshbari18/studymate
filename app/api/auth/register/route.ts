import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth/crypto";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { buildSessionCookieValue, SESSION_COOKIE_NAME } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { getDataMode } from "@/lib/database/mode";
import { recordAuditLog } from "@/lib/database/queries";
import { createSupabaseServerClient } from "@/lib/database/supabase-client";
import { getInitials } from "@/lib/utils";
import { registerSchema } from "@/lib/validation/schemas";
import type { UserProfile } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const limit = checkRateLimit(`register:${ip}`, 15, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Too many registration requests. Try again in ${limit.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration details." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const email = input.email.toLowerCase();

    if (getDataMode() === "supabase") {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signUp({
        email,
        password: input.password,
        options: {
          data: {
            full_name: input.full_name,
            role: input.role,
          },
        },
      });
      if (error || !data.user) {
        return NextResponse.json({ error: error?.message || "Registration failed." }, { status: 400 });
      }
      return NextResponse.json({
        user: {
          id: data.user.id,
          email,
          full_name: input.full_name,
          role: input.role,
        },
        message: "Verification email dispatched via Supabase Auth.",
      });
    }

    const existing = readDemoDb().profiles.find((p) => p.email.toLowerCase() === email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const newUserId = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const newProfile: UserProfile = {
      id: newUserId,
      email,
      full_name: input.full_name,
      role: input.role, // schema strictly limits to "student" | "teacher"
      email_verified: false,
      education_level_id: input.education_level_id || null,
      university_id: input.university_id || null,
      education_board_id: input.education_board_id || null,
      course_id: input.course_id || null,
      branch_id: input.branch_id || null,
      semester_id: input.semester_id || null,
      preferred_language: input.preferred_language,
      avatar_initials: getInitials(input.full_name),
      bio: "",
      is_active: true,
      created_at: now,
      updated_at: now,
    };

    await mutateDemoDb((db) => {
      db.profiles.push(newProfile);
      db.credentials[email] = { passwordHash: hashPassword(input.password) };
      if (input.role === "teacher") {
        db.teacher_profiles.push({
          id: `tp-${Date.now()}`,
          user_id: newUserId,
          designation: "Contributing Educator",
          department: "Academic Contributor",
          institution_name: "ExamEase Registered Educator",
          subject_ids: [],
          can_approve: false,
          public_display_authorized: true,
          created_at: now,
        });
      }
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        user_id: newUserId,
        type: "account",
        title: "Welcome to ExamEase!",
        message:
          input.role === "teacher"
            ? "Your educator account is active. You can submit model answers for review."
            : "Your student workspace is ready. Bookmark answers, save notes, and export A4 PDFs.",
        link_url: input.role === "teacher" ? "/teacher" : "/dashboard",
        is_read: false,
        created_at: now,
      });
    });

    await recordAuditLog({
      actorId: newProfile.id,
      actorEmail: newProfile.email,
      actorRole: newProfile.role,
      action: "USER_REGISTERED",
      entityType: "profile",
      entityId: newProfile.id,
      details: `Registered new ${newProfile.role} account`,
    });

    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";

    const cookieData = buildSessionCookieValue(newProfile);
    const res = NextResponse.json({ user: newProfile }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, cookieData.value, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: cookieData.maxAge,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
