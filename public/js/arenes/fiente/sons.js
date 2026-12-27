// Bruitages de Fiente alors !, entièrement calculés : roucoulements, lâchers, éclaboussures, fil qui vibre et fanfare.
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
  lache: (k) => pete(k * 0.8, 0, 0.18 + k * 0.3), loin: (k) => pete(k * 0.5, 0, 0.07), splash: (k) => { bruit(900 - k * 400, { vol: 0.2 + k * 0.25, dur: 0.16 + k * 0.2, to: 220 }); note(150, { vol: 0.2 + k * 0.2, dur: 0.12, to: 70 }); }, floc: () => { bruit(700, { vol: 0.07, dur: 0.12, to: 260 }); },
  fil: () => { [98, 147, 196].forEach((f, i) => note(f, { type: 'sawtooth', vol: 0.07, dur: 0.6 - i * 0.12, to: f * 0.97 })); note(420, { type: 'triangle', vol: 0.14, dur: 0.3, to: 980 }); }, miam: () => { note(880, { type: 'triangle', vol: 0.12, dur: 0.06 }); note(1175, { type: 'triangle', vol: 0.12, dur: 0.08, dans: 0.06 }); },
  roucoule: () => { [0, 0.16, 0.32].forEach((d, i) => note(i === 1 ? 420 : 350, { type: 'triangle', vol: 0.12, dur: 0.15, to: i === 1 ? 380 : 330, dans: d })); }, vip: () => { [784, 988, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.16, dur: 0.2, dans: 0.08 + i * 0.07 })); }, pare: () => { note(300, { type: 'triangle', vol: 0.14, dur: 0.12, to: 480 }); },
  grogne: () => { note(110, { type: 'sawtooth', vol: 0.05, dur: 0.12, to: 150 }); }, pouet: (i) => { const f = [262, 330, 392, 330, 262, 392, 523, 392][i % 8]; note(f, { type: 'square', vol: 0.022, dur: 0.16 }); if (i % 2) bruit(160, { vol: 0.07, dur: 0.07 }); }, tic: (k) => { note(900 + k * 300, { type: 'square', vol: 0.045, dur: 0.05 }); },
  fin: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.19, dur: 0.5, dans: 0.2 + i * 0.1 })); },
};
const JOUES = habiller('fiente', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
