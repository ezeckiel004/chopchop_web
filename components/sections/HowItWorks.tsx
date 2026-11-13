"use client";

import { useEffect, useRef } from "react";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { HOW_IT_WORKS_CONTENT } from "@/content/landing";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import ZigzagEdge from "@/components/ui/ZigzagEdge";

export default function HowItWorks() {
  const t = useTranslations("landing");
  const sectionRef = useRef<HTMLElement>(null);
  const ticket1Ref = useRef<HTMLDivElement>(null);
  const ticket2Ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { threshold: 0.2, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || !sectionRef.current || prefersReduced) return;

    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Entrance of the 2 tickets: translateY [60,0], rotate [-2, 0] and [2, 0]
      if (ticket1Ref.current) {
        animate(ticket1Ref.current, {
          translateY: [60, 0],
          rotate: [-2, 0],
          opacity: [0, 1],
          duration: 700,
          ease: "outExpo",
        });
      }

      if (ticket2Ref.current) {
        animate(ticket2Ref.current, {
          translateY: [60, 0],
          rotate: [2, 0],
          opacity: [0, 1],
          duration: 700,
          delay: 150,
          ease: "outExpo",
        });
      }

      // 2. Dotted lines drawn from left to right (scaleX [0, 1], transformOrigin 'left')
      const dottedLines = root.querySelectorAll(".dotted-connector");
      if (dottedLines.length > 0) {
        animate(dottedLines, {
          scaleX: [0, 1],
          duration: 600,
          delay: stagger(120, { start: 400 }),
          ease: "outQuart",
        });
      }

      // 3. Step numbers sequential fade/scale
      const stepBadges = root.querySelectorAll(".step-number-badge");
      if (stepBadges.length > 0) {
        animate(stepBadges, {
          scale: [0.7, 1],
          opacity: [0, 1],
          duration: 400,
          delay: stagger(100, { start: 300 }),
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
      className="py-24 relative overflow-hidden"
      style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* SECTION HEADER */}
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
            <span>{t(HOW_IT_WORKS_CONTENT.badgeKey)}</span>
          </div>

          <h2 className="font-display-condensed text-4xl sm:text-6xl tracking-tight uppercase">
            {t(HOW_IT_WORKS_CONTENT.titleKey)}
          </h2>

          <p className="text-base sm:text-lg font-normal max-w-2xl mx-auto" style={{ color: "var(--text-soft)" }}>
            {t(HOW_IT_WORKS_CONTENT.subtitleKey)}
          </p>
        </div>

        {/* 2 TICKETS GRID (GOURMANDS & RESTAURANTS) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* TICKET 1: POUR LES GOURMANDS */}
          <div
            ref={ticket1Ref}
            className="relative rounded-t-2xl shadow-xl border overflow-hidden opacity-0"
            style={{
              backgroundColor: "var(--card)",
              borderColor: "var(--line)",
            }}
          >
            {/* TICKET HEADER */}
            <div className="p-6 sm:p-8 border-b" style={{ borderColor: "var(--line)" }}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono-receipt text-xs tracking-wider text-[#FF5A2B] font-bold">
                  {t(HOW_IT_WORKS_CONTENT.clients.ticketTagKey)}
                </span>
                <span className="w-2 h-2 rounded-full bg-[#E8181B]" />
              </div>
              <h3 className="font-display-condensed text-3xl font-bold tracking-tight uppercase">
                {t(HOW_IT_WORKS_CONTENT.clients.tabKey)}
              </h3>
            </div>

            {/* TICKET BODY: STEPS */}
            <div className="p-6 sm:p-8 space-y-8 font-mono-receipt">
              {HOW_IT_WORKS_CONTENT.clients.steps.map((step, idx) => (
                <div key={idx} className="group relative">
                  <div className="flex items-start gap-4">
                    <div className="step-number-badge shrink-0 w-12 h-12 rounded-xl bg-[#E8181B]/10 border border-[#E8181B]/30 flex items-center justify-center text-lg font-bold text-[#E8181B] transition-transform duration-200 group-hover:translate-x-1.5 group-hover:text-[#FF5A2B]">
                      {step.number}
                    </div>
                    <div className="flex-1 space-y-1">
                      <h4 className="text-base font-bold font-sans tracking-tight" style={{ color: "var(--text)" }}>
                        {t(step.titleKey)}
                      </h4>
                      <p className="text-xs font-sans leading-relaxed" style={{ color: "var(--text-soft)" }}>
                        {t(step.descKey)}
                      </p>
                    </div>
                  </div>

                  {idx < HOW_IT_WORKS_CONTENT.clients.steps.length - 1 && (
                    <div
                      className="dotted-connector ml-6 mt-4 w-4/5 h-[1px] border-b border-dashed origin-left"
                      style={{ borderColor: "var(--line)" }}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* ZIGZAG EDGE */}
            <ZigzagEdge fill="var(--card)" position="bottom" />
          </div>

          {/* TICKET 2: POUR LES RESTAURATEURS */}
          <div
            ref={ticket2Ref}
            className="relative rounded-t-2xl shadow-xl border overflow-hidden opacity-0"
            style={{
              backgroundColor: "var(--card)",
              borderColor: "var(--line)",
            }}
          >
            {/* TICKET HEADER */}
            <div className="p-6 sm:p-8 border-b" style={{ borderColor: "var(--line)" }}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono-receipt text-xs tracking-wider text-[#FF5A2B] font-bold">
                  {t(HOW_IT_WORKS_CONTENT.restaurants.ticketTagKey)}
                </span>
                <span className="w-2 h-2 rounded-full bg-[#E8181B]" />
              </div>
              <h3 className="font-display-condensed text-3xl font-bold tracking-tight uppercase">
                {t(HOW_IT_WORKS_CONTENT.restaurants.tabKey)}
              </h3>
            </div>

            {/* TICKET BODY: STEPS */}
            <div className="p-6 sm:p-8 space-y-8 font-mono-receipt">
              {HOW_IT_WORKS_CONTENT.restaurants.steps.map((step, idx) => (
                <div key={idx} className="group relative">
                  <div className="flex items-start gap-4">
                    <div className="step-number-badge shrink-0 w-12 h-12 rounded-xl bg-[#E8181B]/10 border border-[#E8181B]/30 flex items-center justify-center text-lg font-bold text-[#E8181B] transition-transform duration-200 group-hover:translate-x-1.5 group-hover:text-[#FF5A2B]">
                      {step.number}
                    </div>
                    <div className="flex-1 space-y-1">
                      <h4 className="text-base font-bold font-sans tracking-tight" style={{ color: "var(--text)" }}>
                        {t(step.titleKey)}
                      </h4>
                      <p className="text-xs font-sans leading-relaxed" style={{ color: "var(--text-soft)" }}>
                        {t(step.descKey)}
                      </p>
                    </div>
                  </div>

                  {idx < HOW_IT_WORKS_CONTENT.restaurants.steps.length - 1 && (
                    <div
                      className="dotted-connector ml-6 mt-4 w-4/5 h-[1px] border-b border-dashed origin-left"
                      style={{ borderColor: "var(--line)" }}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* ZIGZAG EDGE */}
            <ZigzagEdge fill="var(--card)" position="bottom" />
          </div>
        </div>
      </div>
    </section>
  );
}
