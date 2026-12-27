// Bruitages de Pleine volée, entièrement calculés : le pélican, les frappes, les arrivées et la foule.
import { atelierSon, isMuted, habiller } from '../../audio.js';

let sortie = null, bus = null, vivants = [];
const pret = () => {
  const s = atelierSon(); if (!s || isMuted()) return null;
  if (bus !== s.ctx) { bus = s.ctx; const c = s.ctx.createDynamicsCompressor(); c.threshold.value = -12; c.ratio.value = 8; sortie = s.ctx.createGain(); sortie.gain.value = 0.85; sortie.connect(c).connect(s.master); }
  return s;
};
const garder = (n) => { vivants.push(n); n.onended = () => { vivants = vivants.filter((x) => x !== n); }; return n; };
export function silence() { for (const n of vivants.splice(0)) try { n.stop(); } catch { /* déjà fini */ } }
export function musique(v, dur = 0.6) { const s = atelierSon(); if (s) { s.music.gain.cancelScheduledValues(s.ctx.currentTime); s.music.gain.setTargetAtTime(0.3 * v, s.ctx.currentTime, dur / 3); } }
function note(f, { type = 'sine', vol = 0.3, dur = 0.3, to = null, dans = 0, att = 0.01 } = {}) {
  const s = pret(); if (!s) return; const { ctx } = s, t = ctx.currentTime + dans, o = garder(ctx.createOscillator()), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(sortie); o.start(t); o.stop(t + dur + 0.05);
}
function bruit(freq, { vol = 0.4, dur = 0.4, to = null, q = 0.8, dans = 0, att = 0.005, type = 'bandpass' } = {}) {
  const s = pret(); if (!s) return; const { ctx, noiseBuf } = s, t = ctx.currentTime + dans, n = garder(ctx.createBufferSource()), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf; n.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); n.connect(f).connect(g).connect(sortie); n.start(t); n.stop(t + dur + 0.05);
}
const SONS = {
  // Le pélican : il gonfle, hoquette, puis crache.
  gonfle: () => { note(150, { type: 'triangle', vol: 0.32, dur: 0.72, to: 420, att: 0.08 }); bruit(320, { vol: 0.3, dur: 0.7, to: 900, att: 0.3, q: 2 }); },
  hoquet: () => { note(330, { type: 'square', vol: 0.14, dur: 0.09, to: 700 }); note(720, { type: 'square', vol: 0.1, dur: 0.12, to: 300, dans: 0.09 }); },
  crache: () => { note(520, { vol: 0.45, dur: 0.2, to: 110 }); bruit(900, { vol: 0.7, dur: 0.18, to: 260 }); bruit(2400, { vol: 0.25, dur: 0.35, to: 700, dans: 0.04 }); },
  rebond: () => { note(170, { vol: 0.4, dur: 0.12, to: 80 }); bruit(500, { vol: 0.2, dur: 0.06 }); },
  // Les frappes
  frappe: (v = 1) => { note(190, { vol: 0.85 * v, dur: 0.13, to: 55 }); bruit(1300, { vol: 0.6 * v, dur: 0.06, to: 400 }); },
  canon: (v = 1) => { note(230, { vol: 1 * v, dur: 0.22, to: 42 }); bruit(1800, { vol: 0.8 * v, dur: 0.09, to: 300 }); bruit(700, { vol: 0.4 * v, dur: 0.6, to: 3000, att: 0.05, q: 1.5, dans: 0.05 }); },
  travers: (v = 1) => { note(260, { type: 'sawtooth', vol: 0.16 * v, dur: 0.12, to: 140 }); bruit(800, { vol: 0.4 * v, dur: 0.07 }); note(600, { vol: 0.16 * v, dur: 0.9, to: 1500, dans: 0.06, att: 0.1 }); },
  vide: (v = 1) => { bruit(700, { vol: 0.5 * v, dur: 0.22, to: 2600, att: 0.08, q: 2 }); note(140, { vol: 0.5 * v, dur: 0.18, to: 60, dans: 0.42 }); },
  // Les arrivées
  filet: (v = 1) => { bruit(3600, { vol: 0.35 * v, dur: 0.3, to: 1500 }); bruit(500, { vol: 0.4 * v, dur: 0.12 }); },
  poteau: (v = 1) => { for (const f of [610, 987, 1480]) note(f, { type: 'triangle', vol: 0.24 * v, dur: 0.8 }); bruit(1900, { vol: 0.4 * v, dur: 0.04 }); },
  tableau: () => { for (let i = 0; i < 6; i++) bruit(2500 + (i % 3) * 900, { vol: 0.3, dur: 0.05, dans: i * 0.07 }); note(95, { vol: 0.7, dur: 0.4, to: 45 }); note(900, { type: 'square', vol: 0.09, dur: 0.5, to: 90 }); },
  frites: () => { bruit(420, { vol: 0.7, dur: 0.25, to: 180 }); for (let i = 0; i < 9; i++) note(500 + (i * 137) % 500, { type: 'triangle', vol: 0.11, dur: 0.07, dans: 0.08 + i * 0.055 }); },
  pouet: () => { note(330, { type: 'sawtooth', vol: 0.2, dur: 0.14, to: 480 }); note(480, { type: 'sawtooth', vol: 0.2, dur: 0.26, to: 250, dans: 0.12 }); },
  toile: () => { note(120, { vol: 0.7, dur: 0.7, to: 210 }); note(180, { type: 'triangle', vol: 0.25, dur: 0.6, to: 90, dans: 0.05 }); },
  vitre: () => { note(150, { vol: 0.9, dur: 0.25, to: 50 }); bruit(1000, { vol: 0.6, dur: 0.1 }); },
  sifflet: (n = 1) => { for (let i = 0; i < n; i++) for (let k = 0; k < 7; k++) note(k % 2 ? 2350 : 2100, { type: 'square', vol: 0.055, dur: i === n - 1 && n > 1 ? 0.09 : 0.05, dans: i * 0.38 + k * (i === n - 1 && n > 1 ? 0.075 : 0.04) }); },
  // La foule
  foule: (v = 1) => { bruit(850, { vol: 0.42 * v, dur: 1.9, to: 1150, att: 0.18, q: 0.6 }); bruit(1700, { vol: 0.2 * v, dur: 1.5, att: 0.25, q: 0.7 }); for (let i = 0; i < 5; i++) note(300 + i * 62, { type: 'sawtooth', vol: 0.03 * v, dur: 1.2, to: 380 + i * 70, att: 0.2, dans: i * 0.03 }); },
  ouh: (v = 1) => { bruit(650, { vol: 0.35 * v, dur: 1.2, to: 260, att: 0.12, q: 0.8 }); for (let i = 0; i < 4; i++) note(330 - i * 30, { type: 'sawtooth', vol: 0.035 * v, dur: 0.9, to: 190 - i * 14, att: 0.1 }); },
  attente: () => bruit(560, { vol: 0.1, dur: 2.6, att: 1, q: 0.5 }),
  // Le jeu
  points: (n) => { [659, 784, 1047, 1319].slice(0, n + 1).forEach((f, i) => note(f, { type: 'triangle', vol: 0.24, dur: 0.22, dans: 0.05 + i * 0.075 })); },
  rate: () => { note(300, { type: 'sawtooth', vol: 0.11, dur: 0.18, to: 250, dans: 0.05 }); note(240, { type: 'sawtooth', vol: 0.11, dur: 0.32, to: 150, dans: 0.24 }); },
  or: () => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => note(f, { type: 'triangle', vol: 0.2, dur: 0.4, dans: i * 0.07 })); },
  fanfare: () => { for (const [d, f, l] of [[0, 392, 0.13], [0.14, 392, 0.13], [0.28, 523, 0.3], [0.6, 659, 0.13], [0.74, 784, 0.55]]) { note(f, { type: 'square', vol: 0.1, dur: l, dans: d }); note(f / 2, { type: 'triangle', vol: 0.2, dur: l, dans: d }); } },
  victoire: () => { for (const [d, f] of [[0, 523], [0.13, 523], [0.26, 523], [0.4, 698], [0.66, 880], [0.86, 784], [1, 880], [1.14, 1047]]) { note(f, { type: 'square', vol: 0.1, dur: 0.32, dans: d }); note(f / 2, { type: 'triangle', vol: 0.2, dur: 0.32, dans: d }); } },
};
export const sons = habiller('volee', SONS);
