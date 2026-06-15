import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

interface DSCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "ai";
  noPadding?: boolean;
}

export function DSCard({
  className,
  variant = "default",
  noPadding = false,
  children,
  ...props
}: DSCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border transition-colors",
        {
          "bg-surface border-surface-border": variant === "default",
          "bg-surface-elevated border-surface-border-strong": variant === "elevated",
          "bg-surface-elevated border-surface-border-strong ai-border": variant === "ai",
        },
        !noPadding && "p-6",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
