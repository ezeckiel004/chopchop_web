"use client";

import { useEffect, useRef } from "react";
import { animate, createScope } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { MARQUEE_ITEMS } from "@/content/landing";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function MarqueeBand() {
  const t = useTranslations("landing");
  const trackRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<any>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!trackRef.current || prefersReduced) return;

    const track = trackRef.current;
    const scope = createScope({ root: track });

    scope.add(() => {
      animRef.current = animate(track, {
        translateX: ["0%", "-50%"],
        duration: 30000,
        ease: "linear",
        loop: true,
      });
    });

    return () => {
      scope.revert();
    };
  }, [prefersReduced]);

  const handleMouseEnter = () => {
    if (animRef.current && animRef.current.pause) {
      animRef.current.pause();
    }
  };

  const handleMouseLeave = () => {
    if (animRef.current && animRef.current.resume) {
      animRef.current.resume();
    } else if (animRef.current && animRef.current.play) {
      animRef.current.play();
    }
  };

  // Duplicate items 4 times to ensure seamless infinite looping on all screen sizes
  const repeatedItems = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      className="relative z-20 py-4 bg-[#E8181B] text-white shadow-xl overflow-hidden transform -rotate-1 select-none my-6 sm:my-10"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div ref={trackRef} className="flex whitespace-nowrap will-change-transform">
        {repeatedItems.map((item, index) => (
          <div key={`${item.id}-${index}`} className="flex items-center mx-4 sm:mx-6 shrink-0">
            <span className="font-display-condensed text-xl sm:text-2xl font-black tracking-wider uppercase">
              {t(item.labelKey)}
            </span>
            <span className="ml-4 sm:ml-6 text-white/50 text-sm">✦</span>
          </div>
        ))}
      </div>
    </div>
  );
}
