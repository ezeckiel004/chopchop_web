export interface CountryTabOption {
  id: string;
  name: string;
  code: string;
  flag: string;
  aliases: string[];
}

export const RESTAURANT_COUNTRIES: CountryTabOption[] = [
  { id: "all", name: "Tous les pays", code: "🌍", flag: "🌍", aliases: [] },
  { id: "benin", name: "Bénin", code: "BJ", flag: "🇧🇯", aliases: ["benin", "bénin", "bj", "cotonou"] },
  { id: "cote-divoire", name: "Côte d'Ivoire", code: "CI", flag: "🇨🇮", aliases: ["cote d'ivoire", "côte d'ivoire", "ivory coast", "ci", "abidjan"] },
  { id: "senegal", name: "Sénégal", code: "SN", flag: "🇸🇳", aliases: ["senegal", "sénégal", "sn", "dakar"] },
  { id: "ghana", name: "Ghana", code: "GH", flag: "🇬🇭", aliases: ["ghana", "gh", "accra"] },
  { id: "nigeria", name: "Nigeria", code: "NG", flag: "🇳🇬", aliases: ["nigeria", "ng", "lagos"] },
];

export interface RestaurantData {
  id: string;
  name: string;
  slug: string;
  description: string;
  city: string;
  country: string;
  countryCode: string;
  address: string;
  latitude: number;
  longitude: number;
  logoUrl?: string | null;
  coverUrl?: string | null;
  speciality?: string | null;
  averageRating: number;
  tags: string[];
  ticketNumber: string;
  hasDelivery: boolean;
  hasTakeaway: boolean;
  distanceKm?: number | null;
}

/**
 * Normalizes backend restaurant data into the rich RestaurantData structure.
 */
export function normalizeRestaurant(item: any, idx: number = 0): RestaurantData {
  const rawCountry = (item.country || "").toLowerCase().trim();
  const rawCity = (item.city || "").toLowerCase().trim();

  let country = item.country || "Bénin";
  let countryCode = "BJ";

  if (
    rawCountry === "bj" ||
    rawCountry.includes("benin") ||
    rawCountry.includes("bénin") ||
    rawCity.includes("cotonou")
  ) {
    country = "Bénin";
    countryCode = "BJ";
  } else if (
    rawCountry === "ci" ||
    rawCountry.includes("ivoire") ||
    rawCountry.includes("ivory") ||
    rawCity.includes("abidjan")
  ) {
    country = "Côte d'Ivoire";
    countryCode = "CI";
  } else if (
    rawCountry === "sn" ||
    rawCountry.includes("senegal") ||
    rawCountry.includes("sénégal") ||
    rawCity.includes("dakar")
  ) {
    country = "Sénégal";
    countryCode = "SN";
  } else if (
    rawCountry === "gh" ||
    rawCountry.includes("ghana") ||
    rawCity.includes("accra")
  ) {
    country = "Ghana";
    countryCode = "GH";
  } else if (
    rawCountry === "ng" ||
    rawCountry.includes("nigeria") ||
    rawCity.includes("lagos")
  ) {
    country = "Nigeria";
    countryCode = "NG";
  }

  // Tags extracted from speciality or tags array
  let tags: string[] = [];
  if (item.tags && Array.isArray(item.tags) && item.tags.length > 0) {
    tags = item.tags;
  } else if (item.speciality) {
    tags = item.speciality
      .split(/[,&/·]/)
      .map((s: string) => s.trim())
      .filter((s: string) => s.length > 0)
      .slice(0, 3);
  }
  if (tags.length === 0) {
    tags = ["Grillades", "Street-food", "Saveurs locales"];
  }

  // Rating fallback if 0 or null
  const numRating = Number(item.averageRating || item.rating || 0);
  const averageRating = numRating > 0 ? numRating : 4.8;

  const cityDisplay =
    item.city ||
    (countryCode === "BJ"
      ? "Cotonou"
      : countryCode === "CI"
      ? "Abidjan"
      : countryCode === "SN"
      ? "Dakar"
      : countryCode === "GH"
      ? "Accra"
      : "Lagos");

  return {
    id: item.id || `rest-${idx + 1}`,
    name: item.name || "Restaurant Partenaire",
    slug: item.slug || item.id || `resto-${idx + 1}`,
    description:
      item.description ||
      "Bienvenue dans notre restaurant partenaire ChopChop. Découvrez nos saveurs authentiques.",
    city: cityDisplay,
    country,
    countryCode,
    address: item.address || `Centre-ville, ${cityDisplay}`,
    latitude: typeof item.latitude === "number" ? item.latitude : 6.3563,
    longitude: typeof item.longitude === "number" ? item.longitude : 2.3972,
    logoUrl: item.logoUrl || null,
    coverUrl: item.coverUrl || null,
    speciality: item.speciality || tags.join(" · "),
    averageRating,
    tags,
    ticketNumber: `N° ${String(idx + 1).padStart(3, "0")} · ${cityDisplay.toUpperCase()}, ${country.toUpperCase()}`,
    hasDelivery: item.hasDelivery ?? true,
    hasTakeaway: item.hasTakeaway ?? true,
  };
}

export const FALLBACK_RESTAURANTS: RestaurantData[] = [
  {
    id: "358e8b5d-e67b-4238-b6c2-9c46b62543c3",
    name: "Le Maquis",
    slug: "le-maquis-zafx",
    description:
      "Bienvenue au restaurant Le Maquis, le point de rencontre incontournable des amateurs de saveurs authentiques et de grillades braisées à point.",
    city: "Cotonou",
    country: "Bénin",
    countryCode: "BJ",
    address: "Guesthouse Haie Vive, 213, Rue Les Cocotiers, Cotonou",
    latitude: 6.3563074,
    longitude: 2.3971904,
    logoUrl: "https://pub-7244d7d55f394a179110aae80c417d1b.r2.dev/uploads/1792581413286-430428196.png",
    coverUrl: "https://pub-7244d7d55f394a179110aae80c417d1b.r2.dev/uploads/1793185688401-527724497.png",
    speciality: "Grillades, Street-food & Saveurs Locales",
    averageRating: 4.8,
    tags: ["Grillades", "Street-food", "Saveurs locales"],
    ticketNumber: "N° 001 · COTONOU, BÉNIN",
    hasDelivery: true,
    hasTakeaway: true,
  },
  {
    id: "5e1b3741-1922-4734-a77c-8a957b6b5657",
    name: "L'Atelier d'Akwaba",
    slug: "atelier-akwaba",
    description:
      "L'Atelier d'Akwaba célèbre l'excellence culinaire ivoirienne dans un décor feutré et contemporain. Poissons du large braisés, kedjenous mijotés en canari et créations du chef subliment les richesses du terroir.",
    city: "Abidjan",
    country: "Côte d'Ivoire",
    countryCode: "CI",
    address: "Rue des Jardins, Cocody Deux-Plateaux, Abidjan",
    latitude: 5.3599,
    longitude: -4.0083,
    logoUrl: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=400&q=80",
    coverUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80",
    speciality: "Gastronomie Ivoirienne & Fusion Moderne",
    averageRating: 4.8,
    tags: ["Attiéké", "Poisson braisé", "Kedjenou"],
    ticketNumber: "N° 002 · ABIDJAN, CÔTE D'IVOIRE",
    hasDelivery: true,
    hasTakeaway: true,
  },
  {
    id: "2ed56f70-2519-4432-a85a-7b5b12546f4b",
    name: "Teranga Océane",
    slug: "teranga-oceane",
    description:
      "Face à l'Atlantique sur la pointe des Almadies, Teranga Océane sublime la générosité légendaire sénégalaise. Poissons nobles pêchés du matin, thiéboudienne d'auteur et grillades parfumées.",
    city: "Dakar",
    country: "Sénégal",
    countryCode: "SN",
    address: "Route des Almadies, Pointe des Almadies, Dakar",
    latitude: 14.7479,
    longitude: -17.5186,
    logoUrl: "https://images.unsplash.com/photo-1537047902294-62a40c20a6ae?w=400&q=80",
    coverUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&q=80",
    speciality: "Saveurs Marines & Cuisine de Teranga",
    averageRating: 4.8,
    tags: ["Thiéboudienne", "Poissons nobles", "Teranga"],
    ticketNumber: "N° 003 · DAKAR, SÉNÉGAL",
    hasDelivery: true,
    hasTakeaway: true,
  },
  {
    id: "42288b50-233f-494a-992e-90196f0317fe",
    name: "Gold Coast Grill & Lounge",
    slug: "gold-coast-grill",
    description:
      "Located in the vibrant heart of Osu, Gold Coast Grill brings you an electric fusion of authentic Ghanaian flavors and upbeat modern vibes. From smokey party Jollof to flame-grilled tilapia.",
    city: "Accra",
    country: "Ghana",
    countryCode: "GH",
    address: "Oxford Street, Osu, Accra",
    latitude: 5.556,
    longitude: -0.182,
    logoUrl: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&q=80",
    coverUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80",
    speciality: "Contemporary Ghanaian Cuisine & Smokey Suya",
    averageRating: 4.8,
    tags: ["Party Jollof", "Grilled Tilapia", "Spiced Kelewele"],
    ticketNumber: "N° 004 · ACCRA, GHANA",
    hasDelivery: true,
    hasTakeaway: true,
  },
  {
    id: "19486487-1168-4791-b651-e55c4f2759ed",
    name: "Lagos Flame Social House",
    slug: "lagos-flame",
    description:
      "Victoria Island's premier culinary escape, blending bold Nigerian spices with sophisticated contemporary presentation. Fire-roasted Asun, rich seafood soups, signature small chops and artisanal cocktails.",
    city: "Lagos",
    country: "Nigeria",
    countryCode: "NG",
    address: "Adetokunbo Ademola Street, Victoria Island, Lagos",
    latitude: 6.4281,
    longitude: 3.4219,
    logoUrl: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400&q=80",
    coverUrl: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=1200&q=80",
    speciality: "Afropolitan Comfort Food & Craft Grills",
    averageRating: 4.8,
    tags: ["Fire Asun", "Seafood Soups", "Small Chops"],
    ticketNumber: "N° 005 · LAGOS, NIGERIA",
    hasDelivery: true,
    hasTakeaway: true,
  },
];
