"use client";

import { useLocale, useTranslations } from "@/lib/i18n";
import { Globe } from "lucide-react";

export default function LanguageToggle() {
  const locale = useLocale();
  const t = useTranslations("header");

  return (
    <button
      onClick={() => {
        const next = locale === "fr" ? "en" : "fr";
        document.cookie = `CHOPCHOP_LOCALE=${next}; path=/; max-age=31536000`;
        window.location.reload();
      }}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-[#2D2D2D] hover:bg-gray-200 dark:hover:bg-[#3D3D3D] transition-colors font-inter font-semibold text-xs text-gray-700 dark:text-gray-300"
      title={locale === "fr" ? "Switch to English" : "Passer en français"}
    >
      <Globe size={14} />
      {locale === "fr" ? "EN" : "FR"}
    </button>
  );
}
