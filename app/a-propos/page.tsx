import type { Metadata } from "next";
import Header from "@/components/sections/Header";
import Footer from "@/components/sections/Footer";
import BackgroundIcons from "@/components/restaurants/BackgroundIcons";
import AboutHero from "@/components/about/AboutHero";
import MissionSection from "@/components/about/MissionSection";
import ValuesSection from "@/components/about/ValuesSection";
import PromiseBand from "@/components/about/PromiseBand";
import CtaBand from "@/components/about/CtaBand";
import { BreadcrumbSchema } from "@/components/seo/SchemaMarkup";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://chopchopweb.vercel.app";

export const metadata: Metadata = {
  title: "À propos | Notre Histoire, Mission & Valeurs — ChopChop Africa",
  description:
    "ChopChop est né d'une simple conviction : la cuisine africaine mérite une technologie à la hauteur de sa richesse. Découvrez notre histoire, notre mission et nos engagements.",
  alternates: {
    canonical: `${BASE_URL}/a-propos`,
  },
  openGraph: {
    title: "À propos | Notre Histoire, Mission & Valeurs — ChopChop",
    description:
      "ChopChop est né d'une simple conviction : la cuisine africaine mérite une technologie à la hauteur de sa richesse.",
    url: `${BASE_URL}/a-propos`,
    siteName: "ChopChop Africa",
    type: "website",
    images: [
      {
        url: `${BASE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "À propos de ChopChop",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "À propos | Notre Histoire, Mission & Valeurs — ChopChop",
    description:
      "Découvrez l'histoire, la mission et les valeurs de ChopChop pour réinventer la restauration en Afrique.",
    images: [`${BASE_URL}/og-image.png`],
  },
};

export default function AProposPage() {
  const breadcrumbs = [
    { name: "Accueil", url: "/" },
    { name: "À propos", url: "/a-propos" },
  ];

  return (
    <>
      <BreadcrumbSchema items={breadcrumbs} />
      <div
        className="relative min-h-screen overflow-x-hidden selection:bg-[#E8181B] selection:text-white transition-colors duration-300"
        style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
      >
        {/* Shared background floating culinary icons */}
        <BackgroundIcons />

        {/* Global shared Header */}
        <Header />

        {/* Page Content */}
        <main className="relative z-10">
          <AboutHero />
          <MissionSection />
          <ValuesSection />
          <PromiseBand />
          <CtaBand />
        </main>

        {/* Global shared Footer */}
        <Footer />
      </div>
    </>
  );
}
