"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { ArrowUpRight, Check, Copy, Download, Mail } from "lucide-react";
import { siGithub } from "simple-icons";
import { profile } from "@/data/profile";
import { ease } from "@/lib/motion";
import { LABEL_ROW } from "@/lib/layout";

gsap.registerPlugin(ScrollTrigger);

// Lucide and simple-icons no longer ship a LinkedIn mark, so it is drawn inline.
const LINKEDIN_PATH =
  "M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.12 20.45H3.56V9h3.56v11.45z";

function Glyph({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden>
      <path d={path} />
    </svg>
  );
}

/** Copies the address with feedback; falls back for browsers without the async clipboard API. */
function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = email;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy email address ${email}`}
      className="group inline-flex min-h-11 items-center gap-3 rounded-full border border-fg/15 bg-surface/90 px-5 text-sm text-muted transition-[color,border-color] duration-300 hover:border-accent/50 hover:text-fg"
    >
      <span>{email}</span>
      <span className="relative grid size-4 place-items-center">
        <Copy className={`absolute size-4 transition-all duration-300 ${copied ? "scale-50 opacity-0" : "scale-100 opacity-100"}`} />
        <Check className={`absolute size-4 text-accent transition-all duration-300 ${copied ? "scale-100 opacity-100" : "scale-50 opacity-0"}`} />
      </span>
      <span className={`text-xs text-accent transition-opacity duration-300 ${copied ? "opacity-100" : "w-0 overflow-hidden opacity-0"}`}>
        Copied
      </span>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Email address copied to clipboard" : ""}
      </span>
    </button>
  );
}

/**
 * Contact: the closing scene. Heading rises from masks, the ambient light swells
 * as the section arrives (scrubbed), two soft orbs drift forever in the background,
 * and the social icons pop in with a stagger. Framer owns the icon hover, GSAP owns
 * everything else.
 */
export default function Contact({ resumeHref }: { resumeHref: string | null }) {
  const root = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const once = (trigger: Element | string, start: string) => ({ trigger, start, once: true });

      gsap.to("[data-c-head-rule]", { scaleX: 1, duration: 1.6, ease: ease.gsapOut, scrollTrigger: once("[data-c-label]", "top 92%") });
      gsap.fromTo(
        "[data-c-label]",
        { opacity: 0, x: -16 },
        { opacity: 1, x: 0, duration: 1, ease: ease.gsapOut, scrollTrigger: once("[data-c-label]", "top 92%") },
      );

      gsap.set("[data-c-line]", { yPercent: 110, opacity: 1 });
      const tl = gsap.timeline({ scrollTrigger: once("[data-c-heading]", "top 80%") });
      tl.to("[data-c-line]", { yPercent: 0, duration: 1.5, ease: ease.gsapOut, stagger: 0.16 }, 0)
        .fromTo("[data-c-fade]", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1.1, ease: ease.gsapOut, stagger: 0.12 }, 0.6)
        .fromTo(
          "[data-c-social]",
          { opacity: 0, y: 24, scale: 0.7 },
          { opacity: 1, y: 0, scale: 1, duration: 1, ease: ease.gsapOut, stagger: 0.1 },
          0.95,
        );

      // Final transition: the glow at the bottom swells as you arrive, scrubbed to scroll.
      gsap.fromTo(
        "[data-c-glow]",
        { opacity: 0, yPercent: 35, scale: 0.85 },
        {
          opacity: 1,
          yPercent: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top 85%", end: "center 55%", scrub: true },
        },
      );

      // Ambient drift: slow, endless, transform-only.
      gsap.to("[data-c-orb='a']", { x: 60, y: -40, duration: 11, ease: "sine.inOut", repeat: -1, yoyo: true });
      gsap.to("[data-c-orb='b']", { x: -70, y: 50, duration: 14, ease: "sine.inOut", repeat: -1, yoyo: true });
    }, root);

    return () => ctx.revert();
  }, []);

  const socials = [
    { label: "GitHub", href: profile.links.github, path: siGithub.path },
    { label: "LinkedIn", href: profile.links.linkedin, path: LINKEDIN_PATH },
  ];

  return (
    <section ref={root} id="contact" className="relative overflow-hidden px-6 py-24 md:px-12 md:py-32">
      {/* Animated background */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          data-c-glow
          data-c-hidden
          className="absolute inset-x-0 bottom-[-25%] mx-auto h-[70%] w-[90%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(212,255,58,0.12),rgba(157,184,154,0.05)_60%,transparent_80%)] blur-3xl"
        />
        <div data-c-orb="a" className="absolute left-[8%] top-[12%] size-72 rounded-full bg-[radial-gradient(closest-side,rgba(157,184,154,0.09),transparent)] blur-2xl" />
        <div data-c-orb="b" className="absolute bottom-[10%] right-[6%] size-80 rounded-full bg-[radial-gradient(closest-side,rgba(212,255,58,0.08),transparent)] blur-2xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--line)_1px,transparent_1px),linear-gradient(to_bottom,var(--line)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(60%_60%_at_50%_70%,black,transparent)]" />
      </div>

      <div className="relative mx-auto max-w-7xl">
        <div className={LABEL_ROW}>
          <span data-c-label data-c-hidden className="text-xs uppercase tracking-[0.25em] text-muted">
            <span className="text-accent">04</span> &nbsp;Contact
          </span>
          <span data-c-head-rule className="h-px flex-1 bg-line" />
        </div>

        <h2
          data-c-heading
          className="font-medium leading-[0.92] tracking-[-0.045em] text-[clamp(3rem,10vw,9rem)]"
        >
          <span className="block overflow-hidden pb-[0.1em]">
            <span data-c-line className="block">Let&apos;s build</span>
          </span>
          <span className="block overflow-hidden pb-[0.12em]">
            <span data-c-line className="block font-serif font-normal italic text-accent">something good.</span>
          </span>
        </h2>

        <p data-c-fade data-c-hidden className="mt-10 text-xs uppercase tracking-[0.18em] text-muted">
          {profile.location} &middot; {profile.timezone}
        </p>

        <p data-c-fade data-c-hidden className="mt-6 max-w-lg text-lg leading-relaxed text-muted md:text-xl">
          If you have a role, a project, or just want to say hello, my inbox is open.
        </p>

        <div data-c-fade data-c-hidden className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-4">
          <a
            href={`mailto:${profile.links.email}?subject=${encodeURIComponent("Hello from your portfolio")}`}
            className="group inline-flex min-h-14 items-center gap-3 rounded-full bg-fg px-8 text-base font-medium text-bg transition-colors duration-500 hover:bg-accent"
          >
            <Mail className="size-5" />
            Say hello
            <ArrowUpRight className="size-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
          <CopyEmail email={profile.links.email} />
          {resumeHref && (
            <a
              href={resumeHref}
              download
              className="group inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors duration-300 hover:text-fg"
            >
              <Download className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0.5" />
              Download resume
            </a>
          )}
        </div>

        <ul className="mt-12 flex flex-wrap items-center gap-3">
          {socials.map((s) => (
            <li key={s.label} data-c-social data-c-hidden>
              <motion.a
                href={s.href}
                target="_blank"
                rel="noreferrer noopener"
                whileHover={reduce ? undefined : { scale: 1.12, y: -3 }}
                whileTap={reduce ? undefined : { scale: 0.96 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className="inline-flex min-h-14 items-center gap-3 rounded-full border border-fg/15 bg-surface/90 px-6 text-sm text-muted transition-[color,border-color,box-shadow] duration-500 hover:border-accent/60 hover:text-accent hover:shadow-[0_10px_32px_-8px_rgb(var(--accent-rgb)/0.4)]"
              >
                <Glyph path={s.path} />
                {s.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </motion.a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
