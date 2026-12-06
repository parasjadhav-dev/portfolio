# Portfolio Build Plan: Paras Jadhav

Stack: Next.js 16 (App Router), TypeScript, Tailwind v4, React Three Fiber + drei, GSAP + ScrollTrigger, Framer Motion, Lenis, Lucide.
We build one step at a time and pause after each for review. Nothing is committed to git yet.

## Status at a glance

| Area | Status |
|---|---|
| Foundation, fonts, theme, smooth scroll | Done |
| Nav (frosted on scroll, hides on scroll down, active section, phone menu with focus trap) | Done |
| Hero text, rotating roles, CTAs | Done |
| Opening shutter preloader (camera-lens iris, real progress, click to enter) | Done |
| Particle portrait: intro, spiral gather, trails, scan-line hand-off to the real photo | Done |
| Particle portrait: cursor repulsion, ripples, photo dissolve and reform | Done |
| Particle portrait: phone version (fewer particles, positioned from the measured photo box) | Done |
| Particle portrait: final-state polish (glow pulse, depth layers) | Open |
| Particle portrait: scroll dissolve and hand-off to About | Open (needs rest of brief) |
| About, Skills (Frontend / Backend / Database), Projects, Contact and footer | Done |
| Experience section | Removed (not enough experience yet; education lives in About) |
| Mobile responsive pass (360 to 1280 widths, no overflow) | Done |
| Shared section rhythm (`src/lib/layout.ts`) | Done |
| Wayfinding: scroll progress line, section dots, ambient light per section, smoother anchor glide | Done |
| Contact conversion (copy email, availability, resume button, labelled socials) | Done |
| Accessibility pass | Done (axe-core: 0 violations on desktop, reduced motion and phone) |
| Cinematic polish (custom cursor, page transitions) | Open |
| Performance and launch (Lighthouse, SEO, OG image, deploy) | Open |

## Motion rules (apply to every step)
1. **Library ownership, one library per element:**
   - GSAP + ScrollTrigger: scroll choreography, clip-mask reveals, section transitions, parallax, shutter and hero entrance timelines.
   - Framer Motion: component-level interaction (hover, tilt, role text swap, nav, link feedback).
   - R3F: the 3D scene only.
   - Lenis drives scroll and is synced to the GSAP ticker.
2. Animate `transform`, `opacity` and `clip-path` only. Smooth easing, no linear motion except scrubbed scroll.
3. Shared timing tokens in `src/lib/motion.ts`. Natural stagger, no sudden jumps.
4. Sections must not all animate the same way.
5. `prefers-reduced-motion`: no shutter, no particles, no tilt or parallax; content shows statically. Use the hydration-safe
   hook in `src/lib/useReducedMotion.ts` (never Framer's own, which causes a hydration mismatch).
6. Phones get lighter 3D (about 20k particles, capped pixel ratio).
7. Restraint: every effect must serve the story.

## What exists now (files worth knowing)
- `src/components/Preloader.tsx`: shutter. Gates the hero intro through `src/lib/introStore.ts`; locks scroll via `src/lib/scrollLock.ts`.
- `src/components/hero/scene/ParticlePortrait.tsx` + `src/lib/portraitSampler.ts`: the particle portrait. Timing constants at the top
  (`INTRO_DELAY`, `FORM_DURATION`, `PHOTO_START`, `PHOTO_DURATION`). Interaction strength lives in the `DISTURB` shader chunk.
- `src/components/hero/Portrait.tsx`: the HTML photo. It keeps its layout space and is the fallback (phones without WebGL, reduced motion).
- `src/lib/layout.ts`: one vertical rhythm for all sections.
- `src/components/wayfinding/`: `ScrollProgress`, `SectionDots`, `AmbientLight` (all driven by `src/lib/useActiveSection.ts`, shared with the nav).
- `src/data/`: `profile.ts`, `skills.ts`, `projects.ts`.
- `public/resume.pdf` does not exist yet. The Resume buttons appear automatically when it does (no code change).

## Content state
- Paras removed the "Open to remote internships" status line and the "Scalable Systems" role from `profile.ts`; the hero badge and the Contact chip were removed to match.
- Projects, in order: Spendly, ResumeForge, MahaInsight. Blogify and CivicPulse were removed.
- Placeholders still showing a "soon" badge: MahaInsight GitHub, ResumeForge live demo.
- Spendly's GitHub link is assumed to be `parasjadhav-dev/expense-tracker` (from the resume). Confirm.
- Email is `jadhavparas548@gmail.com` (edited by Paras). LinkedIn URL comes from the resume: click-test it once.
- Screenshots: Spendly (landing and dashboard, email blurred), ResumeForge, MahaInsight. Originals with personal data are kept out of `public/`.
- No invented achievements, employment, certifications or skill percentages.

## Remaining work, in the order we will do it

### A. UX improvement plan (from the review, score 7.3 / 10 before these fixes)
1. **Trust and completeness (small).** Real resume PDF, hide missing project links instead of showing "soon", favicon, page title, social preview image. Needs: resume PDF, GitHub link for MahaInsight, live link for ResumeForge.
2. **First-impression speed (medium).** Shorten the particle intro, show the full shutter once per session (quick auto-open on return visits) with a Skip, keep the hero call to action on the first phone screen.
3. ~~Accessibility pass~~ **Done.** Readable scroll-lit text (starts at 50%), teal focus rings, skip link, menu focus trap with Escape and focus return, active section in the nav, unambiguous link names, valid facts list, hydration-safe reduced motion.
4. **Project depth (medium).** Role / problem / what I built for each project, legible screenshot crops, optional detail view.
5. **Skills with purpose (small).** Tie each skill to the project that used it; cut anything that is only a logo.
6. ~~Wayfinding~~ **Done.** Shared rhythm, scroll progress line, desktop section dots, ambient light that follows the section, one consistent anchor-scroll ease.
7. ~~Contact conversion~~ **Done.**
8. **Scroll dissolve and hero hand-off (medium).** Needs the rest of the original brief, which cut off at "the portrait can gradually dissolve".
9. **Selective polish (small).** Custom cursor on desktop only, page transitions. Also particle final-state polish (soft glow pulse when the photo resolves, depth layers).
10. **Performance and launch (medium).** Adaptive particle count from measured frame rate, Lighthouse, bundle split, analytics, deploy.

### B. Open questions for Paras
1. Resume PDF to publish (it will be public and includes the phone number).
2. Missing links: MahaInsight GitHub, ResumeForge live demo. Is Spendly's repo `expense-tracker`?
3. The remainder of the particle-portrait brief (section F onward).
4. Which UX step next: 1, 2, 4, 5 or 8.

## Dev notes
- Do not run `next build` while `npm run dev` is running: they share `.next` and the dev server can end up serving stale files.
  For test builds use `NEXT_DIST_DIR=.next-verify npx next build` and start with the same variable (folder is git-ignored).
- If styles or animations look stale, stop the dev server, delete `.next`, start it again.
