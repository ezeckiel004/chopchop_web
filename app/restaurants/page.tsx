import type { Metadata } from "next";
import Header from "@/components/sections/Header";
import Footer from "@/components/sections/Footer";
import BackgroundIcons from "@/components/restaurants/BackgroundIcons";
import RestaurantsExplorer from "@/components/restaurants/RestaurantsExplorer";
import { BreadcrumbSchema } from "@/components/seo/SchemaMarkup";
import {
  FALLBACK_RESTAURANTS,
  normalizeRestaurant,
  type RestaurantData,
} from "@/content/restaurants";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://chopchopweb.vercel.app";
const BACKEND_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://chopchop-api-t158.onrender.com";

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
 * Server Component: fetch all restaurants directly from live backend
 */
async function getRestaurants(): Promise<RestaurantData[]> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);

    const res = await fetch(`${BACKEND_API_URL}/restaurants`, {
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      console.warn("Backend restaurants response not ok:", res.status);
      return FALLBACK_RESTAURANTS;
    }

    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) {
      return FALLBACK_RESTAURANTS;
    }

    return data.map((item: any, idx: number) => normalizeRestaurant(item, idx));
  } catch (err) {
    console.warn("Could not reach backend on SSR, using reliable fallback:", err);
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

        {/* Global ChopChop Header with active red Restaurants link */}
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
