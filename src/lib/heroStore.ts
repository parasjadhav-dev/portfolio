import { useSyncExternalStore } from "react";

// Tiny shared flag: is the 3D particle portrait live? While it is, the plain HTML photo
// stays in the layout (for sizing) but is not drawn, so only one portrait is ever visible.
let live = false;
const subs = new Set<() => void>();

export const heroStore = {
  set(value: boolean) {
    if (live === value) return;
    live = value;
    subs.forEach((fn) => fn());
  },
  subscribe(fn: () => void) {
    subs.add(fn);
    return () => {
      subs.delete(fn);
    };
  },
  get: () => live,
};

export const useParticlesLive = () => useSyncExternalStore(heroStore.subscribe, heroStore.get, () => false);
