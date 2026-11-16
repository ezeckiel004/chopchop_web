"use client";

import { useEffect, useRef } from "react";
import { animate, createScope } from "animejs";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function RestaurantCardSkeleton() {
  const rootRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!rootRef.current || prefersReduced) return;
    const root = rootRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      const shimmers = root.querySelectorAll(".skeleton-shimmer");
      if (shimmers.length > 0) {
        animate(shimmers, {
          translateX: ["-100%", "100%"],
          duration: 1400,
          loop: true,
          ease: "linear",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [prefersReduced]);

  return (
    <div
      ref={rootRef}
      className="relative rounded-[26px] border p-5 sm:p-6 mb-6 overflow-hidden flex flex-col md:flex-row gap-6 shadow-sm"
      style={{
        backgroundColor: "var(--card)",
        borderColor: "var(--line)",
      }}
    >
      {/* SHIMMER LIGHT OVERLAY */}
      <div className="skeleton-shimmer absolute inset-0 bg-gradient-to-r from-transparent via-white/10 dark:via-white/5 to-transparent pointer-events-none" />

      {/* LEFT IMAGE PLACEHOLDER */}
      <div className="w-full md:w-52 h-44 rounded-2xl bg-black/10 dark:bg-white/5 shrink-0" />

      {/* RIGHT CONTENT PLACEHOLDERS */}
      <div className="flex-1 space-y-4">
        <div className="h-7 w-2/5 rounded-lg bg-black/10 dark:bg-white/5" />
        <div className="flex gap-2">
          <div className="h-6 w-20 rounded-full bg-black/10 dark:bg-white/5" />
          <div className="h-6 w-24 rounded-full bg-black/10 dark:bg-white/5" />
        </div>
        <div className="h-4 w-3/4 rounded bg-black/10 dark:bg-white/5" />
        <div className="h-4 w-1/2 rounded bg-black/10 dark:bg-white/5" />

        <div className="pt-4 flex items-center justify-between border-t border-dotted border-gray-300 dark:border-gray-800">
          <div className="h-4 w-32 rounded bg-black/10 dark:bg-white/5" />
          <div className="h-9 w-36 rounded-full bg-black/10 dark:bg-white/5" />
        </div>
      </div>
    </div>
  );
}
