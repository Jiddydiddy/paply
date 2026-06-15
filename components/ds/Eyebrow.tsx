import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export function Eyebrow({
  children,
  className,
  icon,
}: {
  children: ReactNode;
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 px-3 py-1 rounded-full",
        "bg-surface border border-surface-border text-cream-muted",
        "text-[11px] font-mono tracking-[0.14em] uppercase",
        className
      )}
    >
      {icon && <span className="text-coral">{icon}</span>}
      {children}
    </span>
  );
}
