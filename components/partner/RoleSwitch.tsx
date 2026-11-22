"use client";

import { Store, Bike } from "lucide-react";
import { useTranslations } from "@/lib/i18n";

export interface RoleSwitchProps {
  role: "restaurant" | "livreur";
  onChange: (role: "restaurant" | "livreur") => void;
}

export default function RoleSwitch({ role, onChange }: RoleSwitchProps) {
  const t = useTranslations("partner");
  const isRestaurant = role === "restaurant";

  return (
    <div
      role="tablist"
      aria-label="Choix du profil partenaire"
      className="relative p-1.5 rounded-full border grid grid-cols-2 w-full max-w-md select-none transition-colors duration-300 overflow-hidden shadow-xs"
      style={{
        backgroundColor: "var(--card)",
        borderColor: "var(--line)",
      }}
    >
      {/* Sliding Red Pill Indicator - 100% bounded within container */}
      <div
        className="absolute top-1.5 bottom-1.5 rounded-full bg-[#E8181B] shadow-sm pointer-events-none transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          width: "calc(50% - 6px)",
          left: "6px",
          transform: isRestaurant ? "translateX(0%)" : "translateX(calc(100% + 6px))",
        }}
        aria-hidden="true"
      />

      {/* Button 1: Restaurant */}
      <button
        type="button"
        role="tab"
        aria-selected={isRestaurant}
        onClick={() => onChange("restaurant")}
        className={`relative z-10 py-2.5 px-3 sm:px-5 rounded-full text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer ${
          isRestaurant
            ? "text-white"
            : "text-[var(--text-soft)] hover:text-[var(--text)]"
        }`}
      >
        <Store className="w-4 h-4 shrink-0" />
        <span className="truncate">{t("tab_restaurant") || "Restaurant partenaire"}</span>
      </button>

      {/* Button 2: Livreur */}
      <button
        type="button"
        role="tab"
        aria-selected={!isRestaurant}
        onClick={() => onChange("livreur")}
        className={`relative z-10 py-2.5 px-3 sm:px-5 rounded-full text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer ${
          !isRestaurant
            ? "text-white"
            : "text-[var(--text-soft)] hover:text-[var(--text)]"
        }`}
      >
        <Bike className="w-4 h-4 shrink-0" />
        <span className="truncate">{t("tab_courier") || "Livreur partenaire"}</span>
      </button>
    </div>
  );
}
