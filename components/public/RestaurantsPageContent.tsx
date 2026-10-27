"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Search, MapPin, Star, ArrowRight, Navigation, Compass,
  SlidersHorizontal, Check, RefreshCw, X, Utensils
} from "lucide-react";
import { api } from "@/lib/api";
import { useTranslations } from "@/lib/i18n";

type Restaurant = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  city: string;
  country: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  logoUrl: string | null;
  coverUrl?: string | null;
  speciality?: string | null;
  averageRating: number;
};

interface CountryOption {
  id: string;
  name: string;
  flag: string;
  aliases: string[];
}

const COUNTRIES: CountryOption[] = [
  { id: "all", name: "Tous les pays", flag: "🌍", aliases: [] },
  { id: "benin", name: "Bénin", flag: "🇧🇯", aliases: ["benin", "bénin", "bj"] },
  { id: "cote-divoire", name: "Côte d'Ivoire", flag: "🇨🇮", aliases: ["cote d'ivoire", "côte d'ivoire", "ivory coast", "ci"] },
  { id: "senegal", name: "Sénégal", flag: "🇸🇳", aliases: ["senegal", "sénégal", "sn"] },
  { id: "ghana", name: "Ghana", flag: "🇬🇭", aliases: ["ghana", "gh"] },
  { id: "nigeria", name: "Nigeria", flag: "🇳🇬", aliases: ["nigeria", "ng"] },
];

// Calcul de distance à vol d'oiseau (formule de Haversine en km)
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function formatDistance(distKm: number): string {
  if (distKm < 1) {
    const meters = Math.round(distKm * 1000);
    return `${meters} m`;
  }
  return `${distKm.toFixed(1)} km`;
}

function matchesCountry(restaurantCountry: string, countryId: string): boolean {
  if (!countryId || countryId === "all") return true;
  const option = COUNTRIES.find((c) => c.id === countryId);
  if (!option || option.aliases.length === 0) return true;
  const normalized = (restaurantCountry || "").toLowerCase().trim();
  return option.aliases.some((alias) => normalized.includes(alias) || alias.includes(normalized));
}

function guessCountryFromTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz.includes("Porto-Novo") || tz.includes("Cotonou")) return "benin";
    if (tz.includes("Abidjan")) return "cote-divoire";
    if (tz.includes("Dakar")) return "senegal";
    if (tz.includes("Accra")) return "ghana";
    if (tz.includes("Lagos")) return "nigeria";
  } catch (e) {
    // ignore
  }
  return "all";
}

export default function RestaurantsPageContent() {
  const t = useTranslations("restaurants");

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Géolocalisation
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<"idle" | "locating" | "granted" | "denied" | "unsupported">("idle");
  const [geoMessage, setGeoMessage] = useState<string>("");

  // Filtres
  const [selectedCountry, setSelectedCountry] = useState<string>("all");
  const [radiusKm, setRadiusKm] = useState<number>(15); // Rayon de 15 km par défaut
  const [filter15KmActive, setFilter15KmActive] = useState<boolean>(true);

  // 1. Charger les restaurants depuis l'API
  useEffect(() => {
    api.get<Restaurant[]>("/restaurants")
      .then((data) => {
        setRestaurants(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erreur chargement restaurants:", err);
        setLoading(false);
      });
  }, []);

  // 2. Détection de position par géolocalisation
  const requestLocation = useCallback(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setGeoStatus("unsupported");
      setGeoMessage("La géolocalisation n'est pas supportée par votre navigateur.");
      return;
    }

    setGeoStatus("locating");
    setGeoMessage("Détection de votre position en cours...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserCoords(coords);
        setGeoStatus("granted");
        setGeoMessage("Position détectée avec succès");
      },
      (error) => {
        setGeoStatus("denied");
        if (error.code === error.PERMISSION_DENIED) {
          setGeoMessage("Accès à la position refusé. Choisissez votre pays ci-dessous.");
        } else {
          setGeoMessage("Position indisponible temporairement.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  // Déclencher la détection automatique au premier chargement
  useEffect(() => {
    // Présélection basée sur le fuseau horaire de l'utilisateur
    const initialCountry = guessCountryFromTimezone();
    if (initialCountry !== "all") {
      setSelectedCountry(initialCountry);
    }

    // Demander la géolocalisation
    requestLocation();
  }, [requestLocation]);

  // Si on a des coordonnées et des restaurants, trouver le pays le plus proche pour pré-filtrer intelligemment
  useEffect(() => {
    if (userCoords && restaurants.length > 0) {
      let minDistance = Infinity;
      let closestCountry = "all";

      restaurants.forEach((r) => {
        if (typeof r.latitude === "number" && typeof r.longitude === "number") {
          const d = calculateDistanceKm(userCoords.lat, userCoords.lng, r.latitude, r.longitude);
          if (d < minDistance) {
            minDistance = d;
            const matched = COUNTRIES.find((c) =>
              c.aliases.some((a) => (r.country || "").toLowerCase().includes(a))
            );
            if (matched) closestCountry = matched.id;
          }
        }
      });

      // Si le restaurant le plus proche est dans un rayon raisonnable (< 350 km), pré-sélectionner ce pays
      if (minDistance <= 350 && closestCountry !== "all") {
        setSelectedCountry(closestCountry);
      }
    }
  }, [userCoords, restaurants]);

  // 3. Calculer les distances et filtrer
  const {
    displayedRestaurants,
    withinRadiusCount,
    hasCloseRestaurants,
  } = useMemo(() => {
    // Associer la distance à chaque restaurant
    const withDistances = restaurants.map((r) => {
      let distanceKm: number | null = null;
      if (
        userCoords &&
        typeof r.latitude === "number" &&
        typeof r.longitude === "number"
      ) {
        distanceKm = calculateDistanceKm(
          userCoords.lat,
          userCoords.lng,
          r.latitude,
          r.longitude
        );
      }
      return { ...r, distanceKm };
    });

    // Filtre texte
    const textFiltered = withDistances.filter((r) => {
      const q = searchTerm.toLowerCase().trim();
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        (r.country && r.country.toLowerCase().includes(q)) ||
        (r.speciality && r.speciality.toLowerCase().includes(q))
      );
    });

    // Filtre pays
    const countryFiltered = textFiltered.filter((r) =>
      matchesCountry(r.country, selectedCountry)
    );

    // Restaurants dans le rayon de 15km
    const inRadius = countryFiltered.filter(
      (r) => r.distanceKm !== null && r.distanceKm <= radiusKm
    );

    const withinRadiusCount = inRadius.length;
    const hasCloseRestaurants = withinRadiusCount > 0;

    let finalSelection = countryFiltered;

    // Si la position est connue et le filtre de rayon est actif
    if (userCoords && filter15KmActive) {
      if (hasCloseRestaurants) {
        // Afficher en priorité les restaurants dans le rayon
        finalSelection = inRadius;
      } else {
        // Aucun resto à 15km : on garde les restos du pays pour ne pas afficher une page vide
        finalSelection = countryFiltered;
      }
    }

    // Tri : si la position est connue, trier du plus proche au plus éloigné
    if (userCoords) {
      finalSelection.sort((a, b) => {
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      });
    }

    return {
      displayedRestaurants: finalSelection,
      withinRadiusCount,
      hasCloseRestaurants,
    };
  }, [restaurants, userCoords, searchTerm, selectedCountry, filter15KmActive, radiusKm]);

  const activeCountryObj = COUNTRIES.find((c) => c.id === selectedCountry) || COUNTRIES[0];

  return (
    <div className="w-full max-w-[1300px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* En-tête */}
      <div className="text-center mb-10 sm:mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-[#E8181B] text-xs sm:text-sm font-bold mb-4">
          <Compass className="w-4 h-4" />
          <span>Réseau Multi-Pays ChopChop</span>
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-gray-900 dark:text-white tracking-tight mb-4">
          {t("heading")}
        </h1>
        <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Trouvez les meilleurs restaurants près de vous et commandez en ligne en livraison ou à emporter.
        </p>
      </div>

      {/* Barre de géolocalisation intelligente */}
      <div className="mb-8 rounded-3xl p-4 sm:p-6 border border-gray-200 dark:border-[#2D2D2D] bg-gray-50/70 dark:bg-[#161616] backdrop-blur shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {geoStatus === "granted" ? (
              <span className="relative flex h-3.5 w-3.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
              </span>
            ) : (
              <div className="w-9 h-9 rounded-2xl bg-[#E8181B]/10 text-[#E8181B] flex items-center justify-center shrink-0">
                <Navigation className="w-4 h-4" />
              </div>
            )}
            <div>
              <div className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span>
                  {geoStatus === "granted"
                    ? "Rayon de 15 km activé autour de vous"
                    : geoStatus === "locating"
                    ? "Localisation en cours..."
                    : "Restaurants dans votre pays & à proximité"}
                </span>
                {geoStatus === "granted" && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                    GPS actif
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {geoStatus === "granted"
                  ? userCoords
                    ? `${withinRadiusCount} restaurant${withinRadiusCount > 1 ? "s" : ""} dans un rayon de ${radiusKm} km. Triés du plus proche au plus lointain.`
                    : "Position prête."
                  : "Activez votre position pour afficher en priorité les restaurants à moins de 15 km de chez vous."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {geoStatus !== "granted" ? (
              <button
                type="button"
                onClick={requestLocation}
                disabled={geoStatus === "locating"}
                className="h-10 px-4 rounded-xl bg-[#E8181B] hover:bg-[#C41114] text-white text-xs font-bold flex items-center gap-2 shadow-sm transition cursor-pointer"
              >
                {geoStatus === "locating" ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Détection...
                  </>
                ) : (
                  <>
                    <Navigation className="w-3.5 h-3.5" /> Détecter ma position
                  </>
                )}
              </button>
            ) : (
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white dark:bg-black border border-gray-200 dark:border-gray-800 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setFilter15KmActive(!filter15KmActive)}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    filter15KmActive
                      ? "bg-[#E8181B] text-white shadow-xs"
                      : "text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white"
                  }`}
                >
                  ≤ {radiusKm} km {filter15KmActive ? "✓" : ""}
                </button>
                <button
                  type="button"
                  onClick={() => setFilter15KmActive(false)}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    !filter15KmActive
                      ? "bg-gray-900 dark:bg-white text-white dark:text-black"
                      : "text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white"
                  }`}
                >
                  Tous
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filtres par Pays (Pills) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
        {COUNTRIES.map((c) => {
          const active = selectedCountry === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setSelectedCountry(c.id)}
              className={`h-11 px-4 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 shrink-0 transition-all cursor-pointer border ${
                active
                  ? "bg-gray-900 text-white dark:bg-white dark:text-black border-transparent shadow-md"
                  : "bg-white dark:bg-[#1A1A1A] text-gray-700 dark:text-gray-300 border-gray-200 dark:border-[#2D2D2D] hover:border-gray-400"
              }`}
            >
              <span className="text-base">{c.flag}</span>
              <span>{c.name}</span>
            </button>
          );
        })}
      </div>

      {/* Barre de recherche */}
      <div className="relative mb-10 max-w-xl mx-auto">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
        <input
          type="text"
          placeholder="Rechercher par nom de restaurant, spécialité, ville..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-10 py-3.5 rounded-2xl border border-gray-200 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] text-sm sm:text-base text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:border-[#E8181B] focus:ring-4 focus:ring-[#E8181B]/10 shadow-sm"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
            aria-label="Effacer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Alerte si position active mais aucun resto dans les 15km */}
      {userCoords && filter15KmActive && !hasCloseRestaurants && !loading && (
        <div className="mb-8 p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="text-sm">
            <p className="font-bold">Aucun restaurant à moins de {radiusKm} km de votre position actuelle.</p>
            <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
              Nous affichons les restaurants disponibles dans votre pays ({activeCountryObj.name}) pour vous régaler.
            </p>
          </div>
          <button
            onClick={() => setFilter15KmActive(false)}
            className="shrink-0 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition cursor-pointer"
          >
            Voir tous les restaurants
          </button>
        </div>
      )}

      {/* Grille des restaurants */}
      {loading ? (
        <div className="flex flex-col justify-center items-center py-20 gap-3">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-[#E8181B] rounded-full animate-spin"></div>
          <p className="text-sm text-gray-500">Chargement des restaurants...</p>
        </div>
      ) : displayedRestaurants.length === 0 ? (
        <div className="text-center py-20 max-w-md mx-auto">
          <div className="text-6xl mb-4">🍽️</div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t("noResults")}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            Aucun restaurant ne correspond à vos filtres actuels.
          </p>
          <button
            onClick={() => {
              setSelectedCountry("all");
              setSearchTerm("");
              setFilter15KmActive(false);
            }}
            className="px-6 py-3 rounded-xl bg-[#E8181B] text-white text-sm font-bold shadow-md hover:bg-[#C41114] transition cursor-pointer"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {displayedRestaurants.map((restaurant, i) => {
            const hasDistance = typeof restaurant.distanceKm === "number";
            const isNear = hasDistance && restaurant.distanceKm! <= 15;

            return (
              <Link
                href={`/${restaurant.slug}`}
                key={restaurant.id}
                className="group bg-white dark:bg-[#1A1A1A] rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-[#E8181B]/10 border border-gray-100 dark:border-[#2D2D2D] transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between"
              >
                <div>
                  {/* Bannière / Cover avec Logo & Badges */}
                  <div className="h-52 bg-neutral-900 relative overflow-hidden flex items-center justify-center">
                    {restaurant.coverUrl ? (
                      <img
                        src={restaurant.coverUrl}
                        alt={restaurant.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : restaurant.logoUrl ? (
                      <img
                        src={restaurant.logoUrl}
                        alt={restaurant.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="text-white/40 font-black text-6xl uppercase">{restaurant.name[0]}</div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                    {/* Badge Distance (15km ou plus) */}
                    {hasDistance && (
                      <div
                        className={`absolute top-4 left-4 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-bold shadow-md ${
                          isNear
                            ? "bg-emerald-500 text-white"
                            : "bg-black/75 text-white"
                        }`}
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>À {formatDistance(restaurant.distanceKm!)}</span>
                      </div>
                    )}

                    {/* Note avis */}
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md dark:bg-black/90 px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm text-xs font-bold text-gray-900 dark:text-white">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      <span>{restaurant.averageRating > 0 ? restaurant.averageRating.toFixed(1) : "4.8"}</span>
                    </div>

                    {/* Vignette logo & spécialité */}
                    <div className="absolute bottom-3 left-4 right-4 flex items-center gap-3">
                      {restaurant.logoUrl && (
                        <img
                          src={restaurant.logoUrl}
                          alt=""
                          className="w-12 h-12 rounded-2xl object-cover bg-white p-0.5 border-2 border-white/80 shadow-md shrink-0"
                        />
                      )}
                      <div className="min-w-0 text-white">
                        <div className="font-extrabold text-lg leading-tight truncate drop-shadow-sm">
                          {restaurant.name}
                        </div>
                        {restaurant.speciality && (
                          <div className="text-xs text-white/85 truncate flex items-center gap-1">
                            <Utensils className="w-3 h-3 shrink-0" />
                            <span>{restaurant.speciality}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Contenu textuel */}
                  <div className="p-6">
                    <div className="flex items-start gap-2 text-gray-500 dark:text-gray-400 text-xs font-medium mb-3">
                      <MapPin className="w-4 h-4 shrink-0 text-[#E8181B] mt-0.5" />
                      <span className="line-clamp-1">
                        {restaurant.address ? `${restaurant.address}, ` : ""}
                        <strong>{restaurant.city}</strong> ({restaurant.country})
                      </span>
                    </div>

                    <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2 leading-relaxed mb-4">
                      {restaurant.description || t("noDescription")}
                    </p>
                  </div>
                </div>

                {/* Pied de carte avec CTA */}
                <div className="px-6 pb-6 pt-2 border-t border-gray-100 dark:border-[#262626] flex items-center justify-between text-sm font-bold text-[#E8181B] group-hover:text-[#C41114]">
                  <span>Consulter la carte</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
