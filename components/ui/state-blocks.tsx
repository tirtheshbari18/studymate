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
    <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-[#d5d0c7] dark:border-[#2a3444] bg-[#f7f5f0] dark:bg-[#131922] p-10 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-[4px] border border-[#dfdcd5] dark:border-[#2a3444] bg-white dark:bg-[#1b222e] text-[#0f2544] dark:text-[#e2e8f0]">
        <BookOpen className="h-5 w-5" />
      </div>
      <h3 className="font-serif-display text-base font-semibold text-[#141a24] dark:text-[#eceae4]">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-sm text-[#4b5563] dark:text-[#9aa4b2]">{description}</p>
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
      className="flex flex-col items-center justify-center rounded-md border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/20 p-8 text-center"
    >
      <AlertTriangle className="h-7 w-7 text-red-700 dark:text-red-400 mb-2" />
      <h3 className="font-serif-display text-base font-semibold text-red-900 dark:text-red-200">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-sm text-red-800 dark:text-red-300">{description}</p>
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
      className={`flex items-start gap-2.5 rounded-[4px] border-l-2 border-[#9b1c24] border-y border-r border-y-[#dfdcd5] border-r-[#dfdcd5] dark:border-y-[#252e3d] dark:border-r-[#252e3d] bg-[#f7f4ee] dark:bg-[#141a23] text-[#1f2937] dark:text-[#d1d5db] ${
        compact ? "px-3.5 py-2 text-xs" : "px-4 py-3 text-xs sm:text-sm"
      }`}
    >
      <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#9b1c24] dark:text-[#d94e56]" />
      <p className="leading-relaxed">
        <strong className="font-semibold text-[#0f2544] dark:text-white">
          Institutional Portal Notice:
        </strong>{" "}
        {message ||
          "Verified public facts for Terna Engineering College (Nerul, Navi Mumbai) are paired with configurable academic placeholders, demonstration study answers, and neutral media slots that administrators can update with official records and photographs."}
      </p>
    </div>
  );
}
