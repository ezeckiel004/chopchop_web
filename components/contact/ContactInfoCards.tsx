"use client";

import { useEffect, useRef } from "react";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { animate, createScope, stagger } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { CONTACT_INFO_ITEMS, CONTACT_SCHEDULE_DAYS } from "@/content/contact";
import { useInView } from "@/hooks/useInView";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export default function ContactInfoCards() {
  const t = useTranslations("contact");
  const listRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(listRef, { threshold: 0.15, triggerOnce: true });
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!isInView || !listRef.current || prefersReduced) return;
    const list = listRef.current;
    const scope = createScope({ root: list });

    scope.add(() => {
      // 1. Cards stagger slide up
      const cards = list.querySelectorAll(".contact-info-card");
      if (cards.length > 0) {
        animate(cards, {
          opacity: [0, 1],
          translateY: [24, 0],
          delay: stagger(100),
          duration: 700,
          ease: "outExpo",
        });
      }

      // 2. Schedule bars animate scale up
      const bars = list.querySelectorAll(".schedule-day-bar");
      if (bars.length > 0) {
        animate(bars, {
          scaleY: [0, 1],
          duration: 600,
          delay: stagger(50, { start: 400 }),
          ease: "outBack(1.3)",
        });
      }
    });

    return () => {
      scope.revert();
    };
  }, [isInView, prefersReduced]);

  const renderIcon = (type: string) => {
    const iconClass = "w-5 h-5 text-[#E8181B]";
    switch (type) {
      case "map-pin":
        return <MapPin className={iconClass} />;
      case "phone":
        return <Phone className={iconClass} />;
      case "mail":
        return <Mail className={iconClass} />;
      case "clock":
        return <Clock className={iconClass} />;
      default:
        return <MapPin className={iconClass} />;
    }
  };

  return (
    <div ref={listRef} className="space-y-4">
      {CONTACT_INFO_ITEMS.map((item) => {
        const isHours = item.id === "hours";

        return (
          <div
            key={item.id}
            className="contact-info-card rounded-[22px] sm:rounded-[26px] border p-5 sm:p-6 transition-all duration-300 shadow-xs hover:border-[#E8181B]/40"
            style={{
              backgroundColor: "var(--card)",
              borderColor: "var(--line)",
            }}
          >
            {/* TOP ROW: ICON + TITLE + ACTION / BADGE */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                {/* Red Circular Icon Container */}
                <div className="w-11 h-11 rounded-full bg-[rgba(232,24,27,0.08)] border border-[#E8181B]/20 flex items-center justify-center shrink-0">
                  {renderIcon(item.icon)}
                </div>

                {/* Details */}
                <div>
                  <h3 className="font-display-condensed font-black text-lg sm:text-xl uppercase tracking-wide text-[var(--text)] leading-tight mb-1">
                    {t(item.titleKey) || item.id}
                  </h3>
                  <div className="space-y-0.5">
                    {item.lines.map((line, idx) => (
                      <p
                        key={idx}
                        className="text-xs sm:text-sm text-[var(--text-soft)] font-medium leading-relaxed"
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              {/* ACTION PILL OR STATUS BADGE */}
              <div className="shrink-0 pt-0.5">
                {isHours ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-mono-receipt font-bold uppercase tracking-wider bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{t("status_open_20h") || "OUVERT · 20H"}</span>
                  </div>
                ) : item.actionHref ? (
                  <a
                    href={item.actionHref}
                    target={item.id === "address" ? "_blank" : undefined}
                    rel={item.id === "address" ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-full border text-[11px] font-mono-receipt font-bold uppercase tracking-wider transition-all duration-200 hover:bg-[#E8181B] hover:text-white hover:border-[#E8181B] cursor-pointer"
                    style={{
                      borderColor: "var(--line)",
                      color: "var(--text-soft)",
                      backgroundColor: "var(--card-2)",
                    }}
                  >
                    {t(item.actionKey) || "VOIR"}
                  </a>
                ) : null}
              </div>
            </div>

            {/* IF HOURS: WEEKLY SCHEDULE BARS (L M M J V S D) */}
            {isHours && (
              <div
                className="mt-5 pt-4 border-t flex items-end justify-between px-2 sm:px-4"
                style={{ borderColor: "var(--line)" }}
              >
                {CONTACT_SCHEDULE_DAYS.map((dayItem, idx) => {
                  return (
                    <div
                      key={idx}
                      className="flex flex-col items-center gap-2"
                    >
                      {/* Bar */}
                      <div className="h-9 w-6 sm:w-7 flex items-end justify-center">
                        <div
                          className={`schedule-day-bar w-full rounded-md transition-all duration-300 origin-bottom ${
                            dayItem.active
                              ? "bg-[#E8181B] shadow-xs"
                              : "bg-[var(--card-2)] border border-[var(--line)]"
                          }`}
                          style={{
                            height: `${dayItem.height}%`,
                            backgroundColor: dayItem.active ? "#E8181B" : undefined,
                          }}
                        />
                      </div>
                      {/* Day Label */}
                      <span
                        className={`text-[11px] font-mono-receipt font-bold ${
                          dayItem.active ? "text-[#E8181B]" : "text-[var(--muted)]"
                        }`}
                      >
                        {dayItem.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
