"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import RingStamp from "./RingStamp";

export default function AboutHero() {
  const t = useTranslations("about");
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const breadcrumbRef = useRef<HTMLDivElement>(null);
  const ringsRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!rootRef.current || prefersReduced) return;
    const root = rootRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Breadcrumb fade in
      if (breadcrumbRef.current) {
        animate(breadcrumbRef.current, {
          opacity: [0, 1],
          translateY: [-8, 0],
          duration: 600,
          ease: "outQuad",
        });
      }

      // 2. Title lines reveal in mask
      const words = root.querySelectorAll(".title-word-inner");
      if (words.length > 0) {
        animate(words, {
          translateY: ["100%", "0%"],
          duration: 900,
          delay: stagger(120, { start: 100 }),
          ease: "outExpo",
        });
      }

      // 3. Subtitle fade + translateY
      if (subtitleRef.current) {
        animate(subtitleRef.current, {
          opacity: [0, 1],
          translateY: [16, 0],
          duration: 700,
          delay: 350,
          ease: "outQuad",
        });
      }

      // 4. Filigree concentric circles gentle pulse (6s loop)
      const circles = root.querySelectorAll(".hero-filigree-circle");
      if (circles.length > 0) {
        animate(circles, {
          scale: [1, 1.05],
          opacity: [0.15, 0.28],
          duration: 6000,
          alternate: true,
          loop: true,
          ease: "inOutSine",
          delay: stagger(800),
        });
      }
    });

    // 5. Scroll parallax for title
    const handleScroll = () => {
      if (titleRef.current) {
        const scrolled = window.scrollY;
        titleRef.current.style.transform = `translateY(${scrolled * 0.15}px)`;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      scope.revert();
      window.removeEventListener("scroll", handleScroll);
    };
  }, [prefersReduced]);

  return (
    <section className="pt-24 sm:pt-28 pb-4 sm:pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div
        ref={rootRef}
        className="relative w-full bg-[#E8181B] text-white pt-10 sm:pt-14 pb-12 sm:pb-16 px-6 sm:px-10 lg:px-12 overflow-hidden rounded-[28px] sm:rounded-[36px] md:rounded-[44px] shadow-2xl"
      >
        {/* Background Filigree Concentric Circles */}
        <div
          ref={ringsRef}
          className="pointer-events-none absolute right-[-100px] sm:right-[-40px] top-[-80px] w-[500px] h-[500px] sm:w-[650px] sm:h-[650px] flex items-center justify-center overflow-visible select-none"
          aria-hidden="true"
        >
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="hero-filigree-circle absolute rounded-full border border-white/20"
              style={{
                width: `${(idx + 1) * 25}%`,
                height: `${(idx + 1) * 25}%`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
          {/* Left Column: Breadcrumb, Title, Subtitle */}
          <div className="max-w-2xl space-y-4 sm:space-y-6">
            {/* Breadcrumb */}
            <div
              ref={breadcrumbRef}
              className="flex items-center gap-2 text-[11px] sm:text-xs font-mono-receipt font-semibold tracking-widest uppercase text-white/70"
            >
              <Link href="/" className="hover:text-white transition-colors">
                {t("breadcrumb_home") || "ACCUEIL"}
              </Link>
              <span className="opacity-50">/</span>
              <span className="text-white">{t("breadcrumb_about") || "À PROPOS"}</span>
            </div>

            {/* Masked Headline: NOTRE HISTOIRE */}
            <h1
              ref={titleRef}
              className="font-display-condensed text-5xl sm:text-7xl lg:text-8xl font-black uppercase tracking-tight text-white leading-[0.92] will-change-transform"
            >
              <span className="inline-block overflow-hidden mr-3">
                <span className="title-word-inner inline-block">NOTRE</span>
              </span>
              <span className="inline-block overflow-hidden">
                <span className="title-word-inner inline-block">HISTOIRE</span>
              </span>
            </h1>

            {/* Subtitle */}
            <p
              ref={subtitleRef}
              className="text-base sm:text-lg md:text-xl text-white/90 font-medium leading-relaxed max-w-xl"
            >
              {t("heroDescription") ||
                "ChopChop est né d'une simple conviction : la cuisine africaine mérite une technologie à la hauteur de sa richesse."}
            </p>
          </div>

          {/* Right Column: Circular Rotating Stamp */}
          <div className="shrink-0 flex items-center justify-start md:justify-end pr-2 md:pr-4 pb-2">
            <RingStamp />
          </div>
        </div>
      </div>
    </section>
  );
}
