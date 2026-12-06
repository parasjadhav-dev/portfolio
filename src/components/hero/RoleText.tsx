"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { ease } from "@/lib/motion";
import { useIntroOpened } from "@/lib/introStore";

const HOLD_MS = 2800;

/**
 * Masked vertical role swap: the outgoing role slides up out of a clipping window
 * while the next slides up into it. No typewriter, no blinking.
 */
export default function RoleText({ roles }: { roles: readonly string[] }) {
  const reduce = useReducedMotion();
  const opened = useIntroOpened();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduce || !opened) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % roles.length), HOLD_MS);
    return () => clearInterval(id);
  }, [reduce, opened, roles.length]);

  // Longest role reserves the width so the mask window never clips a longer role.
  const longest = roles.reduce((a, b) => (b.length > a.length ? b : a), "");

  if (reduce) {
    return (
      <ul className="font-serif text-3xl italic leading-tight text-accent md:text-4xl">
        {roles.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <span aria-hidden className="h-px w-10 bg-accent/70" />
      {/* Screen readers get the full list once; the animation is decorative. */}
      <span className="sr-only">{roles.join(", ")}</span>
      <div aria-hidden className="relative h-[1.25em] overflow-hidden font-serif text-3xl italic text-accent md:text-5xl">
        <span className="invisible block whitespace-nowrap leading-[1.25]">{longest}</span>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={roles[index]}
            initial={{ y: "105%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-105%" }}
            transition={{ duration: 0.8, ease: ease.out }}
            className="absolute inset-x-0 top-0 block whitespace-nowrap leading-[1.25]"
          >
            {roles[index]}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}
