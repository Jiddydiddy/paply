"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { GripVertical, Trash2, X, Plus } from "lucide-react";

const CATEGORIES = [
  { key: "management", label: "Management", color: "#FF4D3D" },
  { key: "workload", label: "Workload", color: "#FF9500" },
  { key: "pay", label: "Pay & Benefits", color: "#00E27A" },
  { key: "culture", label: "Culture", color: "#6366F1" },
  { key: "benefits", label: "Work-Life Balance", color: "#EC4899" },
];

const BENCHMARK = 72;

type QuestionType = "Rating 1–5" | "Yes / No" | "Multiple choice" | "Free text";

interface Question {
  id: string;
  text: string;
  type: QuestionType;
}

const QUESTION_TYPES: QuestionType[] = ["Rating 1–5", "Yes / No", "Multiple choice", "Free text"];

const TEMPLATES = [
  {
    name: "Weekly Check-In",
    questions: [
      "How would you rate your overall wellbeing this week? (1-5)",
      "Do you feel supported by your manager?",
      "How manageable is your current workload?",
      "Is there anything you'd like to raise with your team lead?",
      "How likely are you to recommend us as a great place to work? (1-5)",
    ],
  },
  {
    name: "Exit Interview",
    questions: [
      "What is your primary reason for leaving?",
      "How would you rate your overall experience working here?",
      "What could we have done to retain you?",
      "Would you recommend us as an employer to friends?",
      "What did you enjoy most about working here?",
      "Is there anything else you'd like to share?",
    ],
  },
  {
    name: "Onboarding Feedback",
    questions: [
      "How would you rate your onboarding experience? (1-5)",
      "Do you feel you have the tools and access you need?",
      "How clear is your role and what's expected of you?",
      "Is there anything missing from your onboarding that would have helped?",
    ],
  },
];

function makeId(): string {
  return Math.random().toString(36).slice(2, 9);
}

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

interface SurveyBuilderModalProps {
  onClose: () => void;
  onSend: () => void;
}

function SurveyBuilderModal({ onClose, onSend }: SurveyBuilderModalProps) {
  const [stage, setStage] = useState<"templates" | "builder">("templates");
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [schedule, setSchedule] = useState<"now" | "later">("now");
  const [scheduleDate, setScheduleDate] = useState("");
  const [audience, setAudience] = useState<"all" | "specific">("all");
  const [teams, setTeams] = useState("");
  const [success, setSuccess] = useState(false);

  function loadTemplate(template: (typeof TEMPLATES)[number]) {
    setTitle(template.name);
    setQuestions(
      template.questions.map((text) => ({ id: makeId(), text, type: "Free text" as QuestionType }))
    );
    setStage("builder");
  }

  function startFromScratch() {
    setTitle("");
    setQuestions([{ id: makeId(), text: "", type: "Free text" }]);
    setStage("builder");
  }

  function addQuestion() {
    setQuestions((prev) => [...prev, { id: makeId(), text: "", type: "Free text" }]);
  }

  function updateQuestion(id: string, field: keyof Omit<Question, "id">, value: string) {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, [field]: value } : q))
    );
  }

  function deleteQuestion(id: string) {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  }

  function handleSaveAndSend() {
    setSuccess(true);
    setTimeout(() => {
      onSend();
      onClose();
    }, 1200);
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="bg-[#0F1318] border border-surface-border rounded-2xl w-full max-w-2xl my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border">
          <h2 className="text-base font-semibold text-cream">Build a survey</h2>
          <button onClick={onClose} className="text-cream-muted hover:text-cream transition-colors">
            <X size={18} />
          </button>
        </div>

        {success ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 gap-3">
            <div className="w-12 h-12 bg-green-dim border border-green/20 rounded-full flex items-center justify-center">
              <svg viewBox="0 0 20 20" fill="#00E27A" className="w-6 h-6">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-green font-semibold text-sm">Survey sent to your team!</p>
          </div>
        ) : stage === "templates" ? (
          <div className="p-6 space-y-5">
            <div>
              <p className="text-sm font-medium text-cream mb-1">Choose a template</p>
              <p className="text-xs text-cream-muted">Select a template to get started quickly, or build from scratch.</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.name}
                  onClick={() => loadTemplate(tmpl)}
                  className="text-left bg-surface-hover border border-surface-border hover:border-coral/40 rounded-xl p-4 transition-colors group"
                >
                  <p className="text-sm font-semibold text-cream group-hover:text-coral transition-colors mb-1">{tmpl.name}</p>
                  <p className="text-xs text-cream-muted">{tmpl.questions.length} questions</p>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-surface-border" />
              <span className="text-xs text-cream-muted">or</span>
              <div className="flex-1 h-px bg-surface-border" />
            </div>
            <button
              onClick={startFromScratch}
              className="w-full border border-surface-border hover:border-coral/40 text-cream-muted hover:text-cream rounded-xl py-3 text-sm font-medium transition-colors"
            >
              Start from scratch
            </button>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            {/* Title */}
            <div>
              <label className="text-xs font-medium text-cream-muted block mb-1.5">Survey title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Weekly Check-In"
                className="w-full bg-surface-hover border border-surface-border rounded-lg px-3 py-2.5 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
              />
            </div>

            {/* Questions */}
            <div>
              <p className="text-xs font-medium text-cream-muted mb-2">Questions</p>
              <div className="space-y-2">
                {questions.map((q) => (
                  <div key={q.id} className="flex items-center gap-2 bg-surface-hover border border-surface-border rounded-lg px-3 py-2.5">
                    <GripVertical size={16} className="text-cream-muted/40 flex-shrink-0 cursor-grab" />
                    <input
                      type="text"
                      value={q.text}
                      onChange={(e) => updateQuestion(q.id, "text", e.target.value)}
                      placeholder="Question text"
                      className="flex-1 bg-transparent text-cream text-sm outline-none placeholder:text-cream-muted/40"
                    />
                    <select
                      value={q.type}
                      onChange={(e) => updateQuestion(q.id, "type", e.target.value)}
                      className="bg-surface border border-surface-border rounded-md px-2 py-1 text-xs text-cream-muted outline-none focus:border-coral/40 flex-shrink-0"
                    >
                      {QUESTION_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => deleteQuestion(q.id)}
                      className="text-cream-muted/50 hover:text-coral transition-colors flex-shrink-0"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
              <button
                onClick={addQuestion}
                className="mt-2 flex items-center gap-1.5 text-xs text-cream-muted hover:text-cream transition-colors"
              >
                <Plus size={14} />
                Add question
              </button>
            </div>

            <div className="h-px bg-surface-border" />

            {/* Schedule */}
            <div>
              <p className="text-xs font-medium text-cream-muted mb-2">Schedule</p>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="schedule"
                    value="now"
                    checked={schedule === "now"}
                    onChange={() => setSchedule("now")}
                    className="accent-coral"
                  />
                  <span className="text-sm text-cream">Send now</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="schedule"
                    value="later"
                    checked={schedule === "later"}
                    onChange={() => setSchedule("later")}
                    className="accent-coral"
                  />
                  <span className="text-sm text-cream">Schedule for later</span>
                </label>
              </div>
              {schedule === "later" && (
                <input
                  type="date"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="mt-2 bg-surface-hover border border-surface-border rounded-lg px-3 py-2 text-cream text-sm outline-none focus:border-coral/40"
                />
              )}
            </div>

            {/* Audience */}
            <div>
              <p className="text-xs font-medium text-cream-muted mb-2">Audience</p>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="audience"
                    value="all"
                    checked={audience === "all"}
                    onChange={() => setAudience("all")}
                    className="accent-coral"
                  />
                  <span className="text-sm text-cream">All employees</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="audience"
                    value="specific"
                    checked={audience === "specific"}
                    onChange={() => setAudience("specific")}
                    className="accent-coral"
                  />
                  <span className="text-sm text-cream">Specific teams</span>
                </label>
              </div>
              {audience === "specific" && (
                <input
                  type="text"
                  value={teams}
                  onChange={(e) => setTeams(e.target.value)}
                  placeholder="Enter team names, comma-separated"
                  className="mt-2 w-full bg-surface-hover border border-surface-border rounded-lg px-3 py-2 text-cream text-sm outline-none focus:border-coral/40 placeholder:text-cream-muted/50"
                />
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-1">
              <button
                onClick={() => setStage("templates")}
                className="text-sm text-cream-muted hover:text-cream transition-colors"
              >
                Back to templates
              </button>
              <button
                onClick={handleSaveAndSend}
                className="bg-coral text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Save &amp; Send
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function HappinessPage() {
  const [sent, setSent] = useState(false);
  const [scores] = useState<Record<string, number>>({});
  const [showBuilder, setShowBuilder] = useState(false);

  const hasData = Object.keys(scores).length > 0;
  const overallScore = hasData ? Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / Object.values(scores).length) : 0;

  const recommendations = [
    { area: "Pay & Benefits", text: "Consider a salary review — pay scores below 50 are the top driver of attrition in your sector." },
    { area: "Workload", text: "High workload scores correlate with burnout risk. Review team capacity and project allocation." },
    { area: "Management", text: "Run a 360 feedback session with team leads to surface coaching opportunities." },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      {showBuilder && (
        <SurveyBuilderModal
          onClose={() => setShowBuilder(false)}
          onSend={() => setSent(true)}
        />
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-cream">Employee Happiness</h1>
          <p className="text-sm text-cream-muted mt-0.5">Anonymous pulse surveys — 10 questions, 2 minutes.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowBuilder(true)}
            className="border border-surface-border text-cream-muted hover:text-cream hover:border-coral/40 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors"
          >
            Create your own survey
          </button>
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
