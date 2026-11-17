"use client";

import { useEffect, useRef } from "react";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useCountUp } from "@/hooks/useCountUp";
import { ABOUT_PROMISE_METRICS } from "@/content/about";

export default function PromiseBand() {
  const t = useTranslations("about");
  const bandRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(bandRef, { threshold: 0.2, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  // Animated counters for metrics that have numbers
  const speedCount = useCountUp(15, { duration: 1500, startWhen: isInView });
  const countriesCount = useCountUp(5, { duration: 1500, startWhen: isInView });

  useEffect(() => {
    if (!bandRef.current || !isInView || prefersReduced) return;
    const root = bandRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Container entrance: fade + scale
      animate(root, {
        opacity: [0, 1],
        scale: [0.97, 1],
        duration: 700,
        ease: "outExpo",
      });

      // 2. Red accent underline bars drawing
      const bars = root.querySelectorAll(".promise-accent-bar");
      if (bars.length > 0) {
        animate(bars, {
          scaleX: [0, 1],
          duration: 800,
          delay: stagger(120, { start: 300 }),
          ease: "outExpo",
        });
      }

      // 3. Filigree rings pulsing
      const rings = root.querySelectorAll(".promise-ring");
      if (rings.length > 0) {
        animate(rings, {
          scale: [1, 1.06],
          opacity: [0.1, 0.25],
          duration: 5000,
          alternate: true,
          loop: true,
          ease: "inOutSine",
          delay: stagger(700),
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  const renderMetricValue = (metricId: string, defaultMetric: string) => {
    if (prefersReduced) return defaultMetric;
    if (metricId === "speed") return `< ${speedCount} min`;
    if (metricId === "countries") return `${countriesCount} PAYS`;
    return defaultMetric;
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div
        ref={bandRef}
        className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] p-8 sm:p-12 border shadow-lg"
        style={{
          backgroundColor: "var(--card)",
          borderColor: "var(--line)",
        }}
      >
        {/* Filigree Rings in Background on Right */}
        <div
          className="pointer-events-none absolute right-[-60px] top-1/2 -translate-y-1/2 w-[380px] h-[380px] flex items-center justify-center overflow-visible"
          aria-hidden="true"
        >
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="promise-ring absolute rounded-full border border-[#E8181B]"
              style={{
                width: `${(idx + 1) * 33}%`,
                height: `${(idx + 1) * 33}%`,
              }}
            />
          ))}
        </div>

        {/* Tag */}
        <div className="relative z-10 font-mono-receipt text-xs sm:text-sm font-bold tracking-wider text-[#E8181B] uppercase mb-8 sm:mb-10">
          {t("promise_tag") || "// NOTRE PROMESSE"}
        </div>

        {/* 4 Stats Grid */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {ABOUT_PROMISE_METRICS.map((item) => (
            <div key={item.id} className="space-y-3">
              {/* Stat Headline */}
              <div className="font-anton text-4xl sm:text-5xl font-black tracking-tight text-[#1A1410] dark:text-white leading-none">
                {renderMetricValue(item.id, item.metric)}
              </div>

              {/* Red Accent Bar */}
              <div
                className="promise-accent-bar w-12 h-1 rounded-full bg-[#E8181B]"
                style={{
                  transformOrigin: "left center",
                  transform: prefersReduced ? "none" : "scaleX(0)",
                }}
              />

              {/* Label */}
              <p className="text-xs sm:text-sm text-[#56463C] dark:text-[#DEDEE4] font-medium leading-relaxed max-w-[220px]">
                {t(item.labelKey)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
