// Tiny WebAudio blips — no audio assets, no network. All sounds are
// synthesized; a missing AudioContext never breaks the game.
let ctx = null;

export function ensureAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch { ctx = null; }
}

export function blip(freq, dur = 0.07, type = 'square', vol = 0.05) {
  if (!ctx) return;
  try {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + dur);
  } catch { /* sound is optional */ }
}

export const sfx = {
  flip: () => blip(220, 0.05, 'square', 0.04),
  bumper: () => blip(520, 0.08, 'triangle', 0.07),
  target: () => blip(660, 0.06, 'square', 0.06),
  ramp: () => { blip(440, 0.1, 'sine', 0.06); setTimeout(() => blip(660, 0.12, 'sine', 0.06), 90); },
  lock: () => { blip(330, 0.12, 'triangle', 0.08); setTimeout(() => blip(495, 0.16, 'triangle', 0.08), 110); },
  jackpot: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.14, 'triangle', 0.08), i * 90)); },
  drain: () => blip(140, 0.3, 'sawtooth', 0.05),
  save: () => { blip(392, 0.1, 'sine', 0.07); setTimeout(() => blip(587, 0.18, 'sine', 0.07), 100); },
};
