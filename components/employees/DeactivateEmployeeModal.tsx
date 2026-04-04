"use client";

import { useState } from "react";
import { X, AlertTriangle, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { calcPeopleCost, fmtGBP } from "@/lib/peopleCostCalc";

interface Props {
  employee: {
    id: string;
    first_name: string;
    last_name: string;
    gross_salary: number;
    department: string | null;
  };
  orgIndustry?: string;
  orgRegion?: string;
  onClose: () => void;
  onDeactivated: () => void;
}

const DEPARTURE_REASONS = [
  { value: "resigned",        label: "Resigned" },
  { value: "dismissed",       label: "Dismissed" },
  { value: "redundancy",      label: "Redundancy" },
  { value: "end_of_contract", label: "End of contract" },
  { value: "retired",         label: "Retired" },
  { value: "other",           label: "Other" },
];

export default function DeactivateEmployeeModal({
  employee,
  orgIndustry = "professional",
  orgRegion = "london",
  onClose,
  onDeactivated,
}: Props) {
  const [reason, setReason] = useState<string>("");
  const [lastWorkingDay, setLastWorkingDay] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [notes, setNotes] = useState("");
  const [offerSurvey, setOfferSurvey] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const replacementCost = calcPeopleCost({
    industry: orgIndustry,
    region: orgRegion,
    headcount: 1,
    avgSalary: employee.gross_salary,
  }).costToReplaceOne;

  const isResignation = reason === "resigned";

  const handleSubmit = async () => {
    if (!reason) { setError("Please select a departure reason."); return; }
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: updateErr } = await supabase
      .from("employees")
      .update({
        status: "inactive",
        end_date: lastWorkingDay,
        departure_reason: reason,
      })
      .eq("id", employee.id);

    if (updateErr) {
      setError(updateErr.message);
      setLoading(false);
      return;
    }

    onDeactivated();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-surface border border-surface-border rounded-2xl w-full max-w-md shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border">
          <h2 className="text-base font-semibold text-cream">
            Deactivate {employee.first_name} {employee.last_name}
          </h2>
          <button onClick={onClose} className="text-cream-muted hover:text-cream transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">

          {/* Departure reason */}
          <div>
            <label className="block text-xs font-medium text-cream-muted uppercase tracking-wider mb-2">
              Departure reason <span className="text-coral">*</span>
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-background border border-surface-border rounded-lg px-3 py-2.5 text-sm text-cream focus:outline-none focus:border-coral/50 transition-colors"
            >
              <option value="">Select reason…</option>
              {DEPARTURE_REASONS.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>

          {/* Last working day */}
          <div>
            <label className="block text-xs font-medium text-cream-muted uppercase tracking-wider mb-2">
              Last working day
            </label>
            <input
              type="date"
              value={lastWorkingDay}
              onChange={(e) => setLastWorkingDay(e.target.value)}
              className="w-full bg-background border border-surface-border rounded-lg px-3 py-2.5 text-sm text-cream focus:outline-none focus:border-coral/50 transition-colors"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-medium text-cream-muted uppercase tracking-wider mb-2">
              Notes (optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Any context for your records…"
              className="w-full bg-background border border-surface-border rounded-lg px-3 py-2.5 text-sm text-cream placeholder-cream-muted/50 focus:outline-none focus:border-coral/50 transition-colors resize-none"
            />
          </div>

          {/* Resignation cost alert */}
          {isResignation && (
            <div className="bg-coral/[0.06] border border-coral/[0.2] rounded-xl p-4 space-y-2">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-coral mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-coral">Turnover cost impact</p>
                  <p className="text-xs text-cream/70 mt-0.5 leading-relaxed">
                    Replacing {employee.first_name} is estimated to cost{" "}
                    <span className="text-coral font-semibold">{fmtGBP(replacementCost)}</span>{" "}
                    including recruitment, onboarding and lost productivity.
                    Understanding why people leave helps prevent this in future.
                  </p>
                </div>
              </div>

              {/* Exit survey offer */}
              <label className="flex items-center gap-3 cursor-pointer mt-2">
                <div
                  onClick={() => setOfferSurvey((v) => !v)}
                  className={`w-10 h-5 rounded-full transition-colors flex-shrink-0 ${
                    offerSurvey ? "bg-coral" : "bg-surface-hover border border-surface-border"
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full mt-0.5 transition-transform ${offerSurvey ? "translate-x-5" : "translate-x-0.5"}`} />
                </div>
                <span className="text-sm text-cream/80">
                  <Mail className="w-3.5 h-3.5 inline mr-1 text-coral/70" />
                  Send an automated exit survey to {employee.first_name}
                </span>
              </label>
              {offerSurvey && (
                <p className="text-xs text-cream-muted pl-13">
                  An exit survey link will be emailed to {employee.first_name}&apos;s work address after deactivation.
                </p>
              )}
            </div>
          )}

          {error && (
            <p className="text-sm text-coral">{error}</p>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-surface-border">
          <button
            onClick={onClose}
            className="text-sm text-cream-muted hover:text-cream transition-colors px-4 py-2"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || !reason}
            className="bg-coral text-white px-5 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? "Deactivating…" : "Deactivate employee"}
          </button>
        </div>
      </div>
    </div>
  );
}
