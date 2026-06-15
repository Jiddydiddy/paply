import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Surface scale — true-black darker, more depth between layers
        background: "#06070A",
        "background-alt": "#0B0D12",
        surface: "#0F1218",
        "surface-elevated": "#161A22",
        "surface-hover": "#1A1F29",
        "surface-border": "#1F2530",
        "surface-border-strong": "#2A3140",

        // Foreground
        cream: "#F4F3EF",
        "cream-muted": "#9A9891",
        "cream-dim": "#6B6862",

        // Brand
        coral: "#FF4D3D",
        "coral-hover": "#FF6B5E",
        "coral-dim": "rgba(255,77,61,0.12)",
        "coral-glow": "rgba(255,77,61,0.45)",

        // AI accent — violet for the "thinking" signal in gradients
        violet: "#8B7CFF",
        "violet-dim": "rgba(139,124,255,0.12)",

        // Semantic
        green: "#00E27A",
        "green-dim": "rgba(0,226,122,0.12)",
        amber: "#FF9F0A",
        "amber-dim": "rgba(255,159,10,0.12)",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
        display: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-2xl": ["clamp(3.5rem, 9vw, 8rem)", { lineHeight: "0.92", letterSpacing: "-0.045em" }],
        "display-xl": ["clamp(3rem, 7vw, 6rem)", { lineHeight: "0.95", letterSpacing: "-0.04em" }],
        "display-lg": ["clamp(2.5rem, 5.5vw, 4.5rem)", { lineHeight: "1", letterSpacing: "-0.035em" }],
        "display-md": ["clamp(2rem, 4vw, 3rem)", { lineHeight: "1.05", letterSpacing: "-0.025em" }],
        "display-sm": ["clamp(1.5rem, 3vw, 2rem)", { lineHeight: "1.15", letterSpacing: "-0.02em" }],
        "body-lg": ["1.125rem", { lineHeight: "1.6" }],
        "body-md": ["1rem", { lineHeight: "1.6" }],
        "body-sm": ["0.875rem", { lineHeight: "1.55" }],
        "label": ["0.6875rem", { lineHeight: "1.4", letterSpacing: "0.12em" }],
      },
      spacing: {
        "section": "clamp(5rem, 12vh, 10rem)",
        "safe-top": "env(safe-area-inset-top)",
        "safe-bottom": "env(safe-area-inset-bottom)",
        "safe-left": "env(safe-area-inset-left)",
        "safe-right": "env(safe-area-inset-right)",
      },
      borderRadius: {
        "xs": "0.25rem",
        "sm": "0.375rem",
        "md": "0.625rem",
        "lg": "0.875rem",
        "xl": "1.125rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
        "out-quart": "cubic-bezier(0.25, 1, 0.5, 1)",
        "in-out-soft": "cubic-bezier(0.45, 0, 0.55, 1)",
      },
      transitionDuration: {
        "600": "600ms",
        "900": "900ms",
        "1200": "1200ms",
      },
      keyframes: {
        "shimmer": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 30px rgba(255,77,61,0.18), 0 0 80px rgba(139,124,255,0.06)" },
          "50%": { boxShadow: "0 0 50px rgba(255,77,61,0.30), 0 0 120px rgba(139,124,255,0.18)" },
        },
        "border-spin": {
          "100%": { transform: "rotate(-360deg)" },
        },
        "caret-blink": {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "shimmer": "shimmer 6s ease-in-out infinite",
        "pulse-glow": "pulse-glow 4s ease-in-out infinite",
        "border-spin": "border-spin 4s linear infinite",
        "caret-blink": "caret-blink 1.1s steps(1) infinite",
        "fade-up": "fade-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) both",
      },
      minHeight: { tap: "44px" },
      minWidth: { tap: "44px" },
    },
  },
  plugins: [],
};

export default config;
