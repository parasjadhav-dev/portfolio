"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects } from "@/data/projects";
import { ease } from "@/lib/motion";
import { HEADING, HEADING_GAP, LABEL_ROW, SECTION } from "@/lib/layout";
import ProjectPreview from "./ProjectPreview";
import ProjectLink from "./ProjectLink";

gsap.registerPlugin(ScrollTrigger);

/**
 * Projects: one editorial block per project, alternating sides. On scroll each block
 * plays a short sequence: preview wipes open (with a slow zoom settling), the title
 * rises out of its mask, the description follows, tags and links stagger in last.
 */
export default function Projects() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const once = (trigger: Element | string, start: string) => ({ trigger, start, once: true });

      gsap.to("[data-pj-head-rule]", { scaleX: 1, duration: 1.6, ease: ease.gsapOut, scrollTrigger: once("[data-pj-label]", "top 90%") });
      gsap.fromTo(
        "[data-pj-label]",
        { opacity: 0, x: -16 },
        { opacity: 1, x: 0, duration: 1, ease: ease.gsapOut, scrollTrigger: once("[data-pj-label]", "top 90%") },
      );
      gsap.set("[data-pj-head-line]", { yPercent: 110, opacity: 1 });
      gsap.to("[data-pj-head-line]", {
        yPercent: 0,
        duration: 1.3,
        ease: ease.gsapOut,
        stagger: 0.14,
        scrollTrigger: once("[data-pj-heading]", "top 82%"),
      });

      gsap.utils.toArray<HTMLElement>("[data-pj]").forEach((el) => {
        const q = (s: string) => el.querySelectorAll(s);
        const title = q("[data-pj-title]");
        gsap.set(title, { yPercent: 110, opacity: 1 });

        const tl = gsap.timeline({ scrollTrigger: once(el, "top 72%") });
        tl.to(q("[data-pj-reveal]"), { clipPath: "inset(-45% -20% -45% -20%)", duration: 1.6, ease: "expo.inOut" }, 0)
          .fromTo(q("[data-pj-zoom]"), { scale: 1.18 }, { scale: 1, duration: 2.2, ease: ease.gsapOut }, 0)
          .to(q("[data-pj-rule]"), { scaleX: 1, duration: 1.4, ease: ease.gsapOut }, 0.1)
          .to(title, { yPercent: 0, duration: 1.2, ease: ease.gsapOut }, 0.45)
          .fromTo(q("[data-pj-fade]"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1, ease: ease.gsapOut, stagger: 0.12 }, 0.75)
          .fromTo(q("[data-pj-tag]"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, ease: ease.gsapOut, stagger: 0.06 }, 1.0)
          .fromTo(q("[data-pj-link]"), { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.8, ease: ease.gsapOut, stagger: 0.1 }, 1.25);

        // Depth: the preview drifts slightly slower than the text beside it.
        gsap.fromTo(
          q("[data-pj-drift]"),
          { y: 40 },
          { y: -40, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="projects" className={SECTION}>
      <div className="mx-auto max-w-7xl">
        <div className={LABEL_ROW}>
          <span data-pj-label data-pj-hidden className="text-xs uppercase tracking-[0.25em] text-muted">
            <span className="text-accent">03</span> &nbsp;Projects
          </span>
          <span data-pj-head-rule className="h-px flex-1 bg-line" />
        </div>

        <h2 data-pj-heading className={`${HEADING} ${HEADING_GAP}`}>
          <span className="block overflow-hidden pb-[0.1em]">
            <span data-pj-head-line className="block">Selected</span>
          </span>
          <span className="block overflow-hidden pb-[0.1em]">
            <span data-pj-head-line className="block font-serif font-normal italic text-accent">projects.</span>
          </span>
        </h2>

        <div className="space-y-24 md:space-y-32">
          {projects.map((p, i) => (
            <article
              key={p.id}
              data-pj
              className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16"
            >
              {/* Preview */}
              <div className={`lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}>
                <div data-pj-drift className="px-0 pb-6">
                  <div data-pj-reveal>
                    <div data-pj-zoom>
                      <ProjectPreview project={p} index={i} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className={`lg:col-span-5 ${i % 2 ? "lg:order-1" : ""}`}>
                <span data-pj-rule className="mb-6 block h-px w-full bg-line" />
                <div data-pj-fade data-pj-hidden className="mb-4 flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-muted">
                  <span className="text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <span>{p.kind}</span>
                </div>
                <h3 className="mb-5 overflow-hidden pb-[0.12em] text-4xl font-medium leading-[1.05] tracking-[-0.03em] md:text-6xl">
                  <span data-pj-title className="block">{p.title}</span>
                </h3>
                <p data-pj-fade data-pj-hidden className="max-w-md text-base leading-relaxed text-muted md:text-lg">
                  {p.description}
                </p>
                <ul className="mt-7 flex flex-wrap gap-2">
                  {p.tech.map((t) => (
                    <li
                      key={t}
                      data-pj-tag
                      data-pj-hidden
                      className="rounded-full border border-line px-3.5 py-1.5 text-xs text-fg/80 transition-colors duration-300 hover:border-accent/50 hover:text-accent"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
                  <span data-pj-link data-pj-hidden><ProjectLink href={p.links.live} label="Live demo" project={p.title} /></span>
                  <span data-pj-link data-pj-hidden><ProjectLink href={p.links.github} label="GitHub" project={p.title} /></span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
