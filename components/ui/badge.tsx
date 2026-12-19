import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-[3px] px-2 py-0.5 text-[11px] font-semibold tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default:
          "bg-[#f2efe9] text-[#0f2544] border border-[#dfdcd5] dark:bg-[#1b222e] dark:text-[#e2e8f0] dark:border-[#2a3444]",
        navy: "bg-[#0f2544] text-white border border-[#0f2544] dark:bg-[#1e3f6e] dark:border-[#2a5086]",
        gold: "bg-[#fdf2f2] text-[#8a1820] border border-[#9b1c24]/25 dark:bg-[#2c1418] dark:text-[#ef9a9f] dark:border-[#d94e56]/30",
        crimson:
          "bg-[#9b1c24] text-white border border-[#9b1c24] dark:bg-[#a6262e] dark:border-[#b8323a]",
        success:
          "bg-emerald-50 text-emerald-900 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60",
        warning:
          "bg-amber-50 text-amber-900 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60",
        destructive:
          "bg-red-50 text-red-900 border border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/60",
        outline:
          "border border-[#d5d0c7] dark:border-[#2a3444] text-[#374151] dark:text-[#cbd5e1] bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
