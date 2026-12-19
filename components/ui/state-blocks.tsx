import Link from "next/link";
import { AlertTriangle, BookOpen, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 p-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#0b1f3a] dark:text-[#e5be67]">
        <BookOpen className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-400">{description}</p>
      {actionLabel && actionHref && (
        <Button asChild className="mt-4" size="sm">
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      )}
      {actionLabel && onAction && !actionHref && (
        <Button onClick={onAction} className="mt-4" size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  onRetry,
}: {
  title?: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/20 p-8 text-center"
    >
      <AlertTriangle className="h-8 w-8 text-red-600 dark:text-red-400 mb-2" />
      <h3 className="text-base font-bold text-red-900 dark:text-red-200">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-red-700 dark:text-red-300">{description}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="outline" size="sm" className="mt-4">
          Try Again
        </Button>
      )}
    </div>
  );
}

export function DemoNoticeBanner({
  compact = false,
  message,
}: {
  compact?: boolean;
  message?: string;
}) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl border border-[#c89b3c]/40 bg-amber-50/90 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200 ${
        compact ? "px-3 py-2 text-xs" : "px-4 py-3 text-xs sm:text-sm"
      }`}
    >
      <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#b48327] dark:text-[#e5be67]" />
      <p>
        <strong className="font-semibold">Demonstration &amp; Editable Placeholder Notice:</strong>{" "}
        {message ||
          "Sample departments, courses, faculty placeholders, schedules, and study materials are shown for Kasturi College of Engineering portal demonstration and are not official institutional commitments until updated by an authorized administrator."}
      </p>
    </div>
  );
}
