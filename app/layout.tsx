import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

const SITE_URL = "https://paply.io";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#06070A",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Paply — The AI-native HR platform for UK SMBs",
    template: "%s | Paply",
  },
  description:
    "Type a request. Paply runs it across payroll, benefits, and people-cost — the only HR platform your AI agents can drive.",
  keywords: [
    "AI HR software",
    "UK payroll software",
    "AI payroll assistant",
    "HR MCP server",
    "salary benchmarking UK",
    "employee benefits platform",
    "HMRC compliant payroll",
    "people cost calculator",
    "NI savings salary sacrifice",
  ],
  authors: [{ name: "Paply", url: SITE_URL }],
  creator: "Paply",
  publisher: "Paply Ltd",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: SITE_URL,
    siteName: "Paply",
    title: "Paply — The AI-native HR platform for UK SMBs",
    description:
      "Type a request. Paply runs it across payroll, benefits, and people-cost. The only HR platform your AI agents can drive.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Paply — The AI-native HR platform for UK SMBs",
    description:
      "Type a request. Paply runs it across payroll, benefits, and people-cost. The only HR platform your AI agents can drive.",
    creator: "@paplyio",
  },
  alternates: {
    canonical: SITE_URL,
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Paply",
  },
  other: {
    "mobile-web-app-capable": "yes",
    "google-site-verification": "U9z9INeaG-jEr2n22Kv6HQD4PJCLOBki2OWzQ6S6fkc",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Paply",
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` },
      sameAs: [
        "https://linkedin.com/company/paplyio",
        "https://twitter.com/paplyio",
      ],
      contactPoint: {
        "@type": "ContactPoint",
        email: "hello@paply.io",
        contactType: "customer support",
        availableLanguage: "English",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#software`,
      name: "Paply",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      offers: [
        { "@type": "Offer", name: "Starter", price: "99", priceCurrency: "GBP" },
        { "@type": "Offer", name: "Growth", price: "199", priceCurrency: "GBP" },
        { "@type": "Offer", name: "Scale", price: "349", priceCurrency: "GBP" },
      ],
      description:
        "AI-native UK HR platform: payroll, benefits, benchmarking, and an MCP server for AI agents.",
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-background text-cream antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
