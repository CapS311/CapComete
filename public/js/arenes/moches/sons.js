// Bruitages de Souriez, vous êtes moches !, entièrement calculés : flash, grimaces, bouquets et photographe.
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
  sort: () => { note(260, { type: 'triangle', vol: 0.12, dur: 0.14, to: 620 }); },
  bouh: (k) => { const f = 220 + (k % 6) * 45; for (let i = 0; i < 4; i++) note(f * (i % 2 ? 1.25 : 1), { type: 'sawtooth', vol: 0.05, dur: 0.09, to: f * 0.9, dans: i * 0.07 }); }, // « bleubleu » de la langue
  charge: () => { note(900, { vol: 0.11, dur: 0.55, to: 3600 }); note(1350, { type: 'triangle', vol: 0.05, dur: 0.55, to: 5200 }); },
  rate: () => { note(330, { type: 'square', vol: 0.1, dur: 0.2, to: 160 }); note(250, { type: 'square', vol: 0.1, dur: 0.3, to: 90, dans: 0.17 }); bruit(500, { vol: 0.25, dur: 0.35, to: 200 }); },
  flash: () => { bruit(5200, { vol: 0.6, dur: 0.07 }); bruit(1800, { vol: 0.45, dur: 0.5, to: 300, dans: 0.03 }); note(1900, { type: 'square', vol: 0.08, dur: 0.05, dans: 0.1 }); note(1500, { type: 'square', vol: 0.08, dur: 0.05, dans: 0.19 }); },
  doute: () => { note(300, { type: 'triangle', vol: 0.24, dur: 0.28, to: 520 }); },
  regarde: () => { [370, 294].forEach((f, i) => note(f, { type: 'sawtooth', vol: 0.13, dur: 0.28, dans: i * 0.1 })); },
  vu: () => { note(500, { vol: 0.14, dur: 0.25, to: 1100 }); bruit(700, { vol: 0.6, dur: 0.16, dans: 0.26 }); note(180, { type: 'triangle', vol: 0.3, dur: 0.22, to: 70, dans: 0.26 }); },
  coince: () => { note(700, { type: 'square', vol: 0.1, dur: 0.1, to: 500 }); note(160, { type: 'sawtooth', vol: 0.13, dur: 0.45, to: 130, dans: 0.09 }); },
  points: () => { [784, 988, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.17, dur: 0.28, dans: 0.25 + i * 0.07 })); },
  fin: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.19, dur: 0.5, dans: i * 0.1 })); },
};
const JOUES = habiller('moches', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
