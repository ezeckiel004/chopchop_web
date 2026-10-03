export interface Country {
  code: string;
  name: string;
  dialCode: string;
  flag: string;
  region: "WEST_AFRICA" | "OTHER_AFRICA" | "WORLD";
}

// Liste prioritaire des pays d'Afrique de l'Ouest (CEDEAO + UEMOA)
export const WEST_AFRICAN_COUNTRIES: Country[] = [
  { code: "CI", name: "Côte d'Ivoire", dialCode: "+225", flag: "🇨🇮", region: "WEST_AFRICA" },
  { code: "SN", name: "Sénégal", dialCode: "+221", flag: "🇸🇳", region: "WEST_AFRICA" },
  { code: "GH", name: "Ghana", dialCode: "+233", flag: "🇬🇭", region: "WEST_AFRICA" },
  { code: "NG", name: "Nigéria", dialCode: "+234", flag: "🇳🇬", region: "WEST_AFRICA" },
  { code: "BF", name: "Burkina Faso", dialCode: "+226", flag: "🇧🇫", region: "WEST_AFRICA" },
  { code: "ML", name: "Mali", dialCode: "+223", flag: "🇲🇱", region: "WEST_AFRICA" },
  { code: "BJ", name: "Bénin", dialCode: "+229", flag: "🇧🇯", region: "WEST_AFRICA" },
  { code: "TG", name: "Togo", dialCode: "+228", flag: "🇹🇬", region: "WEST_AFRICA" },
  { code: "GN", name: "Guinée", dialCode: "+224", flag: "🇬🇳", region: "WEST_AFRICA" },
  { code: "NE", name: "Niger", dialCode: "+227", flag: "🇳🇪", region: "WEST_AFRICA" },
  { code: "LR", name: "Liberia", dialCode: "+231", flag: "🇱🇷", region: "WEST_AFRICA" },
  { code: "SL", name: "Sierra Leone", dialCode: "+232", flag: "🇸🇱", region: "WEST_AFRICA" },
  { code: "GM", name: "Gambie", dialCode: "+220", flag: "🇬🇲", region: "WEST_AFRICA" },
  { code: "GW", name: "Guinée-Bissau", dialCode: "+245", flag: "🇬🇼", region: "WEST_AFRICA" },
  { code: "CV", name: "Cap-Vert", dialCode: "+238", flag: "🇨🇻", region: "WEST_AFRICA" },
];

export const OTHER_AFRICAN_COUNTRIES: Country[] = [
  { code: "CM", name: "Cameroun", dialCode: "+237", flag: "🇨🇲", region: "OTHER_AFRICA" },
  { code: "GA", name: "Gabon", dialCode: "+241", flag: "🇬🇦", region: "OTHER_AFRICA" },
  { code: "CD", name: "RDC (Congo-Kinshasa)", dialCode: "+243", flag: "🇨🇩", region: "OTHER_AFRICA" },
  { code: "CG", name: "Congo-Brazzaville", dialCode: "+242", flag: "🇨🇬", region: "OTHER_AFRICA" },
  { code: "MA", name: "Maroc", dialCode: "+212", flag: "🇲🇦", region: "OTHER_AFRICA" },
  { code: "DZ", name: "Algérie", dialCode: "+213", flag: "🇩🇿", region: "OTHER_AFRICA" },
  { code: "TN", name: "Tunisie", dialCode: "+216", flag: "🇹🇳", region: "OTHER_AFRICA" },
  { code: "EG", name: "Égypte", dialCode: "+20", flag: "🇪🇬", region: "OTHER_AFRICA" },
  { code: "RW", name: "Rwanda", dialCode: "+250", flag: "🇷🇼", region: "OTHER_AFRICA" },
  { code: "KE", name: "Kenya", dialCode: "+254", flag: "🇰🇪", region: "OTHER_AFRICA" },
  { code: "TZ", name: "Tanzanie", dialCode: "+255", flag: "🇹🇿", region: "OTHER_AFRICA" },
  { code: "UG", name: "Ouganda", dialCode: "+256", flag: "🇺🇬", region: "OTHER_AFRICA" },
  { code: "ZA", name: "Afrique du Sud", dialCode: "+27", flag: "🇿🇦", region: "OTHER_AFRICA" },
  { code: "ET", name: "Éthiopie", dialCode: "+251", flag: "🇪🇹", region: "OTHER_AFRICA" },
  { code: "TD", name: "Tchad", dialCode: "+235", flag: "🇹🇩", region: "OTHER_AFRICA" },
  { code: "CF", name: "Centrafrique", dialCode: "+236", flag: "🇨🇫", region: "OTHER_AFRICA" },
  { code: "GQ", name: "Guinée Équatoriale", dialCode: "+240", flag: "🇬🇶", region: "OTHER_AFRICA" },
  { code: "MG", name: "Madagascar", dialCode: "+261", flag: "🇲🇬", region: "OTHER_AFRICA" },
  { code: "MU", name: "Maurice", dialCode: "+230", flag: "🇲🇺", region: "OTHER_AFRICA" },
];

export const WORLD_COUNTRIES: Country[] = [
  { code: "FR", name: "France", dialCode: "+33", flag: "🇫🇷", region: "WORLD" },
  { code: "US", name: "États-Unis", dialCode: "+1", flag: "🇺🇸", region: "WORLD" },
  { code: "CA", name: "Canada", dialCode: "+1", flag: "🇨🇦", region: "WORLD" },
  { code: "BE", name: "Belgique", dialCode: "+32", flag: "🇧🇪", region: "WORLD" },
  { code: "CH", name: "Suisse", dialCode: "+41", flag: "🇨🇭", region: "WORLD" },
  { code: "GB", name: "Royaume-Uni", dialCode: "+44", flag: "🇬🇧", region: "WORLD" },
  { code: "DE", name: "Allemagne", dialCode: "+49", flag: "🇩🇪", region: "WORLD" },
  { code: "ES", name: "Espagne", dialCode: "+34", flag: "🇪🇸", region: "WORLD" },
  { code: "IT", name: "Italie", dialCode: "+39", flag: "🇮🇹", region: "WORLD" },
  { code: "PT", name: "Portugal", dialCode: "+351", flag: "🇵🇹", region: "WORLD" },
  { code: "NL", name: "Pays-Bas", dialCode: "+31", flag: "🇳🇱", region: "WORLD" },
  { code: "AE", name: "Émirats Arabes Unis", dialCode: "+971", flag: "🇦🇪", region: "WORLD" },
  { code: "SA", name: "Arabie Saoudite", dialCode: "+966", flag: "🇸🇦", region: "WORLD" },
  { code: "CN", name: "Chine", dialCode: "+86", flag: "🇨🇳", region: "WORLD" },
  { code: "IN", name: "Inde", dialCode: "+91", flag: "🇮🇳", region: "WORLD" },
  { code: "BR", name: "Brésil", dialCode: "+55", flag: "🇧🇷", region: "WORLD" },
];

export const ALL_COUNTRIES: Country[] = [
  ...WEST_AFRICAN_COUNTRIES,
  ...OTHER_AFRICAN_COUNTRIES,
  ...WORLD_COUNTRIES,
];

export const DEFAULT_COUNTRY = WEST_AFRICAN_COUNTRIES[0]; // Côte d'Ivoire (+225)

/**
 * Recherche un pays par son code ISO (ex: "CI", "SN", "FR")
 */
export function findCountryByCode(code?: string): Country {
  if (!code) return DEFAULT_COUNTRY;
  const upper = code.toUpperCase().trim();
  return ALL_COUNTRIES.find((c) => c.code === upper) || DEFAULT_COUNTRY;
}

/**
 * Recherche un pays par son nom (ex: "Côte d'Ivoire", "Sénégal")
 */
export function findCountryByName(name?: string): Country {
  if (!name) return DEFAULT_COUNTRY;
  const normalized = name.toLowerCase().trim();
  return (
    ALL_COUNTRIES.find((c) => c.name.toLowerCase() === normalized) ||
    ALL_COUNTRIES.find((c) => c.name.toLowerCase().includes(normalized)) ||
    DEFAULT_COUNTRY
  );
}

/**
 * Recherche un pays à partir de l'indicatif téléphonique (ex: "+225")
 */
export function findCountryByDialCode(dialCode?: string): Country {
  if (!dialCode) return DEFAULT_COUNTRY;
  const cleanDial = dialCode.startsWith("+") ? dialCode : `+${dialCode}`;
  return ALL_COUNTRIES.find((c) => c.dialCode === cleanDial) || DEFAULT_COUNTRY;
}

/**
 * Décompose un numéro complet (ex: "+2250708091011" ou "0708091011") 
 * pour en extraire le pays et le numéro local sans préfixe.
 */
export function parsePhoneNumber(fullPhone?: string, defaultCode = "CI"): { country: Country; localNumber: string } {
  if (!fullPhone) {
    return { country: findCountryByCode(defaultCode), localNumber: "" };
  }

  const trimmed = fullPhone.trim();

  if (trimmed.startsWith("+")) {
    // Trier les pays par longueur d'indicatif décroissante pour éviter les conflits (ex: +1 vs +1242)
    const sorted = [...ALL_COUNTRIES].sort((a, b) => b.dialCode.length - a.dialCode.length);
    for (const country of sorted) {
      if (trimmed.startsWith(country.dialCode)) {
        const local = trimmed.slice(country.dialCode.length).trim();
        return { country, localNumber: local };
      }
    }
  }

  return { country: findCountryByCode(defaultCode), localNumber: trimmed };
}
