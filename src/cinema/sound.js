// The sound of a cut, made in the browser: no audio files. Off until the
// visitor turns it on, because a browser only lets sound start from a click.

let ctx = null;
let on = false;

export function setSound(enabled) {
  on = enabled;
  if (!enabled) return;
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume();
}

function noise(seconds) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  return src;
}

// The guard meeting the sheath: one short, bright tick.
export function playClick() {
  if (!on || !ctx) return;
  const t = ctx.currentTime;
  [1800, 4200].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.6, t + 0.08);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.22 / (i + 1), t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.14);
  });
}

// The blade through the air: filtered noise sweeping down, plus a short ring of steel.
export function playSlash() {
  if (!on || !ctx) return;
  const t = ctx.currentTime;

  const air = noise(0.4);
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 1.4;
  band.frequency.setValueAtTime(7000, t);
  band.frequency.exponentialRampToValueAtTime(700, t + 0.28);
  const airGain = ctx.createGain();
  airGain.gain.setValueAtTime(0.0001, t);
  airGain.gain.exponentialRampToValueAtTime(0.5, t + 0.03);
  airGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
  air.connect(band).connect(airGain).connect(ctx.destination);
  air.start(t);

  [2637, 3951, 5274].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq * (1 + (Math.random() - 0.5) * 0.01);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.07 / (i + 1), t + 0.07);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t + 0.05);
    osc.stop(t + 1);
  });
}

// The halves coming apart: a low thud.
export function playSplit() {
  if (!on || !ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(110, t);
  osc.frequency.exponentialRampToValueAtTime(38, t + 0.45);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.55, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.65);
}
