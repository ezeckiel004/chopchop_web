"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { animate, createScope, stagger, utils } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { ABOUT_CONTENT } from "@/content/landing";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function About() {
  const t = useTranslations("landing");
  const sectionRef = useRef<HTMLElement>(null);
  const baguetteRef = useRef<HTMLDivElement>(null);
  const statCounter1Ref = useRef<HTMLDivElement>(null);
  const statCounter2Ref = useRef<HTMLDivElement>(null);
  const statCounter3Ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { threshold: 0.15, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || !sectionRef.current || prefersReduced) return;

    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Line-by-line title reveal
      const spans = root.querySelectorAll(".about-title-line span");
      if (spans.length > 0) {
        animate(spans, {
          translateY: ["100%", "0%"],
          duration: 900,
          ease: "outExpo",
          delay: stagger(100),
        });
      }

      // 2. Baguette on tablet entrance: translateX [100, 0], rotate [-8, -3.5], then gentle rocking loop
      if (baguetteRef.current) {
        const el = baguetteRef.current;
        animate(el, {
          translateX: [100, 0],
          rotate: [-8, -3.5],
          opacity: [0, 1],
          duration: 900,
          ease: "outExpo",
          onComplete: () => {
            animate(el, {
              rotate: [-4.5, -2.5],
              translateY: [-6, 6],
              alternate: true,
              loop: true,
              duration: 6000,
              ease: "inOutSine",
            });
          },
        });
      }

      // 3. Concentric circles watermark pulsation
      const circles = root.querySelectorAll(".watermark-circle");
      if (circles.length > 0) {
        animate(circles, {
          scale: [1, 1.06],
          opacity: [0.12, 0.28],
          alternate: true,
          loop: true,
          duration: 6000,
          ease: "inOutSine",
          delay: stagger(300),
        });
      }

      // 4. Stat counters (1.5s, once)
      if (statCounter1Ref.current) {
        const proxy1 = { val: 0 };
        animate(proxy1, {
          val: 4,
          duration: 1400,
          ease: "outExpo",
          onUpdate: () => {
            if (statCounter1Ref.current) {
              statCounter1Ref.current.textContent = `2-${utils.round(proxy1.val, 0)} %`;
            }
          },
        });
      }

      if (statCounter2Ref.current) {
        const proxy2 = { val: 0 };
        animate(proxy2, {
          val: 15,
          duration: 1500,
          ease: "outExpo",
          onUpdate: () => {
            if (statCounter2Ref.current) {
              statCounter2Ref.current.textContent = `< ${utils.round(proxy2.val, 0)} min`;
            }
          },
        });
      }

      if (statCounter3Ref.current) {
        const proxy3 = { val: 1000 };
        animate(proxy3, {
          val: 0,
          duration: 1500,
          ease: "outExpo",
          onUpdate: () => {
            if (statCounter3Ref.current) {
              statCounter3Ref.current.textContent = `${utils.round(proxy3.val, 0)} F`;
            }
          },
        });
      }

      // Stat cards pop-in entrance
      const cards = root.querySelectorAll(".stat-card");
      if (cards.length > 0) {
        animate(cards, {
          translateY: [30, 0],
          opacity: [0, 1],
          duration: 600,
          ease: "outExpo",
          delay: stagger(80, { start: 300 }),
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
      id="a-propos"
      className="relative py-20 sm:py-28 bg-[#E8181B] text-white overflow-hidden select-none"
    >
      {/* ========================================================= */}
      {/* CONCENTRIC WATERMARK CIRCLES IN BACKGROUND (TOP-RIGHT)    */}
      {/* ========================================================= */}
      <div
        className="absolute top-1/2 -translate-y-1/2 -right-40 sm:-right-20 w-[900px] h-[900px] pointer-events-none select-none flex items-center justify-center"
        aria-hidden="true"
      >
        <div className="watermark-circle absolute w-[340px] h-[340px] rounded-full border border-white/15" />
        <div className="watermark-circle absolute w-[560px] h-[560px] rounded-full border border-white/12" />
        <div className="watermark-circle absolute w-[780px] h-[780px] rounded-full border border-white/10" />
        <div className="watermark-circle absolute w-[1000px] h-[1000px] rounded-full border border-white/8" />
        <div className="watermark-circle absolute w-[1240px] h-[1240px] rounded-full border border-white/5" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* ========================================================= */}
        {/* TOP ROW: TITLE & PARAGRAPH (LEFT) + TABLET MOCKUP (RIGHT) */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* LEFT: BADGE, 4-LINE HEADLINE, PARAGRAPH */}
          <div className="lg:col-span-7 flex flex-col items-start space-y-6">
            {/* BADGE: À PROPOS DE CHOPCHOP */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/20 border border-white/20 text-xs font-mono-receipt font-bold tracking-wider uppercase text-white shadow-xs">
              <span>{t(ABOUT_CONTENT.badgeKey)}</span>
            </div>

            {/* 4-LINE MASKED TITLE (LINE 4 IS BLACK '#141415' AS IN 3RD.PNG) */}
            <h2 className="font-display-condensed text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-black tracking-tight leading-[0.90] uppercase text-left">
              <span className="block overflow-hidden about-title-line">
                <span className="inline-block transform text-white">
                  {t(ABOUT_CONTENT.line1Key)}
                </span>
              </span>
              <span className="block overflow-hidden about-title-line">
                <span className="inline-block transform text-white">
                  {t(ABOUT_CONTENT.line2Key)}
                </span>
              </span>
              <span className="block overflow-hidden about-title-line">
                <span className="inline-block transform text-white">
                  {t(ABOUT_CONTENT.line3Key)}
                </span>
              </span>
              <span className="block overflow-hidden about-title-line">
                <span className="inline-block transform text-[#141415]">
                  {t(ABOUT_CONTENT.line4Key)}
                </span>
              </span>
            </h2>

            {/* PARAGRAPH */}
            <p className="text-base sm:text-lg text-white font-normal leading-relaxed max-w-xl text-left">
              {t(ABOUT_CONTENT.paragraphs[0])}
            </p>
          </div>

          {/* RIGHT: TABLET MOCKUP WITH BAGUETTE SANDWICH */}
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[320px] sm:min-h-[400px]">
            <div
              ref={baguetteRef}
              className="relative w-full max-w-[480px] lg:max-w-[540px] aspect-[16/10.5] rounded-[34px] sm:rounded-[42px] bg-[#141415] p-3 sm:p-4 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.6)] border border-black/40 transform -rotate-3.5 opacity-0 select-none"
            >
              <div className="w-full h-full bg-white rounded-[24px] sm:rounded-[30px] overflow-hidden relative flex items-center justify-center p-4 sm:p-6 shadow-inner">
                <Image
                  src="/submarine_sandwich.jpg"
                  alt="ChopChop Baguette Fraîche"
                  fill
                  className="object-contain p-2 sm:p-4"
                  sizes="(max-width: 1024px) 480px, 540px"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* BOTTOM ROW: 4 METRIC CARDS SPANNING FULL WIDTH            */}
        {/* ========================================================= */}
        <div className="mt-14 sm:mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* CARD 1: 2-4 % */}
          <div className="stat-card p-6 sm:p-7 rounded-[24px] sm:rounded-[28px] bg-black/15 border border-white/20 flex flex-col justify-between transition-all duration-300 hover:bg-black/20 hover:scale-[1.02]">
            <div
              ref={statCounter1Ref}
              className="font-display-condensed font-black text-4xl sm:text-5xl lg:text-[3.25rem] text-white tracking-tight leading-none"
            >
              {t(ABOUT_CONTENT.stats[0].valueKey)}
            </div>
            <p className="text-xs sm:text-[13px] text-white/90 mt-3 font-normal leading-relaxed">
              {t(ABOUT_CONTENT.stats[0].labelKey)}
            </p>
          </div>

          {/* CARD 2: < 15 min */}
          <div className="stat-card p-6 sm:p-7 rounded-[24px] sm:rounded-[28px] bg-black/15 border border-white/20 flex flex-col justify-between transition-all duration-300 hover:bg-black/20 hover:scale-[1.02]">
            <div
              ref={statCounter2Ref}
              className="font-display-condensed font-black text-4xl sm:text-5xl lg:text-[3.25rem] text-white tracking-tight leading-none"
            >
              {t(ABOUT_CONTENT.stats[1].valueKey)}
            </div>
            <p className="text-xs sm:text-[13px] text-white/90 mt-3 font-normal leading-relaxed">
              {t(ABOUT_CONTENT.stats[1].labelKey)}
            </p>
          </div>

          {/* CARD 3: 0 F */}
          <div className="stat-card p-6 sm:p-7 rounded-[24px] sm:rounded-[28px] bg-black/15 border border-white/20 flex flex-col justify-between transition-all duration-300 hover:bg-black/20 hover:scale-[1.02]">
            <div
              ref={statCounter3Ref}
              className="font-display-condensed font-black text-4xl sm:text-5xl lg:text-[3.25rem] text-white tracking-tight leading-none"
            >
              {t(ABOUT_CONTENT.stats[2].valueKey)}
            </div>
            <p className="text-xs sm:text-[13px] text-white/90 mt-3 font-normal leading-relaxed">
              {t(ABOUT_CONTENT.stats[2].labelKey)}
            </p>
          </div>

          {/* CARD 4: 2G • 3G */}
          <div className="stat-card p-6 sm:p-7 rounded-[24px] sm:rounded-[28px] bg-black/15 border border-white/20 flex flex-col justify-between transition-all duration-300 hover:bg-black/20 hover:scale-[1.02]">
            <div className="font-display-condensed font-black text-4xl sm:text-5xl lg:text-[3.25rem] text-white tracking-tight leading-none">
              {t(ABOUT_CONTENT.stats[3].valueKey)}
            </div>
            <p className="text-xs sm:text-[13px] text-white/90 mt-3 font-normal leading-relaxed">
              {t(ABOUT_CONTENT.stats[3].labelKey)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
