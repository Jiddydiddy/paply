"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CreditCard, Leaf, ClipboardList, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { label: "HOME", href: "/employee", icon: Home },
  { label: "PAY", href: "/employee/pay", icon: CreditCard },
  { label: "OLIVE", href: "/employee/wellbeing", icon: Leaf },
  { label: "SURVEYS", href: "/employee/surveys", icon: ClipboardList },
  { label: "MORE", href: "/employee/activity", icon: MoreHorizontal },
];

export default function BottomNav() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/employee") return pathname === "/employee";
    return pathname.startsWith(href);
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <div className="bg-surface border-t border-white/5 h-16 flex items-center justify-around px-2">
        {tabs.map(({ label, href, icon: Icon }) => {
          const active = isActive(href);
          const isOlive = href === "/employee/wellbeing";
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center justify-center gap-1 flex-1 h-full"
            >
              <Icon
                size={20}
                strokeWidth={active ? 2.5 : 1.75}
                className={cn(
                  active && isOlive ? "text-green" : active ? "text-coral" : "text-cream-muted"
                )}
              />
              <span
                style={{ fontSize: "9px" }}
                className={cn(
                  "tracking-wider uppercase font-semibold",
                  active && isOlive ? "text-green" : active ? "text-coral" : "text-cream-muted"
                )}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
