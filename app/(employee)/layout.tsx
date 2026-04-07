import Link from "next/link";

export default function EmployeeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      {/* Slim top nav */}
      <nav className="border-b border-surface-border bg-surface px-6 py-3 flex items-center justify-between">
        <Link href="/portal" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-coral rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xs">P</span>
          </div>
          <span className="text-cream font-semibold text-sm">Paply</span>
        </Link>
        <form action="/api/auth/signout" method="POST">
          <button
            type="submit"
            className="text-xs text-cream-muted hover:text-cream transition-colors"
          >
            Sign out
          </button>
        </form>
      </nav>
      <main className="max-w-3xl mx-auto px-4 py-10">{children}</main>
    </div>
  );
}
