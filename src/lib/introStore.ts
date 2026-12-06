import { useSyncExternalStore } from "react";

// Coordinates the opening shutter with the rest of the page.
//  - assetsReady: the heavy things (3D portrait, fonts) are loaded, so the shutter can offer "Enter"
//  - opened:      the shutter has started opening; the hero intro may begin
let opened = false;
let assetsReady = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((fn) => fn());

export const introStore = {
  open() {
    if (opened) return;
    opened = true;
    emit();
  },
  setAssetsReady(v: boolean) {
    if (assetsReady === v) return;
    assetsReady = v;
    emit();
  },
  isOpen: () => opened,
  isAssetsReady: () => assetsReady,
  subscribe(fn: () => void) {
    subs.add(fn);
    return () => {
      subs.delete(fn);
    };
  },
};

export const useIntroOpened = () => useSyncExternalStore(introStore.subscribe, introStore.isOpen, () => false);
