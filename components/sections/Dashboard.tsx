"use client";

import { useEffect, useRef } from "react";
import { animate, createScope, stagger, utils } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { DASHBOARD_CONTENT } from "@/content/landing";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function Dashboard() {
  const t = useTranslations("landing");
  const sectionRef = useRef<HTMLElement>(null);
  const floatingAlertRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { threshold: 0.15, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || !sectionRef.current || prefersReduced) return;

    const root = sectionRef.current;
    const scope = createScope({ root });

    scope.add(() => {
      // 1. Metric Counters Animation
      const caEl = root.querySelector("#metric-counter-ca");
      if (caEl) {
        const proxyCa = { val: 0 };
        animate(proxyCa, {
          val: 184500,
          duration: 1500,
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
          duration: 1100,
          ease: "outExpo",
          onUpdate: () => {
            cancelEl.textContent = `${utils.round(proxyCancel.val, 1).toFixed(1).replace(".", ",")}%`;
          },
        });
      }

      // 2. Chart Bars growth animation
      const chartBars = root.querySelectorAll(".rush-chart-bar");
      if (chartBars.length > 0) {
        animate(chartBars, {
          scaleY: [0, 1],
          duration: 800,
          delay: stagger(35, { start: 250 }),
          ease: "outBack(1.15)",
        });
      }

      // 3. Floating Alert Pill gentle bobbing
      if (floatingAlertRef.current) {
        animate(floatingAlertRef.current, {
          translateY: [-4, 4],
          duration: 2600,
          loop: true,
          alternate: true,
          ease: "inOutQuad",
        });
      }

      // 4. Blinking dot for live open status
      const liveDot = root.querySelector(".status-live-dot");
      if (liveDot) {
        animate(liveDot, {
          opacity: [1, 0.35],
          duration: 1000,
          loop: true,
          alternate: true,
          ease: "inOutQuad",
        });
      }

      // 5. Active order card border pulsation
      const activeCard = root.querySelector(".active-order-pulse");
      if (activeCard) {
        animate(activeCard, {
          boxShadow: [
            "0 0 0 0 rgba(232, 24, 27, 0.4)",
            "0 0 0 6px rgba(232, 24, 27, 0)",
          ],
          duration: 1800,
          loop: true,
          ease: "outQuad",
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
      id="dashboard-preview"
      className="py-20 lg:py-28 relative overflow-hidden bg-[#0C0D0E] text-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* HEADER SECTION (Left-aligned as in 6eme.png) */}
        <div className="max-w-3xl mb-12 sm:mb-16">
          <div className="font-mono-receipt text-xs sm:text-sm font-bold tracking-wider text-[#FF5A2B] uppercase mb-3">
            {t(DASHBOARD_CONTENT.tagKey)}
          </div>

          <h2 className="font-display-condensed text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight uppercase text-white mb-4 leading-[0.95]">
            {t(DASHBOARD_CONTENT.titleKey)}
          </h2>

          <p className="text-sm sm:text-base lg:text-lg text-[#9CA3AF] font-normal leading-relaxed max-w-2xl">
            {t(DASHBOARD_CONTENT.subtitleKey)}
          </p>
        </div>

        {/* DASHBOARD PREVIEW WRAPPER WITH FLOATING NOTIFICATION PILL */}
        <div className="relative pt-8 sm:pt-6">
          {/* FLOATING INCOMING ORDER ALERT PILL (Top right overlapping) */}
          <div
            ref={floatingAlertRef}
            className="absolute top-0 right-3 sm:right-8 lg:right-12 z-30 flex items-center gap-3.5 bg-white text-gray-950 px-5 py-3 rounded-full sm:rounded-2xl shadow-[0_12px_36px_rgba(0,0,0,0.45)] border border-white/80"
          >
            <div className="w-8 h-8 rounded-full bg-[#E8181B] text-white flex items-center justify-center font-black text-sm shrink-0 shadow-md">
              !
            </div>
            <div className="text-left">
              <div className="font-bold text-xs sm:text-sm font-sans tracking-tight text-gray-950 leading-tight">
                {t(DASHBOARD_CONTENT.alert.titleKey)}
              </div>
              <div className="text-[11px] text-gray-500 font-sans mt-0.5 leading-tight">
                {t(DASHBOARD_CONTENT.alert.subKey)}
              </div>
            </div>
          </div>

          {/* MAIN DASHBOARD SCREEN FRAME */}
          <div className="rounded-3xl border border-white/10 bg-[#131417] shadow-2xl overflow-hidden flex flex-col md:flex-row">
            {/* SIDEBAR (Desktop / Tablet) */}
            <aside className="w-56 shrink-0 border-r border-white/5 p-6 hidden md:flex flex-col justify-between bg-[#111215]">
              <div>
                {/* Brand */}
                <div className="text-xl font-bold tracking-tight text-white mb-8">
                  {t(DASHBOARD_CONTENT.brandKey)}
                </div>

                {/* Nav items */}
                <nav className="space-y-1.5">
                  {DASHBOARD_CONTENT.navItems.map((item) => (
                    <div
                      key={item.id}
                      className={`text-xs font-medium px-3.5 py-2.5 rounded-full flex items-center gap-2.5 transition-colors cursor-pointer ${
                        item.active
                          ? "bg-[#E8181B]/15 border border-[#E8181B] text-white shadow-sm"
                          : "text-[#8E95A3] hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          item.active ? "bg-[#E8181B]" : "bg-[#4B5160]"
                        }`}
                      />
                      <span>{t(item.labelKey)}</span>
                    </div>
                  ))}
                </nav>
              </div>
            </aside>

            {/* DASHBOARD CONTENT AREA */}
            <main className="flex-1 p-4 sm:p-6 lg:p-7 flex flex-col gap-5 sm:gap-6">
              {/* TOP BAR */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <span className="md:hidden text-lg font-bold text-white">
                    {t(DASHBOARD_CONTENT.brandKey)} ·
                  </span>
                  <span className="text-base sm:text-lg font-bold text-white">
                    {t(DASHBOARD_CONTENT.restaurantKey)}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  {/* Status Opened */}
                  <div className="border border-emerald-500/40 bg-emerald-950/30 text-emerald-400 font-mono-receipt text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5">
                    <span className="status-live-dot w-2 h-2 rounded-full bg-emerald-400" />
                    <span>{t(DASHBOARD_CONTENT.statusOpenKey)}</span>
                  </div>

                  {/* + Nouvelle Button */}
                  <button
                    type="button"
                    className="bg-[#E8181B] hover:bg-[#c91417] text-white font-mono-receipt text-xs font-bold px-3.5 py-1 rounded-full transition-colors cursor-pointer"
                  >
                    {t(DASHBOARD_CONTENT.newOrderBtnKey)}
                  </button>
                </div>
              </div>

              {/* 4 METRICS ROW */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Metric 1: CA */}
                <div className="p-4 rounded-xl border border-white/5 bg-[#17181D]">
                  <div className="font-mono-receipt text-[10px] text-gray-400 uppercase tracking-wider mb-1">
                    {t(DASHBOARD_CONTENT.metrics[0].labelKey)}
                  </div>
                  <div
                    id="metric-counter-ca"
                    className="font-display-condensed text-2xl sm:text-3xl font-black text-white tracking-tight"
                  >
                    184 500 F
                  </div>
                  <div className="text-[11px] text-emerald-400 font-sans mt-0.5">
                    {t(DASHBOARD_CONTENT.metrics[0].subKey)}
                  </div>
                </div>

                {/* Metric 2: Orders */}
                <div className="p-4 rounded-xl border border-white/5 bg-[#17181D]">
                  <div className="font-mono-receipt text-[10px] text-gray-400 uppercase tracking-wider mb-1">
                    {t(DASHBOARD_CONTENT.metrics[1].labelKey)}
                  </div>
                  <div
                    id="metric-counter-orders"
                    className="font-display-condensed text-2xl sm:text-3xl font-black text-white tracking-tight"
                  >
                    37
                  </div>
                  <div className="text-[11px] text-gray-400 font-sans mt-0.5">
                    {t(DASHBOARD_CONTENT.metrics[1].subKey)}
                  </div>
                </div>

                {/* Metric 3: Basket */}
                <div className="p-4 rounded-xl border border-white/5 bg-[#17181D]">
                  <div className="font-mono-receipt text-[10px] text-gray-400 uppercase tracking-wider mb-1">
                    {t(DASHBOARD_CONTENT.metrics[2].labelKey)}
                  </div>
                  <div
                    id="metric-counter-basket"
                    className="font-display-condensed text-2xl sm:text-3xl font-black text-white tracking-tight"
                  >
                    4 980 F
                  </div>
                  <div className="text-[11px] text-emerald-400 font-sans mt-0.5">
                    {t(DASHBOARD_CONTENT.metrics[2].subKey)}
                  </div>
                </div>

                {/* Metric 4: Cancellations */}
                <div className="p-4 rounded-xl border border-white/5 bg-[#17181D]">
                  <div className="font-mono-receipt text-[10px] text-gray-400 uppercase tracking-wider mb-1">
                    {t(DASHBOARD_CONTENT.metrics[3].labelKey)}
                  </div>
                  <div
                    id="metric-counter-cancel"
                    className="font-display-condensed text-2xl sm:text-3xl font-black text-white tracking-tight"
                  >
                    2,1%
                  </div>
                  <div className="text-[11px] text-emerald-400 font-sans mt-0.5">
                    {t(DASHBOARD_CONTENT.metrics[3].subKey)}
                  </div>
                </div>
              </div>

              {/* LOWER WORKFLOW: KANBAN COLUMNS (3) + PEAK HOURS BAR CHART */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                {/* 3 KANBAN COLUMNS (Col 8) */}
                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Column 1: REÇUES */}
                  <div>
                    <div className="font-mono-receipt text-[11px] text-gray-400 font-bold uppercase mb-2.5 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#E8181B]" />
                      <span>{t("dashboard.colReceived")}</span>
                    </div>

                    <div className="space-y-3">
                      {DASHBOARD_CONTENT.orders.received.map((ord) => (
                        <div
                          key={ord.id}
                          className={`p-3.5 rounded-xl transition-all ${
                            ord.hasRedBorder
                              ? "active-order-pulse border-2 border-[#E8181B] bg-[#1A181C]"
                              : "border border-white/5 bg-[#17181D]"
                          }`}
                        >
                          <div className="flex items-center justify-between font-mono-receipt text-xs">
                            <span className="font-bold text-white">{ord.id}</span>
                            <span className="text-[11px] text-gray-400">{ord.channel}</span>
                          </div>
                          <div className="text-xs text-gray-200 font-medium my-2">
                            {ord.items}
                          </div>
                          <button
                            type="button"
                            className="w-full py-1.5 rounded-lg bg-[#E8181B] hover:bg-red-700 text-white font-mono-receipt font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            {t(ord.btnKey)}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Column 2: EN PRÉPARATION */}
                  <div>
                    <div className="font-mono-receipt text-[11px] text-gray-400 font-bold uppercase mb-2.5 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#FF5A2B]" />
                      <span>{t("dashboard.colPreparing")}</span>
                    </div>

                    <div className="space-y-3">
                      {DASHBOARD_CONTENT.orders.preparing.map((ord) => (
                        <div
                          key={ord.id}
                          className="p-3.5 rounded-xl border border-white/5 bg-[#17181D]"
                        >
                          <div className="flex items-center justify-between font-mono-receipt text-xs">
                            <span className="font-bold text-white">{ord.id}</span>
                            <span className="text-[11px] text-gray-400">{ord.channel}</span>
                          </div>
                          <div className="text-xs text-gray-200 font-medium my-2">
                            {ord.items}
                          </div>
                          <button
                            type="button"
                            className="w-full py-1.5 rounded-lg bg-[#FF5A2B] hover:bg-orange-600 text-white font-mono-receipt font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            {t(ord.btnKey)}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Column 3: PRÊTES */}
                  <div>
                    <div className="font-mono-receipt text-[11px] text-gray-400 font-bold uppercase mb-2.5 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                      <span>{t("dashboard.colReady")}</span>
                    </div>

                    <div className="space-y-3">
                      {DASHBOARD_CONTENT.orders.ready.map((ord) => (
                        <div
                          key={ord.id}
                          className="p-3.5 rounded-xl border border-white/5 bg-[#17181D]"
                        >
                          <div className="flex items-center justify-between font-mono-receipt text-xs">
                            <span className="font-bold text-white">{ord.id}</span>
                            <span className="text-[11px] text-gray-400">{ord.channel}</span>
                          </div>
                          <div className="text-xs text-gray-200 font-medium my-2">
                            {ord.items}
                          </div>
                          <button
                            type="button"
                            className="w-full py-1.5 rounded-lg border border-emerald-500/50 bg-emerald-950/20 hover:bg-emerald-950/40 text-emerald-400 font-mono-receipt font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            {t(ord.btnKey)}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* PEAK HOURS BAR CHART CARD (Col 4) */}
                <div className="lg:col-span-4 rounded-2xl border border-white/5 bg-[#17181D] p-4 sm:p-5 flex flex-col justify-between">
                  <div className="font-mono-receipt text-[10px] text-gray-400 uppercase tracking-wider mb-4">
                    {t(DASHBOARD_CONTENT.chartTitleKey)}
                  </div>

                  {/* Vertical Bars Container */}
                  <div className="h-44 sm:h-52 flex items-end justify-between gap-1 sm:gap-1.5 pb-2 border-b border-white/5">
                    {DASHBOARD_CONTENT.hourlyBars.map((bar, idx) => (
                      <div
                        key={idx}
                        className="flex-1 flex flex-col items-center justify-end h-full"
                      >
                        <div
                          className={`rush-chart-bar w-full max-w-[18px] rounded-t-sm origin-bottom ${
                            bar.isPeak ? "bg-[#E8181B]" : "bg-[#451619]"
                          }`}
                          style={{ height: `${bar.heightPercent}%` }}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Time Axis Labels */}
                  <div className="flex justify-between items-center text-[10px] text-gray-500 font-mono-receipt pt-2">
                    <span>11H</span>
                    <span>13H</span>
                    <span>15H</span>
                    <span>19H</span>
                    <span>21H</span>
                  </div>
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    </section>
  );
}
