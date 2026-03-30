import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

type BadgeVariant = "default" | "green" | "coral" | "yellow" | "blue" | "muted";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ variant = "default", className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium",
        {
          "bg-surface-hover text-cream-muted border border-surface-border": variant === "default",
          "bg-green-dim text-green border border-green/20": variant === "green",
          "bg-coral-dim text-coral border border-coral/20": variant === "coral",
          "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20": variant === "yellow",
          "bg-blue-500/10 text-blue-400 border border-blue-500/20": variant === "blue",
          "bg-surface text-cream-muted/60 border border-surface-border/50": variant === "muted",
        },
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
