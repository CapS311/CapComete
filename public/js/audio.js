// Bruitages et musique originale, générés par le navigateur (aucun fichier audio).
let ctx, master, music, noiseBuf, muted = localStorage.getItem('muet') === '1', mood = 'calme', step = 0, next = 0, motif = [];
const hz = (n) => 440 * 2 ** ((n - 69) / 12);

export function unlock() {
  if (ctx) { ctx.resume(); return; }
  ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
  music = ctx.createGain(); music.gain.value = 0.3; music.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  next = ctx.currentTime + 0.1; setInterval(schedule, 60);
}
export const isMuted = () => muted;
// Pour les mini-jeux qui fabriquent leurs propres sons.
export const atelierSon = () => (ctx?.state === 'running' ? { ctx, master, music, noiseBuf } : null);
export function toggleMute() { muted = !muted; localStorage.setItem('muet', muted ? '1' : '0'); if (master) master.gain.value = muted ? 0 : 0.5; }
export function setMood(m) { if (m !== mood) { mood = m; motif = []; step = 0; } }

function tone(f, at, dur, { type = 'triangle', vol = 0.3, to = null, out = master } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, at);
  if (to) o.frequency.exponentialRampToValueAtTime(to, at + dur);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, at + dur);
  o.connect(g).connect(out); o.start(at); o.stop(at + dur + 0.02);
}
function hiss(at, dur, freq, vol, out = master) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0008, at + dur); s.connect(f).connect(g).connect(out); s.start(at); s.stop(at + dur);
}

// Musique : grille d'accords par ambiance, mélodie tirée au hasard puis répétée pour former un thème.
const MOODS = {
  calme: { bpm: 96, chords: [[53, 57, 60, 64], [50, 53, 57, 60], [55, 58, 62, 65], [48, 52, 55, 58]] },
  plateau: { bpm: 112, chords: [[50, 54, 57, 61], [55, 59, 62, 66], [52, 55, 59, 62], [57, 61, 64, 67]] },
  temple: { bpm: 138, chords: [[45, 49, 52, 55], [46, 50, 53, 57], [45, 49, 52, 58], [43, 46, 50, 53]] },
  action: { bpm: 152, chords: [[45, 48, 52, 55], [41, 45, 48, 52], [50, 53, 57, 60], [52, 56, 59, 62]] },
};
function schedule() {
  if (!ctx || ctx.state !== 'running') return;
  if (next < ctx.currentTime - 0.3) next = ctx.currentTime + 0.05;
  const m = MOODS[mood], six = 60 / m.bpm / 4;
  while (next < ctx.currentTime + 0.18) {
    if (!motif.length) motif = Array.from({ length: 32 }, (_, i) => (Math.random() < (i % 4 === 0 ? 0.75 : i % 2 === 0 ? 0.5 : 0.14) ? Math.floor(Math.random() * 4) + (Math.random() < 0.25 ? 4 : 0) : null));
    const ch = m.chords[Math.floor(step / 16) % 4], s = step % 16, o = { out: music };
    if (s % 8 === 0 || s === 6) tone(hz(ch[s === 6 ? 2 : 0] - 12), next, 0.3, { ...o, type: 'triangle', vol: 0.55 });
    if (s % 4 === 2) for (const n of ch.slice(1)) tone(hz(n + 12), next, 0.13, { ...o, type: 'square', vol: 0.05 });
    const n = motif[(step + (Math.floor(step / 64) % 2) * 8) % 32];
    if (n !== null && Math.floor(step / 128) % 3 !== 2) tone(hz(ch[n % 4] + (n > 3 ? 36 : 24)), next, 0.24, { ...o, type: 'triangle', vol: 0.24 });
    if (s % 8 === 0) tone(130, next, 0.13, { ...o, type: 'sine', vol: 0.7, to: 45 });
    if (s % 8 === 4) hiss(next, 0.11, 1900, 0.3, music);
    if (s % 2 === 0) hiss(next, 0.03, 8500, 0.14, music);
    step++; next += six;
    if (step % 256 === 0) motif = [];
  }
}

const seq = (notes, gap, o) => notes.forEach((n, i) => tone(hz(n), ctx.currentTime + i * gap, 0.22, o));
const SFX = {
  move: () => tone(620, ctx.currentTime, 0.05, { type: 'square', vol: 0.06 }),
  ok: () => seq([74, 79], 0.06, { type: 'square', vol: 0.1 }),
  hop: () => tone(300, ctx.currentTime, 0.12, { vol: 0.25, to: 560 }),
  coin: () => seq([81, 88], 0.06, { type: 'square', vol: 0.09 }),
  lose: () => tone(320, ctx.currentTime, 0.4, { type: 'sawtooth', vol: 0.12, to: 110 }),
  deLance: () => { hiss(ctx.currentTime, 0.22, 1300, 0.3); tone(300, ctx.currentTime, 0.2, { type: 'sine', vol: 0.16, to: 760 }); },
  deTape: () => { hiss(ctx.currentTime, 0.035, 2700, 1.1); tone(1150, ctx.currentTime, 0.05, { type: 'triangle', vol: 0.3, to: 620 }); tone(210, ctx.currentTime, 0.08, { type: 'sine', vol: 0.4, to: 90 }); },
  deTouche: () => { hiss(ctx.currentTime, 0.022, 3300, 0.5); tone(1400, ctx.currentTime, 0.03, { type: 'triangle', vol: 0.14, to: 900 }); },
  ...Object.fromEntries([72, 76, 79].map((n, i) => [`deChiffre${i}`, () => seq([n, n + 12], 0.05, { vol: 0.26 })])),
  deTotal: () => { seq([72, 76, 79, 84], 0.05, { vol: 0.28 }); hiss(ctx.currentTime, 0.3, 6200, 0.12); },
  roll: () => { for (let i = 0; i < 9; i++) hiss(ctx.currentTime + i * 0.1, 0.05, 1500 + (i % 3) * 700, 0.4); setTimeout(() => seq([72, 76, 79], 0.05, { vol: 0.25 }), 950); },
  cran: () => { tone(1250, ctx.currentTime, 0.045, { type: 'triangle', vol: 0.2, to: 700 }); hiss(ctx.currentTime, 0.018, 3000, 0.3); },
  elu: () => { seq([67, 72, 76, 79, 84, 88], 0.06, { type: 'triangle', vol: 0.28 }); hiss(ctx.currentTime, 0.5, 6200, 0.16); tone(130, ctx.currentTime, 0.3, { type: 'sine', vol: 0.5, to: 50 }); },
  item: () => seq([67, 71, 74, 78], 0.07, { vol: 0.22 }),
  comet: () => { seq([62, 66, 69, 74, 78, 81, 86], 0.1, { vol: 0.3 }); hiss(ctx.currentTime, 0.5, 6000, 0.15); },
  boom: () => { hiss(ctx.currentTime, 0.45, 260, 1.3); tone(150, ctx.currentTime, 0.4, { type: 'sine', vol: 0.6, to: 35 }); },
  hit: () => { hiss(ctx.currentTime, 0.12, 900, 0.7); tone(210, ctx.currentTime, 0.12, { vol: 0.3, to: 80 }); },
  warp: () => tone(180, ctx.currentTime, 1.1, { type: 'sine', vol: 0.28, to: 1300 }),
  ...Object.fromEntries([79, 76, 72, 67].map((n, i) => [`cloche${i}`, () => { tone(hz(n), ctx.currentTime, 0.5, { type: 'sine', vol: 0.4 }); tone(hz(n + 12), ctx.currentTime, 0.3, { type: 'sine', vol: 0.12 }); }])),
  charge: () => { hiss(ctx.currentTime, 0.16, 1500, 0.28); tone(240, ctx.currentTime, 0.15, { vol: 0.14, to: 520 }); },
  choc: () => { hiss(ctx.currentTime, 0.09, 700, 0.8); tone(190, ctx.currentTime, 0.16, { type: 'sine', vol: 0.6, to: 60 }); tone(660, ctx.currentTime, 0.08, { vol: 0.16, to: 330 }); },
  vide: () => { tone(980, ctx.currentTime, 0.75, { type: 'sine', vol: 0.3, to: 120 }); hiss(ctx.currentTime + 0.05, 0.6, 900, 0.18); },
  alerte: () => [0, 0.32, 0.64].forEach((d) => tone(hz(76), ctx.currentTime + d, 0.15, { type: 'square', vol: 0.08 })),
  chute: () => { hiss(ctx.currentTime, 0.5, 240, 1); tone(120, ctx.currentTime, 0.5, { type: 'sine', vol: 0.45, to: 38 }); },
  craque: () => { hiss(ctx.currentTime, 0.05, 2600, 0.3); tone(420, ctx.currentTime, 0.07, { type: 'triangle', vol: 0.16, to: 250 }); hiss(ctx.currentTime + 0.07, 0.04, 1900, 0.2); },
  croule: () => { hiss(ctx.currentTime, 0.2, 520, 0.3); tone(170, ctx.currentTime, 0.18, { type: 'sine', vol: 0.16, to: 70 }); },
  coup: () => { hiss(ctx.currentTime, 0.12, 1300, 0.35); tone(320, ctx.currentTime, 0.1, { vol: 0.12, to: 620 }); },
  ko: () => { hiss(ctx.currentTime, 0.1, 650, 0.9); tone(180, ctx.currentTime, 0.18, { type: 'sine', vol: 0.65, to: 55 }); [88, 91, 88, 91].forEach((n, i) => tone(hz(n), ctx.currentTime + 0.14 + i * 0.09, 0.1, { type: 'sine', vol: 0.13 })); },
  rayon: () => { hiss(ctx.currentTime, 0.22, 2600, 0.6); tone(880, ctx.currentTime, 0.16, { type: 'sawtooth', vol: 0.14, to: 160 }); tone(260, ctx.currentTime + 0.05, 0.6, { type: 'sine', vol: 0.3, to: 1100 }); },
  tache: () => { tone(340, ctx.currentTime, 0.16, { type: 'sine', vol: 0.3, to: 110 }); hiss(ctx.currentTime, 0.14, 900, 0.4); },
  gerbe: () => { tone(130, ctx.currentTime, 0.3, { type: 'sine', vol: 0.55, to: 50 }); hiss(ctx.currentTime, 0.3, 700, 0.6); },
  goutte: () => tone(420 + Math.random() * 260, ctx.currentTime, 0.09, { type: 'sine', vol: 0.12, to: 170 }),
  pris: () => seq([72, 79, 84, 91], 0.05, { type: 'triangle', vol: 0.28 }),
  final: () => seq([79, 79, 86], 0.09, { type: 'triangle', vol: 0.28 }),
  annonce: () => seq([79, 84, 88], 0.05, { type: 'triangle', vol: 0.26 }),
  change: () => { tone(620, ctx.currentTime, 0.2, { type: 'square', vol: 0.1, to: 300 }); seq([76, 83, 88], 0.05, { type: 'triangle', vol: 0.28 }); },
  tombe: () => { tone(420, ctx.currentTime, 0.35, { type: 'sine', vol: 0.3, to: 90 }); hiss(ctx.currentTime, 0.18, 700, 0.35); },
  plouf: () => { tone(260, ctx.currentTime, 0.22, { type: 'sine', vol: 0.4, to: 70 }); hiss(ctx.currentTime + 0.03, 0.22, 420, 0.5); },
  pose: () => tone(1240, ctx.currentTime, 0.07, { type: 'sine', vol: 0.05, to: 900 }),
  sac: () => seq([76, 81, 85, 88, 93], 0.05, { type: 'square', vol: 0.09 }),
  perte: () => [88, 84, 79, 74].forEach((n, i) => tone(hz(n), ctx.currentTime + 0.12 + i * 0.07, 0.12, { type: 'square', vol: 0.07 })),
  or: () => { seq([69, 73, 76, 81, 85, 88], 0.07, { vol: 0.24 }); hiss(ctx.currentTime, 0.45, 6500, 0.12); },
  rebond: () => tone(330, ctx.currentTime, 0.1, { type: 'sine', vol: 0.16, to: 620 }),
  trombone: () => { tone(260, ctx.currentTime, 0.34, { type: 'triangle', vol: 0.26, to: 1250 }); tone(520, ctx.currentTime + 0.04, 0.26, { type: 'sine', vol: 0.12, to: 1900 }); },
  tete: () => { tone(200, ctx.currentTime, 0.12, { type: 'sine', vol: 0.5, to: 90 }); seq([79, 86], 0.06, { type: 'triangle', vol: 0.2 }); },
  dissipe: () => hiss(ctx.currentTime, 0.16, 4200, 0.12),
  dechire: () => { for (let i = 0; i < 4; i++) hiss(ctx.currentTime + i * 0.035, 0.05, 2400 + i * 900, 0.32); },
  sortie: () => { tone(620, ctx.currentTime, 0.5, { type: 'sine', vol: 0.28, to: 110 }); hiss(ctx.currentTime + 0.25, 0.3, 1500, 0.3); },
  gronde: () => { hiss(ctx.currentTime, 0.42, 95, 1.1); tone(46 + Math.random() * 8, ctx.currentTime, 0.36, { type: 'sine', vol: 0.3, to: 34 }); },
  cogne: () => { hiss(ctx.currentTime, 0.1, 480, 0.9); tone(150, ctx.currentTime, 0.2, { type: 'sine', vol: 0.6, to: 48 }); },
  jarre: () => { hiss(ctx.currentTime, 0.08, 3200, 0.4); [1500, 2100, 1750].forEach((f, i) => tone(f, ctx.currentTime + i * 0.035, 0.09, { type: 'triangle', vol: 0.12, to: f * 0.6 })); },
  ecrase: () => { hiss(ctx.currentTime, 0.3, 200, 1.4); tone(110, ctx.currentTime, 0.3, { type: 'sine', vol: 0.7, to: 32 }); tone(700, ctx.currentTime + 0.05, 0.35, { type: 'sine', vol: 0.18, to: 130 }); },
  embrase: () => { hiss(ctx.currentTime, 0.5, 700, 1); tone(90, ctx.currentTime, 0.6, { type: 'sawtooth', vol: 0.16, to: 320 }); seq([57, 58, 61, 64], 0.09, { type: 'square', vol: 0.12 }); },
  vague: () => hiss(ctx.currentTime, 0.9, 420, 0.16),
  corne: () => { for (const [d, l] of [[0, 0.3], [0.42, 0.85]]) for (const [f, v] of [[196, 0.2], [247, 0.14], [98, 0.22]]) tone(f, ctx.currentTime + d, l, { type: 'sawtooth', vol: v, to: f * 0.985 }); },
  rame: () => hiss(ctx.currentTime, 0.14, 700, 0.35),
  souffle: () => { hiss(ctx.currentTime, 0.35, 900, 0.35); tone(220, ctx.currentTime, 0.4, { type: 'sine', vol: 0.16, to: 620 }); },
  pose2: () => { hiss(ctx.currentTime, 0.12, 420, 0.7); tone(170, ctx.currentTime, 0.16, { type: 'sine', vol: 0.5, to: 60 }); seq([79, 84], 0.06, { type: 'triangle', vol: 0.2 }); },
  scintille: () => seq([84, 88, 91, 96, 91, 96, 100], 0.09, { type: 'sine', vol: 0.12 }),
  fusee: () => { tone(500, ctx.currentTime, 0.18, { type: 'sine', vol: 0.12, to: 1400 }); hiss(ctx.currentTime + 0.16, 0.3, 3200, 0.45); tone(130, ctx.currentTime + 0.16, 0.2, { type: 'sine', vol: 0.35, to: 50 }); },
  file: () => { tone(1500, ctx.currentTime, 2.6, { type: 'sine', vol: 0.14, to: 260 }); for (let i = 0; i < 9; i++) hiss(ctx.currentTime + i * 0.3, 0.42, 1100 + i * 260, 0.2); },
  impact: () => { hiss(ctx.currentTime, 0.5, 180, 1.4); tone(130, ctx.currentTime, 0.55, { type: 'sine', vol: 0.75, to: 30 }); },
  fanfare: () => { seq([67, 67, 67, 72], 0.13, { type: 'square', vol: 0.13 }); seq([60, 60, 60, 64], 0.13, { type: 'triangle', vol: 0.24 }); [76, 79, 84].forEach((n) => tone(hz(n), ctx.currentTime + 0.55, 0.6, { type: 'square', vol: 0.07 })); for (let i = 0; i < 10; i++) hiss(ctx.currentTime + 0.5 + i * 0.09, 0.07, 300, 0.4); },
  rideau: () => { hiss(ctx.currentTime, 0.45, 600, 0.5); tone(700, ctx.currentTime, 0.45, { type: 'sine', vol: 0.14, to: 190 }); },
  sifflet: () => [0, 0.16, 0.32].forEach((d, i) => { tone(2300, ctx.currentTime + d, i === 2 ? 0.55 : 0.12, { type: 'square', vol: 0.07, to: 2220 }); hiss(ctx.currentTime + d, i === 2 ? 0.4 : 0.1, 4200, 0.12); }),
  pie: () => [0, 0.09, 0.18, 0.27].forEach((d, i) => { tone(1500 - (i % 2) * 260, ctx.currentTime + d, 0.07, { type: 'sawtooth', vol: 0.09, to: 820 }); hiss(ctx.currentTime + d, 0.05, 2600, 0.22); }), // jacassement
  sirene: () => { for (let i = 0; i < 3; i++) { tone(520, ctx.currentTime + i * 0.36, 0.2, { type: 'square', vol: 0.09, to: 980 }); tone(980, ctx.currentTime + i * 0.36 + 0.18, 0.2, { type: 'square', vol: 0.09, to: 520 }); } },
  jingleSort: () => { seq([69, 72, 76, 81, 76, 81, 84, 88], 0.075, { type: 'square', vol: 0.11 }); seq([57, 57, 64, 69], 0.15, { type: 'triangle', vol: 0.26 }); hiss(ctx.currentTime + 0.6, 0.4, 6200, 0.14); },
  tick: () => tone(523, ctx.currentTime, 0.16, { type: 'square', vol: 0.13 }),
  go: () => tone(1046, ctx.currentTime, 0.45, { type: 'square', vol: 0.13 }),
  win: () => seq([67, 71, 74, 79, 74, 79, 83], 0.11, { type: 'square', vol: 0.12 }),
};
export function sfx(n) { if (ctx?.state === 'running' && !muted) SFX[n]?.(); }
