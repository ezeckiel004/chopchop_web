"use client";

import { useEffect, useRef } from "react";
import { animate, createTimeline, createScope, stagger, utils } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { DASHBOARD_CONTENT } from "@/content/landing";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function Dashboard() {
  const t = useTranslations("landing");
  const sectionRef = useRef<HTMLElement>(null);
  const liveOrderRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { threshold: 0.2, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || !sectionRef.current || prefersReduced) return;

    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. 4 Metric Counters
      const caEl = root.querySelector("#metric-counter-ca");
      if (caEl) {
        const proxyCa = { val: 0 };
        animate(proxyCa, {
          val: 184500,
          duration: 1400,
          ease: "outExpo",
          onUpdate: () => {
            caEl.textContent = `${utils.round(proxyCa.val, 0).toLocaleString("fr-FR")} F`;
          },
        });
      }

      const ordersEl = root.querySelector("#metric-counter-orders");
      if (ordersEl) {
        const proxyOrders = { val: 0 };
        animate(proxyOrders, {
          val: 37,
          duration: 1200,
          ease: "outExpo",
          onUpdate: () => {
            ordersEl.textContent = `${utils.round(proxyOrders.val, 0)}`;
          },
        });
      }

      const basketEl = root.querySelector("#metric-counter-basket");
      if (basketEl) {
        const proxyBasket = { val: 0 };
        animate(proxyBasket, {
          val: 4980,
          duration: 1400,
          ease: "outExpo",
          onUpdate: () => {
            basketEl.textContent = `${utils.round(proxyBasket.val, 0).toLocaleString("fr-FR")} F`;
          },
        });
      }

      const cancelEl = root.querySelector("#metric-counter-cancel");
      if (cancelEl) {
        const proxyCancel = { val: 0 };
        animate(proxyCancel, {
          val: 2.1,
          duration: 1000,
          ease: "outExpo",
          onUpdate: () => {
            cancelEl.textContent = `${utils.round(proxyCancel.val, 1)} %`;
          },
        });
      }

      // 2. Rush Hours Chart scaleY [0, 1] with origin-bottom
      const chartBars = root.querySelectorAll(".rush-chart-bar");
      if (chartBars.length > 0) {
        animate(chartBars, {
          scaleY: [0, 1],
          duration: 800,
          delay: stagger(40, { start: 200 }),
          ease: "outBack(1.2)",
        });
      }

      // 3. 5-second Live Order Loop traversing columns
      if (liveOrderRef.current) {
        const tl = createTimeline({ loop: true });

        // Phase 1: Slides down into 'Reçue'
        tl.add(liveOrderRef.current, {
          translateY: [-30, 0],
          translateX: ["0%", "0%"],
          opacity: [0, 1],
          duration: 600,
          ease: "outQuad",
        }, 0);

        // Phase 2: Moves to 'En cuisine'
        tl.add(liveOrderRef.current, {
          translateX: ["0%", "105%"],
          duration: 600,
          ease: "inOutExpo",
        }, 1800);

        // Phase 3: Moves to 'Prête'
        tl.add(liveOrderRef.current, {
          translateX: ["105%", "210%"],
          duration: 600,
          ease: "inOutExpo",
        }, 3400);

        // Phase 4: Fades out
        tl.add(liveOrderRef.current, {
          opacity: [1, 0],
          scale: [1, 0.9],
          duration: 400,
          ease: "inQuad",
        }, 4600);
      }
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  return (
    <section
      ref={sectionRef}
      id="dashboard-preview"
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
            <span>{t(DASHBOARD_CONTENT.badgeKey)}</span>
          </div>

          <h2 className="font-display-condensed text-4xl sm:text-6xl tracking-tight uppercase">
            {t(DASHBOARD_CONTENT.titleKey)}
          </h2>

          <p className="text-base sm:text-lg font-normal max-w-2xl mx-auto" style={{ color: "var(--text-soft)" }}>
            {t(DASHBOARD_CONTENT.subtitleKey)}
          </p>
        </div>

        {/* METRICS ROW (4 KEY FIGURES FROM BUSINESS PLAN) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="p-5 rounded-2xl border shadow-sm" style={{ backgroundColor: "var(--card)", borderColor: "var(--line)" }}>
            <div className="font-mono-receipt text-xs text-[#FF5A2B] font-bold uppercase mb-1">
              {t(DASHBOARD_CONTENT.metrics[0].labelKey)}
            </div>
            <div id="metric-counter-ca" className="font-display-condensed text-3xl sm:text-4xl font-black">
              184 500 F
            </div>
          </div>

          <div className="p-5 rounded-2xl border shadow-sm" style={{ backgroundColor: "var(--card)", borderColor: "var(--line)" }}>
            <div className="font-mono-receipt text-xs text-[#FF5A2B] font-bold uppercase mb-1">
              {t(DASHBOARD_CONTENT.metrics[1].labelKey)}
            </div>
            <div id="metric-counter-orders" className="font-display-condensed text-3xl sm:text-4xl font-black">
              37
            </div>
          </div>

          <div className="p-5 rounded-2xl border shadow-sm" style={{ backgroundColor: "var(--card)", borderColor: "var(--line)" }}>
            <div className="font-mono-receipt text-xs text-[#FF5A2B] font-bold uppercase mb-1">
              {t(DASHBOARD_CONTENT.metrics[2].labelKey)}
            </div>
            <div id="metric-counter-basket" className="font-display-condensed text-3xl sm:text-4xl font-black">
              4 980 F
            </div>
          </div>

          <div className="p-5 rounded-2xl border shadow-sm" style={{ backgroundColor: "var(--card)", borderColor: "var(--line)" }}>
            <div className="font-mono-receipt text-xs text-[#FF5A2B] font-bold uppercase mb-1">
              {t(DASHBOARD_CONTENT.metrics[3].labelKey)}
            </div>
            <div id="metric-counter-cancel" className="font-display-condensed text-3xl sm:text-4xl font-black">
              2.1 %
            </div>
          </div>
        </div>

        {/* KITCHEN INTERFACE SIMULATION CONTAINER */}
        <div
          className="rounded-3xl border shadow-2xl p-6 sm:p-8 overflow-hidden space-y-8"
          style={{
            backgroundColor: "var(--card)",
            borderColor: "var(--line)",
          }}
        >
          {/* HOURLY RUSH CURVE */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono-receipt text-xs font-bold uppercase" style={{ color: "var(--muted)" }}>
                {t("dashboard.chartTitle")}
              </span>
              <span className="font-mono-receipt text-xs text-[#E8181B] font-bold">TEMPS RÉEL</span>
            </div>

            <div className="flex items-end justify-between gap-2 h-28 border-b pb-2" style={{ borderColor: "var(--line)" }}>
              {DASHBOARD_CONTENT.hourlyActivity.map((bar, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <div
                    className="rush-chart-bar w-full max-w-[36px] rounded-t-lg bg-gradient-to-t from-[#E8181B] to-[#FF5A2B] origin-bottom"
                    style={{ height: `${bar.heightPercent}%` }}
                  />
                  <span className="font-mono-receipt text-[10px]" style={{ color: "var(--muted)" }}>
                    {bar.hour}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* KITCHEN KANBAN COLUMNS WITH 5-SECOND TRAVERSING ORDER CARD */}
          <div>
            <div className="grid grid-cols-3 gap-4 mb-4">
              {DASHBOARD_CONTENT.columns.slice(0, 3).map((col) => (
                <div
                  key={col.id}
                  className="font-mono-receipt text-xs font-bold uppercase pb-2 border-b flex items-center justify-between"
                  style={{ borderColor: "var(--line)", color: "var(--muted)" }}
                >
                  <span>{t(col.labelKey)}</span>
                  <span className="w-2 h-2 rounded-full bg-[#FF5A2B]" />
                </div>
              ))}
            </div>

            {/* LIVE ANIMATED ORDER CARD ROW */}
            <div className="relative min-h-[90px] w-full">
              <div
                ref={liveOrderRef}
                className="w-full max-w-[31%] p-4 rounded-xl border font-mono-receipt text-xs shadow-md opacity-0"
                style={{
                  backgroundColor: "var(--bg)",
                  borderColor: "var(--line)",
                }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-[#E8181B]">{t("dashboard.orderId")}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-[#FF5A2B]/15 text-[#FF5A2B] font-bold">
                    {t("dashboard.statusPreparing")}
                  </span>
                </div>
                <div className="text-[11px] font-sans" style={{ color: "var(--text-soft)" }}>
                  {t("dashboard.orderDesc")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
