import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth/crypto";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import {
  passwordResetConfirmSchema,
  passwordResetRequestSchema,
} from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const limit = checkRateLimit(`reset:${ip}`, 10, 60_000);
    if (!limit.allowed) {
      return NextResponse.json({ error: "Too many reset attempts." }, { status: 429 });
    }

    const body = await req.json();
    const parsed = passwordResetRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const db = readDemoDb();
    const exists = Boolean(db.credentials[email]);

    if (!exists) {
      return NextResponse.json({
        message: "If an account exists for that email, reset instructions have been prepared.",
      });
    }

    const token = randomBytes(16).toString("hex");
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    await mutateDemoDb((state) => {
      if (state.credentials[email]) {
        state.credentials[email].resetToken = token;
        state.credentials[email].resetExpiresAt = expiresAt;
      }
    });

    // In Demo Mode without an email provider, return demoResetToken so testers can verify reset flow end-to-end.
    return NextResponse.json({
      message:
        "Password reset token created. In production with RESEND_API_KEY configured, this link is sent by email.",
      demoResetToken: process.env.RESEND_API_KEY ? undefined : token,
    });
  } catch {
    return NextResponse.json({ error: "Invalid password reset request." }, { status: 400 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = passwordResetConfirmSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    const { token, new_password } = parsed.data;

    const success = await mutateDemoDb((db) => {
      const entry = Object.entries(db.credentials).find(([, cred]) => cred.resetToken === token);
      if (!entry) return false;
      const [email, cred] = entry;
      if (!cred.resetExpiresAt || new Date(cred.resetExpiresAt).getTime() < Date.now()) {
        return false;
      }
      db.credentials[email] = {
        passwordHash: hashPassword(new_password),
      };
      return true;
    });

    if (!success) {
      return NextResponse.json({ error: "Invalid or expired reset token." }, { status: 400 });
    }

    return NextResponse.json({ message: "Password updated successfully. You may now sign in." });
  } catch {
    return NextResponse.json({ error: "Invalid password reset payload." }, { status: 400 });
  }
}
