import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth/server";
import { getDataMode } from "@/lib/database/mode";
import { createSupabaseServerClient } from "@/lib/database/supabase-client";

export async function POST() {
  if (getDataMode() === "supabase") {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore signout error if no active session
    }
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
