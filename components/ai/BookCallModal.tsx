"use client";

import { useState } from "react";
import { X, Calendar, Clock, Check } from "lucide-react";

// ---------------------------------------------------------------------------
// Types & constants
// ---------------------------------------------------------------------------

const TIME_SLOTS = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
];

interface Props {
  userEmail: string;
  userName: string;
  onClose: () => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function BookCallModal({ userEmail, userName, onClose }: Props) {
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  // Generate next 7 business days
  const businessDays: string[] = [];
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  while (businessDays.length < 7) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) {
      businessDays.push(d.toISOString().split("T")[0]);
    }
  }

  const formatDayLabel = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  };

  const handleBook = async () => {
    if (!selectedDate || !selectedTime) return;
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/book-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: selectedDate,
          time: selectedTime,
          note,
          name: userName,
          email: userEmail,
        }),
      });
      if (res.ok) {
        setSent(true);
      } else {
        setError("Booking failed. Please email hello@paply.co.uk directly.");
      }
    } catch {
      setError("Booking failed. Please email hello@paply.co.uk directly.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md bg-surface rounded-2xl border border-surface-border shadow-2xl p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <h2 className="font-display font-bold text-xl text-cream leading-tight pr-4">
            Book a call with Paply
          </h2>
          <button
            onClick={onClose}
            className="text-cream-muted hover:text-cream transition-colors p-1 rounded-lg hover:bg-surface-hover flex-shrink-0 mt-0.5"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <p className="text-sm text-cream-muted mb-5">
          We&apos;ll walk you through setup, answer questions, and help you get
          the most from Paply.
        </p>

        {/* Success state */}
        {sent ? (
          <div className="text-center py-4">
            <div className="w-12 h-12 bg-green-dim rounded-full flex items-center justify-center mx-auto">
              <Check size={22} className="text-green" />
            </div>
            <p className="font-semibold text-cream text-center mt-3">
              Booked! You&apos;ll receive a confirmation shortly.
            </p>
            <p className="text-cream-muted text-sm mt-1">
              {formatDayLabel(selectedDate)} at {selectedTime}
            </p>
            <button
              onClick={onClose}
              className="mt-5 w-full bg-surface-hover border border-surface-border text-cream py-3 rounded-xl font-semibold text-sm hover:bg-surface-hover/80 transition-colors"
            >
              Close
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Date picker */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-cream-muted uppercase tracking-wider mb-2">
                <Calendar size={12} />
                Select a date
              </label>
              <div className="flex flex-wrap gap-2">
                {businessDays.map((day) => (
                  <button
                    key={day}
                    onClick={() => {
                      setSelectedDate(day);
                      setSelectedTime("");
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                      selectedDate === day
                        ? "bg-coral text-white"
                        : "bg-surface-hover border border-surface-border text-cream-muted hover:border-coral/30"
                    }`}
                  >
                    {formatDayLabel(day)}
                  </button>
                ))}
              </div>
            </div>

            {/* Time picker — only show after date selected */}
            {selectedDate && (
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-cream-muted uppercase tracking-wider mb-2">
                  <Clock size={12} />
                  Select a time
                </label>
                <div className="flex flex-wrap gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      onClick={() => setSelectedTime(slot)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                        selectedTime === slot
                          ? "bg-coral text-white"
                          : "bg-surface-hover border border-surface-border text-cream-muted"
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Pre-filled details */}
            <div>
              <label className="text-xs font-semibold text-cream-muted uppercase tracking-wider mb-2 block">
                Your details
              </label>
              <div className="space-y-2">
                <div className="bg-background border border-surface-border rounded-xl px-4 py-3 text-cream-muted text-sm">
                  {userName}
                </div>
                <div className="bg-background border border-surface-border rounded-xl px-4 py-3 text-cream-muted text-sm">
                  {userEmail}
                </div>
              </div>
            </div>

            {/* Note field */}
            <div>
              <label className="text-xs font-semibold text-cream-muted uppercase tracking-wider mb-2 block">
                What would you like to discuss?
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. I'd like help with onboarding my team..."
                className="w-full bg-background border border-surface-border rounded-xl px-4 py-3 text-cream text-sm resize-none focus:outline-none focus:ring-1 focus:ring-coral/40 placeholder:text-cream-muted/50"
              />
            </div>

            {/* Error */}
            {error && (
              <p className="text-sm text-coral bg-coral-dim rounded-xl px-4 py-3">
                {error}
              </p>
            )}

            {/* Confirm button */}
            <button
              onClick={handleBook}
              disabled={!selectedDate || !selectedTime || sending}
              className="w-full bg-coral text-white py-3 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {sending ? "Booking…" : "Confirm booking"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
