"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function CtaBand() {
  const t = useTranslations("about");
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLAnchorElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!containerRef.current || prefersReduced) return;
    const root = containerRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Concentric rings radiating from the button
      const rings = root.querySelectorAll(".about-cta-ring");
      if (rings.length > 0) {
        animate(rings, {
          scale: [1, 2.4],
          opacity: [0.5, 0],
          duration: 2400,
          loop: true,
          ease: "outSine",
          delay: stagger(600),
        });
      }

      // 2. Slow breathing pulse on white CTA button
      if (buttonRef.current) {
        animate(buttonRef.current, {
          scale: [1, 1.04],
          duration: 2500,
          alternate: true,
          loop: true,
          ease: "inOutSine",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [prefersReduced]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pb-24">
      <div
        ref={containerRef}
        className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] p-8 md:p-12 shadow-2xl"
        style={{
          background: "linear-gradient(135deg, #E8181B 0%, #FF5A2B 100%)",
        }}
      >
        {/* Concentric radiating pulse rings behind the button */}
        <div
          className="pointer-events-none absolute right-4 md:right-16 top-1/2 -translate-y-1/2 w-[340px] h-[340px] md:w-[460px] md:h-[460px] flex items-center justify-center overflow-visible"
          aria-hidden="true"
        >
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="about-cta-ring absolute rounded-full border border-white/40"
              style={{
                width: `${(idx + 1) * 33}%`,
                height: `${(idx + 1) * 33}%`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="max-w-xl space-y-3">
            <h2 className="font-anton text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-white leading-[0.95]">
              {t("cta_title") || "REJOIGNEZ L'AVENTURE."}
            </h2>
            <p className="text-white/90 text-sm md:text-base font-medium leading-relaxed">
              {t("cta_subtitle") ||
                "Restaurateur ou gourmand : construisons ensemble la cuisine africaine de demain."}
            </p>
          </div>

          <div className="relative flex items-center shrink-0">
            <Link
              ref={buttonRef}
              href="/register"
              className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-white text-[#141415] font-bold text-sm md:text-base shadow-lg hover:shadow-2xl hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
            >
              {t("cta_button") || "Devenir partenaire"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
