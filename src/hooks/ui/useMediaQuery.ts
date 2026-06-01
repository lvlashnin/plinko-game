"use client";

import { useCallback, useSyncExternalStore } from "react";

// Returns whether `query` currently matches. Server snapshot is `false` so the
// mobile branch renders first and corrects on hydration without a layout flash.
export const useMediaQuery = (query: string): boolean => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query]
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
};
