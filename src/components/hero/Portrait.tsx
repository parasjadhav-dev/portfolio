"use client";

import { useEffect } from "react";
import Image from "next/image";
import { useParticlesLive } from "@/lib/heroStore";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useReducedMotion } from "@/lib/useReducedMotion";

/**
 * Pointer-reactive portrait. Framer Motion owns the tilt, parallax and float here;
 * the parent wrapper (GSAP) owns only the entrance, so no element has two owners.
 */
export default function Portrait() {
  const reduce = useReducedMotion();
  const particlesLive = useParticlesLive();
  const px = useMotionValue(0); // -0.5 .. 0.5 across the viewport
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 70, damping: 18, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 70, damping: 18, mass: 0.6 });

  const rotateY = useTransform(sx, [-0.5, 0.5], [-7, 7]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [5, -5]);
  const shiftX = useTransform(sx, [-0.5, 0.5], [-16, 16]);
  const shiftY = useTransform(sy, [-0.5, 0.5], [-10, 10]);
  const glowX = useTransform(sx, [-0.5, 0.5], [30, -30]);
  const glowY = useTransform(sy, [-0.5, 0.5], [20, -20]);

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      px.set(e.clientX / window.innerWidth - 0.5);
      py.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, px, py]);

  return (
    <div data-portrait-box className="relative mx-auto w-full max-w-[min(78vw,26rem)] lg:max-w-[30rem]">
      {/* Spotlight behind the portrait: GSAP fades the wrapper in, Framer moves the child. */}
      <div data-glow data-hero-hidden className="pointer-events-none absolute inset-0 -z-10">
        <motion.div
          style={reduce ? undefined : { x: glowX, y: glowY }}
          className="absolute left-1/2 top-[38%] h-[120%] w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(var(--accent-rgb)/0.26),rgb(var(--accent2-rgb)/0.10)_55%,transparent_75%)] blur-2xl"
        />
      </div>

      <motion.div
        data-portrait-img
        style={{
          // Keeps its space in the layout but is never drawn while the 3D portrait is live
          visibility: particlesLive ? "hidden" : "visible",
          ...(reduce ? {} : { rotateX, rotateY, x: shiftX, y: shiftY, transformPerspective: 1100 }),
        }}
      >
        <motion.div
          animate={reduce ? undefined : { y: [0, -10, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        >
          <Image
            src="/portrait.webp"
            alt="Portrait of Paras Jadhav"
            width={900}
            height={1200}
            priority
            sizes="(min-width: 1024px) 30rem, 78vw"
            className="h-auto w-full select-none drop-shadow-[0_0_28px_rgb(var(--accent-rgb)/0.22)]"
            style={{
              // Fade the cropped bottom and side edges so the portrait dissolves into the page.
              WebkitMaskImage:
                "linear-gradient(to bottom, black 66%, transparent 100%), linear-gradient(to right, transparent 0%, black 9%, black 91%, transparent 100%)",
              WebkitMaskComposite: "source-in",
              maskImage:
                "linear-gradient(to bottom, black 66%, transparent 100%), linear-gradient(to right, transparent 0%, black 9%, black 91%, transparent 100%)",
              maskComposite: "intersect",
            }}
            draggable={false}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
