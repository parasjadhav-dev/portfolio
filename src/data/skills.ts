import {
  siReact, siNextdotjs, siTypescript, siJavascript, siHtml5, siCss, siTailwindcss,
  siNodedotjs, siExpress, siFastapi, siPython,
  siMongodb, siPostgresql, siPrisma,
} from "simple-icons";

// `icon` is an SVG path (24x24 viewBox).
// No proficiency numbers on purpose: just what I use.
export type Skill = { name: string; icon: string };
export type SkillGroup = { title: string; skills: Skill[] };

export const skillGroups: SkillGroup[] = [
  {
    title: "Frontend",
    skills: [
      { name: "React", icon: siReact.path },
      { name: "Next.js", icon: siNextdotjs.path },
      { name: "TypeScript", icon: siTypescript.path },
      { name: "JavaScript", icon: siJavascript.path },
      { name: "HTML", icon: siHtml5.path },
      { name: "CSS", icon: siCss.path },
      { name: "Tailwind CSS", icon: siTailwindcss.path },
    ],
  },
  {
    title: "Backend",
    skills: [
      { name: "Node.js", icon: siNodedotjs.path },
      { name: "Express.js", icon: siExpress.path },
      { name: "FastAPI", icon: siFastapi.path },
      { name: "Python", icon: siPython.path },
    ],
  },
  {
    title: "Database",
    skills: [
      { name: "MongoDB", icon: siMongodb.path },
      { name: "PostgreSQL", icon: siPostgresql.path },
      { name: "Prisma", icon: siPrisma.path },
    ],
  },
];
