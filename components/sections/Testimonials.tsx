"use client";

import { useState, useEffect, useRef } from "react";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { TESTIMONIALS_CONTENT } from "@/content/landing";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import ZigzagEdge from "@/components/ui/ZigzagEdge";

export default function Testimonials() {
  const t = useTranslations("landing");
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const isInView = useInView(sectionRef, { threshold: 0.15, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  // Anime.js v4 entrance animation
  useEffect(() => {
    if (!isInView || !sectionRef.current || prefersReduced) return;

    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Cards entrance
      const cards = root.querySelectorAll(".testimonial-ticket-card");
      if (cards.length > 0) {
        animate(cards, {
          translateY: [40, 0],
          opacity: [0, 1],
          duration: 750,
          delay: stagger(120),
          ease: "outExpo",
        });
      }

      // 2. Stars stagger pop-in
      const starGroups = root.querySelectorAll(".testimonial-stars-group");
      if (starGroups.length > 0) {
        animate(starGroups, {
          scale: [0.85, 1],
          opacity: [0, 1],
          duration: 450,
          delay: stagger(100, { start: 200 }),
          ease: "outBack(1.4)",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? TESTIMONIALS_CONTENT.items.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === TESTIMONIALS_CONTENT.items.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <section
      ref={sectionRef}
      id="temoignages"
      className="py-20 lg:py-28 relative overflow-hidden transition-colors duration-300"
      style={{
        backgroundColor: "var(--bg)",
        color: "var(--text)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* ========================================================= */}
        {/* HEADER SECTION (TAG + TITLE + ARROW CONTROLS ON RIGHT)    */}
        {/* ========================================================= */}
        <div className="mb-12 sm:mb-16">
          {/* BADGE */}
          <div className="mb-4">
            <span
              className="inline-block px-3.5 py-1.5 rounded-full border text-[11px] font-mono-receipt tracking-wider uppercase transition-colors"
              style={{
                borderColor: "var(--line)",
                backgroundColor: "var(--card)",
                color: "var(--text-soft)",
              }}
            >
              {t(TESTIMONIALS_CONTENT.badgeKey)}
            </span>
          </div>

          {/* TITLE & CAROUSEL NAVIGATION CONTROLS */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <h2
              className="font-display-condensed text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight uppercase leading-[0.95] transition-colors"
              style={{ color: "var(--text)" }}
            >
              {t(TESTIMONIALS_CONTENT.titleKey)}
            </h2>

            {/* ARROWS (< and >) */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Témoignage précédent"
                className="w-11 h-11 rounded-full border flex items-center justify-center transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95"
                style={{
                  borderColor: "var(--line)",
                  backgroundColor: "var(--card)",
                  color: "var(--text)",
                }}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Témoignage suivant"
                className="w-11 h-11 rounded-full border flex items-center justify-center transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95"
                style={{
                  borderColor: "var(--line)",
                  backgroundColor: "var(--card)",
                  color: "var(--text)",
                }}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 3 TESTIMONIAL TICKETS GRID (AUTHENTIC PAPER RECEIPTS)     */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch pt-2">
          {TESTIMONIALS_CONTENT.items.map((item, idx) => {
            return (
              <div
                key={item.id}
                className="testimonial-ticket-card relative flex flex-col filter drop-shadow-[0_12px_28px_rgba(0,0,0,0.14)] dark:drop-shadow-[0_12px_28px_rgba(0,0,0,0.4)] opacity-0 transition-transform duration-300 hover:-translate-y-1"
                style={{
                  transform: `rotate(${item.tiltDeg}deg)`,
                }}
              >
                {/* TICKET BODY (Warm cream in dark mode, crisp paper in light mode) */}
                <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between bg-[#FAF5EE] dark:bg-[#FAF5EE] text-[#141415] rounded-t-sm">
                  <div>
                    {/* 5 RED STARS */}
                    <div className="testimonial-stars-group flex items-center gap-1 mb-5">
                      {[...Array(item.rating)].map((_, sIdx) => (
                        <span
                          key={sIdx}
                          className="text-[#E8181B] text-base leading-none select-none"
                        >
                          ★
                        </span>
                      ))}
                    </div>

                    {/* QUOTE TEXT */}
                    <p className="font-sans text-xs sm:text-sm font-normal text-[#141415] leading-relaxed">
                      {t(item.quoteKey)}
                    </p>
                  </div>

                  <div>
                    {/* DOTTED HORIZONTAL SEPARATOR */}
                    <div className="border-b border-dotted border-gray-300 my-6" />

                    {/* AUTHOR INFO WITH INITIALS AVATAR */}
                    <div className="flex items-center gap-3">
                      {/* Black Avatar Circle with Initials */}
                      <div className="w-10 h-10 rounded-full bg-[#141415] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs select-none">
                        {item.initials}
                      </div>

                      {/* Name & Role */}
                      <div className="text-left leading-tight">
                        <div className="font-bold text-xs sm:text-sm text-[#141415] font-sans">
                          {t(item.nameKey)}
                        </div>
                        <div className="text-[11px] sm:text-xs text-gray-500 font-sans mt-0.5">
                          {t(item.roleKey)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ZIGZAG SAWTOOTH BOTTOM EDGE */}
                <div className="-mt-px">
                  <ZigzagEdge
                    fill="#FAF5EE"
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
