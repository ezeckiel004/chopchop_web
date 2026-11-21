"use client";

import { useMemo } from "react";

export type PasswordStrengthLevel = "none" | "weak" | "fair" | "good" | "strong";

export interface PasswordStrengthResult {
  score: number; // 0 to 4
  level: PasswordStrengthLevel;
  labelKey: string;
  hasLength: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
  hasUpper: boolean;
}

export function usePasswordStrength(password: string): PasswordStrengthResult {
  return useMemo(() => {
    if (!password) {
      return {
        score: 0,
        level: "none",
        labelKey: "strength_none",
        hasLength: false,
        hasNumber: false,
        hasSpecial: false,
        hasUpper: false,
      };
    }

    const hasLength = password.length >= 8;
    const hasUpper = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    let score = 0;
    if (password.length >= 6) score += 1;
    if (hasLength) score += 1;
    if (hasNumber || hasUpper) score += 1;
    if (hasSpecial && password.length >= 8) score += 1;

    let level: PasswordStrengthLevel = "weak";
    let labelKey = "strength_weak";

    if (score <= 1) {
      level = "weak";
      labelKey = "strength_weak";
    } else if (score === 2) {
      level = "fair";
      labelKey = "strength_fair";
    } else if (score === 3) {
      level = "good";
      labelKey = "strength_good";
    } else {
      level = "strong";
      labelKey = "strength_strong";
    }

    return {
      score,
      level,
      labelKey,
      hasLength,
      hasNumber,
      hasSpecial,
      hasUpper,
    };
  }, [password]);
}
