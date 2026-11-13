import type { Metadata } from "next";
import Header from "@/components/sections/Header";
import Hero from "@/components/sections/Hero";
import MarqueeBand from "@/components/sections/MarqueeBand";
import HowItWorks from "@/components/sections/HowItWorks";
import About from "@/components/sections/About";
import QrTable from "@/components/sections/QrTable";
import AfricaBento from "@/components/sections/AfricaBento";
import Dashboard from "@/components/sections/Dashboard";
import Pricing from "@/components/sections/Pricing";
import Testimonials from "@/components/sections/Testimonials";
import Gallery from "@/components/sections/Gallery";
import CtaBand from "@/components/sections/CtaBand";
import Footer from "@/components/sections/Footer";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://chopchopweb.vercel.app";

export const metadata: Metadata = {
  title: "ChopChop — La Plateforme Multi-Restaurants pour l'Afrique",
  description:
    "Des ingrédients frais. Des saveurs authentiques. Livré en moins de 25 minutes ou commandé à table par QR Code. ChopChop réinvente la restauration en Afrique.",
  keywords: [
    "restaurant afrique",
    "commande en ligne dakar",
    "livraison abidjan",
    "qr code menu restaurant",
    "mobile money restaurant",
    "fast-food afrique",
    "saas restaurant afrique",
    "ChopChop",
  ],
  alternates: {
    canonical: BASE_URL,
  },
  openGraph: {
    title: "ChopChop Africa — Commandez vos plats préférés",
    description: "Des ingrédients frais. Des saveurs authentiques. Livré en moins de 25 minutes.",
    url: BASE_URL,
    siteName: "ChopChop Africa",
    locale: "fr_FR",
    type: "website",
    images: [
      {
        url: `${BASE_URL}/og-image.png`,
        secureUrl: `${BASE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "ChopChop Africa",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ChopChop Africa — Commandez vos plats préférés",
    description: "Plateforme multi-restaurants pour l'Afrique. Commandes QR Code & livraison rapide.",
    images: [`${BASE_URL}/og-image.png`],
  },
};

export default function HomePage() {
  return (
    <main
      className="relative min-h-screen overflow-x-hidden w-full selection:bg-[#E8181B] selection:text-white"
      style={{
        backgroundColor: "var(--bg)",
        color: "var(--text)",
      }}
    >
      <noscript>
        <style>
          {`
            .opacity-0 { opacity: 1 !important; }
            .transform { transform: none !important; }
            .clipPath { clip-path: none !important; }
          `}
        </style>
      </noscript>

      {/* 1. HEADER (sticky) */}
      <Header />

      {/* 2. HÉROS */}
      <Hero />

      {/* 3. BANDEAU ROUGE MARQUEE */}
      <MarqueeBand />

      {/* 4. COMMENT ÇA MARCHE */}
      <HowItWorks />

      {/* 5. À PROPOS (BLOC ROUGE) */}
      <About />

      {/* 6. QR SUR TABLE */}
      <QrTable />

      {/* 7. PENSÉ POUR L'AFRIQUE (BENTO) */}
      <AfricaBento />

      {/* 8. TABLEAU DE BORD RESTAURATEURS */}
      <Dashboard />

      {/* 9. TARIFS TRANSPARENTS */}
      <Pricing />

      {/* 10. TÉMOIGNAGES */}
      <Testimonials />

      {/* 11. GALERIE PHOTOS */}
      <Gallery />

      {/* 12. BANDEAU APPEL À L'ACTION */}
      <CtaBand />

      {/* 13. PIED DE PAGE */}
      <Footer />
    </main>
  );
}
