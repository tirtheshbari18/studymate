import { Suspense } from "react";
import { BrowseClient } from "@/components/workbooks/browse-client";
import { Skeleton } from "@/components/ui/skeleton";
import { getAcademicHierarchy } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Browse Workbooks",
};

export default function BrowsePage() {
  const hierarchy = getAcademicHierarchy();
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 space-y-4">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <BrowseClient hierarchy={hierarchy} />
    </Suspense>
  );
}
