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
  const orderItem1Ref = useRef<HTMLDivElement>(null);
  const orderItem2Ref = useRef<HTMLDivElement>(null);
  const sentBadgeRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { threshold: 0.15, triggerOnce: true });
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
          rotate: [-8, -4],
          opacity: [0, 1],
          duration: 850,
          ease: "outExpo",
        });
      }

      // 2. Feature cards stagger entrance
      if (cardsRef.current) {
        const cards = cardsRef.current.querySelectorAll(".qr-feature-card");
        if (cards.length > 0) {
          animate(cards, {
            translateY: [25, 0],
            opacity: [0, 1],
            duration: 650,
            delay: stagger(100, { start: 200 }),
            ease: "outQuart",
          });
        }
      }

      // 3. 8-second interactive scan & order loop
      const tl = createTimeline({
        loop: true,
      });

      // (a) Laser scan line traverses the QR code (0s -> 2.4s)
      if (scanBarRef.current) {
        tl.add(
          scanBarRef.current,
          {
            translateY: ["0px", "145px"],
            opacity: [0, 1, 1, 0],
            duration: 2400,
            ease: "inOutSine",
          },
          0
        );
      }

      // (b) Table #12 badge pops in at top-right
      if (tableBadgeRef.current) {
        tl.add(
          tableBadgeRef.current,
          {
            scale: [0.6, 1],
            opacity: [0, 1],
            duration: 500,
            ease: "outBack(1.5)",
          },
          2200
        );
      }

      // Checkmark drawn inside the pill
      if (checkSvgRef.current) {
        const path = checkSvgRef.current.querySelector("path");
        if (path) {
          try {
            const drawable = svg.createDrawable(path);
            tl.add(
              drawable,
              {
                draw: ["0 0", "0 1"],
                duration: 450,
                ease: "outExpo",
              },
              2400
            );
          } catch {
            tl.add(
              path,
              {
                strokeDashoffset: [40, 0],
                duration: 450,
                ease: "outExpo",
              },
              2400
            );
          }
        }
      }

      // (c) Order items appear inside phone screen
      if (orderItem1Ref.current) {
        tl.add(
          orderItem1Ref.current,
          {
            translateY: [15, 0],
            opacity: [0, 1],
            duration: 500,
            ease: "outExpo",
          },
          2800
        );
      }

      if (orderItem2Ref.current) {
        tl.add(
          orderItem2Ref.current,
          {
            translateY: [15, 0],
            opacity: [0, 1],
            duration: 500,
            ease: "outExpo",
          },
          3300
        );
      }

      // (d) COMMANDE ENVOYÉE EN CUISINE slides in from the left
      if (sentBadgeRef.current) {
        tl.add(
          sentBadgeRef.current,
          {
            translateX: ["-50px", "0px"],
            opacity: [0, 1],
            duration: 700,
            ease: "outExpo",
          },
          4000
        );
      }

      // (e) Reset fade out for seamless loop
      const animatedEls = [
        tableBadgeRef.current,
        orderItem1Ref.current,
        orderItem2Ref.current,
        sentBadgeRef.current,
      ].filter(Boolean);

      if (animatedEls.length > 0) {
        tl.add(
          animatedEls,
          {
            opacity: [1, 0],
            duration: 500,
            ease: "inQuad",
          },
          7400
        );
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
      className="py-20 sm:py-28 relative overflow-hidden transition-colors"
      style={{
        backgroundColor: "var(--bg)",
        color: "var(--text)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* ========================================================= */}
          {/* LEFT COLUMN: SMARTPHONE WITH INTERACTIVE QR UI (4.PNG)    */}
          {/* ========================================================= */}
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[520px] sm:min-h-[580px]">
            {/* FLOATING PILL 1: TABLE #12 (TOP-RIGHT) */}
            <div
              ref={tableBadgeRef}
              className="absolute -top-1 -right-2 sm:-right-8 z-30 bg-white text-black px-4 py-2 rounded-full shadow-2xl flex items-center gap-2 border border-gray-100 select-none opacity-0"
              style={{ transform: "rotate(-3deg)" }}
            >
              <div className="w-5 h-5 rounded-full bg-[#E8181B] text-white flex items-center justify-center shrink-0 shadow-xs">
                <svg
                  ref={checkSvgRef}
                  className="w-3 h-3 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3.5}
                    d="M5 13l4 4L19 7"
                    strokeDasharray="40"
                    strokeDashoffset="0"
                  />
                </svg>
              </div>
              <span className="font-bold text-xs text-black whitespace-nowrap">
                {t(QR_TABLE_CONTENT.phone.tableKey)}
              </span>
              <span className="font-mono-receipt text-[10px] text-gray-400 font-medium ml-1">
                {t(QR_TABLE_CONTENT.phone.validatedKey)}
              </span>
            </div>

            {/* FLOATING PILL 2: COMMANDE ENVOYÉE EN CUISINE (LEFT) */}
            <div
              ref={sentBadgeRef}
              className="absolute top-[46%] -left-6 sm:-left-12 -translate-y-1/2 z-30 bg-[#18181A] px-4 py-2.5 rounded-full shadow-2xl border border-[#FF5A2B] select-none opacity-0 whitespace-nowrap"
              style={{ transform: "rotate(-8deg)" }}
            >
              <span className="font-mono-receipt text-[11px] font-bold tracking-wider uppercase text-white">
                {t(QR_TABLE_CONTENT.phone.sentBadgeKey)}
              </span>
            </div>

            {/* SMARTPHONE DEVICE FRAME */}
            <div
              ref={phoneRef}
              className="relative w-[290px] sm:w-[330px] rounded-[48px] bg-[#141415] border-[10px] sm:border-[12px] border-[#26262B] shadow-[0_30px_80px_-15px_rgba(0,0,0,0.8)] overflow-hidden select-none opacity-0"
              style={{ transform: "rotate(-4deg)" }}
            >
              {/* TOP RED HEADER: SCANNER LA TABLE */}
              <div className="bg-[#E8181B] py-4 px-6 text-center shadow-md">
                <span className="font-display-condensed font-black text-2xl sm:text-3xl tracking-wide uppercase text-white block">
                  {t(QR_TABLE_CONTENT.phone.headerKey)}
                </span>
              </div>

              {/* PHONE SCREEN CONTENT */}
              <div className="p-5 pb-6 flex flex-col items-center">
                {/* WHITE QR CODE CARD */}
                <div className="relative bg-white rounded-3xl p-4 sm:p-5 shadow-lg w-[190px] sm:w-[210px] aspect-square flex items-center justify-center overflow-hidden my-1">
                  {/* HIGH-RES CRISP SVG QR CODE */}
                  <svg className="w-full h-full text-black" viewBox="0 0 100 100" fill="currentColor">
                    {/* Finder Pattern Top-Left */}
                    <rect x="5" y="5" width="28" height="28" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="13" y="13" width="12" height="12" rx="2" fill="currentColor" />
                    {/* Finder Pattern Top-Right */}
                    <rect x="67" y="5" width="28" height="28" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="75" y="13" width="12" height="12" rx="2" fill="currentColor" />
                    {/* Finder Pattern Bottom-Left */}
                    <rect x="5" y="67" width="28" height="28" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="13" y="75" width="12" height="12" rx="2" fill="currentColor" />
                    {/* Data Elements & Pattern Matrix */}
                    <rect x="38" y="10" width="7" height="7" />
                    <rect x="52" y="10" width="7" height="7" />
                    <rect x="38" y="24" width="7" height="7" />
                    <rect x="52" y="24" width="7" height="7" />
                    <rect x="38" y="38" width="24" height="24" rx="2" />
                    <rect x="10" y="38" width="7" height="7" />
                    <rect x="24" y="38" width="7" height="7" />
                    <rect x="10" y="52" width="7" height="7" />
                    <rect x="24" y="52" width="7" height="7" />
                    <rect x="67" y="38" width="7" height="7" />
                    <rect x="81" y="38" width="7" height="7" />
                    <rect x="67" y="52" width="7" height="7" />
                    <rect x="81" y="52" width="7" height="7" />
                    <rect x="38" y="67" width="7" height="7" />
                    <rect x="52" y="67" width="7" height="7" />
                    <rect x="38" y="81" width="7" height="7" />
                    <rect x="52" y="81" width="7" height="7" />
                    <rect x="67" y="67" width="12" height="12" />
                    <rect x="83" y="83" width="12" height="12" />
                  </svg>

                  {/* LASER SCANNING BAR */}
                  <div
                    ref={scanBarRef}
                    className="absolute top-4 left-3 right-3 h-1 rounded-full bg-[#FF5A2B] shadow-[0_0_12px_#FF5A2B] pointer-events-none opacity-0"
                  />
                </div>

                {/* TABLE TITLE & SUBTITLE */}
                <div className="text-center mt-3 mb-1">
                  <h4 className="text-white font-bold text-base sm:text-lg">
                    {t(QR_TABLE_CONTENT.phone.tableKey)}
                  </h4>
                  <p className="text-[11px] text-gray-400 font-mono-receipt mt-0.5">
                    {t(QR_TABLE_CONTENT.phone.tableSubtitleKey)}
                  </p>
                </div>

                {/* ORDER ITEMS LIST ON PHONE */}
                <div className="w-full space-y-2 mt-3">
                  <div
                    ref={orderItem1Ref}
                    className="bg-[#1F1F24] rounded-xl px-4 py-2.5 flex items-center justify-between border border-white/5 opacity-0"
                  >
                    <span className="text-white text-xs font-medium">
                      {t(QR_TABLE_CONTENT.phone.item1NameKey)}
                    </span>
                    <span className="text-[#FF5A2B] font-bold text-xs font-mono-receipt">
                      {t(QR_TABLE_CONTENT.phone.item1PriceKey)}
                    </span>
                  </div>

                  <div
                    ref={orderItem2Ref}
                    className="bg-[#1F1F24] rounded-xl px-4 py-2.5 flex items-center justify-between border border-white/5 opacity-0"
                  >
                    <span className="text-white text-xs font-medium">
                      {t(QR_TABLE_CONTENT.phone.item2NameKey)}
                    </span>
                    <span className="text-[#FF5A2B] font-bold text-xs font-mono-receipt">
                      {t(QR_TABLE_CONTENT.phone.item2PriceKey)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* RIGHT COLUMN: HEADLINE, DESCRIPTION, FEATURES (4.PNG)    */}
          {/* ========================================================= */}
          <div className="lg:col-span-7 flex flex-col items-start space-y-6">
            {/* BADGE: NOUVEAU (ORANGE BORDER & TEXT) */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#FF5A2B] text-[11px] font-mono-receipt font-bold tracking-widest uppercase text-[#FF5A2B] select-none">
              <span>{t(QR_TABLE_CONTENT.badgeKey)}</span>
            </div>

            {/* HEADLINE: 2 LINES WITH ORANGE EMPHASIS */}
            <h2 className="font-display-condensed text-5xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight leading-[0.90] text-left select-none">
              <span className="block" style={{ color: "var(--text)" }}>
                {t(QR_TABLE_CONTENT.line1Key)}
              </span>
              <span className="block text-[#FF5A2B]">
                {t(QR_TABLE_CONTENT.line2Key)}
              </span>
            </h2>

            {/* SUBTITLE PARAGRAPH */}
            <p
              className="text-sm sm:text-base font-normal leading-relaxed max-w-xl text-left"
              style={{ color: "var(--text-soft)" }}
            >
              {t(QR_TABLE_CONTENT.subtitleKey)}
            </p>

            {/* 2 FEATURE CARDS (SIDE-BY-SIDE) */}
            <div ref={cardsRef} className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-xl pt-2">
              {/* CARD 1: MENU SUR SMARTPHONE */}
              <div
                className="qr-feature-card p-5 sm:p-6 rounded-2xl border transition-all duration-300 hover:border-[#FF5A2B]/40"
                style={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--line)",
                }}
              >
                <div className="w-9 h-9 rounded-xl border border-[#FF5A2B]/40 bg-[#FF5A2B]/10 flex items-center justify-center text-[#FF5A2B] mb-3">
                  {/* Smartphone Icon */}
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <rect x="6" y="2" width="12" height="20" rx="3" strokeWidth={2} />
                    <line x1="10" y1="18" x2="14" y2="18" strokeWidth={2} strokeLinecap="round" />
                  </svg>
                </div>
                <h3 className="text-base font-bold tracking-tight mb-1" style={{ color: "var(--text)" }}>
                  {t(QR_TABLE_CONTENT.features[0].titleKey)}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                  {t(QR_TABLE_CONTENT.features[0].descKey)}
                </p>
              </div>

              {/* CARD 2: ZÉRO ATTENTE */}
              <div
                className="qr-feature-card p-5 sm:p-6 rounded-2xl border transition-all duration-300 hover:border-[#FF5A2B]/40"
                style={{
                  backgroundColor: "var(--card)",
                  borderColor: "var(--line)",
                }}
              >
                <div className="w-9 h-9 rounded-xl border border-[#FF5A2B]/40 bg-[#FF5A2B]/10 flex items-center justify-center text-[#FF5A2B] mb-3">
                  {/* Lightning bolt icon */}
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M13 2L3 14h8v8l10-12h-8V2z" />
                  </svg>
                </div>
                <h3 className="text-base font-bold tracking-tight mb-1" style={{ color: "var(--text)" }}>
                  {t(QR_TABLE_CONTENT.features[1].titleKey)}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                  {t(QR_TABLE_CONTENT.features[1].descKey)}
                </p>
              </div>
            </div>

            {/* BOTTOM BANNER NOTE (AS IN 4.PNG) */}
            <div
              className="p-4 rounded-xl border text-xs sm:text-sm font-normal w-full max-w-xl transition-colors"
              style={{
                backgroundColor: "var(--card)",
                borderColor: "var(--line)",
                color: "var(--muted)",
              }}
            >
              {t(QR_TABLE_CONTENT.bannerNoteKey)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
