"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { animate, createScope } from "animejs";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import NetworkTicket from "./NetworkTicket";

export default function PhotoFrame() {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { threshold: 0.15, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!frameRef.current || !isInView || prefersReduced) return;
    const root = frameRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Entrance animation: rotate + translateX + opacity
      animate(root, {
        rotate: [-8, 3],
        translateX: [60, 0],
        opacity: [0, 1],
        duration: 900,
        ease: "outExpo",
        onComplete: () => {
          // 2. Gentle floating loop (6s)
          animate(root, {
            translateY: [-6, 6],
            duration: 6000,
            alternate: true,
            loop: true,
            ease: "inOutSine",
          });
        },
      });
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  const handleMouseEnter = () => {
    if (prefersReduced) return;
    if (frameRef.current) {
      animate(frameRef.current, {
        rotate: 0,
        duration: 350,
        ease: "outQuad",
      });
    }
    if (imageRef.current) {
      animate(imageRef.current, {
        scale: 1.04,
        duration: 400,
        ease: "outQuad",
      });
    }
  };

  const handleMouseLeave = () => {
    if (prefersReduced) return;
    if (frameRef.current) {
      animate(frameRef.current, {
        rotate: 3,
        duration: 350,
        ease: "outQuad",
      });
    }
    if (imageRef.current) {
      animate(imageRef.current, {
        scale: 1,
        duration: 400,
        ease: "outQuad",
      });
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-lg mx-auto py-8 lg:py-0">
      {/* Slanted Photo Frame */}
      <div
        ref={frameRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="relative z-10 rounded-[32px] p-3 sm:p-4 bg-white shadow-2xl transition-shadow duration-300 hover:shadow-3xl cursor-pointer"
        style={{
          transform: prefersReduced ? "none" : "rotate(3deg)",
          transformOrigin: "center center",
        }}
      >
        <div
          ref={imageRef}
          className="relative w-full h-[280px] sm:h-[340px] md:h-[380px] rounded-[24px] overflow-hidden bg-neutral-900"
        >
          <Image
            src="/restaurant_moments.jpg"
            alt="Mosaïque de photos des restaurants ChopChop"
            fill
            className="object-cover"
            priority
          />
        </div>
      </div>

      {/* Overlapping Network Ticket */}
      <div className="absolute -bottom-4 sm:-bottom-6 -left-3 sm:-left-6 z-20">
        <NetworkTicket />
      </div>
    </div>
  );
}
