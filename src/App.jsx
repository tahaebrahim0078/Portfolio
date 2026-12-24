import { useEffect } from "react";
import Cinema from "./cinema/Cinema";
import PlainSite from "./PlainSite";

// ?plain in the address, or a "reduce motion" system setting, gives the
// ordinary page. Everyone else gets the scenes.
function wantsPlain() {
  if (new URLSearchParams(window.location.search).has("plain")) return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const plain = wantsPlain();

export default function App() {
  useEffect(() => {
    document.documentElement.classList.toggle("cinema", !plain);
  }, []);

  return plain ? <PlainSite /> : <Cinema />;
}
