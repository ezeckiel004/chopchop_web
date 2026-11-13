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
  const sandwichRef = useRef<HTMLDivElement>(null);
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
          delay: stagger(120, { start: 150 }),
        });
      }

      // 2. Underline SVG draw
      if (underlineSvgRef.current) {
        const path = underlineSvgRef.current.querySelector("path");
        if (path) {
          try {
            const drawable = svg.createDrawable(path);
            animate(drawable, {
              draw: ["0 0", "0 1"],
              duration: 700,
              ease: "outExpo",
              delay: 800,
            });
          } catch {
            // Fallback for svg drawable if not supported
            animate(path, {
              strokeDashoffset: [200, 0],
              duration: 700,
              ease: "outExpo",
              delay: 800,
            });
          }
        }
      }

      // 3. Sandwich entrance + infinite floating
      if (sandwichRef.current) {
        const sandwichEl = sandwichRef.current;
        animate(sandwichEl, {
          opacity: [0, 1],
          rotate: [-6, 0],
          translateY: [40, 0],
          duration: 1000,
          ease: "outExpo",
          onComplete: () => {
            animate(sandwichEl, {
              translateY: [-8, 8],
              alternate: true,
              loop: true,
              ease: "inOutSine",
              duration: 2500,
            });
          },
        });
      }

      // 4. Ticket receipt printing (clipPath)
      if (ticketRef.current) {
        const ticketEl = ticketRef.current;
        animate(ticketEl, {
          clipPath: ["inset(0% 0% 100% 0%)", "inset(0% 0% 0% 0%)"],
          duration: 1100,
          ease: "outQuart",
          delay: 400,
          onComplete: () => {
            // Stamp pop with outElastic
            if (stampRef.current) {
              const stampEl = stampRef.current;
              animate(stampEl, {
                scale: [1.6, 1],
                opacity: [0, 1],
                duration: 800,
                ease: "outElastic(1, .6)",
              });
            }

            // Total amount counter
            const counter = { val: 0 };
            animate(counter, {
              val: HERO_CONTENT.receipt.totalAmount,
              duration: 1200,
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
          scale: [0.8, 1],
          opacity: [0, 1],
          duration: 600,
          ease: "outBack(1.4)",
          delay: stagger(180, { start: 900 }),
          onComplete: () => {
            animate(pillDeliveryEl, {
              translateY: [-6, 6],
              alternate: true,
              loop: true,
              ease: "inOutSine",
              duration: 2900,
            });
            animate(pillWhatsappEl, {
              translateY: [6, -6],
              alternate: true,
              loop: true,
              ease: "inOutSine",
              duration: 2600,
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
      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;

      if (sandwichRef.current) {
        sandwichRef.current.style.transform = `translate3d(${currentX * 18}px, ${currentY * 18}px, 0)`;
      }
      if (ticketRef.current) {
        ticketRef.current.style.transform = `translate3d(${currentX * -14}px, ${currentY * -14}px, 0)`;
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
      className="relative min-h-[92vh] pt-28 pb-20 flex items-center overflow-hidden"
      style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}
    >
      {/* BACKGROUND TEXTURE & AMBIENT GLOW */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] rounded-full blur-[140px] opacity-15 pointer-events-none"
        style={{
          background: "radial-gradient(circle, #E8181B 0%, #FF5A2B 70%, transparent 100%)",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* LEFT COLUMN: HERO CONTENT */}
          <div className="lg:col-span-7 flex flex-col items-start space-y-6">
            {/* BADGE */}
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-mono-receipt tracking-wider uppercase shadow-sm"
              style={{
                borderColor: "var(--line)",
                backgroundColor: "var(--card)",
                color: "var(--text-soft)",
              }}
            >
              <span className="w-2 h-2 rounded-full bg-[#E8181B] animate-pulse" />
              <span>{t(HERO_CONTENT.badgeKey)}</span>
            </div>

            {/* HEADLINE WITH MASKED SPANS */}
            <h1 className="font-display-condensed text-5xl sm:text-7xl lg:text-[5.5rem] tracking-tight text-left select-none leading-[0.92]">
              <span className="block overflow-hidden hero-headline-line">
                <span className="inline-block transform">{t(HERO_CONTENT.headlineLine1Key)}</span>
              </span>
              <span className="block overflow-hidden hero-headline-line">
                <span className="inline-block transform">{t(HERO_CONTENT.headlineLine2Key)}</span>
              </span>
              <span className="relative block overflow-hidden hero-headline-line text-[#E8181B]">
                <span className="inline-block transform">{t(HERO_CONTENT.headlineLine3Key)}</span>
                {/* SVG DRAWABLE UNDERLINE */}
                <svg
                  ref={underlineSvgRef}
                  className="absolute -bottom-1 left-0 w-64 sm:w-80 h-3 text-[#E8181B] pointer-events-none"
                  viewBox="0 0 300 12"
                  fill="none"
                >
                  <path
                    d="M 5 6 Q 75 11, 150 6 T 295 7"
                    stroke="#E8181B"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="300"
                    strokeDashoffset="0"
                  />
                </svg>
              </span>
            </h1>

            {/* DESCRIPTION */}
            <p
              className="text-base sm:text-lg max-w-xl font-normal leading-relaxed text-left"
              style={{ color: "var(--text-soft)" }}
            >
              {t(HERO_CONTENT.descriptionKey)}
            </p>

            {/* ACTION BUTTONS */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/restaurants"
                className="group inline-flex items-center gap-3 px-8 py-4 rounded-full font-bold text-base text-white tracking-wide shadow-xl shadow-[#E8181B]/25 transition-all duration-200 transform hover:scale-[1.03] active:scale-[0.98]"
                style={{ background: "var(--grad-cta)" }}
              >
                <span>{t(HERO_CONTENT.ctaOrderKey)}</span>
                <svg
                  className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>

              <Link
                href="#a-propos"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-full font-semibold text-sm border transition-colors hover:border-[#E8181B]"
                style={{
                  borderColor: "var(--line)",
                  backgroundColor: "var(--card)",
                  color: "var(--text)",
                }}
              >
                <span>{t(HERO_CONTENT.ctaStoryKey)}</span>
              </Link>
            </div>
          </div>

          {/* RIGHT COLUMN: VISUAL COMPOSITION (SANDWICH + RECEIPT + PILLS) */}
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[460px] sm:min-h-[520px]">
            {/* FLOATING PILL: DELIVERY TIME */}
            <div
              ref={pillDeliveryRef}
              className="absolute -top-3 left-4 sm:-left-6 z-30 px-4 py-2.5 rounded-2xl border shadow-xl flex items-center gap-2.5 backdrop-blur-md"
              style={{
                borderColor: "var(--line)",
                backgroundColor: "color-mix(in srgb, var(--card) 95%, transparent)",
                color: "var(--text)",
              }}
            >
              <div className="w-8 h-8 rounded-full bg-[#E8181B]/15 flex items-center justify-center text-[#E8181B]">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="font-mono-receipt text-xs font-bold tracking-tight">
                {t(HERO_CONTENT.pillDeliveryKey)}
              </span>
            </div>

            {/* FLOATING PILL: WHATSAPP */}
            <div
              ref={pillWhatsappRef}
              className="absolute bottom-6 -right-2 sm:-right-6 z-30 px-4 py-2.5 rounded-2xl border shadow-xl flex items-center gap-2.5 backdrop-blur-md"
              style={{
                borderColor: "var(--line)",
                backgroundColor: "color-mix(in srgb, var(--card) 95%, transparent)",
                color: "var(--text)",
              }}
            >
              <div className="w-8 h-8 rounded-full bg-[#25D366]/20 flex items-center justify-center text-[#25D366]">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.031 2C6.495 2 2 6.495 2 12.031c0 1.956.564 3.784 1.542 5.334L2 22l4.781-1.508a9.99 9.99 0 0 0 5.25 1.488c5.536 0 10.031-4.495 10.031-10.031C22.062 6.495 17.567 2 12.031 2zm5.727 14.18c-.24.673-1.391 1.287-1.928 1.348-.517.058-1.18.082-3.834-.991-3.39-1.371-5.578-4.81-5.748-5.034-.169-.224-1.377-1.833-1.377-3.496 0-1.663.869-2.482 1.178-2.822.309-.34.673-.425.897-.425.224 0 .448.002.645.011.207.01.485-.078.758.577.28.673.957 2.336 1.042 2.506.085.17.142.368.028.595-.113.227-.17.368-.34.567-.17.199-.356.444-.509.596-.17.17-.348.356-.15.696.198.34.88 1.45 1.888 2.348 1.298 1.155 2.392 1.514 2.732 1.684.34.17.538.142.736-.085.198-.227.849-.991 1.076-1.33.226-.34.453-.284.757-.17.304.113 1.933.911 2.264 1.076.331.165.552.247.633.388.08.141.08.82-.16 1.493z" />
                </svg>
              </div>
              <span className="font-mono-receipt text-xs font-bold tracking-tight">
                {t(HERO_CONTENT.pillWhatsappKey)}
              </span>
            </div>

            {/* HERO SANDWICH PHOTO */}
            <div
              ref={sandwichRef}
              className="relative w-64 sm:w-80 h-80 sm:h-96 rounded-3xl overflow-hidden shadow-2xl z-10 border-2"
              style={{ borderColor: "var(--line)" }}
            >
              <Image
                src="/hero_tall_sandwich.jpg"
                alt="Gourmet Sandwich ChopChop"
                fill
                priority
                className="object-cover"
                sizes="(max-width: 768px) 256px, 320px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* TICKET DE CAISSE OVERLAY (BORD DÉCHIRÉ EN ZIGZAG) */}
            <div
              ref={ticketRef}
              className="absolute -bottom-6 -left-2 sm:-left-8 z-20 w-64 sm:w-72 shadow-2xl overflow-hidden rounded-t-xl"
              style={{
                backgroundColor: "var(--card)",
                borderLeft: "1px solid var(--line)",
                borderRight: "1px solid var(--line)",
                borderTop: "1px solid var(--line)",
              }}
            >
              <div className="p-4 space-y-2.5 font-mono-receipt text-xs">
                {/* TICKET HEADER */}
                <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: "var(--line)" }}>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#E8181B]" />
                    <span className="font-bold tracking-wider">{t(HERO_CONTENT.receipt.titleKey)}</span>
                  </div>
                  <span className="font-bold text-[#E8181B]">{t(HERO_CONTENT.receipt.numberKey)}</span>
                </div>

                <div className="text-[10px] flex justify-between" style={{ color: "var(--muted)" }}>
                  <span>CHOPCHOP EXPRESS</span>
                  <span>{t(HERO_CONTENT.receipt.timeKey)}</span>
                </div>

                {/* ITEMS */}
                <div className="space-y-1.5 py-1">
                  {HERO_CONTENT.receipt.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-[11px]" style={{ color: "var(--text-soft)" }}>
                      <span>{t(item.nameKey)}</span>
                      <span className="font-semibold text-right" style={{ color: "var(--text)" }}>
                        {t(item.priceKey)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* TOTAL */}
                <div className="border-t border-dashed pt-2 flex justify-between items-baseline font-bold" style={{ borderColor: "var(--line)" }}>
                  <span className="text-xs uppercase">{t(HERO_CONTENT.receipt.totalLabelKey)}</span>
                  <span ref={totalAmountRef} className="text-base text-[#E8181B]">
                    0 F
                  </span>
                </div>

                {/* RUBBER STAMP: EN PRÉPARATION */}
                <div className="pt-2 flex justify-center">
                  <div
                    ref={stampRef}
                    className="border-2 border-[#E8181B] text-[#E8181B] px-3 py-1 rounded font-display-condensed text-sm font-black tracking-widest uppercase transform -rotate-3 select-none opacity-0"
                  >
                    {t(HERO_CONTENT.receipt.statusKey)}
                  </div>
                </div>
              </div>

              {/* TORN ZIGZAG BOTTOM EDGE */}
              <ZigzagEdge fill="var(--card)" position="bottom" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
