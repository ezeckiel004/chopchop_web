"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { PRICING_CONTENT } from "@/content/landing";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import ZigzagEdge from "@/components/ui/ZigzagEdge";

export default function Pricing() {
  const t = useTranslations("landing");
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { threshold: 0.15, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || !sectionRef.current || prefersReduced) return;

    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Cards entrance animation
      const cards = root.querySelectorAll(".pricing-card-ticket");
      if (cards.length > 0) {
        animate(cards, {
          translateY: [40, 0],
          opacity: [0, 1],
          duration: 750,
          delay: stagger(120),
          ease: "outExpo",
        });
      }

      // 2. Feature checks pop-in
      const checks = root.querySelectorAll(".pricing-check-icon");
      if (checks.length > 0) {
        animate(checks, {
          scale: [0, 1],
          opacity: [0, 1],
          duration: 400,
          delay: stagger(25, { start: 250 }),
          ease: "outBack(1.4)",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  return (
    <section
      ref={sectionRef}
      id="tarifs"
      className="py-20 lg:py-28 relative overflow-hidden bg-[#FFF4E6] text-[#141415] select-none"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* ========================================================= */}
        {/* HEADER SECTION (LEFT-ALIGNED AS IN SECTION 7 MOCKUP)      */}
        {/* ========================================================= */}
        <div className="max-w-3xl mb-12 sm:mb-16">
          <div className="font-mono-receipt text-xs sm:text-sm font-bold tracking-wider text-[#E8181B] uppercase mb-3">
            {t(PRICING_CONTENT.tagKey)}
          </div>

          <h2 className="font-display-condensed text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight uppercase leading-[0.92] mb-4">
            <span className="block text-[#141415]">{t(PRICING_CONTENT.titleLine1Key)}</span>
            <span className="block text-[#E8181B]">{t(PRICING_CONTENT.titleLine2Key)}</span>
          </h2>

          <p className="text-sm sm:text-base lg:text-lg font-normal leading-relaxed text-[#56463C] max-w-2xl">
            {t(PRICING_CONTENT.subtitleKey)}
          </p>
        </div>

        {/* ========================================================= */}
        {/* 3 TICKETS GRID (IDENTICAL TO MOCKUP WITH SAWTOOTH EDGES)  */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch pt-4">
          {PRICING_CONTENT.plans.map((plan) => {
            const isPopular = plan.isPopular;

            return (
              <div
                key={plan.id}
                className="pricing-card-ticket relative flex flex-col filter drop-shadow-[0_12px_28px_rgba(0,0,0,0.06)] opacity-0 transition-transform duration-300 hover:-translate-y-1"
              >
                {/* TICKET BODY */}
                <div
                  className={`p-7 sm:p-8 md:p-9 flex-1 flex flex-col justify-between ${
                    isPopular ? "bg-[#E8181B] text-white" : "bg-white text-[#141415]"
                  }`}
                >
                  <div>
                    {/* TICKET TOP HEADER */}
                    <div className="flex items-center justify-between min-h-[26px]">
                      <span
                        className={`font-mono-receipt text-xs font-semibold tracking-wider uppercase ${
                          isPopular ? "text-white/90" : "text-gray-700"
                        }`}
                      >
                        {t(plan.titleKey)}
                      </span>

                      {isPopular && plan.badgeKey && (
                        <span className="px-3 py-1 rounded-full bg-[#141415] text-white text-[10px] font-mono-receipt font-bold tracking-wider uppercase shadow-xs">
                          {t(plan.badgeKey)}
                        </span>
                      )}
                    </div>

                    {/* PRICE BLOCK */}
                    <div
                      className={`font-display-condensed text-5xl sm:text-6xl font-black tracking-tight leading-none mt-5 mb-1 ${
                        isPopular ? "text-white" : "text-[#141415]"
                      }`}
                    >
                      {t(plan.priceKey)}
                    </div>

                    <div
                      className={`text-xs font-sans ${
                        isPopular ? "text-white/80" : "text-gray-500"
                      }`}
                    >
                      {t(plan.periodKey)}
                    </div>

                    <div
                      className={`text-xs font-medium mt-1 mb-6 ${
                        isPopular ? "text-white" : "text-[#141415]"
                      }`}
                    >
                      {t(plan.targetKey)}
                    </div>

                    {/* DOTTED DIVIDER LINE */}
                    <div
                      className={`border-b border-dotted ${
                        isPopular ? "border-white/35" : "border-gray-300"
                      } mb-6`}
                    />

                    {/* FEATURES LIST */}
                    <div className="space-y-3 font-sans text-xs sm:text-sm font-medium mb-8">
                      {plan.features.map((featKey, idx) => (
                        <div key={idx} className="flex items-start gap-2.5">
                          <span
                            className={`pricing-check-icon shrink-0 mt-0.5 text-xs font-bold ${
                              isPopular ? "text-white" : "text-[#141415]"
                            }`}
                          >
                            ✓
                          </span>
                          <span className={isPopular ? "text-white" : "text-[#141415]"}>
                            {t(featKey)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* BOTTOM PILL BUTTON */}
                  <div className="pt-2">
                    <Link
                      href={plan.ctaHref}
                      className={`w-full py-3.5 px-6 rounded-full font-medium text-xs sm:text-sm text-center transition-all duration-200 transform hover:scale-[1.01] active:scale-[0.98] block ${
                        isPopular
                          ? "bg-white hover:bg-gray-100 text-[#141415] font-bold shadow-md"
                          : "bg-[#141415] hover:bg-black text-white shadow-xs"
                      }`}
                    >
                      {t(plan.ctaKey)}
                    </Link>
                  </div>
                </div>

                {/* TICKET PERFORATED SAWTOOTH EDGE (BOTTOM) */}
                <div className="-mt-px">
                  <ZigzagEdge
                    fill={isPopular ? "#E8181B" : "#FFFFFF"}
                    position="bottom"
                    toothWidth={16}
                    toothHeight={9}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
