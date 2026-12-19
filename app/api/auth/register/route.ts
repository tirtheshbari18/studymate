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

    const dbSnapshot = readDemoDb();
    const existing = dbSnapshot.profiles.find((p) => p.email.toLowerCase() === email);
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
      role: input.role, // strictly "student" | "faculty"
      email_verified: false,
      department_id: input.department_id || "dept-comp",
      course_id: input.course_id || "crs-be",
      branch_id: input.branch_id || "br-fe",
      semester_id: input.semester_id || "sem-1",
      roll_number: input.roll_number || null,
      phone: input.phone || null,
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
      if (input.role === "faculty") {
        const dept = db.departments.find((d) => d.id === newProfile.department_id) ?? db.departments[0];
        db.faculty.push({
          id: `fac-${Date.now()}`,
          user_id: newUserId,
          display_name: input.full_name,
          designation: "Faculty Member (Registered Demo)",
          department_id: dept?.id || "dept-comp",
          department_name: dept?.name || "Engineering",
          qualification: "Editable Qualification Placeholder",
          experience: "Editable Experience Placeholder",
          email,
          photo_url: "/images/faculty-placeholder.svg",
          areas_of_expertise: [],
          subject_ids: [],
          can_approve: false,
          can_publish_notices: false,
          public_display_authorized: false,
          is_demo: true,
          is_active: true,
          created_at: now,
          updated_at: now,
        });
      } else {
        db.students.push({
          id: `stu-${Date.now()}`,
          user_id: newUserId,
          enrollment_number: input.roll_number || `KCE-DEMO-${Date.now().toString().slice(-5)}`,
          course_id: newProfile.course_id,
          branch_id: newProfile.branch_id,
          semester_id: newProfile.semester_id,
          admission_year: "2026-27",
          is_demo: true,
          created_at: now,
        });
      }
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        user_id: newUserId,
        type: "account",
        title: "Welcome to Kasturi College of Engineering Portal!",
        message:
          input.role === "faculty"
            ? "Your faculty portal account is active. An administrator can assign authorized subjects and permissions."
            : "Your student portal is active. Explore study materials, bookmarks, notes, timetable, and PDF downloads.",
        link_url: input.role === "faculty" ? "/faculty-portal" : "/dashboard",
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
