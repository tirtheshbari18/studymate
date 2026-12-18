import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";
import { verificationDecisionSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  try {
    const user = await requireRole(["teacher", "admin"]);
    const body = await req.json();
    const parsed = verificationDecisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review decision." },
        { status: 400 }
      );
    }

    const { question_id, decision, comments } = parsed.data;
    const db = readDemoDb();
    const teacherProfile = db.teacher_profiles.find((tp) => tp.user_id === user.id);

    if (user.role !== "admin" && !teacherProfile?.can_approve) {
      return NextResponse.json(
        { error: "Only authorized teacher reviewers or administrators can approve/reject content." },
        { status: 403 }
      );
    }

    if (decision === "PUBLISHED" && user.role !== "admin") {
      return NextResponse.json(
        { error: "Only administrators can transition approved answers to PUBLISHED." },
        { status: 403 }
      );
    }

    const now = new Date().toISOString();
    const updated = await mutateDemoDb((state) => {
      const q = state.questions.find((item) => item.id === question_id);
      if (!q) return null;

      q.verification_status = decision;
      q.updated_at = now;

      if (decision === "APPROVED") {
        q.is_teacher_verified = true;
        q.verified_by_id = user.id;
        q.verified_by_name =
          teacherProfile?.public_display_authorized === false
            ? "Authorized Reviewer"
            : user.full_name;
        q.verified_at = now;
      } else if (decision === "REJECTED" || decision === "UNDER_REVIEW") {
        q.is_teacher_verified = false;
        q.verified_by_id = null;
        q.verified_by_name = null;
        q.verified_at = null;
      }

      const sub = state.teacher_submissions.find((s) => s.question_id === question_id);
      if (sub) {
        sub.status = decision;
        sub.updated_at = now;
      }

      state.verification_reviews.unshift({
        id: `vr-${Date.now()}`,
        question_id,
        submission_id: sub?.id ?? null,
        reviewer_id: user.id,
        reviewer_name: user.full_name,
        decision,
        comments,
        reviewed_at: now,
      });

      if (q.author_id) {
        state.notifications.unshift({
          id: `notif-${Date.now()}`,
          user_id: q.author_id,
          type: "review_completed",
          title: `Review Update: ${decision}`,
          message: `"${q.title.slice(0, 60)}" marked ${decision}: ${comments}`,
          link_url: "/teacher",
          is_read: false,
          created_at: now,
        });
      }

      return q;
    });

    if (!updated) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: `VERIFICATION_${decision}`,
      entityType: "question",
      entityId: question_id,
      details: comments,
    });

    return NextResponse.json({ question: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to record review." }, { status: 500 });
  }
}
