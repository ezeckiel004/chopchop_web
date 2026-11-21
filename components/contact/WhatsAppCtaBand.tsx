"use client";

import { useEffect, useRef } from "react";
import { animate, createScope, stagger } from "animejs";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "@/lib/i18n";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function WhatsAppCtaBand() {
  const t = useTranslations("contact");
  const bannerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(bannerRef, { threshold: 0.2, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || !bannerRef.current || prefersReduced) return;
    const banner = bannerRef.current;
    const scope = createScope({ root: banner });

    scope.add(() => {
      // 1. Entrance animation
      animate(banner, {
        opacity: [0, 1],
        scale: [0.96, 1],
        duration: 700,
        ease: "outExpo",
      });

      // 2. Continuous subtle pulse for concentric rings
      const rings = banner.querySelectorAll(".cta-ripple-ring");
      if (rings.length > 0) {
        animate(rings, {
          scale: [1, 1.08],
          opacity: [0.2, 0.4],
          duration: 4000,
          alternate: true,
          loop: true,
          ease: "inOutSine",
          delay: stagger(600),
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  const whatsappUrl = "https://wa.me/2250700000000?text=Bonjour%20ChopChop,%20j'ai%20une%20question";

  return (
    <div
      ref={bannerRef}
      className="relative rounded-[24px] sm:rounded-[28px] p-6 sm:p-7 overflow-hidden text-white shadow-xl shadow-[#E8181B]/20"
      style={{
        background: "linear-gradient(135deg, #E8181B 0%, #FF5A2B 100%)",
      }}
    >
      {/* BACKGROUND CONCENTRIC RIPPLE RINGS */}
      <div
        className="pointer-events-none absolute right-[-50px] top-[-50px] w-[260px] h-[260px] flex items-center justify-center overflow-visible select-none"
        aria-hidden="true"
      >
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="cta-ripple-ring absolute rounded-full border border-white/25"
            style={{
              width: `${(idx + 1) * 35}%`,
              height: `${(idx + 1) * 35}%`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <h3 className="font-display-condensed font-black text-xl sm:text-2xl uppercase tracking-tight text-white leading-tight mb-1">
            {t("whatsapp_title") || "BESOIN D'UNE RÉPONSE PLUS RAPIDE ?"}
          </h3>
          <p className="text-xs sm:text-sm text-white/90 font-medium">
            {t("whatsapp_subtitle") || "Écrivez-nous sur WhatsApp, on est là."}
          </p>
        </div>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#E8181B] font-bold text-xs uppercase tracking-wider shadow-md hover:bg-white/95 hover:shadow-lg transition-all active:scale-[0.98] cursor-pointer group"
        >
          <span>{t("whatsapp_button") || "Ouvrir WhatsApp →"}</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
        </a>
      </div>
    </div>
  );
}
