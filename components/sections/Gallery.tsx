"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { GALLERY_CONTENT } from "@/content/landing";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function Gallery() {
  const t = useTranslations("landing");
  const sectionRef = useRef<HTMLElement>(null);
  const pulseBadgeRef = useRef<HTMLDivElement>(null);
  const [likes, setLikes] = useState<Record<string, number>>({
    p1: 142,
    p2: 89,
    p3: 215,
    p4: 76,
    p5: 320,
    p6: 94,
  });
  const isInView = useInView(sectionRef, { threshold: 0.15, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || !sectionRef.current || prefersReduced) return;

    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Photo reveal with clipPath + scale down
      const items = root.querySelectorAll(".gallery-photo-item");
      if (items.length > 0) {
        animate(items, {
          clipPath: ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"],
          scale: [1.08, 1],
          opacity: [0, 1],
          duration: 800,
          delay: stagger(60),
          ease: "outQuart",
        });
      }

      // 2. Pulse badge
      if (pulseBadgeRef.current) {
        animate(pulseBadgeRef.current, {
          scale: [1, 1.05],
          alternate: true,
          loop: true,
          duration: 2400,
          ease: "inOutSine",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  const handleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikes((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1,
    }));
  };

  return (
    <section
      ref={sectionRef}
      id="galerie"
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
            <span>{t(GALLERY_CONTENT.badgeKey)}</span>
          </div>

          <h2 className="font-display-condensed text-4xl sm:text-6xl tracking-tight uppercase">
            {t(GALLERY_CONTENT.titleKey)}
          </h2>

          <p className="text-base sm:text-lg font-normal max-w-2xl mx-auto" style={{ color: "var(--text-soft)" }}>
            {t(GALLERY_CONTENT.subtitleKey)}
          </p>

          {/* SOCIAL HANDLE PULSE BADGE */}
          <div className="pt-2">
            <div
              ref={pulseBadgeRef}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E8181B]/15 border border-[#E8181B]/30 font-mono-receipt text-xs font-bold text-[#E8181B] tracking-wider uppercase shadow-sm"
            >
              <span>📷</span>
              <span>{t(GALLERY_CONTENT.socialHandleKey)}</span>
            </div>
          </div>
        </div>

        {/* PHOTO GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-[280px]">
          {GALLERY_CONTENT.photos.map((photo) => (
            <div
              key={photo.id}
              className={`gallery-photo-item relative rounded-3xl overflow-hidden border group shadow-lg opacity-0 ${
                photo.span || ""
              }`}
              style={{ borderColor: "var(--line)" }}
            >
              <Image
                src={photo.src}
                alt={t(photo.altKey)}
                fill
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />

              {/* DARK VEIL ON HOVER */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-6">
                {/* LIKE BUTTON */}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={(e) => handleLike(photo.id, e)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white font-mono-receipt text-xs hover:bg-[#E8181B] transition-colors cursor-pointer"
                  >
                    <span>♥</span>
                    <span>{likes[photo.id] || 0}</span>
                  </button>
                </div>

                {/* PHOTO TITLE */}
                <div>
                  <span className="font-mono-receipt text-xs text-[#FF5A2B] tracking-wider uppercase block mb-1">
                    CHOPCHOP SÉLECTION
                  </span>
                  <h4 className="text-white font-sans text-lg font-bold">
                    {t(photo.altKey)}
                  </h4>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
