import { ArrowUp } from "lucide-react";
import { profile } from "@/data/profile";

const LINK = "transition-colors duration-300 hover:text-accent";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative z-[1] overflow-hidden border-t border-line px-6 md:px-12">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-4 py-8 text-sm text-muted">
        <p>
          &copy; {year} {profile.name}
          <span aria-hidden className="mx-2 text-line">|</span>
          {profile.location}
        </p>
        <p className="hidden lg:block">Designed and built with Next.js, Three.js, GSAP and Framer Motion</p>
        <nav aria-label="Social" className="flex items-center gap-5">
          <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className={LINK}>
            GitHub
          </a>
          <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className={LINK}>
            LinkedIn
          </a>
          <a href="#top" className="group inline-flex items-center gap-2 transition-colors duration-300 hover:text-fg">
            Back to top
            <ArrowUp className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1" />
          </a>
        </nav>
      </div>
    </footer>
  );
}
