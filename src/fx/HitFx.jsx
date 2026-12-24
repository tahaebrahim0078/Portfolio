import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

const RANKS = [
  [25, "UNSTOPPABLE!"],
  [15, "BRUTAL!"],
  [8, "GREAT!"],
  [4, "NICE!"],
];

// A small sword slash wherever the visitor clicks, and a combo counter for
// clicks that land close together.
export default function HitFx() {
  const reduce = useReducedMotion();
  const [slashes, setSlashes] = useState([]);
  const [combo, setCombo] = useState(0);
  const nextId = useRef(0);
  const resetTimer = useRef(0);

  useEffect(() => {
    if (reduce) return;
    const timers = new Set();
    const onDown = (e) => {
      if (e.target.closest?.("input, textarea, select")) return;
      const id = ++nextId.current;
      const angle = Math.round(-60 + Math.random() * 120);
      setSlashes((list) => [...list.slice(-5), { id, x: e.clientX, y: e.clientY, angle }]);
      const t = setTimeout(() => {
        timers.delete(t);
        setSlashes((list) => list.filter((s) => s.id !== id));
      }, 450);
      timers.add(t);
      setCombo((n) => n + 1);
      clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => setCombo(0), 1800);
    };
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      timers.forEach(clearTimeout);
      clearTimeout(resetTimer.current);
    };
  }, [reduce]);

  if (reduce) return null;
  const rank = RANKS.find(([min]) => combo >= min)?.[1];

  return (
    <div className="hitfx" aria-hidden="true">
      {slashes.map((s) => (
        <span key={s.id} className="hit" style={{ left: s.x, top: s.y, "--angle": `${s.angle}deg` }} />
      ))}
      {combo >= 2 && (
        <div className="combo" key={combo}>
          <strong>{combo}</strong>
          <span>HITS</span>
          {rank && <em>{rank}</em>}
        </div>
      )}
    </div>
  );
}
