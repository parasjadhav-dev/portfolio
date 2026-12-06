"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import ParticlePortrait from "./ParticlePortrait";
import { heroStore } from "@/lib/heroStore";
import { introStore } from "@/lib/introStore";

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

type Quality = { count: number; dust: number; maxDpr: number };

/** Phones and low-core devices get fewer particles and a lower pixel ratio. */
function pickQuality(): Quality {
  const phone = window.innerWidth < 768;
  const lowEnd = (navigator.hardwareConcurrency ?? 8) <= 4;
  if (phone) return { count: lowEnd ? 14000 : 20000, dust: 1500, maxDpr: 1.5 };
  return { count: lowEnd ? 36000 : 60000, dust: lowEnd ? 2500 : 4500, maxDpr: 1.75 };
}

/**
 * Lazy-loaded 3D layer. Renders nothing (the HTML photo and CSS spotlight stay as the fallback)
 * with reduced motion or without WebGL, and pauses rendering when scrolled away.
 */
export default function HeroScene() {
  const wrap = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [quality, setQuality] = useState<Quality>({ count: 60000, dust: 4500, maxDpr: 1.75 });
  const [inView, setInView] = useState(true);
  const [ready, setReady] = useState(false);
  // Once the particle portrait exists, the HTML photo steps aside (it stays as the fallback).
  const onPortraitReady = useCallback(() => {
    heroStore.set(true);
    introStore.setAssetsReady(true);
    setReady(true);
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const on = !reduce.matches && hasWebGL();
      if (on) setQuality(pickQuality());
      else introStore.setAssetsReady(true); // nothing heavy to wait for
      setEnabled(on);
      if (!on) {
        heroStore.set(false);
        setReady(false);
      }
    };
    update();
    reduce.addEventListener("change", update);
    return () => reduce.removeEventListener("change", update);
  }, []);

  useEffect(() => () => { heroStore.set(false); }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={wrap}
      aria-hidden
      className={`pointer-events-none absolute inset-0 z-0 transition-opacity duration-[1800ms] ease-out ${
        ready ? "opacity-100" : "opacity-0"
      }`}
    >
      {enabled && (
        <Canvas
          dpr={[1, quality.maxDpr]}
          camera={{ position: [0, 0, 10], fov: 35 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          frameloop={inView ? "always" : "demand"}
        >
          <color attach="background" args={["#0f2a1d"]} />
          <ParticlePortrait count={quality.count} dustCount={quality.dust} onReady={onPortraitReady} />
        </Canvas>
      )}
    </div>
  );
}
