"use client";

import { useLayoutEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight, Download, Mail } from "lucide-react";
import { profile } from "@/data/profile";
import { duration, ease, stagger } from "@/lib/motion";
import { introStore } from "@/lib/introStore";
import RoleText from "./RoleText";
import Portrait from "./Portrait";

// Heavy 3D code is split into its own chunk and loaded after the page is interactive.
const HeroScene = dynamic(() => import("./scene/HeroScene"), { ssr: false });

gsap.registerPlugin(ScrollTrigger);

/**
 * GSAP owns the entrance choreography (one timeline). Interactive layers inside
 * (RoleText, Portrait) are driven by Framer Motion on their own elements.
 */
export default function Hero({ resumeHref }: { resumeHref: string | null }) {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    // Reduced motion: leave everything in its final, visible state.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // A single context so React StrictMode's double-invoke reverts cleanly.
    let unsubscribe = () => {};
    const ctx = gsap.context(() => {
      gsap.set("[data-line]", { yPercent: 110, opacity: 1 });

      // Paused until the opening shutter starts to open
      const tl = gsap.timeline({ paused: true, defaults: { ease: ease.gsapOut } });

      tl.to("[data-glow]", { opacity: 1, duration: 2 }, 0)
        .fromTo(
          "[data-portrait]",
          { opacity: 0, scale: 0.94, y: 40 },
          { opacity: 1, scale: 1, y: 0, duration: duration.hero + 0.3 },
          0.25,
        )
        // Heading lines rise out of their clipping masks.
        .to(
          "[data-line]",
          { yPercent: 0, duration: duration.hero, stagger: stagger.base },
          0.2,
        )
        // Supporting content follows with a light stagger.
        .fromTo(
          "[data-reveal]",
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: duration.slow, stagger: stagger.base },
          0.75,
        );

      // Start the entrance as soon as the opening shutter begins to open
      const play = () => {
        if (introStore.isOpen()) tl.play();
      };
      unsubscribe = introStore.subscribe(play);
      play();

      // Exit: as you scroll toward About, the hero text drifts up and softens while
      // the artwork settles back. Wrappers only, so entrance tweens are untouched.
      const exit = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to("[data-hero-text]", { y: -90, opacity: 0.1, ease: "none", scrollTrigger: exit });
      gsap.to("[data-hero-art]", { y: 50, scale: 0.97, ease: "none", scrollTrigger: exit });
    }, root);

    return () => {
      unsubscribe();
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="top"
      ref={root}
      className="relative flex min-h-svh items-center overflow-hidden px-6 pb-16 pt-28 md:px-12"
    >
      <HeroScene />
      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-6">
        {/* Text column */}
        <div data-hero-text className="order-2 lg:order-1">
          <h1 className="font-medium leading-[0.88] tracking-[-0.045em] text-[clamp(3.6rem,12.5vw,10.5rem)]">
            <span className="sr-only">{profile.name}</span>
            <span aria-hidden className="block overflow-hidden pb-[0.08em]">
              <span data-line className="block">{profile.firstName}</span>
            </span>
            <span aria-hidden className="block overflow-hidden pb-[0.08em]">
              <span data-line className="block text-fg/90">
                {profile.lastName}<span className="text-accent">.</span>
              </span>
            </span>
          </h1>

          <div data-reveal data-hero-hidden className="mt-8">
            <RoleText roles={profile.roles} />
          </div>

          <p
            data-reveal
            data-hero-hidden
            className="mt-7 max-w-md text-base leading-relaxed text-muted md:text-lg"
          >
            {profile.intro}
          </p>

          <div data-reveal data-hero-hidden className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
            <a
              href="#projects"
              className="group inline-flex items-center gap-3 rounded-full bg-fg px-7 py-4 text-sm font-medium text-bg transition-colors duration-500 hover:bg-accent"
            >
              Explore projects
              <ArrowDownRight className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>
            {resumeHref && (
              <a
                href={resumeHref}
                download
                className="inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors duration-300 hover:text-fg"
              >
                <Download className="size-4" /> Resume
              </a>
            )}
            <a
              href="#contact"
              className="inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors duration-300 hover:text-fg"
            >
              <Mail className="size-4" /> Contact
            </a>
          </div>
        </div>

        {/* Portrait column. GSAP animates this wrapper; Portrait animates its own children. */}
        <div data-hero-art className="order-1 lg:order-2">
          <div data-portrait data-hero-hidden>
            <Portrait />
          </div>
        </div>
      </div>
    </section>
  );
}
