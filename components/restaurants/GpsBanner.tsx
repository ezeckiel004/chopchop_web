"use client";

import { useEffect, useRef } from "react";
import { animate, createScope } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { useCountUp } from "@/hooks/useCountUp";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import type { GeolocationStatus } from "@/hooks/useGeolocation";

interface GpsBannerProps {
  geoStatus: GeolocationStatus;
  onRequestLocation: () => void;
  radiusKm: number;
  is15KmFilterActive: boolean;
  onToggleRadiusFilter: (active: boolean) => void;
  withinRadiusCount: number;
}

export default function GpsBanner({
  geoStatus,
  onRequestLocation,
  radiusKm,
  is15KmFilterActive,
  onToggleRadiusFilter,
  withinRadiusCount,
}: GpsBannerProps) {
  const t = useTranslations("restaurants");
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleTrackRef = useRef<HTMLDivElement>(null);
  const toggleActivePillRef = useRef<HTMLDivElement>(null);
  const btn15KmRef = useRef<HTMLButtonElement>(null);
  const btnAllRef = useRef<HTMLButtonElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // Animated count for restaurants inside radius
  const animatedCount = useCountUp(withinRadiusCount, {
    duration: 800,
    ease: "outExpo",
  });

  // Green pulsing ring animation
  useEffect(() => {
    if (!rootRef.current || prefersReduced) return;
    const root = rootRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      const pulseRing = root.querySelector(".gps-pulse-ring");
      if (pulseRing) {
        animate(pulseRing, {
          scale: [1, 2.4],
          opacity: [0.65, 0],
          duration: 2000,
          loop: true,
          ease: "outQuad",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [prefersReduced, geoStatus]);

  // Sliding red pill inside RadiusToggle
  useEffect(() => {
    const updatePill = () => {
      if (!toggleTrackRef.current || !toggleActivePillRef.current) return;

      const targetBtn = is15KmFilterActive ? btn15KmRef.current : btnAllRef.current;
      const track = toggleTrackRef.current;

      if (targetBtn && track) {
        const trackRect = track.getBoundingClientRect();
        const btnRect = targetBtn.getBoundingClientRect();
        const targetLeft = btnRect.left - trackRect.left;
        const targetWidth = btnRect.width;

        if (prefersReduced) {
          toggleActivePillRef.current.style.transform = `translateX(${targetLeft}px)`;
          toggleActivePillRef.current.style.width = `${targetWidth}px`;
        } else {
          animate(toggleActivePillRef.current, {
            translateX: targetLeft,
            width: targetWidth,
            duration: 350,
            ease: "outExpo",
          });
        }
      }
    };

    updatePill();
    window.addEventListener("resize", updatePill);
    return () => window.removeEventListener("resize", updatePill);
  }, [is15KmFilterActive, prefersReduced]);

  const handleToggleClick = (active: boolean, btnEl: HTMLButtonElement | null) => {
    if (btnEl && !prefersReduced) {
      animate(btnEl, {
        scale: [1, 0.96, 1],
        duration: 200,
        ease: "outQuad",
      });
    }
    onToggleRadiusFilter(active);
  };

  const isGranted = geoStatus === "granted";
  const isDenied = geoStatus === "denied" || geoStatus === "unsupported";

  return (
    <div
      ref={rootRef}
      className="mb-8 rounded-3xl p-5 sm:p-6 border transition-colors duration-300 shadow-sm"
      style={{
        backgroundColor: "var(--card)",
        borderColor: "var(--line)",
      }}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        {/* LEFT: STATUS & EXPLANATION */}
        <div className="flex items-center gap-4">
          {/* GREEN OR GRAY DOT */}
          <div className="relative flex items-center justify-center w-8 h-8 shrink-0">
            {isGranted ? (
              <>
                <span className="gps-pulse-ring absolute w-5 h-5 rounded-full bg-[#22C55E]" />
                <span className="relative w-4 h-4 rounded-full bg-[#22C55E] shadow-sm" />
              </>
            ) : isDenied ? (
              <span className="w-3.5 h-3.5 rounded-full bg-gray-400 dark:bg-gray-600" />
            ) : (
              <span className="w-3.5 h-3.5 rounded-full bg-amber-400 animate-pulse" />
            )}
          </div>

          <div>
            <div className="text-sm font-bold flex flex-wrap items-center gap-2 text-[#1A1410] dark:text-white">
              <span>
                {isGranted
                  ? is15KmFilterActive
                    ? t("gpsActiveTitle") || `Rayon de ${radiusKm} km activé autour de vous`
                    : "Tous les restaurants partenaires"
                  : isDenied
                  ? t("gpsInactiveTitle") || "GPS inactif · Position non disponible"
                  : t("gpsLocatingTitle") || "Détection de votre position en cours..."}
              </span>

              {isGranted ? (
                <span className="text-[11px] font-mono-receipt font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  {t("gpsBadge") || "GPS ACTIF"}
                </span>
              ) : isDenied ? (
                <span className="text-[11px] font-mono-receipt font-bold px-2.5 py-0.5 rounded-full border border-gray-400/40 bg-gray-400/10 text-gray-500">
                  {t("gpsOffBadge") || "GPS INACTIF"}
                </span>
              ) : null}
            </div>

            <p className="text-xs mt-1 text-[#7A6A5E] dark:text-[#9E9EA6] transition-colors">
              {isGranted
                ? is15KmFilterActive
                  ? `${animatedCount} ${
                      animatedCount > 1
                        ? t("restaurantsInRadiusPlural") || "restaurants dans un rayon de"
                        : t("restaurantsInRadiusSingular") || "restaurant dans un rayon de"
                    } ${radiusKm} km. ${t("sortedNearest") || "Triés du plus proche au plus lointain."}`
                  : "Affichage de tous les restaurants sans restriction de rayon. Triés du plus proche au plus lointain."
                : isDenied
                ? t("gpsDeniedMessage") ||
                  "Activez la position pour afficher en priorité les restaurants les plus proches."
                : t("gpsSearchingMessage") || "Recherche des coordonnées géographiques..."}
            </p>
          </div>
        </div>

        {/* RIGHT: TOGGLE & ACTIVATE BUTTON */}
        <div className="flex flex-wrap items-center gap-3 shrink-0 self-start md:self-auto">
          {!isGranted && (
            <button
              type="button"
              onClick={onRequestLocation}
              disabled={geoStatus === "locating"}
              className="px-4 py-1.5 rounded-full border border-[#E8181B] text-[#E8181B] hover:bg-[#E8181B] hover:text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#E8181B] animate-ping" />
              <span>{t("activateGps") || "Activer GPS"}</span>
            </button>
          )}

          {/* RADIUS TOGGLE CONTAINER */}
          <div
            ref={toggleTrackRef}
            className="relative p-1 rounded-full border flex items-center select-none overflow-hidden"
            style={{
              backgroundColor: "var(--card-2)",
              borderColor: "var(--line)",
            }}
          >
            {/* SLIDING RED ACTIVE PILL */}
            <div
              ref={toggleActivePillRef}
              className="absolute top-1 bottom-1 rounded-full bg-[#E8181B] shadow-sm pointer-events-none"
              style={{ width: "80px" }}
            />

            <button
              ref={btn15KmRef}
              type="button"
              onClick={() => handleToggleClick(true, btn15KmRef.current)}
              className={`relative z-10 px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                is15KmFilterActive ? "text-white" : "text-[#7A6A5E] dark:text-gray-300"
              }`}
              aria-pressed={is15KmFilterActive}
            >
              ≤ {radiusKm} km {is15KmFilterActive ? "✓" : ""}
            </button>

            <button
              ref={btnAllRef}
              type="button"
              onClick={() => handleToggleClick(false, btnAllRef.current)}
              className={`relative z-10 px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                !is15KmFilterActive ? "text-white" : "text-[#7A6A5E] dark:text-gray-300"
              }`}
              aria-pressed={!is15KmFilterActive}
            >
              {t("filterAll") || "Tous"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
