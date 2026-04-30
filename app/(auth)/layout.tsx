export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] flex-col justify-between p-12 bg-surface border-r border-surface-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-coral rounded-lg flex items-center justify-center">
            <svg viewBox="0 0 20 20" fill="white" className="w-5 h-5">
              <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
            </svg>
          </div>
          <span className="text-lg font-bold text-cream">Paply</span>
        </div>

        <div className="space-y-6">
          <h1 className="text-4xl font-bold leading-tight">
            <span className="text-cream">Finally know what</span><br />
            <span className="gradient-text">your people cost.</span>
          </h1>
          <p className="text-xl font-serif italic text-cream/60 leading-snug max-w-md">
            One platform. Every tool. A tenth of the price.
          </p>
          <p className="text-cream-muted text-base leading-relaxed max-w-md">
            Payroll, benefits, benchmarking, and AI — in one flat-fee
            platform for UK small businesses.
          </p>

          <div className="space-y-4 pt-4">
            {[
              "HMRC-compliant UK payroll with automatic RTI",
              "Real-time salary benchmarking against UK market",
              "Salary sacrifice savings for your whole team",
            ].map((point) => (
              <div key={point} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-green-dim flex items-center justify-center flex-shrink-0">
                  <svg viewBox="0 0 12 12" fill="none" className="w-3 h-3">
                    <path
                      d="M2 6l3 3 5-5"
                      stroke="#00E27A"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <span className="text-cream-muted text-sm">{point}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-cream-muted/40 text-sm">
          © {new Date().getFullYear()} Paply Ltd
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
