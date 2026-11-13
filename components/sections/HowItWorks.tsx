"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { HOW_IT_WORKS_CONTENT } from "@/content/landing";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function HowItWorks() {
  const t = useTranslations("landing");
  const sectionRef = useRef<HTMLElement>(null);
  const ticket1Ref = useRef<HTMLDivElement>(null);
  const ticket2Ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { threshold: 0.15, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || !sectionRef.current || prefersReduced) return;

    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Entrance of the 2 cards: translateY [50, 0], subtle rotation redress
      if (ticket1Ref.current) {
        animate(ticket1Ref.current, {
          translateY: [50, 0],
          rotate: [-1.5, 0],
          opacity: [0, 1],
          duration: 700,
          ease: "outExpo",
        });
      }

      if (ticket2Ref.current) {
        animate(ticket2Ref.current, {
          translateY: [50, 0],
          rotate: [1.5, 0],
          opacity: [0, 1],
          duration: 700,
          delay: 140,
          ease: "outExpo",
        });
      }

      // 2. Dotted divider lines expanding from left to right
      const dottedLines = root.querySelectorAll(".dotted-connector");
      if (dottedLines.length > 0) {
        animate(dottedLines, {
          scaleX: [0, 1],
          duration: 650,
          delay: stagger(100, { start: 350 }),
          ease: "outQuart",
        });
      }

      // 3. Step numbers pop-in
      const stepNumbers = root.querySelectorAll(".step-number");
      if (stepNumbers.length > 0) {
        animate(stepNumbers, {
          scale: [0.75, 1],
          opacity: [0, 1],
          duration: 450,
          delay: stagger(90, { start: 250 }),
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
      id="comment-ca-marche"
      className="py-20 sm:py-28 relative overflow-hidden transition-colors"
      style={{
        backgroundColor: "var(--bg)",
        color: "var(--text)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* ========================================================= */}
        {/* SECTION HEADER (LEFT-ALIGNED, EXACTLY AS IN 2ND.PNG)      */}
        {/* ========================================================= */}
        <div className="max-w-3xl mb-12 sm:mb-16">
          <span className="block font-mono-receipt text-xs sm:text-sm font-bold tracking-wider text-[#E8181B] uppercase mb-3">
            {t(HOW_IT_WORKS_CONTENT.badgeKey)}
          </span>

          <h2
            className="font-display-condensed text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[0.92] uppercase mb-4"
            style={{ color: "var(--text)" }}
          >
            {t(HOW_IT_WORKS_CONTENT.titleKey)}
          </h2>

          <p
            className="text-sm sm:text-base font-normal leading-relaxed max-w-2xl"
            style={{ color: "var(--text-soft)" }}
          >
            {t(HOW_IT_WORKS_CONTENT.subtitleKey)}
          </p>
        </div>

        {/* ========================================================= */}
        {/* 2 CARDS GRID (GOURMANDS & RESTAURANTS - DISTINCT COLORS)  */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-stretch">
          {/* ======================================================= */}
          {/* CARD 1: POUR LES GOURMANDS (CREAM PAPER CARD)           */}
          {/* ======================================================= */}
          <div
            ref={ticket1Ref}
            className="rounded-[32px] sm:rounded-[36px] p-8 sm:p-10 md:p-12 flex flex-col justify-between shadow-xl transition-all duration-300"
            style={{
              backgroundColor: "#FAF3E7",
              border: "1px solid #EBDDCB",
              color: "#1A1410",
            }}
          >
            <div>
              {/* TAG: // CLIENTS */}
              <span className="font-mono-receipt text-xs font-bold tracking-wider text-[#E8181B] uppercase block mb-3">
                {t(HOW_IT_WORKS_CONTENT.clients.ticketTagKey)}
              </span>

              {/* CARD TITLE */}
              <h3 className="font-display-condensed text-4xl sm:text-5xl font-black tracking-tight uppercase text-[#1A1410] mb-8 sm:mb-10">
                {t(HOW_IT_WORKS_CONTENT.clients.tabKey)}
              </h3>

              {/* STEPS LIST */}
              <div className="space-y-6 sm:space-y-7">
                {HOW_IT_WORKS_CONTENT.clients.steps.map((step, idx) => (
                  <div key={idx} className="group">
                    <div className="flex items-start gap-5 sm:gap-6">
                      <span className="step-number font-display-condensed text-4xl sm:text-5xl font-black text-[#E8181B] leading-none shrink-0 w-12 sm:w-14 transition-transform duration-200 group-hover:translate-x-1.5 select-none">
                        {step.number}
                      </span>
                      <div className="flex-1 pt-0.5">
                        <h4 className="font-bold text-base sm:text-lg text-[#1A1410] leading-snug">
                          {t(step.titleKey)}
                        </h4>
                        <p className="text-xs sm:text-sm text-[#56463C] mt-1.5 leading-relaxed font-normal">
                          {t(step.descKey)}
                        </p>
                      </div>
                    </div>

                    {/* DOTTED DIVIDER LINE */}
                    {idx < HOW_IT_WORKS_CONTENT.clients.steps.length - 1 && (
                      <div
                        className="dotted-connector mt-6 sm:mt-7 border-b border-dotted border-[#D7C8B9] origin-left"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* CTA BUTTON */}
            <div className="pt-8 sm:pt-10">
              <Link
                href={HOW_IT_WORKS_CONTENT.clients.ctaHref}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full font-bold text-sm tracking-wide text-white bg-[#E8181B] shadow-lg shadow-[#E8181B]/25 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
              >
                <span>{t(HOW_IT_WORKS_CONTENT.clients.ctaKey)}</span>
              </Link>
            </div>
          </div>

          {/* ======================================================= */}
          {/* CARD 2: POUR LES RESTAURANTS (DARK CHARCOAL CARD)       */}
          {/* ======================================================= */}
          <div
            ref={ticket2Ref}
            className="rounded-[32px] sm:rounded-[36px] p-8 sm:p-10 md:p-12 flex flex-col justify-between shadow-xl transition-all duration-300"
            style={{
              backgroundColor: "#1E1E21",
              border: "1px solid #383840",
              color: "#FFFFFF",
            }}
          >
            <div>
              {/* TAG: // PARTENAIRES */}
              <span className="font-mono-receipt text-xs font-bold tracking-wider text-[#FF5A2B] uppercase block mb-3">
                {t(HOW_IT_WORKS_CONTENT.restaurants.ticketTagKey)}
              </span>

              {/* CARD TITLE */}
              <h3 className="font-display-condensed text-4xl sm:text-5xl font-black tracking-tight uppercase text-white mb-8 sm:mb-10">
                {t(HOW_IT_WORKS_CONTENT.restaurants.tabKey)}
              </h3>

              {/* STEPS LIST */}
              <div className="space-y-6 sm:space-y-7">
                {HOW_IT_WORKS_CONTENT.restaurants.steps.map((step, idx) => (
                  <div key={idx} className="group">
                    <div className="flex items-start gap-5 sm:gap-6">
                      <span className="step-number font-display-condensed text-4xl sm:text-5xl font-black text-[#FF5A2B] leading-none shrink-0 w-12 sm:w-14 transition-transform duration-200 group-hover:translate-x-1.5 select-none">
                        {step.number}
                      </span>
                      <div className="flex-1 pt-0.5">
                        <h4 className="font-bold text-base sm:text-lg text-white leading-snug">
                          {t(step.titleKey)}
                        </h4>
                        <p className="text-xs sm:text-sm text-[#9E9EA6] mt-1.5 leading-relaxed font-normal">
                          {t(step.descKey)}
                        </p>
                      </div>
                    </div>

                    {/* DOTTED DIVIDER LINE */}
                    {idx < HOW_IT_WORKS_CONTENT.restaurants.steps.length - 1 && (
                      <div
                        className="dotted-connector mt-6 sm:mt-7 border-b border-dotted border-[#383840] origin-left"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* CTA BUTTON */}
            <div className="pt-8 sm:pt-10">
              <Link
                href={HOW_IT_WORKS_CONTENT.restaurants.ctaHref}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full font-black text-sm tracking-wide text-[#1A1410] bg-[#FF5A2B] shadow-lg shadow-[#FF5A2B]/25 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
              >
                <span>{t(HOW_IT_WORKS_CONTENT.restaurants.ctaKey)}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
