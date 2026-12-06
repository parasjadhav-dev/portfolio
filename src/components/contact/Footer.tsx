import { ArrowUp } from "lucide-react";
import { profile } from "@/data/profile";

export default function Footer() {
  return (
    <footer className="relative z-[1] overflow-hidden border-t border-line px-6 md:px-12">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 py-8 text-sm text-muted">
        <p>&copy; {profile.name}</p>
        <p className="hidden sm:block">Built with Next.js, Three.js, GSAP and Framer Motion</p>
        <a href="#top" className="group inline-flex items-center gap-2 transition-colors duration-300 hover:text-fg">
          Back to top
          <ArrowUp className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1" />
        </a>
      </div>
    </footer>
  );
}
