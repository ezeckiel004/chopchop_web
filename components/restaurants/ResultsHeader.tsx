"use client";

import { useTranslations } from "@/lib/i18n";
import { useCountUp } from "@/hooks/useCountUp";

interface ResultsHeaderProps {
  count: number;
}

export default function ResultsHeader({ count }: ResultsHeaderProps) {
  const t = useTranslations("restaurants");
  const animatedCount = useCountUp(count, {
    duration: 600,
    ease: "outExpo",
  });

  return (
    <div className="mb-6 select-none" aria-live="polite">
      <h2 className="text-xl sm:text-2xl font-bold font-sans tracking-tight text-[#1A1410] dark:text-white">
        <span>{animatedCount}</span>{" "}
        <span>
          {animatedCount > 1
            ? t("resultsCountPlural") || "restaurants près de vous"
            : t("resultsCountSingular") || "restaurant près de vous"}
        </span>
      </h2>

      <p className="font-mono-receipt text-[11px] font-semibold tracking-wider uppercase text-[#7A6A5E] dark:text-[#9E9EA6] mt-1">
        {t("sortedByDistance") || "TRIÉ PAR DISTANCE · DU PLUS PROCHE AU PLUS LOINTAIN"}
      </p>
    </div>
  );
}
