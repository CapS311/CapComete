// Bruitages de Laisse béton, entièrement calculés : pattes dans le béton, laisses qui claquent, aboiements et chute à plat ventre.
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
  patte: (k) => { bruit(380 + k * 180, { vol: 0.1, dur: 0.07, to: 190 }); }, ouaf: (k) => { [0, 0.15].forEach((d) => { note(300 + k * 45, { type: 'sawtooth', vol: 0.07, dur: 0.1, to: 170 + k * 25, dans: d }); bruit(900 + k * 90, { vol: 0.12, dur: 0.07, to: 500, dans: d }); }); },
  tire: () => { note(210, { type: 'triangle', vol: 0.18, dur: 0.22, to: 520 }); bruit(1300, { vol: 0.14, dur: 0.16, to: 2200 }); }, creve: () => { [0, 0.4, 0.8].forEach((d) => bruit(1100, { vol: 0.13, dur: 0.24, to: 600, q: 1.4, dans: d })); },
  penche: () => { note(420, { type: 'triangle', vol: 0.09, dur: 0.1, to: 560 }); }, platventre: () => { note(700, { type: 'triangle', vol: 0.2, dur: 0.22, to: 180 }); bruit(300, { vol: 0.5, dur: 0.4, to: 110, dans: 0.18 }); note(100, { vol: 0.4, dur: 0.25, to: 45, dans: 0.18 }); }, plouf: () => { bruit(480, { vol: 0.3, dur: 0.35, to: 160, dans: 0.24 }); },
  tic: (k) => { note(900 + k * 300, { type: 'square', vol: 0.045, dur: 0.05 }); }, fin: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.19, dur: 0.5, dans: 0.4 + i * 0.1 })); },
};
const JOUES = habiller('beton', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
