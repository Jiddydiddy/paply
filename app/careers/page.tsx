import type { Metadata } from "next";
import CareersClient from "./CareersClient";

export const metadata: Metadata = {
  title: "Careers — Paply",
  description: "Join the team building the future of people management for UK small businesses. We're hiring AI engineers, product builders, and commercial talent.",
};

export default function CareersPage() {
  return <CareersClient />;
}
