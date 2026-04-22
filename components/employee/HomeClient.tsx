"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bell,
  ChevronRight,
  Gift,
  Umbrella,
  ArrowRight,
  Share2,
  Play,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface CompanyUpdate {
  id: string;
  title: string;
  body: string;
  media_url: string | null;
  visibility: string;
  allow_reactions: boolean;
  created_at: string;
}

interface Props {
  userName: string;
  displayName: string;
  brandColour: string | null;
  logoUrl: string | null;
  companyUpdates: CompanyUpdate[];
  pay: {
    next_pay_date: string;
    monthly_gross: number;
    financial_health_score: number | null;
    pending_requests_count: number;
    unread_notifications_count: number;
    pension_monthly: number;
    salary_sacrifice_active: boolean;
    salary_sacrifice_saving: number;
  };
}

// ─── Constants ────────────────────────────────────────────────────────────────

const MOCK_UPDATES: CompanyUpdate[] = [
  {
    id: "mock-1",
    title: "Q1 All-Hands Recap",
    body: "Thank you all for attending our Q1 all-hands. Revenue is up 34% YoY and we're expanding the team. Full recording available in the link below.",
    media_url: null,
    visibility: "public",
    allow_reactions: true,
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "mock-2",
    title: "New benefits added 🎉",
    body: "We've just activated EAP and IFA access for all employees. Head to the Benefits section to learn more and book your first session.",
    media_url: null,
    visibility: "public",
    allow_reactions: true,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const REACTIONS = ["👏", "❤️", "🔥", "💡"];

const QUICK_ACTIONS = [
  { label: "Pay & requests", href: "/employee/pay" },
  { label: "Pensions", href: "/employee/pensions" },
  { label: "Discounts", href: "/employee/discounts" },
  { label: "Benefits", href: "/employee/benefits" },
  { label: "Talk to Olive", href: "/employee/wellbeing" },
  { label: "Company feed", href: "/employee/company" },
  { label: "Surveys", href: "/employee/surveys" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function timeAgo(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

function getFirstName(fullName: string): string {
  return fullName.split(" ")[0] ?? fullName;
}

function isVideoUrl(url: string): boolean {
  return url.includes("youtube.com") || url.includes("youtu.be") || url.includes("vimeo.com");
}

function toEmbedUrl(url: string): string {
  if (url.includes("youtu.be/")) {
    const id = url.split("youtu.be/")[1]?.split("?")[0];
    return `https://www.youtube.com/embed/${id}`;
  }
  if (url.includes("youtube.com/watch")) {
    const id = new URL(url).searchParams.get("v");
    return `https://www.youtube.com/embed/${id}`;
  }
  if (url.includes("vimeo.com/")) {
    const id = url.split("vimeo.com/")[1]?.split("?")[0];
    return `https://player.vimeo.com/video/${id}`;
  }
  return url;
}

// ─── Company feed card ────────────────────────────────────────────────────────

function FeedCard({
  update,
  logoUrl,
  displayName,
  brandColour,
}: {
  update: CompanyUpdate;
  logoUrl: string | null;
  displayName: string;
  brandColour: string | null;
}) {
  const [reactions, setReactions] = useState<Record<string, number>>({
    "👏": 0,
    "❤️": 0,
    "🔥": 0,
    "💡": 0,
  });
  const [myReaction, setMyReaction] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function toggleReaction(emoji: string) {
    if (!update.allow_reactions) return;
    setReactions((prev) => {
      const next = { ...prev };
      if (myReaction === emoji) {
        next[emoji] = Math.max(0, (next[emoji] ?? 0) - 1);
        setMyReaction(null);
      } else {
        if (myReaction) next[myReaction] = Math.max(0, (next[myReaction] ?? 0) - 1);
        next[emoji] = (next[emoji] ?? 0) + 1;
        setMyReaction(emoji);
      }
      return next;
    });
  }

  function handleShare() {
    navigator.clipboard.writeText(window.location.href).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const accent = brandColour ?? "#FF4D3D";
  const hasVideo = update.media_url && isVideoUrl(update.media_url);

  return (
    <div className="bg-surface rounded-2xl border border-white/5 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 pb-3">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-white font-bold text-sm"
          style={{ backgroundColor: accent }}
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={displayName} className="w-full h-full object-cover rounded-xl" />
          ) : (
            displayName[0]?.toUpperCase()
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-cream">{displayName}</p>
          <p className="text-xs text-cream-muted">{timeAgo(update.created_at)}</p>
        </div>
        {update.visibility === "team" && (
          <span className="px-2 py-0.5 bg-surface-hover border border-surface-border rounded-full text-[10px] text-cream-muted font-medium">
            Team
          </span>
        )}
      </div>

      {/* Content */}
      <div className="px-4 pb-3">
        <p className="font-semibold text-cream text-sm mb-1.5">{update.title}</p>
        <p className="text-sm text-cream-muted leading-relaxed">{update.body}</p>
      </div>

      {/* Video embed */}
      {hasVideo && update.media_url && (
        <div className="mx-4 mb-3 rounded-xl overflow-hidden aspect-video bg-background">
          <iframe
            src={toEmbedUrl(update.media_url)}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={update.title}
          />
        </div>
      )}

      {/* Non-video media link */}
      {update.media_url && !hasVideo && (
        <div className="mx-4 mb-3 flex items-center gap-2 bg-surface-hover border border-surface-border rounded-xl px-3 py-2.5">
          <Play size={14} className="text-cream-muted" />
          <a href={update.media_url} target="_blank" rel="noopener noreferrer" className="text-xs text-cream hover:text-coral transition-colors truncate">
            {update.media_url}
          </a>
        </div>
      )}

      {/* Reactions + share */}
      <div className="px-4 pb-4 flex items-center justify-between">
        {update.allow_reactions ? (
          <div className="flex items-center gap-1.5">
            {REACTIONS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => toggleReaction(emoji)}
                className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs transition-colors ${
                  myReaction === emoji
                    ? "bg-white/10 text-cream"
                    : "bg-surface-hover text-cream-muted hover:bg-white/10"
                }`}
              >
                <span>{emoji}</span>
                {reactions[emoji] > 0 && (
                  <span className="text-[10px] font-medium">{reactions[emoji]}</span>
                )}
              </button>
            ))}
          </div>
        ) : (
          <div />
        )}
        {update.visibility === "public" && (
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 text-xs text-cream-muted hover:text-cream transition-colors"
          >
            <Share2 size={13} />
            {copied ? "Copied!" : "Share"}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function HomeClient({
  userName,
  displayName,
  brandColour,
  logoUrl,
  companyUpdates,
  pay,
}: Props) {
  const greeting = getGreeting();
  const firstName = getFirstName(userName);
  const accent = brandColour ?? "#FF4D3D";
  const feedUpdates = companyUpdates.length > 0 ? companyUpdates : MOCK_UPDATES;

  const nextPayDate = new Date(pay.next_pay_date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
  });
  const payout = `£${pay.monthly_gross.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const healthScore = pay.financial_health_score ?? 0;
  const pendingCount = pay.pending_requests_count;
  const unreadCount = pay.unread_notifications_count;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="pt-4"
    >
      {/* Top bar — mobile only */}
      <div className="flex items-center justify-between mb-6 md:hidden">
        <span className="font-display font-bold text-xl text-cream">{displayName}</span>
        <div className="relative">
          <Bell size={22} strokeWidth={1.75} className="text-cream-muted" />
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center text-[9px] font-bold text-white" style={{ backgroundColor: accent }}>
              {unreadCount}
            </span>
          )}
        </div>
      </div>

      {/* Greeting */}
      <div className="mb-6">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-cream leading-tight">
          {greeting},{" "}
          <span style={{ color: accent }}>{firstName}</span> 👋
        </h1>
        <p className="text-xs uppercase tracking-widest text-cream-muted mt-1">
          Welcome back — here&apos;s your overview
        </p>
      </div>

      {/* Financial Hub + metrics */}
      <div className="md:grid md:grid-cols-3 md:gap-4 mb-4">
        <div className="relative bg-[#13171D] rounded-2xl border border-white/8 p-5 mb-4 md:mb-0 md:col-span-2">
          <span className="absolute top-4 right-4 bg-coral-dim text-coral text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
            PENDING
          </span>
          <p className="text-xs text-cream-muted uppercase tracking-widest mb-1">
            Next Pay Date
          </p>
          <p className="font-display text-2xl font-bold text-cream mb-3">{nextPayDate}</p>
          <p className="text-xs text-cream-muted uppercase tracking-widest mb-1">Est. Payout</p>
          <p className="font-display text-3xl font-bold text-green mb-4">{payout}</p>
          <Link
            href="/employee/pay"
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-1.5"
            style={{ backgroundColor: accent }}
          >
            View Details
            <ChevronRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-1 gap-3 mb-4 md:mb-0">
          <Link
            href="/employee/pay"
            className="bg-surface rounded-2xl border border-white/5 p-4 hover:border-coral/30 transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-green/10 flex items-center justify-center mb-3">
              <Gift size={18} className="text-green" strokeWidth={1.75} />
            </div>
            <p className="text-xs text-cream-muted mb-1">Financial health</p>
            <p className="font-display text-xl font-bold text-green">
              {healthScore}
              <span className="text-sm text-cream-muted font-normal">/80</span>
            </p>
          </Link>
          <Link
            href="/employee/pay"
            className="bg-surface rounded-2xl border border-white/5 p-4 hover:border-coral/30 transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-coral-dim flex items-center justify-center mb-3">
              <Umbrella size={18} className="text-coral" strokeWidth={1.75} />
            </div>
            <p className="text-xs text-cream-muted mb-1">Pending requests</p>
            <p className="font-display text-xl font-bold text-cream">
              {pendingCount}
              <span className="text-sm text-cream-muted font-normal">
                {" "}
                {pendingCount === 1 ? "request" : "requests"}
              </span>
            </p>
          </Link>
        </div>
      </div>

      {/* Quick actions */}
      <div className="overflow-x-auto flex gap-2 pb-1 mb-6 -mx-4 px-4">
        {QUICK_ACTIONS.map(({ label, href }) => (
          <Link
            key={label}
            href={href}
            className="flex-shrink-0 px-4 py-2 bg-surface border border-white/5 rounded-full text-sm text-cream-muted whitespace-nowrap hover:text-cream hover:border-white/10 transition-colors"
          >
            {label}
          </Link>
        ))}
      </div>

      {/* Pension summary widget */}
      {pay.pension_monthly > 0 && (
        <Link
          href="/employee/pensions"
          className="block bg-surface rounded-2xl border border-white/5 p-4 mb-6 hover:border-coral/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-coral-dim border border-coral/30 flex items-center justify-center flex-shrink-0">
              <span className="text-lg">🏦</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-cream">
                Your pension — £{pay.pension_monthly.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/month going in
              </p>
              {!pay.salary_sacrifice_active && pay.salary_sacrifice_saving > 0 ? (
                <p className="text-xs text-green mt-0.5">
                  Save £{pay.salary_sacrifice_saving.toFixed(2)} via salary sacrifice →
                </p>
              ) : (
                <p className="text-xs text-cream-muted mt-0.5">
                  View your pots and projections →
                </p>
              )}
            </div>
            <ArrowRight size={16} className="text-cream-muted flex-shrink-0" strokeWidth={1.75} />
          </div>
        </Link>
      )}

      {/* Company feed */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="font-display font-bold text-cream">Company feed</span>
          <Link href="/employee/company" className="text-xs font-semibold uppercase tracking-wider" style={{ color: accent }}>
            View All
          </Link>
        </div>
        <div className="space-y-3">
          {feedUpdates.slice(0, 3).map((update) => (
            <FeedCard
              key={update.id}
              update={update}
              logoUrl={logoUrl}
              displayName={displayName}
              brandColour={brandColour}
            />
          ))}
        </div>
      </div>

      {/* Company Culture */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="font-display font-bold text-cream">Company Culture</span>
          <Link href="/employee/surveys" className="text-xs font-semibold uppercase tracking-wider" style={{ color: accent }}>
            View All
          </Link>
        </div>
        <div className="grid md:grid-cols-3 gap-2">
          <Link href="/employee/surveys" className="flex items-center gap-3 bg-surface rounded-2xl border border-white/5 p-4">
            <span className="text-xl">📋</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-sm font-semibold text-cream">Weekly Check-In</span>
                <span className="px-1.5 py-0.5 bg-green/10 text-green text-[9px] font-bold uppercase rounded-full">
                  Active
                </span>
              </div>
              <p className="text-xs text-cream-muted">1 active survey available</p>
            </div>
            <ArrowRight size={16} className="text-cream-muted flex-shrink-0" strokeWidth={1.75} />
          </Link>

          <Link href="/employee/recognition" className="flex items-center gap-3 bg-surface rounded-2xl border border-white/5 p-4">
            <span className="text-xl">🌟</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-cream mb-0.5">Recent Shoutout</p>
              <p className="text-xs text-cream-muted">Alex R. recognised you</p>
            </div>
            <ArrowRight size={16} className="text-cream-muted flex-shrink-0" strokeWidth={1.75} />
          </Link>

          <Link href="/employee/rewards" className="flex items-center gap-3 bg-surface rounded-2xl border border-white/5 p-4">
            <span className="text-xl">🎁</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-cream mb-0.5">New Reward Available</p>
              <p className="text-xs text-cream-muted">£50 Amazon Voucher</p>
            </div>
            <ArrowRight size={16} className="text-cream-muted flex-shrink-0" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
