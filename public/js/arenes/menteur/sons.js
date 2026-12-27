// Bruitages de Menteur !, entièrement calculés : métal, pièces, panneau, mèche et explosion.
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
const metal = (f, vol, dans = 0) => { [1, 2.76, 5.4].forEach((k, i) => note(f * k, { type: i ? 'sine' : 'triangle', vol: vol / (1 + i * 1.6), dur: 0.7 - i * 0.18, dans })); bruit(1800, { vol: vol * 0.7, dur: 0.07, dans }); };
const SONS = {
  porte: () => { bruit(180, { vol: 0.45, dur: 1.1, to: 420, q: 0.6 }); note(58, { type: 'sawtooth', vol: 0.12, dur: 1.0, to: 84 }); metal(130, 0.2); }, clac: () => { metal(150 + Math.random() * 40, 0.3); note(80, { vol: 0.5, dur: 0.2, to: 42 }); },
  maitre: () => { [392, 523, 659].forEach((f, i) => note(f, { type: 'triangle', vol: 0.18, dur: 0.25, dans: i * 0.08 })); }, saut: () => { note(240, { vol: 0.18, dur: 0.22, to: 620 }); },
  ici: () => { note(300, { type: 'triangle', vol: 0.3, dur: 0.12, to: 170 }); bruit(900, { vol: 0.25, dur: 0.06 }); }, cri: () => { [880, 1175].forEach((f, i) => note(f, { type: 'square', vol: 0.06, dur: 0.1, dans: i * 0.09 })); },
  ouvert: () => { note(988, { type: 'triangle', vol: 0.28, dur: 0.4 }); bruit(1200, { vol: 0.25, dur: 0.25, to: 400 }); }, tic: () => { note(1300, { type: 'triangle', vol: 0.18, dur: 0.06 }); }, meche: () => { bruit(5200, { vol: 0.05, dur: 0.16, q: 2 }); },
  elan: () => { bruit(700, { vol: 0.22, dur: 0.16, to: 1900 }); }, pousse: () => { note(170, { vol: 0.4, dur: 0.14, to: 70 }); bruit(500, { vol: 0.3, dur: 0.1, to: 200 }); },
  ferme: () => { metal(190, 0.3); for (let i = 0; i < 7; i++) note(105, { type: 'square', vol: 0.05 + i * 0.008, dur: 0.05, dans: 0.12 + i * 0.065 }); },
  boum: () => { bruit(260, { vol: 0.9, dur: 0.9, to: 60, q: 0.4 }); note(120, { vol: 0.7, dur: 0.6, to: 32 }); note(900, { type: 'triangle', vol: 0.1, dur: 0.7, to: 200, dans: 0.15 }); }, rate: () => { bruit(3200, { vol: 0.3, dur: 0.7, to: 500 }); [392, 370, 349, 294].forEach((f, i) => note(f, { type: 'sawtooth', vol: 0.07, dur: i === 3 ? 0.5 : 0.17, dans: 0.15 + i * 0.18 })); },
  pieces: () => { for (let i = 0; i < 7; i++) note(1500 + Math.random() * 1300, { type: 'triangle', vol: 0.09, dur: 0.16, dans: i * 0.05 }); },
  tresor: () => { for (let i = 0; i < 34; i++) note(1400 + Math.random() * 1600, { type: 'triangle', vol: 0.06, dur: 0.16, dans: i * 0.07 }); [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.2, dur: 0.5, dans: i * 0.11 })); }, suie: () => { bruit(300, { vol: 0.45, dur: 0.5, to: 90 }); note(500, { vol: 0.15, dur: 0.4, to: 150, dans: 0.1 }); },
};
const JOUES = habiller('menteur', SONS);
export const son = (nom) => JOUES[nom]?.();
