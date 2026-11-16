"use client";

import { useEffect, useRef } from "react";
import { animate, createScope, stagger, svg } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function RestaurantsHero() {
  const t = useTranslations("restaurants");
  const rootRef = useRef<HTMLElement>(null);
  const underlinePathRef = useRef<SVGPathElement>(null);
  const isInView = useInView(rootRef, { threshold: 0.15, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || !rootRef.current || prefersReduced) return;

    const root = rootRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Badge pop-in
      const badge = root.querySelector(".hero-badge");
      if (badge) {
        animate(badge, {
          scale: [0.85, 1],
          opacity: [0, 1],
          duration: 600,
          ease: "outBack(1.4)",
        });
      }

      // 2. Title lines masked reveal
      const titleLines = root.querySelectorAll(".title-line-inner");
      if (titleLines.length > 0) {
        animate(titleLines, {
          translateY: ["100%", "0%"],
          duration: 900,
          delay: stagger(120, { start: 100 }),
          ease: "outExpo",
        });
      }

      // 3. Orange underline drawing with svg.createDrawable
      if (underlinePathRef.current) {
        try {
          const drawable = svg.createDrawable(underlinePathRef.current);
          animate(drawable, {
            draw: ["0 0", "0 1"],
            duration: 700,
            delay: 450,
            ease: "outExpo",
          });
        } catch (e) {
          // fallback if path already drawn
          underlinePathRef.current.style.opacity = "1";
        }
      }

      // 4. Subtitle fade & translateY
      const subtitle = root.querySelector(".hero-subtitle");
      if (subtitle) {
        animate(subtitle, {
          opacity: [0, 1],
          translateY: [16, 0],
          duration: 700,
          delay: 350,
          ease: "outQuad",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  return (
    <section ref={rootRef} className="pt-28 sm:pt-32 pb-8 sm:pb-12 text-center relative z-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* PASTILLE RÉSEAU */}
        <div className="inline-block mb-4">
          <div className="hero-badge inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs sm:text-sm font-mono-receipt font-bold uppercase tracking-wider bg-[#E8181B]/10 border-[#E8181B]/30 text-[#E8181B] shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#E8181B] animate-pulse" />
            <span>{t("heroBadge") || "RÉSEAU MULTI-PAYS CHOPCHOP"}</span>
          </div>
        </div>

        {/* TITRE MASQUÉ AVEC SOULIGNEMENT ORANGE */}
        <h1 className="font-display-condensed text-5xl sm:text-7xl lg:text-8xl font-black uppercase tracking-tight leading-[0.92] mb-6">
          <span className="inline-block overflow-hidden pb-1">
            <span className="title-line-inner inline-block text-[#141415] dark:text-white transition-colors duration-300">
              {t("heroTitlePart1") || "NOS RESTAURANTS"}
            </span>
          </span>{" "}
          <span className="relative inline-block overflow-visible">
            <span className="inline-block overflow-hidden pb-1">
              <span className="title-line-inner inline-block text-[#E8181B]">
                {t("heroTitlePart2") || "PARTENAIRES"}
              </span>
            </span>

            {/* DOODLE BRUSH UNDERLINE */}
            <svg
              className="absolute -bottom-2 sm:-bottom-3 left-0 w-full h-4 sm:h-5 pointer-events-none overflow-visible"
              viewBox="0 0 320 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                ref={underlinePathRef}
                d="M 5 14 Q 80 4, 160 12 T 315 8"
                stroke="#FF5A2B"
                strokeWidth="4.5"
                strokeLinecap="round"
                className="drop-shadow-xs"
              />
            </svg>
          </span>
        </h1>

        {/* SOUS-TITRE */}
        <p className="hero-subtitle text-base sm:text-lg font-normal leading-relaxed max-w-2xl mx-auto text-[#56463C] dark:text-[#DEDEE4] transition-colors duration-300">
          {t("heroSubtitle") ||
            "Trouvez les meilleurs restaurants près de vous et commandez en ligne, en livraison ou à emporter."}
        </p>
      </div>
    </section>
  );
}
