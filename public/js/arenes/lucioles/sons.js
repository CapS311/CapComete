// Bruitages de Chasse aux lucioles, entièrement calculés : prise, filet, dépôt, coassement, langue, reine et nuée.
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
const GAMME = [784, 988, 1175, 1319, 1568, 1976, 2349];
const SONS = {
  prise: (n = 1) => { note(GAMME[Math.min(6, n)], { vol: 0.2, dur: 0.22 }); note(GAMME[Math.min(6, n)] * 2, { vol: 0.08, dur: 0.3, dans: 0.05 }); },
  filet: () => { bruit(900, { vol: 0.32, dur: 0.2, to: 3200, q: 0.8 }); },
  depose: (n = 1) => { for (let i = 0; i < Math.min(7, n); i++) note(GAMME[i], { vol: 0.17, dur: 0.4, dans: i * 0.07 }); note(196, { type: 'triangle', vol: 0.25, dur: 0.3, to: 392 }); },
  bouquet: () => { [1175, 1568, 1976, 2349, 3136].forEach((f, i) => note(f, { vol: 0.14, dur: 0.6, dans: 0.3 + i * 0.06 })); },
  fonce: () => { bruit(700, { vol: 0.36, dur: 0.26, to: 2400, q: 0.9 }); },
  choc: () => { bruit(1200, { vol: 0.5, dur: 0.1 }); note(220, { type: 'triangle', vol: 0.35, dur: 0.24, to: 80 }); },
  coa: () => { for (const d of [0, 0.2]) { note(150, { type: 'sawtooth', vol: 0.16, dur: 0.15, to: 105, dans: d }); bruit(420, { vol: 0.32, dur: 0.14, q: 5, dans: d }); } },
  langue: () => { bruit(500, { vol: 0.45, dur: 0.16, to: 2600 }); note(180, { type: 'triangle', vol: 0.35, dur: 0.2, to: 900 }); },
  gobe: () => { note(700, { vol: 0.35, dur: 0.16, to: 160 }); bruit(260, { vol: 0.45, dur: 0.12, dans: 0.05 }); note(300, { type: 'triangle', vol: 0.3, dur: 0.12, to: 620, dans: 0.16 }); },
  reine: () => { [1319, 1568, 1976, 2637].forEach((f, i) => note(f, { vol: 0.15, dur: 0.6, dans: i * 0.1 })); },
  nuee: () => { for (let i = 0; i < 14; i++) note(GAMME[i % 7] * (i > 6 ? 2 : 1), { vol: 0.1, dur: 0.4, dans: i * 0.05 }); bruit(600, { vol: 0.25, dur: 1, to: 4000, q: 0.5 }); },
  arrive: () => { for (let i = 0; i < 9; i++) note(1300 + 500 * Math.sin(i * 1.9), { vol: 0.07, dur: 0.3, dans: i * 0.27 }); for (const d of [0.5, 1.7]) bruit(420, { vol: 0.2, dur: 0.14, q: 5, dans: d }); },
  eclot: () => { note(262, { type: 'triangle', vol: 0.3, dur: 0.6, to: 784 }); GAMME.forEach((f, i) => note(f, { vol: 0.13, dur: 0.6, dans: 0.12 + i * 0.05 })); },
};
const JOUES = habiller('lucioles', SONS);
export const son = (nom, n) => JOUES[nom]?.(n);
