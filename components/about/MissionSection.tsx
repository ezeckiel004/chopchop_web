"use client";

import { useEffect, useRef } from "react";
import { animate, createScope, stagger, svg } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import PhotoFrame from "./PhotoFrame";

export default function MissionSection() {
  const t = useTranslations("about");
  const sectionRef = useRef<HTMLElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const underlinePathRef = useRef<SVGPathElement>(null);
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const isInView = useInView(sectionRef, { threshold: 0.15, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!sectionRef.current || !isInView || prefersReduced) return;
    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Badge pop-in
      if (badgeRef.current) {
        animate(badgeRef.current, {
          scale: [0.85, 1],
          opacity: [0, 1],
          duration: 500,
          ease: "outBack(1.4)",
        });
      }

      // 2. Title lines masked reveal
      const titleLines = root.querySelectorAll(".mission-title-line");
      if (titleLines.length > 0) {
        animate(titleLines, {
          translateY: ["100%", "0%"],
          duration: 900,
          delay: stagger(120, { start: 150 }),
          ease: "outExpo",
        });
      }

      // 3. Red underline drawing with svg.createDrawable
      if (underlinePathRef.current) {
        try {
          const drawable = svg.createDrawable(underlinePathRef.current);
          animate(drawable, {
            draw: ["0 0", "0 1"],
            duration: 750,
            delay: 500,
            ease: "outExpo",
          });
        } catch {
          underlinePathRef.current.style.opacity = "1";
        }
      }

      // 4. Paragraph fade + translateY
      if (paragraphRef.current) {
        animate(paragraphRef.current, {
          opacity: [0, 1],
          translateY: [20, 0],
          duration: 700,
          delay: 450,
          ease: "outQuad",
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left Column: Mission text & title */}
        <div className="lg:col-span-6 space-y-6">
          {/* Badge */}
          <div ref={badgeRef} className="inline-block opacity-0">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#E8181B]/30 bg-[#E8181B]/10 text-[#E8181B] font-mono-receipt text-xs font-bold uppercase tracking-wider">
              {t("missionBadge") || "NOTRE MISSION"}
            </div>
          </div>

          {/* 3-line Masked Title */}
          <h2 className="font-display-condensed text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight text-[#1A1410] dark:text-white leading-[0.92]">
            <span className="block overflow-hidden">
              <span className="mission-title-line block">
                {t("mission_line1") || "CONNECTER CHAQUE"}
              </span>
            </span>
            <span className="block overflow-hidden">
              <span className="mission-title-line block">
                {t("mission_line2") || "RESTAURANT À SES"}
              </span>
            </span>
            <span className="block overflow-hidden">
              <span className="mission-title-line relative inline-block text-[#E8181B]">
                {t("mission_highlight") || "CLIENTS."}
                {/* Hand-drawn energetic red underline */}
                <svg
                  className="absolute -bottom-2 left-0 w-full h-3 overflow-visible pointer-events-none"
                  viewBox="0 0 200 12"
                  fill="none"
                >
                  <path
                    ref={underlinePathRef}
                    d="M 2 8 C 50 2, 150 2, 198 6"
                    stroke="#E8181B"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </span>
          </h2>

          {/* Description */}
          <p
            ref={paragraphRef}
            className="text-base sm:text-lg text-[#56463C] dark:text-[#DEDEE4] font-medium leading-relaxed max-w-xl opacity-0"
          >
            {t("missionDescription") ||
              "ChopChop est une plateforme SaaS multi-restaurants pensée pour l'Afrique. Nous donnons aux restaurateurs les outils numériques pour gérer leur activité en ligne, et aux clients une expérience de commande moderne et fluide."}
          </p>
        </div>

        {/* Right Column: Photo Frame with overlapping Network Ticket */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <PhotoFrame />
        </div>
      </div>
    </section>
  );
}
