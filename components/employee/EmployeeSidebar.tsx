"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Newspaper,
  Leaf,
  Stethoscope,
  ClipboardList,
  CreditCard,
  Shield,
  PiggyBank,
  Tag,
  Star,
  Gift,
  Activity,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "paply_employee_sidebar_collapsed";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  accent?: "green";
}

interface NavGroup {
  label?: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    items: [
      { label: "Home", href: "/employee", icon: Home },
      { label: "Company", href: "/employee/company", icon: Newspaper },
    ],
  },
  {
    label: "Wellbeing",
    items: [
      { label: "Olive", href: "/employee/wellbeing", icon: Leaf, accent: "green" },
      { label: "Virtual GP", href: "/employee/wellbeing/gp", icon: Stethoscope },
      { label: "Surveys", href: "/employee/surveys", icon: ClipboardList },
    ],
  },
  {
    label: "My Money",
    items: [
      { label: "Pay", href: "/employee/pay", icon: CreditCard },
      { label: "Pensions", href: "/employee/pensions", icon: PiggyBank },
      { label: "Benefits", href: "/employee/benefits", icon: Shield },
      { label: "Discounts", href: "/employee/discounts", icon: Tag },
    ],
  },
  {
    label: "Social",
    items: [
      { label: "Recognition", href: "/employee/recognition", icon: Star },
      { label: "Rewards", href: "/employee/rewards", icon: Gift },
      { label: "Activity", href: "/employee/activity", icon: Activity },
    ],
  },
];

interface Props {
  userName?: string;
  userEmail?: string;
}

export default function EmployeeSidebar({ userName, userEmail }: Props) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored !== null) setCollapsed(stored === "true");
    setMounted(true);
  }, []);

  const toggle = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_KEY, String(next));
      return next;
    });
  };

  const initials = userName
    ? userName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : userEmail?.[0]?.toUpperCase() ?? "U";
  const displayName = userName ?? userEmail?.split("@")[0] ?? "User";

  const width = !mounted ? 240 : collapsed ? 72 : 240;

  return (
    <motion.aside
      animate={{ width }}
      transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
      className="hidden md:flex flex-col bg-surface border-r border-surface-border flex-shrink-0 sticky top-0 h-screen overflow-hidden z-30"
    >
      {/* Header */}
      <div className="relative flex items-center h-16 border-b border-surface-border px-4 flex-shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 bg-green-dim border border-green/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-base">🌿</span>
          </div>
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.span
                key="wordmark"
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -4 }}
                transition={{ duration: 0.18 }}
                className="font-display text-sm font-bold text-cream whitespace-nowrap"
              >
                My Paply
              </motion.span>
            )}
          </AnimatePresence>
        </div>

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
                const isActive =
                  item.href === "/employee"
                    ? pathname === "/employee"
                    : pathname.startsWith(item.href);
                const Icon = item.icon;
                const isOlive = item.accent === "green";

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "relative group w-full flex items-center gap-3 rounded-lg transition-all duration-150",
                        collapsed ? "justify-center px-0 py-2.5" : "px-3 py-2",
                        isActive && isOlive
                          ? "bg-green-dim text-green font-medium"
                          : isActive
                          ? "bg-coral-dim text-coral font-medium"
                          : "text-cream-muted hover:text-cream hover:bg-surface-hover"
                      )}
                    >
                      <Icon
                        className="flex-shrink-0"
                        style={{ width: 18, height: 18 }}
                        strokeWidth={isActive ? 2.5 : 1.75}
                      />
                      <AnimatePresence initial={false}>
                        {!collapsed && (
                          <motion.span
                            key="label"
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: "auto" }}
                            exit={{ opacity: 0, width: 0 }}
                            transition={{ duration: 0.18 }}
                            className="text-sm whitespace-nowrap overflow-hidden"
                          >
                            {item.label}
                          </motion.span>
                        )}
                      </AnimatePresence>
                      {collapsed && (
                        <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-surface-hover border border-surface-border rounded-lg text-xs text-cream whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
                          {item.label}
                        </div>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-surface-border flex-shrink-0 p-2 space-y-0.5">
        {/* Back to portal */}
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Link
                href="/employee"
                className="flex items-center gap-2.5 px-2 py-2 rounded-lg text-xs text-cream-muted hover:text-cream hover:bg-surface-hover transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5 flex-shrink-0" />
                <span>Switch view</span>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Settings */}
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm text-cream-muted hover:text-cream hover:bg-surface-hover transition-colors",
            collapsed && "justify-center"
          )}
          title={collapsed ? "Settings" : undefined}
        >
          <Settings className="w-4 h-4 flex-shrink-0" />
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                className="whitespace-nowrap overflow-hidden text-sm"
              >
                Settings
              </motion.span>
            )}
          </AnimatePresence>
        </Link>

        {/* User + sign out */}
        <div
          className={cn(
            "flex items-center gap-2.5 px-2 py-2 rounded-lg",
            collapsed && "justify-center"
          )}
        >
          <div className="w-7 h-7 rounded-full bg-green-dim border border-green/30 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-green leading-none">{initials}</span>
          </div>
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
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
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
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
  );
}
