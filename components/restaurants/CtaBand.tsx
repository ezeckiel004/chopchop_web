"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";

export default function CtaBand() {
  const t = useTranslations("restaurants");
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Strict anime.js v4 scope
    const scope = createScope({ root: containerRef.current }).add(() => {
      // Concentric pulse waves radiating from the button area
      animate(".cta-wave-circle", {
        scale: [0.8, 1.4],
        opacity: [0.45, 0],
        duration: 3000,
        loop: true,
        ease: "outSine",
        delay: stagger(900),
      });

      // Subtle pulse on white CTA button
      if (buttonRef.current) {
        animate(buttonRef.current, {
          scale: [1, 1.03],
          duration: 2400,
          alternate: true,
          loop: true,
          ease: "inOutSine",
        });
      }
    });

    return () => scope.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden rounded-[28px] p-8 md:p-12 shadow-xl"
      style={{
        background: "linear-gradient(135deg, #E8181B 0%, #FF5A2B 100%)",
      }}
    >
      {/* Concentric rings in background behind the button */}
      <div
        className="pointer-events-none absolute right-4 md:right-16 top-1/2 -translate-y-1/2 w-[340px] h-[340px] md:w-[480px] md:h-[480px] flex items-center justify-center overflow-visible"
        aria-hidden="true"
      >
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="cta-wave-circle absolute rounded-full border border-white/30"
            style={{
              width: `${(idx + 1) * 33}%`,
              height: `${(idx + 1) * 33}%`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="max-w-xl space-y-3">
          <h2 className="font-anton text-3xl md:text-5xl font-black uppercase tracking-tight text-white leading-[0.95]">
            {t("cta_title")}
          </h2>
          <p className="text-white/90 text-sm md:text-base font-medium leading-relaxed">
            {t("cta_subtitle")}
          </p>
        </div>

        <div className="relative flex items-center shrink-0">
          <Link
            ref={buttonRef}
            href="/devenir-partenaire"
            className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-white text-[#141415] font-bold text-sm md:text-base shadow-lg hover:shadow-2xl hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
          >
            {t("cta_button")}
          </Link>
        </div>
      </div>
    </div>
  );
}
