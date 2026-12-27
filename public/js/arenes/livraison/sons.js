// Bruitages de Livraison Express, entièrement calculés : cartons, portes, gong, ventilateur et explosions.
import { atelierSon, isMuted, habiller } from '../../audio.js';

const pret = () => { const s = atelierSon(); return s && !isMuted() ? s : null; };
function note(f, { type = 'sine', vol = 0.3, dur = 0.3, to = null, dans = 0 } = {}) {
  const s = pret(); if (!s) return; const { ctx } = s, t = ctx.currentTime + dans, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(s.master); o.start(t); o.stop(t + dur + 0.05);
}
function bruit(freq, { vol = 0.4, dur = 0.3, to = null, q = 0.8, dans = 0 } = {}) {
  const s = pret(); if (!s) return; const { ctx, noiseBuf } = s, t = ctx.currentTime + dans, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf; n.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); n.connect(f).connect(g).connect(s.master); n.start(t); n.stop(t + dur + 0.05);
}
const SONS = {
  bouton: () => { note(520, { type: 'square', vol: 0.06, dur: 0.07, to: 780 }); bruit(1500, { vol: 0.12, dur: 0.05 }); bruit(500, { vol: 0.16, dur: 0.2, to: 1100, dans: 0.05 }); }, refus: () => { note(190, { type: 'square', vol: 0.05, dur: 0.12, to: 140 }); },
  claque: () => { bruit(240, { vol: 0.3, dur: 0.16, to: 90 }); note(120, { vol: 0.2, dur: 0.12, to: 60 }); }, choc: () => { bruit(700, { vol: 0.34, dur: 0.16, to: 200 }); note(160, { type: 'triangle', vol: 0.25, dur: 0.18, to: 70 }); },
  casse: () => { [0, 0.05, 0.11].forEach((d, i) => bruit(1500 - i * 350, { vol: 0.2, dur: 0.12, to: 400, dans: d })); }, boum: () => { bruit(320, { vol: 0.55, dur: 0.5, to: 60 }); note(110, { vol: 0.45, dur: 0.35, to: 35 }); },
  tombe: () => { note(620, { type: 'triangle', vol: 0.12, dur: 0.22, to: 240 }); bruit(420, { vol: 0.24, dur: 0.12, to: 160, dans: 0.2 }); }, ramasse: () => { note(500, { type: 'triangle', vol: 0.13, dur: 0.09, to: 760 }); }, pose: () => { bruit(600, { vol: 0.18, dur: 0.08, to: 260 }); note(640, { type: 'triangle', vol: 0.14, dur: 0.12, dans: 0.05 }); note(860, { type: 'triangle', vol: 0.14, dur: 0.14, dans: 0.12 }); },
  saut: () => { note(300, { type: 'triangle', vol: 0.12, dur: 0.16, to: 620 }); }, passe: () => { bruit(900, { vol: 0.18, dur: 0.22, to: 2200 }); note(480, { type: 'triangle', vol: 0.14, dur: 0.2, to: 900 }); }, vent: () => { bruit(500, { vol: 0.42, dur: 1.2, to: 1500, q: 0.6 }); }, caisse: () => { note(220, { type: 'triangle', vol: 0.18, dur: 0.3, to: 420 }); bruit(300, { vol: 0.2, dur: 0.7, dans: 0.3 }); },
  charge: () => { [0, 0.07, 0.14].forEach((d, i) => bruit(520 + i * 120, { vol: 0.16, dur: 0.07, to: 220, dans: d })); }, livre: (k) => { [523, 659, 784, 1047].slice(0, 2 + (k > 2) + (k > 5)).forEach((f, i) => note(f, { type: 'triangle', vol: 0.17, dur: 0.2, dans: i * 0.07 })); }, dore: () => { [1047, 1319, 1568, 2093].forEach((f, i) => note(f, { vol: 0.09, dur: 0.25, dans: i * 0.06 })); },
  tapis: () => { note(330, { type: 'square', vol: 0.035, dur: 0.08 }); }, gong: () => { [98, 147, 196.5, 262, 331].forEach((f, i) => note(f, { vol: 0.26 / (1 + i * 0.6), dur: 2.2 - i * 0.25 })); bruit(900, { vol: 0.2, dur: 0.5, to: 300 }); },
  tic: (k) => { note(900 + k * 300, { type: 'square', vol: 0.045, dur: 0.05 }); }, fin: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.19, dur: 0.5, dans: 0.3 + i * 0.1 })); },
};
const JOUES = habiller('livraison', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
