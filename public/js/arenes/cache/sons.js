// Bruitages de Cache-cache à la ferme, entièrement calculés.
import { atelierSon, isMuted, habiller } from '../../audio.js';

function note(f, { type = 'triangle', vol = 0.2, dur = 0.15, to = f, dans = 0 } = {}) {
  const s = atelierSon(); if (!s || isMuted()) return; const { ctx } = s, t = ctx.currentTime + dans, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(s.master); o.start(t); o.stop(t + dur + 0.05);
}
function souffle(freq, { vol = 0.3, dur = 0.2, to = freq, dans = 0, q = 0.8 } = {}) {
  const s = atelierSon(); if (!s || isMuted()) return; const { ctx, noiseBuf } = s, t = ctx.currentTime + dans, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf; n.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); n.connect(f).connect(g).connect(s.master); n.start(t); n.stop(t + dur + 0.05);
}
const SONS = {
  cot: () => { for (const d of [0, 0.13, 0.26]) note(620, { type: 'square', vol: 0.05, dur: 0.07, to: 420, dans: d }); note(560, { type: 'square', vol: 0.07, dur: 0.26, to: 980, dans: 0.42 }); },
  cocorico: () => { for (const [d, f, l, to] of [[0, 520, 0.14, 640], [0.17, 700, 0.14, 760], [0.34, 640, 0.18, 900], [0.55, 960, 0.6, 520]]) note(f, { type: 'sawtooth', vol: 0.09, dur: l, to, dans: d }); },
  // Une cachette remue : un bruissement, plus un petit bruit propre à chacune.
  remue: (n) => {
    for (const d of [0, 0.11, 0.21]) souffle(n === 0 ? 3600 : 1700, { vol: 0.16, dur: 0.1, dans: d });
    if (n === 1) note(210, { type: 'sawtooth', vol: 0.05, dur: 0.3, to: 330 }); if (n === 2) note(900, { type: 'sine', vol: 0.13, dur: 0.12, to: 380, dans: 0.1 }); if (n === 3) note(620, { type: 'square', vol: 0.05, dur: 0.08, to: 430 }); if (n === 4) for (const d of [0, 0.16]) note(150, { type: 'sine', vol: 0.4, dur: 0.12, to: 90, dans: d });
  },
  ouvre: () => { note(180, { type: 'sawtooth', vol: 0.07, dur: 0.3, to: 420 }); souffle(900, { vol: 0.4, dur: 0.25, to: 2600, dans: 0.12 }); },
  rideau: () => souffle(500, { vol: 0.5, dur: 0.9, to: 1800, q: 0.5 }),
  rate: () => { for (const [d, f] of [[0, 392], [0.22, 370], [0.44, 349]]) note(f, { type: 'square', vol: 0.07, dur: 0.2, to: f, dans: d }); note(330, { type: 'square', vol: 0.08, dur: 0.6, to: 290, dans: 0.66 }); },
};
export const sons = habiller('cache', SONS);
