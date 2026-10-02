import type { Metadata } from "next";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import AProposContent from "@/components/public/AProposContent";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://chopchopweb.vercel.app";

export const metadata: Metadata = {
  title: "À propos",
  description: "Découvrez l'histoire, la mission et les valeurs de ChopChop, la plateforme SaaS de restauration en Afrique.",
  alternates: {
    canonical: `${BASE_URL}/a-propos`,
  },
  openGraph: {
    title: "À propos | ChopChop Africa",
    description: "Découvrez l'histoire, la mission et les valeurs de ChopChop Africa.",
    url: `${BASE_URL}/a-propos`,
    siteName: "ChopChop Africa",
    type: "website",
    images: [
      {
        url: `${BASE_URL}/og-image.png`,
        secureUrl: `${BASE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "À propos de ChopChop",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "À propos | ChopChop Africa",
    description: "Découvrez l'histoire, la mission et les valeurs de ChopChop Africa.",
    images: [`${BASE_URL}/og-image.png`],
  },
};

export default function AProposPage() {
  return (
    <main className="min-h-screen bg-[#FAFAF8] dark:bg-[#111111]">
      <Header />
      <AProposContent />
      <Footer />
    </main>
  );
}
