import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = "left",
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 max-w-2xl",
        align === "center" && "items-center text-center mx-auto",
        className
      )}
    >
      {eyebrow}
      <h2 className="text-display-md font-semibold tracking-tight text-cream">
        {title}
      </h2>
      {subtitle && (
        <p className="text-body-md text-cream-muted leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}
