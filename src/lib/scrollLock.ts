// Several things can ask for the page to be held still (the opening shutter, the mobile menu).
// A counter keeps them from undoing each other: the page unlocks only when the last one lets go.
let locks = 0;

export function lockScroll() {
  if (locks++ === 0) document.documentElement.style.overflow = "hidden";
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--locks === 0) document.documentElement.style.overflow = "";
  };
}
