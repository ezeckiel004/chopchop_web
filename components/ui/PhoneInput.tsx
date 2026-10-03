"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Search, Check } from "lucide-react";
import {
  Country,
  WEST_AFRICAN_COUNTRIES,
  OTHER_AFRICAN_COUNTRIES,
  WORLD_COUNTRIES,
  ALL_COUNTRIES,
  parsePhoneNumber,
  DEFAULT_COUNTRY,
} from "@/lib/countries";

export interface PhoneInputProps {
  value: string;
  onChange: (fullPhone: string, country: Country, localNumber: string) => void;
  defaultCountryCode?: string;
  placeholder?: string;
  className?: string;
  id?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  label?: string;
  error?: string;
}

export default function PhoneInput({
  value,
  onChange,
  defaultCountryCode = "CI",
  placeholder = "07 08 09 10 11",
  className = "",
  id,
  name,
  required = false,
  disabled = false,
  label,
  error,
}: PhoneInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Parser le numéro actuel pour extraire le pays et le numéro local
  const { country: currentCountry, localNumber: currentLocalNumber } = parsePhoneNumber(
    value,
    defaultCountryCode
  );

  const [selectedCountry, setSelectedCountry] = useState<Country>(currentCountry);
  const [localNumber, setLocalNumber] = useState<string>(currentLocalNumber);

  // Synchroniser l'état local avec les props quand la valeur externe change substantiellement
  useEffect(() => {
    const parsed = parsePhoneNumber(value, defaultCountryCode);
    if (parsed.country.code !== selectedCountry.code || parsed.localNumber !== localNumber) {
      setSelectedCountry(parsed.country);
      setLocalNumber(parsed.localNumber);
    }
  }, [value, defaultCountryCode]);

  // Fermer le dropdown lors d'un clic extérieur
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleCountrySelect = (country: Country) => {
    setSelectedCountry(country);
    setIsOpen(false);
    setSearchQuery("");
    const cleanLocal = localNumber.replace(/\s+/g, "");
    const fullPhone = cleanLocal ? `${country.dialCode}${cleanLocal}` : "";
    onChange(fullPhone, country, cleanLocal);
  };

  const handleLocalNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLocalNumber(val);
    const cleanLocal = val.replace(/\s+/g, "");
    const fullPhone = cleanLocal ? `${selectedCountry.dialCode}${cleanLocal}` : "";
    onChange(fullPhone, selectedCountry, cleanLocal);
  };

  // Filtrage des pays selon la recherche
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

      <div className="relative flex items-center" ref={dropdownRef}>
        {/* Bouton de sélection du pays */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-1.5 px-3 py-3 rounded-l-xl border border-r-0 border-gray-200 dark:border-[#2D2D2D] bg-gray-100 dark:bg-[#1A1A1A] hover:bg-gray-200 dark:hover:bg-[#252525] text-gray-900 dark:text-white text-sm font-semibold transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          <span className="text-lg leading-none">{selectedCountry.flag}</span>
          <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
            {selectedCountry.dialCode}
          </span>
          <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
        </button>

        {/* Input du numéro de téléphone local */}
        <input
          id={id}
          name={name}
          type="tel"
          disabled={disabled}
          required={required}
          value={localNumber}
          onChange={handleLocalNumberChange}
          placeholder={placeholder}
          className="w-full px-4 py-3 rounded-r-xl border border-gray-200 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#111111] text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#E8181B] focus:border-transparent focus:outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        />

        {/* Menu déroulant des pays */}
        {isOpen && (
          <div className="absolute top-full left-0 mt-1 w-72 max-h-80 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#2D2D2D] rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col">
            {/* Barre de recherche */}
            <div className="p-2 border-b border-gray-100 dark:border-[#2D2D2D] sticky top-0 bg-white dark:bg-[#1A1A1A]">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 absolute left-3 text-gray-400" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher pays ou indicatif..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-100 dark:bg-[#111111] text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-1 focus:ring-[#E8181B]"
                />
              </div>
            </div>

            {/* Liste des pays scrollable */}
            <div className="overflow-y-auto flex-1 p-1 space-y-3">
              {!hasResults ? (
                <div className="py-6 text-center text-xs text-gray-400">Aucun pays trouvé</div>
              ) : (
                <>
                  {/* Section Afrique de l'Ouest (Prioritaire) */}
                  {westAfricaFiltered.length > 0 && (
                    <div>
                      <div className="px-3 py-1 text-[10px] font-black text-[#E8181B] tracking-wider uppercase bg-red-50 dark:bg-red-950/30 rounded-lg mb-1">
                        📍 Afrique de l&apos;Ouest
                      </div>
                      {westAfricaFiltered.map((country) => (
                        <button
                          key={`wa-${country.code}`}
                          type="button"
                          onClick={() => handleCountrySelect(country)}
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
                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            <span className="text-gray-400 font-mono text-[11px]">{country.dialCode}</span>
                            {selectedCountry.code === country.code && <Check className="w-3.5 h-3.5 text-[#E8181B]" />}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Section Autre Afrique */}
                  {otherAfricaFiltered.length > 0 && (
                    <div>
                      <div className="px-3 py-1 text-[10px] font-black text-gray-500 dark:text-gray-400 tracking-wider uppercase bg-gray-100 dark:bg-[#252525] rounded-lg mb-1">
                        🌍 Reste de l&apos;Afrique
                      </div>
                      {otherAfricaFiltered.map((country) => (
                        <button
                          key={`oa-${country.code}`}
                          type="button"
                          onClick={() => handleCountrySelect(country)}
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
                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            <span className="text-gray-400 font-mono text-[11px]">{country.dialCode}</span>
                            {selectedCountry.code === country.code && <Check className="w-3.5 h-3.5 text-[#E8181B]" />}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Section Monde */}
                  {worldFiltered.length > 0 && (
                    <div>
                      <div className="px-3 py-1 text-[10px] font-black text-gray-500 dark:text-gray-400 tracking-wider uppercase bg-gray-100 dark:bg-[#252525] rounded-lg mb-1">
                        🌐 Reste du Monde
                      </div>
                      {worldFiltered.map((country) => (
                        <button
                          key={`world-${country.code}`}
                          type="button"
                          onClick={() => handleCountrySelect(country)}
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
                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            <span className="text-gray-400 font-mono text-[11px]">{country.dialCode}</span>
                            {selectedCountry.code === country.code && <Check className="w-3.5 h-3.5 text-[#E8181B]" />}
                          </div>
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
