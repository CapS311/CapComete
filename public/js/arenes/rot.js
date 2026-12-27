// Arène de Rot de Janeiro : du haut d'un char, on rote pour faire s'envoler les chapeaux du défilé (décor : rot/decor.js et blender/rot.py ; titres : rot/ecran.js ; sons : rot/sons.js ; visages : moches/grimaces.js).
import { avec } from '../brume/capture.js';
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { ROT as K, FILES, COUPS, dore, portee } from '/shared/rot.js';
import { loadPack, uN } from '../brume/paquet.js';
import { PLANCHER as H, TAMBOUR, V, construire } from './rot/decor.js';
import { grimace } from './moches/grimaces.js';
import { ecran } from './rot/ecran.js';
import { son } from './rot/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); };
const LIBRE = 0, HOQUET = 1, SONNE = 2, AVANT = -5.4, PILE = 9; // AVANT : bord du char ; PILE : chapeaux montrés au plus sur une tête
const GAZ = ['#d9f26b', '#b9e34d', '#f3ffb5', '#a5d63f'], GAZOR = ['#ffd93b', '#fff0a0', '#ffb23b', '#d9f26b'], MOUSSE = ['#8a4a2c', '#c98a5a', '#ffe9cc'], CONFETTIS = ['#ff5f95', '#ffd23f', '#29c4c9', '#8f6df0', '#ffffff'], ETOILES = ['#ffd93b', '#ffffff', '#ff9f4a'];
// ---------- Gestes ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); m.head.scale.setScalar(1); m.lL.rotation.set(0, 0, 0); m.lR.rotation.set(0, 0, 0); m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const GESTES = {
  attend: (T, i) => (m) => { raz(m); const w = Math.sin(T * 7 + i); m.body.rotation.z = w * 0.06; m.body.position.y = Math.abs(w) * 0.05; m.aL.rotation.set(0, 0, -0.5 + w * 0.2); m.aR.rotation.set(-0.9, 0, 0.15); m.head.rotation.z = -w * 0.08; },
  boit: (T, i, k) => (m) => { raz(m); const w = Math.sin(T * 22) * 0.02 * k, tr = k > 0.95 ? Math.sin(T * 60) * 0.05 : 0; m.body.rotation.set(-0.1 - k * 0.14, 0, w + tr); m.head.rotation.set(-0.22 - k * 0.15, 0, tr); m.aR.rotation.set(-2.05, 0, -0.35); m.aL.rotation.set(0, 0, -0.5 - k * 0.65); },
  rote: (T, i, k) => (m) => { raz(m); m.body.rotation.set(0.42 * k, 0, Math.sin(T * 48) * 0.05 * k); m.head.rotation.set(-0.25 * k, 0, Math.sin(T * 40) * 0.06 * k); m.head.scale.setScalar(1 + 0.45 * k); m.aL.rotation.set(0.7 * k, 0, -0.9 * k - 0.25); m.aR.rotation.set(0.7 * k, 0, 0.9 * k + 0.25); },
  hoquet: (T, i) => (m) => { raz(m); const s = Math.max(0, Math.sin(T * 14)); m.body.position.y = s * 0.28; m.aL.rotation.set(-1.6, 0, -0.6); m.aR.rotation.set(-1.6, 0, 0.6); m.head.rotation.x = -0.25 * s; m.head.scale.setScalar(1.12); },
  sonne: (T, i) => (m) => { raz(m); const w = Math.sin(T * 7 + i); m.body.rotation.set(-0.12, 0, w * 0.2); m.head.rotation.z = w * 0.25; m.aL.rotation.set(0, 0, -1.4 + w * 0.3); m.aR.rotation.set(0, 0, 1.4 + w * 0.3); },
  joie: (T, i) => avec('danse', (m) => { raz(m); const w = Math.sin(T * 9 + i); m.body.position.y = Math.abs(w) * 0.14; m.aL.rotation.set(0, 0, -2.6 + w * 0.3); m.aR.rotation.set(0, 0, 2.6 + w * 0.3); m.head.rotation.z = w * 0.1; }),
};
let pack = null, decor = null;
export const loadRot = async () => { pack ??= await loadPack('rot'); };
export const rotReady = () => !!pack;

export function buildRot(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [], rots = [], vols = [], A = V();
  let x = null, image = -1, monde = null, temps = 0, jeu = 0, arrivee = -1, fin = -1, joie = 0, rang = [], suite = 0, tic = 0, accel = false, final = false;
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai';
  const bout = (px, py, pz, vx, vy, vz, s, t, p, c, g = 0) => { if (bouts.length < 580) bouts.push({ x: px, y: py, z: pz, vx, vy, vz, s, t, p, c, g }); };
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.16, haut = 3.5, vie = 0.9, poids = 14 } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3 * force; bout(px, py, pz, Math.cos(a) * f, (0.4 + Math.random()) * haut, Math.sin(a) * f, taille * (0.5 + Math.random()), vie, poids, cs[Math.floor(Math.random() * cs.length)]); } };
  const vide = () => { for (const v of vus.values()) v.g?.oublie(); vus.clear(); bouts.length = rots.length = vols.length = 0; for (const g of D.gains) { g.s.visible = false; g.vie = 0; } };
  decor.vide = vide;
  const battement = () => { let i = 0; while (i < COUPS.length && COUPS[i] <= jeu) i++; return [i ? jeu - COUPS[i - 1] : 9, (COUPS[i] ?? jeu + 9) - jeu]; };

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; joie = Math.max(0, joie - dt * 0.7);
    if (arrivee >= 0) arrivee = x.t > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    if (Math.abs(x.t - jeu) > 0.4 || x.t === 0) jeu = x.t; else if (x.g < 0) jeu += dt + (x.t - jeu) * Math.min(1, dt * 6);
    for (const l of world.snap.p) { const v = vus.get(l[0]); if (v) v.score = l[7]; }
    if (x.g >= 0) { if (fin < 0) { fin = 0; const l = [...world.people.values()].filter((p) => p.goal), max = Math.max(...l.map((p) => vus.get(p.pid)?.score ?? 0)); rang = l.filter((p) => (vus.get(p.pid)?.score ?? 0) === max).map((p) => p.pid); if (vraie()) hud.titre(rang.length > 1 ? 'Rois du rot !' : 'Roi du rot !', '', 3); } fin += dt; }
    if (!accel && x.t > K.DUREE - 15 && vraie()) { accel = true; hud.titre('Le tambour s’emballe !', '', 1.5); } const reste = Math.ceil(K.DUREE - x.t); hud.compte(fin < 0 && reste <= 3 && reste > 0 ? reste : '');
    if (arrivee < 0 && fin < 0) { const [d, a] = battement(), t = Math.floor(d / Math.max(0.1, (d + a) / 8)); if (t !== tic) { tic = t; if (t) son('samba', t); } }
  }

  // ---------- Caméra ----------
  const taille = () => (vus.size > 6 ? 1.5 : vus.size > 4 ? 1.62 : 1.75);
  const film = { eye: V(), look: V(), fov: 38 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, 1.6 / (monde?.camera.aspect ?? 1.6)) * (vraie() ? 1 : 1.12);
  const vue = () => { const w = large(); return [0, 7.4 + w * 1.6, -5 + 18.4 * w, 0, 3.95, -5]; };

  return {
    id: 'rot', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 38, cam: [0, 9, 13.4], vise: [0, 3.35, -5],
    mood: { sun: '#fff0cf', sunI: 2.8, dir: [-12, 26, 18], sky: '#dcecff', ground: '#ffe0cc', hemi: 1.9, env: 0.3, expo: 0.84, bloom: 0, fog: '#cfeeff', near: 80, far: 230, top: '#3aa0f7', low: '#c8f1ff' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = -1; fin = -1; jeu = joie = suite = tic = 0; accel = final = false; rang = []; arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.compte(); uN.value = 0; if (msg?.lead) hud.titre('Rot de Janeiro', '', 2.6); },
    quitte(world) { for (const p of (world ?? monde)?.people.values() ?? []) { p.pose = null; p.h.gros?.(0); p.h.teint?.('#8fcf4a', 0); p.h.membres?.head.scale.setScalar(1); p.h.root.scale.setScalar(1); const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); } vide(); hud.fin(); },
    tient(p, dt) {
      if (monde) suivre(monde, dt); const o = p.h.root; if (!x || !p.goal) { o.visible = false; return; } const j = x.j.find((l) => l[0] === p.pid); if (!j) { o.visible = false; return; }
      let v = vus.get(p.pid); if (!v) vus.set(p.pid, v = { n: vus.size, k: 0, vise: 0, rot: 9, force: 0, etat: LIBRE, score: 0, pile: [], g: p.h.membres ? grimace(p) : null, teint: 0, tangue: 0, gloup: 0, touche: 9, haut: p.h.casque ? 1.86 : 1.8 });
      v.j = j; v.rot += dt; v.touche += dt; v.etat = j[1]; v.vise += (j[2] - v.vise) * Math.min(1, dt * 18); v.k += (j[3] - v.k) * Math.min(1, dt * (j[3] > v.k ? 16 : 11)); const roteur = Math.exp(-Math.max(0, v.rot - 0.12 - v.force * 0.35) * 9) * (v.rot < 2 ? 1 : 0), gagne = fin >= 0 && rang.includes(p.pid);
      let px = p.goal.x, pz = K.Z, ry = v.vise, geste, type = 3, visage = 0;
      if (gagne) { const i = rang.indexOf(p.pid); px = (i - (rang.length - 1) / 2) * 2; pz = -6.4; ry = 0; const g = borne((fin - 0.05) / 0.75), b = fin > 0.85 && fin < 2.1; v.k = b || fin >= 2.1 ? v.k * Math.exp(-dt * 6) : g * 1.25; geste = b ? GESTES.rote(temps, i, 1.25) : fin < 0.85 ? GESTES.boit(temps, i, g) : GESTES.joie(temps, i); visage = b ? 1 : 0; }
      else if (fin >= 0) { geste = GESTES.joie(temps, v.n); ry *= 0.3; } else if (v.etat === HOQUET) { geste = GESTES.hoquet(temps, v.n); type = 2; visage = 0.8; ry = 0; } else if (v.etat === SONNE) { geste = GESTES.sonne(temps, v.n); type = 5; visage = 0.3; ry = 0; }
      else if (roteur > 0.08) { geste = GESTES.rote(temps, v.n, roteur * (0.55 + v.force * 0.6)); visage = roteur * (0.35 + v.force * 0.65); } else if (j[3] > 0) geste = GESTES.boit(temps, v.n, v.k); else geste = GESTES.attend(temps, v.n);
      p.h.gros?.(v.k * 1.75 + (v.etat === HOQUET ? 0.5 + Math.sin(temps * 14) * 0.2 : 0)); v.g?.regle(type, visage, temps + v.n, 0); const t = v.etat === SONNE ? 0.55 : v.k > 0.8 ? Math.round((v.k - 0.8) * 12) / 5 * 0.4 : 0; if (t !== v.teint) { v.teint = t; p.h.teint?.('#8fcf4a', t); }
      v.tangue += (Math.sin(temps * 3 + v.n) * 0.03 - v.tangue) * Math.min(1, dt * 4); o.visible = true; o.scale.setScalar(taille()); o.rotation.order = 'YXZ'; o.rotation.set(0, ry, 0); o.position.set(px, H, pz); p.pose = geste; v.px = px; v.pz = pz; v.ry = ry; v.boit = j[3] > 0 || (gagne && fin < 0.85);
      if (v.boit && mien(p.pid) && fin < 0 && (v.gloup -= dt) <= 0) { v.gloup = 0.15; son('gloup', j[3]); }
    },
    fx([kind, fx, fz, a, b, c, d], world) {
      const v = vus.get(a), moi = mien(a), tape = (k) => { world.shake = Math.max(world.shake, k); };
      if (kind === 'boum') { son('boum'); tape(0.07); }
      else if (kind === 'rot') { const k = borne((c - K.PORTEE[0]) / K.PORTEE[1]); son(moi ? 'rot' : 'loin', k); if (d === 2 && moi) son('double'); if (v) { v.rot = 0; v.force = k; } rots.push({ x: fx, a: b, L: c, d: 0.6, or: d === 2 }); suite = 0; if (moi) tape(0.08 + k * 0.16); }
      else if (kind === 'chapeau') { const or = dore(b, c); if (moi) son(or ? 'or' : 'chapeau', suite++); vols.push({ x: fx, y: 2, z: fz, k: or ? 3 : b, pid: a, t: 0, n: Math.random() * 6 }); jette(fx, 2.3, fz, or ? 16 : 6, or ? GAZOR : CONFETTIS, { force: 0.8, haut: 3 }); const e = D.gains.reduce((m, g) => (g.vie < m.vie ? g : m)); e.vie = 1; e.x = fx; e.y = 3.1; e.z = fz; e.moi = moi; const p = world.people.get(a); D.ecris(e, `+${d}`, p ? COLORS[p.color] : '#7a3fc4', d >= 4 ? '#ffe94a' : '#ffffff'); if (or) joie = 1; }
      else if (kind === 'hoquet') { if (moi) { son('hoquet'); tape(0.15); } jette(fx, H + 2.4, K.Z + 0.6, 14, MOUSSE, { force: 0.8, haut: 2.6 }); }
      else if (kind === 'touche') { if (moi || mien(b)) { son('touche'); } if (moi) tape(0.3); if (v) v.touche = 0; joie = Math.max(joie, 0.6); jette(fx, H + 2.6, K.Z + 0.4, 14, ETOILES, { force: 1.2, haut: 2.6 }); }
      else if (kind === 'fin') { son('fin'); joie = 1; } else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const w = large(); if (fin >= 0) return plan(entre(entre(vue(), [2.4, 5.4, -6.4 + 7.6 * w, 0, 4.7, -7], fin / 0.7), [0, 6.6, -5 + 14.5 * w, 0, 4.6, -6], (fin - 0.95) / 0.8));
      if (arrivee >= 0) return plan(entre([TAMBOUR[0] - 3 + arrivee, 6.2, 1.5, TAMBOUR[0], 5.6, TAMBOUR[2]], vue(), (arrivee - 1.2) / 1.7)); return plan(vue());
    },
    update(_, dt, people, world) {
      monde = world; suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; if (fin >= 0) joie = 1; const [depuis, avant] = arrivee >= 0 ? [temps % 1.95, 1.95 - temps % 1.95] : battement(), pile = () => avant < K.PILE || depuis < K.PILE;
      if (fin > 0.9 && !final) { final = true; world.shake = Math.max(world.shake, 0.5); for (const pid of rang) { const v = vus.get(pid); if (v) for (const a of [-0.7, 0, 0.7]) rots.push({ x: v.px, z: v.pz, a, L: 13, d: 0.8, or: a === 0 }); } }
      D.anime(temps, jeu, x.h, depuis, avant, joie, final ? Math.max(0, fin - 1.05) * 5 : 0);
      const lots = [D.gobelets, D.anneaux, D.bulles]; for (const m of lots) m.count = 0;
      // Le coup de tambour s'annonce : un cercle se referme sur le tambour, et un autre aux pieds des joueurs de cet écran
      if (fin < 0 && avant < 0.9) { const k = avant / 0.9, r = 2.15 + k * 1.3; D.met(D.anneaux, TAMBOUR[0], TAMBOUR[1], TAMBOUR[2] + 1.0, PI / 2, 0, 0, r, 1.2, r, k < 0.17 ? '#fff27a' : '#ffffff'); }
      for (const [pid, v] of vus) {
        const p = people.get(pid); if (!p?.goal || !v.j) continue; const c = COLORS[p.color], moi = mien(pid), sx = Math.sin(v.ry), cz = Math.cos(v.ry);
        D.met(D.anneaux, v.px, H + 0.08, v.pz, 0, 0, 0, 0.95, 1.5, 0.95, c); if (moi && fin < 0 && arrivee < 0 && (avant < 0.7 || depuis < K.PILE)) { const r = 1.0 + (depuis < K.PILE ? 0 : avant * 2), or = pile(); D.met(D.anneaux, v.px, H + 0.12, v.pz, 0, 0, 0, r, or ? 5 : 2.6, r, or ? '#ffd400' : '#ffffff'); }
        if (v.etat === LIBRE && v.rot > 0.6 && !(fin >= 0.85)) { const m = v.boit, u = m ? 0.5 : 0.5, l = m ? 0.12 : 0.34; const T = taille(); D.met(D.gobelets, v.px + (sx * u - cz * l) * T, H + (m ? 0.88 : 0.72) * T, v.pz + (cz * u + sx * l) * T, m ? -0.3 : 0, v.ry, 0, 0.72 * T); } // soda
        // Visée : une ligne de points jusqu'où portera le rot
        if (fin < 0 && v.etat === LIBRE && arrivee < 0) {
          const L = portee(v.j[3] || 0), w = K.LARGE[0] + K.LARGE[1] * L, dx = Math.sin(v.vise), dz = Math.cos(v.vise), sol = (z) => (z < AVANT ? H + 0.12 : 0.12); if (moi) for (let q = 1.2; q < L; q += 0.62) { const Z = K.Z + dz * q; D.met(D.bulles, v.px + dx * q, sol(Z) + 0.05, Z, 0, 0, 0, 0.26, 0.2, 0.26, pile() ? '#ffd400' : v.j[3] ? c : '#ffffff'); }
          if (v.j[3] || moi) { const Z = K.Z + dz * L; D.met(D.anneaux, v.px + dx * L, sol(Z), Z, 0, 0, 0, moi ? w : w * 0.55, 1.2, moi ? w : w * 0.55, c); }
        }
        // Chapeaux gagnés, empilés sur la tête
        v.pile.forEach((k, i) => { const y = i * 0.21 * taille(), b = v.tangue * (i + 1) * 0.5 + (v.etat ? Math.sin(temps * 9) * 0.03 * i : 0), t = v.k * 0.12; D.met(D.coiffes[k], v.px - Math.sin(b) * y - sx * t, H + (v.haut + 0.05) * taille() + y, v.pz - cz * t, -0.06, v.ry * 0.5, b, (0.6 - i * 0.008) * taille()); });
        if (v.etat === SONNE && v.touche < 1.2) for (let q = 0; q < 4; q++) { const a = temps * 5 + q * PI / 2; D.met(D.bulles, v.px + Math.cos(a) * 0.8, H + 2.2 * taille(), v.pz + Math.sin(a) * 0.8, 0, 0, 0, 0.26, undefined, undefined, '#ffd93b'); }
        if (fin >= 0 && rang.includes(pid) && Math.random() < dt * 30) jette(v.px + (Math.random() - 0.5) * 7, 10, v.pz + 1, 1, CONFETTIS, { force: 0.5, haut: 0.4, poids: 2.6, vie: 2.4, taille: 0.2 });
      }
      // Rots : un nuage qui avance et s'élargit
      for (let i = rots.length - 1; i >= 0; i--) { const r = rots[i], sx = Math.sin(r.a), cz = Math.cos(r.a), av = r.d; r.d = Math.min(r.L, r.d + K.VITESSE * dt); for (let q = av; q < r.d; q += 0.3) { const w = K.LARGE[0] + K.LARGE[1] * q, y = H + 1.45 * taille() - Math.min(1, q / 4.2) * 2.8; for (let k = 0; k < 2; k++) { const l = (Math.random() * 2 - 1) * w, cs = r.or ? GAZOR : GAZ; bout(r.x + sx * q + cz * l, y + (Math.random() - 0.5) * w, (r.z ?? K.Z) + cz * q - sx * l, sx * 3, 0.5 + Math.random(), cz * 3, (0.4 + q * 0.04) * (0.6 + Math.random() * 0.6), 0.26 + Math.random() * 0.16, 0, cs[Math.floor(Math.random() * 4)], 1); } } if (r.d >= r.L) rots.splice(i, 1); }
      // Chapeaux qui s'envolent vers celui qui a roté
      for (let i = vols.length - 1; i >= 0; i--) { const q = vols[i], v = vus.get(q.pid); q.t += dt / 0.75; if (!v || q.t >= 1) { if (v) { v.pile.push(q.k); if (v.pile.length > PILE) v.pile.shift(); } vols.splice(i, 1); continue; } const k = q.t, y1 = H + v.haut * taille() + v.pile.length * 0.21 * taille(); A.set(q.x + (v.px - q.x) * k, q.y + (y1 - q.y) * k + Math.sin(k * PI) * 3, q.z + (v.pz - q.z) * k); D.met(D.coiffes[q.k], A.x, A.y, A.z, k * 9, k * 7 + q.n, 0, 1.05 - k * 0.1); }
      for (const e of D.gains) { e.vie = Math.max(0, e.vie - dt * 1.15); e.s.visible = e.vie > 0; if (!e.vie) continue; const k = 1 - e.vie, s = (e.moi ? 1.5 : 0.95) * (1 + Math.max(0, 0.2 - k) * 3) * Math.min(1, e.vie * 4); e.s.scale.set(s * 2, s, 1); e.s.position.set(e.x, e.y + k * 1.5, e.z); }
      if (Math.random() < dt * 14) bout(-14 + Math.random() * 28, 11, -9 + Math.random() * 13, (Math.random() - 0.5) * 0.8, 0, 0, 0.17, 5, 0.6, CONFETTIS[Math.floor(Math.random() * 5)]);
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const sol = q.z < AVANT && Math.abs(q.x) < 9.3 ? H : 0; if (!q.g && q.y < sol + 0.06 && q.y > sol - 0.5) { q.y = sol + 0.06; q.vy = Math.abs(q.vy) * 0.3; q.vx *= 0.6; q.vz *= 0.6; } D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, q.s * Math.min(1, q.t * (q.g ? 3.2 : 4)), undefined, undefined, q.c); }
      D.montre(...lots, ...D.coiffes);
    },
    // Texte sous le chrono.
    info() { if (!x || fin >= 0) return ''; return x.t > K.DUREE - 15 ? 'Le tambour s’emballe !' : 'Rote sur le gros boum : double !'; },
    get arrive() { return arrivee >= 0; },
  };
}
