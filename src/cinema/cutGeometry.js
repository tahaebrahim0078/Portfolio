// Geometry for the cut: split the viewport rectangle along a line.

const OVERLAP = 0.75; // px each piece reaches past the line, so no seam shows

// a, b: two points of the stroke (viewport px). Returns the two pieces of the
// w×h rectangle, the unit normal of the line, and where the line meets the edges.
export function splitRect(w, h, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const n = { x: -dy / len, y: dx / len };
  const side = (p) => (p.x - a.x) * n.x + (p.y - a.y) * n.y;
  const rect = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ];

  // Sutherland–Hodgman against one half-plane.
  const clip = (sign, offset) => {
    const out = [];
    for (let i = 0; i < rect.length; i++) {
      const p = rect[i];
      const q = rect[(i + 1) % rect.length];
      const sp = side(p) * sign + offset;
      const sq = side(q) * sign + offset;
      if (sp >= 0) out.push(p);
      if (sp >= 0 !== sq >= 0) {
        const t = sp / (sp - sq);
        out.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
      }
    }
    return out;
  };

  const edge = clip(1, 0).filter((p) => Math.abs(side(p)) < 0.01);
  const ends = edge.length >= 2 ? [edge[0], edge[edge.length - 1]] : [a, b];
  // Keep the blade travelling the way the stroke was drawn.
  if ((ends[1].x - ends[0].x) * dx + (ends[1].y - ends[0].y) * dy < 0) ends.reverse();

  return {
    n,
    ends,
    pieces: [
      { poly: clip(1, OVERLAP), dir: 1 },
      { poly: clip(-1, OVERLAP), dir: -1 },
    ],
  };
}

export function toClipPath(poly, w, h) {
  const pct = (v, total) => `${((v / total) * 100).toFixed(3)}%`;
  return `polygon(${poly.map((p) => `${pct(p.x, w)} ${pct(p.y, h)}`).join(", ")})`;
}

// The stroke used when the visitor did not draw one: a diagonal that leans
// one way going forward and the other way going back.
export function defaultStroke(w, h, forward) {
  const tilt = 0.14 + Math.random() * 0.1;
  const mid = 0.5 + (Math.random() - 0.5) * 0.12;
  return forward
    ? [
        { x: 0, y: h * (mid + tilt) },
        { x: w, y: h * (mid - tilt) },
      ]
    : [
        { x: w, y: h * (mid + tilt) },
        { x: 0, y: h * (mid - tilt) },
      ];
}
