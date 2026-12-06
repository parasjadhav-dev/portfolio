import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Hydration-safe "prefers reduced motion". The server snapshot is always `false`, so the first client
 * render matches the server HTML; React then re-renders with the real value. (Framer's own hook reports the
 * real value immediately, which causes a hydration mismatch for visitors who have reduced motion on.)
 */
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
