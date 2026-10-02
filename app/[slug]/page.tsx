import type { Metadata } from "next";
import RestaurantPublicContent from "@/components/restaurant/RestaurantPublicContent";
import { RestaurantSchema } from "@/components/seo/SchemaMarkup";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://chopchop-api-t158.onrender.com";
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://chopchopweb.vercel.app";

async function fetchRestaurantData(slug: string) {
  try {
    const res = await fetch(`${API_URL}/restaurants/${slug}`, { next: { revalidate: 300 } });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.error("Error fetching restaurant for metadata:", e);
  }
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const restaurant = await fetchRestaurantData(slug);

  if (!restaurant) {
    return {
      title: "Restaurant Introuvable",
      description: "Ce restaurant n'existe pas ou n'est plus disponible sur ChopChop.",
    };
  }

  const title = `${restaurant.name} — Menu & Commande en ligne`;
  const description = restaurant.description
    ? restaurant.description.substring(0, 155)
    : `Consultez le menu et les spécialités de ${restaurant.name} à ${restaurant.city || "Abidjan"}. Commandez en ligne avec livraison ou à emporter sur ChopChop.`;
  const image = restaurant.coverUrl || restaurant.logoUrl || `${BASE_URL}/og-image.png`;
  const pageUrl = `${BASE_URL}/${slug}`;

  return {
    title,
    description,
    keywords: [restaurant.name, restaurant.speciality, restaurant.city, "restaurant", "menu", "commande en ligne", "livraison"].filter(Boolean),
    icons: {
      icon: [
        { url: restaurant.logoUrl || `${BASE_URL}/icon.png`, type: "image/png" },
        { url: `${BASE_URL}/favicon.ico` },
      ],
      apple: restaurant.logoUrl || `${BASE_URL}/icon.png`,
    },
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: "ChopChop Africa",
      locale: "fr_FR",
      type: "website",
      images: [
        {
          url: image,
          secureUrl: image,
          width: 1200,
          height: 630,
          type: image.endsWith(".png") ? "image/png" : "image/jpeg",
          alt: restaurant.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function RestaurantSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const restaurant = await fetchRestaurantData(slug);

  return (
    <>
      <RestaurantSchema restaurant={restaurant} />
      <RestaurantPublicContent slug={slug} />
    </>
  );
}
