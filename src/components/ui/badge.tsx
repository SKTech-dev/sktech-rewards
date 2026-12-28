import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-[#2A2A2A] bg-black text-neutral-300",
        coin: "border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]",
        success: "border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]",
        error: "border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
