import { redirect } from "next/navigation";
import { AdminPanelClient } from "@/components/dashboard/admin-panel-client";
import { ErrorState } from "@/components/ui/state-blocks";
import { getCurrentUser } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Administration Dashboard",
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  // Strict server-side authorization enforcement
  if (user.role !== "admin") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <ErrorState
          title="403 — Administrator Access Denied"
          description="This administration console is protected by server-side role verification. Student, faculty, and public visitor accounts cannot access administrative controls."
        />
      </div>
    );
  }

  return <AdminPanelClient admin={user} />;
}
