"use client";

import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useReducedMotion } from "@/lib/useReducedMotion";
import type { Skill } from "@/data/skills";

/**
 * One technology tile. Framer Motion owns the hover behaviour: a gentle 3D tilt,
 * a spotlight that follows the pointer, and an icon that leans toward the cursor.
 * (The entrance is GSAP on the parent <li>, so no element has two owners.)
 */
export default function SkillTile({ skill }: { skill: Skill }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(0.5); // pointer position inside the tile, 0..1
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 220, damping: 22, mass: 0.5 });
  const sy = useSpring(my, { stiffness: 220, damping: 22, mass: 0.5 });

  const rotateY = useTransform(sx, [0, 1], [-9, 9]);
  const rotateX = useTransform(sy, [0, 1], [7, -7]);
  const iconX = useTransform(sx, [0, 1], [-5, 5]);
  const iconY = useTransform(sy, [0, 1], [-4, 4]);
  const spotX = useTransform(mx, (v) => v * 100);
  const spotY = useTransform(my, (v) => v * 100);
  const spotlight = useMotionTemplate`radial-gradient(160px circle at ${spotX}% ${spotY}%, rgb(var(--accent-rgb) / 0.14), transparent 70%)`;

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType === "touch" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 700, transformStyle: "preserve-3d" }}
      className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-line bg-surface/85 px-3.5 py-3 sm:gap-4 sm:px-5 sm:py-4 shadow-[0_10px_30px_-18px_var(--shadow)] transition-[border-color,box-shadow] duration-500 hover:border-accent/45 hover:shadow-[0_18px_40px_-18px_rgb(var(--accent-rgb)/0.35)]"
    >
      {/* Hover lighting */}
      <motion.span
        aria-hidden
        style={{ backgroundImage: spotlight }}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      <motion.span
        style={reduce ? undefined : { x: iconX, y: iconY, translateZ: 24 }}
        className="relative grid size-9 shrink-0 place-items-center rounded-xl sm:size-10 bg-fg/[0.05] text-muted transition-colors duration-500 group-hover:text-accent"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden>
          <path d={skill.icon} />
        </svg>
      </motion.span>
      <span className="relative text-sm leading-tight text-fg sm:text-[0.95rem]">{skill.name}</span>
    </motion.div>
  );
}
