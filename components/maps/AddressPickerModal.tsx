"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { X, MapPin, Navigation, Search, Check, Loader2, Info } from "lucide-react";

// Dynamically import AddressPickerMap with SSR disabled
const AddressPickerMap = dynamic(() => import("./AddressPickerMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[380px] bg-gray-100 dark:bg-[#111111] rounded-2xl flex flex-col items-center justify-center gap-3 animate-pulse">
      <Loader2 className="w-8 h-8 text-[#E8181B] animate-spin" />
      <span className="text-xs text-gray-500 font-semibold">Chargement de la carte interactive...</span>
    </div>
  ),
});

export interface SelectedLocation {
  address: string;
  lat: number;
  lng: number;
  details?: string;
}

interface AddressPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAddress: (loc: SelectedLocation) => void;
  initialLat?: number;
  initialLng?: number;
  initialAddress?: string;
}

export default function AddressPickerModal({
  isOpen,
  onClose,
  onSelectAddress,
  initialLat,
  initialLng,
  initialAddress,
}: AddressPickerModalProps) {
  // Default coordinates: Cotonou (Haie Vive / Cadjehoun center)
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: initialLat || 6.3654,
    lng: initialLng || 2.4183,
  });

  const [resolvedAddress, setResolvedAddress] = useState<string>(initialAddress || "");
  const [details, setDetails] = useState<string>("");
  const [isGeocoding, setIsGeocoding] = useState<boolean>(false);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  // Search autocomplete states
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Sync with initial values when modal opens
  useEffect(() => {
    if (isOpen) {
      if (initialLat && initialLng) {
        setCoords({ lat: initialLat, lng: initialLng });
      }
      if (initialAddress) {
        setResolvedAddress(initialAddress);
      } else if (!resolvedAddress) {
        reverseGeocode(coords.lat, coords.lng);
      }
    }
  }, [isOpen, initialLat, initialLng, initialAddress]);

  // Reverse geocode using OpenStreetMap Nominatim
  const reverseGeocode = async (lat: number, lng: number) => {
    setIsGeocoding(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        { headers: { "Accept-Language": "fr" } }
      );
      if (res.ok) {
        const data = await res.json();
        if (data && data.address) {
          const addr = data.address;
          const road = addr.road || addr.pedestrian || addr.street || "";
          const district = addr.neighbourhood || addr.suburb || addr.quarter || addr.city_district || "";
          const city = addr.city || addr.town || addr.village || addr.municipality || "Bénin";

          let formatted = "";
          if (road && district) formatted = `${road}, ${district}, ${city}`;
          else if (district) formatted = `${district}, ${city}`;
          else if (data.display_name) formatted = data.display_name.split(",").slice(0, 3).join(",").trim();
          else formatted = `${city} (${lat.toFixed(4)}, ${lng.toFixed(4)})`;

          setResolvedAddress(formatted);
        } else if (data?.display_name) {
          setResolvedAddress(data.display_name.split(",").slice(0, 3).join(",").trim());
        }
      }
    } catch (e) {
      console.warn("Reverse geocode error:", e);
      if (!resolvedAddress) {
        setResolvedAddress(`Position (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
      }
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleLocationChange = (lat: number, lng: number) => {
    setCoords({ lat, lng });
    reverseGeocode(lat, lng);
  };

  // Locate user with HTML5 Geolocation
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert("La géolocalisation n'est pas supportée par votre navigateur.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        reverseGeocode(latitude, longitude);
      },
      (err) => {
        setIsLocating(false);
        alert("Impossible de récupérer votre position : " + err.message);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Search input change with debounce
  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (text.trim().length < 3) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    searchTimeoutRef.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            text
          )}&limit=5&addressdetails=1`,
          { headers: { "Accept-Language": "fr" } }
        );
        if (res.ok) {
          const results = await res.json();
          setSearchResults(results);
          setShowResults(true);
        }
      } catch (err) {
        console.warn("Search geocode error:", err);
      } finally {
        setIsSearching(false);
      }
    }, 400);
  };

  const handleSelectSearchResult = (result: any) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    setCoords({ lat, lng });
    setResolvedAddress(result.display_name.split(",").slice(0, 3).join(",").trim());
    setShowResults(false);
    setSearchQuery("");
  };

  const handleConfirm = () => {
    const fullAddress = details.trim()
      ? `${resolvedAddress.trim()} (${details.trim()})`
      : resolvedAddress.trim() || `Position (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`;

    onSelectAddress({
      address: fullAddress,
      lat: coords.lat,
      lng: coords.lng,
      details: details.trim() || undefined,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl max-w-2xl w-full max-h-[94vh] overflow-hidden shadow-2xl border border-gray-100 dark:border-[#2D2D2D] flex flex-col relative">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-[#2D2D2D] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#E8181B]/10 text-[#E8181B] flex items-center justify-center font-bold">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-lg text-gray-900 dark:text-white leading-tight">
                Choisir mon lieu de livraison
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Pointez sur la carte ou déplacez le repère vers votre adresse exacte
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-gray-100 dark:bg-[#2D2D2D] hover:bg-gray-200 dark:hover:bg-[#3D3D3D] text-gray-600 dark:text-gray-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar & Geolocation Button */}
        <div className="p-4 sm:px-5 pb-3 border-b border-gray-100 dark:border-[#2D2D2D] bg-gray-50 dark:bg-[#151515] flex flex-col sm:flex-row gap-2 relative">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Rechercher un quartier, rue, repère..."
              className="w-full pl-10 pr-9 py-2.5 bg-white dark:bg-[#202020] border border-gray-200 dark:border-[#333] rounded-2xl text-xs sm:text-sm text-gray-900 dark:text-white outline-none focus:border-[#E8181B] transition-colors"
            />
            {isSearching && (
              <Loader2 className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 animate-spin" />
            )}

            {/* Dropdown Suggestions */}
            {showResults && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-[#202020] border border-gray-200 dark:border-[#333] rounded-2xl shadow-xl z-50 overflow-hidden divide-y divide-gray-100 dark:divide-[#2D2D2D]">
                {searchResults.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSearchResult(item)}
                    className="w-full px-4 py-2.5 text-left text-xs hover:bg-red-50 dark:hover:bg-[#2A2A2A] text-gray-800 dark:text-gray-200 flex items-start gap-2 transition-colors cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#E8181B] shrink-0 mt-0.5" />
                    <span className="truncate">{item.display_name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleLocateMe}
            disabled={isLocating}
            className="px-4 py-2.5 bg-white dark:bg-[#202020] hover:bg-gray-100 dark:hover:bg-[#2D2D2D] border border-gray-200 dark:border-[#333] rounded-2xl text-xs font-bold text-gray-700 dark:text-gray-200 flex items-center justify-center gap-1.5 transition-all shadow-sm shrink-0 cursor-pointer"
          >
            {isLocating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E8181B]" />
            ) : (
              <Navigation className="w-3.5 h-3.5 text-[#E8181B]" />
            )}
            <span>Me géolocaliser</span>
          </button>
        </div>

        {/* Map Container */}
        <div className="relative flex-1 min-h-[340px] sm:min-h-[380px] bg-gray-100 dark:bg-[#111] p-3">
          <AddressPickerMap
            lat={coords.lat}
            lng={coords.lng}
            onLocationChange={handleLocationChange}
          />

          {/* Floating guidance tag */}
          <div className="absolute top-5 left-5 right-5 sm:right-auto bg-black/75 backdrop-blur-md text-white text-[11px] font-semibold px-3 py-1.5 rounded-full pointer-events-none flex items-center gap-1.5 shadow-md">
            <span>👆 Cliquez ou glissez le repère rouge 📍 sur votre porte</span>
          </div>
        </div>

        {/* Footer: Resolved Address & Complement */}
        <div className="p-4 sm:p-5 border-t border-gray-100 dark:border-[#2D2D2D] bg-white dark:bg-[#1A1A1A] space-y-3">
          <div className="flex items-start gap-3 bg-red-50/50 dark:bg-red-950/20 p-3 rounded-2xl border border-red-100 dark:border-red-900/40">
            <MapPin className="w-5 h-5 text-[#E8181B] shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase tracking-wider font-extrabold text-[#E8181B]">
                  Adresse sélectionnée
                </span>
                {isGeocoding && <Loader2 className="w-3 h-3 text-[#E8181B] animate-spin" />}
              </div>
              <p className="text-sm font-bold text-gray-900 dark:text-white truncate mt-0.5">
                {resolvedAddress || "Déplacez le repère sur la carte..."}
              </p>
              <p className="text-[10px] text-gray-400">
                Coordonnées GPS : {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Précision utile pour le livreur (ex: Immeuble bleu, 2e étage, portail noir...)"
              className="flex-1 px-4 py-2.5 bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-[#333] rounded-2xl text-xs text-gray-900 dark:text-white outline-none focus:border-[#E8181B]"
            />

            <button
              type="button"
              onClick={handleConfirm}
              className="px-6 py-2.5 bg-[#E8181B] hover:bg-[#c81418] text-white rounded-2xl font-black text-sm shadow-lg shadow-red-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98] shrink-0"
            >
              <Check className="w-4 h-4" />
              <span>Valider cette adresse</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
