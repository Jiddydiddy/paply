import type { Metadata } from "next";
import RelesysPrepClient from "./RelesysPrepClient";

export const metadata: Metadata = {
  title: "Founding AE — Relesys UK · Jack Dewhurst",
  description:
    "Case prep for Relesys Founding AE (UK). Sales process, target account, and UK GTM analysis.",
  robots: { index: false, follow: false },
};

export default function RelesysPrepPage() {
  return <RelesysPrepClient />;
}
