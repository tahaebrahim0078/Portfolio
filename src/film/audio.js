// The film's sound. Each cue is either a recorded file in /sfx or, until one
// exists, a sound built in the browser. Nothing plays, and nothing is
// downloaded, until the visitor turns the sound on: a browser only allows
// sound after a click.

// Cues that have a recorded file at /sfx/<cue>.mp3. A cue not listed here
// uses its built sound below.
const FILES = [];

let ctx = null;
let master = null;
let fx = null; // everything that belongs to the running clip, so it can be cut
let ambience = null;
let on = false;
const buffers = new Map();

/* ---------- Building blocks ---------- */

// A gain that rises to `peak` in `attack` seconds and dies away over `decay`.
function shape(ac, out, t, peak, attack, decay) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  g.connect(out);
  return g;
}

function tone(ac, out, t, { type = "sine", from, to = from, glide = 0.1, peak, attack = 0.005, decay }) {
  const osc = ac.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t + glide);
  osc.connect(shape(ac, out, t, peak, attack, decay));
  osc.start(t);
  osc.stop(t + attack + decay + 0.05);
}

// Filtered noise: air, breath, scrape, rumble.
function air(ac, out, t, { kind = "bandpass", from, to = from, glide = 0.1, q = 1, peak, attack = 0.01, decay }) {
  const length = Math.ceil(ac.sampleRate * (attack + decay + 0.05));
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = kind;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, t);
  if (to !== from) filter.frequency.exponentialRampToValueAtTime(to, t + glide);
  src.connect(filter).connect(shape(ac, out, t, peak, attack, decay));
  src.start(t);
}

// A scatter of tiny bright notes: light breaking up, glass falling.
function sparkle(ac, out, t, { count, span, low, high, peak, length, thinning = false }) {
  for (let i = 0; i < count; i++) {
    const r = Math.random();
    const at = t + span * (thinning ? r * r : r);
    const freq = low + Math.random() * (high - low);
    tone(ac, out, at, { from: freq, to: freq * 0.985, glide: length, peak: peak * (0.5 + Math.random() * 0.5), attack: 0.003, decay: length * (0.6 + Math.random()) });
  }
}

/* ---------- The built sounds, one per cue ---------- */

export const SYNTH = {
  // The laptop lights up: a hum that swells.
  power(ac, out, t) {
    tone(ac, out, t, { from: 55, to: 110, glide: 1.1, peak: 0.2, attack: 0.7, decay: 0.6 });
    tone(ac, out, t, { from: 220, to: 440, glide: 1.1, peak: 0.05, attack: 0.8, decay: 0.5 });
    air(ac, out, t, { from: 400, to: 2600, glide: 1.1, q: 0.8, peak: 0.06, attack: 0.8, decay: 0.45 });
  },
  // It breaks into points of light.
  morph(ac, out, t) {
    sparkle(ac, out, t, { count: 34, span: 1.25, low: 1700, high: 6400, peak: 0.085, length: 0.06 });
    air(ac, out, t, { kind: "highpass", from: 5200, peak: 0.06, attack: 0.5, decay: 0.8 });
    tone(ac, out, t, { from: 330, to: 990, glide: 1.2, peak: 0.06, attack: 0.5, decay: 0.8 });
  },
  // The light becomes steel: a bright ring.
  ring(ac, out, t) {
    tone(ac, out, t, { from: 900, to: 3300, glide: 0.11, peak: 0.07, attack: 0.01, decay: 0.16 });
    air(ac, out, t, { kind: "highpass", from: 6000, peak: 0.13, attack: 0.004, decay: 0.09 });
    [1174, 2217, 3531, 4873, 6245].forEach((freq, i) => {
      tone(ac, out, t + 0.03, { from: freq, peak: 0.085 / (i + 1) ** 0.7, attack: 0.006, decay: 1.5 - i * 0.24 });
    });
  },
  // A hand closes on the hilt.
  grab(ac, out, t) {
    air(ac, out, t, { kind: "lowpass", from: 900, peak: 0.28, attack: 0.008, decay: 0.15 });
    tone(ac, out, t, { from: 165, to: 90, glide: 0.09, peak: 0.16, attack: 0.004, decay: 0.12 });
  },
  // The task cards blink into the air.
  cards(ac, out, t) {
    air(ac, out, t, { from: 500, to: 3800, glide: 0.85, q: 1.2, peak: 0.22, attack: 0.55, decay: 0.4 });
    for (let i = 0; i < 8; i++) {
      tone(ac, out, t + 0.12 + i * 0.085, { from: 880 * 1.122 ** i, peak: 0.075, attack: 0.003, decay: 0.09 });
    }
  },
  // The blade turns red.
  charge(ac, out, t) {
    const warm = ac.createBiquadFilter();
    warm.type = "lowpass";
    warm.frequency.setValueAtTime(240, t);
    warm.frequency.exponentialRampToValueAtTime(1500, t + 0.8);
    warm.connect(out);
    tone(ac, warm, t, { type: "sawtooth", from: 70, to: 140, glide: 0.8, peak: 0.12, attack: 0.5, decay: 0.7 });
    tone(ac, out, t, { from: 280, to: 560, glide: 0.8, peak: 0.04, attack: 0.5, decay: 0.6 });
  },
  // The cut: air torn open, a thump under it, steel ringing after.
  slash(ac, out, t) {
    air(ac, out, t, { from: 7200, to: 650, glide: 0.27, q: 1.4, peak: 0.5, attack: 0.025, decay: 0.33 });
    tone(ac, out, t, { from: 150, to: 48, glide: 0.22, peak: 0.34, attack: 0.008, decay: 0.3 });
    [2637, 3951, 5274].forEach((freq, i) => {
      tone(ac, out, t + 0.05, { from: freq, peak: 0.07 / (i + 1), attack: 0.02, decay: 0.85 });
    });
  },
  // The blade sliding home: a long, thin scrape that rises as it closes.
  sheath(ac, out, t) {
    air(ac, out, t, { from: 1700, to: 4300, glide: 3.1, q: 3.2, peak: 0.26, attack: 0.35, decay: 2.9 });
    air(ac, out, t, { kind: "highpass", from: 7000, peak: 0.06, attack: 0.4, decay: 2.8 });
  },
  // Guard meets sheath.
  click(ac, out, t) {
    air(ac, out, t, { kind: "highpass", from: 3200, peak: 0.22, attack: 0.002, decay: 0.03 });
    tone(ac, out, t, { type: "triangle", from: 1800, to: 1080, glide: 0.08, peak: 0.2, attack: 0.003, decay: 0.11 });
    tone(ac, out, t, { type: "triangle", from: 4200, to: 2500, glide: 0.08, peak: 0.1, attack: 0.003, decay: 0.09 });
    tone(ac, out, t, { from: 230, to: 140, glide: 0.05, peak: 0.16, attack: 0.003, decay: 0.07 });
  },
  // The cards burst: a blow, a low boom, then glass raining down.
  burst(ac, out, t) {
    air(ac, out, t, { kind: "lowpass", from: 2400, to: 180, glide: 0.5, peak: 0.55, attack: 0.006, decay: 0.55 });
    tone(ac, out, t, { from: 92, to: 31, glide: 0.6, peak: 0.6, attack: 0.012, decay: 0.75 });
    air(ac, out, t, { kind: "highpass", from: 5000, peak: 0.12, attack: 0.004, decay: 0.35 });
    sparkle(ac, out, t + 0.04, { count: 26, span: 1.3, low: 2400, high: 7800, peak: 0.05, length: 0.16, thinning: true });
  },
};

/* ---------- Switching on, playing, cutting ---------- */

function bus() {
  const g = ctx.createGain();
  g.connect(master);
  return g;
}

function startAmbience() {
  if (ambience) return;
  // The room: a low hum you only notice when it stops.
  const out = ctx.createGain();
  out.gain.setValueAtTime(0.0001, ctx.currentTime);
  out.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 2);
  out.connect(master);
  const nodes = [55, 55.7, 110.4].map((freq, i) => {
    const osc = ctx.createOscillator();
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = i === 2 ? 0.008 : 0.03;
    osc.connect(g).connect(out);
    osc.start();
    return osc;
  });
  ambience = { out, nodes };
}

function stopAmbience() {
  if (!ambience) return;
  const { out, nodes } = ambience;
  ambience = null;
  out.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
  setTimeout(() => {
    nodes.forEach((n) => n.stop());
    out.disconnect();
  }, 1200);
}

async function loadFiles() {
  await Promise.all(
    FILES.map(async (cue) => {
      try {
        const res = await fetch(`/sfx/${cue}.mp3`);
        if (res.ok) buffers.set(cue, await ctx.decodeAudioData(await res.arrayBuffer()));
      } catch {
        /* the built sound stays in place */
      }
    }),
  );
}

export function setSound(enabled) {
  on = enabled;
  if (enabled && !ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    // A limiter, so several sounds at once never clip.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.ratio.value = 12;
    limiter.connect(ctx.destination);
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(limiter);
    fx = bus();
    loadFiles();
  }
  if (!ctx) return;
  if (enabled) {
    ctx.resume();
    master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.04);
    startAmbience();
  } else {
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
    stopAmbience();
  }
}

// Play a cue now. `at` is the picture's time, kept for the test log.
export function play(cue, at) {
  window.__sfxLog?.push([cue, at ?? null, on]);
  if (!on || !ctx) return;
  const buffer = buffers.get(cue);
  if (buffer) {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(fx);
    src.start();
  } else {
    SYNTH[cue]?.(ctx, fx, ctx.currentTime + 0.01);
  }
}

// The film jumped somewhere else: whatever was sounding must not carry on
// over a picture it does not belong to.
export function stop() {
  if (!ctx || !fx) return;
  const old = fx;
  old.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
  setTimeout(() => old.disconnect(), 500);
  fx = bus();
}
