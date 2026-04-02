"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  User,
  ArrowRight,
  ChevronRight,
} from "lucide-react";

interface Props {
  name: string;
  orgName: string;
}

const hour = typeof window !== "undefined" ? new Date().getHours() : 9;
function getGreeting(h: number) {
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function PortalSelect({ name, orgName }: Props) {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-16">
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-2.5 mb-12"
      >
        <div className="w-9 h-9 bg-coral rounded-xl flex items-center justify-center">
          <svg viewBox="0 0 20 20" fill="white" className="w-5 h-5">
            <path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
          </svg>
        </div>
        <span className="font-display text-xl font-bold text-cream tracking-tight">
          Paply
        </span>
      </motion.div>

      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="text-center mb-10"
      >
        <h1 className="font-display text-3xl font-bold text-cream mb-2">
          {getGreeting(hour)},{" "}
          <span className="text-coral">{name}</span> 👋
        </h1>
        <p className="text-sm text-cream-muted">
          {orgName} · Choose how you want to use Paply today
        </p>
      </motion.div>

      {/* Portal cards */}
      <div className="w-full max-w-sm space-y-4">
        {/* Employer */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.2 }}
        >
          <Link href="/dashboard" className="group block">
            <div className="relative bg-surface rounded-2xl border border-white/5 p-6 hover:border-coral/30 transition-all duration-200 hover:bg-[#13171D]">
              {/* Accent stripe */}
              <div className="absolute left-0 top-6 bottom-6 w-1 bg-coral rounded-full" />

              <div className="pl-4">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-11 h-11 bg-coral-dim rounded-xl flex items-center justify-center">
                    <LayoutDashboard size={20} className="text-coral" />
                  </div>
                  <span className="text-[10px] font-bold text-coral uppercase tracking-widest px-2.5 py-1 bg-coral-dim rounded-full">
                    Employer
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold text-cream mb-1">
                  Employer Dashboard
                </h2>
                <p className="text-sm text-cream-muted leading-relaxed mb-5">
                  Manage payroll, view team analytics, run HR operations and
                  configure your people platform.
                </p>

                <div className="flex items-center gap-1.5 text-coral text-sm font-semibold">
                  Enter dashboard
                  <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </Link>
        </motion.div>

        {/* Employee */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.3 }}
        >
          <Link href="/employee" className="group block">
            <div className="relative bg-surface rounded-2xl border border-white/5 p-6 hover:border-green/30 transition-all duration-200 hover:bg-[#13171D]">
              {/* Accent stripe */}
              <div className="absolute left-0 top-6 bottom-6 w-1 bg-green rounded-full" />

              <div className="pl-4">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-11 h-11 bg-green-dim rounded-xl flex items-center justify-center">
                    <User size={20} className="text-green" />
                  </div>
                  <span className="text-[10px] font-bold text-green uppercase tracking-widest px-2.5 py-1 bg-green-dim rounded-full">
                    Employee
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold text-cream mb-1">
                  My Paply
                </h2>
                <p className="text-sm text-cream-muted leading-relaxed mb-5">
                  View your payslips, manage benefits, earn rewards and share
                  how you're feeling at work.
                </p>

                <div className="flex items-center gap-1.5 text-green text-sm font-semibold">
                  Open my portal
                  <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </Link>
        </motion.div>
      </div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.45 }}
        className="mt-12 flex items-center gap-4 text-xs text-cream-muted"
      >
        <form action="/api/auth/signout" method="POST">
          <button
            type="submit"
            className="hover:text-cream transition-colors"
          >
            Sign out
          </button>
        </form>
        <span>·</span>
        <Link href="/settings" className="hover:text-cream transition-colors flex items-center gap-1">
          Settings <ChevronRight size={11} />
        </Link>
      </motion.div>
    </div>
  );
}
