import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChopChop — Commandez vos plats préférés",
  description: "ChopChop est la plateforme SaaS multi-restaurants pour l'Afrique. Commandez en ligne, sur place ou à emporter depuis vos restaurants préférés.",
  keywords: "restaurant, commande en ligne, livraison, Afrique, fast food, ChopChop",
  openGraph: {
    title: "ChopChop — Commandez vos plats préférés",
    description: "Découvrez les meilleurs restaurants et commandez en ligne avec ChopChop.",
    type: "website",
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

import { ThemeProvider } from "@/components/ThemeProvider";
import FloatingBottles from "@/components/FloatingBottles";
import ErrorBoundary from "@/components/ui/ErrorBoundary";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import IntlProvider from "@/components/IntlProvider";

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
