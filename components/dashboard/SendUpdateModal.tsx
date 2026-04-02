"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { X, Send, Eye, Users, Globe, Lock, Megaphone } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// lucide-react does not export PushPin — use Pin instead
import { Pin } from "lucide-react";

interface Props {
  orgId: string;
  onClose: () => void;
  onSent: () => void;
}

export default function SendUpdateModal({ orgId, onClose, onSent }: Props) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [audience, setAudience] = useState("all");
  const [visibility, setVisibility] = useState("public");
  const [allowReactions, setAllowReactions] = useState(true);
  const [pushToHomepage, setPushToHomepage] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const activeTab = showPreview ? "preview" : "write";

  const handleSend = async () => {
    if (!title.trim()) {
      setError("Please enter a title.");
      return;
    }
    if (!body.trim()) {
      setError("Please enter a message body.");
      return;
    }
    setSending(true);
    setError("");
    const supabase = createClient();
    const { error: supabaseError } = await supabase.from("company_updates").insert({
      organisation_id: orgId,
      title,
      body,
      media_url: mediaUrl || null,
      audience,
      visibility,
      allow_reactions: allowReactions,
      push_to_homepage: pushToHomepage,
    });
    if (supabaseError) {
      setError(supabaseError.message);
      setSending(false);
      return;
    }
    onSent();
    onClose();
  };

  const audienceOptions = [
    { value: "all", label: "All employees" },
    { value: "team", label: "Specific team" },
    { value: "individual", label: "Individual" },
  ];

  const visibilityOptions = [
    { value: "public", label: "Public", icon: Globe },
    { value: "private", label: "Private", icon: Lock },
    { value: "team", label: "Team only", icon: Users },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="max-w-2xl w-full mx-4 bg-surface rounded-2xl border border-surface-border shadow-2xl flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-surface-border flex-shrink-0">
            <div className="flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-coral" />
              <h2 className="text-base font-semibold text-cream">Send update to team</h2>
            </div>
            <button
              onClick={onClose}
              className="text-cream-muted hover:text-cream transition-colors rounded-lg p-1 hover:bg-surface-hover"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-surface-border flex-shrink-0">
            <button
              onClick={() => setShowPreview(false)}
              className={cn(
                "px-6 py-3 text-sm font-medium transition-colors",
                activeTab === "write"
                  ? "border-b-2 border-coral text-cream"
                  : "text-cream-muted hover:text-cream"
              )}
            >
              Write
            </button>
            <button
              onClick={() => setShowPreview(true)}
              className={cn(
                "px-6 py-3 text-sm font-medium transition-colors flex items-center gap-1.5",
                activeTab === "preview"
                  ? "border-b-2 border-coral text-cream"
                  : "text-cream-muted hover:text-cream"
              )}
            >
              <Eye className="w-4 h-4" />
              Preview
            </button>
          </div>

          {/* Body */}
          <div className="overflow-y-auto flex-1 px-6 py-5 space-y-4">
            {activeTab === "write" ? (
              <>
                {/* Title */}
                <div>
                  <label className="block text-xs font-semibold text-cream-muted uppercase tracking-wider mb-1.5">
                    Update title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Q2 Company Update"
                    className="bg-background border border-surface-border rounded-xl px-4 py-3 text-cream w-full text-sm placeholder:text-cream-muted/50 focus:outline-none focus:border-coral/50 transition-colors"
                  />
                </div>

                {/* Body */}
                <div>
                  <label className="block text-xs font-semibold text-cream-muted uppercase tracking-wider mb-1.5">
                    Message
                  </label>
                  <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Write your message..."
                    rows={6}
                    className="bg-background border border-surface-border rounded-xl px-4 py-3 text-cream w-full text-sm placeholder:text-cream-muted/50 focus:outline-none focus:border-coral/50 transition-colors resize-none"
                  />
                </div>

                {/* Media URL */}
                <div>
                  <label className="block text-xs font-semibold text-cream-muted uppercase tracking-wider mb-1.5">
                    Video URL or embed link (optional)
                  </label>
                  <input
                    type="text"
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                    placeholder="https://..."
                    className="bg-background border border-surface-border rounded-xl px-4 py-3 text-cream w-full text-sm placeholder:text-cream-muted/50 focus:outline-none focus:border-coral/50 transition-colors"
                  />
                </div>

                {/* Audience */}
                <div>
                  <label className="block text-xs font-semibold text-cream-muted uppercase tracking-wider mb-2">
                    Audience
                  </label>
                  <div className="flex gap-2">
                    {audienceOptions.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setAudience(opt.value)}
                        className={cn(
                          "flex-1 px-3 py-2 rounded-xl border text-xs font-medium transition-colors",
                          audience === opt.value
                            ? "bg-coral-dim border-coral text-coral"
                            : "bg-surface-hover border-surface-border text-cream-muted hover:text-cream"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Visibility */}
                <div>
                  <label className="block text-xs font-semibold text-cream-muted uppercase tracking-wider mb-2">
                    Visibility
                  </label>
                  <div className="flex gap-2">
                    {visibilityOptions.map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.value}
                          onClick={() => setVisibility(opt.value)}
                          className={cn(
                            "flex-1 px-3 py-2 rounded-xl border text-xs font-medium transition-colors flex items-center justify-center gap-1.5",
                            visibility === opt.value
                              ? "bg-coral-dim border-coral text-coral"
                              : "bg-surface-hover border-surface-border text-cream-muted hover:text-cream"
                          )}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Checkboxes */}
                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allowReactions}
                      onChange={(e) => setAllowReactions(e.target.checked)}
                      className="w-4 h-4 rounded border-surface-border accent-coral"
                    />
                    <span className="text-sm text-cream-muted">Allow emoji reactions</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pushToHomepage}
                      onChange={(e) => setPushToHomepage(e.target.checked)}
                      className="w-4 h-4 rounded border-surface-border accent-coral"
                    />
                    <span className="text-sm text-coral flex items-center gap-1">
                      <Pin className="w-3.5 h-3.5" />
                      Push to employee homepage
                    </span>
                  </label>
                </div>

                {/* Error */}
                {error && (
                  <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                    {error}
                  </p>
                )}
              </>
            ) : (
              /* Preview Tab */
              <div className="space-y-4">
                <p className="text-xs text-cream-muted">
                  This is how it will appear on your employees&apos; homepage.
                </p>
                <div className="bg-[#13171D] rounded-2xl border border-white/[0.08] p-5 space-y-3">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-coral-dim text-coral uppercase tracking-wider">
                    Company Update
                  </span>
                  <h3 className="font-display text-xl font-bold text-cream leading-tight">
                    {title || "Your update title will appear here"}
                  </h3>
                  <p className="text-sm text-cream-muted mt-2 leading-relaxed">
                    {body || "Your message will appear here..."}
                  </p>
                  {mediaUrl && (
                    <p className="text-xs text-coral">📎 Media attached</p>
                  )}
                  <div className="flex items-center gap-2 pt-1">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs bg-surface-hover text-cream-muted border border-surface-border">
                      {audienceOptions.find((a) => a.value === audience)?.label ?? audience}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs bg-surface-hover text-cream-muted border border-surface-border gap-1">
                      {visibility === "public" && <Globe className="w-3 h-3" />}
                      {visibility === "private" && <Lock className="w-3 h-3" />}
                      {visibility === "team" && <Users className="w-3 h-3" />}
                      {visibilityOptions.find((v) => v.value === visibility)?.label ?? visibility}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-surface-border flex-shrink-0">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="px-4 py-2 rounded-xl border border-surface-border text-cream-muted text-sm hover:text-cream transition-colors flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" />
              {showPreview ? "Edit" : "Preview"}
            </button>
            <button
              onClick={handleSend}
              disabled={sending}
              className="px-5 py-2 rounded-xl bg-coral text-white text-sm font-medium flex items-center gap-1.5 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              {sending ? "Sending..." : "Send update"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
