import { ArrowUpRight } from "lucide-react";

/** Real link with an animated arrow + drawn underline, or a clearly-marked placeholder. */
export default function ProjectLink({ href, label, project }: { href: string | null; label: string; project: string }) {
  if (!href) {
    return (
      <span
        title="Link coming soon"
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted"
      >
        {label}
        <span className="rounded-full border border-muted/40 px-2 py-0.5 text-[10px] uppercase tracking-[0.15em] text-muted">
          soon
        </span>
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="group relative inline-flex min-h-11 items-center gap-2 text-sm text-fg"
    >
      {label}
      <span className="sr-only"> for {project} (opens in a new tab)</span>
      <ArrowUpRight className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
      <span className="absolute bottom-2 left-0 h-px w-full origin-left scale-x-[0.18] bg-accent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100" />
    </a>
  );
}
