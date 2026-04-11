import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service — Paply",
  description: "Paply Terms of Service. The legal agreement governing use of the Paply platform.",
};

const TERMLY_URL =
  "https://app.termly.io/policy-viewer/policy.html?policyUUID=7a20431b-31bb-4950-931e-2403629b295a";

export default function TermsPage() {
  return (
    <div style={{ minHeight: "100vh", background: "#E5FFFA", display: "flex", flexDirection: "column" }}>
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 2.5rem",
          height: 60,
          background: "rgba(229,255,250,0.95)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(8,27,80,0.1)",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <a href="/" style={{ display: "flex", alignItems: "center", gap: 9, textDecoration: "none" }}>
          <span
            style={{
              width: 32,
              height: 32,
              background: "#FF4D3D",
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 15,
              fontWeight: 800,
              color: "white",
              fontFamily: "'Syne',sans-serif",
            }}
          >
            P
          </span>
          <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 18, color: "#081B50" }}>
            Paply
          </span>
        </a>
        <span style={{ fontSize: 12, color: "rgba(8,27,80,0.55)", fontFamily: "'DM Mono',monospace" }}>
          Legal · Terms of Service
        </span>
      </nav>

      <iframe
        src={TERMLY_URL}
        title="Paply Terms of Service"
        style={{ flex: 1, width: "100%", border: 0, minHeight: "calc(100vh - 60px)" }}
      />
    </div>
  );
}
