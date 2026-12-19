import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[4px] text-sm font-semibold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9b1c24] focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "bg-[#0f2544] text-white hover:bg-[#173660] dark:bg-[#1e4378] dark:hover:bg-[#26528f]",
        crimson:
          "bg-[#9b1c24] text-white hover:bg-[#7d151c] dark:bg-[#b52b34] dark:hover:bg-[#9b1c24]",
        gold: "bg-[#9b1c24] text-white hover:bg-[#7d151c] dark:bg-[#b52b34] dark:hover:bg-[#9b1c24]",
        accent:
          "bg-[#16325c] text-white hover:bg-[#102647] dark:bg-[#23497f] dark:hover:bg-[#1a3a66]",
        outline:
          "border border-[#cfc9be] dark:border-[#2c3748] bg-white dark:bg-[#141a23] text-[#141a24] dark:text-[#eceae4] hover:bg-[#f2efe9] dark:hover:bg-[#1d2533]",
        secondary:
          "bg-[#f2efe9] dark:bg-[#1b222e] text-[#141a24] dark:text-[#eceae4] hover:bg-[#e7e2d9] dark:hover:bg-[#242e3d]",
        ghost:
          "text-[#1f2937] dark:text-[#d1d5db] hover:bg-[#f2efe9] dark:hover:bg-[#1d2533]",
        destructive:
          "bg-red-700 text-white hover:bg-red-800",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-[4px] px-3 text-xs",
        lg: "h-11 rounded-[4px] px-6 text-sm tracking-wide",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
