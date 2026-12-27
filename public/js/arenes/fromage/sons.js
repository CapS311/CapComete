// Bruitages de File-moi le fromage, entièrement calculés : pain trempé, fil qui grince, fil aspiré et fil qui claque.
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
  trempe: () => { bruit(420, { vol: 0.2, dur: 0.22, to: 180 }); note(190, { vol: 0.16, dur: 0.14, to: 110 }); }, fil: () => { note(330, { vol: 0.12, dur: 0.12, to: 520 }); },
  grince: (k) => { note(260 + k * 520, { type: 'triangle', vol: 0.05 + k * 0.05, dur: 0.09, to: 300 + k * 640 }); },
  aspire: (k) => { bruit(500, { vol: 0.34, dur: 0.25 + k * 0.05, to: 2600, q: 2.5 }); note(220, { type: 'triangle', vol: 0.12, dur: 0.25 + k * 0.05, to: 900 }); }, miam: (k) => { [0, 0.09].forEach((d, i) => note(620 + k * 60 + i * 200, { type: 'triangle', vol: 0.2, dur: 0.16, dans: d })); bruit(300, { vol: 0.14, dur: 0.1, dans: 0.2 }); },
  casse: () => { note(1500, { type: 'triangle', vol: 0.26, dur: 0.14, to: 160 }); bruit(1800, { vol: 0.34, dur: 0.08 }); bruit(420, { vol: 0.42, dur: 0.28, to: 160, dans: 0.12 }); note(120, { vol: 0.4, dur: 0.2, to: 60, dans: 0.12 }); }, colle: () => { note(150, { type: 'triangle', vol: 0.25, dur: 0.35, to: 420 }); bruit(350, { vol: 0.2, dur: 0.25 }); },
  coucou: () => { [0, 0.55].forEach((d) => { note(784, { type: 'triangle', vol: 0.24, dur: 0.22, dans: d }); note(622, { type: 'triangle', vol: 0.24, dur: 0.28, dans: d + 0.22 }); }); }, tic: (k) => { note(900 + k * 300, { type: 'square', vol: 0.045, dur: 0.05 }); },
  fin: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.19, dur: 0.5, dans: 0.5 + i * 0.1 })); },
};
const JOUES = habiller('fromage', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
