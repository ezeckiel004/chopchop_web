"use client";

import { useRef, useEffect } from "react";
import { Store, Bike } from "lucide-react";
import { animate } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export interface RoleSwitchProps {
  role: "restaurant" | "livreur";
  onChange: (role: "restaurant" | "livreur") => void;
}

export default function RoleSwitch({ role, onChange }: RoleSwitchProps) {
  const t = useTranslations("partner");
  const containerRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!pillRef.current || !containerRef.current || prefersReduced) return;
    const targetIdx = role === "restaurant" ? 0 : 1;
    const targetBtn = containerRef.current.children[targetIdx + 1] as HTMLElement;

    if (targetBtn) {
      animate(pillRef.current, {
        translateX: targetBtn.offsetLeft,
        width: targetBtn.offsetWidth,
        duration: 350,
        ease: "outExpo",
      });
    }
  }, [role, prefersReduced]);

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label="Choix du profil partenaire"
      className="relative p-1.5 rounded-full border flex items-center gap-1.5 max-w-md mx-auto sm:mr-0 select-none transition-colors duration-300"
      style={{
        backgroundColor: "var(--card)",
        borderColor: "var(--line)",
      }}
    >
      {/* Sliding Red Pill Indicator */}
      <div
        ref={pillRef}
        className="absolute top-1.5 bottom-1.5 left-0 rounded-full bg-[#E8181B] pointer-events-none transition-opacity duration-200"
        style={{
          width: "50%",
          transform: role === "livreur" ? "translateX(100%)" : "translateX(0%)",
        }}
        aria-hidden="true"
      />

      {/* Button 1: Restaurant */}
      <button
        type="button"
        role="tab"
        aria-selected={role === "restaurant"}
        onClick={() => onChange("restaurant")}
        className={`relative z-10 flex-1 py-2.5 px-4 sm:px-6 rounded-full text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer ${
          role === "restaurant"
            ? "text-white"
            : "text-[var(--text-soft)] hover:text-[var(--text)]"
        }`}
      >
        <Store className="w-4 h-4" />
        <span>{t("tab_restaurant") || "Restaurant partenaire"}</span>
      </button>

      {/* Button 2: Livreur */}
      <button
        type="button"
        role="tab"
        aria-selected={role === "livreur"}
        onClick={() => onChange("livreur")}
        className={`relative z-10 flex-1 py-2.5 px-4 sm:px-6 rounded-full text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer ${
          role === "livreur"
            ? "text-white"
            : "text-[var(--text-soft)] hover:text-[var(--text)]"
        }`}
      >
        <Bike className="w-4 h-4" />
        <span>{t("tab_courier") || "Livreur partenaire"}</span>
      </button>
    </div>
  );
}
