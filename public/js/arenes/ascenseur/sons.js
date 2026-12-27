// Bruitages d'Ascenseur pour les gros gaz, entièrement calculés : prouts de papy, éventails, sonnette et coups de botte.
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
// Prout : une note grave hachée par un claquement rapide ; k : force, de 0 à 1.
function pete(k, dans = 0, vol = 0.6) {
  const s = pret(); if (!s) return; const { ctx } = s, t = ctx.currentTime + dans, d = 0.22 + k * 0.5 + Math.random() * 0.12, f0 = 105 + Math.random() * 45, o = ctx.createOscillator(), h = ctx.createOscillator(), hg = ctx.createGain(), a = ctx.createGain(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * 1.5, t + d * 0.3); o.frequency.exponentialRampToValueAtTime(f0 * 0.6, t + d);
  h.type = 'square'; h.frequency.setValueAtTime(46, t); h.frequency.linearRampToValueAtTime(24, t + d); hg.gain.value = 0.5; a.gain.value = 0.5; h.connect(hg).connect(a.gain); f.type = 'lowpass'; f.Q.value = 3; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1300, t + d * 0.3); f.frequency.exponentialRampToValueAtTime(300, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a).connect(f).connect(g).connect(s.master); for (const x of [o, h]) { x.start(t); x.stop(t + d + 0.05); }
}
const SONS = {
  gonfle: () => { note(150, { type: 'sawtooth', vol: 0.13, dur: 0.85, to: 420 }); }, saute: () => { note(300, { type: 'triangle', vol: 0.2, dur: 0.18, to: 640 }); }, beurk: () => { note(240, { type: 'square', vol: 0.09, dur: 0.3, to: 90 }); bruit(600, { vol: 0.2, dur: 0.2 }); },
  prout: (k) => pete(k, 0, 0.3 + k * 0.25), vent: () => { bruit(500, { vol: 0.26, dur: 0.2, to: 1500, q: 0.6 }); }, loin: () => { bruit(500, { vol: 0.07, dur: 0.18, to: 1300, q: 0.6 }); },
  ding: () => { note(1319, { vol: 0.32, dur: 1.1 }); note(1047, { vol: 0.28, dur: 1.3, dans: 0.28 }); bruit(300, { vol: 0.14, dur: 0.6, to: 500, dans: 0.15 }); }, renifle: () => { for (let i = 0; i < 3; i++) bruit(1800, { vol: 0.16, dur: 0.12, to: 3200, q: 2, dans: i * 0.17 }); },
  botte: () => { note(170, { vol: 0.6, dur: 0.18, to: 55 }); note(260, { type: 'triangle', vol: 0.25, dur: 0.6, to: 1100, dans: 0.05 }); bruit(900, { vol: 0.3, dur: 0.08 }); }, plouf: () => { bruit(700, { vol: 0.35, dur: 0.4, to: 200 }); note(130, { vol: 0.3, dur: 0.2, to: 70 }); },
  portes: () => { bruit(260, { vol: 0.16, dur: 0.4, to: 160 }); }, tic: (k) => { note(900 + k * 300, { type: 'square', vol: 0.045, dur: 0.05 }); }, touche: () => { note(210, { type: 'triangle', vol: 0.12, dur: 0.16, to: 130 }); },
  fin: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.19, dur: 0.5, dans: 0.2 + i * 0.1 })); bruit(1200, { vol: 0.1, dur: 1.8, to: 2600, q: 0.4 }); },
};
const JOUES = habiller('ascenseur', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
