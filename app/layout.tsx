import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Paply — Financial OS for your people",
  description:
    "One platform to see what your people cost, whether salaries are competitive, and what levers you can pull.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-background text-cream antialiased">{children}</body>
    </html>
  );
}
