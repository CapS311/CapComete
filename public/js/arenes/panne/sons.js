// Bruitages de L'ascenseur en panne, entièrement calculés : métal qui grince, câbles qui claquent, poids qui s'écrasent.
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
  grince: (k) => { note(240 + k * 160, { type: 'sawtooth', vol: 0.035 + k * 0.05, dur: 0.42, to: 170 + k * 60 }); note(610 + k * 330, { type: 'triangle', vol: 0.03 + k * 0.04, dur: 0.36, to: 480 + k * 90, dans: 0.03 }); bruit(1500, { vol: 0.03 + k * 0.05, dur: 0.3, to: 900, q: 6 }); },
  saccade: () => { bruit(260, { vol: 0.35, dur: 0.2, to: 110 }); note(95, { vol: 0.3, dur: 0.2, to: 55 }); bruit(1700, { vol: 0.08, dur: 0.16, to: 1000, q: 5 }); },
  ding: () => { [0, 0.22].forEach((d) => { note(1318, { vol: 0.24, dur: 0.9, dans: d }); note(2637, { vol: 0.09, dur: 0.6, dans: d }); }); }, alarme: () => { [0, 0.24, 0.48].forEach((d) => note(620, { type: 'square', vol: 0.05, dur: 0.2, to: 470, dans: d })); },
  lampe: () => { bruit(2200, { vol: 0.2, dur: 0.06 }); note(120, { type: 'square', vol: 0.06, dur: 0.3, to: 125, dans: 0.03 }); }, barres: () => { [0, 0.09, 0.2, 0.34].forEach((d, i) => { note(900 - i * 120, { type: 'triangle', vol: 0.13, dur: 0.25, to: 500 - i * 60, dans: d }); bruit(2600, { vol: 0.07, dur: 0.08, dans: d }); }); },
  lache: () => { note(1100, { type: 'sine', vol: 0.12, dur: 0.95, to: 260 }); bruit(1900, { vol: 0.13, dur: 0.07 }); }, boum: () => { bruit(210, { vol: 0.6, dur: 0.38, to: 70 }); note(88, { vol: 0.5, dur: 0.32, to: 38 }); note(420, { type: 'triangle', vol: 0.1, dur: 0.5, to: 390 }); },
  aplati: () => { note(760, { type: 'triangle', vol: 0.17, dur: 0.28, to: 170 }); bruit(520, { vol: 0.2, dur: 0.16, to: 200 }); }, plonge: () => { bruit(800, { vol: 0.12, dur: 0.18, to: 1700 }); },
  vise: () => { [0, 0.16, 0.32].forEach((d) => bruit(3400, { vol: 0.13, dur: 0.06, to: 2400, q: 3, dans: d })); note(880, { type: 'square', vol: 0.04, dur: 0.5, to: 930 }); }, coupe: () => { bruit(4200, { vol: 0.35, dur: 0.07 }); note(180, { type: 'sawtooth', vol: 0.2, dur: 0.6, to: 60 }); note(520, { type: 'triangle', vol: 0.2, dur: 0.5, to: 190 }); },
  repare: () => { [0, 0.07, 0.14, 0.21].forEach((d, i) => bruit(1300 + i * 260, { vol: 0.12, dur: 0.05, dans: d })); note(520, { type: 'triangle', vol: 0.14, dur: 0.22, to: 790, dans: 0.24 }); }, tombe: () => { note(980, { type: 'sine', vol: 0.18, dur: 1.0, to: 150 }); }, ressort: () => { note(170, { type: 'triangle', vol: 0.24, dur: 0.45, to: 720 }); },
  tic: (k) => { note(900 + k * 300, { type: 'square', vol: 0.045, dur: 0.05 }); }, fin: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.19, dur: 0.5, dans: 0.4 + i * 0.1 })); },
};
const JOUES = habiller('panne', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
