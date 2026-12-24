import { createContext, useContext } from "react";

// cut(action): blink the screen shut, run `action` while it is covered,
// then slice it open. With reduced motion it just runs `action`.
export const CutContext = createContext((action) => action?.());

export const useCut = () => useContext(CutContext);

export function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "instant", block: "start" });
  el.focus({ preventScroll: true });
}
