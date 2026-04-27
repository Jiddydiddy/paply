import { ImageResponse } from "next/og";

export const alt = "Paply — Finally know what your people cost";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#080B0F",
          padding: "60px 80px",
        }}
      >
        {/* Logo mark */}
        <div
          style={{
            width: 72,
            height: 72,
            backgroundColor: "#FF4D3D",
            borderRadius: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 40,
          }}
        >
          <span
            style={{
              fontSize: 44,
              fontWeight: 800,
              color: "white",
              lineHeight: 1,
            }}
          >
            P
          </span>
        </div>

        {/* Headline */}
        <span
          style={{
            fontSize: 56,
            fontWeight: 800,
            color: "#F4F3EF",
            lineHeight: 1.15,
            textAlign: "center",
            letterSpacing: "-0.03em",
            marginBottom: 16,
          }}
        >
          Finally know what your people cost.
        </span>

        {/* Supporting */}
        <span
          style={{
            fontSize: 28,
            fontWeight: 600,
            color: "rgba(244,243,239,0.75)",
            textAlign: "center",
            lineHeight: 1.4,
            marginBottom: 8,
          }}
        >
          One platform. Every tool. A tenth of the price.
        </span>

        {/* Sub */}
        <span
          style={{
            fontSize: 20,
            color: "rgba(244,243,239,0.45)",
            textAlign: "center",
            lineHeight: 1.5,
            maxWidth: 700,
          }}
        >
          Payroll, benefits, benchmarking, and AI for UK small businesses.
        </span>

        {/* Footer bar */}
        <div
          style={{
            position: "absolute",
            bottom: 40,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: "#FF4D3D",
              letterSpacing: "-0.01em",
            }}
          >
            paply.io
          </span>
          <span style={{ fontSize: 14, color: "rgba(244,243,239,0.35)" }}>
            · Finally know what your people cost
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
