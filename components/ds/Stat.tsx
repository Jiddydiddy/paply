import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export function Stat({
  label,
  value,
  hint,
  trend,
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  trend?: "up" | "down" | "neutral";
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-[11px] font-mono tracking-[0.14em] uppercase text-cream-dim">
        {label}
      </span>
      <span className="text-display-sm font-semibold tracking-tight text-cream tabular-nums">
        {value}
      </span>
      {hint && (
        <span
          className={cn("text-xs", {
            "text-green": trend === "up",
            "text-coral": trend === "down",
            "text-cream-muted": trend === "neutral" || !trend,
          })}
        >
          {hint}
        </span>
      )}
    </div>
  );
}
