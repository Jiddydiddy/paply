import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: string;
  subtext?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  icon?: React.ReactNode;
  accent?: "coral" | "green" | "default";
}

export default function MetricCard({
  label,
  value,
  subtext,
  trend,
  trendValue,
  icon,
  accent = "default",
}: MetricCardProps) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-medium text-cream-muted uppercase tracking-wider mb-2">
            {label}
          </p>
          <p
            className={cn(
              "text-3xl font-bold tracking-tight",
              accent === "coral" && "text-coral",
              accent === "green" && "text-green",
              accent === "default" && "text-cream"
            )}
          >
            {value}
          </p>
          {subtext && (
            <p className="text-xs text-cream-muted mt-1.5">{subtext}</p>
          )}
          {trendValue && (
            <div
              className={cn(
                "inline-flex items-center gap-1 mt-2 text-xs font-medium px-1.5 py-0.5 rounded",
                trend === "up" && "text-green bg-green-dim",
                trend === "down" && "text-coral bg-coral-dim",
                trend === "neutral" && "text-cream-muted bg-surface-hover"
              )}
            >
              {trend === "up" && (
                <svg viewBox="0 0 12 12" fill="currentColor" className="w-3 h-3">
                  <path d="M6 3l4 4H2l4-4z" />
                </svg>
              )}
              {trend === "down" && (
                <svg viewBox="0 0 12 12" fill="currentColor" className="w-3 h-3">
                  <path d="M6 9L2 5h8L6 9z" />
                </svg>
              )}
              {trendValue}
            </div>
          )}
        </div>
        {icon && (
          <div className="w-9 h-9 bg-surface-hover rounded-lg flex items-center justify-center flex-shrink-0 ml-3">
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
}
