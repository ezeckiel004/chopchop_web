"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { animate, createScope } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface PartnerCtaCardProps {
  isEmptyState?: boolean;
  onResetFilters?: () => void;
}

export default function PartnerCtaCard({
  isEmptyState = false,
  onResetFilters,
}: PartnerCtaCardProps) {
  const t = useTranslations("restaurants");
  const cardRef = useRef<HTMLDivElement>(null);
  const dashedRectRef = useRef<SVGRectElement>(null);
  const chefHatRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!cardRef.current || prefersReduced) return;
    const root = cardRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Animated marching dash border (12s infinite loop)
      if (dashedRectRef.current) {
        animate(dashedRectRef.current, {
          strokeDashoffset: [0, 48],
          duration: 12000,
          loop: true,
          ease: "linear",
        });
      }

      // 2. Gentle bouncing chef hat (2.4s)
      if (chefHatRef.current) {
        animate(chefHatRef.current, {
          translateY: [-4, 4],
          duration: 2400,
          alternate: true,
          loop: true,
          ease: "inOutSine",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [prefersReduced]);

  return (
    <div
      ref={cardRef}
      className={`relative rounded-[28px] p-6 sm:p-7 overflow-hidden transition-all duration-300 shadow-sm ${
        isEmptyState ? "my-8" : "mt-6 mb-8"
      }`}
      style={{
        backgroundColor: "var(--card-2)",
      }}
    >
      {/* SVG MARCHING DASHES BORDER */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          ref={dashedRectRef}
          x="2"
          y="2"
          width="calc(100% - 4px)"
          height="calc(100% - 4px)"
          rx="26"
          ry="26"
          fill="none"
          stroke="#E8181B"
          strokeOpacity="0.45"
          strokeWidth="2.5"
          strokeDasharray="8 8"
        />
      </svg>

      <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-4 text-center sm:text-left">
          {/* CHEF HAT EMBLEM */}
          <div
            ref={chefHatRef}
            className="w-14 h-14 rounded-2xl bg-[#E8181B]/15 border border-[#E8181B]/30 text-[#E8181B] flex items-center justify-center shrink-0 shadow-xs"
          >
            <svg viewBox="0 0 100 100" fill="none" className="w-8 h-8">
              <path d="M30 65 L70 65 L70 78 L30 78 Z" fill="currentColor" />
              <path
                d="M30 65 C18 55, 24 35, 38 40 C42 22, 58 22, 62 40 C76 35, 82 55, 70 65 Z"
                fill="currentColor"
              />
            </svg>
          </div>

          <div>
            <h3 className="font-display-condensed text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#1A1410] dark:text-white leading-tight">
              {isEmptyState
                ? t("emptyTitle") || "AUCUN RESTAURANT TROUVÉ"
                : t("partnerCardTitle") || "VOTRE RESTAURANT ICI"}
            </h3>
            <p className="text-xs sm:text-sm text-[#56463C] dark:text-[#DEDEE4] mt-1 max-w-md leading-relaxed">
              {isEmptyState
                ? t("emptyDesc") ||
                  "Aucun restaurant trouvé. Élargissez votre rayon ou rejoignez le réseau."
                : t("partnerCardSubtitle") ||
                  "Rejoignez le réseau et devenez visible par tous les clients autour de vous."}
            </p>
          </div>
        </div>

        {/* CTA BUTTON */}
        <div className="shrink-0 flex items-center gap-3">
          {isEmptyState && onResetFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="px-6 py-3 rounded-full bg-[#E8181B] hover:bg-[#C41114] text-white font-bold text-xs sm:text-sm shadow-md transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              {t("widenToAll") || "Élargir à Tous"}
            </button>
          ) : (
            <Link
              href="/register"
              className="px-6 py-3 rounded-full font-bold text-xs sm:text-sm transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-md block bg-[#141415] hover:bg-black text-white dark:bg-white dark:hover:bg-gray-100 dark:text-[#141415]"
            >
              <span>{t("becomePartner") || "Devenir partenaire"}</span>
              <span className="ml-2 font-mono">→</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
