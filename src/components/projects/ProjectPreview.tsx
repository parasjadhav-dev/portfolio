"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useReducedMotion } from "@/lib/useReducedMotion";
import type { Project } from "@/data/projects";

/**
 * Interactive preview. Framer Motion owns the hover: pointer-driven 3D tilt, a gentle
 * scale, image parallax (main and secondary shift at different speeds) and a light sheen.
 * The scroll reveal (GSAP) lives on wrapper elements outside this component.
 */
export default function ProjectPreview({ project, index }: { project: Project; index: number }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 140, damping: 20, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 140, damping: 20, mass: 0.6 });

  const rotateY = useTransform(sx, [0, 1], [-5, 5]);
  const rotateX = useTransform(sy, [0, 1], [4, -4]);
  const mainX = useTransform(sx, [0, 1], [10, -10]);
  const mainY = useTransform(sy, [0, 1], [6, -6]);
  const secX = useTransform(sx, [0, 1], [-22, 22]);
  const secY = useTransform(sy, [0, 1], [-14, 14]);
  const sheenX = useTransform(sx, (v) => v * 100);
  const sheenY = useTransform(sy, (v) => v * 100);
  const sheen = useMotionTemplate`radial-gradient(420px circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.10), transparent 60%)`;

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

  const [main, secondary] = project.images ?? [];

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      whileHover={reduce ? undefined : { scale: 1.02 }}
      transition={{ type: "spring", stiffness: 160, damping: 22 }}
      style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 1200 }}
      className="group relative"
    >
      {main ? (
        <>
          <motion.div
            style={reduce ? undefined : { x: mainX, y: mainY }}
            className="relative overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_40px_80px_-30px_var(--shadow)]"
          >
            <Image
              src={main.src}
              alt={main.alt}
              width={main.width}
              height={main.height}
              sizes="(min-width: 1024px) 58vw, 92vw"
              className="h-auto w-full select-none"
              draggable={false}
            />
          </motion.div>
          {secondary && (
            <motion.div
              style={reduce ? undefined : { x: secX, y: secY }}
              className="absolute -bottom-5 -right-1 w-[46%] sm:-bottom-6 sm:-right-3 overflow-hidden rounded-xl border border-line bg-surface shadow-[0_30px_60px_-20px_var(--shadow)] md:-right-6"
            >
              <Image
                src={secondary.src}
                alt={secondary.alt}
                width={secondary.width}
                height={secondary.height}
                sizes="(min-width: 1024px) 27vw, 44vw"
                className="h-auto w-full select-none"
                draggable={false}
              />
            </motion.div>
          )}
        </>
      ) : (
        // Honest placeholder: no fabricated screenshot.
        <motion.div
          style={reduce ? undefined : { x: mainX, y: mainY }}
          className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-[radial-gradient(90%_70%_at_30%_20%,rgb(var(--accent-rgb)/0.10),transparent_60%),radial-gradient(70%_60%_at_90%_100%,rgb(var(--accent2-rgb)/0.09),transparent_60%),var(--surface)]"
        >
          <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--line)_1px,transparent_1px),linear-gradient(to_bottom,var(--line)_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:radial-gradient(70%_70%_at_50%_50%,black,transparent)]" />
          <span className="absolute left-6 top-5 font-serif text-7xl italic leading-none text-fg/10 md:text-8xl">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="absolute inset-x-6 bottom-6">
            <p className="text-2xl font-medium tracking-tight md:text-3xl">{project.title}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted">Preview coming soon</p>
          </div>
        </motion.div>
      )}

      {/* Moving sheen */}
      <motion.span
        aria-hidden
        style={{ backgroundImage: sheen }}
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
    </motion.div>
  );
}
