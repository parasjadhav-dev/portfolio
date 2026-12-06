import { useEffect, useState } from "react";

/**
 * Which section is being read ("" while the hero is in view). A thin band across the middle of the
 * viewport decides, so the answer changes exactly as a section crosses the centre of the screen.
 */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState("");
  const key = ids.join(",");

  useEffect(() => {
    const list = ["top", ...key.split(",")];
    const els = list.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id === "top" ? "" : e.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [key]);

  return active;
}
