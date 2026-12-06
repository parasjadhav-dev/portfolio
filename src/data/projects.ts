// `null` links render as clearly-marked placeholders. Fill them in when available.
export type ProjectImage = { src: string; alt: string; width: number; height: number };

export type Project = {
  id: string;
  title: string;
  kind: string;
  description: string;
  tech: string[];
  /** Main image first, optional secondary image second. No images = labelled placeholder. */
  images?: ProjectImage[];
  links: { live: string | null; github: string | null };
};

export const projects: Project[] = [
  {
    id: "spendly",
    title: "Spendly",
    kind: "Budget-first expense tracking",
    description:
      "A modern expense tracker built around budgets. Set limits for the month and for each category, get warnings before you overspend, and see a daily safe-to-spend number.",
    tech: ["Next.js", "TypeScript", "Tailwind CSS"],
    images: [
      { src: "/projects/spendly/landing.webp", alt: "Spendly landing page", width: 1600, height: 766 },
      { src: "/projects/spendly/dashboard.webp", alt: "Spendly dashboard", width: 1600, height: 755 },
    ],
    links: {
      live: "https://spendly-hq.vercel.app/",
      // TODO: confirm. This is the "expense-tracker" repo listed on the resume.
      github: "https://github.com/parasjadhav-dev/expense-tracker",
    },
  },
  {
    id: "resumeforge",
    title: "ResumeForge",
    kind: "ATS-friendly resume builder",
    description:
      "A resume builder for students, freshers and job seekers. Build an ATS-friendly resume from scratch or upload your existing one, with help on structure and wording. The AI never invents experience you do not have.",
    tech: ["TypeScript"],
    images: [
      { src: "/projects/resumeforge/landing.webp", alt: "ResumeForge landing page with a sample resume preview", width: 1600, height: 770 },
    ],
    links: {
      live: null, // TODO: live demo link (if deployed)
      github: "https://github.com/parasjadhav-dev/resumeforge",
    },
  },
  {
    id: "mahainsight",
    title: "MahaInsight",
    kind: "Climate & agriculture intelligence",
    description:
      "AI-powered Maharashtra Climate & Agriculture Intelligence Platform. It turns raw district-level climate data into insights for farmers and policymakers, with rainfall analytics, interactive Leaflet maps and Recharts dashboards.",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Leaflet", "Open-Meteo API"],
    images: [
      { src: "/projects/mahainsight/landing.webp", alt: "MahaInsight landing page with a live climate dashboard overview", width: 1600, height: 752 },
    ],
    links: {
      live: "https://mahainsight.vercel.app/dashboard",
      github: null, // TODO: GitHub repo link
    },
  },
];
