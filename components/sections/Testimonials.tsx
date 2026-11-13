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
  const [isPaused, setIsPaused] = useState(false);
  const isInView = useInView(sectionRef, { threshold: 0.2, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  // Autoplay 6s
  useEffect(() => {
    if (isPaused || prefersReduced) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % TESTIMONIALS_CONTENT.items.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPaused, prefersReduced]);

  // Anime.js v4 stars stagger animation on entrance
  useEffect(() => {
    if (!isInView || !sectionRef.current || prefersReduced) return;

    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      const stars = root.querySelectorAll(".testimonial-star");
      if (stars.length > 0) {
        animate(stars, {
          scale: [0, 1],
          opacity: [0, 1],
          duration: 400,
          delay: stagger(60, { start: 200 }),
          ease: "outBack(1.6)",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + TESTIMONIALS_CONTENT.items.length) % TESTIMONIALS_CONTENT.items.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % TESTIMONIALS_CONTENT.items.length);
  };

  return (
    <section
      ref={sectionRef}
      id="temoignages"
      className="py-24 relative overflow-hidden"
      style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* HEADER */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-mono-receipt tracking-wider uppercase"
            style={{
              borderColor: "var(--line)",
              backgroundColor: "var(--card)",
              color: "var(--text-soft)",
            }}
          >
            <span className="w-2 h-2 rounded-full bg-[#E8181B]" />
            <span>{t(TESTIMONIALS_CONTENT.badgeKey)}</span>
          </div>

          <h2 className="font-display-condensed text-4xl sm:text-6xl tracking-tight uppercase">
            {t(TESTIMONIALS_CONTENT.titleKey)}
          </h2>

          <p className="text-base sm:text-lg font-normal max-w-2xl mx-auto" style={{ color: "var(--text-soft)" }}>
            {t(TESTIMONIALS_CONTENT.subtitleKey)}
          </p>
        </div>

        {/* TESTIMONIALS TICKETS GRID / CAROUSEL */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch pt-2">
          {TESTIMONIALS_CONTENT.items.map((item, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <div
                key={item.id}
                className={`relative rounded-t-2xl border shadow-xl flex flex-col justify-between overflow-hidden transition-all duration-300 transform hover:rotate-0 hover:scale-[1.02] ${
                  isCurrent ? "ring-2 ring-[#E8181B]/40" : ""
                }`}
                style={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--line)",
                  transform: `rotate(${item.tiltDeg}deg)`,
                }}
              >
                <div className="p-6 sm:p-8 space-y-6">
                  {/* TOP HEADER */}
                  <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: "var(--line)" }}>
                    <div className="flex gap-1">
                      {[...Array(item.rating)].map((_, sIdx) => (
                        <span key={sIdx} className="testimonial-star text-[#FF5A2B] text-sm">
                          ★
                        </span>
                      ))}
                    </div>
                    <span className="font-mono-receipt text-[11px] text-[#E8181B] font-bold">
                      AVIS VÉRIFIÉ
                    </span>
                  </div>

                  {/* QUOTE */}
                  <blockquote className="font-sans text-sm sm:text-base italic leading-relaxed" style={{ color: "var(--text-soft)" }}>
                    {t(item.quoteKey)}
                  </blockquote>

                  {/* AUTHOR */}
                  <div className="pt-2 font-mono-receipt">
                    <div className="font-bold text-sm font-sans" style={{ color: "var(--text)" }}>
                      {t(item.nameKey)}
                    </div>
                    <div className="text-xs" style={{ color: "var(--muted)" }}>
                      {t(item.roleKey)}
                    </div>
                  </div>
                </div>

                {/* ZIGZAG TICKET BOTTOM */}
                <ZigzagEdge fill="var(--card)" position="bottom" />
              </div>
            );
          })}
        </div>

        {/* NAVIGATION CONTROLS */}
        <div className="flex items-center justify-center gap-6 mt-12">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Témoignage précédent"
            className="p-3 rounded-full border transition-all duration-150 hover:border-[#E8181B] hover:text-[#E8181B] cursor-pointer"
            style={{
              borderColor: "var(--line)",
              backgroundColor: "var(--card)",
              color: "var(--text)",
            }}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* DOTS */}
          <div className="flex items-center gap-2">
            {TESTIMONIALS_CONTENT.items.map((_, dotIdx) => (
              <button
                key={dotIdx}
                type="button"
                onClick={() => setActiveIndex(dotIdx)}
                aria-label={`Aller au témoignage ${dotIdx + 1}`}
                className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                  dotIdx === activeIndex ? "w-8 bg-[#E8181B]" : "w-2 bg-[#383840]"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Témoignage suivant"
            className="p-3 rounded-full border transition-all duration-150 hover:border-[#E8181B] hover:text-[#E8181B] cursor-pointer"
            style={{
              borderColor: "var(--line)",
              backgroundColor: "var(--card)",
              color: "var(--text)",
            }}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
