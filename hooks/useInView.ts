"use client";

import { useState, useEffect, useRef, RefObject } from "react";

export interface UseInViewOptions {
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
}

/**
 * Flexible hook that supports:
 * 1. const isInView = useInView(existingRef, options);
 * 2. const [ref, isInView] = useInView(options);
 */
export function useInView<T extends HTMLElement = HTMLElement>(
  arg1?: RefObject<T | null> | UseInViewOptions,
  arg2?: UseInViewOptions
): any {
  const isRefPassed = Boolean(arg1 && typeof arg1 === "object" && "current" in arg1);
  const externalRef = isRefPassed ? (arg1 as RefObject<T | null>) : null;
  const options = isRefPassed ? arg2 || {} : (arg1 as UseInViewOptions) || {};
  const { threshold = 0.2, rootMargin = "0px", triggerOnce = true } = options;

  const internalRef = useRef<T | null>(null);
  const targetRef = externalRef || internalRef;
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const element = targetRef.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          if (triggerOnce) {
            observer.unobserve(element);
          }
        } else if (!triggerOnce) {
          setIsInView(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [targetRef, threshold, rootMargin, triggerOnce]);

  if (isRefPassed) {
    return isInView;
  }

  return [internalRef, isInView];
}
