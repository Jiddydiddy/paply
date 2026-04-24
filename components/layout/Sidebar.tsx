"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  UserPlus,
  Clock,
  Heart,
  Smile,
  Wallet,
  Tag,
  Star,
  BarChart2,
  Brain,
  FileText,
  Bot,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Lock,
  Menu,
  X,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  moduleKey?: string;
}

interface NavGroup {
  label?: string;
  items: NavItem[];
}

interface SidebarProps {
  activeModules: string[];
  orgName: string;
  userName?: string;
  userEmail?: string;
}

const STORAGE_KEY = "paply_sidebar_collapsed";

const NAV_GROUPS: NavGroup[] = [
  {
    items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    label: "People",
    items: [
      { label: "Employees", href: "/employees", icon: Users },
      { label: "Approvals", href: "/approvals", icon: CheckCircle2 },
      { label: "Payroll", href: "/payroll", icon: CreditCard, moduleKey: "Payroll" },
      { label: "Candidates", href: "/candidates", icon: UserPlus, moduleKey: "Candidate Management" },
      { label: "Time", href: "/time", icon: Clock, moduleKey: "Time Management" },
    ],
  },
  {
    label: "Wellbeing",
    items: [
      { label: "Benefits", href: "/benefits", icon: Heart, moduleKey: "Benefits Marketplace" },
      { label: "Happiness", href: "/happiness", icon: Smile, moduleKey: "Employee Happiness" },
      { label: "Earned Wages", href: "/ewa", icon: Wallet, moduleKey: "Earned Wage Access" },
      { label: "Discounts", href: "/discounts", icon: Tag, moduleKey: "Discounts" },
      { label: "Rewards", href: "/rewards", icon: Star, moduleKey: "Rewards & Recognition" },
    ],
  },
  {
    label: "Insights",
    items: [
      { label: "Benchmarking", href: "/benchmarking", icon: BarChart2, moduleKey: "Benchmarking" },
      { label: "Intelligence", href: "/workforce", icon: Brain },
      { label: "Reports", href: "/reports", icon: FileText, moduleKey: "Advanced Reporting" },
    ],
  },
  {
    label: "Tools",
    items: [
      { label: "AI Assistant", href: "/ai", icon: Bot, moduleKey: "AI Assistant" },
      { label: "Roadmap", href: "/roadmap", icon: BarChart2 },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

const AI_NEW_KEY = "paply_ai_new_seen";

export default function Sidebar({ activeModules, orgName, userName, userEmail }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [aiNewSeen, setAiNewSeen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored !== null) setCollapsed(stored === "true");
    setAiNewSeen(localStorage.getItem(AI_NEW_KEY) === "true");
    setMounted(true);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll while drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const toggle = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_KEY, String(next));
      return next;
    });
  };

  const hasModule = (key: string) => activeModules.includes(key);

  const initials = userName
    ? userName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : (userEmail?.[0]?.toUpperCase() ?? "U");
  const displayName = userName ?? userEmail?.split("@")[0] ?? "User";

  // Avoid layout shift before localStorage hydrates
  const sidebarWidth = !mounted ? 240 : collapsed ? 72 : 240;

  return (
    <>
      {/* ── Desktop sidebar ────────────────────────────────── */}
      <motion.aside
        animate={{ width: sidebarWidth }}
        transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
        className="hidden md:flex flex-col bg-surface border-r border-surface-border flex-shrink-0 sticky top-0 h-screen overflow-hidden z-30"
      >
        {/* Header */}
        <div className="relative flex items-center h-16 border-b border-surface-border px-4 flex-shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <LogoMark />
            <AnimatePresence initial={false}>
              {!collapsed && (
                <motion.span
                  key="wordmark"
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -4 }}
                  transition={{ duration: 0.18 }}
                  className="font-display text-base font-bold tracking-tight text-cream whitespace-nowrap"
                >
                  Paply
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {/* Toggle button */}
          <button
            onClick={toggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-md bg-surface-hover border border-surface-border flex items-center justify-center text-cream-muted hover:text-cream transition-colors",
              collapsed ? "right-1/2 translate-x-1/2" : "right-3"
            )}
          >
            {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Org name */}
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              key="orgname"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="flex-shrink-0 border-b border-surface-border overflow-hidden"
            >
              <p className="text-xs text-cream-muted truncate px-4 py-2.5">{orgName}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 space-y-4">
          {NAV_GROUPS.map((group, gi) => (
            <div key={gi}>
              <AnimatePresence initial={false}>
                {!collapsed && group.label && (
                  <motion.p
                    key={`label-${gi}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="text-[10px] font-semibold uppercase tracking-widest text-cream-muted px-3 mb-1.5"
                  >
                    {group.label}
                  </motion.p>
                )}
              </AnimatePresence>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = pathname.startsWith(item.href);
                  const isLocked = item.moduleKey ? !hasModule(item.moduleKey) : false;
                  return (
                    <li key={item.href}>
                      <NavLink
                        item={item}
                        isActive={isActive}
                        isLocked={isLocked}
                        collapsed={collapsed}
                        showNewDot={item.href === "/ai" && !aiNewSeen}
                        onNavigate={() => {
                          if (item.href === "/ai" && !aiNewSeen) {
                            localStorage.setItem(AI_NEW_KEY, "true");
                            setAiNewSeen(true);
                          }
                        }}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Footer: user + sign out */}
        <div className="border-t border-surface-border flex-shrink-0 p-2 space-y-0.5">
          {/* Avatar row */}
          <div
            className={cn(
              "flex items-center gap-2.5 px-2 py-2 rounded-lg",
              collapsed && "justify-center"
            )}
          >
            <div className="w-7 h-7 rounded-full bg-coral-dim border border-coral/30 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-coral leading-none">{initials}</span>
            </div>
            <AnimatePresence initial={false}>
              {!collapsed && (
                <motion.div
                  key="userinfo"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.18 }}
                  className="min-w-0 overflow-hidden"
                >
                  <p className="text-xs font-medium text-cream truncate">{displayName}</p>
                  {userEmail && (
                    <p className="text-[10px] text-cream-muted truncate">{userEmail}</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sign out */}
          <form action="/api/auth/signout" method="POST">
            <button
              type="submit"
              title={collapsed ? "Sign out" : undefined}
              className={cn(
                "w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm text-cream-muted hover:text-cream hover:bg-surface-hover transition-colors",
                collapsed && "justify-center"
              )}
            >
              <LogOut className="w-4 h-4 flex-shrink-0" />
              <AnimatePresence initial={false}>
                {!collapsed && (
                  <motion.span
                    key="signout-label"
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.18 }}
                    className="whitespace-nowrap overflow-hidden"
                  >
                    Sign out
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </form>
        </div>
      </motion.aside>

      {/* ── Mobile top bar ─────────────────────────────────── */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between h-14 px-4 bg-surface/95 backdrop-blur border-b border-surface-border safe-top">
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setMobileOpen(true)}
          className="tap-auto w-10 h-10 flex items-center justify-center rounded-lg text-cream hover:bg-surface-hover active:bg-surface-hover transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link href="/dashboard" className="flex items-center gap-2">
          <LogoMark />
          <span className="font-display text-base font-bold tracking-tight text-cream">Paply</span>
        </Link>

        <div className="w-10 h-10 rounded-full bg-coral-dim border border-coral/30 flex items-center justify-center flex-shrink-0">
          <span className="text-xs font-bold text-coral leading-none">{initials}</span>
        </div>
      </header>

      {/* ── Mobile slide-in drawer ─────────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
              aria-hidden
            />
            {/* Drawer */}
            <motion.aside
              key="mobile-drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="md:hidden fixed top-0 bottom-0 left-0 z-50 w-[82vw] max-w-[320px] bg-surface border-r border-surface-border flex flex-col safe-top safe-bottom overflow-hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Main navigation"
            >
              {/* Header */}
              <div className="flex items-center justify-between h-14 px-4 border-b border-surface-border flex-shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <LogoMark />
                  <span className="font-display text-base font-bold tracking-tight text-cream truncate">Paply</span>
                </div>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMobileOpen(false)}
                  className="tap-auto w-9 h-9 flex items-center justify-center rounded-lg text-cream-muted hover:text-cream hover:bg-surface-hover transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Org name */}
              <div className="border-b border-surface-border flex-shrink-0">
                <p className="text-xs text-cream-muted truncate px-4 py-2.5">{orgName}</p>
              </div>

              {/* Nav */}
              <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 space-y-4">
                {NAV_GROUPS.map((group, gi) => (
                  <div key={gi}>
                    {group.label && (
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-cream-muted px-3 mb-1.5">
                        {group.label}
                      </p>
                    )}
                    <ul className="space-y-0.5">
                      {group.items.map((item) => {
                        const isActive = pathname.startsWith(item.href);
                        const isLocked = item.moduleKey ? !hasModule(item.moduleKey) : false;
                        const Icon = item.icon;
                        const cls = cn(
                          "w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-colors",
                          isLocked
                            ? "opacity-40 cursor-not-allowed text-cream-muted"
                            : isActive
                            ? "bg-coral-dim text-coral font-medium"
                            : "text-cream-muted hover:text-cream hover:bg-surface-hover"
                        );
                        return (
                          <li key={item.href}>
                            {isLocked ? (
                              <div className={cls}>
                                <Icon className="w-5 h-5 flex-shrink-0" strokeWidth={1.75} />
                                <span className="flex-1">{item.label}</span>
                                <Lock className="w-3.5 h-3.5 flex-shrink-0 opacity-60" />
                              </div>
                            ) : (
                              <Link
                                href={item.href}
                                className={cls}
                                onClick={() => setMobileOpen(false)}
                              >
                                <Icon className="w-5 h-5 flex-shrink-0" strokeWidth={isActive ? 2.5 : 1.75} />
                                <span className="flex-1">{item.label}</span>
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </nav>

              {/* Footer */}
              <div className="border-t border-surface-border flex-shrink-0 p-3 space-y-1">
                <div className="flex items-center gap-3 px-2 py-2">
                  <div className="w-9 h-9 rounded-full bg-coral-dim border border-coral/30 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-coral leading-none">{initials}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-cream truncate">{displayName}</p>
                    {userEmail && (
                      <p className="text-xs text-cream-muted truncate">{userEmail}</p>
                    )}
                  </div>
                </div>
                <form action="/api/auth/signout" method="POST">
                  <button
                    type="submit"
                    className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm text-cream-muted hover:text-cream hover:bg-surface-hover transition-colors"
                  >
                    <LogOut className="w-5 h-5 flex-shrink-0" />
                    <span>Sign out</span>
                  </button>
                </form>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

// ── Sub-components ─────────────────────────────────────────

function LogoMark() {
  return (
    <div className="w-8 h-8 bg-coral rounded-lg flex items-center justify-center flex-shrink-0">
      <svg viewBox="0 0 20 20" fill="white" className="w-4 h-4">
        <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
      </svg>
    </div>
  );
}

function NavLink({
  item,
  isActive,
  isLocked,
  collapsed,
  showNewDot,
  onNavigate,
}: {
  item: NavItem;
  isActive: boolean;
  isLocked: boolean;
  collapsed: boolean;
  showNewDot?: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;

  const inner = (
    <>
      <div className="relative flex-shrink-0">
        <Icon
          style={{ width: 18, height: 18 }}
          strokeWidth={isActive ? 2.5 : 1.75}
        />
        {showNewDot && (
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-green border border-surface" />
        )}
      </div>
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.span
            key="label"
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "auto" }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.18 }}
            className="flex-1 text-sm whitespace-nowrap overflow-hidden"
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
      {!collapsed && isLocked && (
        <Lock className="w-3 h-3 flex-shrink-0 opacity-50" />
      )}
      {/* Tooltip — always shown on hover when collapsed, locked items show upgrade hint */}
      <div className={cn(
        "absolute left-full ml-3 px-2.5 py-1.5 bg-surface-hover border border-surface-border rounded-lg text-xs text-cream whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl",
        collapsed ? "block" : isLocked ? "block" : "hidden"
      )}>
        {item.label}
        {isLocked && <span className="ml-1 text-cream-muted">(Upgrade)</span>}
      </div>
    </>
  );

  const cls = cn(
    "relative group w-full flex items-center gap-3 rounded-lg transition-all duration-150",
    collapsed ? "justify-center px-0 py-2.5" : "px-3 py-2",
    isLocked
      ? "opacity-35 cursor-not-allowed"
      : isActive
      ? "bg-coral-dim text-coral font-medium"
      : "text-cream-muted hover:text-cream hover:bg-surface-hover"
  );

  if (isLocked) {
    return (
      <div className={cls}>
        {inner}
      </div>
    );
  }

  return (
    <Link href={item.href} className={cls} onClick={onNavigate}>
      {inner}
    </Link>
  );
}
