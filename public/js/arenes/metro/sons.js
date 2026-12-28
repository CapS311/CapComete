// Bruitages de Métro, boulot, solo ! : calculés ici. La musique du concert est jouée par horloge.js.
import { atelierSon, isMuted } from '../../audio.js';

const pret = () => { const s = atelierSon(); return s && !isMuted() ? s : null; };
function note(f, { type = 'triangle', vol = 0.2, dur = 0.2, to = null, dans = 0 } = {}) {
  const s = pret(); if (!s) return; const { ctx } = s, t = ctx.currentTime + dans, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(s.master); o.start(t); o.stop(t + dur + 0.05);
}
function bruit(freq, { vol = 0.3, dur = 0.2, to = null, q = 0.8, dans = 0 } = {}) {
  const s = pret(); if (!s) return; const { ctx, noiseBuf } = s, t = ctx.currentTime + dans, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf; n.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.15); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); n.connect(f).connect(g).connect(s.master); n.start(t); n.stop(t + dur + 0.05);
}
const SONS = {
  touche: (v) => { note([660, 784, 988][v] ?? 784, { vol: 0.07, dur: 0.07 }); }, // discret : la musique d'abord
  fausse: () => { note(150, { type: 'sawtooth', vol: 0.11, dur: 0.16, to: 96 }); },
  palier: (n) => { [784, 988, 1175, 1568].slice(0, n).forEach((f, i) => note(f, { vol: 0.12, dur: 0.22, dans: i * 0.05 })); },
  clic: (fort) => { bruit(fort ? 2600 : 2000, { vol: 0.5, dur: 0.05, q: 4 }); note(fort ? 1250 : 940, { vol: 0.16, dur: 0.05 }); },
  cran: () => { bruit(2300, { vol: 0.32, dur: 0.035, q: 5 }); note(620, { vol: 0.07, dur: 0.035 }); }, gagne: () => { [659, 784, 988, 1319].forEach((f, i) => note(f, { vol: 0.18, dur: 0.4, dans: i * 0.07 })); },
  bouge: () => { note(520, { vol: 0.12, dur: 0.08, to: 700 }); }, choisi: () => { [587, 880].forEach((f, i) => note(f, { vol: 0.15, dur: 0.18, dans: i * 0.07 })); },
  rame: () => { bruit(260, { vol: 0.4, dur: 2.6, to: 900 }); note(70, { type: 'sine', vol: 0.2, dur: 2.4, to: 120 }); }, part: () => { [880, 698].forEach((f, i) => note(f, { vol: 0.07, dur: 0.4, dans: i * 0.22 })); },
  public: () => { for (let i = 0; i < 5; i++) bruit(900 + i * 260, { vol: 0.16, dur: 1.6 + i * 0.25, q: 1.6, dans: i * 0.06 }); }, fin: () => { [523, 659, 784, 1047].forEach((f, i) => note(f, { vol: 0.2, dur: 0.5, dans: i * 0.11 })); },
};
export const son = (nom, k) => SONS[nom]?.(k);
