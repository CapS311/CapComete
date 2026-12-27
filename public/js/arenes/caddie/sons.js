// Bruitages de Caddie qui rit, entièrement calculés : roulettes, roue qui couine, mamies, conserves et tonnerre.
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
  roule: (k) => { bruit(420 + k * 500, { vol: 0.05 + k * 0.07, dur: 0.07, q: 1.4 }); if (Math.random() < 0.4) note(1500 + Math.random() * 1500, { type: 'square', vol: 0.006 + k * 0.008, dur: 0.03 }); }, // le panier qui tremble
  couine: (k) => { note(1250 + k * 420, { vol: 0.035 + k * 0.03, dur: 0.1, to: 1750 + k * 500 }); }, elan: () => { bruit(300, { vol: 0.3, dur: 0.5, to: 1200 }); note(220, { type: 'triangle', vol: 0.2, dur: 0.35, to: 520 }); },
  pied: () => { bruit(900, { vol: 0.35, dur: 0.07, to: 300 }); [1900, 2500].forEach((f, i) => note(f, { type: 'triangle', vol: 0.13, dur: 0.25, dans: i * 0.03 })); }, plot: () => { note(520, { type: 'triangle', vol: 0.2, dur: 0.18, to: 180 }); bruit(600, { vol: 0.25, dur: 0.09, to: 200 }); },
  mamie: () => { bruit(500, { vol: 0.4, dur: 0.12, to: 150 }); [640, 820, 600, 760].forEach((f, i) => note(f, { type: 'sawtooth', vol: 0.05, dur: 0.1, to: f * 1.15, dans: 0.1 + i * 0.1 })); }, flaque: () => { bruit(1400, { vol: 0.25, dur: 0.4, to: 500, q: 0.5 }); note(300, { vol: 0.14, dur: 0.4, to: 900 }); },
  dos: () => { note(110, { vol: 0.35, dur: 0.15, to: 60 }); note(300, { type: 'triangle', vol: 0.16, dur: 0.4, to: 800, dans: 0.05 }); }, retombe: () => { bruit(260, { vol: 0.4, dur: 0.14, to: 90 }); [2100, 2700, 1800].forEach((f, i) => note(f, { type: 'square', vol: 0.02, dur: 0.05, dans: i * 0.035 })); },
  bord: () => { bruit(320, { vol: 0.4, dur: 0.15, to: 100 }); for (let i = 0; i < 3; i++) { note(880, { type: 'square', vol: 0.03, dur: 0.12, dans: 0.15 + i * 0.3 }); note(660, { type: 'square', vol: 0.03, dur: 0.12, dans: 0.3 + i * 0.3 }); } }, // l'alarme de la voiture
  choc: () => { bruit(240, { vol: 0.65, dur: 0.5, to: 60 }); note(120, { vol: 0.45, dur: 0.3, to: 38 }); for (let i = 0; i < 12; i++) { bruit(1200 + Math.random() * 1800, { vol: 0.13, dur: 0.06, to: 500, dans: 0.12 + i * 0.07 + Math.random() * 0.05 }); note(700 + Math.random() * 1300, { type: 'triangle', vol: 0.05, dur: 0.08, dans: 0.14 + i * 0.08 }); } },
  gagne: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.19, dur: 0.45, dans: i * 0.09 })); }, rate: () => { bruit(180, { vol: 0.6, dur: 0.8, to: 50 }); note(1600, { type: 'sawtooth', vol: 0.09, dur: 0.25, to: 90 }); [330, 294, 262, 196].forEach((f, i) => note(f, { type: 'triangle', vol: 0.15, dur: 0.3, dans: 0.5 + i * 0.2 })); },
  dingdong: () => { note(784, { vol: 0.2, dur: 0.5 }); note(622, { vol: 0.2, dur: 0.7, dans: 0.35 }); }, envol: () => { for (let i = 0; i < 5; i++) bruit(1500, { vol: 0.07, dur: 0.05, to: 900, dans: i * 0.07 }); },
};
const JOUES = habiller('caddie', SONS);
export const son = (nom, k = 0) => JOUES[nom]?.(k);
