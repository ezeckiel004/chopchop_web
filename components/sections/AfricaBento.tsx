"use client";

import { useEffect, useRef } from "react";
import { animate, createScope, stagger, svg } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { AFRICA_BENTO_CONTENT } from "@/content/landing";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function AfricaBento() {
  const t = useTranslations("landing");
  const sectionRef = useRef<HTMLElement>(null);
  const momoBadgeRef = useRef<HTMLDivElement>(null);
  const deliveryDotRef = useRef<SVGCircleElement>(null);
  const deliveryPathRef = useRef<SVGPathElement>(null);
  const isInView = useInView(sectionRef, { threshold: 0.2, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || !sectionRef.current || prefersReduced) return;

    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Bento tiles entrance
      const tiles = root.querySelectorAll(".bento-tile");
      if (tiles.length > 0) {
        animate(tiles, {
          opacity: [0, 1],
          translateY: [24, 0],
          duration: 650,
          delay: stagger(80),
          ease: "outExpo",
        });
      }

      // 2. Mobile money pills cascade + payment confirmed bounce
      const momoPills = root.querySelectorAll(".momo-pill");
      if (momoPills.length > 0) {
        animate(momoPills, {
          opacity: [0, 1],
          scale: [0.8, 1],
          duration: 500,
          delay: stagger(90, { start: 200 }),
          ease: "outBack(1.4)",
        });
      }

      if (momoBadgeRef.current) {
        animate(momoBadgeRef.current, {
          scale: [0, 1],
          opacity: [0, 1],
          duration: 700,
          delay: 600,
          ease: "outElastic(1, .6)",
        });
      }

      // 3. WhatsApp 3 typing dots loop
      const waDots = root.querySelectorAll(".wa-dot");
      if (waDots.length > 0) {
        animate(waDots, {
          translateY: [-4, 4],
          alternate: true,
          loop: true,
          duration: 500,
          delay: stagger(150),
          ease: "inOutSine",
        });
      }

      // 4. Signal 4 bars cascade loop
      const signalBars = root.querySelectorAll(".signal-bar");
      if (signalBars.length > 0) {
        animate(signalBars, {
          opacity: [0.3, 1],
          scaleY: [0.4, 1],
          alternate: true,
          loop: true,
          duration: 800,
          delay: stagger(200),
          ease: "inOutQuad",
        });
      }

      // 5. Delivery dot motion path along SVG
      if (deliveryDotRef.current && deliveryPathRef.current) {
        try {
          const motion = svg.createMotionPath(deliveryPathRef.current);
          animate(deliveryDotRef.current, {
            translateX: motion.translateX,
            translateY: motion.translateY,
            duration: 4000,
            ease: "linear",
            loop: true,
          });
        } catch {
          // Fallback animation
          animate(deliveryDotRef.current, {
            translateX: [0, 180],
            translateY: [0, 40],
            duration: 4000,
            alternate: true,
            loop: true,
            ease: "inOutSine",
          });
        }
      }
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  return (
    <section
      ref={sectionRef}
      id="pensé-pour-afrique"
      className="py-24 relative overflow-hidden"
      style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* HEADER */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-mono-receipt tracking-wider uppercase"
            style={{
              borderColor: "var(--line)",
              backgroundColor: "var(--card)",
              color: "var(--text-soft)",
            }}
          >
            <span className="w-2 h-2 rounded-full bg-[#E8181B]" />
            <span>{t(AFRICA_BENTO_CONTENT.badgeKey)}</span>
          </div>

          <h2 className="font-display-condensed text-4xl sm:text-6xl tracking-tight uppercase">
            {t(AFRICA_BENTO_CONTENT.titleKey)}
          </h2>

          <p className="text-base sm:text-lg font-normal max-w-2xl mx-auto" style={{ color: "var(--text-soft)" }}>
            {t(AFRICA_BENTO_CONTENT.subtitleKey)}
          </p>
        </div>

        {/* BENTO GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* TILE 1: MOBILE MONEY (LARGE - 2 COLUMNS) */}
          <div
            className="bento-tile md:col-span-2 p-6 sm:p-8 rounded-3xl border shadow-lg transition-transform duration-200 hover:-translate-y-1.5 opacity-0 flex flex-col justify-between"
            style={{
              backgroundColor: "var(--card)",
              borderColor: "var(--line)",
            }}
          >
            <div>
              <div className="font-mono-receipt text-xs text-[#FF5A2B] font-bold uppercase mb-2">01 / FINTECH LOCALE</div>
              <h3 className="text-2xl sm:text-3xl font-bold font-sans tracking-tight mb-2">
                {t(AFRICA_BENTO_CONTENT.tiles[0].titleKey)}
              </h3>
              <p className="text-sm sm:text-base font-normal max-w-lg leading-relaxed" style={{ color: "var(--text-soft)" }}>
                {t(AFRICA_BENTO_CONTENT.tiles[0].descKey)}
              </p>
            </div>

            <div className="pt-8 space-y-4">
              {/* OPERATOR BADGES */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="momo-pill px-3 py-1.5 rounded-xl bg-[#1DA1F2]/10 border border-[#1DA1F2]/30 text-xs font-mono-receipt font-bold text-[#1DA1F2]">
                  Wave
                </span>
                <span className="momo-pill px-3 py-1.5 rounded-xl bg-[#FF7900]/10 border border-[#FF7900]/30 text-xs font-mono-receipt font-bold text-[#FF7900]">
                  Orange Money
                </span>
                <span className="momo-pill px-3 py-1.5 rounded-xl bg-[#FFCC00]/10 border border-[#FFCC00]/30 text-xs font-mono-receipt font-bold text-[#FFCC00]">
                  MTN MoMo
                </span>
                <span className="momo-pill px-3 py-1.5 rounded-xl bg-[#0080FF]/10 border border-[#0080FF]/30 text-xs font-mono-receipt font-bold text-[#0080FF]">
                  Moov Money
                </span>
              </div>

              {/* PAYMENT CONFIRMED BANNER */}
              <div
                ref={momoBadgeRef}
                className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between font-mono-receipt text-xs text-emerald-500 font-bold opacity-0"
              >
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold">
                    ✓
                  </div>
                  <span>{t("africaBento.momoPill")}</span>
                </div>
                <span className="text-[10px] text-emerald-400">INSTANTANÉ</span>
              </div>
            </div>
          </div>

          {/* TILE 2: WHATSAPP BOT (1 COLUMN) */}
          <div
            className="bento-tile p-6 sm:p-8 rounded-3xl border shadow-lg transition-transform duration-200 hover:-translate-y-1.5 opacity-0 flex flex-col justify-between"
            style={{
              backgroundColor: "var(--card)",
              borderColor: "var(--line)",
            }}
          >
            <div>
              <div className="font-mono-receipt text-xs text-[#25D366] font-bold uppercase mb-2">02 / MESSAGERIE</div>
              <h3 className="text-xl sm:text-2xl font-bold font-sans tracking-tight mb-2">
                {t(AFRICA_BENTO_CONTENT.tiles[1].titleKey)}
              </h3>
              <p className="text-sm font-normal leading-relaxed" style={{ color: "var(--text-soft)" }}>
                {t(AFRICA_BENTO_CONTENT.tiles[1].descKey)}
              </p>
            </div>

            {/* WHATSAPP TYPING SIMULATION */}
            <div className="pt-6">
              <div className="p-4 rounded-2xl bg-[#25D366]/10 border border-[#25D366]/25 flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-[#25D366]" />
                <span className="font-mono-receipt text-xs" style={{ color: "var(--text)" }}>
                  {t("africaBento.waTyping")}
                </span>
                <div className="flex gap-1 ml-auto">
                  <span className="wa-dot w-1.5 h-1.5 rounded-full bg-[#25D366]" />
                  <span className="wa-dot w-1.5 h-1.5 rounded-full bg-[#25D366]" />
                  <span className="wa-dot w-1.5 h-1.5 rounded-full bg-[#25D366]" />
                </div>
              </div>
            </div>
          </div>

          {/* TILE 3: LOW DATA 2G/3G (1 COLUMN) */}
          <div
            className="bento-tile p-6 sm:p-8 rounded-3xl border shadow-lg transition-transform duration-200 hover:-translate-y-1.5 opacity-0 flex flex-col justify-between"
            style={{
              backgroundColor: "var(--card)",
              borderColor: "var(--line)",
            }}
          >
            <div>
              <div className="font-mono-receipt text-xs text-[#FF5A2B] font-bold uppercase mb-2">03 / RÉSEAU</div>
              <h3 className="text-xl sm:text-2xl font-bold font-sans tracking-tight mb-2">
                {t(AFRICA_BENTO_CONTENT.tiles[2].titleKey)}
              </h3>
              <p className="text-sm font-normal leading-relaxed" style={{ color: "var(--text-soft)" }}>
                {t(AFRICA_BENTO_CONTENT.tiles[2].descKey)}
              </p>
            </div>

            {/* 4 SIGNAL BARS SIMULATION */}
            <div className="pt-6 flex items-center justify-between p-4 rounded-2xl border" style={{ borderColor: "var(--line)", backgroundColor: "var(--bg)" }}>
              <span className="font-mono-receipt text-xs" style={{ color: "var(--muted)" }}>
                &lt; 120 Ko
              </span>
              <div className="flex items-end gap-1.5 h-6">
                <div className="signal-bar w-2 h-2 rounded-sm bg-[#E8181B] origin-bottom" />
                <div className="signal-bar w-2 h-3.5 rounded-sm bg-[#E8181B] origin-bottom" />
                <div className="signal-bar w-2 h-5 rounded-sm bg-[#E8181B] origin-bottom" />
                <div className="signal-bar w-2 h-6 rounded-sm bg-[#E8181B] origin-bottom" />
              </div>
            </div>
          </div>

          {/* TILE 4: SMART ADDRESSING & DELIVERY MAP (2 COLUMNS) */}
          <div
            className="bento-tile md:col-span-2 p-6 sm:p-8 rounded-3xl border shadow-lg transition-transform duration-200 hover:-translate-y-1.5 opacity-0 flex flex-col justify-between"
            style={{
              backgroundColor: "var(--card)",
              borderColor: "var(--line)",
            }}
          >
            <div>
              <div className="font-mono-receipt text-xs text-[#FF5A2B] font-bold uppercase mb-2">04 / LOGISTIQUE</div>
              <h3 className="text-2xl sm:text-3xl font-bold font-sans tracking-tight mb-2">
                {t(AFRICA_BENTO_CONTENT.tiles[3].titleKey)}
              </h3>
              <p className="text-sm sm:text-base font-normal max-w-lg leading-relaxed" style={{ color: "var(--text-soft)" }}>
                {t(AFRICA_BENTO_CONTENT.tiles[3].descKey)}
              </p>
            </div>

            {/* SVG MOTION PATH MAP */}
            <div className="pt-6 relative">
              <svg className="w-full h-24 overflow-visible" viewBox="0 0 400 60">
                {/* Dotted path */}
                <path
                  ref={deliveryPathRef}
                  id="delivery-path"
                  d="M 20 30 Q 100 5, 200 35 T 380 20"
                  fill="none"
                  stroke="#FF5A2B"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                />
                {/* Start landmark */}
                <circle cx="20" cy="30" r="5" fill="#E8181B" />
                {/* End destination */}
                <circle cx="380" cy="20" r="6" fill="#10B981" />
                {/* Moving courier dot */}
                <circle
                  ref={deliveryDotRef}
                  r="7"
                  fill="#E8181B"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
              </svg>
              <div className="flex justify-between font-mono-receipt text-[11px] mt-1" style={{ color: "var(--muted)" }}>
                <span>CUISINE</span>
                <span>REPÈRE : PHARMACIE DU ROND-POINT</span>
                <span>DESTINATION</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
