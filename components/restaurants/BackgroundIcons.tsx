"use client";

import { useEffect, useRef, useState } from "react";
import { animate, createScope, stagger } from "animejs";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function BackgroundIcons() {
  const rootRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if (!rootRef.current || prefersReduced) return;

    const root = rootRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // Floating animation for all background icons
      const floatingIcons = root.querySelectorAll(".bg-floating-icon");
      if (floatingIcons.length > 0) {
        animate(floatingIcons, {
          translateY: [-14, 14],
          rotate: [-4, 4],
          duration: () => 9000 + Math.random() * 5000,
          alternate: true,
          loop: true,
          delay: stagger(600),
          ease: "inOutSine",
        });
      }
    });

    // Slow parallax on scroll
    let rafId: number;
    const handleScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const scrolled = window.scrollY;
        const cloche1 = root.querySelector<HTMLElement>(".bg-cloche-1");
        const cloche2 = root.querySelector<HTMLElement>(".bg-cloche-2");
        const tomato = root.querySelector<HTMLElement>(".bg-tomato");
        const avocado = root.querySelector<HTMLElement>(".bg-avocado");
        const watermelon = root.querySelector<HTMLElement>(".bg-watermelon");

        if (cloche1) cloche1.style.transform = `translate3d(0, ${scrolled * 0.12}px, 0)`;
        if (cloche2) cloche2.style.transform = `translate3d(0, ${scrolled * 0.18}px, 0)`;
        if (tomato) tomato.style.transform = `translate3d(0, ${scrolled * -0.15}px, 0)`;
        if (avocado) avocado.style.transform = `translate3d(0, ${scrolled * 0.22}px, 0)`;
        if (watermelon) watermelon.style.transform = `translate3d(0, ${scrolled * -0.1}px, 0)`;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      scope.revert();
      window.removeEventListener("scroll", handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 pointer-events-none select-none overflow-hidden z-0"
      aria-hidden="true"
      style={{ color: "var(--icon-color)" }}
    >
      {/* 1. CLOCHE DE SERVICE (LARGE, GAUCHE HAUT) */}
      <div className="absolute top-[8%] -left-12 sm:-left-8 w-64 h-64 sm:w-80 sm:h-80 bg-cloche-1 bg-floating-icon">
        <svg viewBox="0 0 100 100" className="w-full h-full" fill="currentColor">
          <circle cx="50" cy="18" r="5" />
          <path d="M15 65 C18 35, 82 35, 85 65 Z" />
          <rect x="10" y="66" width="80" height="6" rx="3" />
        </svg>
      </div>

      {/* 2. CLOCHE DE SERVICE (LARGE, GAUCHE MILIEU/BAS) */}
      <div className="absolute top-[52%] -left-16 sm:-left-10 w-72 h-72 sm:w-96 sm:h-96 bg-cloche-2 bg-floating-icon">
        <svg viewBox="0 0 100 100" className="w-full h-full" fill="currentColor">
          <circle cx="50" cy="18" r="5" />
          <path d="M15 65 C18 35, 82 35, 85 65 Z" />
          <rect x="10" y="66" width="80" height="6" rx="3" />
        </svg>
      </div>

      {/* 3. TOMATE (HAUT DROITE) */}
      <div className="absolute top-[14%] right-[10%] w-24 h-24 sm:w-28 sm:h-28 bg-tomato bg-floating-icon">
        <svg viewBox="0 0 100 100" className="w-full h-full" fill="currentColor">
          <circle cx="50" cy="55" r="32" />
          <path d="M50 23 C52 14, 60 12, 62 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M50 25 L42 20 M50 25 L58 20 M50 25 L46 32 M50 25 L54 32" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </div>

      {!isMobile && (
        <>
          {/* 4. AVOCAT (MILIEU DROITE) */}
          <div className="absolute top-[45%] right-[4%] w-28 h-28 sm:w-36 sm:h-36 bg-avocado bg-floating-icon">
            <svg viewBox="0 0 100 100" className="w-full h-full" fill="currentColor">
              <path d="M50 15 C32 15, 20 40, 20 62 C20 80, 34 90, 50 90 C66 90, 80 80, 80 62 C80 40, 68 15, 50 15 Z" />
              <circle cx="50" cy="62" r="16" fill="var(--bg)" />
            </svg>
          </div>

          {/* 5. PASTÈQUE (BAS GAUCHE) */}
          <div className="absolute bottom-[10%] left-[22%] w-28 h-28 sm:w-32 sm:h-32 bg-watermelon bg-floating-icon">
            <svg viewBox="0 0 100 100" className="w-full h-full" fill="currentColor">
              <path d="M20 70 A 40 40 0 0 0 80 70 Z" />
              <circle cx="40" cy="62" r="2.5" fill="var(--bg)" />
              <circle cx="50" cy="66" r="2.5" fill="var(--bg)" />
              <circle cx="60" cy="62" r="2.5" fill="var(--bg)" />
            </svg>
          </div>

          {/* 6. CITRON (BAS DROITE) */}
          <div className="absolute bottom-[18%] right-[12%] w-20 h-20 sm:w-24 sm:h-24 bg-lemon bg-floating-icon">
            <svg viewBox="0 0 100 100" className="w-full h-full" fill="currentColor">
              <ellipse cx="50" cy="50" rx="36" ry="26" transform="rotate(-30 50 50)" />
            </svg>
          </div>

          {/* 7. TOQUE DE CHEF (HAUT MILIEU) */}
          <div className="absolute top-[4%] left-[45%] w-20 h-20 sm:w-24 sm:h-24 bg-floating-icon opacity-80">
            <svg viewBox="0 0 100 100" className="w-full h-full" fill="currentColor">
              <path d="M30 65 L70 65 L70 78 L30 78 Z" />
              <path d="M30 65 C18 55, 24 35, 38 40 C42 22, 58 22, 62 40 C76 35, 82 55, 70 65 Z" />
            </svg>
          </div>
        </>
      )}
    </div>
  );
}
