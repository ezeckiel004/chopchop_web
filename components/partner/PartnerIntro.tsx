"use client";

import { useEffect, useRef } from "react";
import { animate, createScope, stagger, svg } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export interface PartnerIntroProps {
  role: "restaurant" | "livreur";
}

export default function PartnerIntro({ role }: PartnerIntroProps) {
  const t = useTranslations("partner");
  const rootRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  const isRestaurant = role === "restaurant";

  const benefits = isRestaurant
    ? [
        t("resto_benefit1") || "Inscription en moins de 15 minutes",
        t("resto_benefit2") || "Commission de 2 à 4 % sur les commandes en ligne",
        t("resto_benefit3") || "Mobile Money, WhatsApp et menu QR inclus",
        t("resto_benefit4") || "Un tableau de bord complet, même en 2G/3G",
      ]
    : [
        t("driver_benefit1") || "Livreur partenaire indépendant",
        t("driver_benefit2") || "Gains versés directement sur votre Wallet",
        t("driver_benefit3") || "Vos livraisons gérées depuis votre téléphone",
        t("driver_benefit4") || "Validation après vérification de vos documents",
      ];

  useEffect(() => {
    if (!rootRef.current || prefersReduced) return;
    const root = rootRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Badge pop-in
      const badge = root.querySelector(".intro-badge");
      if (badge) {
        animate(badge, {
          scale: [0.85, 1],
          opacity: [0, 1],
          duration: 500,
          ease: "outBack(1.4)",
        });
      }

      // 2. Title lines reveal
      const titleLines = root.querySelectorAll(".title-line-inner");
      if (titleLines.length > 0) {
        animate(titleLines, {
          translateY: ["100%", "0%"],
          duration: 850,
          delay: stagger(100),
          ease: "outExpo",
        });
      }

      // 3. Subtitle fade + translateY
      const subtitle = root.querySelector(".intro-subtitle");
      if (subtitle) {
        animate(subtitle, {
          opacity: [0, 1],
          translateY: [16, 0],
          duration: 650,
          delay: 250,
          ease: "outQuad",
        });
      }

      // 4. Checklist checkmark drawing
      const checkPaths = root.querySelectorAll(".benefit-check-path");
      checkPaths.forEach((path, i) => {
        try {
          const drawable = svg.createDrawable(path as SVGPathElement);
          animate(drawable, {
            draw: ["0 0", "0 1"],
            duration: 600,
            delay: 400 + i * 120,
            ease: "outExpo",
          });
        } catch {
          (path as SVGPathElement).style.opacity = "1";
        }
      });
    });

    return () => {
      scope.revert();
    };
  }, [role, prefersReduced]);

  return (
    <div ref={rootRef} className="space-y-6">
      {/* BADGE */}
      <div>
        <div className="intro-badge inline-flex items-center px-4 py-1.5 rounded-full border text-xs font-mono-receipt font-bold uppercase tracking-widest bg-[rgba(232,24,27,0.06)] border-[#E8181B]/30 text-[#E8181B] shadow-xs">
          {isRestaurant
            ? t("badge_restaurant") || "DEVENIR PARTENAIRE"
            : t("badge_courier") || "LIVREUR PARTENAIRE"}
        </div>
      </div>

      {/* HEADLINE */}
      <h1 className="font-display-condensed text-5xl sm:text-7xl lg:text-8xl font-black uppercase tracking-tight leading-[0.92] text-[var(--text)] transition-colors duration-300">
        <span className="block overflow-hidden pb-1">
          <span className="title-line-inner block">
            {t("headline_line1") || "REJOIGNEZ LA"}
          </span>
        </span>
        <span className="block overflow-hidden pb-1">
          <span className="title-line-inner block">
            {isRestaurant
              ? t("headline_line2_resto") || "RÉVOLUTION"
              : t("headline_line2_driver") || "FLOTTE"}
          </span>
        </span>
        <span className="block overflow-hidden pb-1">
          <span className="title-line-inner block text-[#E8181B]">
            {t("headline_line3") || "CHOPCHOP."}
          </span>
        </span>
      </h1>

      {/* SUBTITLE */}
      <p className="intro-subtitle text-base sm:text-lg text-[var(--text-soft)] font-medium leading-relaxed max-w-md">
        {isRestaurant
          ? t("subtitle_resto") ||
            "Développez votre activité : commandes en ligne, menu QR et paiements Mobile Money, depuis un seul tableau de bord."
          : t("subtitle_driver") ||
            "Devenez livreur partenaire indépendant, gérez vos livraisons et recevez vos gains directement sur votre Wallet."}
      </p>

      {/* BENEFITS CHECKLIST */}
      <div className="space-y-3.5 pt-2">
        {benefits.map((benefit, idx) => (
          <div key={idx} className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full border border-[#E8181B] flex items-center justify-center shrink-0 bg-[rgba(232,24,27,0.08)]">
              <svg
                className="w-3 h-3 text-[#E8181B]"
                viewBox="0 0 12 10"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  className="benefit-check-path"
                  d="M1 5L4.5 8.5L11 1.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ opacity: prefersReduced ? 1 : 0 }}
                />
              </svg>
            </div>
            <span className="text-xs sm:text-sm font-semibold text-[var(--text)]">
              {benefit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
