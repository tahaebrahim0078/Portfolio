import { useRef, useState } from "react";
import { stages } from "../../content";

const MIN_STROKE = 90; // px a drag must travel to count as a cut

// The projects scene. Each project is a sealed gate; the visitor drags a
// stroke across the screen and the scene is cut open along that stroke.
export default function Gates({ gate, setGate, onCut }) {
  const stage = stages[gate];
  const start = useRef(null);
  const [trail, setTrail] = useState(null);
  const total = stages.length;
  const pad = (n) => String(n).padStart(2, "0");

  const turn = (dir) => setGate((gate + dir + total) % total);

  const onDown = (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY };
    setTrail({ a: start.current, b: start.current });
  };

  const onMove = (e) => {
    if (start.current) setTrail({ a: start.current, b: { x: e.clientX, y: e.clientY } });
  };

  const onUp = (e) => {
    const a = start.current;
    start.current = null;
    setTrail(null);
    if (!a) return;
    const b = { x: e.clientX, y: e.clientY };
    if (Math.hypot(b.x - a.x, b.y - a.y) >= MIN_STROKE) onCut([a, b]);
  };

  return (
    <section className="scene scene--gates" aria-label="The gates">
      <div
        className={trail ? "gates__zone is-drawing" : "gates__zone"}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => {
          start.current = null;
          setTrail(null);
        }}
      >
        <span className="gates__hint rise" style={{ "--d": 3 }} aria-hidden="true">
          Drag across the gate to cut it open
        </span>
      </div>

      <div className="gates__head">
        <p className="eyebrow rise" style={{ "--d": 0 }}>
          Scene 04 <i>{"//"}</i> The gates
        </p>
        <h2 className="display display--sm rise" style={{ "--d": 1 }} data-focus tabIndex={-1}>
          Six sealed <span>gates</span>
        </h2>
      </div>

      <div className="gates__card rise" style={{ "--d": 2 }}>
        <div className="gates__count">
          <button type="button" onClick={() => turn(-1)} aria-label="Previous gate">
            ‹
          </button>
          <span aria-live="polite">
            Gate {pad(gate + 1)} <small>/ {pad(total)}</small>
          </span>
          <button type="button" onClick={() => turn(1)} aria-label="Next gate">
            ›
          </button>
        </div>
        <h3>{stage.name}</h3>
        <ul className="chips">
          {stage.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <button type="button" className="btn" onClick={() => onCut(null)}>
          <span>Cut it open</span>
        </button>
      </div>

      {trail && (
        <svg className="gates__trail" aria-hidden="true">
          <line x1={trail.a.x} y1={trail.a.y} x2={trail.b.x} y2={trail.b.y} className="gates__trail-glow" />
          <line x1={trail.a.x} y1={trail.a.y} x2={trail.b.x} y2={trail.b.y} className="gates__trail-core" />
        </svg>
      )}
    </section>
  );
}
