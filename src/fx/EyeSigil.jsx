import { useEffect, useId, useRef } from "react";

const ALMOND = "M8 100 Q100 14 192 100 Q100 186 8 100 Z";

// The site's mark: an eye whose iris spells </> — two brackets with a slash
// for a pupil — inside a turning ring of ticks.
// `track` makes the iris follow the pointer; `blink` closes it now and then.
export default function EyeSigil({ className = "", track = false, blink = true }) {
  const uid = useId().replace(/:/g, "");
  const irisRef = useRef(null);

  useEffect(() => {
    const iris = irisRef.current;
    if (!track || !iris) return;
    let raf = 0;
    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const box = iris.ownerSVGElement.getBoundingClientRect();
        const dx = e.clientX - (box.left + box.width / 2);
        const dy = e.clientY - (box.top + box.height / 2);
        const dist = Math.hypot(dx, dy) || 1;
        const pull = Math.min(1, dist / 360);
        iris.style.transform = `translate(${(dx / dist) * 30 * pull}px, ${(dy / dist) * 14 * pull}px)`;
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [track]);

  return (
    <svg
      className={`eye ${blink ? "eye--blink" : ""} ${className}`}
      viewBox="0 0 200 200"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={`iris-${uid}`}>
          <stop offset="0" style={{ stopColor: "var(--iris-hot)" }} />
          <stop offset="0.62" style={{ stopColor: "var(--iris)" }} />
          <stop offset="1" style={{ stopColor: "var(--iris-deep)" }} />
        </radialGradient>
        <clipPath id={`lid-${uid}`}>
          <path d={ALMOND} />
        </clipPath>
      </defs>
      <g className="eye__lids">
        <path d={ALMOND} className="eye__white" />
        <g clipPath={`url(#lid-${uid})`}>
          <g ref={irisRef} className="eye__iris">
            <circle cx="100" cy="100" r="50" fill={`url(#iris-${uid})`} stroke="#050505" strokeWidth="6" />
            <circle className="eye__ring" cx="100" cy="100" r="41" fill="none" strokeDasharray="2.2 8.53" />
            <text x="73" y="110" textAnchor="middle" className="eye__glyph">
              {"<"}
            </text>
            <text x="127" y="110" textAnchor="middle" className="eye__glyph">
              {">"}
            </text>
            <rect x="95" y="77" width="10" height="46" rx="5" transform="rotate(20 100 100)" fill="#050505" />
            <circle cx="87" cy="85" r="5" fill="#fff" opacity="0.85" />
          </g>
        </g>
        <path d={ALMOND} fill="none" stroke="#050505" strokeWidth="7" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
