"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, Search, Tag } from "lucide-react";

interface Discount {
  brand: string;
  category: "Groceries" | "Fashion" | "Tech & Home" | "Travel" | "Food & Drink" | "Health & Fitness" | "Entertainment";
  description: string;
  discount: string;
  url: string;
  emoji: string;
}

// Curated list of UK retailers that commonly offer workplace-benefit
// discounts. Real brand names + rough current offer summaries — the URL
// points to the brand's employee-benefits landing page where available,
// otherwise the main site. These aren't affiliate links.
const DISCOUNTS: Discount[] = [
  // Groceries
  { brand: "Tesco", category: "Groceries", discount: "Up to 10% off with Clubcard Plus", description: "UK's largest supermarket — weekly grocery shop.", url: "https://www.tesco.com/clubcard/clubcard-plus", emoji: "🛒" },
  { brand: "Sainsbury's", category: "Groceries", discount: "Nectar points + partner deals", description: "Groceries, clothing (Tu), and fuel.", url: "https://www.sainsburys.co.uk", emoji: "🛍️" },
  { brand: "M&S", category: "Groceries", discount: "Sparks member rewards", description: "Food, clothing, home — Sparks offers rotate weekly.", url: "https://www.marksandspencer.com/sparks", emoji: "✨" },

  // Fashion
  { brand: "ASOS", category: "Fashion", discount: "20% student + premier delivery", description: "Online fashion for 20-somethings.", url: "https://www.asos.com", emoji: "👕" },
  { brand: "John Lewis", category: "Fashion", discount: "My John Lewis rewards", description: "Clothing, home, electricals — free returns.", url: "https://www.johnlewis.com/my-john-lewis", emoji: "🏬" },

  // Tech & Home
  { brand: "Argos", category: "Tech & Home", discount: "Partner offers via Blue Light Card", description: "Everything from TVs to toys.", url: "https://www.argos.co.uk", emoji: "📦" },
  { brand: "Currys", category: "Tech & Home", discount: "Employee benefit portal discounts", description: "Laptops, phones, appliances.", url: "https://www.currys.co.uk", emoji: "💻" },
  { brand: "IKEA", category: "Tech & Home", discount: "IKEA Family free + member prices", description: "Furniture, kitchens, storage.", url: "https://www.ikea.com/gb/en/ikea-family", emoji: "🪑" },

  // Travel
  { brand: "Trainline", category: "Travel", discount: "Advance fare alerts + Railcard savings", description: "UK rail and coach bookings.", url: "https://www.thetrainline.com", emoji: "🚆" },
  { brand: "Booking.com", category: "Travel", discount: "Genius loyalty 10–20% off stays", description: "Hotels worldwide, free cancellation on most.", url: "https://www.booking.com", emoji: "🏨" },

  // Food & Drink
  { brand: "Deliveroo", category: "Food & Drink", discount: "Deliveroo Plus — free delivery", description: "Food delivery from local restaurants.", url: "https://deliveroo.co.uk/plus", emoji: "🍔" },
  { brand: "Costa", category: "Food & Drink", discount: "Costa Club — 5th drink free", description: "Coffee and snacks in-store.", url: "https://www.costa.co.uk/costa-club", emoji: "☕" },

  // Health & Fitness
  { brand: "PureGym", category: "Health & Fitness", discount: "No contract + off-peak rates", description: "24/7 UK gym chain.", url: "https://www.puregym.com", emoji: "💪" },
  { brand: "Specsavers", category: "Health & Fitness", discount: "Corporate eyecare vouchers", description: "Glasses, contact lenses, eye tests.", url: "https://www.specsavers.co.uk/stores/corporate-eyecare", emoji: "👓" },

  // Entertainment
  { brand: "Cineworld", category: "Entertainment", discount: "Unlimited card + partner offers", description: "All-you-can-watch cinema membership.", url: "https://www.cineworld.co.uk/unlimited", emoji: "🎬" },
  { brand: "Spotify", category: "Entertainment", discount: "Family + Duo plans", description: "Music and podcast streaming.", url: "https://www.spotify.com/uk/premium", emoji: "🎧" },
];

const CATEGORIES = [
  "All",
  "Groceries",
  "Fashion",
  "Tech & Home",
  "Travel",
  "Food & Drink",
  "Health & Fitness",
  "Entertainment",
] as const;

export default function DiscountsClient() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const filtered = DISCOUNTS.filter((d) => {
    if (category !== "All" && d.category !== category) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        d.brand.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.discount.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="px-4 pt-6"
    >
      <div className="mb-5">
        <h1 className="font-display text-3xl font-bold text-cream mb-1">Discounts</h1>
        <p className="text-sm text-cream-muted">
          High-street UK brands with employee deals, cashback, and loyalty perks.
        </p>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-muted" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search brands or offers…"
          className="w-full bg-surface border border-surface-border rounded-xl pl-10 pr-3 py-3 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
        />
      </div>

      {/* Category pills */}
      <div className="overflow-x-auto flex gap-2 pb-1 mb-5 -mx-4 px-4">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              category === c
                ? "bg-coral text-white"
                : "bg-surface border border-surface-border text-cream-muted hover:text-cream"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="bg-surface rounded-2xl border border-white/5 p-8 text-center">
          <Tag size={24} className="mx-auto text-cream-muted mb-2" />
          <p className="text-sm text-cream-muted">No offers match your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map((d) => (
            <a
              key={d.brand}
              href={d.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-surface rounded-2xl border border-white/5 p-4 hover:border-coral/30 transition-colors"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-background border border-white/5 flex items-center justify-center flex-shrink-0 text-lg">
                  {d.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-cream truncate">{d.brand}</p>
                  <p className="text-[10px] text-cream-muted uppercase tracking-wider mt-0.5">
                    {d.category}
                  </p>
                </div>
                <ExternalLink size={14} className="text-cream-muted group-hover:text-coral flex-shrink-0 transition-colors" />
              </div>
              <p className="text-xs text-coral font-semibold mb-1">{d.discount}</p>
              <p className="text-[11px] text-cream-muted leading-relaxed">{d.description}</p>
            </a>
          ))}
        </div>
      )}

      <p className="text-[11px] text-cream-muted/60 text-center mt-8">
        Offers and eligibility subject to each retailer&apos;s terms. We aren&apos;t affiliated with
        any of the brands listed — follow the link to redeem directly.
      </p>
    </motion.div>
  );
}
