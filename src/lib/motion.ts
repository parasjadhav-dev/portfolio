// Shared motion tokens so every animation uses the same timing language.
export const ease = {
  // Framer Motion cubic-bezier (expo-like out)
  out: [0.22, 1, 0.36, 1] as [number, number, number, number],
  inOut: [0.65, 0, 0.35, 1] as [number, number, number, number],
  // GSAP named eases
  gsapOut: "expo.out",
  gsapInOut: "power3.inOut",
};

export const duration = {
  fast: 0.35,
  base: 0.7,
  slow: 1.2,
  hero: 1.4,
};

export const stagger = {
  tight: 0.06,
  base: 0.1,
  loose: 0.14,
};
