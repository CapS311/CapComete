// Bruitages de Quel boulet ! : enregistrés (public/js/banque.js, groupe « canons »), avec une version calculée de secours.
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
  tir: (k = 1) => { bruit(420, { vol: 0.5 * k, dur: 0.32, to: 90 }); note(110, { vol: 0.5 * k, dur: 0.3, to: 38 }); bruit(2600, { vol: 0.16 * k, dur: 0.1 }); },
  vide: () => { note(900, { type: 'square', vol: 0.05, dur: 0.04 }); bruit(2800, { vol: 0.1, dur: 0.04 }); },
  prete: () => { bruit(1500, { vol: 0.2, dur: 0.06 }); note(620, { type: 'triangle', vol: 0.12, dur: 0.12, to: 880, dans: 0.05 }); },
  pare: () => { [1240, 1890, 2710].forEach((f, i) => note(f, { type: 'triangle', vol: 0.15 - i * 0.035, dur: 0.5 })); bruit(3200, { vol: 0.24, dur: 0.06 }); },
  choc: () => { [1500, 2300].forEach((f) => note(f, { type: 'triangle', vol: 0.13, dur: 0.3 })); bruit(900, { vol: 0.3, dur: 0.2, to: 200 }); },
  mur: () => { bruit(260, { vol: 0.16, dur: 0.2, to: 90 }); },
  touche: () => { bruit(300, { vol: 0.5, dur: 0.45, to: 60 }); note(150, { vol: 0.4, dur: 0.3, to: 45 }); note(700, { type: 'triangle', vol: 0.14, dur: 0.35, to: 260, dans: 0.06 }); },
  boum: () => { bruit(200, { vol: 0.6, dur: 0.9, to: 40, q: 0.5 }); note(90, { vol: 0.5, dur: 0.7, to: 28 }); note(420, { type: 'triangle', vol: 0.16, dur: 1, to: 1300, dans: 0.15 }); },
  plouf: () => { bruit(700, { vol: 0.34, dur: 0.4, to: 220 }); bruit(4600, { vol: 0.2, dur: 0.9, to: 2400, q: 0.5, dans: 0.1 }); },
  vite: () => { [392, 523, 659].forEach((f, i) => note(f, { type: 'square', vol: 0.07, dur: 0.16, dans: i * 0.1 })); },
  fin: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.19, dur: 0.5, dans: 0.4 + i * 0.1 })); },
};
const JOUES = habiller('canons', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
