import type { Metadata } from "next";
import Header from "@/components/public/Header";
import HeroSection from "@/components/public/HeroSection";
import StatsSection from "@/components/public/StatsSection";
import QrFeatureSection from "@/components/public/QrFeatureSection";
import HowItWorksSection from "@/components/public/HowItWorksSection";
import TestimonialsSection from "@/components/public/TestimonialsSection";
import MomentsGallery from "@/components/public/MomentsGallery";
import Footer from "@/components/public/Footer";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://chopchopweb.vercel.app";

export const metadata: Metadata = {
  title: "ChopChop — Commandez vos plats préférés",
  description: "ChopChop est la plateforme SaaS multi-restaurants pour l'Afrique. Commandez en ligne, sur place ou à emporter depuis vos restaurants préférés.",
  keywords: ["restaurant", "commande en ligne", "livraison de nourriture", "Afrique", "fast food", "ChopChop", "QR code menu"],
  alternates: {
    canonical: BASE_URL,
  },
  openGraph: {
    title: "ChopChop — Commandez vos plats préférés",
    description: "Découvrez les meilleurs restaurants et commandez en ligne vos plats préférés avec ChopChop.",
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
    title: "ChopChop — Commandez vos plats préférés",
    description: "Découvrez les meilleurs restaurants et commandez en ligne avec ChopChop.",
    images: [`${BASE_URL}/og-image.png`],
  },
};

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#FAFAF8] dark:bg-[#111111] overflow-x-hidden w-full">
      <Header />
      <HeroSection />
      <StatsSection />
      <QrFeatureSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <MomentsGallery />
      <Footer />
    </main>
  );
}
