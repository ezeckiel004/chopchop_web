"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, Check, Sparkles, X, ShieldCheck } from "lucide-react";

export interface PaymentCountry {
  code: string;
  dialCode: string;
  name: string;
  flag: string;
  digits: number;
  placeholder: string;
}

export const PAYMENT_COUNTRIES: PaymentCountry[] = [
  { code: "BJ", dialCode: "+229", name: "Bénin", flag: "🇧🇯", digits: 10, placeholder: "01 97 00 00 00" },
  { code: "CI", dialCode: "+225", name: "Côte d'Ivoire", flag: "🇨🇮", digits: 10, placeholder: "07 08 09 10 11" },
  { code: "SN", dialCode: "+221", name: "Sénégal", flag: "🇸🇳", digits: 9, placeholder: "77 000 00 00" },
  { code: "TG", dialCode: "+228", name: "Togo", flag: "🇹🇬", digits: 8, placeholder: "90 00 00 00" },
  { code: "BF", dialCode: "+226", name: "Burkina Faso", flag: "🇧🇫", digits: 8, placeholder: "70 00 00 00" },
  { code: "ML", dialCode: "+223", name: "Mali", flag: "🇲🇱", digits: 8, placeholder: "70 00 00 00" },
  { code: "NE", dialCode: "+227", name: "Niger", flag: "🇳🇪", digits: 8, placeholder: "90 00 00 00" },
  { code: "CM", dialCode: "+237", name: "Cameroun", flag: "🇨🇲", digits: 9, placeholder: "6 70 00 00 00" },
  { code: "GH", dialCode: "+233", name: "Ghana", flag: "🇬🇭", digits: 9, placeholder: "24 000 0000" },
  { code: "NG", dialCode: "+234", name: "Nigeria", flag: "🇳🇬", digits: 10, placeholder: "080 0000 0000" },
  { code: "FR", dialCode: "+33", name: "France", flag: "🇫🇷", digits: 9, placeholder: "06 00 00 00 00" },
];

export interface PaymentPhoneChangeData {
  fullNumber: string; // e.g. "22997000000"
  cleanLocal: string; // e.g. "97000000"
  country: PaymentCountry;
  detectedOperator?: {
    id: string; // "MTN_MONEY" | "MOOV_MONEY" | "CELTIIS_MONEY" | "ORANGE_MONEY" | "WAVE"
    label: string;
    badgeBg: string;
    badgeText: string;
  };
}

interface PaymentPhoneInputProps {
  value: string; // can be full or local number
  onChange: (data: PaymentPhoneChangeData) => void;
  defaultCountryCode?: string;
  selectedMethod?: string;
  onSelectMethod?: (methodId: string) => void;
  className?: string;
}

export function detectOperatorFromNumber(countryCode: string, localNum: string) {
  const clean = localNum.replace(/\D/g, "");
  if (!clean || clean.length < 2) return undefined;

  if (countryCode === "BJ") {
    // Benin national numbering plan: 10 digits prefixed with 01
    // e.g. 01 97 XX XX XX, 01 95 XX XX XX, 01 40 XX XX XX
    const p2 = clean.startsWith("01") ? clean.slice(2, 4) : clean.slice(0, 2);
    if (["97", "96", "61", "62", "66", "67", "51", "52", "53", "54", "50"].includes(p2)) {
      return { id: "MTN_MONEY", label: "MTN MoMo", badgeBg: "bg-yellow-100 text-yellow-900 border-yellow-300", badgeText: "MTN Bénin" };
    }
    if (["95", "94", "64", "65", "55", "56", "57", "58", "59"].includes(p2)) {
      return { id: "MOOV_MONEY", label: "Moov Money", badgeBg: "bg-blue-100 text-blue-900 border-blue-300", badgeText: "Moov Bénin" };
    }
    if (["40", "41", "42", "43", "44"].includes(p2)) {
      return { id: "CELTIIS_MONEY", label: "Celtiis Cash", badgeBg: "bg-emerald-100 text-emerald-900 border-emerald-300", badgeText: "Celtiis Bénin" };
    }
  } else if (countryCode === "CI") {
    const p2 = clean.slice(0, 2);
    if (p2 === "05") {
      return { id: "MTN_MONEY", label: "MTN MoMo", badgeBg: "bg-yellow-100 text-yellow-900 border-yellow-300", badgeText: "MTN CI" };
    }
    if (p2 === "01") {
      return { id: "MOOV_MONEY", label: "Moov Money", badgeBg: "bg-blue-100 text-blue-900 border-blue-300", badgeText: "Moov CI" };
    }
    if (p2 === "07") {
      return { id: "ORANGE_MONEY", label: "Orange Money", badgeBg: "bg-orange-100 text-orange-900 border-orange-300", badgeText: "Orange CI" };
    }
  } else if (countryCode === "SN") {
    const p2 = clean.slice(0, 2);
    if (["77", "78"].includes(p2)) {
      return { id: "ORANGE_MONEY", label: "Orange / Wave", badgeBg: "bg-orange-100 text-orange-900 border-orange-300", badgeText: "Orange / Wave" };
    }
    if (p2 === "76") {
      return { id: "WAVE", label: "Free / Wave", badgeBg: "bg-cyan-100 text-cyan-900 border-cyan-300", badgeText: "Wave / Free" };
    }
  } else if (countryCode === "TG") {
    const p2 = clean.slice(0, 2);
    if (["90", "91", "92", "93"].includes(p2)) {
      return { id: "MTN_MONEY", label: "Mixx by Yas / Togocel", badgeBg: "bg-yellow-100 text-yellow-900 border-yellow-300", badgeText: "Togocel" };
    }
    if (["70", "96", "97", "98", "99"].includes(p2)) {
      return { id: "MOOV_MONEY", label: "Moov Money", badgeBg: "bg-blue-100 text-blue-900 border-blue-300", badgeText: "Moov TG" };
    }
  }
  return undefined;
}

export function formatLocalNumber(digitsOnly: string, countryCode: string): string {
  if (!digitsOnly) return "";
  // Benin & Ivory Coast & Nigeria: 10 digits (XX XX XX XX XX)
  if (countryCode === "BJ" || countryCode === "CI" || countryCode === "NG") {
    const parts = digitsOnly.match(/.{1,2}/g) || [];
    return parts.slice(0, 5).join(" ");
  }
  // Senegal (9 digits): 77 000 00 00
  if (countryCode === "SN") {
    if (digitsOnly.length <= 2) return digitsOnly;
    if (digitsOnly.length <= 5) return `${digitsOnly.slice(0, 2)} ${digitsOnly.slice(2)}`;
    if (digitsOnly.length <= 7) return `${digitsOnly.slice(0, 2)} ${digitsOnly.slice(2, 5)} ${digitsOnly.slice(5)}`;
    return `${digitsOnly.slice(0, 2)} ${digitsOnly.slice(2, 5)} ${digitsOnly.slice(5, 7)} ${digitsOnly.slice(7, 9)}`;
  }
  // Togo, Burkina Faso, Mali, Niger (8 digits): XX XX XX XX
  if (countryCode === "TG" || countryCode === "BF" || countryCode === "ML" || countryCode === "NE") {
    const parts = digitsOnly.match(/.{1,2}/g) || [];
    return parts.slice(0, 4).join(" ");
  }
  // Generic 2-by-2
  const parts = digitsOnly.match(/.{1,2}/g) || [];
  return parts.join(" ");
}

export default function PaymentPhoneInput({
  value,
  onChange,
  defaultCountryCode = "BJ",
  selectedMethod,
  onSelectMethod,
  className = "",
}: PaymentPhoneInputProps) {
  const [selectedCountry, setSelectedCountry] = useState<PaymentCountry>(() => {
    return PAYMENT_COUNTRIES.find((c) => c.code === defaultCountryCode) || PAYMENT_COUNTRIES[0];
  });
  const [localInput, setLocalInput] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchFilter, setSearchFilter] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Parse incoming value on mount or change
  useEffect(() => {
    if (!value) return;
    const clean = value.replace(/\D/g, "");
    // Check if starts with a known dial code
    for (const c of PAYMENT_COUNTRIES) {
      const dialDigits = c.dialCode.replace("+", "");
      if (clean.startsWith(dialDigits) && clean.length > dialDigits.length) {
        setSelectedCountry(c);
        let local = clean.slice(dialDigits.length);
        if (c.code === "BJ" && local.length === 8 && !local.startsWith("01")) {
          local = `01${local}`;
        }
        setLocalInput(formatLocalNumber(local, c.code));
        return;
      }
    }
    // Otherwise treat as local number
    let local = clean;
    if (selectedCountry.code === "BJ" && local.length === 8 && !local.startsWith("01")) {
      local = `01${local}`;
    }
    setLocalInput(formatLocalNumber(local, selectedCountry.code));
  }, []); // Run on mount

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Main input handler with automatic country detection
  const handleInputChange = (raw: string) => {
    let rawDigits = raw.replace(/[^\d+]/g, "");

    // 1. If user typed/pasted a string starting with '+' or dial code
    let detectedCountry: PaymentCountry | null = null;
    let localDigits = rawDigits.replace(/\D/g, "");

    for (const c of PAYMENT_COUNTRIES) {
      const dialDigits = c.dialCode.replace("+", "");
      if (rawDigits.startsWith(`+${dialDigits}`)) {
        detectedCountry = c;
        localDigits = rawDigits.slice(c.dialCode.length).replace(/\D/g, "");
        break;
      } else if (rawDigits.startsWith(dialDigits) && rawDigits.length >= dialDigits.length + 4) {
        detectedCountry = c;
        localDigits = rawDigits.slice(dialDigits.length).replace(/\D/g, "");
        break;
      }
    }

    // 2. Local-pattern heuristics if no explicit dial code
    if (!detectedCountry) {
      if (localDigits.startsWith("01")) {
        // In Benin, 01 followed by 97/96/95/94/66/40 is Benin 10 digits
        const next2 = localDigits.slice(2, 4);
        if (["97", "96", "95", "94", "61", "62", "64", "65", "66", "67", "51", "52", "53", "54", "55", "56", "40", "41", "42", "43", "44", "50", "57", "58", "59"].includes(next2)) {
          detectedCountry = PAYMENT_COUNTRIES.find((c) => c.code === "BJ") || null;
        } else if (localDigits.length >= 8) {
          detectedCountry = selectedCountry.code === "BJ" ? selectedCountry : (PAYMENT_COUNTRIES.find((c) => c.code === "CI") || null);
        }
      } else if (localDigits.startsWith("05") || localDigits.startsWith("07")) {
        // Ivory Coast
        detectedCountry = PAYMENT_COUNTRIES.find((c) => c.code === "CI") || null;
      } else if (["77", "78", "76", "70", "75"].some((p) => localDigits.startsWith(p)) && localDigits.length === 9) {
        // Senegal 9 digits
        detectedCountry = PAYMENT_COUNTRIES.find((c) => c.code === "SN") || null;
      } else if (["97", "96", "95", "94", "66", "67", "40", "41", "42", "50", "51", "52", "53", "54", "55"].some((p) => localDigits.startsWith(p))) {
        // Benin number typed without 01 (8 digits) -> Auto switch to Benin
        detectedCountry = PAYMENT_COUNTRIES.find((c) => c.code === "BJ") || null;
      }
    }

    const activeCountry = detectedCountry || selectedCountry;
    if (detectedCountry && detectedCountry.code !== selectedCountry.code) {
      setSelectedCountry(detectedCountry);
    }

    // Auto-prepend 01 for Benin if user types 8 digits without 01
    if (activeCountry.code === "BJ" && !localDigits.startsWith("01") && localDigits.length === 8) {
      localDigits = `01${localDigits}`;
    }

    // Truncate to country max digits
    const cleanLocal = localDigits.slice(0, activeCountry.digits);
    const formatted = formatLocalNumber(cleanLocal, activeCountry.code);
    setLocalInput(formatted);

    const dialDigits = activeCountry.dialCode.replace("+", "");
    const fullNumber = `${dialDigits}${cleanLocal}`;
    const op = detectOperatorFromNumber(activeCountry.code, cleanLocal);

    onChange({
      fullNumber,
      cleanLocal,
      country: activeCountry,
      detectedOperator: op,
    });
  };

  const handleSelectCountry = (country: PaymentCountry) => {
    setSelectedCountry(country);
    setDropdownOpen(false);
    setSearchFilter("");

    const digitsOnly = localInput.replace(/\D/g, "").slice(0, country.digits);
    const formatted = formatLocalNumber(digitsOnly, country.code);
    setLocalInput(formatted);

    const dialDigits = country.dialCode.replace("+", "");
    const fullNumber = `${dialDigits}${digitsOnly}`;
    const op = detectOperatorFromNumber(country.code, digitsOnly);

    onChange({
      fullNumber,
      cleanLocal: digitsOnly,
      country,
      detectedOperator: op,
    });

    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const cleanDigits = localInput.replace(/\D/g, "");
  const detectedOp = detectOperatorFromNumber(selectedCountry.code, cleanDigits);
  const isComplete = cleanDigits.length === selectedCountry.digits;

  const filteredCountries = PAYMENT_COUNTRIES.filter(
    (c) =>
      c.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      c.dialCode.includes(searchFilter) ||
      c.code.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
          <span>Numéro Mobile Money</span>
          <span className="text-red-500">*</span>
        </label>
        <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 flex items-center gap-1">
          <Sparkles size={12} className="text-amber-500" />
          <span>Détection automatique active</span>
        </span>
      </div>

      {/* Input container */}
      <div className="relative" ref={dropdownRef}>
        <div
          className={`flex items-center bg-gray-50 dark:bg-[#121214] border-2 rounded-2xl transition-all duration-200 ${
            isComplete
              ? "border-emerald-500/80 shadow-[0_0_0_3px_rgba(16,185,129,0.15)]"
              : "border-gray-200 dark:border-[#2C2C30] focus-within:border-[#E8181B] focus-within:shadow-[0_0_0_3px_rgba(232,24,27,0.12)]"
          }`}
        >
          {/* Country selector button */}
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 px-3.5 py-3 border-r border-gray-200 dark:border-[#2C2C30] hover:bg-gray-100 dark:hover:bg-[#1E1E22] transition-colors rounded-l-2xl shrink-0 select-none group"
            aria-label="Sélectionner le pays"
          >
            <span className="text-xl leading-none">{selectedCountry.flag}</span>
            <span className="text-xs font-bold text-gray-900 dark:text-white">
              {selectedCountry.dialCode}
            </span>
            <ChevronDown
              size={14}
              className={`text-gray-400 transition-transform duration-200 ${
                dropdownOpen ? "rotate-180 text-gray-900 dark:text-white" : "group-hover:text-gray-600 dark:group-hover:text-gray-300"
              }`}
            />
          </button>

          {/* Formatted phone input */}
          <div className="relative flex-1 flex items-center">
            <input
              ref={inputRef}
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              value={localInput}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder={selectedCountry.placeholder}
              className="w-full bg-transparent px-3.5 py-3 text-sm font-semibold text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 outline-none tracking-wide"
            />
            {localInput && (
              <button
                type="button"
                onClick={() => handleInputChange("")}
                className="p-1 mr-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-200 dark:hover:bg-[#2C2C30] transition-colors"
                title="Effacer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Completed validation badge */}
          {isComplete && (
            <div className="mr-3 text-emerald-500 animate-in fade-in zoom-in duration-200" title="Numéro complet">
              <Check size={18} strokeWidth={2.5} />
            </div>
          )}
        </div>

        {/* Dropdown Menu */}
        {dropdownOpen && (
          <div className="absolute top-full left-0 mt-2 w-72 sm:w-80 max-h-72 bg-white dark:bg-[#1C1C20] rounded-2xl shadow-2xl border border-gray-200 dark:border-[#2E2E34] z-50 overflow-hidden flex flex-col animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="p-2.5 border-b border-gray-100 dark:border-[#2E2E34]">
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Rechercher un pays ou indicatif..."
                className="w-full px-3 py-2 text-xs rounded-xl bg-gray-100 dark:bg-[#25252A] text-gray-900 dark:text-white placeholder:text-gray-400 outline-none"
                autoFocus
              />
            </div>

            <div className="overflow-y-auto flex-1 p-1">
              {filteredCountries.map((c) => {
                const isSelected = c.code === selectedCountry.code;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleSelectCountry(c)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs transition-colors ${
                      isSelected
                        ? "bg-[#E8181B]/10 text-[#E8181B] font-bold"
                        : "hover:bg-gray-100 dark:hover:bg-[#25252A] text-gray-800 dark:text-gray-200"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <span className="text-lg leading-none">{c.flag}</span>
                      <span className="truncate">{c.name}</span>
                    </div>
                    <span className="text-gray-500 dark:text-gray-400 font-mono text-[11px] shrink-0">
                      {c.dialCode}
                    </span>
                  </button>
                );
              })}
              {filteredCountries.length === 0 && (
                <div className="py-6 text-center text-xs text-gray-400">Aucun pays trouvé</div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Helper detection banner */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 min-h-[22px]">
        {detectedOp ? (
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-gray-700 dark:text-gray-300 animate-in fade-in duration-200">
            <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${detectedOp.badgeBg}`}>
              {detectedOp.badgeText}
            </span>
            <span>
              Détecté : <strong className="text-gray-900 dark:text-white">{detectedOp.label}</strong>
            </span>
            {selectedMethod && detectedOp.id !== selectedMethod && onSelectMethod && (
              <button
                type="button"
                onClick={() => onSelectMethod(detectedOp.id)}
                className="text-[11px] text-[#E8181B] hover:underline font-bold ml-1 cursor-pointer"
              >
                (Sélectionner {detectedOp.label})
              </button>
            )}
          </div>
        ) : cleanDigits.length > 0 ? (
          <span className="text-[11px] text-gray-500 dark:text-gray-400">
            {cleanDigits.length} / {selectedCountry.digits} chiffres • {selectedCountry.name} ({selectedCountry.dialCode})
          </span>
        ) : (
          <span className="text-[11px] text-gray-400 dark:text-gray-500">
            Exemple : {selectedCountry.placeholder}
          </span>
        )}

        <div className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
          <ShieldCheck size={13} />
          <span>Sécurisé SebPay</span>
        </div>
      </div>
    </div>
  );
}
