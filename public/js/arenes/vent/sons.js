// Bruitages de Vent de face, entièrement calculés : crachats, impacts, vagues, mouettes, ronflements et souffle du vent en continu.
import { atelierSon, isMuted, habiller } from '../../audio.js';

let sortie = null, bus = null, vivants = [], souffle = null;
const pret = () => {
  const s = atelierSon(); if (!s || isMuted()) return null;
  if (bus !== s.ctx) { bus = s.ctx; souffle = null; const c = s.ctx.createDynamicsCompressor(); c.threshold.value = -12; c.ratio.value = 8; sortie = s.ctx.createGain(); sortie.gain.value = 0.85; sortie.connect(c).connect(s.master); }
  return s;
};
const garder = (n) => { vivants.push(n); n.onended = () => { vivants = vivants.filter((x) => x !== n); }; return n; };
export function silence() { for (const n of vivants.splice(0)) try { n.stop(); } catch { /* déjà fini */ } souffle = null; }
export function musique(v, dur = 0.6) { const s = atelierSon(); if (s) { s.music.gain.cancelScheduledValues(s.ctx.currentTime); s.music.gain.setTargetAtTime(0.3 * v, s.ctx.currentTime, dur / 3); } }
// Le vent s'entend tout le temps, plus fort et plus aigu quand il forcit.
export function vent(kmh) {
  const s = pret(); if (!s) { if (souffle) { silence(); } return; } const { ctx, noiseBuf } = s;
  if (!souffle) { const n = garder(ctx.createBufferSource()), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf; n.loop = true; f.type = 'bandpass'; f.Q.value = 1.6; g.gain.value = 0; n.connect(f).connect(g).connect(sortie); n.start(); souffle = { f, g }; }
  souffle.g.gain.setTargetAtTime(Math.min(0.42, 0.02 + (kmh / 60) ** 1.6 * 0.42), ctx.currentTime, 0.25); souffle.f.frequency.setTargetAtTime(260 + kmh * 13, ctx.currentTime, 0.3);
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
  crache: (v = 1) => { bruit(2600, { vol: 0.5 * v, dur: 0.05 }); bruit(1500, { vol: 0.55 * v, dur: 0.16, to: 4200, dans: 0.03 }); note(240, { type: 'triangle', vol: 0.22 * v, dur: 0.1, to: 700 }); },
  racle: () => { for (let i = 0; i < 7; i++) bruit(420 + i * 45, { vol: 0.5, dur: 0.06, dans: i * 0.065, q: 3 }); },
  splat: (v = 1) => { bruit(900, { vol: 0.75 * v, dur: 0.12, to: 260 }); bruit(3000, { vol: 0.3 * v, dur: 0.05 }); note(300, { vol: 0.35 * v, dur: 0.14, to: 90 }); for (let i = 0; i < 3; i++) note(700 + Math.random() * 500, { vol: 0.07 * v, dur: 0.06, dans: 0.1 + i * 0.06, to: 400 }); },
  tete: () => { for (let i = 0; i < 2; i++) note([784, 988, 1319][i], { type: 'triangle', vol: 0.3, dur: 0.25, dans: 0.06 + i * 0.09 }); },
  points: () => note(660, { type: 'triangle', vol: 0.2, dur: 0.14, to: 880 }),
  soi: () => { for (const [i, f] of [330, 294, 247].entries()) note(f, { type: 'sawtooth', vol: 0.12, dur: 0.18, dans: 0.1 + i * 0.15, to: f * 0.93 }); },
  sable: (v = 1) => { bruit(520, { vol: 0.25 * v, dur: 0.1, to: 220 }); note(170, { vol: 0.12 * v, dur: 0.07, to: 90 }); },
  rafale: () => { bruit(300, { vol: 0.9, dur: 1.5, to: 1300, att: 0.6, q: 1.8 }); note(520, { type: 'triangle', vol: 0.1, dur: 0.5, to: 940 }); },
  vague: (v = 1) => { bruit(420, { vol: 0.3 * v, dur: 2.6, to: 190, att: 1, type: 'lowpass' }); bruit(2700, { vol: 0.07 * v, dur: 2.2, att: 1.2 }); },
  mouette: (v = 1) => { for (let i = 0; i < 3; i++) { note(1150 - i * 60, { type: 'sawtooth', vol: 0.05 * v, dur: 0.24, dans: i * 0.29, to: 780, att: 0.05 }); note(1750 - i * 80, { vol: 0.07 * v, dur: 0.24, dans: i * 0.29, to: 1100, att: 0.05 }); } },
  ronfle: () => { for (let i = 0; i < 12; i++) bruit(170 + i * 6, { vol: 0.8, dur: 0.06, dans: i * 0.06, q: 2.5 }); note(900, { vol: 0.09, dur: 0.6, dans: 0.95, to: 520, att: 0.1 }); },
  hein: (i = 0) => { const f = [260, 340, 220, 300, 400, 240, 320, 280][i % 8]; note(f, { type: 'sawtooth', vol: 0.13, dur: 0.22, to: f * 1.6, dans: i * 0.07, att: 0.03 }); },
  guitare: () => [[0, 392], [0.2, 494], [0.4, 587], [0.7, 494], [0.9, 659], [1.2, 587], [1.6, 440], [1.8, 523], [2, 659], [2.3, 587], [2.6, 494], [2.9, 392]].forEach(([d, f]) => { note(f, { type: 'triangle', vol: 0.2, dur: 0.5, dans: d, att: 0.004 }); note(f * 2, { vol: 0.06, dur: 0.25, dans: d, att: 0.004 }); }),
  guerre: () => { for (const [i, f] of [196, 262, 330, 392].entries()) note(f, { type: 'square', vol: 0.12, dur: i === 3 ? 0.6 : 0.13, dans: i * 0.12 }); },
  victoire: () => { for (const [d, f] of [[0, 523], [0.12, 659], [0.24, 784], [0.42, 1047], [0.62, 784], [0.74, 1047]]) { note(f, { type: 'square', vol: 0.1, dur: 0.3, dans: d }); note(f / 2, { type: 'triangle', vol: 0.2, dur: 0.3, dans: d }); } },
  impact: () => { note(120, { vol: 0.9, dur: 0.8, to: 32 }); bruit(260, { vol: 0.7, dur: 0.5, type: 'lowpass' }); },
  rire: (n = 2) => { for (let v = 0; v < n; v++) { const b = [310, 420, 260, 520][v % 4]; for (let i = 0; i < 9; i++) { const f = b * (1.15 - (i % 5) * 0.06); note(f, { type: 'sawtooth', vol: 0.13, dur: 0.1, to: f * 0.8, dans: v * 0.1 + i * 0.14, att: 0.015 }); } } },
  fin: () => { note(98, { vol: 0.4, dur: 1.4 }); note(392, { type: 'square', vol: 0.12, dur: 0.16 }); note(523, { type: 'square', vol: 0.12, dur: 0.5, dans: 0.16 }); },
};
export const sons = habiller('vent', SONS);
