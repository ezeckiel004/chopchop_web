"use client";

import { useEffect, useRef } from "react";
import { animate, createScope, stagger, svg } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function ContactHero() {
  const t = useTranslations("contact");
  const rootRef = useRef<HTMLDivElement>(null);
  const underlinePathRef = useRef<SVGPathElement>(null);
  const statusBadgeRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!rootRef.current || prefersReduced) return;
    const root = rootRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Badge pop-in
      const badge = root.querySelector(".contact-hero-badge");
      if (badge) {
        animate(badge, {
          scale: [0.85, 1],
          opacity: [0, 1],
          duration: 500,
          ease: "outBack(1.4)",
        });
      }

      // 2. Title lines masked reveal
      const titleLines = root.querySelectorAll(".title-word-inner");
      if (titleLines.length > 0) {
        animate(titleLines, {
          translateY: ["100%", "0%"],
          duration: 900,
          delay: stagger(100, { start: 100 }),
          ease: "outExpo",
        });
      }

      // 3. Orange/Red underline drawing with svg.createDrawable
      if (underlinePathRef.current) {
        try {
          const drawable = svg.createDrawable(underlinePathRef.current);
          animate(drawable, {
            draw: ["0 0", "0 1"],
            duration: 800,
            delay: 450,
            ease: "outExpo",
          });
        } catch {
          if (underlinePathRef.current) {
            underlinePathRef.current.style.opacity = "1";
          }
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

      // 5. Response status badge fade + pop
      if (statusBadgeRef.current) {
        animate(statusBadgeRef.current, {
          opacity: [0, 1],
          scale: [0.9, 1],
          duration: 600,
          delay: 500,
          ease: "outBack(1.2)",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [prefersReduced]);

  return (
    <section
      ref={rootRef}
      className="pt-28 sm:pt-32 pb-8 sm:pb-12 text-center relative z-10 px-4 sm:px-6"
    >
      <div className="max-w-3xl mx-auto">
        {/* TOP BADGE: CONTACT */}
        <div className="inline-block mb-4">
          <div className="contact-hero-badge inline-flex items-center px-4 py-1.5 rounded-full border text-xs font-mono-receipt font-bold uppercase tracking-widest bg-[rgba(232,24,27,0.06)] border-[#E8181B]/30 text-[#E8181B] shadow-xs">
            {t("badge") || "CONTACT"}
          </div>
        </div>

        {/* HEADLINE: PARLONS ENSEMBLE */}
        <h1 className="font-display-condensed text-5xl sm:text-7xl lg:text-8xl font-black uppercase tracking-tight leading-[0.92] mb-6 text-[var(--text)] transition-colors duration-300">
          <span className="inline-block overflow-hidden mr-3 pb-1">
            <span className="title-word-inner inline-block text-[var(--text)]">
              {t("title_part1") || "PARLONS"}
            </span>
          </span>
          <span className="relative inline-block overflow-visible pb-1">
            <span className="inline-block overflow-hidden">
              <span className="title-word-inner inline-block text-[#E8181B]">
                {t("title_part2") || "ENSEMBLE"}
              </span>
            </span>
            {/* Hand-drawn curved underline brush */}
            <svg
              className="absolute -bottom-2 sm:-bottom-3 left-0 w-full h-3 sm:h-4 overflow-visible pointer-events-none"
              viewBox="0 0 260 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                ref={underlinePathRef}
                d="M3 11C60 4 170 3 257 12"
                stroke="#E8181B"
                strokeWidth="4"
                strokeLinecap="round"
                style={{ opacity: prefersReduced ? 1 : 0 }}
              />
            </svg>
          </span>
        </h1>

        {/* SUBTITLE */}
        <p className="hero-subtitle text-base sm:text-lg text-[var(--text-soft)] font-medium leading-relaxed max-w-xl mx-auto mb-6 whitespace-pre-line">
          {t("subtitle") ||
            "Une question, un partenariat ou une demande de support ?\nOn vous répond en moins de 24 h."}
        </p>

        {/* STATUS BADGE: RÉPONSE EN MOINS DE 24 H */}
        <div className="flex justify-center">
          <div
            ref={statusBadgeRef}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border font-mono-receipt text-xs font-bold uppercase tracking-wider bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 shadow-xs"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>{t("status_badge") || "RÉPONSE EN MOINS DE 24 H"}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
