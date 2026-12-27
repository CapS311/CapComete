// Bruitages de Perruque-toi de là !, entièrement calculés : plongeons, perruques arrachées, flash et jury.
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
  elan: () => { bruit(700, { vol: 0.18, dur: 0.16, to: 2200 }); }, arrache: () => { bruit(2600, { vol: 0.28, dur: 0.16, to: 700, q: 1.6 }); note(300, { type: 'triangle', vol: 0.28, dur: 0.16, to: 980 }); }, vole: () => { note(700, { type: 'triangle', vol: 0.28, dur: 0.35, to: 170 }); },
  cible: () => { [659, 880, 1175].forEach((f, i) => note(f, { type: 'triangle', vol: 0.17, dur: 0.2, dans: i * 0.07 })); }, avis: () => { [880, 660, 988].forEach((f, i) => note(f, { type: 'square', vol: 0.06, dur: 0.16, dans: i * 0.1 })); note(160, { vol: 0.3, dur: 0.3, to: 90 }); },
  tic: (k) => { note(900 + k * 300, { type: 'square', vol: 0.05, dur: 0.05 }); }, flash: () => { bruit(5200, { vol: 0.35, dur: 0.07 }); note(2100, { vol: 0.12, dur: 0.5, to: 5200, dans: 0.05 }); },
  bravo: () => { [784, 988, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.18, dur: 0.35, dans: i * 0.06 })); }, bof: () => { note(330, { type: 'triangle', vol: 0.16, dur: 0.3, to: 240 }); }, zero: () => { note(240, { type: 'sawtooth', vol: 0.08, dur: 0.5, to: 90 }); },
  fin: () => { [523, 659, 784, 1047].forEach((f, i) => note(f, { type: 'triangle', vol: 0.2, dur: 0.45, dans: i * 0.1 })); bruit(3000, { vol: 0.16, dur: 1.4, to: 5000, q: 0.4, dans: 0.3 }); },
};
const JOUES = habiller('perruque', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
