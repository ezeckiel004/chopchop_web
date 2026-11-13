"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { animate, createScope, stagger, utils, svg } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { HERO_CONTENT } from "@/content/landing";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import ZigzagEdge from "@/components/ui/ZigzagEdge";

export default function Hero() {
  const t = useTranslations("landing");
  const rootRef = useRef<HTMLElement>(null);
  const underlineSvgRef = useRef<SVGSVGElement>(null);
  const sandwichCardRef = useRef<HTMLDivElement>(null);
  const ticketRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLDivElement>(null);
  const totalAmountRef = useRef<HTMLSpanElement>(null);
  const pillDeliveryRef = useRef<HTMLDivElement>(null);
  const pillWhatsappRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!rootRef.current || prefersReduced) return;

    const root = rootRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Headline masked line reveal
      const spans = root.querySelectorAll(".hero-headline-line span");
      if (spans.length > 0) {
        animate(spans, {
          translateY: ["100%", "0%"],
          duration: 900,
          ease: "outExpo",
          delay: stagger(100, { start: 150 }),
        });
      }

      // 2. Underline SVG brush stroke draw
      if (underlineSvgRef.current) {
        const path = underlineSvgRef.current.querySelector("path");
        if (path) {
          try {
            const drawable = svg.createDrawable(path);
            animate(drawable, {
              draw: ["0 0", "0 1"],
              duration: 750,
              ease: "outExpo",
              delay: 750,
            });
          } catch {
            animate(path, {
              strokeDashoffset: [400, 0],
              duration: 750,
              ease: "outExpo",
              delay: 750,
            });
          }
        }
      }

      // 3. Sandwich card entrance + subtle floating
      if (sandwichCardRef.current) {
        const sandwichEl = sandwichCardRef.current;
        animate(sandwichEl, {
          opacity: [0, 1],
          translateY: [30, 0],
          duration: 800,
          ease: "outExpo",
          onComplete: () => {
            animate(sandwichEl, {
              translateY: [-6, 6],
              alternate: true,
              loop: true,
              ease: "inOutSine",
              duration: 3200,
            });
          },
        });
      }

      // 4. Ticket receipt printing (clipPath)
      if (ticketRef.current) {
        const ticketEl = ticketRef.current;
        animate(ticketEl, {
          clipPath: ["inset(0% 0% 100% 0%)", "inset(0% 0% 0% 0%)"],
          duration: 1000,
          ease: "outQuart",
          delay: 300,
          onComplete: () => {
            // Elastic rubber stamp
            if (stampRef.current) {
              const stampEl = stampRef.current;
              animate(stampEl, {
                scale: [1.6, 1],
                duration: 750,
                ease: "outElastic(1, .6)",
              });
            }

            // Total amount counter
            const counter = { val: 0 };
            animate(counter, {
              val: HERO_CONTENT.receipt.totalAmount,
              duration: 1000,
              ease: "outExpo",
              onUpdate: () => {
                if (totalAmountRef.current) {
                  totalAmountRef.current.textContent = `${utils
                    .round(counter.val, 0)
                    .toLocaleString("fr-FR")} F`;
                }
              },
            });
          },
        });
      }

      // 5. Floating pills pop-in + floating out of phase
      if (pillDeliveryRef.current && pillWhatsappRef.current) {
        const pillDeliveryEl = pillDeliveryRef.current;
        const pillWhatsappEl = pillWhatsappRef.current;
        animate([pillDeliveryEl, pillWhatsappEl], {
          scale: [0.75, 1],
          duration: 600,
          ease: "outBack(1.4)",
          delay: stagger(180, { start: 800 }),
          onComplete: () => {
            animate(pillDeliveryEl, {
              translateY: [-5, 5],
              alternate: true,
              loop: true,
              ease: "inOutSine",
              duration: 2800,
            });
            animate(pillWhatsappEl, {
              translateY: [5, -5],
              alternate: true,
              loop: true,
              ease: "inOutSine",
              duration: 2500,
            });
          },
        });
      }
    });

    // 6. Smooth mouse parallax (desktop only)
    let animationFrameId: number;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      targetX = (e.clientX / innerWidth - 0.5) * 2;
      targetY = (e.clientY / innerHeight - 0.5) * 2;
    };

    const updateParallax = () => {
      currentX += (targetX - currentX) * 0.04;
      currentY += (targetY - currentY) * 0.04;

      if (sandwichCardRef.current) {
        sandwichCardRef.current.style.transform = `translate3d(${currentX * 12}px, ${currentY * 12}px, 0)`;
      }
      if (ticketRef.current) {
        ticketRef.current.style.transform = `rotate(3.5deg) translate3d(${currentX * -10}px, ${currentY * -10}px, 0)`;
      }

      animationFrameId = requestAnimationFrame(updateParallax);
    };

    if (window.innerWidth >= 1024) {
      window.addEventListener("mousemove", handleMouseMove, { passive: true });
      animationFrameId = requestAnimationFrame(updateParallax);
    }

    return () => {
      scope.revert();
      if (window.innerWidth >= 1024) {
        window.removeEventListener("mousemove", handleMouseMove);
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [prefersReduced]);

  return (
    <section
      ref={rootRef}
      id="accueil"
      className="relative pt-24 sm:pt-28 pb-8 sm:pb-10 flex items-center overflow-hidden"
      style={{
        backgroundColor: "var(--bg)",
        color: "var(--text)",
      }}
    >
      {/* BACKGROUND FLOATING FOOD ICONS & BOTTLES (MATCHING OTHER PUBLIC PAGES, SUBTLE OPACITY 0.04-0.08) */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden select-none" aria-hidden="true">
        {/* Bouteille haut droite */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://cdn-icons-png.flaticon.com/512/6201/6201416.png"
          alt=""
          className="absolute top-[8%] right-[30%] w-[36px] sm:w-[42px] opacity-[0.08] animate-float-medium -rotate-[20deg]"
          style={{ animationDelay: "1.5s" }}
        />

        {/* Tomate haut gauche */}
        <div
          className="absolute top-[14%] left-[6%] text-[50px] sm:text-[60px] opacity-[0.06] animate-float-slow -rotate-12 grayscale-[0.2]"
          style={{ animationDelay: "0s" }}
        >
          🍅
        </div>

        {/* Piment milieu gauche */}
        <div
          className="absolute top-[42%] left-[4%] text-[40px] sm:text-[46px] opacity-[0.06] animate-float-medium rotate-12 grayscale-[0.2]"
          style={{ animationDelay: "2s" }}
        >
          🌶️
        </div>

        {/* Citron bas gauche */}
        <div
          className="absolute bottom-[16%] left-[10%] text-[48px] sm:text-[54px] opacity-[0.05] animate-float-slow rotate-45 grayscale-[0.2]"
          style={{ animationDelay: "1s" }}
        >
          🍋
        </div>

        {/* Bouteille bas gauche */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://cdn-icons-png.flaticon.com/512/6201/6201416.png"
          alt=""
          className="absolute bottom-[10%] left-[24%] w-[30px] sm:w-[35px] opacity-[0.08] animate-float-slow rotate-12"
          style={{ animationDelay: "2.2s" }}
        />

        {/* Pastèque bas centre */}
        <div
          className="absolute bottom-[8%] right-[42%] text-[54px] sm:text-[64px] opacity-[0.04] animate-float-slow rotate-[15deg] grayscale-[0.2]"
          style={{ animationDelay: "0.5s" }}
        >
          🍉
        </div>

        {/* Avocat milieu droite */}
        <div
          className="absolute top-[68%] right-[10%] text-[44px] sm:text-[50px] opacity-[0.06] animate-float-fast -rotate-6 grayscale-[0.2]"
          style={{ animationDelay: "3s" }}
        >
          🥑
        </div>

        {/* Petite tomate haut droite */}
        <div
          className="absolute top-[26%] right-[5%] text-[36px] sm:text-[42px] opacity-[0.05] animate-float-fast -rotate-15 grayscale-[0.2]"
          style={{ animationDelay: "2.5s" }}
        >
          🍅
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* ========================================================= */}
          {/* LEFT COLUMN: HERO HEADLINE, PARAGRAPH, CTAS, TRUST BADGES */}
          {/* ========================================================= */}
          <div className="lg:col-span-7 flex flex-col items-start space-y-6">
            {/* 1. TOP BADGE: NOUVEAU · COMMANDE PAR QR, WHATSAPP & MOBILE MONEY */}
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#E8181B] text-[11px] font-mono-receipt font-bold tracking-wider uppercase select-none shadow-sm transition-colors"
              style={{
                backgroundColor: "var(--card)",
                color: "var(--text)",
              }}
            >
              <span>{t(HERO_CONTENT.badgeKey)}</span>
            </div>

            {/* 2. MAIN HEADLINE WITH 4 MASKED LINES */}
            <h1
              className="font-display-condensed text-5xl sm:text-7xl lg:text-[5.75rem] tracking-tight text-left select-none leading-[0.90] uppercase"
              style={{ color: "var(--text)" }}
            >
              <span className="block overflow-hidden hero-headline-line">
                <span className="inline-block transform">{t(HERO_CONTENT.headlineLine1Key)}</span>
              </span>
              <span className="block overflow-hidden hero-headline-line">
                <span className="inline-block transform">{t(HERO_CONTENT.headlineLine2Key)}</span>
              </span>
              <span className="block overflow-hidden hero-headline-line">
                <span className="inline-block transform">{t(HERO_CONTENT.headlineLine3Key)}</span>
              </span>
              <span className="relative block overflow-hidden hero-headline-line text-[#E8181B]">
                <span className="inline-block transform">{t(HERO_CONTENT.headlineLine4Key)}</span>
              </span>
            </h1>

            {/* HAND-DRAWN DYNAMIC UNDERLINE SVG UNDER LIVRÉE VITE. */}
            <div className="w-full max-w-[340px] sm:max-w-[420px] -mt-3.5 sm:-mt-4">
              <svg
                ref={underlineSvgRef}
                className="w-full h-3.5 text-[#FF5A2B] overflow-visible pointer-events-none"
                viewBox="0 0 380 14"
                fill="none"
              >
                <path
                  d="M 4 8 C 80 13, 220 4, 376 9"
                  stroke="#FF5A2B"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray="400"
                  strokeDashoffset="0"
                />
              </svg>
            </div>

            {/* 3. PARAGRAPH / SUBTITLE */}
            <p
              className="text-base sm:text-lg max-w-xl font-normal leading-relaxed text-left transition-colors"
              style={{ color: "var(--text-soft)" }}
            >
              {t(HERO_CONTENT.descriptionKey)}
            </p>

            {/* 4. ACTION BUTTONS */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/restaurants"
                className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full font-bold text-base text-white tracking-wide shadow-lg shadow-[#E8181B]/30 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] bg-[#E8181B]"
              >
                <span>{t(HERO_CONTENT.ctaOrderKey)}</span>
                <span className="text-lg leading-none">→</span>
              </Link>

              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-semibold text-base transition-all duration-200 hover:border-[#E8181B] hover:scale-[1.02]"
                style={{
                  border: "1px solid var(--line)",
                  backgroundColor: "var(--card)",
                  color: "var(--text)",
                }}
              >
                <span>{t(HERO_CONTENT.ctaRestoKey)}</span>
              </Link>
            </div>

            {/* 5. PAYMENT TRUST BADGES ROW */}
            <div className="flex flex-wrap items-center gap-2.5 pt-4 text-xs font-mono-receipt">
              <span
                className="uppercase tracking-wider font-bold transition-colors"
                style={{ color: "var(--muted)" }}
              >
                {t(HERO_CONTENT.paymentLabelKey)}
              </span>
              {["MTN MoMo", "Moov Money", "Orange Money", "Wave"].map((pName) => (
                <span
                  key={pName}
                  className="px-3.5 py-1 rounded-full text-[11px] font-semibold transition-colors shadow-2xs"
                  style={{
                    border: "1px solid var(--line)",
                    backgroundColor: "var(--card)",
                    color: "var(--text-soft)",
                  }}
                >
                  {pName}
                </span>
              ))}
            </div>
          </div>

          {/* ========================================================= */}
          {/* RIGHT COLUMN: SANDWICH CARD + RECEIPT TICKET + PILLS      */}
          {/* ========================================================= */}
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[560px] sm:min-h-[620px]">
            {/* FLOATING PILL 1: LIVRÉ EN < 25 MIN (TOP-LEFT, TILTED -8 DEG) */}
            <div
              ref={pillDeliveryRef}
              className="absolute -top-3 left-0 sm:-left-6 z-30 px-5 py-2 rounded-full bg-[#E8181B] text-white shadow-2xl font-mono-receipt text-xs font-bold tracking-wider uppercase transform -rotate-8 select-none"
            >
              {t(HERO_CONTENT.pillDeliveryKey)}
            </div>

            {/* FLOATING PILL 2: WHATSAPP CARD (BOTTOM-LEFT) */}
            <div
              ref={pillWhatsappRef}
              className="absolute bottom-6 -left-4 sm:-left-8 z-30 px-4 py-3 rounded-2xl bg-white shadow-2xl border border-gray-100 flex items-center gap-3 select-none"
            >
              <div className="w-9 h-9 rounded-full bg-[#E8181B] text-white flex items-center justify-center font-bold text-sm shadow-md">
                W
              </div>
              <div className="font-sans text-left">
                <div className="font-bold text-xs text-black leading-tight">
                  {t(HERO_CONTENT.waTitleKey)}
                </div>
                <div className="text-[10px] text-gray-500 font-medium">
                  {t(HERO_CONTENT.waSubtitleKey)}
                </div>
              </div>
            </div>

            {/* WHITE SANDWICH PHOTO CONTAINER CARD */}
            <div
              ref={sandwichCardRef}
              className="relative w-[320px] sm:w-[380px] h-[480px] sm:h-[550px] rounded-[36px] bg-white overflow-hidden shadow-2xl z-10 border border-gray-200"
            >
              <Image
                src="/hero_tall_sandwich.jpg"
                alt="ChopChop Gourmet Sandwich"
                fill
                priority
                className="object-cover object-top"
                sizes="(max-width: 768px) 320px, 380px"
              />
            </div>

            {/* THE RECEIPT TICKET ("TICKET DE CAISSE") - SHIFTED DOWN AS IN MOCKUP */}
            <div
              ref={ticketRef}
              className="absolute top-24 sm:top-28 lg:top-32 -right-2 sm:-right-8 z-20 w-[290px] sm:w-[325px] rounded-t-2xl shadow-2xl overflow-hidden select-none"
              style={{
                backgroundColor: "#FFFDF8",
                borderTop: "1px solid #E5E0D5",
                borderLeft: "1px solid #E5E0D5",
                borderRight: "1px solid #E5E0D5",
                transform: "rotate(3.5deg)",
                boxShadow: "0 25px 60px rgba(0, 0, 0, 0.45)",
              }}
            >
              <div className="p-5 pb-3 space-y-2 font-mono-receipt text-xs text-[#1A1410]">
                {/* RECEIPT HEADER */}
                <div className="flex items-center justify-between">
                  <span className="font-black text-lg tracking-wider text-[#1A1410]">
                    {t(HERO_CONTENT.receipt.titleKey)}
                  </span>
                  <span className="font-bold text-sm text-[#E8181B]">
                    {t(HERO_CONTENT.receipt.numberKey)}
                  </span>
                </div>

                {/* TABLE INFO */}
                <div className="text-[10px] text-gray-500 tracking-wider">
                  {t(HERO_CONTENT.receipt.tableKey)}
                </div>

                {/* DOTTED SEPARATOR */}
                <div className="border-b border-dotted border-gray-400 my-2" />

                {/* 4 ITEMS */}
                <div className="space-y-1.5 text-[11px]">
                  {HERO_CONTENT.receipt.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-gray-900 font-medium">
                      <span>{t(item.nameKey)}</span>
                      <span className="font-bold">{t(item.priceKey)}</span>
                    </div>
                  ))}
                </div>

                {/* DOTTED SEPARATOR */}
                <div className="border-b border-dotted border-gray-400 my-2" />

                {/* TOTAL */}
                <div className="flex justify-between items-baseline pt-1">
                  <span className="font-bold text-xs uppercase tracking-wider text-[#1A1410]">
                    {t(HERO_CONTENT.receipt.totalLabelKey)}
                  </span>
                  <span
                    ref={totalAmountRef}
                    className="font-black text-2xl text-[#1A1410] tracking-tight"
                  >
                    7 000 F
                  </span>
                </div>

                {/* PAYMENT STATUS PILL */}
                <div className="pt-2">
                  <div className="bg-[#141415] text-white rounded-xl py-2 px-3 text-center text-xs font-bold tracking-wide flex items-center justify-center gap-1.5 shadow-sm">
                    <span>{t(HERO_CONTENT.receipt.paymentBadgeKey)}</span>
                  </div>
                </div>

                {/* BOTTOM ROW: RUBBER STAMP + QR CODE */}
                <div className="pt-3 pb-1 flex items-center justify-between">
                  {/* RUBBER STAMP: EN PRÉPARATION */}
                  <div
                    ref={stampRef}
                    className="border-2 border-[#E8181B] text-[#E8181B] px-3 py-1.5 rounded-lg font-display-condensed text-xs font-black tracking-widest uppercase transform -rotate-2 select-none"
                  >
                    {t(HERO_CONTENT.receipt.statusKey)}
                  </div>

                  {/* QR CODE SVG */}
                  <div className="w-13 h-13 bg-white border border-gray-300 rounded p-1 flex items-center justify-center shadow-xs">
                    <svg className="w-full h-full text-black" viewBox="0 0 25 25" fill="currentColor">
                      {/* Top-Left Finder */}
                      <rect x="1" y="1" width="7" height="7" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      <rect x="3" y="3" width="3" height="3" fill="currentColor" />
                      {/* Top-Right Finder */}
                      <rect x="17" y="1" width="7" height="7" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      <rect x="19" y="3" width="3" height="3" fill="currentColor" />
                      {/* Bottom-Left Finder */}
                      <rect x="1" y="17" width="7" height="7" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      <rect x="3" y="19" width="3" height="3" fill="currentColor" />
                      {/* Data Dots */}
                      <rect x="10" y="2" width="2" height="2" />
                      <rect x="13" y="2" width="2" height="2" />
                      <rect x="10" y="6" width="2" height="2" />
                      <rect x="10" y="10" width="5" height="5" />
                      <rect x="2" y="10" width="2" height="2" />
                      <rect x="6" y="10" width="2" height="2" />
                      <rect x="17" y="10" width="2" height="2" />
                      <rect x="21" y="10" width="2" height="2" />
                      <rect x="10" y="17" width="2" height="2" />
                      <rect x="13" y="20" width="2" height="2" />
                      <rect x="17" y="17" width="3" height="3" />
                      <rect x="21" y="21" width="3" height="3" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* TORN RECEIPT ZIGZAG BOTTOM EDGE */}
              <ZigzagEdge fill="#FFFDF8" position="bottom" toothWidth={16} toothHeight={9} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
