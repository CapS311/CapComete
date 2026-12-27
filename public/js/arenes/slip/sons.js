// Bruitages de Ça va partir en slip, entièrement calculés : élastique, envol, parachute, chocs et atterrissages.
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
  grince: (k) => { note(150 + k * 330, { type: 'sawtooth', vol: 0.05, dur: 0.09, to: 190 + k * 420 }); }, // l'élastique qui se tend, de plus en plus aigu
  pret: () => { note(660, { type: 'triangle', vol: 0.16, dur: 0.12, to: 880 }); },
  craque: () => { bruit(2200, { vol: 0.6, dur: 0.09 }); note(700, { type: 'square', vol: 0.12, dur: 0.35, to: 90 }); bruit(500, { vol: 0.5, dur: 0.12, dans: 0.22 }); },
  envol: () => { for (let i = 0; i < 5; i++) note(120 + i * 15, { type: 'triangle', vol: 0.32, dur: 0.12, to: 260, dans: i * 0.055 }); bruit(500, { vol: 0.5, dur: 0.7, to: 2400, dans: 0.05 }); note(330, { vol: 0.2, dur: 0.9, to: 1300, dans: 0.05 }); },
  toile: () => { bruit(260, { vol: 0.5, dur: 0.22, to: 900, q: 1.2 }); note(180, { type: 'triangle', vol: 0.25, dur: 0.2, to: 420 }); },
  choc: () => { note(240, { type: 'square', vol: 0.14, dur: 0.16, to: 90 }); bruit(900, { vol: 0.5, dur: 0.12 }); note(980, { vol: 0.12, dur: 0.4, to: 700, dans: 0.05 }); },
  plouf: () => { bruit(260, { vol: 0.5, dur: 0.18, to: 90 }); note(150, { type: 'triangle', vol: 0.35, dur: 0.2, to: 60 }); },
  mur: () => { bruit(400, { vol: 0.6, dur: 0.12 }); note(300, { vol: 0.2, dur: 0.9, to: 120, dans: 0.12 }); },
  panier: () => { bruit(700, { vol: 0.35, dur: 0.25, to: 300 }); note(784, { type: 'triangle', vol: 0.2, dur: 0.25, dans: 0.05 }); },
  drap: () => { bruit(1200, { vol: 0.4, dur: 0.35, to: 400 }); [659, 880].forEach((f, i) => note(f, { type: 'triangle', vol: 0.18, dur: 0.25, dans: 0.05 + i * 0.07 })); },
  bain: () => { bruit(800, { vol: 0.5, dur: 0.6, to: 250 }); for (let i = 0; i < 7; i++) note(500 + ((i * 7) % 5) * 130, { vol: 0.1, dur: 0.09, to: 1100, dans: 0.1 + i * 0.06 }); [659, 784, 988].forEach((f, i) => note(f, { type: 'triangle', vol: 0.16, dur: 0.3, dans: 0.05 + i * 0.07 })); },
  or: () => { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => note(f, { type: 'triangle', vol: 0.17, dur: 0.55, dans: i * 0.06 })); },
  fin: () => { [523, 659, 784, 1047].forEach((f, i) => note(f, { type: 'triangle', vol: 0.2, dur: 0.5, dans: i * 0.11 })); bruit(400, { vol: 0.35, dur: 1.1, to: 2000, dans: 0.3 }); },
};
const JOUES = habiller('slip', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
