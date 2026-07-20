import type { Metadata } from "next";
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
};

import { ThemeProvider } from "@/components/ThemeProvider";
import FloatingBottles from "@/components/FloatingBottles";
import ErrorBoundary from "@/components/ui/ErrorBoundary";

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
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <ErrorBoundary>
            <FloatingBottles />
            {children}
          </ErrorBoundary>
        </ThemeProvider>
      </body>
    </html>
  );
}
