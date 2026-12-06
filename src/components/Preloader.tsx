"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ArrowRight } from "lucide-react";
import { introStore } from "@/lib/introStore";
import { lockScroll } from "@/lib/scrollLock";

const TAU = Math.PI * 2;
const RING_R = 88; // progress arc radius inside the lens ring's 200-unit viewBox
const RING_C = TAU * RING_R;

// Lens bezel tick marks, built once: a tick every 5 degrees, longer every 30.
const { minorTicks, majorTicks } = (() => {
  let minor = "";
  let major = "";
  for (let i = 0; i < 72; i++) {
    const a = (i * 5 * Math.PI) / 180;
    const isMajor = i % 6 === 0;
    const r1 = 96;
    const r2 = isMajor ? 90 : 93.4;
    const seg = `M${(Math.cos(a) * r1).toFixed(2)},${(Math.sin(a) * r1).toFixed(2)}L${(Math.cos(a) * r2).toFixed(2)},${(Math.sin(a) * r2).toFixed(2)}`;
    if (isMajor) major += seg;
    else minor += seg;
  }
  return { minorTicks: minor, majorTicks: major };
})();

/**
 * Opening shutter, styled as a camera lens.
 *  - Six aperture blades stay closed over the page while it loads. A lens bezel with tick marks
 *    turns slowly around the PJ mark and a teal arc traces real loading progress.
 *  - A status line reports real stages (fonts, then the 3D portrait).
 *  - When everything is ready an Enter button appears (it leans toward the pointer).
 *  - Clicking is a camera click: a quick snap, a soft flash, then the blades spin open and the
 *    hero's intro starts as the aperture begins to widen.
 */
export default function Preloader() {
  const [visible, setVisible] = useState(true);
  const [canEnter, setCanEnter] = useState(false);

  const root = useRef<HTMLDivElement>(null);
  const blades = useRef<(SVGPolygonElement | null)[]>([]);
  const edge = useRef<SVGPolygonElement>(null);
  const edgeShadow = useRef<SVGPolygonElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const ringGroup = useRef<SVGGElement>(null);
  const arc = useRef<SVGCircleElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const corners = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLParagraphElement>(null);
  const geo = useRef({ w: 0, h: 0, r: 0, rot: 0.2 });
  const opening = useRef(false);
  const spinTween = useRef<gsap.core.Tween | null>(null);
  const release = useRef<() => void>(() => {});

  // Six wedge-shaped blades around a hexagonal aperture. Each blade is a triangle whose apex sits on a
  // hexagon vertex, so together they tile the screen in a pinwheel and part cleanly as the radius grows.
  const draw = useCallback(() => {
    const { w, h, r, rot } = geo.current;
    const cx = w / 2;
    const cy = h / 2;
    const reach = Math.hypot(w, h) * 1.5;
    const verts: [number, number][] = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + (i * TAU) / 6;
      verts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    for (let k = 0; k < 6; k++) {
      const [ax, ay] = verts[(k + 1) % 6]; // apex
      const d0 = rot + (k * TAU) / 6 + TAU / 3; // this blade's leading edge direction
      const d1 = d0 + TAU / 6;
      blades.current[k]?.setAttribute(
        "points",
        `${ax},${ay} ${ax + Math.cos(d0) * reach},${ay + Math.sin(d0) * reach} ${ax + Math.cos(d1) * reach},${ay + Math.sin(d1) * reach}`,
      );
    }
    const p = verts.map((v) => v.join(",")).join(" ");
    edge.current?.setAttribute("points", p);
    edgeShadow.current?.setAttribute("points", p);
  }, []);

  const size = useCallback(() => {
    geo.current.w = window.innerWidth;
    geo.current.h = window.innerHeight;
    root.current?.querySelector("svg")?.setAttribute("viewBox", `0 0 ${geo.current.w} ${geo.current.h}`);
    draw();
  }, [draw]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      introStore.open();
      setVisible(false);
      return;
    }

    // Hold the page still and out of reach until the shutter is open
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const unlock = lockScroll();
    const behind = Array.from(document.querySelectorAll<HTMLElement>("header, main, footer, [data-skip-link]"));
    behind.forEach((el) => el.setAttribute("inert", ""));
    release.current = () => {
      unlock();
      behind.forEach((el) => el.removeAttribute("inert"));
    };

    size();
    window.addEventListener("resize", size);

    const setStatus = (text: string) => {
      const el = status.current;
      if (!el || el.textContent === text) return;
      gsap.to(el, {
        opacity: 0,
        y: -6,
        duration: 0.18,
        onComplete: () => {
          el.textContent = text;
          gsap.fromTo(el, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" });
        },
      });
    };

    // Entrance of the shutter's own furniture
    const intro = gsap.timeline();
    intro
      .fromTo(logo.current, { opacity: 0, y: 14, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: "expo.out" }, 0.1)
      .fromTo(ringGroup.current?.parentElement ?? null, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 1.4, ease: "expo.out" }, 0)
      .fromTo(corners.current, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power2.out" }, 0.5);

    // The lens bezel turns slowly; a light behind the mark breathes
    const spin = gsap.to(ringGroup.current, { rotation: 360, svgOrigin: "0 0", duration: 70, ease: "none", repeat: -1 });
    spinTween.current = spin;
    const breathe = gsap.to(glow.current, { scale: 1.18, opacity: 0.9, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 });

    // Progress: creeps toward 88% on its own, then completes only when the real work is done
    const prog = { v: 0 };
    const render = () => {
      if (counter.current) counter.current.textContent = String(Math.round(prog.v)).padStart(2, "0");
      arc.current?.setAttribute("stroke-dashoffset", String(RING_C * (1 - prog.v / 100)));
    };
    render();
    const creep = gsap.to(prog, { v: 88, duration: 2.8, ease: "power2.out", onUpdate: render, delay: 0.3 });

    let fonts = false;
    let minTime = false;
    let forced = false;
    let finished = false;
    const check = () => {
      if (finished) return;
      if (fonts && !introStore.isAssetsReady()) setStatus("Preparing portrait");
      if (!minTime) return;
      if ((fonts && introStore.isAssetsReady()) || forced) {
        finished = true;
        creep.kill();
        gsap.to(prog, {
          v: 100,
          duration: 0.8,
          ease: "power2.inOut",
          onUpdate: render,
          onComplete: () => {
            setStatus("Ready");
            setCanEnter(true);
          },
        });
      }
    };
    setStatus("Loading fonts");
    document.fonts?.ready.then(() => {
      fonts = true;
      check();
    });
    const unsub = introStore.subscribe(check);
    const t1 = setTimeout(() => {
      minTime = true;
      check();
    }, 2000);
    const t2 = setTimeout(() => {
      forced = true; // never trap a visitor if something is slow or fails
      check();
    }, 9000);

    // The Enter button leans toward the pointer when it is near
    const qx = gsap.quickTo(button.current, "x", { duration: 0.5, ease: "power3.out" });
    const qy = gsap.quickTo(button.current, "y", { duration: 0.5, ease: "power3.out" });
    const onMove = (e: PointerEvent) => {
      const el = button.current;
      if (!el || e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy);
      if (d < 160) {
        qx(dx * 0.28);
        qy(dy * 0.28);
      } else {
        qx(0);
        qy(0);
      }
    };
    window.addEventListener("pointermove", onMove);

    return () => {
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", onMove);
      unsub();
      clearTimeout(t1);
      clearTimeout(t2);
      creep.kill();
      spin.kill();
      breathe.kill();
      intro.kill();
      release.current(); // idempotent: safe if the shutter already finished
    };
  }, [size]);

  // Reveal the Enter button once loading completes
  useEffect(() => {
    if (!canEnter) return;
    gsap.to(status.current, { opacity: 0, y: -6, duration: 0.3, delay: 0.1 });
    gsap.fromTo(
      button.current,
      { opacity: 0, y: 16, scale: 0.94 },
      { opacity: 1, y: 0, scale: 1, duration: 1, ease: "expo.out", delay: 0.15, onComplete: () => button.current?.focus() },
    );
    gsap.to(glow.current, { opacity: 1, duration: 0.8 });
  }, [canEnter]);

  const enter = useCallback(() => {
    if (opening.current) return;
    opening.current = true;
    navigator.vibrate?.(14); // a tiny haptic "click" where supported
    const { w, h } = geo.current;
    const rEnd = Math.hypot(w, h) * 0.72; // the hexagon's inradius then clears every corner

    const tl = gsap.timeline({
      onComplete: () => {
        release.current();
        setVisible(false);
        // The Enter button is gone; park keyboard focus at the start of the content so Tab continues sensibly
        document.getElementById("main")?.focus({ preventScroll: true });
      },
    });
    spinTween.current?.kill();
    tl
      // The click: the lens spins up and the blades snap a hair tighter...
      .to(ringGroup.current, { rotation: "+=140", svgOrigin: "0 0", duration: 1.6, ease: "expo.inOut" }, 0)
      .to(geo.current, { rot: geo.current.rot - 0.1, duration: 0.14, ease: "power2.out", onUpdate: draw }, 0)
      .to(button.current, { opacity: 0, scale: 0.92, duration: 0.3, ease: "power2.in" }, 0)
      .to([logo.current, status.current, counter.current?.parentElement ?? null], { opacity: 0, duration: 0.4, ease: "power2.in" }, 0.05)
      .to([edge.current, edgeShadow.current], { opacity: 1, duration: 0.15 }, 0.14)
      // ...a soft flash fires as the aperture releases...
      .fromTo(flash.current, { opacity: 0 }, { opacity: 0.55, duration: 0.12, ease: "power1.out" }, 0.14)
      .to(flash.current, { opacity: 0, duration: 0.7, ease: "power2.out" }, 0.26)
      // ...the hero starts its own intro as the blades begin to part...
      .call(() => introStore.open(), undefined, 0.5)
      // ...and the blades spin open.
      .to(geo.current, { r: rEnd, rot: geo.current.rot + 1.3, duration: 1.75, ease: "expo.inOut", onUpdate: draw }, 0.2)
      .to([content.current, corners.current], { opacity: 0, duration: 0.5, ease: "power1.out" }, 0.9)
      .to([edge.current, edgeShadow.current], { opacity: 0, duration: 0.7, ease: "power1.out" }, 1.25);
  }, [draw]);

  if (!visible) return null;

  return (
    <div
      ref={root}
      data-preloader
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label="Welcome. Press Enter to open the portfolio."
      className="fixed inset-0 z-[100] flex items-center justify-center"
    >
      {/* Blades */}
      <svg className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="blade" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#143525" />
            <stop offset="1" stopColor="#0a1f14" />
          </linearGradient>
        </defs>
        {Array.from({ length: 6 }).map((_, k) => (
          <polygon
            key={k}
            ref={(el) => {
              blades.current[k] = el;
            }}
            fill={k % 2 ? "#0c2418" : "url(#blade)"}
            stroke="rgba(232,240,216,0.08)"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        ))}
        <polygon ref={edgeShadow} fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth="9" strokeLinejoin="round" style={{ opacity: 0 }} />
        <polygon ref={edge} fill="none" stroke="rgba(212,255,58,0.65)" strokeWidth="1.5" strokeLinejoin="round" style={{ opacity: 0 }} />
      </svg>

      {/* Editorial corners */}
      <div
        ref={corners}
        className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between px-6 pt-6 text-[0.65rem] uppercase tracking-[0.3em] text-muted opacity-0 md:px-12 md:pt-8"
      >
        <span>Paras Jadhav</span>
        <span className="hidden sm:block">Full Stack Developer</span>
      </div>

      <div ref={content} className="relative flex flex-col items-center">
        {/* Lens */}
        <div className="relative grid size-[min(76vw,46vh,420px)] place-items-center">
          <div
            ref={glow}
            aria-hidden
            className="absolute inset-[18%] rounded-full bg-[radial-gradient(closest-side,rgba(212,255,58,0.18),rgba(157,184,154,0.08)_65%,transparent)] opacity-60 blur-xl"
          />
          <svg viewBox="-100 -100 200 200" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            <g ref={ringGroup}>
              <circle r="96" fill="none" stroke="rgba(232,240,216,0.14)" strokeWidth="0.6" />
              <path d={minorTicks} stroke="rgba(232,240,216,0.2)" strokeWidth="0.5" fill="none" />
              <path d={majorTicks} stroke="rgba(232,240,216,0.42)" strokeWidth="0.7" fill="none" />
            </g>
            {/* index mark */}
            <path d="M0,-101 L2.6,-106 L-2.6,-106 Z" fill="#d4ff3a" />
            {/* progress */}
            <g transform="rotate(-90)">
              <circle r={RING_R} fill="none" stroke="rgba(232,240,216,0.08)" strokeWidth="1" />
              <circle
                ref={arc}
                r={RING_R}
                fill="none"
                stroke="#d4ff3a"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeDasharray={RING_C}
                strokeDashoffset={RING_C}
              />
            </g>
          </svg>

          <div className="relative flex flex-col items-center">
            <p ref={logo} className="text-[clamp(3rem,10vw,4.5rem)] font-medium leading-none tracking-tight text-fg opacity-0">
              PJ<span className="text-accent">.</span>
            </p>
            <p className="mt-3 text-xs uppercase tracking-[0.3em] text-muted">
              <span ref={counter} className="tabular-nums text-fg">00</span>
              <span className="ml-1">%</span>
            </p>
          </div>
        </div>

        {/* Status line / Enter */}
        <div className="relative mt-8 flex h-16 w-full items-center justify-center">
          <p
            ref={status}
            aria-live="polite"
            className="absolute text-xs uppercase tracking-[0.3em] text-muted"
          />
          <button
            ref={button}
            type="button"
            onClick={enter}
            disabled={!canEnter}
            tabIndex={canEnter ? 0 : -1}
            className="enter-pulse group relative inline-flex items-center gap-3 whitespace-nowrap rounded-full border border-accent/50 bg-bg/40 px-9 py-4 text-xs uppercase tracking-[0.3em] text-fg opacity-0 backdrop-blur-sm transition-colors duration-500 hover:bg-accent hover:text-bg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            Enter
            <ArrowRight className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
          </button>
        </div>
      </div>

      {/* Camera flash */}
      <div
        ref={flash}
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(232,240,216,0.9),rgba(212,255,58,0.25)_40%,transparent_70%)] opacity-0"
      />
    </div>
  );
}
