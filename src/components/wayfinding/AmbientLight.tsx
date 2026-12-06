"use client";

import { profile } from "@/data/profile";
import { useIntroOpened } from "@/lib/introStore";
import { useActiveSection } from "@/lib/useActiveSection";

// Where the two soft lights sit, and how strong they are, for each section. They glide between
// these as you scroll, so one section hands off to the next instead of cutting.
// x/y are percentages of the orb's own size (transform only, so it stays on the compositor).
const MOODS: Record<string, { a: [number, number, number]; b: [number, number, number] }> = {
  "": { a: [-30, 60, 0], b: [130, -40, 0] },            // hero draws its own scene
  about: { a: [-35, 30, 0.1], b: [75, -30, 0.07] },
  skills: { a: [75, 10, 0.08], b: [-25, 70, 0.09] },
  projects: { a: [-30, 15, 0.09], b: [80, 55, 0.09] },
  contact: { a: [20, 70, 0.1], b: [60, 30, 0.07] },
};

/** Two very soft lights fixed behind the page whose position and strength follow the current section. */
export default function AmbientLight() {
  const opened = useIntroOpened();
  const active = useActiveSection(profile.nav.map((n) => n.href.slice(1)));
  const mood = MOODS[active] ?? MOODS[""];

  const orb = (m: [number, number, number], color: string, pos: string) => ({
    className: `absolute size-[70vmax] rounded-full will-change-transform transition-[transform,opacity] duration-[2200ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${pos}`,
    style: {
      transform: `translate(${m[0]}%, ${m[1]}%)`,
      opacity: opened ? m[2] * 10 : 0, // the gradient carries the strength; opacity just fades it in and out
      backgroundImage: `radial-gradient(closest-side, ${color}, transparent)`,
    },
  });

  const a = orb(mood.a, "rgba(212,255,58,0.12)", "left-0 top-0");
  const b = orb(mood.b, "rgba(157,184,154,0.10)", "left-0 top-0");

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className={a.className} style={a.style} />
      <div className={b.className} style={b.style} />
    </div>
  );
}
