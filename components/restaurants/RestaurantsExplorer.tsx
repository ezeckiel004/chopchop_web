"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { animate, createTimeline, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import {
  useGeolocation,
  calculateDistanceKm,
} from "@/hooks/useGeolocation";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import {
  FALLBACK_RESTAURANTS,
  RESTAURANT_COUNTRIES,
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

  // Geolocation
  const { coords, status: geoStatus, requestLocation } = useGeolocation(true);

  // Filter States
  const [selectedCountry, setSelectedCountry] = useState<string>("benin"); // Default Bénin like mockup
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [radiusKm, setRadiusKm] = useState<number>(15);
  const [is15KmFilterActive, setIs15KmFilterActive] = useState<boolean>(true);
  const [hoveredRestaurantId, setHoveredRestaurantId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Cards animation container
  const cardsContainerRef = useRef<HTMLDivElement>(null);
  const previousFilterRef = useRef<string>("");

  // Base restaurants
  const allRestaurants = useMemo(() => {
    const list = initialRestaurants && initialRestaurants.length > 0
      ? initialRestaurants
      : FALLBACK_RESTAURANTS;

    return list.map((r) => {
      let dist: number | null = null;
      if (coords) {
        dist = calculateDistanceKm(coords.lat, coords.lng, r.latitude, r.longitude);
      } else if (r.id === "rest-001") {
        dist = 5.4; // Exact distance in mockups for Bénin Le Maquis
      } else if (r.id === "rest-002") {
        dist = 8.2;
      } else if (r.id === "rest-003") {
        dist = 12.0;
      } else if (r.id === "rest-004") {
        dist = 18.5;
      } else if (r.id === "rest-005") {
        dist = 22.1;
      }

      return {
        ...r,
        distanceKm: dist,
      };
    });
  }, [initialRestaurants, coords]);

  // Count within current radius for GPS banner
  const withinRadiusCount = useMemo(() => {
    return allRestaurants.filter((r) => {
      // Check country match if not 'all'
      if (selectedCountry !== "all") {
        const countryOption = RESTAURANT_COUNTRIES.find((c) => c.id === selectedCountry);
        if (countryOption) {
          const matchCode = r.countryCode.toLowerCase() === countryOption.code.toLowerCase();
          const matchName = r.country.toLowerCase() === countryOption.name.toLowerCase();
          const matchAlias = countryOption.aliases.some((a) =>
            r.country.toLowerCase().includes(a.toLowerCase())
          );
          if (!matchCode && !matchName && !matchAlias) return false;
        }
      }
      return r.distanceKm != null && r.distanceKm <= radiusKm;
    }).length;
  }, [allRestaurants, selectedCountry, radiusKm]);

  // Filtered & Sorted Restaurants
  const filteredRestaurants = useMemo(() => {
    return allRestaurants.filter((r) => {
      // 1. Country filter
      if (selectedCountry !== "all") {
        const countryOption = RESTAURANT_COUNTRIES.find((c) => c.id === selectedCountry);
        if (countryOption) {
          const matchCode = r.countryCode.toLowerCase() === countryOption.code.toLowerCase();
          const matchName = r.country.toLowerCase() === countryOption.name.toLowerCase();
          const matchAlias = countryOption.aliases.some((a) =>
            r.country.toLowerCase().includes(a.toLowerCase())
          );
          if (!matchCode && !matchName && !matchAlias) return false;
        }
      }

      // 2. Radius filter (if 15km / radius filter active)
      if (is15KmFilterActive) {
        if (r.distanceKm != null && r.distanceKm > radiusKm) {
          return false;
        }
      }

      // 3. Search query filter
      if (searchQuery.trim().length > 0) {
        const q = searchQuery.toLowerCase().trim();
        const inName = r.name.toLowerCase().includes(q);
        const inCity = r.city.toLowerCase().includes(q);
        const inSpeciality = r.speciality ? r.speciality.toLowerCase().includes(q) : false;
        const inTags = r.tags.some((tag) => tag.toLowerCase().includes(q));
        const inAddress = r.address.toLowerCase().includes(q);

        if (!inName && !inCity && !inSpeciality && !inTags && !inAddress) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      // Sort by distance nearest to furthest
      const distA = a.distanceKm ?? 9999;
      const distB = b.distanceKm ?? 9999;
      return distA - distB;
    });
  }, [allRestaurants, selectedCountry, is15KmFilterActive, radiusKm, searchQuery]);

  // Anime.js v4 Two-stage Timeline transition on filter change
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
    <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8 md:space-y-12">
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
            onSelectCountry={setSelectedCountry}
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
