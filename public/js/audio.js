// Bruitages : paquets de /sons (table dans banque.js), sinon version calculée ici. Musique : fichiers de /musique (table dans musiques.js), enchaînés en fondu.
import { TABLE, AMBIANCES } from './banque.js';
import { MUSIQUES, MUSIQUES_SCENES, STYLES } from './musiques.js';
let ctx, master, music, sortie, volMusique, noiseBuf, muted = localStorage.getItem('muet') === '1', mood = 'calme', step = 0, next = 0, motif = [];
const hz = (n) => 440 * 2 ** ((n - 69) / 12);

export function unlock() {
  if (ctx) { ctx.resume(); return; }
  ctx = new AudioContext(); master = ctx.createGain(); sortie = ctx.createGain(); volMusique = ctx.createGain(); // bruitages et voix → master ; musique → music → volMusique ; tout → sortie
  const garde = ctx.createDynamicsCompressor(); garde.threshold.value = -4; garde.knee.value = 3; garde.ratio.value = 20; garde.attack.value = 0.002; garde.release.value = 0.12; sortie.connect(garde).connect(ctx.destination); // jamais de saturation, même au maximum
  master.connect(sortie); music = ctx.createGain(); music.gain.value = 0.3; music.connect(volMusique).connect(sortie); doser(0);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  next = ctx.currentTime + 0.1; setInterval(schedule, 60); setInterval(suivre, 250);
  for (const g of attente) preparer(g);
}
export const isMuted = () => muted;
// Pour les mini-jeux qui fabriquent leurs propres sons.
export const atelierSon = () => (ctx?.state === 'running' ? { ctx, master, music, noiseBuf } : null);
export function toggleMute() { muted = !muted; garderReglage('muet', muted ? '1' : '0'); doser(); }

// ——— Réglages du joueur, gardés sur son ordinateur ———
const NORMAL = 0.7; // position du curseur qui donne le volume prévu ; à fond, deux fois plus fort
const garderReglage = (k, v) => { try { localStorage.setItem(k, v); } catch { /* stockage plein ou refusé */ } };
const lu = (k) => { const v = parseFloat(localStorage.getItem(k)); return v >= 0 && v <= 1 ? v : NORMAL; }, volumes = { musique: lu('vol-musique'), bruitages: lu('vol-bruitages') };
function doser(lissage = 0.03) { if (!ctx) return; const t = ctx.currentTime, regle = (g, v) => { g.gain.cancelScheduledValues(t); if (lissage) g.gain.setTargetAtTime(v, t, lissage); else g.gain.value = v; }; regle(sortie, muted ? 0 : 1); regle(master, 0.5 * (volumes.bruitages / NORMAL) ** 2); regle(volMusique, 0.5 * (volumes.musique / NORMAL) ** 2); }
export const volume = (quoi) => volumes[quoi];
export function regleVolume(quoi, v) { volumes[quoi] = Math.min(1, Math.max(0, v)); garderReglage(`vol-${quoi}`, String(volumes[quoi])); if (muted && v > 0) toggleMute(); else doser(); }
// Musique choisie : 'auto' (selon le lieu), 'style:<id>' ou le nom d'un fichier.
const valable = (c) => c === 'auto' || STYLES.some((s) => c === `style:${s.id}` || s.morceaux.some((m) => m.f === c)); let choix = localStorage.getItem('musique'); if (!valable(choix)) choix = 'auto';
export const musiqueChoisie = () => choix;
export function choisirMusique(c) { if (!valable(c)) return; choix = c; garderReglage('musique', c); suivre(); }
export const enLecture = () => piste?.f ?? null;
export function setMood(m, lieu = null) { ici = lieu; if (m !== mood) { mood = m; motif = []; step = 0; suivre(); } }

// ——— Bruitages enregistrés ———
const tampons = new Map(), attente = new Set(['base']), quand = new Map(), fileAttente = []; let ici = null, enCharge = 0, appel = performance.now() + 9000;
const couches = {}; // texte de la table → couches prêtes à jouer
for (const [g, sons] of Object.entries(TABLE)) for (const [n, e] of Object.entries(sons)) couches[`${g}/${n}`] = [e].flat().map((c) => { const [f, vol, h, d, l, ...o] = c.split(' '), k = o.find((x) => x.startsWith('k=')); return { f: f.split('|'), vol: +(vol ?? 0.5), h: +(h ?? 1), d: +(d ?? 0), l: +(l ?? 0), k: k ? +k.slice(2) : 0, v: o.includes('v'), der: -1 }; });
const paquets = {}; // base.bin et mini.bin : un index, puis les mp3 bout à bout (outils/sons.mjs)
const paquet = (n) => paquets[n] ??= fetch(`/sons/${n}.bin`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => { const l = new DataView(b).getUint32(0, true); return { b, o: 4 + l, index: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))) }; }).catch(() => { setTimeout(() => { delete paquets[n]; }, 10000); return null; });
async function lire(f) { for (const n of ['base', 'mini']) { const p = await paquet(n), i = p?.index[f]; if (i) return p.b.slice(p.o + i[0], p.o + i[0] + i[1]); } return null; }
function pomper() {
  while (enCharge < 4 && fileAttente.length) { const f = fileAttente.shift(); enCharge++; lire(f).then((b) => { if (!b) throw new Error(f); return ctx.decodeAudioData(b); }).then((b) => tampons.set(f, b)).catch(() => { tampons.delete(f); }).finally(() => { enCharge--; pomper(); }); }
}
const demander = (f) => { if (!tampons.has(f)) { tampons.set(f, null); fileAttente.push(f); } };
// Charge les bruitages d'un groupe (« base » ou un mini-jeu) ; avant le premier clic, la demande attend.
export function preparer(g) { attente.add(g); if (!ctx || !TABLE[g]) return; for (const n of Object.keys(TABLE[g])) for (const c of couches[`${g}/${n}`]) c.f.forEach(demander); if (g === 'base') for (const l of Object.values(AMBIANCES)) for (const c of l) demander(c.split(' ')[0]); pomper(); }
function lancer(b, vol, h, d, l) {
  const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + d; s.buffer = b; s.playbackRate.value = h; s.connect(g).connect(master); g.gain.setValueAtTime(vol, t); s.start(t);
  if (l && l < b.duration / h) { g.gain.setValueAtTime(vol, t + l * 0.7); g.gain.linearRampToValueAtTime(0, t + l); s.stop(t + l + 0.02); }
}
// Joue un son enregistré. Répond faux s'il n'existe pas (ou pas encore) : l'appelant joue alors sa version calculée.
export function joue(g, n, val) {
  const L = couches[`${g}/${n}`]; if (!L || ctx?.state !== 'running' || !L.every((c) => c.f.some((f) => tampons.get(f)))) return false;
  if (muted) return true; const t = performance.now(), cle = `${g}/${n}`; if (t - (quand.get(cle) ?? -1e9) < 28) return true; quand.set(cle, t); // deux fois le même son au même instant : un seul suffit
  const x = typeof val === 'number' && Number.isFinite(val) ? val : null;
  for (const c of L) { const prets = c.f.filter((f) => tampons.get(f)); let i = Math.floor(Math.random() * prets.length); if (prets.length > 1 && i === c.der) i = (i + 1) % prets.length; c.der = i; lancer(tampons.get(prets[i]), c.vol * (c.v && x !== null ? Math.min(1.3, Math.max(0, x)) : 1), Math.min(3, Math.max(0.4, c.h * (1 + c.k * (x ?? 0)) * (c.k ? 1 : 0.97 + Math.random() * 0.06))), c.d, c.l); }
  return true;
}
// Donne à un mini-jeu ses bruitages enregistrés, par-dessus ses sons calculés.
export function habiller(g, sons) { preparer(g); return Object.fromEntries(Object.entries(sons).map(([n, f]) => [n, (...a) => { if (!joue(g, n, a[0])) f(...a); }])); }

// ——— Musique enregistrée : les morceaux d'une ambiance s'enchaînent en fondu, sans fin ———
const FONDU = 2.5; let piste = null; const ordre = {};
const liste = () => {
  if (choix !== 'auto') { const s = STYLES.find((x) => choix === `style:${x.id}`); return [choix, s ? s.morceaux : [STYLES.flatMap((x) => x.morceaux).find((m) => m.f === choix)]]; }
  const cle = mood === 'plateau' && MUSIQUES[`plateau-${ici}`] ? `plateau-${ici}` : MUSIQUES[mood] ? mood : 'action'; return [cle, MUSIQUES[cle] ?? []]; };
function eteindre(p, FONDU_FIN = FONDU) { const t = ctx.currentTime, v = p.g.gain.value; p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(v, t); p.g.gain.linearRampToValueAtTime(0, t + FONDU_FIN); setTimeout(() => { p.a.pause(); p.a.removeAttribute('src'); p.a.load(); p.s.disconnect(); p.g.disconnect(); }, FONDU_FIN * 1000 + 300); }
// Un mini-jeu qui joue son propre morceau (metro) : la musique du lieu se tait, puis revient.
let reservee = false; export function reserver(oui) { if (reservee === !!oui) return; reservee = !!oui; if (reservee && piste && ctx) { eteindre(piste, 0.8); piste = null; } if (!reservee) suivre(); }
function suivre() {
  if (ctx?.state !== 'running') return; ambiance(); if (scene || reservee) return; const [cle, l] = liste(); if (!l.length) { if (piste) { eteindre(piste); piste = null; } return; }
  if (piste?.cle === cle && !(piste.a.duration - piste.a.currentTime < FONDU) && !piste.a.ended && !piste.casse) return;
  if (piste?.casse && performance.now() - piste.ne < 5000) return; // fichier introuvable : on n'insiste pas en boucle
  const i = ordre[cle] = ((ordre[cle] ?? Math.floor(Math.random() * l.length) - 1) + 1) % l.length, m = l[i];
  const a = new Audio(`/musique/${m.f}`), s = ctx.createMediaElementSource(a), g = ctx.createGain(), p = { cle, f: m.f, a, s, g, ne: performance.now(), casse: false };
  g.gain.setValueAtTime(0, ctx.currentTime); g.gain.linearRampToValueAtTime(m.vol ?? 1.6, ctx.currentTime + (piste ? FONDU : 0.8)); s.connect(g).connect(music); a.addEventListener('error', () => { p.casse = true; }); a.play().catch(() => { p.casse = true; }); if (piste) eteindre(piste); piste = p;
}
// ——— Musique d'une scène (MUSIQUES_SCENES) : elle remplace celle du lieu, puis lui rend la place après son fondu ———
let scene = null, tour = 0; const extraits = {};
const extrait = (n) => extraits[n] ??= fetch(`/musique/${MUSIQUES_SCENES[n].f}`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)).catch(() => { delete extraits[n]; return null; }); // fichier absent : rien ne change
export function preparerScene(n) { if (ctx) extrait(n); }
// deja : secondes de scène déjà passées, pour un écran qui la rejoint en route.
export async function musiqueScene(n, deja = 0) {
  finirScene(0.3); if (ctx?.state !== 'running') return; const moi = ++tour, t0 = performance.now(), b = await extrait(n); if (moi !== tour || !b) return;
  const m = MUSIQUES_SCENES[n], de = m.de + deja + (performance.now() - t0) / 1000, reste = b.duration - de; if (reste < m.fondu) return;
  const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime; s.buffer = b; s.connect(g).connect(music); s.start(t, de);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(m.vol, t + 0.08); g.gain.setValueAtTime(m.vol, t + reste - m.fondu); g.gain.linearRampToValueAtTime(0, t + reste); // jamais de coupure nette, même si la scène dure plus que le morceau
  const moment = scene = { s, g, fin: t + reste, fondu: m.fondu }; s.onended = () => { s.disconnect(); g.disconnect(); if (scene === moment) { scene = null; suivre(); } };
  if (piste) { eteindre(piste, 0.8); piste = null; }
}
export function finirScene(fondu) {
  tour++; const e = scene; if (!e || e.finie) return; e.finie = true; const t = ctx.currentTime, d = Math.max(0.05, Math.min(fondu ?? e.fondu, e.fin - t)), v = e.g.gain.value;
  e.g.gain.cancelScheduledValues(t); e.g.gain.setValueAtTime(v, t); e.g.gain.linearRampToValueAtTime(0, t + d); e.s.stop(t + d + 0.05);
}
function ambiance() {
  const t = performance.now(); if (mood !== 'plateau' || muted || document.hidden || t < appel) return; appel = t + 7000 + Math.random() * 9000;
  const l = AMBIANCES[ici]; if (!l) return; const [f, vol] = l[Math.floor(Math.random() * l.length)].split(' '), b = tampons.get(f); if (b) lancer(b, +vol, 0.95 + Math.random() * 0.1, 0, 0);
}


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
  if (!ctx || ctx.state !== 'running' || liste()[1].length) return;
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
export function sfx(n) { if (ctx?.state === 'running' && !muted && !joue('base', n)) SFX[n]?.(); }
