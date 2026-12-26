// The film is seven stops ("beats"). Between the first four a clip plays; a
// beat is that clip's last frame, held, with a short loop so it keeps moving.
// The stops after the work have no clip: the camera pushes in on the last
// frame instead.
// `focus` is which part of the frame to keep when the screen crops it
// (0 = left edge, 1 = right edge), `fy` the same from top to bottom, and `dz`
// how far the wide layout zooms in. The phone layout zooms in by `zoom` and
// has its own focus, `near`.
export const BEATS = [
  { id: "start", still: "a", idle: "idle-a", focus: 0.3, near: 0.04, zoom: 1.45 },
  { id: "blade", still: "b", idle: "idle-b", focus: 0.3, near: 0.04, zoom: 1.45 },
  { id: "backlog", still: "c", idle: "idle-c", focus: 0.5, near: 0.5, zoom: 1 },
  { id: "work", still: "d", focus: 0.5, near: 0.5, zoom: 1 },
  { id: "services", still: "d", focus: 0.4, fy: 0.6, dz: 1.3, near: 0.22, zoom: 1.5 },
  { id: "process", still: "d", focus: 0.39, fy: 0.54, dz: 1.7, near: 0.24, zoom: 2 },
  { id: "contact", still: "e", focus: 0.4, near: 0.4, zoom: 1.3 },
];

// CLIPS[i] is the clip that carries the film from beat i to beat i + 1.
export const CLIPS = ["open", "rise", "finale"];

export const BACKLOG = 2;
export const WORK = 3;
export const SERVICES = 4;
export const PROCESS = 5;

// Moments inside finale.mp4, in seconds.
export const FINALE = {
  cutFrom: 0.7, // where to start when the visitor drew the cut themselves
  burst: 8.2, // the cards burst: the projects come out
};

// The sound of each clip: which sound starts at which second of the picture.
// Times were read off the clips frame by frame.
// The clips run a little faster than they were filmed: it keeps the pace up
// without the motion starting to look rushed. Sounds follow the picture.
export const SPEED = { open: 1.25, rise: 1.25, finale: 1.35 };

export const CUES = {
  open: [
    { at: 1.0, cue: "power" }, // the laptop lights up
    { at: 1.75, cue: "morph" }, // it breaks into light
    { at: 3.3, cue: "ring" }, // the light becomes a blade
  ],
  rise: [
    { at: 0.55, cue: "grab" }, // a hand on the hilt
    { at: 2.3, cue: "cards" }, // the task cards appear
    { at: 3.0, cue: "charge" }, // the blade turns red
  ],
  finale: [
    { at: 1.1, cue: "slash" },
    { at: 4.3, cue: "sheath" }, // the blade slides home
    { at: 7.72, cue: "click" }, // guard meets sheath
    { at: 8.2, cue: "burst" },
  ],
};

// Six of the task cards in the last frame, as fractions of the frame. The
// project cards start on top of them. Order: the grid's reading order.
export const CARD_RECTS = [
  { x: 0.493, y: 0.37, w: 0.055, h: 0.2 },
  { x: 0.578, y: 0.33, w: 0.052, h: 0.2 },
  { x: 0.718, y: 0.245, w: 0.065, h: 0.215 },
  { x: 0.538, y: 0.535, w: 0.048, h: 0.16 },
  { x: 0.645, y: 0.51, w: 0.075, h: 0.2 },
  { x: 0.76, y: 0.47, w: 0.082, h: 0.255 },
];

export const FRAME = 16 / 9;

export const file = (name, small, ext) => `/film/${name}${small ? "-720" : ""}.${ext}`;

// Phones and narrow or tall windows get the film in a band at the top and
// the words underneath; everything else gets it edge to edge.
export const isCompact = (w, h) => w <= 760 || w < h * 0.9;

// Where the 16:9 frame sits on screen for a beat: a box `bw` by `bh`, moved
// to (x, y) and scaled by `z` from its top-left corner.
export function mediaBox(w, h, beat) {
  if (isCompact(w, h)) {
    const band = Math.round(Math.min(w / FRAME * 1.45, h * 0.42));
    const bw = w;
    const bh = w / FRAME;
    const z = beat.zoom;
    return { bw, bh, z, x: (w - bw * z) * beat.near, y: (band - bh * z) / 2, band };
  }
  const s = Math.max(w / 16, h / 9);
  const bw = 16 * s;
  const bh = 9 * s;
  const z = beat.dz ?? 1;
  return { bw, bh, z, x: (w - bw * z) * beat.focus, y: (h - bh * z) * (beat.fy ?? 0.5), band: h };
}

// A rectangle given in frame fractions, in screen pixels.
export function toScreen(rect, box) {
  return {
    x: box.x + rect.x * box.bw * box.z,
    y: box.y + rect.y * box.bh * box.z,
    w: rect.w * box.bw * box.z,
    h: rect.h * box.bh * box.z,
  };
}
