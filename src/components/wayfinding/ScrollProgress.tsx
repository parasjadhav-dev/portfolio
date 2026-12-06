"use client";

import { useEffect, useRef } from "react";
import { useIntroOpened } from "@/lib/introStore";

/** A hairline at the very top of the screen that fills as you read down the page. */
export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const opened = useIntroOpened();

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const ro = new ResizeObserver(schedule); // page height changes as content settles
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] transition-opacity duration-700 ${opened ? "opacity-100" : "opacity-0"}`}
    >
      <div
        ref={bar}
        className="h-full origin-left scale-x-0 bg-gradient-to-r from-accent to-[var(--accent2)]"
      />
    </div>
  );
}
