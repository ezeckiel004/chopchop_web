"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { animate, createAnimatable, createScope } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { formatDistance } from "@/hooks/useGeolocation";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import type { RestaurantData } from "@/content/restaurants";

interface RestaurantCardProps {
  restaurant: RestaurantData;
  index: number;
  onHover?: (id: string | null) => void;
}

export default function RestaurantCard({
  restaurant,
  index,
  onHover,
}: RestaurantCardProps) {
  const t = useTranslations("restaurants");
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<HTMLSpanElement>(null);
  const distanceBadgeRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLSpanElement>(null);
  const dottedLineRef = useRef<SVGLineElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // Entrance animations for badges & star
  useEffect(() => {
    if (!cardRef.current || prefersReduced) return;
    const root = cardRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Distance badge pop-in
      if (distanceBadgeRef.current) {
        animate(distanceBadgeRef.current, {
          scale: [0, 1],
          opacity: [0, 1],
          duration: 450,
          delay: index * 70 + 200,
          ease: "outBack(1.5)",
        });
      }

      // 2. Star 360deg rotation on appear
      if (starRef.current) {
        animate(starRef.current, {
          rotate: [0, 360],
          duration: 700,
          delay: index * 70 + 350,
          ease: "outExpo",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [index, prefersReduced]);

  // Desktop 3D tilt with createAnimatable
  useEffect(() => {
    if (!cardRef.current || prefersReduced || window.innerWidth < 1024) return;
    const card = cardRef.current;

    let animatable: any;
    try {
      animatable = createAnimatable(card, {
        rotateX: 0,
        rotateY: 0,
        duration: 250,
        ease: "outQuad",
      });
    } catch (e) {
      // fallback
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!animatable) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      animatable.rotateX = -y * 8; // max ±4 deg
      animatable.rotateY = x * 8;  // max ±4 deg
    };

    const handleMouseLeave = () => {
      if (animatable) {
        animatable.rotateX = 0;
        animatable.rotateY = 0;
      }
    };

    card.addEventListener("mousemove", handleMouseMove);
    card.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      card.removeEventListener("mousemove", handleMouseMove);
      card.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [prefersReduced]);

  const handleCardMouseEnter = () => {
    onHover?.(restaurant.id);
    if (!prefersReduced) {
      if (arrowRef.current) {
        animate(arrowRef.current, {
          translateX: 4,
          duration: 200,
          ease: "outQuad",
        });
      }
      if (dottedLineRef.current) {
        animate(dottedLineRef.current, {
          strokeDashoffset: [0, 24],
          duration: 1000,
          ease: "linear",
          loop: true,
        });
      }
    }
  };

  const handleCardMouseLeave = () => {
    onHover?.(null);
    if (!prefersReduced) {
      if (arrowRef.current) {
        animate(arrowRef.current, {
          translateX: 0,
          duration: 200,
          ease: "outQuad",
        });
      }
      if (dottedLineRef.current) {
        animate(dottedLineRef.current, {
          strokeDashoffset: 0,
          duration: 200,
        });
      }
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!prefersReduced && cardRef.current) {
      animate(cardRef.current, {
        scale: 0.98,
        duration: 120,
        ease: "outQuad",
        onComplete: () => {
          router.push(`/${restaurant.slug}`);
        },
      });
    } else {
      router.push(`/${restaurant.slug}`);
    }
  };

  const distanceText =
    typeof restaurant.distanceKm === "number"
      ? formatDistance(restaurant.distanceKm)
      : "5,4 km";

  return (
    <div
      ref={cardRef}
      id={`restaurant-card-${restaurant.id}`}
      onClick={handleClick}
      onMouseEnter={handleCardMouseEnter}
      onMouseLeave={handleCardMouseLeave}
      className="restaurant-ticket-card group relative rounded-[28px] border transition-all duration-300 shadow-sm hover:shadow-xl hover:border-[#E8181B] cursor-pointer mb-6 overflow-hidden flex flex-col justify-between"
      style={{
        backgroundColor: "var(--card)",
        borderColor: "var(--line)",
        transformStyle: "preserve-3d",
      }}
    >
      {/* CARD TOP BODY: HORIZONTAL DESKTOP / VERTICAL MOBILE */}
      <div className="p-5 sm:p-7 flex flex-col md:flex-row gap-6">
        {/* LEFT CONTAINER: SQUARE DARK IMAGE / LOGO WITH BADGES */}
        <div className="relative w-full md:w-56 h-48 sm:h-52 md:h-auto rounded-2xl bg-[#0D0E10] text-white flex flex-col items-center justify-center p-4 shrink-0 overflow-hidden shadow-inner">
          {/* DISTANCE BADGE (TOP-LEFT) */}
          <div
            ref={distanceBadgeRef}
            className="absolute top-3 left-3 z-10 px-3 py-1 rounded-full bg-[#22C55E] text-white font-mono-receipt text-xs font-bold shadow-md flex items-center gap-1"
          >
            <span>À {distanceText}</span>
          </div>

          {/* RATING BADGE (TOP-RIGHT) */}
          <div className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white font-mono-receipt text-xs font-bold shadow-md flex items-center gap-1 border border-white/10">
            <span ref={starRef} className="text-[#FFB800] leading-none inline-block">
              ★
            </span>
            <span>{restaurant.averageRating.toFixed(1).replace(".", ",")}</span>
          </div>

          {/* RESTAURANT EMBLEMATIC LOGO & TITLE */}
          {restaurant.logoUrl ? (
            <div className="relative w-full h-full p-2 flex flex-col items-center justify-center">
              <div className="relative w-36 h-28 group-hover:scale-105 transition-transform duration-500 ease-out">
                <Image
                  src={restaurant.logoUrl}
                  alt={restaurant.name}
                  fill
                  className="object-contain"
                />
              </div>
              <div className="font-mono-receipt text-[9px] tracking-widest uppercase text-white/60 mt-1">
                RESTAURANT · {restaurant.city}
              </div>
            </div>
          ) : (
            <div className="text-center p-2 flex flex-col items-center justify-center group-hover:scale-105 transition-transform duration-500 ease-out">
              {/* Chef Hat & Fork Emblem */}
              <div className="w-16 h-16 mb-2 text-[#D4AF37]">
                <svg viewBox="0 0 100 100" fill="none" className="w-full h-full drop-shadow-sm">
                  <path
                    d="M25 60 L75 60 L75 75 L25 75 Z"
                    stroke="#D4AF37"
                    strokeWidth="3.5"
                    fill="#D4AF37"
                    fillOpacity="0.15"
                  />
                  <path
                    d="M25 60 C10 48, 18 25, 34 32 C38 12, 62 12, 66 32 C82 25, 90 48, 75 60 Z"
                    stroke="#D4AF37"
                    strokeWidth="3.5"
                    fill="#D4AF37"
                    fillOpacity="0.1"
                  />
                  <path d="M40 70 L60 70" stroke="#D4AF37" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </div>

              <div className="font-display-condensed text-xl sm:text-2xl font-black tracking-wider uppercase text-white leading-tight">
                {restaurant.name}
              </div>
              <div className="font-mono-receipt text-[9px] tracking-widest uppercase text-white/60 mt-0.5">
                RESTAURANT · {restaurant.city}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT CONTAINER: TITLE, TAGS, ADDRESS, DESCRIPTION & SERVICES */}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <h3 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#1A1410] dark:text-white tracking-tight mb-3">
              {restaurant.name}
            </h3>

            {/* TAGS PILLS */}
            <div className="flex flex-wrap gap-2 mb-3.5">
              {restaurant.tags.map((tag, tIdx) => (
                <span
                  key={tIdx}
                  className="px-3 py-1 rounded-full border border-[#E8181B]/40 bg-[#E8181B]/5 text-[#E8181B] text-xs font-semibold"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* ADDRESS WITH PIN */}
            <div className="flex items-start gap-2 text-xs font-medium text-[#7A6A5E] dark:text-[#9E9EA6] mb-3">
              <span className="text-[#E8181B] shrink-0 text-sm">📍</span>
              <span className="leading-snug">{restaurant.address}</span>
            </div>

            {/* DESCRIPTION */}
            <p className="text-xs sm:text-sm leading-relaxed text-[#56463C] dark:text-[#DEDEE4] line-clamp-2 mb-4">
              {restaurant.description}
            </p>
          </div>

          {/* SERVICE BADGES */}
          <div className="flex items-center gap-3 pt-2">
            {restaurant.hasDelivery && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-gray-200 dark:border-white/10 bg-black/5 dark:bg-white/5 text-xs font-medium text-[#1A1410] dark:text-white">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                <span>{t("deliveryBadge") || "Livraison"}</span>
              </span>
            )}
            {restaurant.hasTakeaway && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-gray-200 dark:border-white/10 bg-black/5 dark:bg-white/5 text-xs font-medium text-[#1A1410] dark:text-white">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
                <span>{t("takeawayBadge") || "À emporter"}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* PERFORATED COUPON TICKET CUTOUT & FOOTER */}
      <div className="relative pt-2">
        {/* SEMI-CIRCULAR NOTCHES ON SIDES */}
        <div
          className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border border-[#D7C8B9] dark:border-[#383840]"
          style={{ backgroundColor: "var(--bg)" }}
        />
        <div
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border border-[#D7C8B9] dark:border-[#383840]"
          style={{ backgroundColor: "var(--bg)" }}
        />

        {/* DOTTED LINE SVG */}
        <div className="px-6">
          <svg className="w-full h-1 overflow-visible" preserveAspectRatio="none">
            <line
              ref={dottedLineRef}
              x1="0"
              y1="0"
              x2="100%"
              y2="0"
              stroke="var(--line)"
              strokeWidth="2"
              strokeDasharray="5 5"
            />
          </svg>
        </div>

        {/* BOTTOM TICKET ACTION BAR */}
        <div className="px-6 sm:px-8 py-4 sm:py-5 flex items-center justify-between gap-4">
          <div className="font-mono-receipt text-[11px] sm:text-xs font-semibold tracking-wider uppercase text-[#7A6A5E] dark:text-[#9E9EA6]">
            {restaurant.ticketNumber}
          </div>

          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E8181B] group-hover:bg-[#C41114] text-white font-bold text-xs sm:text-sm shadow-md transition-colors">
            <span>{t("consultMenu") || "Consulter la carte"}</span>
            <span ref={arrowRef} className="inline-block transition-transform">
              →
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
