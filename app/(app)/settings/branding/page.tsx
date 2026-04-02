"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Check, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

const BRAND_COLOUR_PRESETS = [
  "#FF4D3D",
  "#6366F1",
  "#00E27A",
  "#F59E0B",
  "#EC4899",
  "#0EA5E9",
];

export default function BrandingPage() {
  const [logoUrl, setLogoUrl] = useState("");
  const [brandColour, setBrandColour] = useState("#FF4D3D");
  const [displayName, setDisplayName] = useState("");
  const [showPoweredBy, setShowPoweredBy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [orgId, setOrgId] = useState("");

  useEffect(() => {
    const fetchOrg = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const oid = user.app_metadata?.organisation_id;
      setOrgId(oid);
      const { data } = await supabase
        .from("organisations")
        .select(
          "name, logo_url, brand_colour, display_name, show_powered_by"
        )
        .eq("id", oid)
        .single();
      if (data) {
        setDisplayName(data.display_name || data.name || "");
        setLogoUrl(data.logo_url || "");
        setBrandColour(data.brand_colour || "#FF4D3D");
        setShowPoweredBy(data.show_powered_by !== false);
      }
      setLoading(false);
    };
    fetchOrg();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const supabase = createClient();
    await supabase
      .from("organisations")
      .update({
        logo_url: logoUrl || null,
        brand_colour: brandColour,
        display_name: displayName,
        show_powered_by: showPoweredBy,
      })
      .eq("id", orgId);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const inputClass =
    "bg-background border border-surface-border rounded-xl px-4 py-3 text-cream w-full text-sm placeholder:text-cream-muted/50 focus:outline-none focus:border-coral/50 transition-colors";

  const cardClass = "bg-surface border border-surface-border rounded-xl p-5";

  if (loading) {
    return (
      <div className="max-w-2xl space-y-6">
        <div className="h-8 w-48 bg-surface-hover rounded-lg animate-pulse" />
        <div className="h-32 bg-surface rounded-xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-cream">Branding</h1>
        <p className="text-sm text-cream-muted mt-1">
          Customise how Paply looks for your employees.
        </p>
      </div>

      {/* Card 1 — Company display name */}
      <div className={cardClass}>
        <h2 className="text-sm font-semibold text-cream mb-4">
          Company display name
        </h2>
        <div className="space-y-2">
          <label className="block text-xs font-medium text-cream-muted">
            Name shown in employee portal header
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your company name"
            className={inputClass}
          />
          <p className="text-xs text-cream-muted/60">
            Default is your company name from registration
          </p>
        </div>
      </div>

      {/* Card 2 — Brand colour */}
      <div className={cardClass}>
        <h2 className="text-sm font-semibold text-cream mb-4">Brand colour</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={brandColour}
              onChange={(e) => setBrandColour(e.target.value)}
              className="w-10 h-10 rounded-lg border border-surface-border cursor-pointer bg-background p-0.5"
            />
            <input
              type="text"
              value={brandColour}
              onChange={(e) => {
                const val = e.target.value;
                if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) setBrandColour(val);
              }}
              className="bg-background border border-surface-border rounded-lg px-3 py-2 text-cream text-sm w-32 font-mono focus:outline-none focus:border-coral/50 transition-colors"
              maxLength={7}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {BRAND_COLOUR_PRESETS.map((colour) => (
              <button
                key={colour}
                onClick={() => setBrandColour(colour)}
                className={cn(
                  "w-8 h-8 rounded-lg cursor-pointer border-2 transition-all hover:scale-105",
                  brandColour.toLowerCase() === colour.toLowerCase()
                    ? "border-white scale-110"
                    : "border-transparent"
                )}
                style={{ backgroundColor: colour }}
                title={colour}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Card 3 — Company logo URL */}
      <div className={cardClass}>
        <h2 className="text-sm font-semibold text-cream mb-4">
          Company logo URL
        </h2>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-cream-muted flex-shrink-0" />
            <input
              type="text"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://yourcompany.com/logo.png"
              className={inputClass}
            />
          </div>
          {logoUrl && (
            <div className="flex items-center gap-3">
              <img
                src={logoUrl}
                alt="Logo preview"
                className="max-h-16 object-contain rounded-lg bg-surface-hover p-2"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              <span className="text-xs text-cream-muted">Logo preview</span>
            </div>
          )}
        </div>
      </div>

      {/* Card 4 — Employee portal preview */}
      <div className={cardClass}>
        <h2 className="text-sm font-semibold text-cream mb-4">
          Employee portal preview
        </h2>
        <div className="bg-[#0F1117] rounded-xl overflow-hidden border border-white/[0.06] w-56">
          {/* Sidebar header mock */}
          <div
            className="px-4 py-4 flex items-center gap-3"
            style={{ backgroundColor: `${brandColour}18` }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
              style={{ backgroundColor: brandColour }}
            >
              {displayName?.[0]?.toUpperCase() ?? "P"}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {displayName || "Your Company"}
              </p>
              <p className="text-[10px] text-white/50">My Paply</p>
            </div>
          </div>

          {/* Mock nav items */}
          <div className="px-3 py-3 space-y-1">
            {["Home", "Pay & Benefits", "Documents", "Rewards"].map((item) => (
              <div
                key={item}
                className="px-3 py-1.5 rounded-lg text-[11px] text-white/40"
              >
                {item}
              </div>
            ))}
          </div>

          {/* Powered by */}
          {showPoweredBy && (
            <div className="px-4 py-3 border-t border-white/[0.06]">
              <p className="text-[10px] text-white/30 text-center">
                Powered by Paply
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Card 5 — Powered by Paply */}
      <div className={cardClass}>
        <h2 className="text-sm font-semibold text-cream mb-4">
          Powered by Paply
        </h2>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-cream">
              Show &lsquo;Powered by Paply&rsquo; in employee portal
            </p>
            <p className="text-xs text-cream-muted mt-1">
              Enterprise plans can remove Paply branding
            </p>
          </div>
          {/* Toggle switch */}
          <button
            onClick={() => setShowPoweredBy((v) => !v)}
            className={cn(
              "relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
              showPoweredBy ? "bg-coral" : "bg-surface-hover border-surface-border"
            )}
            role="switch"
            aria-checked={showPoweredBy}
          >
            <span
              className={cn(
                "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform transition duration-200 ease-in-out",
                showPoweredBy ? "translate-x-5" : "translate-x-0"
              )}
            />
          </button>
        </div>
      </div>

      {/* Save button */}
      <div className="flex justify-end pb-8">
        <button
          onClick={handleSave}
          disabled={saving}
          className={cn(
            "px-6 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2 transition-all",
            saved
              ? "bg-green-dim text-green border border-green/20"
              : "bg-coral text-white hover:opacity-90",
            saving && "opacity-50 cursor-not-allowed"
          )}
        >
          {saved ? (
            <>
              <Check className="w-4 h-4" />
              Saved ✓
            </>
          ) : saving ? (
            "Saving..."
          ) : (
            "Save changes"
          )}
        </button>
      </div>
    </div>
  );
}
