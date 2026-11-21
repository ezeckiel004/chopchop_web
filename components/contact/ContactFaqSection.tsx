"use client";

import { useState, useEffect, useRef } from "react";
import { animate, createScope, stagger } from "animejs";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "@/lib/i18n";
import { CONTACT_FAQ_ITEMS } from "@/content/contact";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function ContactFaqSection() {
  const t = useTranslations("contact");
  const rootRef = useRef<HTMLElement>(null);
  const isInView = useInView(rootRef, { threshold: 0.15, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  // Keep track of which cards are expanded (or default all open on desktop as in mockup)
  const [openStates, setOpenStates] = useState<Record<string, boolean>>({
    "01": true,
    "02": true,
    "03": true,
  });

  const toggleOpen = (num: string) => {
    setOpenStates((prev) => ({
      ...prev,
      [num]: !prev[num],
    }));
  };

  useEffect(() => {
    if (!isInView || !rootRef.current || prefersReduced) return;
    const root = rootRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Tag & Title reveal
      const tag = root.querySelector(".faq-tag");
      const title = root.querySelector(".faq-title");
      if (tag) {
        animate(tag, {
          opacity: [0, 1],
          translateY: [-10, 0],
          duration: 500,
          ease: "outQuad",
        });
      }
      if (title) {
        animate(title, {
          opacity: [0, 1],
          translateY: [20, 0],
          duration: 700,
          delay: 100,
          ease: "outExpo",
        });
      }

      // 2. Cards stagger entrance
      const cards = root.querySelectorAll(".faq-card");
      if (cards.length > 0) {
        animate(cards, {
          opacity: [0, 1],
          translateY: [30, 0],
          delay: stagger(120, { start: 200 }),
          duration: 750,
          ease: "outExpo",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  return (
    <section ref={rootRef} className="pt-8 pb-20 sm:pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* SECTION HEADER */}
      <div className="mb-8 sm:mb-10">
        <div className="faq-tag text-xs font-mono-receipt font-bold tracking-widest uppercase text-[#E8181B] mb-2">
          {t("faq_tag") || "// RÉPONSES RAPIDES"}
        </div>
        <h2 className="faq-title font-display-condensed font-black text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight text-[var(--text)] leading-[0.92]">
          {t("faq_title") || "AVANT DE NOUS ÉCRIRE."}
        </h2>
      </div>

      {/* 3 FAQ CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        {CONTACT_FAQ_ITEMS.map((item) => {
          const isOpen = !!openStates[item.num];
          const isHighlighted = item.highlighted;

          return (
            <div
              key={item.num}
              onClick={() => toggleOpen(item.num)}
              className={`faq-card rounded-[24px] sm:rounded-[28px] p-6 sm:p-7 transition-all duration-300 shadow-xs cursor-pointer select-none flex flex-col justify-between ${
                isHighlighted
                  ? "border-2 border-[#E8181B] shadow-md shadow-[#E8181B]/5"
                  : "border border-[var(--line)] hover:border-[#E8181B]/50"
              }`}
              style={{
                backgroundColor: "var(--card)",
              }}
            >
              <div>
                {/* TOP: NUMBER + CHEVRON */}
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display-condensed font-black text-3xl sm:text-4xl text-[#E8181B] leading-none">
                    {item.num}
                  </span>
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform duration-300 ${
                      isOpen ? "rotate-180 bg-[var(--card-2)] text-[var(--text)]" : "text-[var(--muted)]"
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </div>

                {/* QUESTION */}
                <h3 className="font-bold text-base sm:text-lg text-[var(--text)] leading-snug mb-3">
                  {t(item.questionKey)}
                </h3>

                {/* ANSWER */}
                {isOpen && (
                  <p className="text-xs sm:text-sm text-[var(--text-soft)] font-medium leading-relaxed">
                    {t(item.answerKey)}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
