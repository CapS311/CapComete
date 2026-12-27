// Bruitages de Pipi Picasso, calculés : jet dans la neige, glouglous, rot, révélation des pourcentages, fanfare.
import { atelierSon, isMuted, habiller } from '../../audio.js';

const pret = () => { const s = atelierSon(); return s && !isMuted() ? s : null; };
function note(f, { type = 'sine', vol = 0.3, dur = 0.3, to = null, dans = 0, att = 0.01 } = {}) {
  const s = pret(); if (!s) return; const { ctx, master } = s, t = ctx.currentTime + dans, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function bruit(freq, { vol = 0.4, dur = 0.4, to = null, q = 0.8, dans = 0, att = 0.005, type = 'bandpass' } = {}) {
  const s = pret(); if (!s) return; const { ctx, noiseBuf, master } = s, t = ctx.currentTime + dans, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf; n.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); n.connect(f).connect(g).connect(master); n.start(t); n.stop(t + dur + 0.05);
}

// Le jet : un souffle d'eau continu dont on règle le volume et la hauteur à chaque image.
let jetA = null;
export function jet(vol, aigu = 0) {
  const s = pret(); if (!s) { if (jetA) couper(); return; } if (jetA && jetA.ctx !== s.ctx) jetA = null;
  if (!jetA) {
    if (vol <= 0) return; const { ctx, noiseBuf, master } = s, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), h = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
    n.buffer = noiseBuf; n.loop = true; f.type = 'bandpass'; f.Q.value = 1.1; h.type = 'highpass'; h.frequency.value = 500; g.gain.value = 0; l.frequency.value = 17; lg.gain.value = 260; l.connect(lg).connect(f.frequency); n.connect(f).connect(h).connect(g).connect(master); n.start(); l.start(); jetA = { ctx, n, l, f, g };
  }
  const t = s.ctx.currentTime; jetA.g.gain.setTargetAtTime(vol, t, 0.035); jetA.f.frequency.setTargetAtTime(1500 + aigu * 900, t, 0.05);
}
export function couper() { if (!jetA) return; try { jetA.n.stop(); jetA.l.stop(); } catch { /* déjà arrêté */ } jetA = null; }

// Musique du jeu plus ou moins forte pendant les scènes.
export function musique(v, dur = 0.6) { const s = atelierSon(); if (s) { s.music.gain.cancelScheduledValues(s.ctx.currentTime); s.music.gain.setTargetAtTime(0.3 * v, s.ctx.currentTime, dur / 3); } }

const SONS = {
  perd: () => { note(300, { type: 'square', vol: 0.09, dur: 0.11, to: 190 }); note(150, { type: 'triangle', vol: 0.22, dur: 0.13, to: 95 }); }, // à côté de la ligne
  rot: () => { for (let i = 0; i < 16; i++) note(120 - i * 2 + Math.random() * 24, { type: 'sawtooth', vol: 0.3 * (1 - i / 22), dur: 0.055, to: 70, dans: i * 0.042 }); bruit(420, { vol: 0.35, dur: 0.65, to: 220, q: 2 }); },
  gargouille: (v = 1) => { for (let i = 0; i < 7; i++) note(70 + Math.random() * 70, { vol: 0.28 * v, dur: 0.16, dans: i * 0.13 + Math.random() * 0.05, to: 120 + Math.random() * 90 }); },
  saut: () => note(260, { vol: 0.28, dur: 0.24, to: 620 }),
  roulement: (dur) => { for (let d = 0; d < dur; d += 0.048) bruit(330 + Math.random() * 90, { vol: 0.5 + d, dur: 0.07, dans: d }); },
  rire: () => { let t = 0; for (let k = 0; k < 2; k++) { for (let i = 0; i < 6; i++) { const f = 330 - i * 16 + k * 26; for (const h of [1, 2.02]) note(f * h, { type: 'sawtooth', vol: h > 1 ? 0.09 : 0.22, dur: 0.11, to: f * h * 0.82, dans: t, att: 0.015 }); bruit(1300, { vol: 0.16, dur: 0.07, dans: t }); t += 0.145; } t += 0.3; } },
  glou: (k = 0) => { note(190 + k * 14 + Math.random() * 30, { vol: 0.34, dur: 0.11, to: 420 + k * 20 }); bruit(700, { vol: 0.1, dur: 0.08 }); },
  jette: () => { bruit(900, { vol: 0.25, dur: 0.25, to: 2400, att: 0.08 }); note(520, { type: 'triangle', vol: 0.16, dur: 0.12, to: 300, dans: 0.42 }); note(430, { type: 'triangle', vol: 0.12, dur: 0.12, to: 240, dans: 0.56 }); },
  dessin: () => [523, 659, 784].forEach((f, i) => note(f, { type: 'triangle', vol: 0.24, dur: 0.22, dans: i * 0.09 })),
  vide: () => { for (let i = 0; i < 4; i++) note(1250 - i * 140, { vol: 0.18, dur: 0.08, to: 620, dans: i * 0.16 }); note(330, { type: 'triangle', vol: 0.2, dur: 0.5, to: 200, dans: 0.7, att: 0.1 }); },
  fin: () => { [784, 784, 1047].forEach((f, i) => note(f, { type: 'square', vol: 0.13, dur: i === 2 ? 0.5 : 0.12, dans: i * 0.14 })); },
  compte: (k) => { for (let i = 0; i < 7; i++) note(500 + k * 60 + i * 55, { type: 'triangle', vol: 0.13, dur: 0.05, dans: i * 0.055 }); note(660 + k * 60, { type: 'square', vol: 0.12, dur: 0.22, dans: 0.42 }); },
  fanfare: () => { [[0, 523], [0.13, 523], [0.26, 523], [0.39, 698], [0.62, 659], [0.75, 698], [0.88, 880]].forEach(([d, f], i, L) => { for (const m of [1, 1.26, 1.5]) note(f * m, { type: 'sawtooth', vol: 0.09, dur: i === L.length - 1 ? 0.8 : 0.16, dans: d, att: 0.015 }); }); bruit(5200, { vol: 0.16, dur: 0.7, dans: 0.88 }); },
  touche: () => { bruit(1900, { vol: 0.16, dur: 0.16, to: 900 }); note(620, { type: 'sawtooth', vol: 0.09, dur: 0.16, to: 930 }); },
};
export const sons = habiller('pipi', SONS);
