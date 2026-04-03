"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

// ─── Types ────────────────────────────────────────────────────────────────────

type ModalKey =
  | "eap"
  | "ifa"
  | "health"
  | "health-insurance"
  | "dental"
  | "cycle"
  | "ev"
  | "tech"
  | "wellbeing"
  | "life"
  | null;

interface IFAForm {
  location: string;
  needs: string[];
  contact: string;
}

interface HealthQuoteForm {
  companySize: string;
  avgAge: string;
  budget: string;
}

interface CustomReward {
  id: string;
  name: string;
  description: string;
  points: number;
  type: "physical" | "experience" | "time-off" | "voucher";
}

// ─── Featured benefit data ────────────────────────────────────────────────────

const FEATURED = [
  {
    key: "eap" as ModalKey,
    icon: "🧠",
    title: "Employee Assistance Programme",
    subtitle: "Free confidential counselling for your team",
    badge: { label: "Popular", variant: "coral" as const },
  },
  {
    key: "ifa" as ModalKey,
    icon: "💰",
    title: "Free IFA Access",
    subtitle: "Help your team plan their financial future",
    badge: { label: "Free", variant: "green" as const },
  },
  {
    key: "health" as ModalKey,
    icon: "🏥",
    title: "Private Health Insurance",
    subtitle: "Compare UK plans for your team",
    badge: { label: "Compare", variant: "blue" as const },
  },
];

// ─── All-benefits data ────────────────────────────────────────────────────────

interface BenefitCard {
  key: ModalKey;
  icon: string;
  name: string;
  provider: string;
  badge: string | null;
  badgeVariant: "coral" | "blue" | "muted" | null;
}

const ALL_BENEFITS: BenefitCard[] = [
  {
    key: "health-insurance",
    icon: "🏥",
    name: "Health insurance",
    provider: "Bupa, AXA, Vitality",
    badge: "Popular",
    badgeVariant: "coral",
  },
  {
    key: "dental",
    icon: "🦷",
    name: "Dental & optical",
    provider: "Denplan, Simplyhealth",
    badge: null,
    badgeVariant: null,
  },
  {
    key: "cycle",
    icon: "🚲",
    name: "Cycle to work",
    provider: "Cyclescheme, Halfords",
    badge: "Salary sacrifice",
    badgeVariant: "blue",
  },
  {
    key: "ev",
    icon: "⚡",
    name: "EV salary sacrifice",
    provider: "Octopus EV, Onto",
    badge: "Salary sacrifice",
    badgeVariant: "blue",
  },
  {
    key: "tech",
    icon: "💻",
    name: "Tech scheme",
    provider: "Currys, Apple",
    badge: "Salary sacrifice",
    badgeVariant: "blue",
  },
  {
    key: "wellbeing",
    icon: "🧘",
    name: "Wellbeing",
    provider: "Calm, Headspace, Gympass",
    badge: null,
    badgeVariant: null,
  },
  {
    key: "life",
    icon: "🛡️",
    name: "Life assurance",
    provider: "Legal & General, Aviva",
    badge: null,
    badgeVariant: null,
  },
];

// ─── IFA needs options ────────────────────────────────────────────────────────

const IFA_NEEDS = [
  "Pension planning",
  "Mortgage advice",
  "Investment guidance",
  "Tax planning",
  "Retirement planning",
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function ModalOverlay({
  onClose,
  children,
}: {
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#0F1318] border border-surface-border rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

function ModalHeader({
  title,
  onClose,
}: {
  title: string;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center justify-between p-6 pb-4 border-b border-surface-border">
      <h2 className="text-lg font-semibold text-cream">{title}</h2>
      <button
        onClick={onClose}
        className="text-cream-muted hover:text-cream transition-colors"
        aria-label="Close modal"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}

// ─── Modal: EAP ──────────────────────────────────────────────────────────────

function EAPModal({ onClose }: { onClose: () => void }) {
  return (
    <ModalOverlay onClose={onClose}>
      <ModalHeader title="Employee Assistance Programme" onClose={onClose} />
      <div className="p-6 space-y-5">
        <div>
          <p className="text-sm font-semibold text-cream mb-2">
            What&apos;s included
          </p>
          <ul className="space-y-1.5">
            {[
              "24/7 confidential counselling",
              "Legal advice helpline",
              "Financial guidance",
              "Manager support line",
              "Critical incident support",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-cream-muted">
                <span className="w-1.5 h-1.5 rounded-full bg-coral flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-cream mb-2">How it works</p>
          <p className="text-sm text-cream-muted leading-relaxed">
            Employees call a freephone number or use the dedicated app to access
            support at any time, day or night. All sessions are completely
            confidential — no referral or manager approval needed. Usage data is
            never shared with the employer.
          </p>
        </div>

        <div className="bg-green-dim border border-green/20 rounded-xl px-4 py-3">
          <p className="text-sm font-semibold text-green">
            From £3.50 per employee per month
          </p>
        </div>

        <div className="flex gap-3 pt-1">
          <a
            href="#"
            className="flex-1 bg-coral text-white text-center text-sm font-medium px-4 py-2.5 rounded-lg hover:opacity-90 transition-opacity"
          >
            Book a consultation
          </a>
          <button className="flex-1 border border-surface-border text-cream text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-surface-hover transition-colors">
            Activate for my team
          </button>
        </div>
      </div>
    </ModalOverlay>
  );
}

// ─── Modal: IFA ──────────────────────────────────────────────────────────────

function IFAModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState<IFAForm>({
    location: "",
    needs: [],
    contact: "",
  });
  const [submitted, setSubmitted] = useState(false);

  function toggleNeed(need: string) {
    setForm((prev) => ({
      ...prev,
      needs: prev.needs.includes(need)
        ? prev.needs.filter((n) => n !== need)
        : [...prev.needs, need],
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <ModalOverlay onClose={onClose}>
      <ModalHeader title="Free IFA Access" onClose={onClose} />
      <div className="p-6 space-y-5">
        {submitted ? (
          <div className="text-center py-8 space-y-3">
            <div className="text-4xl">✅</div>
            <p className="text-cream font-semibold">You&apos;re matched!</p>
            <p className="text-sm text-cream-muted">
              We&apos;ll match you with a vetted IFA within 2 working days.
            </p>
          </div>
        ) : (
          <>
            <div>
              <p className="text-sm font-semibold text-cream mb-2">
                What an IFA does
              </p>
              <ul className="space-y-1.5">
                {[
                  "Provides regulated, independent financial advice",
                  "Reviews your pension, investments, and protection needs",
                  "Helps you build a long-term financial plan",
                  "Acts in your interest — not the interest of any provider",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-cream-muted">
                    <span className="w-1.5 h-1.5 rounded-full bg-coral flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold text-cream mb-2">
                Why it matters
              </p>
              <p className="text-sm text-cream-muted leading-relaxed">
                Financial stress is one of the biggest causes of workplace
                anxiety in the UK. Giving your team access to a qualified,
                independent financial adviser — at no cost to them — is one of
                the most meaningful benefits you can offer.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 pt-1">
              <div>
                <label className="block text-sm font-medium text-cream mb-1.5">
                  Location
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, location: e.target.value }))
                  }
                  placeholder="e.g. London, Manchester"
                  className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2 text-sm text-cream placeholder:text-cream-muted focus:outline-none focus:border-coral/50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-cream mb-1.5">
                  What do you need help with?
                </label>
                <div className="space-y-2">
                  {IFA_NEEDS.map((need) => (
                    <label
                      key={need}
                      className="flex items-center gap-2.5 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={form.needs.includes(need)}
                        onChange={() => toggleNeed(need)}
                        className="accent-coral"
                      />
                      <span className="text-sm text-cream-muted">{need}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-cream mb-1.5">
                  Preferred contact method
                </label>
                <div className="flex gap-4">
                  {["Phone", "Email", "Video call"].map((method) => (
                    <label
                      key={method}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="contact"
                        value={method}
                        checked={form.contact === method}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            contact: e.target.value,
                          }))
                        }
                        className="accent-coral"
                      />
                      <span className="text-sm text-cream-muted">{method}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-coral text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:opacity-90 transition-opacity mt-2"
              >
                Match me with an IFA
              </button>
            </form>
          </>
        )}
      </div>
    </ModalOverlay>
  );
}

// ─── Modal: Private Health ────────────────────────────────────────────────────

function HealthModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState<HealthQuoteForm>({
    companySize: "",
    avgAge: "",
    budget: "",
  });
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <ModalOverlay onClose={onClose}>
      <ModalHeader title="Private Health Insurance" onClose={onClose} />
      <div className="p-6 space-y-5">
        {submitted ? (
          <div className="text-center py-8 space-y-3">
            <div className="text-4xl">✅</div>
            <p className="text-cream font-semibold">Quote request received!</p>
            <p className="text-sm text-cream-muted">
              We&apos;ll be in touch within 1 business day with tailored quotes.
            </p>
          </div>
        ) : (
          <>
            <div>
              <p className="text-sm font-semibold text-cream mb-2">Benefits</p>
              <ul className="space-y-1.5">
                {[
                  "Faster diagnosis and specialist access",
                  "Skip NHS waiting lists",
                  "Private hospital rooms",
                  "Dental & optical add-ons available",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm text-cream-muted">
                    <span className="w-1.5 h-1.5 rounded-full bg-coral flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-sm text-cream-muted leading-relaxed">
              UK SMBs typically pay{" "}
              <span className="text-cream font-medium">
                £30–£80 per employee per month
              </span>{" "}
              depending on age and cover level.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4 border-t border-surface-border pt-4">
              <p className="text-sm font-semibold text-cream">Get a quote</p>

              <div>
                <label className="block text-sm font-medium text-cream mb-1.5">
                  Company size (employees)
                </label>
                <input
                  type="number"
                  min="1"
                  value={form.companySize}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, companySize: e.target.value }))
                  }
                  placeholder="e.g. 25"
                  className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2 text-sm text-cream placeholder:text-cream-muted focus:outline-none focus:border-coral/50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-cream mb-1.5">
                  Average employee age
                </label>
                <input
                  type="number"
                  min="18"
                  max="70"
                  value={form.avgAge}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, avgAge: e.target.value }))
                  }
                  placeholder="e.g. 34"
                  className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2 text-sm text-cream placeholder:text-cream-muted focus:outline-none focus:border-coral/50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-cream mb-1.5">
                  Budget per employee per month
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-cream-muted">
                    £
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={form.budget}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, budget: e.target.value }))
                    }
                    placeholder="50"
                    className="w-full bg-surface border border-surface-border rounded-lg pl-7 pr-3 py-2 text-sm text-cream placeholder:text-cream-muted focus:outline-none focus:border-coral/50"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-coral text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:opacity-90 transition-opacity"
              >
                Get a quote
              </button>
            </form>
          </>
        )}
      </div>
    </ModalOverlay>
  );
}

// ─── Modal: All benefits ──────────────────────────────────────────────────────

type AllBenefitModalKey = Exclude<
  ModalKey,
  "eap" | "ifa" | "health" | null
>;

interface AllBenefitModalContent {
  title: string;
  icon: string;
  bullets: string[];
  cost: string | null;
  cta: string;
}

const ALL_BENEFIT_MODALS: Record<AllBenefitModalKey, AllBenefitModalContent> = {
  "health-insurance": {
    title: "Health Insurance",
    icon: "🏥",
    bullets: [
      "Private medical cover from Bupa, AXA, and Vitality",
      "Faster access to specialists and diagnosis",
      "Skip NHS waiting lists",
      "Private hospital rooms",
      "Optional dental & optical add-ons",
    ],
    cost: "UK SMBs typically pay £30–£80 per employee per month depending on age and cover level.",
    cta: "Compare plans",
  },
  dental: {
    title: "Dental & Optical",
    icon: "🦷",
    bullets: [
      "Routine dental check-ups and treatments covered",
      "Optical allowance for glasses or contact lenses",
      "Access via Denplan and Simplyhealth networks",
      "Flexible cover levels for individuals and families",
    ],
    cost: "Plans from £8 per employee per month.",
    cta: "View dental plans",
  },
  cycle: {
    title: "Cycle to Work",
    icon: "🚲",
    bullets: [
      "Save up to 42% on bikes and cycling equipment",
      "Repayments spread over 12 months from gross salary",
      "Employer saves on National Insurance contributions",
      "Available via Cyclescheme and Halfords Ride-it-away",
      "Includes e-bikes, helmets, lights, and accessories",
    ],
    cost: null,
    cta: "Set up scheme",
  },
  ev: {
    title: "EV Salary Sacrifice",
    icon: "⚡",
    bullets: [
      "Lease a brand-new electric vehicle through salary sacrifice",
      "Employees save income tax and National Insurance",
      "Employers save on employer NI — typically 13.8%",
      "Insurance, servicing, and breakdown cover included",
      "Available via Octopus EV and Onto",
    ],
    cost: null,
    cta: "Learn more",
  },
  tech: {
    title: "Tech Scheme",
    icon: "💻",
    bullets: [
      "Laptops, tablets, phones, and accessories",
      "Apple, Currys, and major retailers included",
      "Repaid from gross salary over 12 months",
      "Save income tax and NI on the purchase price",
      "No credit checks required",
    ],
    cost: null,
    cta: "Browse eligible tech",
  },
  wellbeing: {
    title: "Wellbeing Benefits",
    icon: "🧘",
    bullets: [
      "Meditation and mindfulness via Calm and Headspace",
      "Gym and fitness access through Gympass",
      "Mental health resources and self-help tools",
      "Discounted memberships at 1,000s of gyms nationwide",
    ],
    cost: null,
    cta: "Activate wellbeing",
  },
  life: {
    title: "Life Assurance",
    icon: "🛡️",
    bullets: [
      "Typically 4x annual salary paid to nominated beneficiaries",
      "Group scheme rates — far cheaper than individual policies",
      "Available via Legal & General and Aviva",
      "Gives employees and their families real peace of mind",
      "Simple to administer through Paply",
    ],
    cost: null,
    cta: "Get a quote",
  },
};

function AllBenefitModal({
  modalKey,
  onClose,
}: {
  modalKey: AllBenefitModalKey;
  onClose: () => void;
}) {
  const content = ALL_BENEFIT_MODALS[modalKey];

  return (
    <ModalOverlay onClose={onClose}>
      <ModalHeader title={content.title} onClose={onClose} />
      <div className="p-6 space-y-5">
        <div className="text-4xl">{content.icon}</div>

        <ul className="space-y-1.5">
          {content.bullets.map((item) => (
            <li key={item} className="flex items-center gap-2 text-sm text-cream-muted">
              <span className="w-1.5 h-1.5 rounded-full bg-coral flex-shrink-0" />
              {item}
            </li>
          ))}
        </ul>

        {content.cost && (
          <p className="text-sm text-cream-muted">{content.cost}</p>
        )}

        <button className="w-full bg-coral text-white text-sm font-medium px-4 py-2.5 rounded-lg hover:opacity-90 transition-opacity">
          {content.cta}
        </button>
      </div>
    </ModalOverlay>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function BenefitsClient() {
  const [selectedModal, setSelectedModal] = useState<ModalKey>(null);

  function openModal(key: ModalKey) {
    setSelectedModal(key);
  }

  function closeModal() {
    setSelectedModal(null);
  }

  const isAllBenefitKey = (key: ModalKey): key is AllBenefitModalKey =>
    key !== null && key !== "eap" && key !== "ifa" && key !== "health";

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-cream">Benefits Marketplace</h1>
        <p className="text-sm text-cream-muted mt-0.5">
          Perks and salary sacrifice schemes for your team.
        </p>
      </div>

      {/* Section 1: Featured benefits */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-cream">Featured</h2>
        <div className="grid grid-cols-3 gap-4">
          {FEATURED.map((f) => (
            <button
              key={f.key}
              onClick={() => openModal(f.key)}
              className="text-left"
            >
              <Card className="hover:border-coral/30 transition-colors cursor-pointer h-full">
                <div className="text-3xl mb-3">{f.icon}</div>
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="font-semibold text-cream text-sm leading-snug">
                    {f.title}
                  </p>
                  <Badge variant={f.badge.variant} className="flex-shrink-0">
                    {f.badge.label}
                  </Badge>
                </div>
                <p className="text-xs text-cream-muted mt-1">{f.subtitle}</p>
              </Card>
            </button>
          ))}
        </div>
      </section>

      {/* Section 2: All benefits */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-cream">All benefits</h2>
        <div className="grid grid-cols-3 gap-4">
          {ALL_BENEFITS.map((b) => (
            <button
              key={b.key}
              onClick={() => openModal(b.key)}
              className="text-left"
            >
              <Card className="hover:border-coral/30 transition-colors cursor-pointer h-full">
                <div className="text-2xl mb-3">{b.icon}</div>
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="font-semibold text-cream text-sm">{b.name}</p>
                  {b.badge && b.badgeVariant && (
                    <Badge variant={b.badgeVariant} className="flex-shrink-0">
                      {b.badge}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-cream-muted">{b.provider}</p>
              </Card>
            </button>
          ))}
        </div>
      </section>

      {/* Modals */}
      {selectedModal === "eap" && <EAPModal onClose={closeModal} />}
      {selectedModal === "ifa" && <IFAModal onClose={closeModal} />}
      {selectedModal === "health" && <HealthModal onClose={closeModal} />}
      {isAllBenefitKey(selectedModal) && (
        <AllBenefitModal modalKey={selectedModal} onClose={closeModal} />
      )}
    </div>
  );
}
