"use client";

import { useState } from "react";
import { X, Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

// ─── Types ────────────────────────────────────────────────────────────────────

type RewardType = "physical" | "experience" | "time-off" | "voucher";

interface CustomReward {
  id: string;
  name: string;
  description: string;
  points: number;
  type: RewardType;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const INITIAL_REWARDS: CustomReward[] = [
  {
    id: "1",
    name: "Extra day off",
    description: "An additional day of annual leave, taken whenever you choose",
    points: 5000,
    type: "time-off",
  },
  {
    id: "2",
    name: "Work from anywhere week",
    description: "Work remotely from any location for a full week",
    points: 8000,
    type: "experience",
  },
  {
    id: "3",
    name: "Team lunch",
    description: "Lunch for you and up to 3 teammates at a restaurant of your choice",
    points: 2000,
    type: "experience",
  },
  {
    id: "4",
    name: "Choose your next project",
    description: "Pick your next assignment from the project pipeline",
    points: 10000,
    type: "experience",
  },
];

const REWARD_TYPE_LABELS: Record<RewardType, string> = {
  physical: "Physical",
  experience: "Experience",
  "time-off": "Time off",
  voucher: "Voucher",
};

const REWARD_TYPE_BADGE: Record<RewardType, "coral" | "green" | "blue" | "yellow"> = {
  physical: "blue",
  experience: "coral",
  "time-off": "green",
  voucher: "yellow",
};

const FEATURES = [
  { icon: "📣", name: "Peer shoutouts", desc: "Let anyone in the team recognise great work publicly." },
  { icon: "🏆", name: "Milestone rewards", desc: "Automatic rewards for work anniversaries and achievements." },
  { icon: "⭐", name: "Points system", desc: "Earn and redeem points for gift cards and experiences." },
  { icon: "🎯", name: "Manager nominations", desc: "Nominate team members for monthly awards." },
  { icon: "📊", name: "Engagement insights", desc: "Track recognition trends and team morale over time." },
  { icon: "🔔", name: "Slack & Teams alerts", desc: "Shoutouts posted directly to your team channels." },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeId(): string {
  return Math.random().toString(36).slice(2, 9);
}

// ─── Modal: Shoutout ──────────────────────────────────────────────────────────

function ShoutoutModal({ onClose }: { onClose: () => void }) {
  const [recipient, setRecipient] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("Great teamwork");
  const [points, setPoints] = useState("100");
  const [sent, setSent] = useState(false);

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#0F1318] border border-surface-border rounded-2xl w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 pb-4 border-b border-surface-border">
          <h2 className="text-base font-semibold text-cream">Give a shoutout 🎉</h2>
          <button onClick={onClose} className="text-cream-muted hover:text-cream transition-colors">
            <X size={18} />
          </button>
        </div>

        {sent ? (
          <div className="flex flex-col items-center gap-3 py-12 px-6">
            <div className="text-4xl">🎊</div>
            <p className="text-cream font-semibold">Shoutout sent!</p>
            <p className="text-sm text-cream-muted text-center">
              {recipient} has been recognised and will receive {points} points.
            </p>
          </div>
        ) : (
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-cream-muted mb-1.5">Recipient</label>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Employee name"
                className="w-full bg-surface-hover border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-cream-muted mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-surface-hover border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40"
              >
                {["Great teamwork", "Going above and beyond", "Innovation", "Customer focus"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-cream-muted mb-1.5">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What did they do that deserves recognition?"
                rows={3}
                className="w-full bg-surface-hover border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50 resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-cream-muted mb-1.5">Points</label>
              <select
                value={points}
                onChange={(e) => setPoints(e.target.value)}
                className="w-full bg-surface-hover border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40"
              >
                {["50", "100", "200", "500"].map((p) => (
                  <option key={p} value={p}>{p} pts</option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setSent(true)}
              disabled={!recipient.trim() || !message.trim()}
              className="w-full bg-coral text-white py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-40"
            >
              Send shoutout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Modal: Reward detail ─────────────────────────────────────────────────────

function RewardDetailModal({
  reward,
  onClose,
}: {
  reward: CustomReward;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#0F1318] border border-surface-border rounded-2xl w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 pb-4 border-b border-surface-border">
          <h2 className="text-base font-semibold text-cream">{reward.name}</h2>
          <button onClick={onClose} className="text-cream-muted hover:text-cream transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <Badge variant={REWARD_TYPE_BADGE[reward.type]}>
            {REWARD_TYPE_LABELS[reward.type]}
          </Badge>
          <p className="text-sm text-cream-muted leading-relaxed">{reward.description}</p>
          <div className="bg-surface-hover border border-surface-border rounded-xl px-4 py-3 flex items-center justify-between">
            <span className="text-sm text-cream-muted">Point cost</span>
            <span className="font-bold text-cream">{reward.points.toLocaleString()} pts</span>
          </div>
          <button className="w-full bg-coral text-white py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity">
            Activate for employees
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Modal: Create reward ─────────────────────────────────────────────────────

function CreateRewardModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (reward: CustomReward) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [points, setPoints] = useState("");
  const [type, setType] = useState<RewardType>("experience");

  function handleSave() {
    if (!name.trim() || !points) return;
    onSave({ id: makeId(), name, description, points: Number(points), type });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#0F1318] border border-surface-border rounded-2xl w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 pb-4 border-b border-surface-border">
          <h2 className="text-base font-semibold text-cream">Create reward</h2>
          <button onClick={onClose} className="text-cream-muted hover:text-cream transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-cream-muted mb-1.5">Reward name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Extra day off"
              className="w-full bg-surface-hover border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-cream-muted mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does this reward offer?"
              rows={2}
              className="w-full bg-surface-hover border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50 resize-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-cream-muted mb-1.5">Point cost</label>
            <input
              type="number"
              min="1"
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              placeholder="e.g. 5000"
              className="w-full bg-surface-hover border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-cream-muted mb-1.5">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as RewardType)}
              className="w-full bg-surface-hover border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40"
            >
              <option value="experience">Experience</option>
              <option value="time-off">Time off</option>
              <option value="voucher">Voucher</option>
              <option value="physical">Physical</option>
            </select>
          </div>
          <button
            onClick={handleSave}
            disabled={!name.trim() || !points}
            className="w-full bg-coral text-white py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            Create reward
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Integration card ─────────────────────────────────────────────────────────

function IntegrationCard({
  name,
  color,
  letter,
  desc,
}: {
  name: string;
  color: string;
  letter: string;
  desc: string;
}) {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  return (
    <div className="bg-surface border border-surface-border rounded-xl p-5 space-y-3">
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-white text-sm"
          style={{ backgroundColor: color }}
        >
          {letter}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-cream text-sm">{name}</p>
            <Badge variant="muted">Coming soon</Badge>
          </div>
          <p className="text-xs text-cream-muted">{desc}</p>
        </div>
      </div>
      {joined ? (
        <p className="text-xs text-green font-medium">✓ You&apos;re on the waitlist!</p>
      ) : (
        <div className="flex gap-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="flex-1 bg-surface-hover border border-surface-border rounded-lg px-3 py-2 text-cream text-xs outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
          />
          <button
            onClick={() => email && setJoined(true)}
            className="px-3 py-2 bg-surface-hover border border-surface-border rounded-lg text-xs text-cream-muted hover:text-cream hover:border-coral/40 transition-colors whitespace-nowrap"
          >
            Join waitlist
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function RewardsClient() {
  const [showShoutout, setShowShoutout] = useState(false);
  const [showCreateReward, setShowCreateReward] = useState(false);
  const [selectedReward, setSelectedReward] = useState<CustomReward | null>(null);
  const [rewards, setRewards] = useState<CustomReward[]>(INITIAL_REWARDS);

  function addReward(reward: CustomReward) {
    setRewards((prev) => [...prev, reward]);
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-cream">Rewards &amp; Recognition</h1>
          <p className="text-sm text-cream-muted mt-0.5">
            Celebrate great work and build a culture of appreciation.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCreateReward(true)}
            className="border border-surface-border text-cream-muted hover:text-cream hover:border-coral/40 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5"
          >
            <Plus size={15} />
            Create reward
          </button>
          <button
            onClick={() => setShowShoutout(true)}
            className="bg-coral text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
          >
            + Give a shoutout
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-coral-dim border border-coral/20 rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-coral">0</p>
          <p className="text-xs text-cream-muted mt-1">Shoutouts this month</p>
        </div>
        <div className="bg-surface-hover border border-surface-border rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-cream">0</p>
          <p className="text-xs text-cream-muted mt-1">Points awarded</p>
        </div>
        <div className="bg-green-dim border border-green/20 rounded-xl p-4 text-center">
          <p className="text-3xl font-bold text-green">0</p>
          <p className="text-xs text-cream-muted mt-1">Milestones this month</p>
        </div>
      </div>

      {/* Recognition feed */}
      <div className="bg-surface-hover border border-surface-border rounded-xl p-8 text-center space-y-3">
        <Badge variant="muted">Coming soon</Badge>
        <p className="text-cream font-medium">Recognition feed is empty</p>
        <p className="text-cream-muted text-sm">
          Be the first to give a shoutout when this feature launches.
        </p>
      </div>

      {/* Custom rewards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-cream">Custom rewards marketplace</h2>
          <button
            onClick={() => setShowCreateReward(true)}
            className="flex items-center gap-1.5 text-sm text-coral hover:opacity-80 transition-opacity"
          >
            <Plus size={15} />
            Create reward
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {rewards.map((reward) => (
            <button
              key={reward.id}
              onClick={() => setSelectedReward(reward)}
              className="text-left bg-surface border border-surface-border rounded-xl p-4 hover:border-coral/30 transition-colors"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <p className="font-semibold text-cream text-sm">{reward.name}</p>
                <Badge variant={REWARD_TYPE_BADGE[reward.type]} className="flex-shrink-0">
                  {REWARD_TYPE_LABELS[reward.type]}
                </Badge>
              </div>
              <p className="text-xs text-cream-muted mb-3 leading-relaxed">{reward.description}</p>
              <p className="text-sm font-bold text-coral">{reward.points.toLocaleString()} pts</p>
            </button>
          ))}
        </div>
      </section>

      {/* Integrations */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-cream">Integrations</h2>
        <div className="grid grid-cols-2 gap-4">
          <IntegrationCard
            name="Connect Slack"
            color="#4A154B"
            letter="S"
            desc="Post shoutouts automatically to a chosen channel"
          />
          <IntegrationCard
            name="Connect Microsoft Teams"
            color="#6264A7"
            letter="T"
            desc="Post shoutouts and milestones to a Teams channel"
          />
        </div>
      </section>

      {/* What's included */}
      <section>
        <h2 className="text-base font-semibold text-cream mb-4">What&apos;s included</h2>
        <div className="grid grid-cols-3 gap-4">
          {FEATURES.map((f) => (
            <Card key={f.name}>
              <div className="text-2xl mb-3">{f.icon}</div>
              <p className="font-semibold text-cream mb-1 text-sm">{f.name}</p>
              <p className="text-xs text-cream-muted">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Modals */}
      {showShoutout && <ShoutoutModal onClose={() => setShowShoutout(false)} />}
      {showCreateReward && (
        <CreateRewardModal
          onClose={() => setShowCreateReward(false)}
          onSave={addReward}
        />
      )}
      {selectedReward && (
        <RewardDetailModal
          reward={selectedReward}
          onClose={() => setSelectedReward(null)}
        />
      )}
    </div>
  );
}
