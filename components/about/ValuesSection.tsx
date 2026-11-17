"use client";

import { useEffect, useRef } from "react";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { ABOUT_VALUES } from "@/content/about";
import ValueTicket from "./ValueTicket";

export default function ValuesSection() {
  const t = useTranslations("about");
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { threshold: 0.15, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!sectionRef.current || !isInView || prefersReduced) return;
    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // Title lines masked reveal
      const titleWords = root.querySelectorAll(".values-title-word");
      if (titleWords.length > 0) {
        animate(titleWords, {
          translateY: ["100%", "0%"],
          duration: 850,
          delay: stagger(100, { start: 100 }),
          ease: "outExpo",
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
      className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
    >
      {/* Header Tag & Title */}
      <div className="mb-12 sm:mb-16">
        <div className="font-mono-receipt text-xs sm:text-sm font-bold tracking-wider text-[#E8181B] uppercase mb-2">
          {t("values_tag") || "// NOS VALEURS"}
        </div>

        <h2 className="font-display-condensed text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight text-[#1A1410] dark:text-white leading-[0.92]">
          <span className="block overflow-hidden">
            <span className="values-title-word block">
              {t("values_title") || "CE QUI NOUS FAIT AVANCER."}
            </span>
          </span>
        </h2>
      </div>

      {/* Grid of 4 Tickets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-6 lg:gap-6">
        {ABOUT_VALUES.map((val, idx) => (
          <ValueTicket
            key={val.id}
            value={val}
            index={idx}
            isInView={isInView}
          />
        ))}
      </div>
    </section>
  );
}
