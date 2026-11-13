"use client";

import { useState, useEffect, useRef } from "react";
import { animate, utils } from "animejs";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

interface UseCountUpOptions {
  duration?: number;
  delay?: number;
  decimals?: number;
  startWhen?: boolean;
  ease?: string;
}

/**
 * Animated number counter using anime.js v4 proxy object and utils.round
 */
export function useCountUp(
  targetValue: number,
  options: UseCountUpOptions = {}
): number {
  const {
    duration = 1200,
    delay = 0,
    decimals = 0,
    startWhen = true,
    ease = "outExpo",
  } = options;

  const prefersReduced = usePrefersReducedMotion();
  const [currentValue, setCurrentValue] = useState(prefersReduced ? targetValue : 0);
  const proxyRef = useRef({ val: prefersReduced ? targetValue : 0 });

  useEffect(() => {
    if (prefersReduced) {
      setCurrentValue(targetValue);
      return;
    }

    if (!startWhen) return;

    proxyRef.current.val = 0;
    const anim = animate(proxyRef.current, {
      val: targetValue,
      duration,
      delay,
      ease,
      onUpdate: () => {
        const rounded = decimals > 0 
          ? utils.round(proxyRef.current.val, decimals) 
          : Math.round(proxyRef.current.val);
        setCurrentValue(rounded);
      },
    });

    return () => {
      anim.revert();
    };
  }, [targetValue, duration, delay, decimals, startWhen, ease, prefersReduced]);

  return currentValue;
}
