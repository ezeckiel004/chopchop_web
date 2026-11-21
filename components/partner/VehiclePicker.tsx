"use client";

import { useRef } from "react";
import { Bike, Car } from "lucide-react";
import { animate } from "animejs";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export type VehicleType = "MOTO" | "VELO" | "VOITURE";

export interface VehiclePickerProps {
  value: VehicleType;
  onChange: (val: VehicleType) => void;
  label?: string;
}

export default function VehiclePicker({
  value,
  onChange,
  label = "Moyen de transport",
}: VehiclePickerProps) {
  const prefersReduced = usePrefersReducedMotion();
  const motoRef = useRef<HTMLDivElement>(null);
  const veloRef = useRef<HTMLDivElement>(null);
  const voitureRef = useRef<HTMLDivElement>(null);

  const handleSelect = (v: VehicleType) => {
    onChange(v);
    if (prefersReduced) return;

    if (v === "MOTO" && motoRef.current) {
      animate(motoRef.current, {
        translateX: [0, 6, 0],
        duration: 350,
        ease: "outBack(2)",
      });
    } else if (v === "VELO" && veloRef.current) {
      animate(veloRef.current, {
        rotate: [0, -8, 8, 0],
        duration: 400,
        ease: "inOutSine",
      });
    } else if (v === "VOITURE" && voitureRef.current) {
      animate(voitureRef.current, {
        translateY: [0, -4, 0],
        duration: 300,
        ease: "outBack(1.5)",
      });
    }
  };

  const options: { type: VehicleType; label: string; icon: any; ref: any }[] = [
    { type: "MOTO", label: "Moto", icon: Bike, ref: motoRef },
    { type: "VELO", label: "Vélo", icon: Bike, ref: veloRef },
    { type: "VOITURE", label: "Voiture", icon: Car, ref: voitureRef },
  ];

  return (
    <div className="w-full">
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-soft)] mb-2.5">
          {label}
        </label>
      )}

      <div
        role="radiogroup"
        aria-label={label}
        className="grid grid-cols-3 gap-3"
      >
        {options.map((opt) => {
          const isSelected = value === opt.type;
          const Icon = opt.icon;

          return (
            <button
              key={opt.type}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => handleSelect(opt.type)}
              className={`py-3 px-3 rounded-2xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
                isSelected
                  ? "border-2 border-[#E8181B] bg-[rgba(232,24,27,0.06)] text-[var(--text)] shadow-xs scale-[1.01]"
                  : "border-[var(--line)] text-[var(--text-soft)] hover:border-[#E8181B]/40 hover:text-[var(--text)]"
              }`}
              style={{
                backgroundColor: isSelected ? "rgba(232,24,27,0.06)" : "var(--card-2)",
              }}
            >
              <div ref={opt.ref}>
                <Icon
                  className={`w-4 h-4 ${
                    isSelected ? "text-[#E8181B]" : "text-[var(--muted)]"
                  }`}
                />
              </div>
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
