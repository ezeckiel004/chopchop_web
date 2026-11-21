"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";

export interface CountryOption {
  code: string;
  dialCode: string;
  name: string;
}

export const PARTNER_COUNTRIES: CountryOption[] = [
  { code: "CI", dialCode: "+225", name: "Côte d'Ivoire" },
  { code: "BJ", dialCode: "+229", name: "Bénin" },
  { code: "SN", dialCode: "+221", name: "Sénégal" },
  { code: "GH", dialCode: "+233", name: "Ghana" },
  { code: "NG", dialCode: "+234", name: "Nigeria" },
];

export interface PhoneFieldProps {
  label?: string;
  required?: boolean;
  countryCode?: string;
  value: string;
  onCountryChange?: (country: CountryOption) => void;
  onChange: (val: string) => void;
  placeholder?: string;
  id?: string;
}

export default function PhoneField({
  label = "Téléphone",
  required = true,
  countryCode = "CI",
  value,
  onCountryChange,
  onChange,
  placeholder = "07 08 09 10 11",
  id = "partner-phone",
}: PhoneFieldProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedCountry =
    PARTNER_COUNTRIES.find((c) => c.code === countryCode) || PARTNER_COUNTRIES[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] mb-2"
        >
          {label} {required && <span className="text-[#E8181B]">*</span>}
        </label>
      )}

      <div className="flex gap-2">
        {/* Country Code Selector */}
        <div ref={dropdownRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="h-full px-3.5 py-3 sm:py-3.5 rounded-xl border flex items-center gap-1.5 text-xs sm:text-sm font-bold font-mono-receipt transition-all cursor-pointer select-none"
            style={{
              backgroundColor: "var(--card-2)",
              borderColor: "var(--line)",
              color: "var(--text)",
            }}
            aria-label="Sélectionner l'indicatif pays"
            aria-expanded={dropdownOpen}
          >
            <span>{selectedCountry.code}</span>
            <span className="text-[var(--text-soft)]">{selectedCountry.dialCode}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[var(--muted)]" />
          </button>

          {dropdownOpen && (
            <div
              className="absolute left-0 top-full mt-1.5 w-48 rounded-xl border shadow-xl z-50 overflow-hidden py-1 animate-fade-in"
              style={{
                backgroundColor: "var(--card)",
                borderColor: "var(--line)",
              }}
            >
              {PARTNER_COUNTRIES.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    onCountryChange?.(c);
                    setDropdownOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs sm:text-sm flex items-center justify-between hover:bg-[var(--card-2)] transition-colors cursor-pointer"
                  style={{ color: "var(--text)" }}
                >
                  <span className="font-semibold">{c.name}</span>
                  <span className="font-mono-receipt text-xs text-[var(--muted)]">{c.dialCode}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Local Number Input */}
        <input
          id={id}
          type="tel"
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="tel"
          className="flex-1 min-w-0 px-4 py-3 sm:py-3.5 rounded-xl border text-sm font-medium transition-all duration-200 outline-none focus:border-[#E8181B] focus:ring-1 focus:ring-[#E8181B]"
          style={{
            backgroundColor: "var(--card-2)",
            borderColor: "var(--line)",
            color: "var(--text)",
          }}
        />
      </div>
    </div>
  );
}
