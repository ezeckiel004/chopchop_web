"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { GALLERY_CONTENT } from "@/content/landing";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function Gallery() {
  const t = useTranslations("landing");
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { threshold: 0.15, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || !sectionRef.current || prefersReduced) return;

    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // Staggered reveal of all gallery items
      const items = root.querySelectorAll(".gallery-card-item");
      if (items.length > 0) {
        animate(items, {
          translateY: [35, 0],
          opacity: [0, 1],
          scale: [0.96, 1],
          duration: 750,
          delay: stagger(75),
          ease: "outExpo",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  return (
    <section
      ref={sectionRef}
      id="galerie"
      className="py-20 lg:py-28 relative overflow-hidden transition-colors duration-300"
      style={{
        backgroundColor: "var(--bg)",
        color: "var(--text)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* ========================================================= */}
        {/* HEADER: TAG + TITLE + INSTAGRAM PILL BUTTON (TOP RIGHT)   */}
        {/* ========================================================= */}
        <div className="mb-10 sm:mb-14">
          <div className="font-mono-receipt text-xs sm:text-sm font-bold tracking-wider text-[#E8181B] uppercase mb-3 block">
            {t(GALLERY_CONTENT.tagKey)}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <h2
              className="font-display-condensed text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight uppercase leading-[0.95] transition-colors"
              style={{ color: "var(--text)" }}
            >
              {t(GALLERY_CONTENT.titleKey)}
            </h2>

            <a
              href={GALLERY_CONTENT.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-white hover:bg-gray-100 text-[#141415] font-sans font-bold text-xs sm:text-sm shadow-md transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shrink-0 self-start sm:self-center cursor-pointer border border-black/5"
            >
              <span>{t(GALLERY_CONTENT.instagramCtaKey)}</span>
              <span className="font-mono text-sm">→</span>
            </a>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 4-COLUMN BENTO GALLERY GRID (EXACTLY AS IN MOCKUP)        */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 auto-rows-[260px] sm:auto-rows-[280px]">
          {/* ITEM 1: TALL VERTICAL FOOD PLATE (JOLLOF + CHICKEN) */}
          <div className="gallery-card-item relative lg:col-start-1 lg:row-start-1 lg:row-span-2 col-span-1 rounded-[24px] sm:rounded-[28px] overflow-hidden group shadow-lg min-h-[340px] lg:min-h-0 opacity-0 bg-black/10">
            <Image
              src={GALLERY_CONTENT.col1Tall.src}
              alt={t(GALLERY_CONTENT.col1Tall.altKey)}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
              priority
            />
          </div>

          {/* ITEM 2: SUYA BEEF SKEWERS (COL 2 TOP) */}
          <div className="gallery-card-item relative lg:col-start-2 lg:row-start-1 col-span-1 rounded-[24px] sm:rounded-[28px] overflow-hidden group shadow-lg opacity-0 bg-black/10">
            <Image
              src={GALLERY_CONTENT.col2Top.src}
              alt={t(GALLERY_CONTENT.col2Top.altKey)}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            />
          </div>

          {/* ITEM 3: FRIED PLANTAINS / ALLOCO (COL 3 TOP) */}
          <div className="gallery-card-item relative lg:col-start-3 lg:row-start-1 col-span-1 rounded-[24px] sm:rounded-[28px] overflow-hidden group shadow-lg opacity-0 bg-black/10">
            <Image
              src={GALLERY_CONTENT.col3Top.src}
              alt={t(GALLERY_CONTENT.col3Top.altKey)}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            />
          </div>

          {/* ITEM 4: PUFF PUFF BEIGNETS (COL 4 TOP) */}
          <div className="gallery-card-item relative lg:col-start-4 lg:row-start-1 col-span-1 rounded-[24px] sm:rounded-[28px] overflow-hidden group shadow-lg opacity-0 bg-black/10">
            <Image
              src={GALLERY_CONTENT.col4Top.src}
              alt={t(GALLERY_CONTENT.col4Top.altKey)}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            />
          </div>

          {/* ITEM 5: RESTAURANT MOMENTS COLLAGE (COL 2-3 BOTTOM, SPAN 2 COLS) */}
          <div className="gallery-card-item relative lg:col-start-2 lg:col-span-2 lg:row-start-2 md:col-span-2 col-span-1 rounded-[24px] sm:rounded-[28px] overflow-hidden group shadow-lg opacity-0 bg-black/10">
            <Image
              src={GALLERY_CONTENT.col23Bottom.src}
              alt={t(GALLERY_CONTENT.col23Bottom.altKey)}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 50vw"
            />
          </div>

          {/* ITEM 6: VIBRANT RED INSTAGRAM CARD (COL 4 BOTTOM) */}
          <div className="gallery-card-item relative lg:col-start-4 lg:row-start-2 col-span-1 rounded-[24px] sm:rounded-[28px] bg-[#E8181B] text-white p-6 sm:p-7 flex flex-col justify-between shadow-lg opacity-0 group transition-all duration-300 hover:shadow-2xl hover:scale-[1.01]">
            <div>
              <h3 className="font-display-condensed text-3xl sm:text-4xl lg:text-[42px] font-black text-white leading-[0.88] tracking-tight uppercase">
                @CHOPCHOP
                <br />
                .AFRICA
              </h3>
            </div>

            <p className="text-white/95 text-xs sm:text-sm font-sans font-medium leading-relaxed mt-4">
              {t(GALLERY_CONTENT.cardDescKey)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
