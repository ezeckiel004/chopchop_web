import type { Metadata, Viewport } from "next";
import "./globals.css";
import { OrganizationSchema } from "@/components/seo/SchemaMarkup";
import { ThemeProvider } from "@/components/ThemeProvider";
import FloatingBottles from "@/components/FloatingBottles";
import ErrorBoundary from "@/components/ui/ErrorBoundary";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import IntlProvider from "@/components/IntlProvider";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://chopchopweb.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "ChopChop — Commandez vos plats préférés",
    template: "%s | ChopChop",
  },
  description: "ChopChop est la plateforme SaaS multi-restaurants pour l'Afrique. Commandez en ligne, sur place ou à emporter depuis vos restaurants préférés.",
  keywords: ["restaurant", "commande en ligne", "livraison de nourriture", "Afrique", "fast food", "ChopChop", "QR code menu"],
  alternates: {
    canonical: "./",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "ChopChop — Commandez vos plats préférés",
    description: "Découvrez les meilleurs restaurants et commandez en ligne avec ChopChop.",
    url: BASE_URL,
    siteName: "ChopChop Africa",
    locale: "fr_FR",
    type: "website",
    images: [
      {
        url: "/icon.jpg",
        width: 800,
        height: 600,
        alt: "ChopChop Africa Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ChopChop — Commandez vos plats préférés",
    description: "Découvrez les meilleurs restaurants et commandez en ligne avec ChopChop.",
    images: ["/icon.jpg"],
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "ChopChop",
  },
};

export const viewport: Viewport = {
  themeColor: "#E8181B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,400;0,600;0,700;0,800;0,900;1,700&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <OrganizationSchema />
        <IntlProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <ErrorBoundary>
              <ServiceWorkerRegister />
              <FloatingBottles />
              {children}
            </ErrorBoundary>
          </ThemeProvider>
        </IntlProvider>
      </body>
    </html>
  );
}
