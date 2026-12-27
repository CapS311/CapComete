// Bruitages de Transat en commun, entièrement calculés : toile qui grince, clac, sandwich, peau qui grille et plouf.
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
  ouvre: (k) => { note(180 + k * 260, { type: 'sawtooth', vol: 0.035 + k * 0.03, dur: 0.09, to: 230 + k * 330 }); },
  clac: (c) => { bruit(1900, { vol: 0.4, dur: 0.07, q: 1.2 }); note(240, { type: 'square', vol: 0.1, dur: 0.07, to: 120 }); note(260 + c * 160, { type: 'triangle', vol: 0.16, dur: 0.22 + c * 0.2, to: 620 + c * 420, dans: 0.03 }); },
  pose: () => { bruit(300, { vol: 0.24, dur: 0.13, to: 140 }); note(130, { vol: 0.2, dur: 0.12, to: 80 }); },
  plie: () => { bruit(1500, { vol: 0.45, dur: 0.09 }); note(150, { vol: 0.36, dur: 0.18, to: 60 }); [0.12, 0.24, 0.36].forEach((d, i) => note(640 - i * 110, { type: 'triangle', vol: 0.15, dur: 0.12, to: 420 - i * 90, dans: d })); },
  grille: (k) => { bruit(4200, { vol: 0.03 + k * 0.05, dur: 0.16, to: 5600, q: 0.6 }); },
  cuit: () => { note(520, { type: 'triangle', vol: 0.26, dur: 0.85, to: 1250 }); bruit(3600, { vol: 0.2, dur: 0.9, to: 5200, q: 0.6 }); }, plouf: () => { bruit(700, { vol: 0.42, dur: 0.4, to: 220 }); bruit(4600, { vol: 0.26, dur: 1.1, to: 2400, q: 0.5, dans: 0.1 }); },
  fin: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.19, dur: 0.5, dans: 0.4 + i * 0.1 })); [1.3, 1.5].forEach((d) => note(2100, { vol: 0.12, dur: 0.3, dans: d })); },
};
const JOUES = habiller('transat', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
