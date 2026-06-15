"use client";

import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost" | "ai";
type Size = "sm" | "md" | "lg";

interface DSButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const DSButton = forwardRef<HTMLButtonElement, DSButtonProps>(
  ({ className, variant = "primary", size = "md", loading = false, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-200 ease-out-quart",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          {
            "bg-coral text-white hover:bg-coral-hover active:scale-[0.98] glow-coral": variant === "primary",
            "bg-surface border border-surface-border text-cream hover:bg-surface-hover hover:border-surface-border-strong active:scale-[0.98]": variant === "secondary",
            "text-cream-muted hover:text-cream hover:bg-surface-hover": variant === "ghost",
            "text-white bg-gradient-to-r from-coral to-violet hover:opacity-95 active:scale-[0.98] glow-ai": variant === "ai",

            "text-xs px-3 py-1.5 h-8": size === "sm",
            "text-sm px-4 py-2 h-10": size === "md",
            "text-base px-6 py-3 h-12": size === "lg",
          },
          className
        )}
        {...props}
      >
        {loading && (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
            <path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" fill="currentColor" className="opacity-75" />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

DSButton.displayName = "DSButton";
export default DSButton;
