import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_URL = "https://paply.io";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#080B0F",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Paply — Finally know what your people cost",
    template: "%s | Paply",
  },
  description:
    "One platform. Every tool. A tenth of the price. Payroll, benefits, benchmarking, and AI for UK small businesses — finally know what your people cost.",
  keywords: [
    "UK payroll software",
    "SME HR software",
    "salary benchmarking UK",
    "employee benefits platform",
    "HMRC compliant payroll",
    "people cost calculator",
    "HR software small business",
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
    title: "Paply — Finally know what your people cost",
    description:
      "One platform. Every tool. A tenth of the price. Paply shows UK founders what their people actually cost — payroll, benefits, benchmarking, and AI in one flat-fee platform.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Paply — Finally know what your people cost",
    description:
      "One platform. Every tool. A tenth of the price. Paply shows UK founders what their people actually cost — payroll, benefits, benchmarking, and AI in one flat-fee platform.",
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
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo.png`,
      },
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
        {
          "@type": "Offer",
          name: "Starter",
          price: "99",
          priceCurrency: "GBP",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            billingIncrement: 1,
            unitCode: "MON",
          },
        },
        {
          "@type": "Offer",
          name: "Growth",
          price: "199",
          priceCurrency: "GBP",
        },
        {
          "@type": "Offer",
          name: "Scale",
          price: "349",
          priceCurrency: "GBP",
        },
      ],
      description:
        "UK payroll, salary benchmarking, employee benefits, and AI HR assistance in one flat-fee platform for small businesses.",
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Is Paply HMRC compliant?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Paply handles RTI submissions, auto enrolment, and digital payslips automatically — fully compliant with HMRC requirements.",
          },
        },
        {
          "@type": "Question",
          name: "How much does Paply cost?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Paply starts at £99/month for up to 15 employees on the Starter plan. All plans are a flat fee — no per-employee charges that punish growth.",
          },
        },
        {
          "@type": "Question",
          name: "What is salary benchmarking?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Paply compares your salaries against 1,830+ UK companies by industry, region, and company size, so you know whether your pay is competitive before your best employee leaves.",
          },
        },
        {
          "@type": "Question",
          name: "Can Paply help with NI savings?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Paply calculates your salary sacrifice and NI savings opportunities automatically, typically saving a 20-person business £680/month in employer National Insurance.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-background text-cream antialiased">{children}</body>
    </html>
  );
}
