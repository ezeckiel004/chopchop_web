export interface FontOption {
  id: string;
  name: string;
  category: "Sans-Serif" | "Serif" | "Display / Titrage" | "Condensed" | "Manuscrit";
  tagline: string;
  family: string;
  googleFontUrl: string;
  recommendedFor: string;
}

export const AVAILABLE_FONTS: FontOption[] = [
  // --- Sans-Serif ---
  {
    id: "Inter",
    name: "Inter",
    category: "Sans-Serif",
    tagline: "Moderne, neutre & universel",
    family: "'Inter', system-ui, sans-serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap",
    recommendedFor: "Fast-food moderne, sandwicheries, cantines urbaines",
  },
  {
    id: "Outfit",
    name: "Outfit",
    category: "Sans-Serif",
    tagline: "Rond, chaleureux & contemporain",
    family: "'Outfit', system-ui, sans-serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap",
    recommendedFor: "Cafés de spécialité, brunchs, salad bars, healthy",
  },
  {
    id: "Plus Jakarta Sans",
    name: "Plus Jakarta Sans",
    category: "Sans-Serif",
    tagline: "Géométrique, dynamique & branché",
    family: "'Plus Jakarta Sans', system-ui, sans-serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap",
    recommendedFor: "Pizzerias modernes, bars à burgers gourmets",
  },
  {
    id: "DM Sans",
    name: "DM Sans",
    category: "Sans-Serif",
    tagline: "Épuré, géométrique & précis",
    family: "'DM Sans', system-ui, sans-serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap",
    recommendedFor: "Bistronomie contemporaine, sushi bars, coffee shops",
  },
  {
    id: "Montserrat",
    name: "Montserrat",
    category: "Sans-Serif",
    tagline: "Solide, urbain & très lisible",
    family: "'Montserrat', system-ui, sans-serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap",
    recommendedFor: "Grillades, restaurants familiaux, traiteurs",
  },

  // --- Serif ---
  {
    id: "Playfair Display",
    name: "Playfair Display",
    category: "Serif",
    tagline: "Prestige, gastronomie & élégance classique",
    family: "'Playfair Display', Georgia, serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,900;1,400&display=swap",
    recommendedFor: "Fine dining, tables gastronomiques, caves & lounges",
  },
  {
    id: "Cormorant Garamond",
    name: "Cormorant Garamond",
    category: "Serif",
    tagline: "Haute gastronomie, aristocratique & poétique",
    family: "'Cormorant Garamond', Georgia, serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&display=swap",
    recommendedFor: "Tables étoilées, palaces, domaines viticoles",
  },
  {
    id: "Lora",
    name: "Lora",
    category: "Serif",
    tagline: "Raffiné, littéraire & chaleureux",
    family: "'Lora', Georgia, serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap",
    recommendedFor: "Bistrots littéraires, salons de thé, pâtisseries fines",
  },
  {
    id: "Cinzel",
    name: "Cinzel",
    category: "Serif",
    tagline: "Impérial, luxueux & haut de gamme",
    family: "'Cinzel', Georgia, serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700;800;900&display=swap",
    recommendedFor: "Restaurants d'hôtels 5 étoiles, rooftops d'exception",
  },

  // --- Display / Titrage ---
  {
    id: "Gloock",
    name: "Gloock",
    category: "Display / Titrage",
    tagline: "Bistrot noble & carte de brasserie parisienne",
    family: "'Gloock', Georgia, serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Gloock&display=swap",
    recommendedFor: "Brasseries traditionnelles, bars à vins, rôtisseries",
  },
  {
    id: "Fraunces",
    name: "Fraunces",
    category: "Display / Titrage",
    tagline: "Gourmand, rétro & artisanal",
    family: "'Fraunces', Georgia, serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700;9..144,800&display=swap",
    recommendedFor: "Glaciers, boulangeries artisanales, bistronomie de terroir",
  },
  {
    id: "Bricolage Grotesque",
    name: "Bricolage Grotesque",
    category: "Display / Titrage",
    tagline: "Expressif, contemporain & immersif",
    family: "'Bricolage Grotesque', system-ui, sans-serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700;12..96,800&display=swap",
    recommendedFor: "Bistrots contemporains, cuisine fusion, tables d'auteur",
  },
  {
    id: "Unbounded",
    name: "Unbounded",
    category: "Display / Titrage",
    tagline: "Pop, audacieux & néo-brutaliste",
    family: "'Unbounded', system-ui, sans-serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Unbounded:wght@400;600;700;800;900&display=swap",
    recommendedFor: "Street-food pop, dark kitchens branchées, snacks premium",
  },
  {
    id: "Syne",
    name: "Syne",
    category: "Display / Titrage",
    tagline: "Avant-garde, street & ultra-percutant",
    family: "'Syne', system-ui, sans-serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Syne:wght@500;600;700;800&display=swap",
    recommendedFor: "Burgers créatifs, cuisine urbaine épicée, tacos & grill",
  },
  {
    id: "Space Grotesk",
    name: "Space Grotesk",
    category: "Display / Titrage",
    tagline: "Tech, tranchant & distinctif",
    family: "'Space Grotesk', system-ui, sans-serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap",
    recommendedFor: "Concept stores, bars à cocktails moléculaires, coffee shops",
  },
  {
    id: "Righteous",
    name: "Righteous",
    category: "Display / Titrage",
    tagline: "Rétro, branché & festif",
    family: "'Righteous', cursive, sans-serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Righteous&display=swap",
    recommendedFor: "Diners rétro, food trucks, bars à jus et milkshakes",
  },

  // --- Condensed ---
  {
    id: "Barlow Condensed",
    name: "Barlow Condensed",
    category: "Condensed",
    tagline: "Impact immédiat, compact & énergique",
    family: "'Barlow Condensed', sans-serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,500;0,600;0,700;0,800;0,900;1,700&display=swap",
    recommendedFor: "Fast-good, shawarmas, poutines, street food à emporter",
  },
  {
    id: "Bebas Neue",
    name: "Bebas Neue",
    category: "Condensed",
    tagline: "Affiche percutante, tout en capitales & puissant",
    family: "'Bebas Neue', sans-serif",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap",
    recommendedFor: "Steakhouses, smokehouses, grillades au feu de bois",
  },

  // --- Manuscrit ---
  {
    id: "Caveat",
    name: "Caveat",
    category: "Manuscrit",
    tagline: "Fait-maison, authentique & manuscrit",
    family: "'Caveat', cursive",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&display=swap",
    recommendedFor: "Cantines familiales, plats du jour du marché, crêperies",
  },
  {
    id: "Satisfy",
    name: "Satisfy",
    category: "Manuscrit",
    tagline: "Signature soignée, chaleureux & artisanal",
    family: "'Satisfy', cursive",
    googleFontUrl: "https://fonts.googleapis.com/css2?family=Satisfy&display=swap",
    recommendedFor: "Bistrots de quartier, desserts maison, pâtisseries",
  },
];

export function getFontById(id?: string): FontOption {
  if (!id) return AVAILABLE_FONTS[0];
  const found = AVAILABLE_FONTS.find(
    (f) => f.id.toLowerCase() === id.toLowerCase() || f.name.toLowerCase() === id.toLowerCase()
  );
  return (
    found || {
      id,
      name: id,
      category: "Sans-Serif",
      tagline: "Police personnalisée",
      family: `'${id}', sans-serif`,
      googleFontUrl: `https://fonts.googleapis.com/css2?family=${encodeURIComponent(id)}:wght@400;500;600;700;800;900&display=swap`,
      recommendedFor: "Tous types d'établissements",
    }
  );
}

export function getGoogleFontUrl(id?: string): string {
  const font = getFontById(id);
  return font.googleFontUrl;
}
