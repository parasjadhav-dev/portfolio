"use client";

import { profile } from "@/data/profile";
import { useIntroOpened } from "@/lib/introStore";
import { useActiveSection } from "@/lib/useActiveSection";

const items = [{ label: "Intro", href: "#top" }, ...profile.nav];

/**
 * Desktop-only section map on the right edge: where you are, and a quick jump.
 * Purely a redundant visual aid, so it is hidden from assistive tech and out of the tab order;
 * the main navigation is the accessible route.
 */
export default function SectionDots() {
  const opened = useIntroOpened();
  const active = useActiveSection(profile.nav.map((n) => n.href.slice(1)));

  return (
    <nav
      aria-hidden
      className={`fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-4 transition-opacity duration-700 lg:flex ${
        opened ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {items.map((item) => {
        const id = item.href.slice(1);
        const isActive = id === "top" ? active === "" : active === id;
        return (
          <a key={item.href} href={item.href} tabIndex={-1} className="group flex items-center gap-3">
            <span
              className={`text-[0.65rem] uppercase tracking-[0.25em] transition-all duration-500 ${
                isActive ? "translate-x-0 text-fg opacity-100" : "translate-x-1 text-muted opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
              }`}
            >
              {item.label}
            </span>
            <span
              className={`block h-px w-7 origin-right transition-[transform,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive ? "scale-x-100 bg-accent" : "scale-x-[0.4] bg-fg/35 group-hover:scale-x-75 group-hover:bg-fg/70"
              }`}
            />
          </a>
        );
      })}
    </nav>
  );
}
