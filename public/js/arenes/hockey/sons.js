// Bruitages de Palets givrés, entièrement calculés : crosses, bandes, patins, sifflet, corne de but et foule de manchots.
import { atelierSon, isMuted, habiller } from '../../audio.js';

let sortie = null, bus = null, vivants = [];
const pret = () => {
  const s = atelierSon(); if (!s || isMuted()) return null;
  if (bus !== s.ctx) { bus = s.ctx; const c = s.ctx.createDynamicsCompressor(); c.threshold.value = -12; c.ratio.value = 8; sortie = s.ctx.createGain(); sortie.gain.value = 0.8; sortie.connect(c).connect(s.master); }
  return s;
};
const garder = (n) => { vivants.push(n); n.onended = () => { vivants = vivants.filter((x) => x !== n); }; return n; };
export function silence() { for (const n of vivants.splice(0)) try { n.stop(); } catch { /* déjà fini */ } }
export function musique(v, dur = 0.6) { const s = atelierSon(); if (s) { s.music.gain.cancelScheduledValues(s.ctx.currentTime); s.music.gain.setTargetAtTime(0.3 * v, s.ctx.currentTime, dur / 3); } }
function note(f, { type = 'sine', vol = 0.3, dur = 0.3, to = null, dans = 0, att = 0.005 } = {}) {
  const s = pret(); if (!s) return; const { ctx } = s, t = ctx.currentTime + dans, o = garder(ctx.createOscillator()), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(sortie); o.start(t); o.stop(t + dur + 0.05);
}
function bruit(freq, { vol = 0.4, dur = 0.4, to = null, q = 0.8, dans = 0, att = 0.004, type = 'bandpass' } = {}) {
  const s = pret(); if (!s) return; const { ctx, noiseBuf } = s, t = ctx.currentTime + dans, n = garder(ctx.createBufferSource()), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf; n.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); n.connect(f).connect(g).connect(sortie); n.start(t); n.stop(t + dur + 0.05);
}
const cri = (f, dans, vol = 0.07) => note(f, { type: 'sawtooth', vol, dur: 0.16, to: f * 1.35, dans, att: 0.03 });
const SONS = {
  tir: (v) => { bruit(1900, { vol: 0.4 + v * 0.5, dur: 0.06 }); note(310 - v * 90, { type: 'triangle', vol: 0.4 + v * 0.3, dur: 0.12, to: 110 }); if (v > 0.6) bruit(700, { vol: 0.4, dur: 0.3, to: 2600, dans: 0.02 }); },
  passe: () => { bruit(1500, { vol: 0.28, dur: 0.05 }); note(420, { type: 'triangle', vol: 0.22, dur: 0.08, to: 240 }); },
  arret: () => { bruit(420, { vol: 0.8, dur: 0.12 }); note(170, { vol: 0.5, dur: 0.16, to: 70 }); cri(420, 0.08, 0.12); cri(520, 0.2, 0.1); },
  bande: () => { bruit(300, { vol: 0.55, dur: 0.1, type: 'lowpass' }); note(140, { vol: 0.3, dur: 0.1, to: 80 }); },
  poteau: () => { for (const [f, v] of [[1180, 0.25], [1790, 0.14], [2630, 0.08]]) note(f, { vol: v, dur: 0.55 }); },
  vole: () => { bruit(2300, { vol: 0.3, dur: 0.05 }); note(520, { type: 'triangle', vol: 0.18, dur: 0.1, to: 760 }); },
  appel: () => { for (const d of [0, 0.11]) bruit(1700, { vol: 0.35, dur: 0.045, dans: d }); },
  sifflet: () => { for (let i = 0; i < 12; i++) note(2350 + (i % 2) * 190, { type: 'triangle', vol: 0.13, dur: 0.05, dans: i * 0.035 }); },
  frein: () => bruit(5200, { vol: 0.1, dur: 0.16, to: 2800 }),
  corne: () => { for (const f of [185, 233, 277]) note(f, { type: 'sawtooth', vol: 0.13, dur: 1.5, att: 0.06 }); },
  foule: (v = 1) => { bruit(900, { vol: 0.35 * v, dur: 1.9, to: 1500, att: 0.25, q: 0.5 }); for (let i = 0; i < 14; i++) cri(330 + Math.random() * 380, 0.1 + Math.random() * 1.2, 0.05 * v); },
  oh: () => { bruit(700, { vol: 0.22, dur: 0.8, to: 380, att: 0.12, q: 0.6 }); for (let i = 0; i < 5; i++) note(420 + i * 40, { type: 'sawtooth', vol: 0.03, dur: 0.5, to: 280, dans: i * 0.03, att: 0.08 }); },
  victoire: () => { for (const [d, f] of [[0, 523], [0.12, 659], [0.24, 784], [0.42, 1047], [0.62, 784], [0.74, 1047], [0.98, 1319]]) { note(f, { type: 'square', vol: 0.1, dur: 0.32, dans: d }); note(f / 2, { type: 'triangle', vol: 0.2, dur: 0.32, dans: d }); } },
  orgue: () => { for (const [d, f] of [[0, 392], [0.18, 523], [0.36, 659], [0.54, 784], [0.9, 659], [1.08, 784]]) for (const k of [1, 2]) note(f * k, { type: 'triangle', vol: 0.16 / k, dur: 0.3, dans: d }); },
};
export const sons = habiller('hockey', SONS);
