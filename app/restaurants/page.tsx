import type { Metadata } from "next";
import Header from "@/components/sections/Header";
import Footer from "@/components/sections/Footer";
import BackgroundIcons from "@/components/restaurants/BackgroundIcons";
import RestaurantsExplorer from "@/components/restaurants/RestaurantsExplorer";
import { BreadcrumbSchema } from "@/components/seo/SchemaMarkup";
import { FALLBACK_RESTAURANTS, type RestaurantData } from "@/content/restaurants";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://chopchopweb.vercel.app";

export const metadata: Metadata = {
  title: "Nos Restaurants Partenaires | ChopChop Africa",
  description:
    "Trouvez les meilleurs restaurants près de vous et commandez en ligne, en livraison ou à emporter. Réseau multi-pays ChopChop.",
  alternates: {
    canonical: `${BASE_URL}/restaurants`,
  },
  openGraph: {
    title: "Nos Restaurants Partenaires | ChopChop Africa",
    description:
      "Trouvez les meilleurs restaurants près de vous et commandez en ligne, en livraison ou à emporter.",
    url: `${BASE_URL}/restaurants`,
    siteName: "ChopChop Africa",
    type: "website",
    images: [
      {
        url: `${BASE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Restaurants ChopChop",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nos Restaurants Partenaires | ChopChop Africa",
    description:
      "Trouvez les meilleurs restaurants près de vous et commandez en ligne.",
    images: [`${BASE_URL}/og-image.png`],
  },
};

/**
 * Server Component data fetcher with fallback
 */
async function getRestaurants(): Promise<RestaurantData[]> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://api.chopchop.africa";
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(`${apiUrl}/restaurants`, {
      next: { revalidate: 60 },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      return FALLBACK_RESTAURANTS;
    }
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      return FALLBACK_RESTAURANTS;
    }

    return data.map((item: any, idx: number) => {
      const isBenin =
        item.country?.toLowerCase().includes("bénin") ||
        item.country?.toLowerCase().includes("benin");

      return {
        id: item.id || `rest-${idx + 1}`,
        name: item.name || "Restaurant Partenaire",
        slug: item.slug || item.id || `resto-${idx + 1}`,
        description:
          item.description ||
          "Bienvenue dans notre restaurant partenaire ChopChop. Découvrez nos saveurs authentiques.",
        city: item.city || "Cotonou",
        country: item.country || "Bénin",
        countryCode: item.countryCode || (isBenin ? "BJ" : "BJ"),
        address: item.address || "Centre-ville, Cotonou",
        latitude: item.latitude ?? 6.3552,
        longitude: item.longitude ?? 2.4154,
        logoUrl: item.logoUrl || item.logo || null,
        coverUrl: item.coverUrl || item.cover || null,
        speciality: item.speciality || "Grillades",
        averageRating: Number(item.averageRating || item.rating || 4.8),
        tags: item.tags || [item.speciality || "Grillades", "Street-food", "Saveurs locales"],
        ticketNumber: `N° ${String(idx + 1).padStart(3, "0")} · ${item.city?.toUpperCase() || "COTONOU"}, ${item.country?.toUpperCase() || "BÉNIN"}`,
        hasDelivery: item.hasDelivery ?? true,
        hasTakeaway: item.hasTakeaway ?? true,
      };
    });
  } catch {
    return FALLBACK_RESTAURANTS;
  }
}

export default async function RestaurantsPage() {
  const restaurants = await getRestaurants();

  const breadcrumbs = [
    { name: "Accueil", url: "/" },
    { name: "Restaurants", url: "/restaurants" },
  ];

  return (
    <>
      <BreadcrumbSchema items={breadcrumbs} />
      <div
        className="relative min-h-screen overflow-x-hidden selection:bg-[#E8181B] selection:text-white transition-colors duration-200"
        style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
      >
        {/* Floating food icons in background */}
        <BackgroundIcons />

        {/* Global ChopChop Header */}
        <Header />

        {/* Interactive Restaurants Explorer */}
        <main className="relative z-10 pt-20 md:pt-24 pb-16">
          <RestaurantsExplorer initialRestaurants={restaurants} />
        </main>

        {/* Global ChopChop Footer */}
        <Footer />
      </div>
    </>
  );
}
