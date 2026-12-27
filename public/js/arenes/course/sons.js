// Bruitages de Sprint final, entièrement calculés : pas sur la gaufrette, grille-pain, bonbon pétillant, caramel, plongeon et crème.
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
  pas: () => bruit(2100 + Math.random() * 900, { vol: 0.16, dur: 0.05, q: 1.4 }),
  ressort: () => { for (let i = 0; i < 9; i++) bruit(420, { vol: 0.12, dur: 0.05, dans: i * 0.085 }); note(90, { type: 'triangle', vol: 0.14, dur: 0.8, to: 210 }); },
  ding: () => { note(2093, { vol: 0.34, dur: 1.1 }); note(4186, { vol: 0.12, dur: 0.6 }); note(160, { vol: 0.5, dur: 0.22, to: 620 }); bruit(900, { vol: 0.5, dur: 0.12 }); },
  petille: () => { for (let i = 0; i < 7; i++) note(900 + Math.random() * 1500, { vol: 0.1, dur: 0.06, to: 2600, dans: i * 0.035 }); note(420, { type: 'triangle', vol: 0.18, dur: 0.35, to: 1500 }); },
  colle: () => { note(230, { vol: 0.26, dur: 0.24, to: 85 }); bruit(420, { vol: 0.35, dur: 0.2, to: 180 }); },
  glisse: () => { note(380, { vol: 0.2, dur: 0.3, to: 900 }); bruit(1300, { vol: 0.3, dur: 0.7, to: 380, dans: 0.22 }); },
  creme: () => { note(190, { vol: 0.5, dur: 0.24, to: 50 }); bruit(520, { vol: 0.8, dur: 0.32, to: 170, q: 0.6 }); bruit(1500, { vol: 0.2, dur: 0.35, dans: 0.08 }); },
  sort: () => { note(240, { vol: 0.34, dur: 0.2, to: 780 }); bruit(700, { vol: 0.4, dur: 0.14 }); },
  epaule: () => { bruit(500, { vol: 0.35, dur: 0.08 }); note(170, { vol: 0.3, dur: 0.1, to: 90 }); },
};
const JOUES = habiller('course', SONS);
export const son = (n) => JOUES[n]?.();
