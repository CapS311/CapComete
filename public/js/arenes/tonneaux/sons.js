// Bruitages du Fût du hasard, entièrement calculés : bois, glissades, sauts, roulement de tambour, ressort et rire du poulpe.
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
  sort: (k) => note(420 + k * 90, { type: 'triangle', vol: 0.16, dur: 0.22, to: 700 + k * 130 }), bois: (k) => { note(190 + k * 14, { type: 'triangle', vol: 0.34, dur: 0.13, to: 80 }); bruit(480, { vol: 0.24, dur: 0.07, to: 200 }); },
  glisse: (k) => bruit(500 + k * 350, { vol: 0.13 + k * 0.05, dur: 0.36 - k * 0.12, to: 1100 + k * 400, q: 1.1 }), saute: (k) => { note(260, { vol: 0.17, dur: 0.3 - k * 0.08, to: 760 + k * 120 }); bruit(900, { vol: 0.08, dur: 0.25, to: 2200 }); }, feinte: () => { note(520, { type: 'triangle', vol: 0.13, dur: 0.14, to: 380 }); note(520, { type: 'triangle', vol: 0.13, dur: 0.14, to: 380, dans: 0.2 }); },
  toc: () => { [0, 0.11].forEach((d) => note(240, { type: 'triangle', vol: 0.25, dur: 0.08, to: 150, dans: d })); }, gronde: () => [230, 190].forEach((f, i) => note(f, { type: 'sawtooth', vol: 0.05, dur: 0.14, to: f * 0.8, dans: 0.16 + i * 0.13 })),
  stop: () => { [784, 988, 1175].forEach((f, i) => note(f, { type: 'triangle', vol: 0.18, dur: 0.3, dans: i * 0.07 })); }, tic: () => note(1050, { type: 'square', vol: 0.03, dur: 0.04 }),
  tambour: () => { for (let i = 0; i < 20; i++) bruit(210, { vol: 0.08 + i * 0.011, dur: 0.06, to: 120, dans: i * 0.052 }); }, choisi: () => { note(330, { type: 'triangle', vol: 0.25, dur: 0.12, to: 660 }); bruit(600, { vol: 0.25, dur: 0.08, to: 250 }); },
  gagne: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.19, dur: 0.45, dans: i * 0.09 })); },
  doigt: () => { note(110, { vol: 0.4, dur: 0.7, to: 420 }); for (let i = 0; i < 6; i++) note(300 + (i % 2) * 130, { type: 'triangle', vol: 0.15 - i * 0.02, dur: 0.12, dans: 0.08 + i * 0.08 }); [311, 294, 277].forEach((f, i) => note(f, { type: 'sawtooth', vol: 0.08, dur: 0.26, to: f * 0.94, dans: 0.55 + i * 0.27 })); note(262, { type: 'sawtooth', vol: 0.09, dur: 0.95, to: 215, dans: 1.36 }); }, // boïng, puis le trombone qui se moque
  rire: () => { for (let i = 0; i < 7; i++) note(300 - i * 13, { type: 'sawtooth', vol: 0.07, dur: 0.11, to: 215 - i * 8, dans: i * 0.15 }); }, plouf: () => { bruit(800, { vol: 0.3, dur: 0.6, to: 250, q: 0.5 }); note(140, { vol: 0.25, dur: 0.4, to: 480 }); },
};
const JOUES = habiller('tonneaux', SONS);
export const son = (nom, k = 0) => JOUES[nom]?.(k);
