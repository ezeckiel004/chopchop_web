"use client";

import { useEffect, useRef, useState } from "react";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import type { RestaurantData } from "@/content/restaurants";
import type { GeolocationStatus } from "@/hooks/useGeolocation";

interface RadarMapPanelProps {
  restaurants: RestaurantData[];
  selectedRadiusKm: number;
  onRadiusChange: (radius: number, isAll: boolean) => void;
  isAllMode: boolean;
  hoveredRestaurantId: string | null;
  geoStatus: GeolocationStatus;
}

const RADIUS_STEPS = [5, 10, 15, 50]; // 50 represents 'Tous'

export default function RadarMapPanel({
  restaurants,
  selectedRadiusKm,
  onRadiusChange,
  isAllMode,
  hoveredRestaurantId,
  geoStatus,
}: RadarMapPanelProps) {
  const t = useTranslations("restaurants");
  const panelRef = useRef<HTMLDivElement>(null);
  const radarSweepRef = useRef<SVGGElement>(null);
  const activeRadiusCircleRef = useRef<SVGCircleElement>(null);
  const mapGroupRef = useRef<SVGGElement>(null);
  const [isAccordionOpen, setIsAccordionOpen] = useState(true);
  const prefersReduced = usePrefersReducedMotion();

  const isGpsActive = geoStatus === "granted";

  // Entrance & Continuous Radar animations
  useEffect(() => {
    if (!panelRef.current || prefersReduced) return;
    const root = panelRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Concentric rings breathing pulse (4s loop)
      const distanceRings = root.querySelectorAll(".radar-distance-ring");
      if (distanceRings.length > 0) {
        animate(distanceRings, {
          scale: [0.97, 1.03],
          opacity: [0.4, 0.75],
          duration: 4000,
          alternate: true,
          loop: true,
          delay: stagger(500),
          ease: "inOutSine",
        });
      }

      // 2. Rotating radar beam (8s linear loop, only when GPS active)
      if (radarSweepRef.current && isGpsActive) {
        animate(radarSweepRef.current, {
          rotate: [0, 360],
          duration: 8000,
          loop: true,
          ease: "linear",
        });
      }

      // 3. Drop animation for pins
      const pins = root.querySelectorAll(".radar-restaurant-pin");
      if (pins.length > 0) {
        animate(pins, {
          translateY: [-40, 0],
          opacity: [0, 1],
          duration: 900,
          delay: stagger(120),
          ease: "outBounce",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [isGpsActive, prefersReduced]);

  // Handle Radius Change / Tous Zoom effect
  useEffect(() => {
    if (!panelRef.current || prefersReduced) return;

    if (mapGroupRef.current) {
      if (isAllMode) {
        animate(mapGroupRef.current, {
          scale: 0.72,
          duration: 500,
          ease: "outExpo",
        });
      } else {
        animate(mapGroupRef.current, {
          scale: 1,
          duration: 450,
          ease: "outExpo",
        });
      }
    }

    if (activeRadiusCircleRef.current) {
      if (isAllMode) {
        animate(activeRadiusCircleRef.current, {
          opacity: 0,
          duration: 350,
        });
      } else {
        // Radius scale based on 5km (r=50), 10km (r=95), 15km (r=135)
        const targetR = selectedRadiusKm <= 5 ? 55 : selectedRadiusKm <= 10 ? 98 : 138;
        animate(activeRadiusCircleRef.current, {
          r: targetR,
          opacity: 1,
          duration: 450,
          ease: "outExpo",
        });
      }
    }
  }, [selectedRadiusKm, isAllMode, prefersReduced]);

  // Click on pin scrolls to corresponding restaurant card
  const handlePinClick = (id: string) => {
    const cardEl = document.getElementById(`restaurant-card-${id}`);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: "smooth", block: "center" });
      animate(cardEl, {
        scale: [1, 1.02, 1],
        duration: 400,
        ease: "outQuad",
      });
    }
  };

  // Slider change handler
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const stepIdx = parseInt(e.target.value, 10);
    const radiusVal = RADIUS_STEPS[stepIdx];
    if (radiusVal >= 50) {
      onRadiusChange(15, true); // Tous
    } else {
      onRadiusChange(radiusVal, false);
    }
  };

  const currentStepIndex = isAllMode
    ? 3
    : selectedRadiusKm <= 5
    ? 0
    : selectedRadiusKm <= 10
    ? 1
    : 2;

  return (
    <aside
      ref={panelRef}
      className="sticky top-28 rounded-[28px] border overflow-hidden transition-all duration-300 shadow-md select-none"
      style={{
        backgroundColor: "var(--map-bg)",
        borderColor: "var(--line)",
      }}
      aria-label="Radar des restaurants à proximité"
    >
      {/* HEADER BAR (MOBILE ACCORDION TOGGLE) */}
      <div
        onClick={() => setIsAccordionOpen(!isAccordionOpen)}
        className="p-4 sm:p-5 flex items-center justify-between border-b cursor-pointer lg:cursor-default"
        style={{ borderColor: "var(--line)" }}
      >
        <div className="flex items-center gap-2.5">
          {isGpsActive ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono-receipt text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>{t("gpsBadge") || "GPS ACTIF"}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-gray-400/30 bg-gray-400/10 text-gray-500 font-mono-receipt text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-gray-400" />
              <span>{t("gpsOffBadge") || "GPS INACTIF"}</span>
            </span>
          )}

          <span className="font-bold text-xs font-sans text-[#1A1410] dark:text-white lg:hidden">
            {t("radarMapTitle") || "Carte Radar"}
          </span>
        </div>

        {/* MOBILE ACCORDION CHEVRON */}
        <div className="lg:hidden text-gray-500">
          <span className="text-xs font-mono">{isAccordionOpen ? "▲" : "▼"}</span>
        </div>
      </div>

      {/* ACCORDION CONTENT */}
      <div className={`${isAccordionOpen ? "block" : "hidden"} lg:block`}>
        {/* SVG STYLIZED RADAR MAP ILLUSTRATION */}
        <div className="relative w-full h-[360px] sm:h-[400px] overflow-hidden flex items-center justify-center p-2">
          <svg
            viewBox="0 0 340 340"
            className="w-full h-full max-w-[340px] max-h-[340px] overflow-visible"
          >
            {/* TRANSFORM GROUP (FOR TOUS ZOOM OUT) */}
            <g ref={mapGroupRef} style={{ transformOrigin: "170px 170px" }}>
              {/* 1. STREETS GRID PATTERN */}
              <g stroke="var(--map-line)" strokeWidth="1.2" opacity="0.8">
                <line x1="20" y1="50" x2="320" y2="70" />
                <line x1="30" y1="120" x2="310" y2="135" />
                <line x1="10" y1="210" x2="330" y2="195" />
                <line x1="20" y1="280" x2="320" y2="295" />
                <line x1="60" y1="10" x2="80" y2="330" />
                <line x1="140" y1="15" x2="155" y2="325" />
                <line x1="220" y1="10" x2="205" y2="330" />
                <line x1="290" y1="20" x2="275" y2="320" />
                {/* Secondary diagonal pathways */}
                <path d="M 40 100 Q 150 160 290 80" fill="none" strokeWidth="1.8" />
                <path d="M 80 270 Q 180 190 310 240" fill="none" strokeWidth="1.8" />
              </g>

              {/* 2. DISTANCE RINGS (5 km, 10 km, 15 km) */}
              <g fill="none" stroke="#E8181B" strokeDasharray="4 4" opacity="0.35">
                <circle
                  className="radar-distance-ring"
                  cx="170"
                  cy="170"
                  r="55"
                  style={{ transformOrigin: "170px 170px" }}
                />
                <circle
                  className="radar-distance-ring"
                  cx="170"
                  cy="170"
                  r="98"
                  style={{ transformOrigin: "170px 170px" }}
                />
                <circle
                  className="radar-distance-ring"
                  cx="170"
                  cy="170"
                  r="138"
                  style={{ transformOrigin: "170px 170px" }}
                />
              </g>

              {/* 3. ACTIVE RADIUS CIRCLE (BOLD SOLID RED) */}
              <circle
                ref={activeRadiusCircleRef}
                cx="170"
                cy="170"
                r="138"
                fill="none"
                stroke="#E8181B"
                strokeWidth="2.5"
                opacity="0.95"
                style={{ transformOrigin: "170px 170px" }}
              />

              {/* DISTANCE AXIS LABELS */}
              <g
                fontFamily="var(--font-mono-receipt), monospace"
                fontSize="8"
                fill="#E8181B"
                fontWeight="bold"
                opacity="0.75"
              >
                <text x="180" y="118">5 km</text>
                <text x="225" y="118">10 km</text>
                <text x="270" y="118">15 km</text>
              </g>

              {/* 4. ROTATING RADAR SWEEP BEAM (WHEN GPS ACTIVE) */}
              {isGpsActive && (
                <g ref={radarSweepRef} style={{ transformOrigin: "170px 170px" }}>
                  <path
                    d="M 170 170 L 308 170 A 138 138 0 0 0 267 72 Z"
                    fill="url(#radarSweepGradient)"
                    opacity="0.25"
                  />
                  <line x1="170" y1="170" x2="308" y2="170" stroke="#E8181B" strokeWidth="1.5" />
                </g>
              )}

              {/* 5. USER CENTER POINT "VOUS" */}
              <g>
                <circle cx="170" cy="170" r="16" fill="#22C55E" opacity="0.2" className="animate-ping" />
                <circle cx="170" cy="170" r="9" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2" />
                <rect
                  x="152"
                  y="186"
                  width="36"
                  height="16"
                  rx="8"
                  fill="#141415"
                  className="shadow-sm"
                />
                <text
                  x="170"
                  y="197"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="7.5"
                  fontFamily="var(--font-mono-receipt), monospace"
                  fontWeight="bold"
                >
                  VOUS
                </text>
              </g>

              {/* 6. RESTAURANT PINS */}
              {restaurants.slice(0, 4).map((resto, pIdx) => {
                // Approximate radial coordinate positions on map canvas
                const pinCoords = [
                  { cx: 215, cy: 110 }, // Le Maquis (at ~5.4 km)
                  { cx: 90, cy: 95 },
                  { cx: 250, cy: 235 },
                  { cx: 105, cy: 245 },
                ];
                const pt = pinCoords[pIdx % pinCoords.length];
                const isHovered = hoveredRestaurantId === resto.id;

                return (
                  <g
                    key={resto.id}
                    onClick={() => handlePinClick(resto.id)}
                    className="radar-restaurant-pin cursor-pointer transition-transform duration-200"
                    style={{
                      transformOrigin: `${pt.cx}px ${pt.cy}px`,
                      transform: isHovered ? "scale(1.2)" : "scale(1)",
                    }}
                  >
                    {/* RED PIN ICON */}
                    <path
                      d={`M ${pt.cx} ${pt.cy} C ${pt.cx - 6} ${pt.cy - 12}, ${pt.cx - 7} ${pt.cy - 18}, ${pt.cx} ${pt.cy - 18} C ${pt.cx + 7} ${pt.cy - 18}, ${pt.cx + 6} ${pt.cy - 12}, ${pt.cx} ${pt.cy} Z`}
                      fill="#E8181B"
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                      className="drop-shadow-md"
                    />
                    <circle cx={pt.cx} cy={pt.cy - 14} r="2.5" fill="#FFFFFF" />

                    {/* INTERACTIVE TOOLTIP BADGE */}
                    {(isHovered || pIdx === 0) && (
                      <g className="transition-opacity duration-200">
                        <rect
                          x={pt.cx - 40}
                          y={pt.cy - 38}
                          width="80"
                          height="18"
                          rx="6"
                          fill="#FFFFFF"
                          stroke="#E5E7EB"
                          strokeWidth="1"
                          className="shadow-md"
                        />
                        <text
                          x={pt.cx}
                          y={pt.cy - 29}
                          textAnchor="middle"
                          fill="#141415"
                          fontSize="7"
                          fontWeight="bold"
                          fontFamily="sans-serif"
                        >
                          {resto.name}
                        </text>
                        <text
                          x={pt.cx}
                          y={pt.cy - 22}
                          textAnchor="middle"
                          fill="#6B7280"
                          fontSize="6"
                          fontFamily="sans-serif"
                        >
                          {resto.distanceKm
                            ? `${resto.distanceKm.toFixed(1).replace(".", ",")} km`
                            : "5,4 km"}{" "}
                          · ★ {resto.averageRating.toFixed(1).replace(".", ",")}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>

            {/* RADAR SWEEP GRADIENT DEF */}
            <defs>
              <radialGradient id="radarSweepGradient" cx="170" cy="170" r="138" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#E8181B" stopOpacity="0" />
                <stop offset="100%" stopColor="#E8181B" stopOpacity="0.8" />
              </radialGradient>
            </defs>
          </svg>
        </div>

        {/* BOTTOM CONTROLS: RADIUS SLIDER BAR */}
        <div
          className="p-5 border-t"
          style={{
            borderColor: "var(--line)",
            backgroundColor: "var(--card)",
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[#1A1410] dark:text-white">
              {t("searchRadiusLabel") || "Rayon de recherche"}
            </span>
            <span className="font-mono-receipt text-xs font-bold text-[#E8181B]">
              {isAllMode ? t("filterAll") || "Tous" : `${selectedRadiusKm} km`}
            </span>
          </div>

          {/* SLIDER INPUT */}
          <div className="relative py-2">
            <input
              type="range"
              min="0"
              max="3"
              step="1"
              value={currentStepIndex}
              onChange={handleSliderChange}
              role="slider"
              aria-label="Rayon de recherche en kilomètres"
              aria-valuenow={isAllMode ? 100 : selectedRadiusKm}
              className="w-full h-2 bg-gray-200 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-[#E8181B]"
            />

            <div className="flex justify-between text-[10px] font-mono-receipt text-gray-400 mt-1.5 px-0.5">
              <span>5 km</span>
              <span>10 km</span>
              <span>15 km</span>
              <span>{t("filterAll") || "Tous"}</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
