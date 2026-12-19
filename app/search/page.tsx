import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { SearchClient } from "@/components/workbooks/search-client";
import { getAcademicHierarchy } from "@/lib/database/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Global Search",
};

export default function SearchPage() {
  const hierarchy = getAcademicHierarchy();
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10">
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <SearchClient departments={hierarchy.departments} />
    </Suspense>
  );
}
