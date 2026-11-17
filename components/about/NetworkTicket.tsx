"use client";

import { useEffect, useRef } from "react";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { useCountUp } from "@/hooks/useCountUp";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { NETWORK_COUNTRY_CODES } from "@/content/about";

export default function NetworkTicket() {
  const t = useTranslations("about");
  const ticketRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(ticketRef, { threshold: 0.2, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  // Number 5 animated count-up
  const animatedCount = useCountUp(5, {
    duration: 1000,
    startWhen: isInView,
    ease: "outExpo",
  });

  useEffect(() => {
    if (!ticketRef.current || !isInView || prefersReduced) return;
    const root = ticketRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Ticket print reveal via clipPath
      animate(root, {
        clipPath: ["inset(0 0 100% 0)", "inset(0 0 0% 0)"],
        duration: 800,
        ease: "outQuart",
      });

      // 2. Country codes stagger in
      const codePills = root.querySelectorAll(".country-code-item");
      if (codePills.length > 0) {
        animate(codePills, {
          opacity: [0, 1],
          translateX: [-6, 0],
          duration: 350,
          delay: stagger(90, { start: 400 }),
          ease: "outExpo",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  return (
    <div
      ref={ticketRef}
      className="relative z-20 w-52 sm:w-60 p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#1E1E21] border border-[#D7C8B9] dark:border-[#383840] shadow-2xl select-none"
      style={{
        clipPath: prefersReduced ? "none" : "inset(0 0 0% 0)",
      }}
    >
      {/* Top Tag */}
      <div className="font-mono-receipt text-[9px] sm:text-[10px] font-bold tracking-widest uppercase text-[#E8181B] mb-1">
        {t("ticket_network") || "RÉSEAU MULTI-PAYS"}
      </div>

      {/* Main Count & Label */}
      <div className="flex items-baseline gap-2">
        <span className="font-anton text-3xl sm:text-4xl font-black text-[#1A1410] dark:text-white leading-none">
          {animatedCount}
        </span>
        <span className="font-anton text-xl sm:text-2xl font-black text-[#1A1410] dark:text-white leading-none">
          {t("ticket_countries") || "PAYS"}
        </span>
      </div>

      {/* Country Codes Pill List */}
      <div className="flex items-center gap-1.5 mt-2.5 pt-2 border-t border-dashed border-[#D7C8B9] dark:border-[#383840]">
        {NETWORK_COUNTRY_CODES.map((code, idx) => (
          <span
            key={code}
            className="country-code-item font-mono-receipt text-[10px] sm:text-[11px] font-bold text-[#E8181B]"
          >
            {code}
            {idx < NETWORK_COUNTRY_CODES.length - 1 && (
              <span className="text-[#9E9EA6] dark:text-[#6B7280] ml-1.5">·</span>
            )}
          </span>
        ))}
      </div>

      {/* Jagged Bottom Perforated Teeth */}
      <div
        className="absolute -bottom-2 left-0 right-0 h-2 overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 120 8"
          preserveAspectRatio="none"
          className="w-full h-full fill-white dark:fill-[#1E1E21]"
        >
          <path d="M 0 0 L 0 8 L 6 0 L 12 8 L 18 0 L 24 8 L 30 0 L 36 8 L 42 0 L 48 8 L 54 0 L 60 8 L 66 0 L 72 8 L 78 0 L 84 8 L 90 0 L 96 8 L 102 0 L 108 8 L 114 0 L 120 8 L 120 0 Z" />
        </svg>
      </div>
    </div>
  );
}
