// Bruitages de Game of Trône, entièrement calculés : prouts, ventouses, chocs et chasse d’eau.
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
  prout: (k) => pete(k), loin: (k) => pete(k, 0, 0.24), sec: () => { for (let i = 0; i < 3; i++) pete(0, i * 0.13, 0.22 - i * 0.05); note(300, { type: 'triangle', vol: 0.14, dur: 0.4, to: 90, dans: 0.35 }); },
  jet: () => { bruit(900, { vol: 0.2, dur: 0.18, to: 2600 }); }, colle: () => { note(210, { vol: 0.4, dur: 0.12, to: 620 }); bruit(700, { vol: 0.2, dur: 0.06 }); }, lache: () => { note(520, { vol: 0.3, dur: 0.1, to: 170 }); },
  assis: () => { [523, 784].forEach((f, i) => note(f, { type: 'triangle', vol: 0.18, dur: 0.22, dans: i * 0.08 })); note(180, { vol: 0.25, dur: 0.12, to: 90 }); },
  ejecte: () => { note(620, { vol: 0.35, dur: 0.14, to: 150 }); note(300, { type: 'triangle', vol: 0.22, dur: 0.5, to: 900, dans: 0.05 }); }, tombe: () => { bruit(400, { vol: 0.35, dur: 0.18, to: 150 }); },
  choc: () => { note(150, { vol: 0.45, dur: 0.16, to: 60 }); note(1900, { type: 'triangle', vol: 0.07, dur: 0.25 }); }, pousse: () => { note(92 + Math.random() * 18, { type: 'sawtooth', vol: 0.035, dur: 0.3, to: 130 }); },
  chasse: () => { note(900, { type: 'square', vol: 0.05, dur: 0.08 }); bruit(1400, { vol: 0.5, dur: 2.2, to: 300, q: 0.5, dans: 0.1 }); for (let i = 0; i < 6; i++) note(260 + i * 40, { vol: 0.14, dur: 0.16, to: 130, dans: 0.5 + i * 0.22 }); [523, 659, 784, 1047].forEach((f, i) => note(f, { type: 'triangle', vol: 0.2, dur: 0.5, dans: 0.3 + i * 0.12 })); },
};
const JOUES = habiller('trone', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
