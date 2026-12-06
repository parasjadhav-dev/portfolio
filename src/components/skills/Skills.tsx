"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { skillGroups } from "@/data/skills";
import { ease } from "@/lib/motion";
import { HEADING, HEADING_GAP, LABEL_ROW, SECTION } from "@/lib/layout";
import SkillTile from "./SkillTile";

gsap.registerPlugin(ScrollTrigger);

/**
 * Skills: a different rhythm from About. Headings WIPE open horizontally, rules draw,
 * and each group's tiles rise in a quick stagger when that group is reached.
 * A faint background glow drifts with scroll for depth.
 */
export default function Skills() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const once = (trigger: Element | string, start: string) => ({ trigger, start, once: true });

      gsap.to("[data-s-head-rule]", { scaleX: 1, duration: 1.6, ease: ease.gsapOut, scrollTrigger: once("[data-s-label]", "top 90%") });
      gsap.fromTo(
        "[data-s-label]",
        { opacity: 0, x: -16 },
        { opacity: 1, x: 0, duration: 1, ease: ease.gsapOut, scrollTrigger: once("[data-s-label]", "top 90%") },
      );

      // Heading wipes open left to right, one line after the other
      gsap.to("[data-s-heading] [data-s-wipe]", {
        clipPath: "inset(0 0% 0 0)",
        duration: 1.5,
        ease: "expo.inOut",
        stagger: 0.18,
        scrollTrigger: once("[data-s-heading]", "top 82%"),
      });

      // Each group reveals when it is reached
      gsap.utils.toArray<HTMLElement>("[data-s-group]").forEach((group) => {
        const tl = gsap.timeline({ scrollTrigger: once(group, "top 80%") });
        tl.to(group.querySelector("[data-s-rule]"), { scaleX: 1, duration: 1.4, ease: ease.gsapOut }, 0)
          .to(group.querySelector("[data-s-title]"), { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "expo.inOut" }, 0.1)
          .fromTo(
            group.querySelectorAll("[data-s-tile]"),
            { opacity: 0, y: 32, scale: 0.94 },
            { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: ease.gsapOut, stagger: 0.07 },
            0.25,
          );
      });

      // Ambient light drifts slower than the page
      gsap.fromTo(
        "[data-s-glow]",
        { yPercent: -25 },
        { yPercent: 25, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
      );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="skills" className={`${SECTION} overflow-hidden`}>
      <div
        data-s-glow
        aria-hidden
        className="pointer-events-none absolute right-[-10%] top-1/4 h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(closest-side,rgb(var(--accent2-rgb)/0.07),transparent_70%)] blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl">
        <div className={LABEL_ROW}>
          <span data-s-label data-s-hidden className="text-xs uppercase tracking-[0.25em] text-muted">
            <span className="text-accent">02</span> &nbsp;Skills
          </span>
          <span data-s-head-rule className="h-px flex-1 bg-line" />
        </div>

        <h2 data-s-heading className={`${HEADING} ${HEADING_GAP}`}>
          <span data-s-wipe className="block">The stack</span>
          <span data-s-wipe className="block font-serif font-normal italic text-accent">behind the work.</span>
        </h2>

        <div className="space-y-14 md:space-y-16">
          {skillGroups.map((group, i) => (
            <div key={group.title} data-s-group className="grid gap-8 md:grid-cols-[0.55fr_1.45fr] md:gap-12">
              <div>
                <span data-s-rule className="mb-6 block h-px w-full bg-line" />
                <div data-s-title className="flex items-baseline gap-4">
                  <h3 className="font-serif text-4xl italic md:text-5xl">{group.title}</h3>
                  <span className="text-xs tabular-nums text-muted">
                    {String(i + 1).padStart(2, "0")} / {String(skillGroups.length).padStart(2, "0")}
                  </span>
                </div>
              </div>
              <ul className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-3">
                {group.skills.map((skill) => (
                  <li key={skill.name} data-s-tile>
                    <SkillTile skill={skill} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
