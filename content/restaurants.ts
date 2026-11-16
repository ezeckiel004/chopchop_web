export interface CountryTabOption {
  id: string;
  name: string;
  code: string;
  flag: string;
  aliases: string[];
}

export const RESTAURANT_COUNTRIES: CountryTabOption[] = [
  { id: "all", name: "Tous les pays", code: "🌍", flag: "🌍", aliases: [] },
  { id: "benin", name: "Bénin", code: "BJ", flag: "🇧🇯", aliases: ["benin", "bénin", "bj"] },
  { id: "cote-divoire", name: "Côte d'Ivoire", code: "CI", flag: "🇨🇮", aliases: ["cote d'ivoire", "côte d'ivoire", "ivory coast", "ci"] },
  { id: "senegal", name: "Sénégal", code: "SN", flag: "🇸🇳", aliases: ["senegal", "sénégal", "sn"] },
  { id: "ghana", name: "Ghana", code: "GH", flag: "🇬🇭", aliases: ["ghana", "gh"] },
  { id: "nigeria", name: "Nigeria", code: "NG", flag: "🇳🇬", aliases: ["nigeria", "ng"] },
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
  logoUrl?: string;
  coverUrl?: string;
  speciality?: string;
  averageRating: number;
  tags: string[];
  ticketNumber: string;
  hasDelivery: boolean;
  hasTakeaway: boolean;
  distanceKm?: number | null;
}

export const FALLBACK_RESTAURANTS: RestaurantData[] = [
  {
    id: "rest-001",
    name: "Le Maquis",
    slug: "le-maquis",
    description:
      "Bienvenue au restaurant Le Maquis, le point de rencontre incontournable des amateurs de saveurs authentiques et de grillades braisées à point.",
    city: "Cotonou",
    country: "Bénin",
    countryCode: "BJ",
    address: "Guesthouse Haie Vive, 213, Rue Les Cocotiers, Cotonou",
    latitude: 6.3552,
    longitude: 2.4154,
    averageRating: 4.8,
    tags: ["Grillades", "Street-food", "Saveurs locales"],
    ticketNumber: "N° 001 · COTONOU, BÉNIN",
    hasDelivery: true,
    hasTakeaway: true,
  },
  {
    id: "rest-002",
    name: "Chez Tantie Alice",
    slug: "chez-tantie-alice",
    description:
      "L'adresse culte pour déguster le meilleur attiéké poisson braisé d'Abidjan, assaisonné avec notre sauce pimentée secrète.",
    city: "Abidjan",
    country: "Côte d'Ivoire",
    countryCode: "CI",
    address: "Rue des Jardins, Deux Plateaux, Abidjan",
    latitude: 5.3599,
    longitude: -4.0083,
    averageRating: 4.9,
    tags: ["Attiéké", "Poisson braisé", "Tradition"],
    ticketNumber: "N° 002 · ABIDJAN, CÔTE D'IVOIRE",
    hasDelivery: true,
    hasTakeaway: true,
  },
  {
    id: "rest-003",
    name: "Le Dibi d'Or",
    slug: "le-dibi-dor",
    description:
      "Viandes d'agneau grillées au feu de bois selon la pure tradition sénégalaise, accompagnées d'oignons caramélisés et moutarde épicée.",
    city: "Dakar",
    country: "Sénégal",
    countryCode: "SN",
    address: "Corniche Ouest, Fann Résidence, Dakar",
    latitude: 14.6937,
    longitude: -17.4441,
    averageRating: 4.7,
    tags: ["Dibi d'agneau", "Thiéboudienne", "Grillades"],
    ticketNumber: "N° 003 · DAKAR, SÉNÉGAL",
    hasDelivery: true,
    hasTakeaway: true,
  },
  {
    id: "rest-004",
    name: "Buka Hut Lagos",
    slug: "buka-hut-lagos",
    description:
      "Authentic spicy Nigerian Jollof rice, tender peppered beef Suya, and rich Egusi soup served fresh every single day.",
    city: "Lagos",
    country: "Nigeria",
    countryCode: "NG",
    address: "Admiralty Way, Lekki Phase 1, Lagos",
    latitude: 6.4474,
    longitude: 3.4723,
    averageRating: 4.8,
    tags: ["Spicy Suya", "Jollof Rice", "African Soups"],
    ticketNumber: "N° 004 · LAGOS, NIGERIA",
    hasDelivery: true,
    hasTakeaway: true,
  },
  {
    id: "rest-005",
    name: "Chop Bar Osu",
    slug: "chop-bar-osu",
    description:
      "The true heart of Ghanaian street-food culture. Steaming hot Waakye, spicy fried Kelewele and fresh grilled Tilapia.",
    city: "Accra",
    country: "Ghana",
    countryCode: "GH",
    address: "Oxford Street, Osu, Accra",
    latitude: 5.556,
    longitude: -0.1869,
    averageRating: 4.7,
    tags: ["Waakye", "Kelewele", "Street-food"],
    ticketNumber: "N° 005 · ACCRA, GHANA",
    hasDelivery: true,
    hasTakeaway: true,
  },
];
