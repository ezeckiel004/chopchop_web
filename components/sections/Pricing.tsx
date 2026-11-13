"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { PRICING_CONTENT } from "@/content/landing";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import ZigzagEdge from "@/components/ui/ZigzagEdge";

export default function Pricing() {
  const t = useTranslations("landing");
  const sectionRef = useRef<HTMLElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const isInView = useInView(sectionRef, { threshold: 0.2, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || !sectionRef.current || prefersReduced) return;

    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Cascading receipt clipPath print
      const tickets = root.querySelectorAll(".pricing-ticket");
      if (tickets.length > 0) {
        animate(tickets, {
          clipPath: ["inset(0% 0% 100% 0%)", "inset(0% 0% 0% 0%)"],
          duration: 900,
          delay: stagger(150),
          ease: "outQuart",
        });
      }

      // 2. Halo breathing animation on popular card
      if (haloRef.current) {
        animate(haloRef.current, {
          scale: [1, 1.04],
          opacity: [0.3, 0.6],
          alternate: true,
          loop: true,
          duration: 3000,
          ease: "inOutSine",
        });
      }

      // 3. Recommended badge oscillating ±3°
      if (badgeRef.current) {
        animate(badgeRef.current, {
          rotate: [-3, 3],
          alternate: true,
          loop: true,
          duration: 2000,
          ease: "inOutSine",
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
      id="tarifs"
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
            <span>{t(PRICING_CONTENT.badgeKey)}</span>
          </div>

          <h2 className="font-display-condensed text-4xl sm:text-6xl tracking-tight uppercase">
            {t(PRICING_CONTENT.titleKey)}
          </h2>

          <p className="text-base sm:text-lg font-normal max-w-2xl mx-auto" style={{ color: "var(--text-soft)" }}>
            {t(PRICING_CONTENT.subtitleKey)}
          </p>
        </div>

        {/* 3 TICKETS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch pt-4">
          {PRICING_CONTENT.plans.map((plan) => {
            return (
              <div key={plan.id} className="relative flex flex-col">
                {/* BREATHING HALO ON CROISSANCE PLAN */}
                {plan.isPopular && (
                  <div
                    ref={haloRef}
                    className="absolute -inset-2 rounded-3xl blur-xl bg-gradient-to-r from-[#E8181B] to-[#FF5A2B] opacity-30 pointer-events-none"
                  />
                )}

                {/* THE RECEIPT CARD */}
                <div
                  className={`pricing-ticket relative flex-1 flex flex-col justify-between rounded-t-2xl border shadow-xl overflow-hidden ${
                    plan.isPopular ? "border-[#E8181B]" : ""
                  }`}
                  style={{
                    backgroundColor: "var(--card)",
                    borderColor: plan.isPopular ? "#E8181B" : "var(--line)",
                  }}
                >
                  <div className="p-6 sm:p-8 space-y-6">
                    {/* TICKET TOP HEADER */}
                    <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: "var(--line)" }}>
                      <span className="font-mono-receipt text-xs tracking-wider uppercase text-[#FF5A2B] font-bold">
                        {t(plan.titleKey)}
                      </span>

                      {plan.isPopular && (
                        <span
                          ref={badgeRef}
                          className="px-2.5 py-1 rounded-md bg-[#E8181B] text-white text-[10px] font-bold font-mono-receipt tracking-wider uppercase inline-block shadow-sm"
                        >
                          {t("pricing.growthBadge")}
                        </span>
                      )}
                    </div>

                    {/* PRICE */}
                    <div className="flex items-baseline gap-2">
                      <span className="font-display-condensed text-5xl sm:text-6xl font-black">
                        {t(plan.priceKey)}
                      </span>
                      <span className="font-mono-receipt text-xs" style={{ color: "var(--muted)" }}>
                        {t(plan.periodKey)}
                      </span>
                    </div>

                    {/* COMMISSION BADGE */}
                    <div className="font-mono-receipt text-xs font-semibold px-3 py-1.5 rounded-lg border w-fit" style={{ borderColor: "var(--line)", backgroundColor: "var(--bg)" }}>
                      {t(plan.commissionKey)}
                    </div>

                    {/* FEATURES LIST */}
                    <div className="space-y-3 pt-2 font-sans text-sm">
                      {plan.features.map((featKey, idx) => (
                        <div key={idx} className="flex items-start gap-2.5">
                          <svg className="w-4 h-4 text-[#E8181B] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                          <span style={{ color: "var(--text-soft)" }}>{t(featKey)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CTA BUTTON */}
                  <div className="p-6 sm:p-8 pt-0">
                    <Link
                      href="/register"
                      className={`w-full py-3.5 rounded-xl font-bold font-sans text-sm tracking-wide text-center flex items-center justify-center gap-2 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.97] shadow-md ${
                        plan.isPopular
                          ? "text-white shadow-[#E8181B]/20"
                          : "border hover:border-[#E8181B]"
                      }`}
                      style={{
                        background: plan.isPopular ? "var(--grad-cta)" : "transparent",
                        borderColor: plan.isPopular ? "transparent" : "var(--line)",
                        color: plan.isPopular ? "#FFFFFF" : "var(--text)",
                      }}
                    >
                      <span>{t(plan.ctaKey)}</span>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </Link>
                  </div>

                  {/* TORN RECEIPT EDGE */}
                  <ZigzagEdge fill="var(--card)" position="bottom" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
