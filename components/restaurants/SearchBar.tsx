"use client";

import { useState, useEffect, useRef } from "react";
import { animate } from "animejs";
import { useTranslations } from "@/lib/i18n";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
}

const PLACEHOLDER_EXAMPLES = ["Maquis", "Grillades", "Cotonou", "Dakar", "Abidjan"];

export default function SearchBar({ value, onChange }: SearchBarProps) {
  const t = useTranslations("restaurants");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [internalValue, setInternalValue] = useState(value);
  const [isFocused, setIsFocused] = useState(false);
  const [typedPlaceholder, setTypedPlaceholder] = useState("");
  const prefersReduced = usePrefersReducedMotion();

  // Debounce typing 250ms
  useEffect(() => {
    const handler = setTimeout(() => {
      onChange(internalValue);
    }, 250);
    return () => clearTimeout(handler);
  }, [internalValue, onChange]);

  // Synchronize internal value if external value resets
  useEffect(() => {
    setInternalValue(value);
  }, [value]);

  // Typewriter effect alternating placeholders when empty & not focused
  useEffect(() => {
    if (isFocused || internalValue.length > 0 || prefersReduced) {
      setTypedPlaceholder(t("searchPlaceholderBase") || "Rechercher par nom, spécialité, ville...");
      return;
    }

    let isMounted = true;
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let timer: NodeJS.Timeout;

    const basePrefix = (t("searchPlaceholderPrefix") || "Rechercher ") + "« ";
    const suffix = " »...";

    const typeLoop = () => {
      const currentWord = PLACEHOLDER_EXAMPLES[wordIndex % PLACEHOLDER_EXAMPLES.length];

      if (!isDeleting) {
        charIndex++;
        if (isMounted) {
          setTypedPlaceholder(`${basePrefix}${currentWord.slice(0, charIndex)}${suffix}`);
        }
        if (charIndex === currentWord.length) {
          isDeleting = true;
          timer = setTimeout(typeLoop, 1800);
          return;
        }
        timer = setTimeout(typeLoop, 90);
      } else {
        charIndex--;
        if (isMounted) {
          setTypedPlaceholder(`${basePrefix}${currentWord.slice(0, charIndex)}${suffix}`);
        }
        if (charIndex === 0) {
          isDeleting = false;
          wordIndex++;
          timer = setTimeout(typeLoop, 350);
          return;
        }
        timer = setTimeout(typeLoop, 50);
      }
    };

    timer = setTimeout(typeLoop, 600);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [isFocused, internalValue, prefersReduced, t]);

  const handleFocus = () => {
    setIsFocused(true);
    if (containerRef.current && !prefersReduced) {
      animate(containerRef.current, {
        scale: 1.01,
        borderColor: "#E8181B",
        boxShadow: "0 0 0 4px rgba(232, 24, 27, 0.12)",
        duration: 200,
        ease: "outQuad",
      });
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (containerRef.current && !prefersReduced) {
      animate(containerRef.current, {
        scale: 1,
        borderColor: "var(--line)",
        boxShadow: "none",
        duration: 200,
        ease: "outQuad",
      });
    }
  };

  const handleClear = () => {
    setInternalValue("");
    onChange("");
    inputRef.current?.focus();
  };

  return (
    <div
      ref={containerRef}
      className="relative flex items-center w-full h-11 sm:h-12 rounded-full border px-4 transition-colors duration-200"
      style={{
        backgroundColor: "var(--card)",
        borderColor: "var(--line)",
      }}
    >
      {/* SEARCH ICON */}
      <svg
        className="w-4 h-4 shrink-0 text-[#7A6A5E] dark:text-[#9E9EA6] mr-3 pointer-events-none"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>

      {/* INPUT */}
      <input
        ref={inputRef}
        type="text"
        value={internalValue}
        onChange={(e) => setInternalValue(e.target.value)}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={typedPlaceholder}
        className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#1A1410] dark:text-white placeholder:text-[#7A6A5E] dark:placeholder:text-[#9E9EA6] focus:outline-none"
        aria-label="Rechercher des restaurants"
      />

      {/* CLEAR BUTTON */}
      {internalValue.length > 0 && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Effacer la recherche"
          className="p-1 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
