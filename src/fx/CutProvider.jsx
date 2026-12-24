import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { CutContext } from "./cutContext";
import EyeSigil from "./EyeSigil";

// Phase lengths in ms. Keep in step with the animations in fx.css.
const CLOSE = 170;
const SLASH = 340;
const OPEN = 440;

export default function CutProvider({ children }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState("idle");
  const busy = useRef(false);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const cut = useCallback(
    (action) => {
      // No animation when the visitor asked for less motion, or when a cut is
      // already running (the action must still happen).
      if (reduce || busy.current) {
        action?.();
        return;
      }
      busy.current = true;
      setPhase("close");
      const at = (ms, fn) => timers.current.push(setTimeout(fn, ms));
      at(CLOSE, () => {
        action?.();
        setPhase("slash");
      });
      at(CLOSE + SLASH, () => setPhase("open"));
      at(CLOSE + SLASH + OPEN, () => {
        setPhase("idle");
        busy.current = false;
        timers.current = [];
      });
    },
    [reduce],
  );

  return (
    <CutContext.Provider value={cut}>
      {children}
      <div className={`cut cut--${phase}`} aria-hidden="true">
        <div className="cut__lid cut__lid--top" />
        <div className="cut__lid cut__lid--bot" />
        <div className="cut__half cut__half--a" />
        <div className="cut__half cut__half--b" />
        <div className="cut__eye">
          <EyeSigil blink={false} />
        </div>
        <svg className="cut__blade" viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1="-2" y1="68.72" x2="102" y2="31.28" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="cut__kanji">斬</span>
      </div>
    </CutContext.Provider>
  );
}
