"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile } from "@/data/profile";
import { ease } from "@/lib/motion";
import { HEADING, LABEL_ROW, SECTION } from "@/lib/layout";

gsap.registerPlugin(ScrollTrigger);

/**
 * About: every piece enters differently on purpose.
 *  - heading lines rise out of masks (once)
 *  - the statement lights up word by word, scrubbed to scroll
 *  - the portrait frame is revealed by a clip-path wipe, with inner parallax
 *  - facts slide in diagonally with drawn rules
 * GSAP owns all of it; nothing here is touched by another animation library.
 */
export default function About() {
  const root = useRef<HTMLElement>(null);
  const words = profile.about.statement.split(" ");

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const once = (trigger: string, start = "top 82%") => ({ trigger, start, once: true });

      // Section label + rule draw
      gsap.to("[data-a-rule]", { scaleX: 1, duration: 1.6, ease: ease.gsapOut, scrollTrigger: once("[data-a-label]", "top 90%") });
      gsap.fromTo(
        "[data-a-label]",
        { opacity: 0, x: -16 },
        { opacity: 1, x: 0, duration: 1, ease: ease.gsapOut, scrollTrigger: once("[data-a-label]", "top 90%") },
      );

      // Heading lines out of their masks
      gsap.set("[data-a-line]", { yPercent: 110, opacity: 1 });
      gsap.to("[data-a-line]", {
        yPercent: 0,
        duration: 1.3,
        ease: ease.gsapOut,
        stagger: 0.14,
        scrollTrigger: once("[data-a-heading]"),
      });

      // Statement: words light up as you read down the page
      gsap.to("[data-a-word]", {
        opacity: 1,
        ease: "none",
        stagger: 0.12,
        scrollTrigger: { trigger: "[data-a-statement]", start: "top 80%", end: "bottom 50%", scrub: true },
      });

      // Portrait: slide in from the left, wipe open, then parallax inside the frame
      gsap.fromTo(
        "[data-a-slide]",
        { x: -56, opacity: 0 },
        { x: 0, opacity: 1, duration: 1.4, ease: ease.gsapOut, scrollTrigger: once("[data-a-slide]", "top 85%") },
      );
      gsap.to("[data-a-frame]", {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.7,
        ease: "expo.inOut",
        scrollTrigger: once("[data-a-slide]", "top 85%"),
      });
      gsap.fromTo(
        "[data-a-img]",
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: "none",
          scrollTrigger: { trigger: "[data-a-frame]", start: "top bottom", end: "bottom top", scrub: true },
        },
      );

      // Facts: diagonal staggered entrance with drawn rules
      gsap.to("[data-a-fact-rule]", {
        scaleX: 1,
        duration: 1.4,
        ease: ease.gsapOut,
        stagger: 0.12,
        scrollTrigger: once("[data-a-facts]", "top 88%"),
      });
      gsap.fromTo(
        "[data-a-fact]",
        { opacity: 0, x: 28, y: 20 },
        {
          opacity: 1,
          x: 0,
          y: 0,
          duration: 1.1,
          ease: ease.gsapOut,
          stagger: 0.12,
          scrollTrigger: once("[data-a-facts]", "top 88%"),
        },
      );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="about" className={SECTION}>
      <div className="mx-auto max-w-7xl">
        {/* Label + drawn rule */}
        <div className={LABEL_ROW}>
          <span data-a-label data-a-hidden className="text-xs uppercase tracking-[0.25em] text-muted">
            <span className="text-accent">01</span> &nbsp;About
          </span>
          <span data-a-rule className="h-px flex-1 bg-line" />
        </div>

        <div className="grid items-start gap-16 lg:grid-cols-[0.75fr_1.25fr] lg:gap-24">
          {/* Portrait frame */}
          <div data-a-slide data-a-hidden className="mx-auto w-full max-w-sm lg:mx-0 lg:sticky lg:top-28">
            <div
              data-a-frame
              className="relative aspect-[4/5] overflow-hidden rounded-t-full border border-fg/15 bg-[radial-gradient(120%_80%_at_50%_100%,rgb(var(--accent-rgb)/0.14),rgb(var(--accent2-rgb)/0.05)_55%,transparent_80%),linear-gradient(to_bottom,var(--surface),var(--bg))]"
            >
              <div data-a-img className="absolute inset-x-0 -bottom-[6%] -top-[6%]">
                <Image
                  src="/portrait.webp"
                  alt="Paras Jadhav"
                  fill
                  sizes="(min-width: 1024px) 24rem, 80vw"
                  className="select-none object-cover object-[50%_18%] scale-[1.35] origin-top"
                  draggable={false}
                />
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-bg/80 to-transparent" />
            </div>
            <p className="mt-5 text-xs uppercase tracking-[0.25em] text-muted">
              {profile.name} · {profile.location}
            </p>
          </div>

          {/* Text */}
          <div>
            <h2 data-a-heading className={HEADING}>
              {profile.about.heading.map((line, i) => (
                <span key={line} className="block overflow-hidden pb-[0.1em]">
                  <span data-a-line className={`block ${i === 1 ? "font-serif font-normal italic text-accent" : ""}`}>
                    {line}
                  </span>
                </span>
              ))}
            </h2>

            <p
              data-a-statement
              className="mt-10 max-w-2xl text-xl leading-[1.55] text-fg md:mt-14 md:text-3xl md:leading-[1.4]"
            >
              {words.map((w, i) => (
                <span key={i} data-a-word className="inline-block whitespace-pre">
                  {w + (i < words.length - 1 ? " " : "")}
                </span>
              ))}
            </p>

            <dl data-a-facts className="mt-14 grid gap-x-12 gap-y-10 sm:grid-cols-2 md:mt-20">
              {profile.about.facts.map((f) => (
                <div key={f.label} data-a-fact data-a-hidden>
                  <dt className="text-xs uppercase tracking-[0.2em] text-muted">
                    <span aria-hidden data-a-fact-rule className="mb-5 block h-px w-full bg-line" />
                    {f.label}
                  </dt>
                  <dd className="mt-2 text-lg leading-snug text-fg">
                    {f.value}
                    {"note" in f && f.note ? <span className="mt-1 block text-sm text-muted">{f.note}</span> : null}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
