"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";

const CATEGORIES = [
  { key: "management", label: "Management", color: "#FF4D3D" },
  { key: "workload", label: "Workload", color: "#FF9500" },
  { key: "pay", label: "Pay & Benefits", color: "#00E27A" },
  { key: "culture", label: "Culture", color: "#6366F1" },
  { key: "benefits", label: "Work-Life Balance", color: "#EC4899" },
];

const BENCHMARK = 72;

function ScoreGauge({ score }: { score: number }) {
  const r = 70;
  const circumference = Math.PI * r;
  const filled = (score / 100) * circumference;
  const color = score >= 70 ? "#00E27A" : score >= 40 ? "#FF9500" : "#FF4D3D";
  return (
    <svg width="180" height="105" viewBox="0 0 180 105">
      <path d={`M ${90 - r} 90 A ${r} ${r} 0 0 1 ${90 + r} 90`} fill="none" stroke="#1A1F26" strokeWidth="13" strokeLinecap="round" />
      <path d={`M ${90 - r} 90 A ${r} ${r} 0 0 1 ${90 + r} 90`} fill="none" stroke={color} strokeWidth="13" strokeLinecap="round" strokeDasharray={`${filled} ${circumference}`} />
      <text x="90" y="80" textAnchor="middle" fill="#F4F3EF" fontSize="30" fontWeight="bold" fontFamily="sans-serif">{score}</text>
      <text x="90" y="98" textAnchor="middle" fill="#9A9891" fontSize="10" fontFamily="sans-serif">out of 100</text>
    </svg>
  );
}

export default function HappinessPage() {
  const [sent, setSent] = useState(false);
  const [scores] = useState<Record<string, number>>({});

  const hasData = Object.keys(scores).length > 0;
  const overallScore = hasData ? Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / Object.values(scores).length) : 0;

  const recommendations = [
    { area: "Pay & Benefits", text: "Consider a salary review — pay scores below 50 are the top driver of attrition in your sector." },
    { area: "Workload", text: "High workload scores correlate with burnout risk. Review team capacity and project allocation." },
    { area: "Management", text: "Run a 360 feedback session with team leads to surface coaching opportunities." },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-cream">Employee Happiness</h1>
          <p className="text-sm text-cream-muted mt-0.5">Anonymous pulse surveys — 10 questions, 2 minutes.</p>
        </div>
        {!sent ? (
          <button
            onClick={() => setSent(true)}
            className="bg-coral text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Send pulse survey
          </button>
        ) : (
          <div className="flex items-center gap-2 bg-green-dim border border-green/20 rounded-lg px-4 py-2.5">
            <svg viewBox="0 0 20 20" fill="#00E27A" className="w-4 h-4 flex-shrink-0">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="text-green text-sm font-medium">Survey sent to your team</span>
          </div>
        )}
      </div>

      {/* Score + benchmark */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="col-span-1 flex flex-col items-center justify-center py-6">
          <p className="text-xs font-medium text-cream-muted uppercase tracking-wider mb-3">Your score</p>
          <ScoreGauge score={overallScore} />
          {!hasData && <p className="text-xs text-cream-muted mt-2">No responses yet</p>}
        </Card>

        <Card className="col-span-1 flex flex-col items-center justify-center py-6">
          <p className="text-xs font-medium text-cream-muted uppercase tracking-wider mb-3">Industry benchmark</p>
          <ScoreGauge score={BENCHMARK} />
          <p className="text-xs text-cream-muted mt-2">Similar companies</p>
        </Card>

        <div className="col-span-1 space-y-3">
          <Card>
            <p className="text-xs text-cream-muted mb-0.5">Surveys sent</p>
            <p className="text-2xl font-bold text-cream">{sent ? "All" : "0"}</p>
          </Card>
          <Card>
            <p className="text-xs text-cream-muted mb-0.5">Responses</p>
            <p className="text-2xl font-bold text-cream">0</p>
          </Card>
          <Card>
            <p className="text-xs text-cream-muted mb-0.5">Response rate</p>
            <p className="text-2xl font-bold text-cream">—</p>
          </Card>
        </div>
      </div>

      {/* Category breakdown */}
      <Card>
        <p className="text-sm font-semibold text-cream mb-4">Score by category</p>
        <div className="space-y-4">
          {CATEGORIES.map((cat) => {
            const score = scores[cat.key] ?? 0;
            return (
              <div key={cat.key}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-cream-muted">{cat.label}</span>
                  <span className="text-sm font-semibold text-cream">{hasData ? score : "—"}</span>
                </div>
                <div className="h-2 bg-surface-hover rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${score}%`, backgroundColor: cat.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Recommendations */}
      <div>
        <h2 className="text-sm font-semibold text-cream mb-3">Auto-generated recommendations</h2>
        <div className="space-y-3">
          {recommendations.map((r, i) => (
            <div key={i} className="bg-surface-hover border border-surface-border rounded-xl p-4 flex gap-3">
              <div className="w-6 h-6 bg-coral/10 border border-coral/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-coral text-xs font-bold">{i + 1}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-cream mb-0.5">{r.area}</p>
                <p className="text-sm text-cream-muted">{r.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
