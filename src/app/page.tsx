import { existsSync } from "node:fs";
import { join } from "node:path";
import Hero from "@/components/hero/Hero";
import Preloader from "@/components/Preloader";
import Nav from "@/components/Nav";
import About from "@/components/about/About";
import Skills from "@/components/skills/Skills";
import Projects from "@/components/projects/Projects";
import Contact from "@/components/contact/Contact";
import Footer from "@/components/contact/Footer";
import ScrollProgress from "@/components/wayfinding/ScrollProgress";
import SectionDots from "@/components/wayfinding/SectionDots";
import AmbientLight from "@/components/wayfinding/AmbientLight";

// The Resume buttons appear only when public/resume.pdf exists, so a visitor can never hit a 404.
const resumeHref = existsSync(join(process.cwd(), "public", "resume.pdf")) ? "/resume.pdf" : null;

export default function Home() {
  return (
    <>
      <a
        href="#main"
        data-skip-link
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-fg focus:px-5 focus:py-3 focus:text-sm focus:font-medium focus:text-bg"
      >
        Skip to content
      </a>
      <Preloader />
      <AmbientLight />
      <ScrollProgress />
      <Nav />
      <SectionDots />
      <main id="main" tabIndex={-1} className="relative z-[1] outline-none">
        <Hero resumeHref={resumeHref} />
        <About />
        <Skills />
        <Projects />
        <Contact resumeHref={resumeHref} />
      </main>
      <Footer />
    </>
  );
}
