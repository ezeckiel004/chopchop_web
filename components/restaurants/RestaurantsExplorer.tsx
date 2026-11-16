"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { animate, createTimeline, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { api } from "@/lib/api";
import {
  useGeolocation,
  calculateDistanceKm,
} from "@/hooks/useGeolocation";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import {
  FALLBACK_RESTAURANTS,
  RESTAURANT_COUNTRIES,
  normalizeRestaurant,
  type RestaurantData,
} from "@/content/restaurants";

import RestaurantsHero from "./RestaurantsHero";
import GpsBanner from "./GpsBanner";
import CountryTabs from "./CountryTabs";
import SearchBar from "./SearchBar";
import ResultsHeader from "./ResultsHeader";
import RestaurantCard from "./RestaurantCard";
import RestaurantCardSkeleton from "./RestaurantCardSkeleton";
import PartnerCtaCard from "./PartnerCtaCard";
import RadarMapPanel from "./RadarMapPanel";
import CtaBand from "./CtaBand";

interface RestaurantsExplorerProps {
  initialRestaurants?: RestaurantData[];
}

export default function RestaurantsExplorer({
  initialRestaurants,
}: RestaurantsExplorerProps) {
  const t = useTranslations("restaurants");
  const prefersReduced = usePrefersReducedMotion();

  // 1. Geolocation hook (auto-requests browser position)
  const { coords, status: geoStatus, requestLocation } = useGeolocation(true);

  // 2. Base restaurant data: initialized from SSR props, refreshed via live backend API
  const [restaurantsList, setRestaurantsList] = useState<RestaurantData[]>(
    initialRestaurants && initialRestaurants.length > 0
      ? initialRestaurants
      : FALLBACK_RESTAURANTS
  );
  const [isLoading, setIsLoading] = useState<boolean>(
    !initialRestaurants || initialRestaurants.length === 0
  );

  // Fetch live backend restaurants on client mount to ensure real-time synchronization
  useEffect(() => {
    api
      .get<any[]>("/restaurants")
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const normalized = data.map((item, idx) => normalizeRestaurant(item, idx));
          setRestaurantsList(normalized);
        }
      })
      .catch((err) => {
        console.warn("API live fetch error, continuing with SSR data:", err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  // 3. Filter States
  const [selectedCountry, setSelectedCountry] = useState<string>("benin"); // Default Bénin like mockup
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [radiusKm, setRadiusKm] = useState<number>(15);
  const [is15KmFilterActive, setIs15KmFilterActive] = useState<boolean>(true);
  const [hoveredRestaurantId, setHoveredRestaurantId] = useState<string | null>(null);

  // Auto-detect closest country if user coordinates are known and close
  useEffect(() => {
    if (coords && restaurantsList.length > 0) {
      let minDistance = Infinity;
      let closestCountry = "all";

      restaurantsList.forEach((r) => {
        if (typeof r.latitude === "number" && typeof r.longitude === "number") {
          const d = calculateDistanceKm(coords.lat, coords.lng, r.latitude, r.longitude);
          if (d < minDistance) {
            minDistance = d;
            const matched = RESTAURANT_COUNTRIES.find((c) =>
              c.aliases.some((a) =>
                (r.country || "").toLowerCase().includes(a) ||
                (r.city || "").toLowerCase().includes(a)
              )
            );
            if (matched) closestCountry = matched.id;
          }
        }
      });

      if (minDistance <= 350 && closestCountry !== "all") {
        setSelectedCountry(closestCountry);
      }
    }
  }, [coords, restaurantsList]);

  // Cards animation container
  const cardsContainerRef = useRef<HTMLDivElement>(null);
  const previousFilterRef = useRef<string>("");

  // 4. Calculate Distance for every restaurant
  const allRestaurantsWithDistance = useMemo(() => {
    return restaurantsList.map((r) => {
      let dist: number | null = null;

      if (coords && typeof r.latitude === "number" && typeof r.longitude === "number") {
        dist = calculateDistanceKm(coords.lat, coords.lng, r.latitude, r.longitude);
      } else {
        // Mockup default distances relative to local hubs when user GPS is not yet granted
        const nameLower = r.name.toLowerCase();
        const cityLower = r.city.toLowerCase();
        if (nameLower.includes("maquis") || cityLower.includes("cotonou")) {
          dist = 5.4;
        } else if (nameLower.includes("akwaba") || cityLower.includes("abidjan")) {
          dist = 8.2;
        } else if (nameLower.includes("teranga") || cityLower.includes("dakar")) {
          dist = 4.2;
        } else if (nameLower.includes("gold coast") || cityLower.includes("accra")) {
          dist = 6.1;
        } else if (nameLower.includes("flame") || cityLower.includes("lagos")) {
          dist = 7.3;
        } else {
          dist = 9.5;
        }
      }

      return {
        ...r,
        distanceKm: dist,
      };
    });
  }, [restaurantsList, coords]);

  // Helper: check if a restaurant matches selected country
  const matchesCountry = useCallback((r: RestaurantData, countryId: string): boolean => {
    if (!countryId || countryId === "all") return true;
    const option = RESTAURANT_COUNTRIES.find((c) => c.id === countryId);
    if (!option) return true;

    const rCountry = (r.country || "").toLowerCase().trim();
    const rCode = (r.countryCode || "").toLowerCase().trim();
    const rCity = (r.city || "").toLowerCase().trim();

    return (
      rCode === option.code.toLowerCase() ||
      option.aliases.some(
        (a) => rCountry.includes(a) || rCity.includes(a) || a.includes(rCountry)
      )
    );
  }, []);

  // 5. Count of restaurants within current radius for GPS banner
  const withinRadiusCount = useMemo(() => {
    return allRestaurantsWithDistance.filter((r) => {
      if (!matchesCountry(r, selectedCountry)) return false;
      return r.distanceKm != null && r.distanceKm <= radiusKm;
    }).length;
  }, [allRestaurantsWithDistance, selectedCountry, radiusKm, matchesCountry]);

  // 6. Filtered & Sorted Restaurants
  const filteredRestaurants = useMemo(() => {
    // A. Country filter
    let list = allRestaurantsWithDistance.filter((r) => matchesCountry(r, selectedCountry));

    // B. Search query filter
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((r) => {
        const inName = r.name.toLowerCase().includes(q);
        const inCity = r.city.toLowerCase().includes(q);
        const inSpeciality = r.speciality ? r.speciality.toLowerCase().includes(q) : false;
        const inTags = r.tags.some((tag) => tag.toLowerCase().includes(q));
        const inAddress = r.address.toLowerCase().includes(q);
        return inName || inCity || inSpeciality || inTags || inAddress;
      });
    }

    // C. Radius filter
    if (is15KmFilterActive) {
      list = list.filter((r) => r.distanceKm != null && r.distanceKm <= radiusKm);
    }

    // D. Sort ascending by distance (nearest to furthest)
    return list.sort((a, b) => {
      const distA = a.distanceKm ?? 9999;
      const distB = b.distanceKm ?? 9999;
      return distA - distB;
    });
  }, [allRestaurantsWithDistance, selectedCountry, searchQuery, is15KmFilterActive, radiusKm, matchesCountry]);

  // 7. Anime.js v4 Two-stage Timeline transition on filter change
  const filterKey = `${selectedCountry}-${is15KmFilterActive}-${radiusKm}-${searchQuery}`;
  useEffect(() => {
    if (!cardsContainerRef.current || prefersReduced) return;

    if (previousFilterRef.current && previousFilterRef.current !== filterKey) {
      const cards = cardsContainerRef.current.querySelectorAll(".restaurant-card-item");
      if (cards.length > 0) {
        const tl = createTimeline({
          defaults: { ease: "outQuad" },
        });

        // Stage 1: Exit old cards
        tl.add(cards, {
          opacity: [1, 0],
          translateY: [0, 12],
          duration: 180,
        });

        // Stage 2: Enter new cards
        tl.add(
          cards,
          {
            opacity: [0, 1],
            translateY: [18, 0],
            duration: 350,
            delay: stagger(70),
            ease: "outExpo",
          },
          "+=40"
        );
      }
    }

    previousFilterRef.current = filterKey;
  }, [filterKey, prefersReduced]);

  // Handle country selection
  const handleSelectCountry = useCallback(
    (countryId: string) => {
      setSelectedCountry(countryId);

      // If user chooses "Tous les pays", display all restaurants
      if (countryId === "all") {
        setIs15KmFilterActive(false);
        return;
      }

      // Check if user has restaurants within 15 km in that country
      const hasCloseInTarget = allRestaurantsWithDistance.some(
        (r) => matchesCountry(r, countryId) && r.distanceKm != null && r.distanceKm <= radiusKm
      );

      // If no restaurants <= 15 km in that country, automatically display all restaurants of that country
      if (!hasCloseInTarget) {
        setIs15KmFilterActive(false);
      }
    },
    [allRestaurantsWithDistance, matchesCountry, radiusKm]
  );

  // Toggle radius filter
  const handleToggleRadiusFilter = useCallback((active: boolean) => {
    setIs15KmFilterActive(active);
  }, []);

  // Radius slider change from RadarMapPanel
  const handleRadiusSliderChange = useCallback((newRadius: number, isAll: boolean) => {
    setRadiusKm(newRadius);
    setIs15KmFilterActive(!isAll);
  }, []);

  // Reset filters helper for empty state
  const handleResetFilters = useCallback(() => {
    setSelectedCountry("all");
    setIs15KmFilterActive(false);
    setSearchQuery("");
  }, []);

  return (
    <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 md:pt-4 pb-8 md:pb-12 space-y-6 md:space-y-8">
      {/* 1. HERO SECTION */}
      <RestaurantsHero />

      {/* 2. GPS BANNER */}
      <GpsBanner
        geoStatus={geoStatus}
        onRequestLocation={requestLocation}
        radiusKm={radiusKm}
        is15KmFilterActive={is15KmFilterActive}
        onToggleRadiusFilter={handleToggleRadiusFilter}
        withinRadiusCount={withinRadiusCount}
      />

      {/* 3. CONTROLS: COUNTRY TABS & SEARCH BAR */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="w-full lg:flex-1 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          <CountryTabs
            selectedCountry={selectedCountry}
            onSelectCountry={handleSelectCountry}
          />
        </div>

        <div className="w-full lg:w-80 xl:w-96 shrink-0">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
          />
        </div>
      </div>

      {/* 4. MAIN TWO-COLUMN CONTENT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: RESTAURANT CARDS & SKELETONS */}
        <div className="lg:col-span-7 xl:col-span-7 space-y-6">
          <ResultsHeader count={filteredRestaurants.length} />

          <div
            ref={cardsContainerRef}
            className="space-y-6 min-h-[320px] transition-all"
          >
            {isLoading ? (
              <>
                <RestaurantCardSkeleton />
                <RestaurantCardSkeleton />
              </>
            ) : filteredRestaurants.length > 0 ? (
              filteredRestaurants.map((restaurant, idx) => (
                <div key={restaurant.id} className="restaurant-card-item">
                  <RestaurantCard
                    restaurant={restaurant}
                    index={idx}
                    onHover={setHoveredRestaurantId}
                  />
                </div>
              ))
            ) : (
              <PartnerCtaCard
                isEmptyState
                onResetFilters={handleResetFilters}
              />
            )}

            {/* Always show the "VOTRE RESTAURANT ICI" partner card below cards if there are results */}
            {filteredRestaurants.length > 0 && (
              <div className="pt-2">
                <PartnerCtaCard />
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: RADAR MAP PANEL (Sticky on Desktop) */}
        <div className="lg:col-span-5 xl:col-span-5 lg:sticky lg:top-28">
          <RadarMapPanel
            restaurants={filteredRestaurants}
            selectedRadiusKm={radiusKm}
            onRadiusChange={handleRadiusSliderChange}
            isAllMode={!is15KmFilterActive}
            hoveredRestaurantId={hoveredRestaurantId}
            geoStatus={geoStatus}
          />
        </div>
      </div>

      {/* 5. BOTTOM CTA BANNER */}
      <div className="pt-8">
        <CtaBand />
      </div>
    </div>
  );
}
