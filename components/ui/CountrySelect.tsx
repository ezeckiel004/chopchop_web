"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Search, Check } from "lucide-react";
import {
  Country,
  WEST_AFRICAN_COUNTRIES,
  OTHER_AFRICAN_COUNTRIES,
  WORLD_COUNTRIES,
  ALL_COUNTRIES,
  findCountryByCode,
  findCountryByName,
} from "@/lib/countries";

export interface CountrySelectProps {
  value: string; // ex: "CI" ou "Côte d'Ivoire"
  onChange: (country: Country) => void;
  valueType?: "code" | "name"; // défaut "code"
  placeholder?: string;
  className?: string;
  id?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  label?: string;
  error?: string;
}

export default function CountrySelect({
  value,
  onChange,
  valueType = "code",
  placeholder = "Sélectionner un pays",
  className = "",
  id,
  name,
  required = false,
  disabled = false,
  label,
  error,
}: CountrySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedCountry =
    valueType === "code"
      ? findCountryByCode(value)
      : findCountryByName(value);

  // Fermer lors d'un clic à l'extérieur
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (country: Country) => {
    onChange(country);
    setIsOpen(false);
    setSearchQuery("");
  };

  const filterCountries = (list: Country[]) => {
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase().trim();
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  };

  const westAfricaFiltered = filterCountries(WEST_AFRICAN_COUNTRIES);
  const otherAfricaFiltered = filterCountries(OTHER_AFRICAN_COUNTRIES);
  const worldFiltered = filterCountries(WORLD_COUNTRIES);

  const hasResults =
    westAfricaFiltered.length > 0 || otherAfricaFiltered.length > 0 || worldFiltered.length > 0;

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1.5"
        >
          {label} {required && <span className="text-[#E8181B]">*</span>}
        </label>
      )}

      <div className="relative" ref={dropdownRef}>
        <button
          id={id}
          name={name}
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] hover:bg-gray-100 dark:hover:bg-[#181818] text-gray-900 dark:text-white text-sm transition-all text-left focus:ring-2 focus:ring-[#E8181B] focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="flex items-center gap-2.5 truncate">
            <span className="text-lg leading-none">{selectedCountry.flag}</span>
            <span className="truncate font-medium">{selectedCountry.name}</span>
          </div>
          <ChevronDown className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
        </button>

        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-1 max-h-80 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col">
            {/* Barre de recherche */}
            <div className="p-2 border-b border-gray-100 dark:border-[#2D2D2D] sticky top-0 bg-white dark:bg-[#1A1A1A]">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 absolute left-3 text-gray-400" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher un pays..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-100 dark:bg-[#111111] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-[#E8181B]"
                />
              </div>
            </div>

            {/* Liste scrollable */}
            <div className="overflow-y-auto flex-1 p-1 space-y-3">
              {!hasResults ? (
                <div className="py-6 text-center text-xs text-gray-400">Aucun pays trouvé</div>
              ) : (
                <>
                  {/* Afrique de l'Ouest (Priorité) */}
                  {westAfricaFiltered.length > 0 && (
                    <div>
                      <div className="px-3 py-1 text-[10px] font-black text-[#E8181B] tracking-wider uppercase bg-red-50 dark:bg-red-950/30 rounded-lg mb-1">
                        📍 Afrique de l&apos;Ouest
                      </div>
                      {westAfricaFiltered.map((country) => (
                        <button
                          key={`wa-sel-${country.code}`}
                          type="button"
                          onClick={() => handleSelect(country)}
                          className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-xl transition-colors ${
                            selectedCountry.code === country.code
                              ? "bg-red-50 dark:bg-red-900/20 text-[#E8181B] font-bold"
                              : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#252525]"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            <span className="text-base">{country.flag}</span>
                            <span className="truncate">{country.name}</span>
                          </div>
                          {selectedCountry.code === country.code && <Check className="w-3.5 h-3.5 text-[#E8181B]" />}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Autre Afrique */}
                  {otherAfricaFiltered.length > 0 && (
                    <div>
                      <div className="px-3 py-1 text-[10px] font-black text-gray-500 dark:text-gray-400 tracking-wider uppercase bg-gray-100 dark:bg-[#252525] rounded-lg mb-1">
                        🌍 Reste de l&apos;Afrique
                      </div>
                      {otherAfricaFiltered.map((country) => (
                        <button
                          key={`oa-sel-${country.code}`}
                          type="button"
                          onClick={() => handleSelect(country)}
                          className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-xl transition-colors ${
                            selectedCountry.code === country.code
                              ? "bg-red-50 dark:bg-red-900/20 text-[#E8181B] font-bold"
                              : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#252525]"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            <span className="text-base">{country.flag}</span>
                            <span className="truncate">{country.name}</span>
                          </div>
                          {selectedCountry.code === country.code && <Check className="w-3.5 h-3.5 text-[#E8181B]" />}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Monde */}
                  {worldFiltered.length > 0 && (
                    <div>
                      <div className="px-3 py-1 text-[10px] font-black text-gray-500 dark:text-gray-400 tracking-wider uppercase bg-gray-100 dark:bg-[#252525] rounded-lg mb-1">
                        🌐 Reste du Monde
                      </div>
                      {worldFiltered.map((country) => (
                        <button
                          key={`world-sel-${country.code}`}
                          type="button"
                          onClick={() => handleSelect(country)}
                          className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-xl transition-colors ${
                            selectedCountry.code === country.code
                              ? "bg-red-50 dark:bg-red-900/20 text-[#E8181B] font-bold"
                              : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#252525]"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            <span className="text-base">{country.flag}</span>
                            <span className="truncate">{country.name}</span>
                          </div>
                          {selectedCountry.code === country.code && <Check className="w-3.5 h-3.5 text-[#E8181B]" />}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
