import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/auth/server";
import { mutateDemoDb, readDemoDb } from "@/lib/database/demo-store";
import { recordAuditLog } from "@/lib/database/queries";
import { verificationDecisionSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  try {
    const user = await requireRole(["faculty", "admin"]);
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
    const facultyProfile = db.faculty.find((f) => f.user_id === user.id);

    if (user.role !== "admin" && !facultyProfile?.can_approve) {
      return NextResponse.json(
        { error: "Only authorized faculty reviewers or administrators can approve/reject content." },
        { status: 403 }
      );
    }

    if (decision === "PUBLISHED" && user.role !== "admin") {
      return NextResponse.json(
        { error: "Only administrators can transition approved items to PUBLISHED." },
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
        q.is_faculty_reviewed = true;
        q.reviewed_by_id = user.id;
        q.reviewed_by_name =
          facultyProfile?.public_display_authorized === false
            ? "Authorized Reviewer"
            : user.full_name;
        q.reviewed_at = now;
      } else if (decision === "REJECTED" || decision === "UNDER_REVIEW") {
        q.is_faculty_reviewed = false;
        q.reviewed_by_id = null;
        q.reviewed_by_name = null;
        q.reviewed_at = null;
      }

      state.content_approvals.unshift({
        id: `ca-${Date.now()}`,
        question_id,
        submitted_by_id: q.author_id || user.id,
        reviewer_id: user.id,
        reviewer_name: user.full_name,
        decision,
        comments,
        created_at: now,
      });

      if (q.author_id) {
        state.notifications.unshift({
          id: `notif-${Date.now()}`,
          user_id: q.author_id,
          type: "review_completed",
          title: `Review Update: ${decision}`,
          message: `"${q.title.slice(0, 60)}" marked ${decision}: ${comments}`,
          link_url: "/faculty-portal",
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
      action: `CONTENT_REVIEW_${decision}`,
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
