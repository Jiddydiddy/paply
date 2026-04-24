import type { Metadata, Viewport } from "next";
import WaitlistClient from "./WaitlistClient";

export const metadata: Metadata = {
  title: "Join the Waiting List — Paply",
  description:
    "One platform. Every tool. A tenth of the price. Payroll, benefits, benchmarking, and AI for UK founders. Join the waiting list for founding pricing.",
  openGraph: {
    title: "Join the Waiting List — Paply",
    description:
      "Built for UK founders tired of paying five companies for software that doesn't talk.",
  },
};

export const viewport: Viewport = {
  themeColor: "#F1EDE4",
};

export default function WaitlistPage() {
  return <WaitlistClient />;
}
