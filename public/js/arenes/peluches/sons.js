// Bruitages de La machine à pince, entièrement calculés : chaîne, moteur, pièce, chocs, explosion et tickets.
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
const tic = (dans, f = 2600, vol = 0.12) => { note(f, { type: 'square', vol: vol * 0.35, dur: 0.025, to: f * 0.6, dans }); bruit(f * 1.3, { vol, dur: 0.03, q: 3, dans }); }; // un maillon qui passe
const metal = (f, vol, dur, dans = 0) => { for (const [k, v] of [[1, 1], [2.76, 0.5], [5.4, 0.25]]) note(f * k, { type: 'triangle', vol: vol * v, dur: dur / Math.sqrt(k), dans }); };
const SONS = {
  chaine: () => { for (let i = 0; i < 9; i++) tic(i * 0.06, 2300 + (i % 2) * 500); note(120, { type: 'sawtooth', vol: 0.05, dur: 0.5, to: 75 }); },
  remonte: () => { for (let i = 0; i < 9; i++) tic(i * 0.08, 2700 + (i % 2) * 500, 0.07); note(80, { type: 'sawtooth', vol: 0.045, dur: 0.7, to: 150 }); },
  prend: () => { metal(900, 0.12, 0.12); note(260, { vol: 0.3, dur: 0.14, to: 540, dans: 0.03 }); }, rate: () => { metal(620, 0.1, 0.1); note(300, { type: 'triangle', vol: 0.18, dur: 0.3, to: 130, dans: 0.08 }); },
  glisse: () => { note(700, { vol: 0.25, dur: 0.35, to: 180 }); }, perd: () => { note(620, { vol: 0.32, dur: 0.12, to: 200 }); note(300, { type: 'triangle', vol: 0.2, dur: 0.35, to: 110, dans: 0.1 }); }, vole: () => { [660, 880].forEach((f, i) => note(f, { type: 'triangle', vol: 0.2, dur: 0.14, dans: i * 0.07 })); },
  choc: () => { metal(420, 0.22, 0.28); bruit(1500, { vol: 0.25, dur: 0.08 }); }, frole: () => { metal(520, 0.06, 0.14); },
  gagne: (k) => { [[523, 784], [587, 784, 988], [659, 880, 1109, 1319]][k].forEach((f, i) => note(f, { type: 'triangle', vol: 0.22, dur: 0.24, dans: i * 0.075 })); }, loin: () => { note(784, { type: 'triangle', vol: 0.07, dur: 0.15 }); },
  meche: () => { tic(0, 1900, 0.2); }, boum: () => { bruit(300, { vol: 0.9, dur: 0.55, to: 60, q: 0.4 }); note(130, { vol: 0.6, dur: 0.45, to: 34 }); },
  jackpot: () => { [784, 988, 1175, 1568, 1175, 1568].forEach((f, i) => note(f, { type: 'square', vol: 0.07, dur: 0.12, dans: i * 0.08 })); },
  cling: () => { metal(1568, 0.34, 1.1); metal(2093, 0.22, 0.9, 0.06); for (let i = 0; i < 4; i++) metal(1300 - i * 130, 0.08, 0.1, 0.2 + i * 0.09); },
  neons: () => { for (let i = 0; i < 12; i++) note(330 * 1.105 ** i, { type: 'triangle', vol: 0.1, dur: 0.16, dans: i * 0.09 }); bruit(4200, { vol: 0.05, dur: 1.1, q: 4 }); }, salut: () => { for (let i = 0; i < 3; i++) { note(170, { type: 'sawtooth', vol: 0.05, dur: 0.2, to: 290, dans: i * 0.3 }); tic(i * 0.3 + 0.15); tic(i * 0.3 + 0.2); } },
  tickets: () => { for (let i = 0; i < 26; i++) tic(i * 0.075, 1500 + (i % 3) * 260, 0.1); [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.22, dur: 0.5, dans: 0.1 + i * 0.12 })); },
};
const JOUES = habiller('peluches', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
