import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import BackgroundIcons from "@/components/restaurants/BackgroundIcons";
import PartnerShell from "@/components/partner/PartnerShell";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BreadcrumbSchema } from "@/components/seo/SchemaMarkup";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://chopchopweb.vercel.app";

export const metadata: Metadata = {
  title: "Devenir Partenaire | Rejoignez ChopChop — Restaurant & Livreur",
  description:
    "Développez votre activité avec ChopChop : commandes en ligne, menu QR, paiements Mobile Money et flotte de livreurs partenaires indépendants.",
  alternates: {
    canonical: `${BASE_URL}/devenir-partenaire`,
  },
  openGraph: {
    title: "Devenir Partenaire | Rejoignez ChopChop — Restaurant & Livreur",
    description:
      "Rejoignez la révolution ChopChop. Inscription restaurant en moins de 15 min ou rejoignez la flotte de livreurs indépendants.",
    url: `${BASE_URL}/devenir-partenaire`,
    siteName: "ChopChop Africa",
    type: "website",
    images: [
      {
        url: `${BASE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Devenir Partenaire ChopChop",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Devenir Partenaire | Rejoignez ChopChop",
    description:
      "Inscription restaurant en moins de 15 minutes ou devenez livreur partenaire indépendant.",
    images: [`${BASE_URL}/og-image.png`],
  },
};

export default function DevenirPartenairePage() {
  const breadcrumbs = [
    { name: "Accueil", url: "/" },
    { name: "Devenir partenaire", url: "/devenir-partenaire" },
  ];

  return (
    <>
      <BreadcrumbSchema items={breadcrumbs} />
      <div
        className="relative min-h-screen overflow-x-hidden selection:bg-[#E8181B] selection:text-white transition-colors duration-300"
        style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
      >
        {/* Floating background culinary icons */}
        <BackgroundIcons />

        {/* Minimalist Top Utility Bar: Logo Home Link & ThemeToggle (No Navigation Header) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2 flex items-center justify-between relative z-20">
          <Link href="/" className="inline-block group" aria-label="Accueil ChopChop">
            <div className="relative w-36 h-10 transition-transform duration-200 group-hover:scale-105">
              <Image
                src="/chopchop_logo.png"
                alt="ChopChop Africa"
                fill
                className="object-contain object-left"
                priority
              />
            </div>
          </Link>
          <ThemeToggle />
        </div>

        {/* Main Content */}
        <main className="relative z-10">
          <Suspense
            fallback={
              <div
                className="min-h-screen flex items-center justify-center pt-28"
                style={{ backgroundColor: "var(--bg)" }}
              >
                <div className="w-8 h-8 rounded-full border-2 border-[#E8181B] border-t-transparent animate-spin" />
              </div>
            }
          >
            <PartnerShell />
          </Suspense>
        </main>
      </div>
    </>
  );
}
