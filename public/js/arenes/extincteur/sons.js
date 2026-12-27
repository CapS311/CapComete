// Bruitages d'Extincteur Express, entièrement calculés.
import { atelierSon, isMuted, habiller } from '../../audio.js';

let sortie = null, bus = null, vivants = [], jetSon = null;
const pret = () => {
  const s = atelierSon(); if (!s || isMuted()) return null;
  if (bus !== s.ctx) { bus = s.ctx; jetSon = null; const c = s.ctx.createDynamicsCompressor(); c.threshold.value = -12; c.ratio.value = 8; sortie = s.ctx.createGain(); sortie.gain.value = 0.85; sortie.connect(c).connect(s.master); }
  return s;
};
const garder = (n) => { vivants.push(n); n.onended = () => { vivants = vivants.filter((x) => x !== n); }; return n; };
export function silence() { for (const n of vivants.splice(0)) try { n.stop(); } catch { /* déjà fini */ } jetSon = null; }
export function musique(v, dur = 0.6) { const s = atelierSon(); if (s) { s.music.gain.cancelScheduledValues(s.ctx.currentTime); s.music.gain.setTargetAtTime(0.3 * v, s.ctx.currentTime, dur / 3); } }
// L'air qui siffle, selon la vitesse (0 à 1) : un seul son continu.
export function siffle(k) {
  const s = pret(); if (!s) { if (jetSon) silence(); return; } const { ctx, noiseBuf } = s; if (!jetSon) { if (k < 0.02) return; const n = garder(ctx.createBufferSource()), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf; n.loop = true; f.type = 'bandpass'; f.Q.value = 1.1; g.gain.value = 0; n.connect(f).connect(g).connect(sortie); n.start(); jetSon = { f, g }; }
  jetSon.g.gain.setTargetAtTime(0.3 * k ** 1.4, ctx.currentTime, 0.1); jetSon.f.frequency.setTargetAtTime(400 + 1500 * k, ctx.currentTime, 0.1);
}
function note(f, { type = 'sine', vol = 0.3, dur = 0.3, to = null, dans = 0, att = 0.01 } = {}) {
  const s = pret(); if (!s) return; const { ctx } = s, t = ctx.currentTime + dans, o = garder(ctx.createOscillator()), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(sortie); o.start(t); o.stop(t + dur + 0.05);
}
function bruit(freq, { vol = 0.4, dur = 0.4, to = null, q = 0.8, dans = 0, att = 0.005, type = 'bandpass' } = {}) {
  const s = pret(); if (!s) return; const { ctx, noiseBuf } = s, t = ctx.currentTime + dans, n = garder(ctx.createBufferSource()), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf; n.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); n.connect(f).connect(g).connect(sortie); n.start(t); n.stop(t + dur + 0.05);
}
const SONS = {
  secoue: (v = 1, c = 0) => { bruit(700 + c * 900, { vol: 0.3 * v, dur: 0.07, q: 2 }); note(150 + c * 260, { type: 'triangle', vol: 0.22 * v, dur: 0.08, to: 110 + c * 200 }); },
  grince: () => note(180, { type: 'sawtooth', vol: 0.1, dur: 0.9, to: 620, att: 0.2 }),
  boum: (v = 1) => { note(130, { vol: 0.95 * v, dur: 0.9, to: 30 }); bruit(400, { vol: 0.9 * v, dur: 0.7, type: 'lowpass', to: 90 }); bruit(2400, { vol: 0.55 * v, dur: 1.4, to: 700 }); },
  jet: (v = 1, dur = 1) => bruit(2600, { vol: 0.5 * v, dur, to: 900, att: 0.02 }),
  rebond: (q) => { if (q === 2) { for (const [i, f] of [660, 880, 1320].entries()) note(f, { type: 'triangle', vol: 0.24, dur: 0.2, dans: i * 0.05 }); } note([110, 190, 250][q], { type: 'triangle', vol: 0.5, dur: 0.24, to: [60, 480, 760][q] }); bruit([260, 500, 700][q], { vol: 0.4, dur: 0.1 }); },
  boing: () => { note(170, { type: 'triangle', vol: 0.5, dur: 0.5, to: 900 }); for (let i = 0; i < 5; i++) note(420 + i * 90, { vol: 0.13, dur: 0.08, dans: 0.08 + i * 0.07, to: 300 }); },
  choc: () => { note(90, { vol: 0.8, dur: 0.35, to: 40 }); bruit(1300, { vol: 0.7, dur: 0.28, to: 300 }); for (let i = 0; i < 4; i++) note(900 + Math.random() * 1400, { type: 'square', vol: 0.06, dur: 0.09, dans: 0.05 + i * 0.06 }); },
  bong: () => { note(330, { type: 'square', vol: 0.18, dur: 0.9, to: 318 }); note(827, { vol: 0.26, dur: 1.1 }); note(1390, { vol: 0.12, dur: 0.7 }); },
  klaxon: (v = 1) => { for (const d of [0, 0.18]) { note(392, { type: 'square', vol: 0.09 * v, dur: 0.13, dans: d }); note(494, { type: 'square', vol: 0.09 * v, dur: 0.13, dans: d }); } },
  glisse: () => { bruit(1900, { vol: 0.3, dur: 1.2, to: 700, q: 3 }); note(900, { type: 'sawtooth', vol: 0.05, dur: 0.9, to: 420 }); },
  plouf: () => { bruit(700, { vol: 0.8, dur: 0.6, to: 240 }); for (let i = 0; i < 5; i++) note(500 + Math.random() * 600, { vol: 0.08, dur: 0.08, dans: 0.15 + i * 0.07, to: 900 }); },
  benne: () => { note(140, { type: 'square', vol: 0.25, dur: 0.4, to: 90 }); bruit(900, { vol: 0.6, dur: 0.3, to: 200 }); note(300, { type: 'sawtooth', vol: 0.1, dur: 0.5, to: 150, dans: 0.3 }); },
  tada: () => { for (const [d, f] of [[0, 523], [0.1, 659], [0.2, 784], [0.34, 1047]]) note(f, { type: 'square', vol: 0.1, dur: 0.3, dans: d }); },
  cri: (i = 0, v = 1) => { const f = [420, 520, 380, 560, 600, 400, 480, 540][i % 8]; note(f, { type: 'sawtooth', vol: 0.12 * v, dur: 0.7, to: f * 1.7, att: 0.04 }); },
  feu: () => { bruit(500, { vol: 0.4, dur: 1.5, att: 0.4, type: 'lowpass' }); for (let i = 0; i < 9; i++) bruit(2600, { vol: 0.2, dur: 0.03, dans: Math.random() * 1.4 }); },
  pfft: () => { bruit(1800, { vol: 0.25, dur: 0.4, to: 500 }); note(260, { type: 'sawtooth', vol: 0.08, dur: 0.4, to: 90, dans: 0.05 }); },
  ascenseur: () => [[0, 392], [0.25, 494], [0.5, 587], [0.75, 494], [1, 440], [1.25, 523], [1.5, 659], [1.75, 523], [2, 392], [2.25, 494], [2.5, 587]].forEach(([d, f]) => note(f, { type: 'triangle', vol: 0.18, dur: 0.35, dans: d })),
  choeur: (dur = 4) => [262, 330, 392, 523].forEach((f, i) => note(f, { type: 'triangle', vol: 0.13, dur: dur, att: 0.8, dans: i * 0.15, to: f * 1.002 })),
  chute: (dur = 2) => { note(1500, { vol: 0.16, dur, to: 180 }); bruit(900, { vol: 0.5, dur, to: 2600, att: dur * 0.7 }); },
  victoire: () => { for (const [d, f] of [[0, 523], [0.12, 659], [0.24, 784], [0.42, 1047], [0.62, 784], [0.74, 1047], [0.98, 1319]]) { note(f, { type: 'square', vol: 0.1, dur: 0.32, dans: d }); note(f / 2, { type: 'triangle', vol: 0.2, dur: 0.32, dans: d }); } },
  rire: () => { for (let v = 0; v < 3; v++) { const b = [310, 420, 260][v]; for (let i = 0; i < 9; i++) { const f = b * (1.15 - (i % 5) * 0.06); note(f, { type: 'sawtooth', vol: 0.11, dur: 0.1, to: f * 0.8, dans: v * 0.1 + i * 0.14, att: 0.015 }); } } },
};
export const sons = habiller('extincteur', SONS);
