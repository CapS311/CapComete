// Bruitages de Coup de foudre, entièrement calculés : tonnerre, étincelles, leurres, ronflement et bisou de la Nuée.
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
  eclair: () => { bruit(2600, { vol: 0.75, dur: 0.16, q: 0.4 }); bruit(900, { vol: 0.6, dur: 0.5, to: 120, q: 0.5, dans: 0.03 }); note(95, { type: 'triangle', vol: 0.55, dur: 1.1, to: 32, dans: 0.02 }); bruit(160, { vol: 0.5, dur: 1.4, to: 60, q: 0.6, dans: 0.12 }); },
  or: () => { SONS.eclair(); [1047, 1319, 1568, 2093, 2637].forEach((f, i) => note(f, { vol: 0.12, dur: 0.6, dans: 0.05 + i * 0.05 })); },
  leurre: () => { bruit(700, { vol: 0.4, dur: 0.12, to: 300 }); note(620, { type: 'triangle', vol: 0.26, dur: 0.7, to: 240, dans: 0.05 }); },
  flash: () => { bruit(1500, { vol: 0.5, dur: 0.12, q: 0.4 }); bruit(260, { vol: 0.55, dur: 0.9, to: 70, q: 0.6, dans: 0.04 }); },
  rose: () => { bruit(2600, { vol: 0.4, dur: 0.1, q: 0.5 }); note(1250, { type: 'sawtooth', vol: 0.1, dur: 0.32, to: 210 }); },
  rebond: () => { note(260, { vol: 0.3, dur: 0.18, to: 520 }); note(330, { vol: 0.16, dur: 0.14, to: 600, dans: 0.16 }); },
  gonfle: () => { bruit(300, { vol: 0.22, dur: 0.5, to: 1100, q: 1.6 }); },
  rien: () => { note(170, { type: 'sawtooth', vol: 0.12, dur: 0.26, to: 110 }); },
  capte: () => { note(880, { type: 'square', vol: 0.07, dur: 0.1, to: 1760 }); note(1760, { vol: 0.18, dur: 0.35, dans: 0.04 }); note(2637, { vol: 0.12, dur: 0.4, dans: 0.1 }); },
  faute: () => { for (let i = 0; i < 6; i++) note(130 + (i % 2) * 60, { type: 'sawtooth', vol: 0.13, dur: 0.07, dans: i * 0.07 }); bruit(1900, { vol: 0.3, dur: 0.45, q: 0.7 }); },
  ronfle: () => { bruit(180, { vol: 0.3, dur: 0.8, to: 320, q: 2.4 }); note(420, { vol: 0.07, dur: 0.5, to: 300, dans: 0.85 }); },
  reveil: () => { note(200, { type: 'triangle', vol: 0.35, dur: 0.35, to: 620 }); bruit(1500, { vol: 0.35, dur: 0.2 }); },
  monte: () => { note(180, { type: 'triangle', vol: 0.18, dur: 0.4, to: 360 }); },
  amour: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.17, dur: 0.6, dans: i * 0.1 })); },
  bisou: () => { bruit(2400, { vol: 0.35, dur: 0.07, to: 900, q: 2 }); note(1300, { vol: 0.25, dur: 0.12, to: 2400 }); [1568, 2093, 2637].forEach((f, i) => note(f, { vol: 0.12, dur: 0.5, dans: 0.08 + i * 0.07 })); },
};
const JOUES = habiller('foudre', SONS);
export const son = (nom) => JOUES[nom]?.();
