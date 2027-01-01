// Bruitages de T'as perdu la boule : enregistrés (groupe « neige » de banque.js), avec une version calculée en secours.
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
  ramasse: () => { bruit(1500, { vol: 0.16, dur: 0.14, to: 900 }); bruit(1800, { vol: 0.14, dur: 0.14, to: 1000, dans: 0.22 }); },
  roule: () => bruit(520, { vol: 0.09, dur: 0.16, to: 380, q: 1.2 }),
  geante: () => { [784, 988, 1319, 1568].forEach((f, i) => note(f, { type: 'triangle', vol: 0.16, dur: 0.4, dans: i * 0.06 })); },
  lache: () => bruit(500, { vol: 0.3, dur: 0.3, to: 1700 }), lacheGrosse: () => { bruit(240, { vol: 0.5, dur: 0.5, to: 700 }); note(70, { vol: 0.4, dur: 0.4, to: 45 }); },
  eclate: () => { bruit(900, { vol: 0.45, dur: 0.22, to: 300 }); bruit(2600, { vol: 0.14, dur: 0.3, to: 1200, dans: 0.03 }); },
  touche: () => { bruit(700, { vol: 0.5, dur: 0.16, to: 240 }); note(160, { vol: 0.4, dur: 0.15, to: 60 }); }, ejecte: () => { bruit(400, { vol: 0.7, dur: 0.35, to: 120 }); note(120, { vol: 0.5, dur: 0.3, to: 40 }); note(420, { type: 'triangle', vol: 0.18, dur: 0.8, to: 1300, dans: 0.06 }); },
  tombe: () => note(900, { vol: 0.16, dur: 0.75, to: 190 }), plouf: () => { bruit(700, { vol: 0.5, dur: 0.5, to: 260 }); note(210, { vol: 0.2, dur: 0.22, to: 90 }); },
  fissure: () => { bruit(3200, { vol: 0.2, dur: 0.09, q: 2 }); bruit(2300, { vol: 0.22, dur: 0.13, q: 2, dans: 0.1 }); }, morceau: () => { bruit(260, { vol: 0.6, dur: 0.6, to: 110 }); note(65, { vol: 0.4, dur: 0.5, to: 38 }); },
  annonce: () => [523, 440, 349].forEach((f, i) => note(f, { type: 'triangle', vol: 0.2, dur: 0.3, dans: i * 0.14 })), tic: () => note(1100, { type: 'triangle', vol: 0.14, dur: 0.08 }),
  fin: () => [523, 659, 784, 1047].forEach((f, i) => note(f, { type: 'triangle', vol: 0.2, dur: 0.5, dans: i * 0.1 })),
};
const JOUES = habiller('neige', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
