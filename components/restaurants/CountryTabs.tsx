"use client";

import { useEffect, useRef } from "react";
import { animate } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { RESTAURANT_COUNTRIES } from "@/content/restaurants";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface CountryTabsProps {
  selectedCountry: string;
  onSelectCountry: (countryId: string) => void;
}

export default function CountryTabs({
  selectedCountry,
  onSelectCountry,
}: CountryTabsProps) {
  const t = useTranslations("restaurants");
  const trackRef = useRef<HTMLDivElement>(null);
  const activePillRef = useRef<HTMLDivElement>(null);
  const buttonsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const prefersReduced = usePrefersReducedMotion();

  // Slide active indicator to selected country tab
  useEffect(() => {
    if (!trackRef.current || !activePillRef.current) return;

    const track = trackRef.current;
    const btn = buttonsRef.current.get(selectedCountry);

    if (btn && track) {
      const trackRect = track.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const targetLeft = btnRect.left - trackRect.left + track.scrollLeft;
      const targetWidth = btnRect.width;

      if (prefersReduced) {
        activePillRef.current.style.transform = `translateX(${targetLeft}px)`;
        activePillRef.current.style.width = `${targetWidth}px`;
      } else {
        animate(activePillRef.current, {
          translateX: targetLeft,
          width: targetWidth,
          duration: 350,
          ease: "outExpo",
        });
      }
    }
  }, [selectedCountry, prefersReduced]);

  const handleMouseEnter = (el: HTMLElement) => {
    if (prefersReduced) return;
    animate(el, {
      translateY: -2,
      duration: 180,
      ease: "outQuad",
    });
  };

  const handleMouseLeave = (el: HTMLElement) => {
    if (prefersReduced) return;
    animate(el, {
      translateY: 0,
      duration: 200,
      ease: "outQuad",
    });
  };

  const getCountryLabel = (c: (typeof RESTAURANT_COUNTRIES)[0]) => {
    const val = t(`country_${c.id}`);
    if (!val || val === `country_${c.id}` || val.includes("country_")) {
      return c.name;
    }
    return val;
  };

  return (
    <div
      ref={trackRef}
      className="relative flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none select-none"
      role="tablist"
      aria-label="Filtrer par pays"
    >
      {/* SLIDING ACTIVE BACKGROUND PILL */}
      <div
        ref={activePillRef}
        className="absolute top-0 bottom-2 rounded-2xl bg-[#141415] dark:bg-white shadow-md pointer-events-none transition-opacity duration-200"
        style={{ width: "100px" }}
      />

      {RESTAURANT_COUNTRIES.map((c) => {
        const isActive = selectedCountry === c.id;

        return (
          <button
            key={c.id}
            ref={(el) => {
              if (el) buttonsRef.current.set(c.id, el);
              else buttonsRef.current.delete(c.id);
            }}
            role="tab"
            aria-selected={isActive}
            type="button"
            onClick={() => onSelectCountry(c.id)}
            onMouseEnter={(e) => handleMouseEnter(e.currentTarget)}
            onMouseLeave={(e) => handleMouseLeave(e.currentTarget)}
            className={`relative z-10 h-11 px-4 sm:px-5 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2.5 shrink-0 transition-colors cursor-pointer border ${
              isActive
                ? "text-white dark:text-[#141415] border-transparent"
                : "border-[#D7C8B9] dark:border-[#383840] text-[#1A1410] dark:text-[#DEDEE4] bg-white dark:bg-[#1E1E21]"
            }`}
          >
            {c.id === "all" ? (
              <span className="text-base">🌍</span>
            ) : (
              <span
                className={`text-[10px] font-mono-receipt font-bold px-1.5 py-0.5 rounded ${
                  isActive
                    ? "bg-white/20 dark:bg-black/15 text-white dark:text-[#141415]"
                    : "bg-[#141415]/10 dark:bg-white/10 text-[#141415] dark:text-white"
                }`}
              >
                {c.code}
              </span>
            )}
            <span>{getCountryLabel(c)}</span>
          </button>
        );
      })}
    </div>
  );
}
