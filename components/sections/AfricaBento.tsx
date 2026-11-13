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
  const momoTicketRef = useRef<HTMLDivElement>(null);
  const deliveryDotRef = useRef<SVGCircleElement>(null);
  const deliveryPathRef = useRef<SVGPathElement>(null);
  const isInView = useInView(sectionRef, { threshold: 0.15, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || !sectionRef.current || prefersReduced) return;

    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Bento tiles cascade entrance
      const tiles = root.querySelectorAll(".bento-tile");
      if (tiles.length > 0) {
        animate(tiles, {
          opacity: [0, 1],
          translateY: [35, 0],
          duration: 700,
          delay: stagger(90),
          ease: "outExpo",
        });
      }

      // 2. Tile 01: 7 000 F ticket pop-in + continuous gentle oscillation
      if (momoTicketRef.current) {
        const ticketEl = momoTicketRef.current;
        animate(ticketEl, {
          scale: [0.7, 1],
          opacity: [0, 1],
          rotate: [-4, -1.5],
          duration: 750,
          delay: 450,
          ease: "outBack(1.4)",
          onComplete: () => {
            animate(ticketEl, {
              rotate: [-2.5, -0.5],
              alternate: true,
              loop: true,
              duration: 3200,
              ease: "inOutSine",
            });
          },
        });
      }

      // 3. Tile 01: Micro chat bubbles stagger
      const chatBubbles = root.querySelectorAll(".micro-chat-bubble");
      if (chatBubbles.length > 0) {
        animate(chatBubbles, {
          translateY: [15, 0],
          opacity: [0, 1],
          duration: 550,
          delay: stagger(300, { start: 600 }),
          ease: "outExpo",
        });
      }

      // 4. Tile 03: Signal bars chenille pulsation
      const signalBars = root.querySelectorAll(".signal-bar");
      if (signalBars.length > 0) {
        animate(signalBars, {
          opacity: [0.4, 1],
          scaleY: [0.65, 1],
          alternate: true,
          loop: true,
          duration: 700,
          delay: stagger(150),
          ease: "inOutQuad",
        });
      }

      // 5. Tile 06: Courier motion path along sinusoidal wave
      if (deliveryDotRef.current && deliveryPathRef.current) {
        try {
          const motion = svg.createMotionPath(deliveryPathRef.current);
          animate(deliveryDotRef.current, {
            translateX: motion.translateX,
            translateY: motion.translateY,
            duration: 3600,
            ease: "inOutSine",
            alternate: true,
            loop: true,
          });
        } catch {
          // Fallback animation if motionPath parser not available
          animate(deliveryDotRef.current, {
            translateX: [0, 280],
            translateY: [0, 15],
            duration: 3600,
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
      id="pense-pour-afrique"
      className="py-20 sm:py-28 relative overflow-hidden transition-colors select-none"
      style={{
        backgroundColor: "#FFF4E6",
        color: "#1A1410",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* ========================================================= */}
        {/* SECTION HEADER: LEFT-ALIGNED (5EME.PNG)                   */}
        {/* ========================================================= */}
        <div className="max-w-3xl mb-12 sm:mb-16">
          <span className="block font-mono-receipt text-xs sm:text-sm font-bold tracking-wider text-[#E8181B] uppercase mb-3">
            {t(AFRICA_BENTO_CONTENT.badgeKey)}
          </span>

          <h2 className="font-display-condensed text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-black uppercase tracking-tight leading-[0.90] text-left">
            <span className="block text-[#1A1410]">
              {t(AFRICA_BENTO_CONTENT.line1Key)}
            </span>
            <span className="block text-[#E8181B]">
              {t(AFRICA_BENTO_CONTENT.line2Key)}
            </span>
          </h2>
        </div>

        {/* ========================================================= */}
        {/* BENTO GRID (6 TILES MATCHING 5EME.PNG EXACTLY)            */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* ======================================================= */}
          {/* TILE 01: MOBILE MONEY NATIF (LEFT COLUMN - RED CARD)    */}
          {/* ======================================================= */}
          <div className="lg:col-span-6 bento-tile rounded-[32px] sm:rounded-[36px] bg-[#E8181B] p-7 sm:p-9 text-white flex flex-col justify-between shadow-xl opacity-0">
            <div>
              {/* TAG: 01 · PAIEMENT */}
              <span className="font-mono-receipt text-[10px] font-bold tracking-wider uppercase text-white/80 block mb-2">
                {t(AFRICA_BENTO_CONTENT.tile1.tagKey)}
              </span>

              {/* TITLE */}
              <h3 className="font-display-condensed text-3xl sm:text-4xl lg:text-[2.6rem] font-black tracking-tight uppercase text-white mb-2 leading-[0.92]">
                {t(AFRICA_BENTO_CONTENT.tile1.titleKey)}
              </h3>

              {/* DESCRIPTION */}
              <p className="text-xs sm:text-sm text-white/90 font-normal leading-relaxed max-w-lg mb-6">
                {t(AFRICA_BENTO_CONTENT.tile1.descKey)}
              </p>

              {/* PAYMENT OPERATOR PILLS */}
              <div className="flex flex-wrap items-center gap-2 mb-8">
                {["MTN MoMo", "Moov Money", "Orange Money", "Wave", "Airtel Money"].map((op) => (
                  <span
                    key={op}
                    className="px-3.5 py-1.5 rounded-full border border-white/20 bg-black/15 text-white text-[11px] font-mono-receipt font-semibold tracking-wide transition-all duration-200 hover:bg-white/20 hover:scale-105 cursor-pointer"
                  >
                    {op}
                  </span>
                ))}
              </div>
            </div>

            {/* BOTTOM GRAPHIC: TICKET 7 000 F + MICRO WHATSAPP CHAT */}
            <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4 pt-2">
              {/* WHITE CONFIRMED TICKET */}
              <div
                ref={momoTicketRef}
                className="w-full sm:w-[215px] rounded-2xl bg-white p-4 text-[#1A1410] shadow-2xl border border-gray-100 select-none opacity-0 shrink-0"
                style={{ transform: "rotate(-2deg)" }}
              >
                <div className="font-mono-receipt text-[9px] uppercase font-bold tracking-wider text-gray-500">
                  {t(AFRICA_BENTO_CONTENT.tile1.ticketConfirmKey)}
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-display-condensed font-black text-3xl sm:text-4xl text-[#1A1410] tracking-tight">
                    {t(AFRICA_BENTO_CONTENT.tile1.ticketAmountKey)}
                  </span>
                  <div className="w-7 h-7 rounded-full bg-[#E8181B] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    ✓
                  </div>
                </div>
                <div className="font-mono-receipt text-[9px] text-gray-400 mt-2 font-medium">
                  {t(AFRICA_BENTO_CONTENT.tile1.ticketMetaKey)}
                </div>
              </div>

              {/* MICRO CHAT BUBBLES */}
              <div className="space-y-2 w-full sm:max-w-[210px] flex flex-col items-end">
                {/* Bubble 1: User */}
                <div className="micro-chat-bubble bg-white text-black text-[11px] font-medium px-3.5 py-2 rounded-2xl rounded-tr-xs shadow-md opacity-0 text-left">
                  {t(AFRICA_BENTO_CONTENT.tile1.chat1Key)}
                </div>
                {/* Bubble 2: Bot */}
                <div className="micro-chat-bubble bg-[#B81316] text-white text-[11px] font-medium px-3.5 py-2 rounded-2xl rounded-tl-xs shadow-md border border-white/10 opacity-0 self-start text-left">
                  {t(AFRICA_BENTO_CONTENT.tile1.chat2Key)}
                </div>
                {/* Bubble 3: User */}
                <div className="micro-chat-bubble bg-white text-black text-[11px] font-bold px-3.5 py-2 rounded-2xl rounded-tr-xs shadow-md opacity-0 text-left">
                  {t(AFRICA_BENTO_CONTENT.tile1.chat3Key)}
                </div>
              </div>
            </div>
          </div>

          {/* ======================================================= */}
          {/* RIGHT COLUMN: 4 TILES 2x2 GRID (TILES 02 TO 05)         */}
          {/* ======================================================= */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* TILE 02: WHATSAPP (DARK CHARCOAL) */}
            <div className="bento-tile rounded-[28px] sm:rounded-[32px] bg-[#141415] p-6 sm:p-7 text-white flex flex-col justify-between shadow-xl border border-white/5 opacity-0 min-h-[190px]">
              <div>
                <span className="font-mono-receipt text-[10px] tracking-wider uppercase text-gray-400 block mb-2 font-bold">
                  {t(AFRICA_BENTO_CONTENT.tile2.tagKey)}
                </span>
                <h3 className="font-display-condensed text-3xl sm:text-4xl font-black text-white uppercase tracking-tight mb-2 leading-[0.92]">
                  {t(AFRICA_BENTO_CONTENT.tile2.titleKey)}
                </h3>
              </div>
              <p className="text-xs sm:text-[13px] text-gray-400 font-normal leading-relaxed mt-2">
                {t(AFRICA_BENTO_CONTENT.tile2.descKey)}
              </p>
            </div>

            {/* TILE 03: FAIBLE DÉBIT (DARK CHARCOAL + SIGNAL GAUGE) */}
            <div className="bento-tile rounded-[28px] sm:rounded-[32px] bg-[#141415] p-6 sm:p-7 text-white flex flex-col justify-between shadow-xl border border-white/5 opacity-0 min-h-[190px]">
              <div>
                <span className="font-mono-receipt text-[10px] tracking-wider uppercase text-gray-400 block mb-2 font-bold">
                  {t(AFRICA_BENTO_CONTENT.tile3.tagKey)}
                </span>
                <h3 className="font-display-condensed text-3xl sm:text-4xl font-black text-white uppercase tracking-tight mb-2 leading-[0.92]">
                  {t(AFRICA_BENTO_CONTENT.tile3.titleKey)}
                </h3>
                <p className="text-xs sm:text-[13px] text-gray-400 font-normal leading-relaxed mt-2">
                  {t(AFRICA_BENTO_CONTENT.tile3.descKey)}
                </p>
              </div>

              {/* 4 SIGNAL BARS GAUGE */}
              <div className="flex items-end gap-1.5 h-6 pt-3">
                <div className="signal-bar w-2 h-2.5 rounded-xs bg-[#FF5A2B] origin-bottom" />
                <div className="signal-bar w-2 h-3.5 rounded-xs bg-[#FF5A2B] origin-bottom" />
                <div className="signal-bar w-2 h-5 rounded-xs bg-[#383840] origin-bottom" />
                <div className="signal-bar w-2 h-6 rounded-xs bg-[#383840] origin-bottom" />
              </div>
            </div>

            {/* TILE 04: FR • EN • PT (WHITE CARD) */}
            <div className="bento-tile rounded-[28px] sm:rounded-[32px] bg-white p-6 sm:p-7 text-[#1A1410] flex flex-col justify-between shadow-md border border-[#EADBCC]/60 opacity-0 min-h-[190px]">
              <div>
                <span className="font-mono-receipt text-[10px] tracking-wider uppercase text-gray-500 block mb-2 font-bold">
                  {t(AFRICA_BENTO_CONTENT.tile4.tagKey)}
                </span>
                <h3 className="font-display-condensed text-3xl sm:text-4xl font-black text-[#1A1410] uppercase tracking-tight mb-2 leading-[0.92]">
                  {t(AFRICA_BENTO_CONTENT.tile4.titleKey)}
                </h3>
              </div>
              <p className="text-xs sm:text-[13px] text-[#56463C] font-normal leading-relaxed mt-2">
                {t(AFRICA_BENTO_CONTENT.tile4.descKey)}
              </p>
            </div>

            {/* TILE 05: HUMAIN (WHITE CARD) */}
            <div className="bento-tile rounded-[28px] sm:rounded-[32px] bg-white p-6 sm:p-7 text-[#1A1410] flex flex-col justify-between shadow-md border border-[#EADBCC]/60 opacity-0 min-h-[190px]">
              <div>
                <span className="font-mono-receipt text-[10px] tracking-wider uppercase text-gray-500 block mb-2 font-bold">
                  {t(AFRICA_BENTO_CONTENT.tile5.tagKey)}
                </span>
                <h3 className="font-display-condensed text-3xl sm:text-4xl font-black text-[#1A1410] uppercase tracking-tight mb-2 leading-[0.92]">
                  {t(AFRICA_BENTO_CONTENT.tile5.titleKey)}
                </h3>
              </div>
              <p className="text-xs sm:text-[13px] text-[#56463C] font-normal leading-relaxed mt-2">
                {t(AFRICA_BENTO_CONTENT.tile5.descKey)}
              </p>
            </div>
          </div>

          {/* ======================================================= */}
          {/* TILE 06: VOS LIVREURS (BOTTOM FULL BANNER - ORANGE)     */}
          {/* ======================================================= */}
          <div className="col-span-1 lg:col-span-12 bento-tile rounded-[32px] sm:rounded-[36px] bg-[#FF5A2B] p-8 sm:p-10 text-[#1A1410] shadow-xl opacity-0">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* LEFT: TEXT */}
              <div className="lg:col-span-6 flex flex-col items-start">
                <span className="font-mono-receipt text-[10px] font-bold tracking-wider uppercase text-[#1A1410]/75 block mb-2">
                  {t(AFRICA_BENTO_CONTENT.tile6.tagKey)}
                </span>
                <h3 className="font-display-condensed text-3xl sm:text-4xl lg:text-[2.6rem] font-black uppercase tracking-tight text-[#1A1410] mb-3 leading-[0.92]">
                  {t(AFRICA_BENTO_CONTENT.tile6.titleKey)}
                </h3>
                <p className="text-xs sm:text-sm text-[#1A1410]/85 font-medium leading-relaxed max-w-lg">
                  {t(AFRICA_BENTO_CONTENT.tile6.descKey)}
                </p>
              </div>

              {/* RIGHT: ANIMATED SINUSOIDAL WAVY DOTTED DELIVERY PATH */}
              <div className="lg:col-span-6 relative w-full h-32 flex items-center justify-center">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 500 120" fill="none">
                  {/* Sinusoidal wavy dotted line */}
                  <path
                    ref={deliveryPathRef}
                    id="africa-delivery-wave"
                    d="M 50 80 C 120 20, 160 110, 250 60 C 340 10, 380 110, 450 60"
                    stroke="#1A1410"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray="6 8"
                  />

                  {/* Resto Endpoint (Left) */}
                  <g transform="translate(50, 80)">
                    <circle r="9" fill="none" stroke="#1A1410" strokeWidth="3" />
                    <circle r="4" fill="#1A1410" />
                    <text
                      y="26"
                      textAnchor="middle"
                      className="font-mono-receipt text-[11px] font-bold fill-[#1A1410]"
                    >
                      {t(AFRICA_BENTO_CONTENT.tile6.restoKey)}
                    </text>
                  </g>

                  {/* Client Endpoint (Right) */}
                  <g transform="translate(450, 60)">
                    <circle r="9" fill="none" stroke="#1A1410" strokeWidth="3" />
                    <circle r="4" fill="#1A1410" />
                    <text
                      y="26"
                      textAnchor="middle"
                      className="font-mono-receipt text-[11px] font-bold fill-[#1A1410]"
                    >
                      {t(AFRICA_BENTO_CONTENT.tile6.clientKey)}
                    </text>
                  </g>

                  {/* Moving Courier Marker Dot along Path */}
                  <circle
                    ref={deliveryDotRef}
                    r="8"
                    fill="#FFFFFF"
                    stroke="#1A1410"
                    strokeWidth="3"
                    className="shadow-md"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
