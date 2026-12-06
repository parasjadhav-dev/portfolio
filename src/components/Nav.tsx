"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { profile } from "@/data/profile";
import { ease } from "@/lib/motion";
import { useIntroOpened } from "@/lib/introStore";
import { lockScroll } from "@/lib/scrollLock";
import { useActiveSection } from "@/lib/useActiveSection";

/**
 * Minimal nav. Framer Motion owns everything here (entrance, hide/show, menu, hover).
 * It stays transparent over the hero, gains a frosted backdrop once you scroll, slips away
 * while you read downward and returns the moment you scroll back up, so it never covers content.
 * It also marks the section you are reading, and the phone menu behaves as a proper modal dialog.
 */
export default function Nav() {
  const reduce = useReducedMotion();
  const opened = useIntroOpened();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const active = useActiveSection(profile.nav.map((n) => n.href.slice(1)));
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y > last + 6 && y > 240) setHidden(true);
      else if (y < last - 6 || y < 120) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The phone menu is a modal: scroll is held, the page behind is inert, focus stays inside,
  // Escape closes it, and focus goes back to the Menu button.
  useEffect(() => {
    if (!open) return;
    const unlock = lockScroll();
    const behind = Array.from(document.querySelectorAll<HTMLElement>("main, footer, [data-skip-link]"));
    behind.forEach((el) => el.setAttribute("inert", ""));
    const toggle = toggleRef.current;
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = [toggle, ...(menuRef.current?.querySelectorAll<HTMLElement>("a") ?? [])].filter(
        (el): el is HTMLElement => !!el,
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement as HTMLElement | null;
      if (!current || !items.includes(current)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && current === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && current === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      unlock();
      behind.forEach((el) => el.removeAttribute("inert"));
      toggle?.focus({ preventScroll: true });
    };
  }, [open]);

  const away = hidden && !open;

  return (
    <>
      <motion.header
        initial={reduce ? false : { opacity: 0, y: -14 }}
        animate={opened ? { opacity: 1, y: away ? "-110%" : 0 } : { opacity: 0, y: -14 }}
        // On first load it appears after the hero heading has landed, so it never competes with it.
        transition={{ duration: reduce ? 0 : 0.7, ease: ease.out, delay: reduce || scrolled ? 0 : 1.6 }}
        className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 pb-4 pt-[max(1.25rem,env(safe-area-inset-top))] md:px-12"
      >
        {/* Frosted backdrop lives on its own layer so it never creates a containing block for the menu */}
        <span
          aria-hidden
          className={`pointer-events-none absolute inset-0 -z-10 border-b backdrop-blur-md transition-all duration-500 ${
            scrolled || open ? "border-line bg-bg/80 opacity-100" : "border-transparent bg-transparent opacity-0"
          }`}
        />
        <a
          href="#top"
          onClick={() => setOpen(false)}
          className="font-medium tracking-tight text-fg"
          aria-label="PJ. Paras Jadhav, back to top"
        >
          PJ<span className="text-accent">.</span>
        </a>

        <nav className="hidden items-center gap-9 md:flex" aria-label="Primary">
          {profile.nav.map((item) => {
            const isActive = active === item.href.slice(1);
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                className={`group relative text-sm transition-colors duration-300 hover:text-fg ${
                  isActive ? "text-fg" : "text-muted"
                }`}
              >
                {item.label}
                <span
                  className={`absolute -bottom-1 left-0 h-px w-full origin-left bg-accent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="-mr-3 min-h-11 px-3 text-sm text-fg md:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: ease.out }}
            className="fixed inset-0 z-40 flex flex-col items-start justify-center gap-6 bg-bg/95 px-8 backdrop-blur-md md:hidden"
          >
            {profile.nav.map((item, i) => {
              const isActive = active === item.href.slice(1);
              return (
                <motion.a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: ease.out, delay: 0.08 * i }}
                  className={`font-serif text-5xl italic ${isActive ? "text-accent" : "text-fg"}`}
                >
                  {item.label}
                </motion.a>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
