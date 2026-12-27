// Bruitages de Gardien de la comète, entièrement calculés : étoile perdue, souffle, charge, plongeon, planète et envol de la comète.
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
const GAMME = [1047, 1319, 1568, 2093, 2637];
const SONS = {
  etoile: () => { GAMME.forEach((f, i) => note(f, { vol: 0.16, dur: 0.45, dans: i * 0.05 })); note(300, { type: 'triangle', vol: 0.3, dur: 0.25, to: 90 }); },
  onde: () => { note(120, { vol: 0.5, dur: 0.5, to: 45 }); bruit(500, { vol: 0.55, dur: 0.55, to: 3200, q: 0.6 }); note(1568, { vol: 0.12, dur: 0.7, to: 3136 }); },
  fonce: () => { bruit(700, { vol: 0.4, dur: 0.28, to: 2600, q: 0.9 }); note(330, { type: 'triangle', vol: 0.16, dur: 0.25, to: 880 }); },
  plonge: () => { bruit(1500, { vol: 0.26, dur: 0.22, to: 500 }); },
  chute: () => { bruit(260, { vol: 0.4, dur: 0.16 }); note(140, { vol: 0.26, dur: 0.14, to: 70 }); },
  planete: () => { note(190, { type: 'triangle', vol: 0.45, dur: 0.3, to: 70 }); note(420, { vol: 0.22, dur: 0.35, to: 210 }); bruit(900, { vol: 0.3, dur: 0.08 }); },
  renverse: () => { bruit(1200, { vol: 0.5, dur: 0.1 }); note(220, { type: 'triangle', vol: 0.35, dur: 0.24, to: 80 }); },
  arrive: () => { bruit(400, { vol: 0.3, dur: 2.6, to: 4200, q: 0.5 }); note(500, { vol: 0.1, dur: 2.6, to: 2400 }); },
  pose: () => { [1568, 2093, 2637, 3136].forEach((f, i) => note(f, { vol: 0.14, dur: 0.7, dans: i * 0.06 })); note(90, { vol: 0.4, dur: 0.3, to: 50 }); },
  file: () => { bruit(600, { vol: 0.4, dur: 1.6, to: 5000, q: 0.5 }); GAMME.forEach((f, i) => note(f * 1.5, { vol: 0.1, dur: 0.6, dans: 0.1 + i * 0.09 })); },
  hou: () => { note(520, { vol: 0.12, dur: 0.16, to: 440 }); note(470, { vol: 0.13, dur: 0.4, to: 380, dans: 0.24 }); },
};
const JOUES = habiller('chat', SONS);
export const son = (nom) => JOUES[nom]?.();
