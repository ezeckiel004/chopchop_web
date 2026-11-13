"use client";

import { useEffect, useRef } from "react";
import { animate, createTimeline, createScope, stagger, svg } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { QR_TABLE_CONTENT } from "@/content/landing";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function QrTable() {
  const t = useTranslations("landing");
  const sectionRef = useRef<HTMLElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const scanBarRef = useRef<HTMLDivElement>(null);
  const tableBadgeRef = useRef<HTMLDivElement>(null);
  const checkSvgRef = useRef<SVGSVGElement>(null);
  const cartItemRef = useRef<HTMLDivElement>(null);
  const sentBadgeRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { threshold: 0.2, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || !sectionRef.current || prefersReduced) return;

    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Phone entrance
      if (phoneRef.current) {
        animate(phoneRef.current, {
          translateY: [60, 0],
          rotate: [-10, -3],
          opacity: [0, 1],
          duration: 800,
          ease: "outExpo",
        });
      }

      // 2. Feature cards stagger
      if (cardsRef.current) {
        const cards = cardsRef.current.querySelectorAll(".qr-feature-card");
        if (cards.length > 0) {
          animate(cards, {
            translateY: [30, 0],
            opacity: [0, 1],
            duration: 600,
            delay: stagger(100, { start: 200 }),
            ease: "outQuart",
          });
        }
      }

      // 3. 8-second Interactive scan & order timeline
      const tl = createTimeline({
        loop: true,
      });

      // (a) Orange scan line moves top to bottom
      if (scanBarRef.current) {
        tl.add(scanBarRef.current, {
          translateY: ["0px", "140px"],
          opacity: [0, 1, 1, 0],
          duration: 2400,
          ease: "inOutQuad",
        }, 0);
      }

      // (b) Table #12 badge pops + checkmark drawn
      if (tableBadgeRef.current) {
        tl.add(tableBadgeRef.current, {
          scale: [0.7, 1],
          opacity: [0, 1],
          duration: 500,
          ease: "outBack(1.5)",
        }, 2200);
      }

      if (checkSvgRef.current) {
        const path = checkSvgRef.current.querySelector("path");
        if (path) {
          try {
            const drawable = svg.createDrawable(path);
            tl.add(drawable, {
              draw: ["0 0", "0 1"],
              duration: 500,
              ease: "outExpo",
            }, 2400);
          } catch {
            tl.add(path, {
              strokeDashoffset: [40, 0],
              duration: 500,
              ease: "outExpo",
            }, 2400);
          }
        }
      }

      // (c) Item appears in cart
      if (cartItemRef.current) {
        tl.add(cartItemRef.current, {
          translateY: [15, 0],
          opacity: [0, 1],
          duration: 600,
          ease: "outExpo",
        }, 3000);
      }

      // (d) COMMANDE ENVOYÉE EN CUISINE slides from left
      if (sentBadgeRef.current) {
        tl.add(sentBadgeRef.current, {
          translateX: ["-40px", "0px"],
          opacity: [0, 1],
          duration: 700,
          ease: "outExpo",
        }, 4000);
      }

      // (e) Reset fade out for loop
      const animatedEls = [tableBadgeRef.current, cartItemRef.current, sentBadgeRef.current].filter(Boolean);
      if (animatedEls.length > 0) {
        tl.add(animatedEls, {
          opacity: [1, 0],
          duration: 500,
          ease: "inQuad",
        }, 7400);
      }
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  return (
    <section
      ref={sectionRef}
      id="qr-table"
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
            <span className="w-2 h-2 rounded-full bg-[#FF5A2B]" />
            <span>{t(QR_TABLE_CONTENT.badgeKey)}</span>
          </div>

          <h2 className="font-display-condensed text-4xl sm:text-6xl tracking-tight uppercase">
            {t(QR_TABLE_CONTENT.titleKey)}
          </h2>

          <p className="text-base sm:text-lg font-normal max-w-2xl mx-auto" style={{ color: "var(--text-soft)" }}>
            {t(QR_TABLE_CONTENT.subtitleKey)}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* LEFT: 2 FEATURE CARDS */}
          <div ref={cardsRef} className="lg:col-span-6 space-y-6">
            {QR_TABLE_CONTENT.features.map((feature, idx) => (
              <div
                key={idx}
                className="qr-feature-card p-6 sm:p-8 rounded-2xl border shadow-sm transition-all duration-200 hover:-translate-y-1 opacity-0"
                style={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--line)",
                }}
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#E8181B]/10 border border-[#E8181B]/25 flex items-center justify-center text-[#E8181B] shrink-0">
                    {feature.icon === "smartphone" ? (
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                    ) : (
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    )}
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold font-sans tracking-tight" style={{ color: "var(--text)" }}>
                      {t(feature.titleKey)}
                    </h3>
                    <p className="text-sm font-sans leading-relaxed" style={{ color: "var(--text-soft)" }}>
                      {t(feature.descKey)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* RIGHT: SMARTPHONE SIMULATION WITH 8S ANIMATED TIMELINE */}
          <div className="lg:col-span-6 flex justify-center">
            <div
              ref={phoneRef}
              className="relative w-72 sm:w-80 h-[520px] rounded-[42px] border-[6px] border-[#383840] shadow-2xl p-4 overflow-hidden opacity-0"
              style={{
                backgroundColor: "var(--card)",
                boxShadow: "0 25px 60px -15px rgba(0,0,0,0.5)",
              }}
            >
              {/* PHONE NOTCH / DYNAMIC ISLAND */}
              <div className="w-24 h-4 bg-black rounded-full mx-auto mb-4" />

              {/* PHONE SCREEN CONTENT */}
              <div className="space-y-4">
                {/* TABLE HEADER */}
                <div className="flex items-center justify-between border-b pb-2 font-mono-receipt text-xs" style={{ borderColor: "var(--line)" }}>
                  <span className="font-bold text-[#E8181B]">{t(QR_TABLE_CONTENT.phone.tableKey)}</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                </div>

                {/* QR SCAN ZONE */}
                <div
                  className="relative h-40 rounded-2xl border-2 border-dashed flex items-center justify-center overflow-hidden"
                  style={{
                    borderColor: "var(--line)",
                    backgroundColor: "color-mix(in srgb, var(--bg) 50%, transparent)",
                  }}
                >
                  {/* QR SVG MOCK */}
                  <svg className="w-24 h-24 opacity-40" viewBox="0 0 100 100" fill="currentColor">
                    <rect x="10" y="10" width="30" height="30" rx="4" />
                    <rect x="60" y="10" width="30" height="30" rx="4" />
                    <rect x="10" y="60" width="30" height="30" rx="4" />
                    <rect x="50" y="50" width="15" height="15" />
                    <rect x="75" y="70" width="15" height="15" />
                  </svg>

                  {/* LASER SCANNING BAR */}
                  <div
                    ref={scanBarRef}
                    className="absolute top-0 left-4 right-4 h-1 rounded-full bg-[#FF5A2B] shadow-[0_0_12px_#FF5A2B] opacity-0"
                  />
                </div>

                {/* VALIDATED TABLE BADGE */}
                <div
                  ref={tableBadgeRef}
                  className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 font-mono-receipt text-xs text-emerald-500 font-bold opacity-0"
                >
                  <svg ref={checkSvgRef} className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M5 13l4 4L19 7"
                      strokeDasharray="40"
                      strokeDashoffset="0"
                    />
                  </svg>
                  <span>{t(QR_TABLE_CONTENT.phone.validatedKey)}</span>
                </div>

                {/* CART ITEM APPEARS */}
                <div
                  ref={cartItemRef}
                  className="p-3 rounded-xl border flex items-center justify-between font-mono-receipt text-xs opacity-0"
                  style={{
                    borderColor: "var(--line)",
                    backgroundColor: "var(--bg)",
                  }}
                >
                  <div>
                    <div className="font-bold">{t(QR_TABLE_CONTENT.phone.itemNameKey)}</div>
                    <div className="text-[10px]" style={{ color: "var(--muted)" }}>Menu Spécial</div>
                  </div>
                  <div className="font-bold text-[#E8181B]">{t(QR_TABLE_CONTENT.phone.itemPriceKey)}</div>
                </div>

                {/* SENT TO KITCHEN NOTIFICATION */}
                <div
                  ref={sentBadgeRef}
                  className="p-3 rounded-xl bg-[#E8181B] text-white font-mono-receipt text-xs font-bold text-center tracking-wider uppercase shadow-lg shadow-[#E8181B]/30 opacity-0"
                >
                  {t(QR_TABLE_CONTENT.phone.sentBadgeKey)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
