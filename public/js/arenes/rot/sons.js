// Bruitages de Rot de Janeiro, entièrement calculés : rots, soda, tambour et chapeaux.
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
// Rot : une note grave et granuleuse, hachée par un tremblement ; k : force, de 0 à 1.
function rote(k, dans = 0) {
  const s = pret(); if (!s) return; const { ctx } = s, t = ctx.currentTime + dans, d = 0.28 + k * 0.75, o = ctx.createOscillator(), h = ctx.createOscillator(), hg = ctx.createGain(), a = ctx.createGain(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(130 - k * 45, t); o.frequency.linearRampToValueAtTime(165 - k * 45, t + d * 0.25); o.frequency.exponentialRampToValueAtTime(58, t + d);
  h.type = 'square'; h.frequency.setValueAtTime(31, t); h.frequency.linearRampToValueAtTime(17, t + d); hg.gain.value = 0.45; a.gain.value = 0.55; h.connect(hg).connect(a.gain); f.type = 'bandpass'; f.Q.value = 1.6; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(900, t + d * 0.3); f.frequency.exponentialRampToValueAtTime(260, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.35 + k * 0.45, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a).connect(f).connect(g).connect(s.master); for (const x of [o, h]) { x.start(t); x.stop(t + d + 0.05); }
}
const SONS = {
  boum: () => { note(120, { vol: 0.75, dur: 0.38, to: 42 }); bruit(180, { vol: 0.4, dur: 0.12, to: 80 }); },
  samba: (i) => { bruit(i % 4 === 2 ? 5200 : 7600, { vol: i % 2 ? 0.05 : 0.09, dur: 0.05 }); if ([0, 3, 6].includes(i % 8)) note(i % 8 === 3 ? 980 : 720, { type: 'square', vol: 0.025, dur: 0.07 }); }, // petites percussions entre deux coups
  gloup: (k) => { note(240 + k * 260, { vol: 0.13, dur: 0.09, to: 380 + k * 420 }); },
  rot: (k) => rote(k), loin: (k) => { note(110 - k * 30, { type: 'sawtooth', vol: 0.05, dur: 0.2 + k * 0.3, to: 60 }); },
  chapeau: (i) => { bruit(1500, { vol: 0.14, dur: 0.14, to: 3200 }); note(660 * 1.122 ** Math.min(8, i * 2), { type: 'triangle', vol: 0.16, dur: 0.2, dans: 0.04 }); },
  or: () => { [1047, 1319, 1568, 2093].forEach((f, i) => note(f, { type: 'triangle', vol: 0.16, dur: 0.45, dans: i * 0.06 })); },
  double: () => { [784, 1175].forEach((f, i) => note(f, { type: 'square', vol: 0.05, dur: 0.14, dans: i * 0.06 })); },
  hoquet: () => { for (let i = 0; i < 3; i++) note(330, { type: 'triangle', vol: 0.26, dur: 0.1, to: 760, dans: i * 0.45 }); },
  touche: () => { bruit(600, { vol: 0.4, dur: 0.2, to: 200 }); note(420, { type: 'triangle', vol: 0.2, dur: 0.4, to: 140 }); },
  fin: () => { [523, 659, 784, 1047].forEach((f, i) => note(f, { type: 'triangle', vol: 0.2, dur: 0.45, dans: i * 0.1 })); rote(1, 0.85); },
};
const JOUES = habiller('rot', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
