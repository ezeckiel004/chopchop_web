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
  const isInView = useInView(sectionRef, { threshold: 0.2, triggerOnce: true });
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

      // 2. Baguette on tablet: translateX [120, 0], rotate [-10, -4], then rocking loop
      if (baguetteRef.current) {
        const el = baguetteRef.current;
        animate(el, {
          translateX: [120, 0],
          rotate: [-10, -4],
          opacity: [0, 1],
          duration: 1000,
          ease: "outExpo",
          onComplete: () => {
            animate(el, {
              rotate: [-4, -2],
              alternate: true,
              loop: true,
              duration: 6000,
              ease: "inOutSine",
            });
          },
        });
      }

      // 3. Concentric circles watermark animation
      const circles = root.querySelectorAll(".watermark-circle");
      if (circles.length > 0) {
        animate(circles, {
          scale: [1, 1.06],
          opacity: [0.15, 0.3],
          alternate: true,
          loop: true,
          duration: 6000,
          ease: "inOutSine",
          delay: stagger(400),
        });
      }

      // 4. Stat counters (1.5s, once)
      const countEl1 = root.querySelector("#about-stat-counter-1");
      if (countEl1) {
        const proxy1 = { val: 0 };
        animate(proxy1, {
          val: 15,
          duration: 1500,
          ease: "outExpo",
          onUpdate: () => {
            countEl1.textContent = `< ${utils.round(proxy1.val, 0)} min`;
          },
        });
      }

      const countEl2 = root.querySelector("#about-stat-counter-2");
      if (countEl2) {
        const proxy2 = { val: 0 };
        animate(proxy2, {
          val: 0,
          duration: 1500,
          ease: "outExpo",
          onUpdate: () => {
            countEl2.textContent = `${utils.round(proxy2.val, 0)} F`;
          },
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
      className="relative py-28 bg-[#E8181B] text-white overflow-hidden"
    >
      {/* CONCENTRIC CIRCLES WATERMARK IN BACKGROUND */}
      <div className="absolute -top-32 -right-32 w-[650px] h-[650px] pointer-events-none select-none">
        <div className="watermark-circle absolute inset-0 rounded-full border-2 border-white/20" />
        <div className="watermark-circle absolute inset-16 rounded-full border-2 border-white/15" />
        <div className="watermark-circle absolute inset-32 rounded-full border-2 border-white/10" />
        <div className="watermark-circle absolute inset-48 rounded-full border-2 border-white/10" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* LEFT: TEXT CONTENT */}
          <div className="lg:col-span-7 space-y-6">
            {/* BADGE */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-mono-receipt tracking-wider uppercase text-white">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span>{t(ABOUT_CONTENT.badgeKey)}</span>
            </div>

            {/* TITLE WITH MASKED SPANS */}
            <h2 className="font-display-condensed text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[0.92] uppercase">
              <span className="block overflow-hidden about-title-line">
                <span className="inline-block transform">{t("about.title")}</span>
              </span>
            </h2>

            {/* PARAGRAPHS */}
            <div className="space-y-4 text-base sm:text-lg text-white/90 leading-relaxed font-sans max-w-xl">
              {ABOUT_CONTENT.paragraphs.map((pKey, idx) => (
                <p key={idx}>{t(pKey)}</p>
              ))}
            </div>

            {/* 4 STATS CARDS */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
              {/* Stat 1: 2-4 % */}
              <div className="p-4 rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm">
                <div className="font-display-condensed text-3xl sm:text-4xl font-black text-white">
                  {t(ABOUT_CONTENT.stats[0].valueKey)}
                </div>
                <div className="font-mono-receipt text-[11px] text-white/80 mt-1 uppercase">
                  {t(ABOUT_CONTENT.stats[0].labelKey)}
                </div>
              </div>

              {/* Stat 2: < 15 min */}
              <div className="p-4 rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm">
                <div id="about-stat-counter-1" className="font-display-condensed text-3xl sm:text-4xl font-black text-white">
                  &lt; 15 min
                </div>
                <div className="font-mono-receipt text-[11px] text-white/80 mt-1 uppercase">
                  {t(ABOUT_CONTENT.stats[1].labelKey)}
                </div>
              </div>

              {/* Stat 3: 0 F */}
              <div className="p-4 rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm">
                <div id="about-stat-counter-2" className="font-display-condensed text-3xl sm:text-4xl font-black text-white">
                  0 F
                </div>
                <div className="font-mono-receipt text-[11px] text-white/80 mt-1 uppercase">
                  {t(ABOUT_CONTENT.stats[2].labelKey)}
                </div>
              </div>

              {/* Stat 4: 2G · 3G */}
              <div className="p-4 rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm">
                <div className="font-display-condensed text-3xl sm:text-4xl font-black text-white">
                  {t(ABOUT_CONTENT.stats[3].valueKey)}
                </div>
                <div className="font-mono-receipt text-[11px] text-white/80 mt-1 uppercase">
                  {t(ABOUT_CONTENT.stats[3].labelKey)}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: BAGUETTE ON TABLET PHOTO */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div
              ref={baguetteRef}
              className="relative w-72 sm:w-88 h-96 sm:h-[460px] rounded-3xl overflow-hidden shadow-2xl border-4 border-white/20 transform -rotate-4 opacity-0"
            >
              <Image
                src="/submarine_sandwich.jpg"
                alt="ChopChop Baguette Fraîche"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 288px, 350px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

              {/* BADGE ON PHOTO */}
              <div className="absolute bottom-4 left-4 right-4 p-3 rounded-xl bg-black/60 backdrop-blur-md border border-white/20 font-mono-receipt text-xs text-white flex items-center justify-between">
                <span>QUALITÉ ARTISANALE</span>
                <span className="text-[#FF5A2B] font-bold">100% FRAIS</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
