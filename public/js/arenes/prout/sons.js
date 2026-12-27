// Bruitages de Gaz à tous les étages, entièrement calculés : prouts sur mesure, sirène, bombe, tonnerre, chœur de Poséidon.
import { atelierSon, isMuted, habiller } from '../../audio.js';

let sortie = null, bus = null, vivants = [];
const pret = () => {
  const s = atelierSon(); if (!s || isMuted()) return null;
  if (bus !== s.ctx) { bus = s.ctx; const c = s.ctx.createDynamicsCompressor(); c.threshold.value = -10; c.ratio.value = 9; c.attack.value = 0.002; c.release.value = 0.2; sortie = s.ctx.createGain(); sortie.gain.value = 1; const fin = s.ctx.createGain(); fin.gain.value = 0.85; sortie.connect(c).connect(fin).connect(s.master); }
  return s;
};
const garder = (n) => { vivants.push(n); n.onended = () => { vivants = vivants.filter((x) => x !== n); }; return n; };
export function silence() { for (const n of vivants.splice(0)) try { n.stop(); } catch { /* déjà fini */ } }
// Musique du jeu plus ou moins forte pendant les scènes.
export function musique(v, dur = 0.6) { const s = atelierSon(); if (s) { s.music.gain.cancelScheduledValues(s.ctx.currentTime); s.music.gain.setTargetAtTime(0.3 * v, s.ctx.currentTime, dur / 3); } }

function note(f, { type = 'sine', vol = 0.3, dur = 0.3, to = null, dans = 0, att = 0.01 } = {}) {
  const s = pret(); if (!s) return; const { ctx } = s, t = ctx.currentTime + dans, o = garder(ctx.createOscillator()), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(sortie); o.start(t); o.stop(t + dur + 0.05);
}
function bruit(freq, { vol = 0.4, dur = 0.4, to = null, q = 0.8, dans = 0, att = 0.005, type = 'bandpass' } = {}) {
  const s = pret(); if (!s) return; const { ctx, noiseBuf } = s, t = ctx.currentTime + dans, n = garder(ctx.createBufferSource()), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf; n.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); n.connect(f).connect(g).connect(sortie); n.start(t); n.stop(t + dur + 0.05);
}

// Un prout : des claquements d'air irréguliers. Petit, il est court et aigu ; gros, il est grave, long et déborde en rafales.
export function echantillon(f, dur, taux, graine = 1) {
  let a = graine * 7919 + 13; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; }, N = Math.floor(dur * taux), out = new Float32Array(N), base = 250 - 185 * f ** 0.6;
  let ph = 0, derive = 0, cible = 0, per = 1, amp = 1, trou = 0, prec = 0;
  for (let i = 0; i < N; i++) {
    const t = i / taux, k = t / dur;
    if (i % 900 === 0) { cible = (r() - 0.5) * (0.35 + 0.35 * f); if (r() < 0.07 + 0.1 * k) trou = 0.02 + r() * 0.05; }
    derive += (cible - derive) * 0.0016; trou -= 1 / taux;
    const chute = k < 0.08 ? 1.5 - k * 6 : 1.02 - 0.4 * k * f + (f < 0.5 ? 0.9 * Math.max(0, k - 0.6) : 0) - 0.35 * Math.max(0, k - 0.75) * f, freq = Math.max(17, base * chute * (1 + derive) * per);
    ph += freq / taux; if (ph >= 1) { ph -= 1; per = 1 + (r() - 0.5) * (0.12 + 0.3 * k); amp = 0.72 + r() * 0.4; }
    const ouvre = ph < 0.42 ? Math.sin(Math.PI * ph / 0.42) : 0, claque = ouvre ** 0.55 * 1.25 - 0.4, souffle = (r() * 2 - 1) * (0.22 + 0.5 * ouvre) * (0.45 + 0.35 * f);
    let v = (claque + souffle) * amp * (trou > 0 ? 0.12 : 1); prec += (v - prec) * (0.34 - 0.12 * f); v = prec;
    out[i] = Math.tanh(v * (1.3 + 2.2 * f)) * Math.min(1, t / 0.008) * Math.min(1, (dur - t) / (0.05 + 0.25 * f * dur));
  }
  return out;
}
export function prout(f, dur, { graine = 1, ralenti = 1, vol = 1 } = {}) {
  const s = pret(); if (!s) return; const { ctx } = s, t = ctx.currentTime, d = echantillon(f, dur, 22050, graine), b = ctx.createBuffer(1, d.length, 22050); b.copyToChannel(d, 0);
  const n = garder(ctx.createBufferSource()); n.buffer = b; n.playbackRate.value = 1 / ralenti; const g = ctx.createGain(); g.gain.value = (0.16 + 1.25 * f) * vol; // plus il est gros, plus il est fort
  const c1 = ctx.createBiquadFilter(); c1.type = 'peaking'; c1.frequency.value = 520 - 260 * f; c1.gain.value = 9; c1.Q.value = 1.6; const c2 = ctx.createBiquadFilter(); c2.type = 'lowpass'; c2.frequency.value = 3400 - 1300 * f; n.connect(c1).connect(c2).connect(g).connect(sortie); n.start(t);
  if (f > 0.35) { note(58 - 20 * f, { vol: 0.9 * f * vol, dur: dur * ralenti, to: 26 }); bruit(170, { vol: 1.1 * f * vol, dur: dur * ralenti * 1.2, to: 60, type: 'lowpass' }); }
}
// Son d'ensemble pour une ambiance tenue (siffle, gronde) : plusieurs oscillateurs dans un filtre.
const accord = (l, o) => l.forEach((f, i) => note(f, { ...o, dans: (o.dans || 0) + i * (o.pas || 0) }));
const SONS = {
  croc: () => { bruit(2300 + Math.random() * 900, { vol: 0.34, dur: 0.05 }); bruit(900, { vol: 0.3, dur: 0.07, dans: 0.03 }); note(300 + Math.random() * 80, { type: 'triangle', vol: 0.14, dur: 0.06, to: 170 }); },
  burger: () => { note(660, { type: 'square', vol: 0.09, dur: 0.09 }); note(990, { type: 'square', vol: 0.09, dur: 0.14, dans: 0.07 }); note(140, { vol: 0.3, dur: 0.12, to: 80 }); },
  hoquet: () => { note(330, { type: 'sawtooth', vol: 0.16, dur: 0.13, to: 720 }); note(180, { type: 'square', vol: 0.1, dur: 0.2, dans: 0.12, to: 110 }); },
  rot: () => prout(0.32, 0.5, { graine: 9, vol: 0.5 }),
  gargouille: (v = 1) => { for (let i = 0; i < 7; i++) note(70 + Math.random() * 70, { vol: 0.28 * v, dur: 0.16, dans: i * 0.13 + Math.random() * 0.05, to: 120 + Math.random() * 90 }); },
  tension: (dur = 1.2) => { note(90, { type: 'sawtooth', vol: 0.2, dur, to: 330, att: dur * 0.8 }); note(720, { vol: 0.1, dur, to: 1500, att: dur * 0.85 }); },
  saut: () => note(260, { vol: 0.28, dur: 0.24, to: 620 }),
  teleport: () => { note(160, { vol: 0.32, dur: 1.3, to: 1500 }); bruit(600, { vol: 0.3, dur: 1.3, to: 5200, att: 0.8 }); accord([1047, 1319, 1568, 2093], { vol: 0.13, dur: 0.5, dans: 1.15, pas: 0.05 }); },
  vent: (dur = 3, v = 0.25) => bruit(420, { vol: v, dur, to: 950, att: dur * 0.4, q: 1.4 }),
  accordeon: () => [[0, 659], [0.28, 784], [0.56, 740], [0.84, 659], [1.12, 622], [1.4, 659], [1.96, 494], [2.5, 523], [2.78, 659], [3.06, 831], [3.34, 880]].forEach(([d, f]) => { for (const k of [1, 1.006, 0.5]) note(f * k, { type: 'sawtooth', vol: 0.1, dur: 0.34, dans: d, att: 0.04 }); }),
  gong: () => { accord([98, 147, 233, 311], { vol: 0.24, dur: 1.8 }); bruit(3000, { vol: 0.12, dur: 0.6 }); },
  ecroule: (f = 0.5) => { for (let i = 0; i < 3 + f * 6; i++) bruit(160 + Math.random() * 260, { vol: 0.35 + 0.4 * f, dur: 0.4, dans: i * 0.13 + Math.random() * 0.1 }); note(75, { vol: 0.5 * f, dur: 0.9, to: 32 }); },
  verdict: (f) => { note(f > 0.6 ? 196 : 392, { type: 'square', vol: 0.2, dur: 0.12 }); note(f > 0.6 ? 131 : 523, { type: 'square', vol: 0.24, dur: 0.4, dans: 0.13 }); },
  rembobine: () => { for (let i = 0; i < 16; i++) note(700 + (i % 4) * 260 + i * 60, { type: 'square', vol: 0.06, dur: 0.07, dans: i * 0.075, to: 1700 }); bruit(3600, { vol: 0.2, dur: 1.3, to: 900 }); },
  impact: () => { note(110, { vol: 1, dur: 1.1, to: 28 }); bruit(240, { vol: 0.9, dur: 0.7, type: 'lowpass' }); accord([73, 110, 147], { type: 'sawtooth', vol: 0.1, dur: 1.2 }); },
  coeur: (n = 4) => { for (let i = 0; i < n; i++) for (const d of [0, 0.2]) note(62, { vol: 0.85, dur: 0.17, to: 38, dans: i * 0.72 + d }); },
  sirene: (dur = 4) => { const s = pret(); if (!s) return; const { ctx } = s, t = ctx.currentTime; for (const k of [1, 1.01]) { const o = garder(ctx.createOscillator()), g = ctx.createGain(); o.type = 'sawtooth'; for (let i = 0; i < dur; i++) { o.frequency.setValueAtTime(330 * k, t + i); o.frequency.linearRampToValueAtTime(680 * k, t + i + 0.55); o.frequency.linearRampToValueAtTime(330 * k, t + i + 1); } g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2, t + 0.3); g.gain.setValueAtTime(0.2, t + dur - 0.3); g.gain.linearRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(sortie); o.start(t); o.stop(t + dur); } },
  siffle: (dur = 2) => { note(1900, { vol: 0.2, dur: dur * 1.3, to: 320, att: 0.05 }); note(1915, { type: 'triangle', vol: 0.08, dur: dur * 1.3, to: 322, att: 0.05 }); },
  nucleaire: () => { note(70, { vol: 1.3, dur: 3.2, to: 20 }); bruit(900, { vol: 1.3, dur: 0.5, type: 'lowpass' }); bruit(260, { vol: 1.2, dur: 3.4, to: 50, type: 'lowpass' }); note(45, { type: 'sawtooth', vol: 0.3, dur: 2.6, to: 22 }); },
  goutte: () => note(1100, { vol: 0.16, dur: 0.09, to: 500 }),
  tonnerre: (v = 1) => { bruit(3200, { vol: 0.7 * v, dur: 0.09 }); bruit(1100, { vol: 0.7 * v, dur: 0.25, to: 180 }); bruit(150, { vol: 0.9 * v, dur: 1.5, to: 50, type: 'lowpass', dans: 0.05 }); },
  choeur: (dur = 3) => { for (const [i, f] of [73.4, 110, 146.8, 220, 293.7, 440].entries()) for (const k of [0.996, 1.004]) note(f * k, { type: i < 2 ? 'sawtooth' : 'triangle', vol: i < 2 ? 0.09 : 0.1, dur: dur * 1.25, att: 0.5 }); accord([293.7, 349.2, 440, 587.3], { type: 'triangle', vol: 0.15, dur: 1.3, dans: dur * 0.42, pas: 0.09 }); },
  vague: (dur = 2) => { bruit(500, { vol: 0.8, dur, to: 180, att: 0.4, type: 'lowpass' }); bruit(2600, { vol: 0.25, dur: dur * 0.8, att: 0.5 }); },
  renifle: () => { bruit(1500, { vol: 0.95, dur: 0.24, to: 2600, att: 0.12, q: 3 }); bruit(1500, { vol: 1.1, dur: 0.3, to: 3000, att: 0.18, dans: 0.36, q: 3 }); },
  beurk: () => { note(210, { type: 'sawtooth', vol: 0.2, dur: 0.9, to: 75 }); note(140, { type: 'square', vol: 0.12, dur: 1.2, to: 48, dans: 0.15 }); },
  espace: () => { accord([55, 82.4, 110], { type: 'triangle', vol: 0.22, dur: 2.6, att: 0.3 }); },
  tombe: () => { note(380, { vol: 0.24, dur: 0.3, to: 90 }); bruit(260, { vol: 0.5, dur: 0.14, dans: 0.26 }); },
  ange: (i = 0) => accord([784, 988, 1175, 1568].map((f) => f * (1 + (i % 3) * 0.06)), { vol: 0.06, dur: 0.7, pas: 0.07 }),
  rire: () => { let t = 0; for (let k = 0; k < 3; k++) { for (let i = 0; i < 6; i++) { const f = 330 - i * 16 + k * 26; for (const h of [1, 2.02]) note(f * h, { type: 'sawtooth', vol: h > 1 ? 0.12 : 0.3, dur: 0.11, to: f * h * 0.82, dans: t, att: 0.015 }); bruit(1300, { vol: 0.24, dur: 0.07, dans: t }); t += 0.145; } t += 0.3; } },
  // Le prout ridicule : un couinement minuscule, un grillon, puis toute la bande qui rigole.
  pouic: () => { note(1350, { vol: 0.5, dur: 0.12, to: 2300, att: 0.02 }); note(2700, { type: 'triangle', vol: 0.18, dur: 0.1, to: 3900, att: 0.02 }); note(1900, { vol: 0.28, dur: 0.09, to: 1500, dans: 0.14 }); },
  roulement: (dur = 2) => { for (let d = 0; d < dur - 0.04; d += 0.048) { const k = d / dur; bruit(330 + Math.random() * 90, { vol: 0.6 + 2 * k, dur: 0.07, dans: d }); bruit(2600, { vol: 0.12 + 0.4 * k, dur: 0.04, dans: d }); } },
  grillon: () => { for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) note(4300, { vol: 0.16, dur: 0.035, dans: k * 0.36 + i * 0.05 }); },
  foule: (n = 4) => { for (let v = 0; v < Math.min(6, n); v++) { const base = [300, 410, 250, 520, 350, 460][v]; let d = v * 0.11; for (let i = 0; i < 13; i++) { const f = base * (1.18 - (i % 6) * 0.06); note(f, { type: 'sawtooth', vol: 0.32, dur: 0.1, to: f * 0.8, dans: d, att: 0.015 }); note(f * 2.02, { type: 'triangle', vol: 0.22, dur: 0.09, to: f * 1.6, dans: d, att: 0.015 }); bruit(1300, { vol: 0.25, dur: 0.06, dans: d }); d += 0.135 + v * 0.008 + (i % 6 === 5 ? 0.17 : 0); } } },
  ballon: (dur = 1.9) => { for (let d = 0; d < dur; d += 0.075) { const k = d / dur, f = 620 - 260 * k + 210 * Math.sin(d * 13); note(f, { type: 'sawtooth', vol: 0.42 * (1 - k * 0.5), dur: 0.1, to: f * 0.82, dans: d }); } },
  fusee: (dur = 1.5) => { bruit(300, { vol: 1.1, dur, to: 1500, att: 0.08, type: 'lowpass' }); note(80, { type: 'sawtooth', vol: 0.28, dur, to: 520, att: 0.1 }); },
  tornade: (dur = 3) => { bruit(260, { vol: 2.8, dur, to: 780, att: dur * 0.4, q: 2.2 }); bruit(900, { vol: 1.2, dur, to: 380, att: dur * 0.5, q: 3 }); },
  charge: (dur = 2.6) => { note(38, { type: 'sawtooth', vol: 0.34, dur: dur * 1.15, to: 150, att: dur * 0.85 }); note(180, { type: 'triangle', vol: 0.3, dur: dur * 1.1, to: 1700, att: dur * 0.9 }); bruit(300, { vol: 0.7, dur: dur * 1.1, to: 3000, att: dur * 0.9 }); },
  // Bruitages des animations.
  pop: () => { note(420, { vol: 0.5, dur: 0.07, to: 1100 }); bruit(1800, { vol: 0.6, dur: 0.04 }); },
  pouet: () => { for (const k of [1, 1.01]) note(311 * k, { type: 'sawtooth', vol: 0.3, dur: 0.28, to: 294 * k }); note(622, { type: 'square', vol: 0.1, dur: 0.26 }); },
  coin: () => { for (const d of [0, 0.15]) { note(520, { type: 'sawtooth', vol: 0.34, dur: 0.11, to: 330, dans: d }); bruit(1300, { vol: 0.4, dur: 0.1, dans: d, q: 5 }); } },
  cui: () => { for (const d of [0, 0.12]) note(2300, { vol: 0.28, dur: 0.09, to: 3300, dans: d }); note(300, { type: 'triangle', vol: 0.3, dur: 0.25, to: 390, dans: 0.25 }); },
  cotcot: () => { for (const d of [0, 0.09, 0.18]) note(620, { type: 'sawtooth', vol: 0.22, dur: 0.06, to: 480, dans: d }); note(560, { type: 'sawtooth', vol: 0.3, dur: 0.26, to: 940, dans: 0.28 }); },
  croa: () => { for (let i = 0; i < 7; i++) note(150 + i * 9, { type: 'square', vol: 0.26, dur: 0.035, dans: i * 0.034 }); bruit(700, { vol: 0.4, dur: 0.24, q: 4 }); },
  bourdon: (dur = 2) => { for (const k of [1, 1.03]) note(185 * k, { type: 'sawtooth', vol: 0.16, dur: dur * 1.3, to: 215 * k, att: 0.1 }); },
  boing: () => { for (let i = 0; i < 5; i++) note(170 + (i % 2) * 130, { type: 'triangle', vol: 0.5 - i * 0.08, dur: 0.12, to: 360 - (i % 2) * 90, dans: i * 0.075 }); },
  cloche: () => { for (const [f, v] of [[523, 0.4], [1046, 0.2], [1400, 0.16], [2093, 0.08]]) note(f, { vol: v, dur: 1.5 }); },
  bulle: () => { for (let i = 0; i < 4; i++) note(420 + i * 130, { vol: 0.32, dur: 0.1, to: 900 + i * 190, dans: i * 0.09 }); },
  glisse: () => { note(380, { vol: 0.36, dur: 0.5, to: 1600 }); bruit(2400, { vol: 0.25, dur: 0.5, to: 5200 }); },
  tictac: (dur = 1) => { for (let d = 0, i = 0; d < dur; d += 0.2, i++) { note(i % 2 ? 1500 : 2000, { type: 'square', vol: 0.2, dur: 0.03, dans: d }); bruit(3400, { vol: 0.3, dur: 0.02, dans: d }); } },
  reveil: () => { for (let i = 0; i < 10; i++) note(i % 2 ? 1760 : 2217, { type: 'square', vol: 0.2, dur: 0.05, dans: i * 0.055 }); },
  moteur: (dur = 1.6) => { for (let d = 0; d < dur; d += 0.055) { const k = d / dur; note(80 + 70 * Math.sin(k * Math.PI), { type: 'sawtooth', vol: 0.4, dur: 0.05, dans: d }); bruit(500 + 500 * k, { vol: 0.35, dur: 0.04, dans: d }); } },
  trompette: () => [[0, 392], [0.16, 523], [0.32, 659], [0.5, 784], [0.82, 659], [1, 784]].forEach(([d, f], i) => { for (const k of [1, 2.01]) note(f * k, { type: 'sawtooth', vol: k > 1 ? 0.1 : 0.26, dur: i === 5 ? 0.6 : 0.17, dans: d, att: 0.02 }); }),
  disco: (dur = 2) => { for (let d = 0, i = 0; d < dur; d += 0.125, i++) { if (i % 4 === 0) note(130, { vol: 0.9, dur: 0.14, to: 45, dans: d }); if (i % 4 === 2) bruit(7000, { vol: 0.5, dur: 0.05, dans: d }); note([110, 110, 220, 165, 131, 131, 262, 196][i % 8], { type: 'sawtooth', vol: 0.24, dur: 0.1, dans: d }); } },
  bravo: () => { for (let i = 0; i < 45; i++) bruit(1100 + Math.random() * 1300, { vol: 0.5, dur: 0.03, dans: Math.random() * 1.5, q: 1.6 }); for (const f of [420, 520, 640]) note(f, { type: 'triangle', vol: 0.14, dur: 0.7, to: f * 1.25, att: 0.15 }); },
  canon: () => { note(150, { vol: 1.2, dur: 0.7, to: 30 }); bruit(700, { vol: 1.3, dur: 0.35, to: 120, type: 'lowpass' }); },
  quilles: () => { for (let i = 0; i < 9; i++) { note(700 + Math.random() * 700, { type: 'triangle', vol: 0.4, dur: 0.09, dans: Math.random() * 0.4 }); bruit(1500 + Math.random() * 900, { vol: 0.5, dur: 0.05, dans: Math.random() * 0.4 }); } note(120, { vol: 0.8, dur: 0.3, to: 50 }); },
  gonfle: (dur = 1.4) => { for (let d = 0, i = 0; d < dur; d += 0.24, i++) { bruit(900 + i * 220, { vol: 0.7, dur: 0.18, to: 1700 + i * 260, dans: d, att: 0.05 }); note(200 + i * 45, { type: 'triangle', vol: 0.3, dur: 0.17, to: 270 + i * 50, dans: d }); } },
  chasse: () => { bruit(500, { vol: 1.2, dur: 1.5, to: 1900, att: 0.1 }); bruit(1400, { vol: 0.6, dur: 1.7, to: 300, att: 0.4 }); for (let i = 0; i < 8; i++) note(190 - i * 9, { vol: 0.3, dur: 0.1, to: 340, dans: 0.8 + i * 0.1 }); },
  soucoupe: (dur = 2) => { for (let d = 0; d < dur; d += 0.12) note(520 + 220 * Math.sin(d * 9), { vol: 0.28, dur: 0.15, to: 520 + 220 * Math.sin((d + 0.12) * 9), dans: d, att: 0.03 }); note(95, { type: 'sawtooth', vol: 0.12, dur: dur * 1.2 }); },
  baleine: () => { note(170, { vol: 0.5, dur: 1.5, to: 430, att: 0.3 }); note(255, { type: 'triangle', vol: 0.26, dur: 1.4, to: 130, dans: 0.4, att: 0.3 }); },
  geyser: () => { bruit(600, { vol: 1.1, dur: 1.2, to: 2600, att: 0.12 }); note(70, { vol: 0.6, dur: 0.6, to: 170 }); },
  rugit: () => { for (const f of [82, 87, 124]) note(f, { type: 'sawtooth', vol: 0.36, dur: 1.2, to: f * 0.55, att: 0.12 }); bruit(420, { vol: 1.3, dur: 1.2, to: 170, att: 0.1, q: 1.4 }); },
  feu: () => { bruit(500, { vol: 0.9, dur: 0.5, to: 120, type: 'lowpass' }); note(110, { vol: 0.7, dur: 0.35, to: 40 }); for (let i = 0; i < 12; i++) bruit(3500 + Math.random() * 2600, { vol: 0.36, dur: 0.03, dans: 0.15 + Math.random() * 0.7 }); },
  bip: () => { for (const d of [0, 0.13]) note(1320, { type: 'square', vol: 0.16, dur: 0.07, dans: d }); },
  piano: () => { [131, 139, 185, 196, 277, 392, 415, 554].forEach((f, i) => { note(f, { type: 'triangle', vol: 0.34, dur: 1.3, dans: i * 0.008 }); }); bruit(300, { vol: 0.8, dur: 0.3, type: 'lowpass' }); },
  mords: () => { bruit(1900, { vol: 0.9, dur: 0.05 }); bruit(700, { vol: 0.9, dur: 0.09, dans: 0.05 }); note(95, { vol: 0.6, dur: 0.16, to: 60 }); },
  laser: () => { note(1900, { type: 'sawtooth', vol: 0.3, dur: 0.28, to: 170 }); note(2800, { type: 'square', vol: 0.12, dur: 0.22, to: 260 }); },
  verre: () => { for (let i = 0; i < 12; i++) note(1900 + Math.random() * 3200, { type: 'triangle', vol: 0.24, dur: 0.12, dans: Math.random() * 0.3 }); bruit(6000, { vol: 0.5, dur: 0.12 }); },
  aspire: (dur = 2.4) => { bruit(3200, { vol: 1, dur: dur * 1.1, to: 160, att: dur * 0.7, q: 2 }); note(420, { vol: 0.34, dur: dur * 1.1, to: 32, att: dur * 0.5 }); },
  oh: () => { for (const f of [262, 330, 392]) note(f, { type: 'triangle', vol: 0.26, dur: 0.9, to: f * 0.84, att: 0.12 }); },
  soupir: () => { bruit(1200, { vol: 0.5, dur: 1, to: 420, att: 0.25 }); note(330, { type: 'triangle', vol: 0.2, dur: 0.9, to: 190, att: 0.2 }); },
  'raté': () => { for (let i = 0; i < 3; i++) { bruit(900, { vol: 0.7, dur: 0.05, dans: i * 0.09 }); note(150 - i * 25, { type: 'square', vol: 0.24, dur: 0.06, dans: i * 0.09 }); } },
  sonne: (dur = 2.4) => note(3150, { vol: 0.045, dur, att: 0.05 }),
};
export const sons = habiller('prout', SONS);
