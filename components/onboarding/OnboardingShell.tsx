import { cn } from "@/lib/utils";

const STEPS = [
  { label: "Company", key: "company" },
  { label: "Payroll", key: "payroll" },
  { label: "Employees", key: "employees" },
  { label: "Modules", key: "modules" },
  { label: "Done", key: "complete" },
];

interface OnboardingShellProps {
  currentStep: string;
  title: string;
  description: string;
  children: React.ReactNode;
}

export default function OnboardingShell({
  currentStep,
  title,
  description,
  children,
}: OnboardingShellProps) {
  const currentIndex = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-start py-12 px-4">
      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-10">
        <div className="w-7 h-7 bg-coral rounded-lg flex items-center justify-center">
          <svg viewBox="0 0 20 20" fill="white" className="w-4 h-4">
            <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
          </svg>
        </div>
        <span className="text-base font-bold text-cream">Paply</span>
      </div>

      {/* Step progress */}
      <div className="flex items-center gap-0 mb-10">
        {STEPS.map((step, i) => {
          const isDone = i < currentIndex;
          const isCurrent = i === currentIndex;
          return (
            <div key={step.key} className="flex items-center">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all",
                    isDone && "bg-green text-background",
                    isCurrent && "bg-coral text-white ring-2 ring-coral/30",
                    !isDone && !isCurrent && "bg-surface-hover text-cream-muted border border-surface-border"
                  )}
                >
                  {isDone ? (
                    <svg viewBox="0 0 12 12" fill="none" className="w-3.5 h-3.5">
                      <path
                        d="M2 6l3 3 5-5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </div>
                <span
                  className={cn(
                    "text-xs whitespace-nowrap",
                    isCurrent ? "text-cream" : "text-cream-muted/60"
                  )}
                >
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={cn(
                    "w-12 h-px mb-5 mx-1",
                    i < currentIndex ? "bg-green" : "bg-surface-border"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Form card */}
      <div className="w-full max-w-lg bg-surface border border-surface-border rounded-2xl p-8">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-cream mb-1">{title}</h1>
          <p className="text-sm text-cream-muted">{description}</p>
        </div>
        {children}
      </div>
    </div>
  );
}
