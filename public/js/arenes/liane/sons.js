// Bruitages de Lâche pas la liane ! : calculés ici, remplacés par les enregistrements de banque.js quand ils sont chargés.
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
  grimpe: () => { note(330, { type: 'triangle', vol: 0.2, dur: 0.16, to: 620 }); },
  elance: () => { bruit(400, { vol: 0.4, dur: 0.6, to: 1500 }); note(260, { vol: 0.2, dur: 0.7, to: 520 }); },
  passe: (k) => { bruit(300 + k * 500, { vol: 0.12 + k * 0.4, dur: 0.75, to: 900 + k * 1500 }); }, // la liane passe au plus bas : plus elle va vite, plus elle siffle
  grince: () => { note(120, { type: 'sawtooth', vol: 0.06, dur: 0.2, to: 170 }); },
  bon: () => { note(740, { type: 'triangle', vol: 0.12, dur: 0.12, to: 990 }); },
  lache: () => { note(300, { vol: 0.24, dur: 1.1, to: 1200 }); bruit(600, { vol: 0.4, dur: 0.8, to: 2200 }); },
  craque: () => { bruit(1800, { vol: 0.6, dur: 0.1 }); note(500, { type: 'square', vol: 0.1, dur: 0.4, to: 90, dans: 0.05 }); },
  plouf: () => { bruit(240, { vol: 0.55, dur: 0.2, to: 80 }); note(140, { type: 'triangle', vol: 0.35, dur: 0.22, to: 55 }); },
  distance: () => { [659, 880].forEach((f, i) => note(f, { type: 'triangle', vol: 0.18, dur: 0.25, dans: i * 0.08 })); },
  tete: () => { [659, 784, 1047].forEach((f, i) => note(f, { type: 'triangle', vol: 0.2, dur: 0.35, dans: i * 0.08 })); },
  record: () => { [1047, 1319, 1568, 2093].forEach((f, i) => note(f, { type: 'triangle', vol: 0.18, dur: 0.55, dans: i * 0.07 })); },
  rate: () => { note(330, { type: 'triangle', vol: 0.2, dur: 0.5, to: 140 }); },
  fin: () => { [523, 659, 784, 1047].forEach((f, i) => note(f, { type: 'triangle', vol: 0.2, dur: 0.5, dans: i * 0.11 })); },
};
const JOUES = habiller('liane', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
