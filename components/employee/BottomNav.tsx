"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CreditCard, Heart, MoreHorizontal, ClipboardList } from "lucide-react";

const tabs = [
  { label: "HOME", href: "/employee", icon: Home },
  { label: "PAY", href: "/employee/pay", icon: CreditCard },
  { label: "BENEFITS", href: "/employee/benefits", icon: Heart },
  { label: "MORE", href: "/employee/activity", icon: MoreHorizontal },
  { label: "SURVEYS", href: "/employee/surveys", icon: ClipboardList },
];

export default function BottomNav() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/employee") {
      return pathname === "/employee";
    }
    return pathname.startsWith(href);
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      <div className="max-w-[430px] mx-auto bg-surface border-t border-white/5 h-16 flex items-center justify-around px-2">
        {tabs.map(({ label, href, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center justify-center gap-1 flex-1 h-full"
            >
              <Icon
                size={20}
                strokeWidth={active ? 2.5 : 1.75}
                className={active ? "text-coral" : "text-cream-muted"}
              />
              <span
                style={{ fontSize: "9px" }}
                className={`tracking-wider uppercase font-semibold ${
                  active ? "text-coral" : "text-cream-muted"
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
