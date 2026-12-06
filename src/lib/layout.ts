// One vertical rhythm for every section, so spacing never drifts between them.
// (Tailwind scans this file, so the full class names must stay spelled out.)

/** Outer section: horizontal gutters and equal space above and below. */
export const SECTION = "relative px-6 py-24 md:px-12 md:py-32";

/** The numbered label + rule row at the top of each section. */
export const LABEL_ROW = "mb-10 flex items-center gap-6 md:mb-14";

/** Section heading size, shared by About, Skills and Projects (Contact is deliberately larger). */
export const HEADING = "font-medium leading-[0.98] tracking-[-0.035em] text-[clamp(2.4rem,5.5vw,4.75rem)]";

/** Space between a section heading and the content that follows it. */
export const HEADING_GAP = "mb-14 md:mb-20";
