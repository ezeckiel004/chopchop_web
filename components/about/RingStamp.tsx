"use client";

import { useEffect, useRef } from "react";
import { animate, createScope } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function RingStamp() {
  const t = useTranslations("about");
  const stampRef = useRef<HTMLDivElement>(null);
  const textRingRef = useRef<SVGGElement>(null);
  const starRef = useRef<SVGPolygonElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!stampRef.current || prefersReduced) return;
    const root = stampRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Entrance animation: pop-in with rotation
      animate(root, {
        scale: [0.6, 1],
        rotate: [-40, 0],
        opacity: [0, 1],
        duration: 800,
        ease: "outBack(1.4)",
      });

      // 2. Slow continuous 360deg rotation for text ring (24s)
      if (textRingRef.current) {
        animate(textRingRef.current, {
          rotate: [0, 360],
          duration: 24000,
          loop: true,
          ease: "linear",
        });
      }

      // 3. Central star gentle breathing pulse (2s)
      if (starRef.current) {
        animate(starRef.current, {
          scale: [1, 1.15],
          duration: 2000,
          alternate: true,
          loop: true,
          ease: "inOutSine",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [prefersReduced]);

  return (
    <div
      ref={stampRef}
      className="relative w-32 h-32 sm:w-36 sm:h-36 md:w-40 md:h-40 select-none pointer-events-none drop-shadow-lg"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full overflow-visible"
      >
        <defs>
          {/* Circular path for the text to wrap around */}
          <path
            id="stampPath"
            d="M 100, 100 m -68, 0 a 68,68 0 1,1 136,0 a 68,68 0 1,1 -136,0"
          />
        </defs>

        {/* Outer concentric decorative dashed / dotted borders */}
        <circle
          cx="100"
          cy="100"
          r="92"
          fill="none"
          stroke="rgba(255, 255, 255, 0.45)"
          strokeWidth="1.5"
        />
        <circle
          cx="100"
          cy="100"
          r="86"
          fill="none"
          stroke="rgba(255, 255, 255, 0.25)"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <circle
          cx="100"
          cy="100"
          r="52"
          fill="none"
          stroke="rgba(255, 255, 255, 0.35)"
          strokeWidth="1"
        />

        {/* Rotating Circular Text Ring */}
        <g ref={textRingRef} style={{ transformOrigin: "100px 100px" }}>
          <text
            className="font-mono-receipt font-bold uppercase tracking-[0.24em]"
            fill="#FFFFFF"
            fontSize="10.5"
          >
            <textPath href="#stampPath" startOffset="0%">
              {t("stamp_text") || "TECHNOLOGIE · CUISINE AFRICAINE · "}
            </textPath>
          </text>
        </g>

        {/* Central Pulsing Star */}
        <polygon
          ref={starRef}
          points="100,80 106,94 121,94 109,103 113,118 100,109 87,118 91,103 79,94 94,94"
          fill="#FFFFFF"
          style={{ transformOrigin: "100px 100px" }}
        />
      </svg>
    </div>
  );
}
