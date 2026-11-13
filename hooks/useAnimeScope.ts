"use client";

import { useEffect, useRef, RefObject } from "react";
import { createScope, Scope } from "animejs";

/**
 * Hook to safely manage an anime.js v4 Scope with automatic revert on unmount
 */
export function useAnimeScope<T extends HTMLElement = HTMLDivElement>(
  initFn: (scope: Scope) => void,
  deps: any[] = []
): RefObject<T | null> {
  const root = useRef<T | null>(null);

  useEffect(() => {
    if (!root.current) return;
    const scope = createScope({ root: root.current });
    scope.add(() => {
      initFn(scope);
    });

    return () => {
      scope.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return root;
}
