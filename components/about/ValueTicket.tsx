"use client";

import { useEffect, useRef } from "react";
import { animate, createScope } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import type { ValueItem } from "@/content/about";

interface ValueTicketProps {
  value: ValueItem;
  index: number;
  isInView: boolean;
}

export default function ValueTicket({
  value,
  index,
  isInView,
}: ValueTicketProps) {
  const t = useTranslations("about");
  const ticketRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<SVGSVGElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!ticketRef.current || !isInView || prefersReduced) return;
    const root = ticketRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Ticket print reveal via clipPath
      animate(root, {
        clipPath: ["inset(0 0 100% 0)", "inset(0 0 0% 0)"],
        duration: 900,
        delay: index * 150,
        ease: "outQuart",
      });

      // 2. Micro-animation for icon every 6s
      if (iconRef.current) {
        if (value.icon === "lightning") {
          animate(iconRef.current, {
            opacity: [1, 0.4, 1, 0.6, 1],
            scale: [1, 1.15, 1],
            duration: 900,
            loop: true,
            delay: index * 300 + 4000,
            ease: "outQuad",
          });
        } else if (value.icon === "globe") {
          const meridian = iconRef.current.querySelector(".globe-meridian");
          if (meridian) {
            animate(meridian, {
              scaleX: [1, 0.2, 1],
              duration: 2500,
              loop: true,
              delay: index * 300 + 4000,
              ease: "inOutSine",
            });
          }
        } else if (value.icon === "rings") {
          const ringA = iconRef.current.querySelector(".ring-a");
          const ringB = iconRef.current.querySelector(".ring-b");
          if (ringA && ringB) {
            animate(ringA, {
              translateX: [-3, 3],
              duration: 2000,
              alternate: true,
              loop: true,
              delay: index * 300 + 4000,
              ease: "inOutSine",
            });
            animate(ringB, {
              translateX: [3, -3],
              duration: 2000,
              alternate: true,
              loop: true,
              delay: index * 300 + 4000,
              ease: "inOutSine",
            });
          }
        } else if (value.icon === "sparkle") {
          animate(iconRef.current, {
            scale: [1, 1.25, 1],
            rotate: [0, 45, 0],
            duration: 1800,
            loop: true,
            delay: index * 300 + 4000,
            ease: "outBack(1.5)",
          });
        }
      }
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced, index, value.icon]);

  const handleMouseEnter = () => {
    if (prefersReduced) return;
    if (ticketRef.current) {
      animate(ticketRef.current, {
        rotate: 0,
        translateY: -10,
        duration: 300,
        ease: "outQuad",
      });
    }
  };

  const handleMouseLeave = () => {
    if (prefersReduced) return;
    if (ticketRef.current) {
      animate(ticketRef.current, {
        rotate: value.tilt,
        translateY: 0,
        duration: 300,
        ease: "outQuad",
      });
    }
  };

  const renderIcon = () => {
    switch (value.icon) {
      case "lightning":
        return (
          <svg
            ref={iconRef}
            viewBox="0 0 24 24"
            className="w-5 h-5 text-[#E8181B]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="currentColor" fillOpacity="0.2" />
          </svg>
        );
      case "globe":
        return (
          <svg
            ref={iconRef}
            viewBox="0 0 24 24"
            className="w-5 h-5 text-[#E8181B]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <ellipse className="globe-meridian" cx="12" cy="12" rx="5" ry="10" style={{ transformOrigin: "12px 12px" }} />
          </svg>
        );
      case "rings":
        return (
          <svg
            ref={iconRef}
            viewBox="0 0 24 24"
            className="w-5 h-5 text-[#E8181B]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle className="ring-a" cx="9" cy="12" r="6" stroke="currentColor" fill="none" />
            <circle className="ring-b" cx="15" cy="12" r="6" stroke="currentColor" fill="none" />
          </svg>
        );
      case "sparkle":
        return (
          <svg
            ref={iconRef}
            viewBox="0 0 24 24"
            className="w-5 h-5 text-[#E8181B]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transformOrigin: "12px 12px" }}
          >
            <path d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z" fill="currentColor" fillOpacity="0.2" />
          </svg>
        );
    }
  };

  return (
    <div
      ref={ticketRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative rounded-[24px] p-6 sm:p-7 flex flex-col justify-between border transition-shadow duration-300 shadow-md hover:shadow-2xl select-none min-h-[300px]"
      style={{
        backgroundColor: "var(--card)",
        borderColor: "var(--line)",
        transform: prefersReduced ? "none" : `rotate(${value.tilt}deg)`,
        transformOrigin: "center center",
        clipPath: prefersReduced ? "none" : "inset(0 0 0% 0)",
      }}
    >
      <div>
        {/* Top Row: Red Number + Round Icon Badge */}
        <div className="flex items-center justify-between mb-6">
          <span className="font-anton text-4xl sm:text-5xl font-black text-[#E8181B] leading-none">
            {value.num}
          </span>
          <div className="w-10 h-10 rounded-full border border-[#E8181B]/30 bg-[#E8181B]/10 flex items-center justify-center shrink-0 shadow-xs">
            {renderIcon()}
          </div>
        </div>

        {/* Title */}
        <h3 className="font-display-condensed text-xl sm:text-2xl font-black uppercase tracking-tight text-[#1A1410] dark:text-white leading-tight mb-2.5">
          {t(value.titleKey)}
        </h3>

        {/* Description */}
        <p className="text-xs sm:text-sm text-[#56463C] dark:text-[#DEDEE4] leading-relaxed font-medium">
          {t(value.descKey)}
        </p>
      </div>

      {/* Bottom Row: Micro Label & Perforated Jagged Bottom */}
      <div className="mt-8 pt-4 border-t border-dashed border-[#D7C8B9] dark:border-[#383840] flex items-center justify-between">
        <span className="font-mono-receipt text-[10px] font-bold tracking-widest uppercase text-[#9E9EA6] dark:text-[#7A6A5E]">
          {t(value.tagKey) || `VALEUR ${value.num}`}
        </span>
      </div>

      {/* Jagged Bottom Perforated Teeth */}
      <div
        className="absolute -bottom-2 left-0 right-0 h-2 overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 120 8"
          preserveAspectRatio="none"
          className="w-full h-full fill-[var(--card)]"
        >
          <path d="M 0 0 L 0 8 L 6 0 L 12 8 L 18 0 L 24 8 L 30 0 L 36 8 L 42 0 L 48 8 L 54 0 L 60 8 L 66 0 L 72 8 L 78 0 L 84 8 L 90 0 L 96 8 L 102 0 L 108 8 L 114 0 L 120 8 L 120 0 Z" />
        </svg>
      </div>
    </div>
  );
}
