"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { CTA_BAND_CONTENT } from "@/content/landing";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function CtaBand() {
  const t = useTranslations("landing");
  const sectionRef = useRef<HTMLElement>(null);
  const pulseBtnRef = useRef<HTMLAnchorElement>(null);
  const isInView = useInView(sectionRef, { threshold: 0.2, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || !sectionRef.current || prefersReduced) return;

    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Concentric pulse rings expanding
      const rings = root.querySelectorAll(".cta-pulse-ring");
      if (rings.length > 0) {
        animate(rings, {
          scale: [0.8, 1.4],
          opacity: [0.4, 0],
          duration: 3000,
          loop: true,
          delay: stagger(1000),
          ease: "outQuad",
        });
      }

      // 2. Micro-pulse on partner CTA button
      if (pulseBtnRef.current) {
        animate(pulseBtnRef.current, {
          scale: [1, 1.03],
          alternate: true,
          loop: true,
          duration: 1800,
          ease: "inOutSine",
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
      className="relative py-28 text-white overflow-hidden"
      style={{ background: "var(--grad-cta)" }}
    >
      {/* CONCENTRIC EXPANDING PULSE RINGS */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] pointer-events-none select-none flex items-center justify-center">
        <div className="cta-pulse-ring absolute w-[300px] h-[300px] rounded-full border-2 border-white/40" />
        <div className="cta-pulse-ring absolute w-[480px] h-[480px] rounded-full border-2 border-white/30" />
        <div className="cta-pulse-ring absolute w-[660px] h-[660px] rounded-full border-2 border-white/20" />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs font-mono-receipt tracking-wider uppercase text-white shadow-sm">
          <span>★</span>
          <span>REJOIGNEZ CHOPCHOP AFRICA</span>
        </div>

        <h2 className="font-display-condensed text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[0.92] uppercase">
          {t(CTA_BAND_CONTENT.titleKey)}
        </h2>

        <p className="text-base sm:text-xl font-normal max-w-2xl mx-auto text-white/90 leading-relaxed font-sans">
          {t(CTA_BAND_CONTENT.subtitleKey)}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          {/* PRIMARY PARTNER BUTTON WITH MICRO-PULSE */}
          <Link
            ref={pulseBtnRef}
            href="/register"
            className="px-8 py-4 rounded-full bg-white text-[#E8181B] font-bold text-base tracking-wide shadow-2xl transition-transform duration-200 hover:scale-[1.04] active:scale-[0.98] flex items-center gap-2"
          >
            <span>{t(CTA_BAND_CONTENT.btnPartnerKey)}</span>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>

          {/* SECONDARY ORDER BUTTON */}
          <Link
            href="/restaurants"
            className="px-8 py-4 rounded-full bg-black/20 hover:bg-black/30 border border-white/30 text-white font-semibold text-base transition-colors"
          >
            <span>{t(CTA_BAND_CONTENT.btnOrderKey)}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
