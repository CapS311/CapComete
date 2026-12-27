// Bruitages de Ça me monte au nez, entièrement calculés : reniflements, éternuement, prises gluantes et plouf dans le mouchoir.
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
  elan: () => { bruit(900, { vol: 0.16, dur: 0.14, to: 300 }); }, pousse: () => { bruit(380, { vol: 0.3, dur: 0.12, to: 160 }); note(240, { type: 'triangle', vol: 0.22, dur: 0.16, to: 120 }); },
  at: (k) => { note(210 + k * 60, { type: 'sawtooth', vol: 0.07, dur: 0.34, to: 330 + k * 90 }); bruit(900, { vol: 0.14, dur: 0.36, to: 2400, q: 1.6 }); },
  tchoum: () => { note(520, { type: 'sawtooth', vol: 0.12, dur: 0.12, to: 240 }); bruit(2600, { vol: 0.5, dur: 0.3, to: 900, q: 0.5 }); bruit(700, { vol: 0.42, dur: 2.0, to: 260, q: 0.5, dans: 0.12 }); note(95, { vol: 0.4, dur: 0.6, to: 45, dans: 0.05 }); },
  rien: () => { note(330, { type: 'sawtooth', vol: 0.07, dur: 0.55, to: 130 }); bruit(1400, { vol: 0.12, dur: 0.5, to: 400 }); }, renifle: () => { bruit(700, { vol: 0.12, dur: 0.5, to: 1900, q: 1.4 }); },
  tient: () => { bruit(500, { vol: 0.22, dur: 0.1, to: 260 }); note(420, { type: 'triangle', vol: 0.2, dur: 0.12, to: 640 }); }, rate: () => { note(320, { type: 'triangle', vol: 0.16, dur: 0.25, to: 120 }); }, secoue: () => { bruit(1300, { vol: 0.1, dur: 0.05 }); },
  lache: () => { note(700, { type: 'triangle', vol: 0.24, dur: 0.3, to: 180 }); bruit(420, { vol: 0.24, dur: 0.14, to: 160 }); }, arrache: () => { note(1300, { type: 'square', vol: 0.09, dur: 0.07, to: 300 }); bruit(1700, { vol: 0.4, dur: 0.1 }); note(620, { type: 'triangle', vol: 0.2, dur: 0.8, to: 1500, dans: 0.06 }); },
  menace: () => { [0, 0.16, 0.32].forEach((d) => note(150, { type: 'square', vol: 0.07, dur: 0.09, dans: d })); }, colle: () => { bruit(330, { vol: 0.34, dur: 0.24, to: 140 }); note(180, { vol: 0.24, dur: 0.18, to: 90 }); }, splat: () => { bruit(520, { vol: 0.4, dur: 0.22, to: 150 }); note(120, { vol: 0.28, dur: 0.14, to: 60 }); },
  fin: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, { type: 'triangle', vol: 0.19, dur: 0.5, dans: 0.5 + i * 0.1 })); },
};
const JOUES = habiller('nez', SONS);
export const son = (nom, k) => JOUES[nom]?.(k);
