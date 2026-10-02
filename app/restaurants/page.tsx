import type { Metadata } from "next";
import Header from "@/components/public/Header";
import Footer from "@/components/public/Footer";
import RestaurantsPageContent from "@/components/public/RestaurantsPageContent";
import { BreadcrumbSchema } from "@/components/seo/SchemaMarkup";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://chopchopweb.vercel.app";

export const metadata: Metadata = {
  title: "Tous les Restaurants & Menus en Ligne",
  description: "Explorez notre sélection de restaurants partenaires. Commandez en ligne vos plats préférés avec livraison rapide ou à emporter sur ChopChop Africa.",
  alternates: {
    canonical: `${BASE_URL}/restaurants`,
  },
  openGraph: {
    title: "Tous les Restaurants & Menus en Ligne | ChopChop",
    description: "Explorez notre sélection de restaurants partenaires. Commandez en ligne vos plats préférés sur ChopChop Africa.",
    url: `${BASE_URL}/restaurants`,
    siteName: "ChopChop Africa",
    type: "website",
  },
};

export default function RestaurantsPage() {
  const breadcrumbs = [
    { name: "Accueil", url: "/" },
    { name: "Restaurants", url: "/restaurants" },
  ];

  return (
    <>
      <BreadcrumbSchema items={breadcrumbs} />
      <main className="min-h-screen bg-white dark:bg-[#111111] pt-24">
        <Header />
        <RestaurantsPageContent />
        <Footer />
      </main>
    </>
  );
}
