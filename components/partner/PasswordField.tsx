"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { usePasswordStrength } from "@/hooks/usePasswordStrength";

export interface PasswordFieldProps {
  id?: string;
  name?: string;
  label?: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  required?: boolean;
  showGauge?: boolean;
  autoComplete?: string;
}

export default function PasswordField({
  id = "password",
  name = "password",
  label = "Mot de passe",
  value,
  onChange,
  placeholder = "••••••••••••",
  required = true,
  showGauge = true,
  autoComplete = "new-password",
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const strength = usePasswordStrength(value);

  const getSegmentColor = (index: number) => {
    if (index >= strength.score) {
      return "bg-[var(--line)] opacity-40";
    }
    if (strength.score <= 1) return "bg-red-500";
    if (strength.score === 2) return "bg-amber-500";
    if (strength.score === 3) return "bg-[#FF5A2B]";
    return "bg-[#22C55E]";
  };

  const getStrengthText = () => {
    if (!value) return "";
    if (strength.score <= 1) return "FAIBLE";
    if (strength.score === 2) return "MOYEN";
    if (strength.score === 3) return "BON";
    return "FORT";
  };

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

      <div className="relative">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          className="w-full pl-4 pr-12 py-3 sm:py-3.5 rounded-xl border text-sm font-medium transition-all duration-200 outline-none focus:border-[#E8181B] focus:ring-1 focus:ring-[#E8181B]"
          style={{
            backgroundColor: "var(--card-2)",
            borderColor: "var(--line)",
            color: "var(--text)",
          }}
        />

        <button
          type="button"
          onClick={() => setVisible(!visible)}
          tabIndex={-1}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--text)] transition-transform duration-200 p-1 cursor-pointer"
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      {showGauge && value.length > 0 && (
        <div className="mt-2.5 flex items-center justify-between gap-3">
          <div className="flex-1 grid grid-cols-4 gap-1.5 h-1.5">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`h-full rounded-full transition-all duration-300 ${getSegmentColor(idx)}`}
              />
            ))}
          </div>
          <span className="text-[10px] font-mono-receipt font-bold tracking-wider text-[var(--muted)] uppercase">
            {getStrengthText()}
          </span>
        </div>
      )}
    </div>
  );
}
