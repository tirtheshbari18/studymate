import { NextRequest, NextResponse } from "next/server";
import { verifyPassword } from "@/lib/auth/crypto";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { buildSessionCookieValue, SESSION_COOKIE_NAME } from "@/lib/auth/server";
import { readDemoDb } from "@/lib/database/demo-store";
import { getDataMode } from "@/lib/database/mode";
import { recordAuditLog } from "@/lib/database/queries";
import { createSupabaseServerClient } from "@/lib/database/supabase-client";
import { loginSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const limit = checkRateLimit(`login:${ip}`, 20, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Retry in ${limit.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials payload." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const { password } = parsed.data;

    if (getDataMode() === "supabase") {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single();
      return NextResponse.json({ user: profile });
    }

    const db = readDemoDb();
    const cred = db.credentials[email];
    const profile = db.profiles.find((p) => p.email.toLowerCase() === email);

    if (!cred || !profile || !verifyPassword(password, cred.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    if (!profile.is_active) {
      return NextResponse.json(
        { error: "This account has been deactivated by an administrator." },
        { status: 403 }
      );
    }

    const cookieData = buildSessionCookieValue(profile);
    await recordAuditLog({
      actorId: profile.id,
      actorEmail: profile.email,
      actorRole: profile.role,
      action: "USER_LOGIN",
      entityType: "profile",
      entityId: profile.id,
      details: `Signed in via email (${profile.role})`,
    });

    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";

    const res = NextResponse.json({ user: profile });
    res.cookies.set(SESSION_COOKIE_NAME, cookieData.value, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: cookieData.maxAge,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Unable to process login." }, { status: 500 });
  }
}
