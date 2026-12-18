import { cookies } from "next/headers";
import { signSessionToken, verifySessionToken } from "@/lib/auth/crypto";
import { readDemoDb } from "@/lib/database/demo-store";
import { getDataMode } from "@/lib/database/mode";
import { createSupabaseServerClient } from "@/lib/database/supabase-client";
import type { UserProfile, UserRole } from "@/types";

export const SESSION_COOKIE_NAME = "examease_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export async function getCurrentUser(): Promise<UserProfile | null> {
  if (getDataMode() === "supabase") {
    try {
      const supabase = await createSupabaseServerClient();
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) return null;
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authData.user.id)
        .single();
      if (!profile || !profile.is_active) return null;
      return profile as UserProfile;
    } catch {
      return null;
    }
  }

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = verifySessionToken(rawToken);
  if (!payload) return null;

  const db = readDemoDb();
  const profile = db.profiles.find((p) => p.id === payload.userId && p.is_active);
  return profile ?? null;
}

export async function requireAuth(): Promise<UserProfile> {
  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError("Authentication required.", 401);
  }
  return user;
}

export async function requireRole(allowed: UserRole[]): Promise<UserProfile> {
  const user = await requireAuth();
  if (!allowed.includes(user.role)) {
    throw new AuthError("You do not have permission to perform this action.", 403);
  }
  return user;
}

export function buildSessionCookieValue(user: UserProfile): {
  value: string;
  maxAge: number;
} {
  const token = signSessionToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    exp: Date.now() + SESSION_TTL_MS,
  });
  return {
    value: token,
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}
