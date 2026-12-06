# Paras Jadhav | Portfolio

Personal portfolio built with Next.js (App Router), TypeScript and Tailwind CSS v4.

- **3D hero:** a particle portrait built with React Three Fiber that resolves into the photo
- **Motion:** GSAP + ScrollTrigger for scroll choreography, Framer Motion for interactions, Lenis for smooth scroll
- **Accessible:** reduced-motion support, keyboard focus states, WCAG AA contrast

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
```

## Structure

- `src/app/` layout, global styles and the page
- `src/components/` hero, about, skills, projects, contact and wayfinding sections
- `src/data/` profile, skills and project content (edit these to update the site)
- `src/lib/` shared stores, motion tokens and hooks
- `public/` portrait and project screenshots
