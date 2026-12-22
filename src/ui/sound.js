// Sound effects, synthesised: no files to load. Each effect is a short recipe of clicks, thuds and tones.
let ctx = null, level = 1, master = 0.5;
export const configure = t => { master = t.master; };
export const setLevel = v => { level = v; };

const ready = () => {
  if (!level) return null;
  const AC = window.AudioContext ?? window.webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
};
function out(c, t, peak, attack, decay) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * master * level), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  g.connect(c.destination);
  return g;
}
function tone(c, t, { f, to = f, type = 'sine', peak = 0.3, attack = 0.004, decay = 0.12 }) {
  const o = c.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + attack + decay);
  o.connect(out(c, t, peak, attack, decay)); o.start(t); o.stop(t + attack + decay + 0.02);
}
let noiseBuf = null;
function noise(c, t, { lp = 2000, hp = 20, peak = 0.3, attack = 0.002, decay = 0.1 }) {
  if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const a = c.createBiquadFilter(); a.type = 'lowpass'; a.frequency.value = lp;
  const b = c.createBiquadFilter(); b.type = 'highpass'; b.frequency.value = hp;
  s.connect(a).connect(b).connect(out(c, t, peak, attack, decay)); s.start(t); s.stop(t + attack + decay + 0.02);
}
const beep = (c, t, len) => tone(c, t, { f: 620, type: 'triangle', peak: 0.12, attack: 0.004, decay: len });
const bugle = (c, t, notes) => notes.reduce((at, [f, len]) => { tone(c, at, { f, type: 'sawtooth', peak: 0.09, attack: 0.02, decay: len }); tone(c, at, { f: f * 2, peak: 0.05, attack: 0.02, decay: len }); return at + len * 0.85; }, t);

const FX = {
  tap: (c, t) => noise(c, t, { lp: 5000, hp: 1200, peak: 0.16, decay: 0.025 }),
  order: (c, t) => { noise(c, t, { lp: 4200, hp: 700, peak: 0.3, decay: 0.035 }); tone(c, t, { f: 180, to: 90, peak: 0.18, decay: 0.05 }); },
  paper: (c, t) => noise(c, t, { lp: 6500, hp: 1500, peak: 0.12, attack: 0.05, decay: 0.2 }),
  seal: (c, t) => { tone(c, t, { f: 120, to: 48, peak: 0.6, decay: 0.2 }); noise(c, t, { lp: 900, peak: 0.25, decay: 0.09 }); },
  telegraph: (c, t) => [0, 0.09, 0.18, 0.36, 0.45].forEach((d, i) => beep(c, t + d, i === 2 ? 0.12 : 0.045)),
  bounce: (c, t) => { tone(c, t, { f: 160, to: 70, peak: 0.35, decay: 0.12 }); tone(c, t + 0.1, { f: 130, to: 60, peak: 0.25, decay: 0.12 }); },
  cannon: (c, t) => { tone(c, t, { f: 90, to: 28, peak: 0.8, decay: 0.6 }); noise(c, t, { lp: 420, peak: 0.6, decay: 0.7 }); },
  gain: (c, t) => bugle(c, t, [[392, 0.12], [523, 0.22]]),
  win: (c, t) => bugle(c, t, [[392, 0.16], [392, 0.1], [523, 0.22], [659, 0.22], [784, 0.6]]),
};
export function play(name, delay = 0) { const c = ready(); if (c) FX[name](c, c.currentTime + delay); }
