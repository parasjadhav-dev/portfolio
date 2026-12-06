// Single source of truth for portfolio content. Placeholders are marked TODO.
export const profile = {
  name: "Paras Jadhav",
  firstName: "Paras",
  lastName: "Jadhav",
  roles: ["Creative Developer", "Full Stack Developer"],
  intro:
    "IT engineering student building modern web applications, solving problems and crafting digital experiences that feel as good as they work.",

  timezone: "IST (UTC+5:30)",
  location: "Ratnagiri, Maharashtra",
  links: {
    github: "https://github.com/parasjadhav-dev",
    // From the resume; confirm before launch.
    linkedin: "https://www.linkedin.com/in/paras-jadhav-043780307",
    // TODO: confirm email address (resume shows an @email.com domain).
    email: "jadhavparas548@gmail.com",
  },
  about: {
    heading: ["I build for the web,", "and care how it feels."],
    statement:
      "I'm an Information Technology engineering student who loves turning ideas into real, working products. I'm drawn to clean frontend craft and to the full-stack systems that hold it up. I learn by building, and every project is a chance to try something new.",
    facts: [
      { label: "Based in", value: "Ratnagiri, Maharashtra" },
      { label: "Studying", value: "B.E, Information Technology", note: "Finolex Academy of Management and Technology · Expected 2027" },
      { label: "Working with", value: "Next.js, React, Node.js, PostgreSQL" },
      { label: "Exploring", value: "DSA, Docker and Machine Learning" },
    ],
  },
  nav: [
    { label: "About", href: "#about" },
    { label: "Skills", href: "#skills" },
    { label: "Projects", href: "#projects" },
    { label: "Contact", href: "#contact" },
  ],
} as const;
