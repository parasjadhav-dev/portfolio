# Light theme: design and color improvement plan

We fix these one at a time, in order, and pause after each for review.
Palette now: Forest acid. bg `#0f2a1d`, surface `#163625`, fg `#e8f0d8`, muted `#9db89a`, accent lime `#d4ff3a` (dark theme).
Contrast on bg: fg 12.5, muted 6.3, accent 11 (all pass AA for text).

Status key: [ ] open, [x] done

## Must fix (broken or illegible in light)

- [x] **1. About words start too faint.** `globals.css` dims `[data-a-word]` to `opacity: 0.5`. The comment says 4.6:1, which was true on dark. On light, fg at 50% is about 3.2:1, so it fails AA. Fix: raise to about 0.62, or animate colour from muted to fg instead of opacity.
- [x] **2. Ambient background orbs are tuned for dark.** `AmbientLight.tsx` uses mint and periwinkle at 16% alpha, and `Skills.tsx` / `Contact.tsx` have similar glows. On cream they look like a dirty smudge, not light. Fix: lower the alpha and use a slightly deeper tint, or drop to one subtle warm wash. Check each section.
- [x] **3. Preloader is dark, then the page is light.** The click-through intro is dark, and the page flashes from near-black to cream when it opens. Fix: either lighten the preloader, or add a soft cross-fade so the change feels intended.
- [x] **4. Hero particle portrait needs a visual check.** Particles are now darkened ink on cream. I could not view it, so check density, contrast against the cream, and the scan-line flare. Tune the `0.55` multiplier and the sampler's brightness curve in `portraitSampler.ts` if it looks washed out or muddy.

## Should fix (looks off, not broken)

- [x] **5. Hardcoded mint glows on hover.** `SkillTile`, `Contact` link and the Preloader button use `rgba(46,230,182,...)` shadows. The accent is now darker green, so the glows no longer match. Fix: derive shadows from a `--accent-rgb` variable.
- [x] **6. Scroll progress gradient.** `ScrollProgress.tsx` runs accent to hardcoded `#7c9cff`. Check it is visible on cream, and move the second colour into a token.
- [x] **7. Hero portrait spotlight glow.** `Portrait.tsx` radial glow is mint at 28%. On light it reads as a green haze behind the photo. Reduce, or swap for a soft shadow or warm halo.
- [x] **8. Card depth.** Cards are white on cream with a 10% black border and long shadows. Check that surfaces separate clearly (Projects preview, Skill tiles, About frame) and that shadows are not too heavy. Consider one shared shadow token.
- [x] **9. Project preview placeholder.** `ProjectPreview.tsx` fallback has mint/blue gradient plus a large `text-fg/10` quote mark. Check it still looks deliberate on white.
- [x] **10. Nav over the hero.** At the top the nav is transparent, then turns frosted `bg-bg/70` on scroll. Check legibility while the particles pass behind the text.

## Polish

- [x] **11. Accent usage.** The darker green is calm but less lively than the old mint. Decide whether to keep it, or add a brighter accent used only for large or decorative elements (dots, underlines, progress bar), never for small text.
- [x] **12. Selection and focus.** Selection is now white on dark green. Confirm the focus ring (2px accent) is visible on both cream and white surfaces.
- [ ] **13. Dark mode toggle (optional).** The tokens already support it through `.dark-stage`. A toggle with `prefers-color-scheme` would make dark a choice, not a removal. Deferred: the hero particles are now ink-on-light, so dark mode also needs a theme-aware blending switch in the shader.
- [x] **14. Final pass.** Re-run the axe-core accessibility check (desktop, reduced motion, phone), and check 360 to 1280 widths for overflow.

## Suggested order

1 (quick, real bug), 4 (biggest visual risk), 2, 7, 3, then 5 to 10, then 11 to 14.
