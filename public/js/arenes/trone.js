// Arène de Game of Trône : une seule toilette à roulettes, des prouts et des ventouses (décor : trone/decor.js et blender/trone.py ; titres : trone/ecran.js ; sons : trone/sons.js ; visages : moches/grimaces.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { TRONE as K, ASSIS, SONNE } from '/shared/trone.js';
import { loadPack, uN } from '../brume/paquet.js';
import { V, construire } from './trone/decor.js';
import { grimace } from './moches/grimaces.js';
import { ecran } from './trone/ecran.js';
import { son } from './trone/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); }, tour = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const GAZ = ['#d9f26b', '#b9e34d', '#f3ffb5', '#a5d63f'], CONFETTIS = ['#ff5f95', '#ffd23f', '#29c4c9', '#8f6df0', '#ffffff'], ETOILES = ['#ffd93b', '#ffffff', '#ff9f4a'], EAU = ['#5fd4ff', '#a5ecff', '#ffffff', '#38b6f5'], CRANS = 20, SIEGE = 0.46, TAILLE = 1.18; // CRANS : perles de la jauge ; SIEGE : hauteur des pieds d'un joueur assis ; TAILLE : grossissement des joueurs et de la toilette
// ---------- Gestes : posés par-dessus la marche du moteur ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); for (const g of [m.lL, m.lR]) { g.rotation.set(0, 0, 0); g.scale.setScalar(1); } m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const GESTES = {
  assis: (m, T, i, effort) => { raz(m); const w = Math.sin(T * 34) * 0.025 * effort; m.body.rotation.set(0.12 + effort * 0.12, 0, w); m.lL.rotation.set(-1.42, 0, -0.2); m.lR.rotation.set(-1.42, 0, 0.2); m.aL.rotation.set(-0.75, 0, -0.5); m.aR.rotation.set(-0.75, 0, 0.5); m.head.rotation.set(-0.1, 0, w * 2); },
  fuse: (m, T, i, k) => { raz(m); m.body.rotation.set(-0.35 * k, 0, 0); m.body.position.y = 0.16 * k; m.lL.rotation.set(-1.42 - 0.35 * k, 0, -0.35); m.lR.rotation.set(-1.42 - 0.35 * k, 0, 0.35); m.aL.rotation.set(0, 0, -0.5 - 2.1 * k); m.aR.rotation.set(0, 0, 0.5 + 2.1 * k); m.head.rotation.x = -0.2 * k; },
  tire: (m, T, i) => { raz(m); const w = Math.sin(T * 9 + i); m.body.rotation.set(-0.42 + w * 0.08, 0, 0); m.aL.rotation.set(-1.45, 0, 0.3); m.aR.rotation.set(-1.45, 0, -0.3); m.lL.rotation.x = -0.1 + w * 0.3; m.lR.rotation.x = -0.1 - w * 0.3; m.head.rotation.x = -0.15; },
  vise: (m) => { raz(m); m.body.rotation.x = 0.2; m.aR.rotation.set(-1.6, 0, -0.1); m.aL.rotation.set(0.5, 0, -0.5); m.lL.rotation.x = -0.5; m.lR.rotation.x = 0.4; },
  tombe: (m, T, i, t) => { raz(m); const k = doux(t / 0.22) * (1 - doux((t - K.SONNE + 0.25) / 0.25)), w = Math.sin(T * 22 + i) * 0.35 * k; m.body.rotation.x = -1.45 * k; m.body.position.y = 0.26 * k; m.aL.rotation.set(0, 0, -0.25 - 1.6 * k + w); m.aR.rotation.set(0, 0, 0.25 + 1.6 * k + w); m.lL.rotation.x = -0.7 * k + w; m.lR.rotation.x = -0.7 * k - w; },
  envie: (m, T, i) => { raz(m); const w = Math.sin(T * 13 + i * 2); m.body.rotation.set(0.2, 0, w * 0.07); m.body.position.y = Math.abs(w) * 0.04; m.lL.rotation.set(-0.12, 0, 0.2 + w * 0.05); m.lR.rotation.set(0.12, 0, -0.2 + w * 0.05); m.aL.rotation.set(-0.55, 0, 0.42); m.aR.rotation.set(-0.55, 0, -0.42); m.head.rotation.z = w * 0.08; }, // jambes serrées : ça presse
  roi: (m, T, i) => { raz(m); const w = Math.sin(T * 9 + i); m.body.rotation.z = w * 0.06; m.lL.rotation.set(-1.42 + w * 0.25, 0, -0.25); m.lR.rotation.set(-1.42 - w * 0.25, 0, 0.25); m.aL.rotation.set(0, 0, -2.6 + w * 0.3); m.aR.rotation.set(0, 0, 2.6 + w * 0.3); m.head.rotation.x = -0.15; },
  joie: (m, T, i) => { raz(m); const w = Math.sin(T * 9 + i); m.body.position.y = Math.abs(w) * 0.14; m.aL.rotation.set(0, 0, -2.6 + w * 0.3); m.aR.rotation.set(0, 0, 2.6 + w * 0.3); },
};
let pack = null, decor = null;
export const loadTrone = async () => { pack ??= await loadPack('trone'); };
export const troneReady = () => !!pack;

export function buildTrone(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [], papiers = [], A = V(), B = V(), T = { x: 0, y: 0, z: 0, ang: 0, v: 0, choc: 0, fuse: 9 };
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, joie = 0, rang = [], chasse = false, accel = false, pousse = 0;
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai';
  const bout = (px, py, pz, vx, vy, vz, s, t, p, c, g = 0) => { if (bouts.length < 560) bouts.push({ x: px, y: py, z: pz, vx, vy, vz, s, t, p, c, g }); };
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.16, haut = 3.5, vie = 0.9, poids = 14 } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3 * force; bout(px, py, pz, Math.cos(a) * f, (0.4 + Math.random()) * haut, Math.sin(a) * f, taille * (0.5 + Math.random()), vie, poids, cs[Math.floor(Math.random() * cs.length)]); } };
  const dit = (texte, px, py, pz, fond, grand = false, encre) => { const e = D.gains.reduce((m, g) => (g.vie < m.vie ? g : m)); Object.assign(e, { vie: 1, x: px, y: py, z: pz, moi: grand }); D.ecris(e, texte, fond, encre); };
  const vide = () => { for (const v of vus.values()) v.g?.oublie(); vus.clear(); bouts.length = papiers.length = 0; for (const g of D.gains) { g.s.visible = false; g.vie = 0; } };
  decor.vide = vide;

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; joie = Math.max(0, joie - dt * 0.7); T.choc = Math.max(0, T.choc - dt * 3); T.fuse += dt;
    if (arrivee >= 0) arrivee = x.t > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    if (x.g >= 0) { if (fin < 0) { fin = 0; const l = world.snap.p, max = Math.max(...l.map((p) => p[7])); rang = l.filter((p) => p[7] === max).map((p) => p[0]); if (x.r[3] && rang.includes(x.r[3])) rang.sort((a, b) => (b === x.r[3]) - (a === x.r[3])); } fin += dt; }
    const k = 1 - Math.exp(-dt * (fin >= 0 ? 7 : 20)), cx = fin >= 0 ? 0 : x.r[0], cz = fin >= 0 ? 0.6 : x.r[1], ax = T.x, az = T.z; if (Math.hypot(cx - T.x, cz - T.z) > 5 && fin < 0) { T.x = cx; T.z = cz; } T.x += (cx - T.x) * k; T.z += (cz - T.z) * k; T.v = Math.hypot(T.x - ax, T.z - az) / Math.max(dt, 0.001); T.ang += tour((fin >= 0 ? 0 : x.r[2]) - T.ang) * (1 - Math.exp(-dt * 14)); T.y = fin > 0.75 ? doux((fin - 0.75) / 0.7) * 2.5 + Math.sin(temps * 7) * 0.12 : 0;
    if (!accel && x.t > K.DUREE - 12 && vraie()) { accel = true; hud.titre('Ça presse !', '', 1.5); } const reste = Math.ceil(K.DUREE - x.t); hud.compte(fin < 0 && reste <= 3 && reste > 0 ? reste : '');
  }

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 38 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, 1.6 / (monde?.camera.aspect ?? 1.6)) * (vraie() ? 1 : 1.12), vue = () => { const w = large(); return [0, 13.6 * w, 14.6 * w, 0, 0.4, -1.6]; };

  return {
    id: 'trone', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 38, cam: [0, 13.6, 14.6], vise: [0, 0.4, -1.6],
    mood: { sun: '#fff0cf', sunI: 2.8, dir: [-14, 28, 16], sky: '#dcecff', ground: '#ffe0f0', hemi: 1.9, env: 0.3, expo: 0.84, bloom: 0, fog: '#cfeeff', near: 80, far: 230, top: '#3aa0f7', low: '#c8f1ff' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = -1; fin = -1; joie = pousse = 0; accel = chasse = false; rang = []; Object.assign(T, { x: 0, y: 0, z: 0, ang: 0, v: 0, choc: 0, fuse: 9 }); arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.compte(); uN.value = 0; if (msg?.lead) hud.titre('Game of Trône', '', 2.6); },
    quitte(world) { for (const p of (world ?? monde)?.people.values() ?? []) { p.h.teint?.('#ff6a4a', 0); const m = p.h.membres; if (m) raz(m); p.h.root.position.y = 0; p.h.root.scale.setScalar(1); const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); } vide(); hud.fin(); },
    place(p, dt, o, world) {
      suivre(world, dt); const j = x?.j.find((l) => l[0] === p.pid); if (!j || !p.goal) { o.visible = false; return { speed: 0 }; }
      let v = vus.get(p.pid); if (!v) vus.set(p.pid, v = { n: vus.size, x: p.goal.x, z: p.goal.z, y: 0, etat: 0, depuis: 9, coup: 9, geste: null, teint: 0, g: p.h.membres ? grimace(p) : null, vite: 0 });
      if (j[1] !== v.etat) { v.etat = j[1]; v.depuis = 0; } v.j = j; v.depuis += dt; v.coup += dt; o.visible = true; o.scale.setScalar(TAILLE); p.cheer = p.stun = false; v.geste = null; const ax = v.x, az = v.z, premier = rang[0] === p.pid; let face = p.ang, type = 2, visage = 0, roi = fin >= 0 ? premier : v.etat === ASSIS;
      if (roi) { const s = Math.sin(T.ang) * 0.06, c = Math.cos(T.ang) * 0.06; v.x = T.x + s; v.z = T.z + c; v.y = T.y + SIEGE + Math.max(0, 0.25 - v.depuis) * 2; face = T.ang; const e = 1 - x.r[4];
        if (fin >= 0) { v.geste = fin < 0.7 ? [GESTES.assis, 1] : [GESTES.roi, 0]; visage = fin < 0.7 ? 1 : 0; } else { const f = Math.exp(-T.fuse * 3.2); v.geste = f > 0.25 ? [GESTES.fuse, f] : [GESTES.assis, 0.35 + e]; type = f > 0.25 ? 3 : 2; visage = f > 0.25 ? f : 0.45 + e * 0.5 + Math.sin(temps * 3) * 0.12; } }
      else {
        let gx = p.goal.x, gz = p.goal.z; if (fin >= 0) { const i = rang.indexOf(p.pid); if (i > 0) { gx = (i % 2 ? 1 : -1) * (1.6 + Math.floor((i - 1) / 2) * 1.3); gz = 1.2; } else { const l = [...vus.keys()].filter((q) => !rang.includes(q)), a = l.length > 1 ? (l.indexOf(p.pid) / (l.length - 1) - 0.5) * 2.7 : 0.9; gx = Math.sin(a) * 4.1; gz = 0.6 - Math.cos(a) * 2.3; } }
        const k = 1 - Math.exp(-dt * (fin >= 0 ? 6 : 19)); v.x += (gx - v.x) * k; v.z += (gz - v.z) * k; v.y = Math.max(0, v.y - dt * 4);
        if (v.etat === SONNE && fin < 0) { v.y = Math.max(0, Math.sin(borne(v.depuis / 0.42) * PI)) * 1.15; v.geste = [GESTES.tombe, v.depuis]; type = v.depuis < 0.45 ? 3 : 5; visage = 0.7; }
        else if (fin >= 0) { face = rang.includes(p.pid) ? 0 : Math.atan2(T.x - v.x, T.z - v.z) * 0.5; v.geste = rang.includes(p.pid) ? [GESTES.joie, 0] : [GESTES.envie, 0]; if (!rang.includes(p.pid)) { type = 1; visage = 0.7; } }
        else if (arrivee >= 0) { face = Math.atan2(-v.x, -v.z); v.geste = [GESTES.envie, 0]; type = 1; visage = 0.6; } else if (j[3] === 2) { v.geste = [GESTES.tire, 0]; type = 1; visage = 0.8; } else if (j[3] === 1) v.geste = [GESTES.vise, 0];
      }
      v.g?.regle(type, borne(visage), temps + v.n, 0); const t = roi && fin < 0.7 ? Math.round((0.15 + (1 - x.r[4]) * 0.4) * 10) / 10 : 0; if (t !== v.teint) { v.teint = t; p.h.teint?.('#ff6a4a', t); }
      o.position.set(v.x, v.y, v.z); v.face = face; if (roi) o.rotation.y = face; const vit = Math.hypot(v.x - ax, v.z - az) / Math.max(dt, 0.001); v.vite += (vit - v.vite) * Math.min(1, dt * 14); return { air: false, speed: v.geste ? 0 : v.vite, face };
    },
    fx([kind, fx, fz, a, b], world) {
      const v = vus.get(a), moi = mien(a), p = world.people.get(a), c = p ? COLORS[p.color] : '#7a2f9e', tape = (k) => { world.shake = Math.max(world.shake, k); };
      if (kind === 'prout') { son(moi ? 'prout' : 'loin', 0.6); T.fuse = 0; const sx = -Math.sin(b), sz = -Math.cos(b); for (let i = 0; i < 26; i++) { const l = (Math.random() - 0.5) * 1.5, f = 2 + Math.random() * 5; bout(fx + sx * 0.8, 0.5 + Math.random() * 0.5, fz + sz * 0.8, sx * f - sz * l * 1.6, 0.4 + Math.random(), sz * f + sx * l * 1.6, 0.5 + Math.random() * 0.55, 0.4 + Math.random() * 0.4, 0, GAZ[i % 4], 1); } if (moi) tape(0.16); joie = Math.max(joie, 0.3); }
      else if (kind === 'sec') { son('sec'); dit('À sec !', fx, 3.3, fz, '#8a6a2a', moi, '#fff0a0'); }
      else if (kind === 'jet') { if (moi) son('jet'); if (v) v.coup = 0; } else if (kind === 'colle') { son('colle'); jette(fx, 1.1, fz, 6, ['#ffffff', c], { force: 0.7, haut: 2 }); } else if (kind === 'lache') { if (moi) son('lache'); }
      else if (kind === 'assis') { son('assis'); dit('Occupé !', fx, 3.3, fz, c, moi); jette(fx, 1, fz, 10, CONFETTIS, { force: 0.8, haut: 3 }); }
      else if (kind === 'gaz') { if (moi) { son('tombe'); tape(0.2); } jette(fx, 1.3, fz, 6, ETOILES, { haut: 2.4 }); }
      else if (kind === 'quille') { son('tombe'); if (moi) tape(0.25); jette(fx, 1.3, fz, 10, ETOILES, { force: 1.2, haut: 3 }); joie = 1; }
      else if (kind === 'arrache' || kind === 'mur') { son('ejecte'); tape(moi ? 0.35 : 0.14); joie = 1; dit(kind === 'mur' ? 'Bonk !' : 'Plop !', fx, 2.8, fz, c, true); jette(fx, 1.2, fz, 16, ETOILES, { force: 1.3, haut: 3.4 }); for (let i = 0; i < 3; i++) if (papiers.length < 10) papiers.push({ x: fx, y: 1, z: fz, vx: (Math.random() - 0.5) * 6, vy: 4 + Math.random() * 3, vz: (Math.random() - 0.5) * 6, t: 1.6, n: Math.random() * 6 }); }
      else if (kind === 'choc') { son('choc'); T.choc = 1; tape(0.1); jette(fx, 0.3, fz, 6, ['#ffffff', '#e2d4ff'], { haut: 1.6 }); } else if (kind === 'fin') joie = 1; else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const w = large(); if (fin >= 0) return plan(entre(vue(), [0, 5.2, 0.6 + 11.2 * w, 0, 2.5, 0], (fin - 0.05) / 0.8));
      if (arrivee >= 0) return plan(entre([1.5 - arrivee * 0.7, 2.5, 4.1, 0, 1.05, 0], vue(), (arrivee - 1.3) / 1.6)); return plan(vue());
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; if (fin >= 0) joie = 1; D.anime(temps, joie);
      if (fin > 0.7 && !chasse) { chasse = true; son('chasse'); world.shake = Math.max(world.shake, 0.4); if (vraie()) hud.titre('Quel soulagement !', '', 2.8); }
      const lots = [D.ventouses, D.manches, D.fils, D.perles, D.couronnes, D.rouleaux, D.anneaux, D.bulles]; for (const m of lots) m.count = 0; const roi = fin < 0 ? x.r[3] : 0, prise = x.r[4], tremble = roi ? (1 - prise) : 0;
      const vive = Math.exp(-T.fuse * 5); D.toilette.position.set(T.x, T.y, T.z); D.toilette.rotation.set(-vive * 0.16, T.ang, Math.sin(temps * 42) * 0.05 * tremble + Math.sin(temps * 30) * 0.08 * T.choc, 'YXZ'); D.toilette.scale.set(1 + T.choc * 0.08, 1 - T.choc * 0.1, 1 + T.choc * 0.08).multiplyScalar(1.14);
      if (roi && mien(roi) && (pousse -= dt) <= 0) { pousse = 0.9; son('pousse'); }
      if (!roi && fin < 0) { const k = (temps * 0.9) % 1; D.met(D.anneaux, T.x, 0.07, T.z, 0, 0, 0, 1.1 + k * 0.9, 1.4, 1.1 + k * 0.9, '#ffe14a'); if (Math.random() < dt * 5) bout(T.x + (Math.random() - 0.5) * 1.6, 1 + Math.random(), T.z + (Math.random() - 0.5) * 1.4, 0, 0.8, 0, 0.13, 0.7, 0, '#fff27a', 1); } // libre : elle brille
      for (const [pid, v] of vus) {
        const p = people.get(pid); if (!p?.goal || !v.j) continue; const c = COLORS[p.color], moi = mien(pid), assis = pid === roi, sx = Math.sin(v.face), cz = Math.cos(v.face); if (v.geste && p.h.membres) v.geste[0](p.h.membres, temps, v.n, v.geste[1]);
        if (fin >= 0) { if (rang.includes(pid)) { const h = (p.h.casque ? 1.88 : 1.82) * TAILLE; D.met(D.couronnes, v.x, v.y + h + Math.abs(Math.sin(temps * 9)) * 0.03, v.z, -0.05, v.face, 0, 1.1); } continue; }
        // Jauge : un collier de perles au sol, qui se colore
        const R = assis ? 1.38 : 0.78, plein = v.j[2] * CRANS, s = assis ? 0.3 : 0.2; D.met(D.anneaux, v.x, 0.06, v.z, 0, 0, 0, assis ? 1.12 : 0.55, 1.2, assis ? 1.12 : 0.55, c); if (moi) D.met(D.anneaux, v.x, 0.05, v.z, 0, 0, 0, R + 0.2, 1, R + 0.2, '#ffffff');
        for (let i = 0; i < CRANS; i++) { const a = PI + i / CRANS * PI * 2, on = i < plein; D.met(D.perles, v.x + Math.sin(a) * R, 0.09, v.z - Math.cos(a) * R, 0, 0, 0, on ? s * (i + 1 > plein && assis ? 1.35 : 1.1) : s * 0.62, undefined, undefined, on ? c : '#5a4a80'); }
        if (assis) {
          for (let i = 0; i < K.GAZ; i++) { const k = borne(x.r[5] - i), sec = x.r[6]; D.met(D.bulles, v.x + (i - 1) * 0.42, 3.05 + Math.sin(temps * 5 + i) * 0.04, v.z, 0, 0, 0, sec ? 0.16 : 0.18 + k * 0.24, undefined, undefined, sec ? '#8a7a6a' : k >= 1 ? '#a8f03a' : '#e8f7b0'); } // prouts en réserve
          if (moi) for (let i = 0; i < 4; i++) { const d = 1.75 + i * 0.42 + (temps * 1.2 % 0.42); D.met(D.bulles, T.x + Math.sin(x.r[2]) * d, 0.16, T.z + Math.cos(x.r[2]) * d, 0, 0, 0, 0.34 - i * 0.06, 0.2, 0.34 - i * 0.06, x.r[6] ? '#b0a8b8' : '#ffd400'); } continue;
        }
        if (v.etat === SONNE) { if (v.depuis > 0.35) for (let q = 0; q < 4; q++) { const a = temps * 5 + q * PI / 2; D.met(D.bulles, v.x - sx * 1.3 + Math.cos(a) * 0.5, 0.95, v.z - cz * 1.3 + Math.sin(a) * 0.5, 0, 0, 0, 0.2, undefined, undefined, '#ffd93b'); } continue; }
        // Ventouse : à la main, en vol au bout de sa corde, ou collée
        const etat = v.j[3], hx = v.x + sx * 0.42 - cz * 0.22, hz = v.z + cz * 0.42 + sx * 0.22; let ry = v.face, rx = -PI / 2 + 0.12, px = v.x - cz * 0.56 + sx * 0.1, py = 2.0, pz = v.z + sx * 0.56 + cz * 0.1, e = 0.95; // à la main, dressée comme une lance
        if (etat) { const dx = T.x - v.x, dz = T.z - v.z, d = Math.hypot(dx, dz) || 1; e = 1.15; rx = 0; py = 1.05; if (etat === 2) { ry = Math.atan2(dx, dz); px = T.x - dx / d * 0.8; pz = T.z - dz / d * 0.8; } else { v.vx = v.vx === undefined || v.coup < dt * 1.5 ? hx : v.vx + (v.j[4] - v.vx) * (1 - Math.exp(-dt * 30)); v.vz = v.vz === undefined || v.coup < dt * 1.5 ? hz : v.vz + (v.j[5] - v.vz) * (1 - Math.exp(-dt * 30)); px = v.vx; pz = v.vz; } } else v.vx = undefined;
        D.met(D.ventouses, px, py, pz, rx, ry, 0, e, undefined, undefined, c); D.met(D.manches, px, py, pz, rx, ry, 0, e); if (etat) { const l = etat === 2 ? Math.sin(temps * 50) * 0.02 : 0; D.fil(D.fils, A.set(hx, 1.12, hz), B.set(px - Math.sin(ry) * 1.45, py + l, pz - Math.cos(ry) * 1.45), 0.1); }
        if (moi && !etat && roi) { const d = Math.hypot(T.x - v.x, T.z - v.z), ok = d < K.JET + 0.6; for (let q = 1.1; q < (ok ? Math.min(d - 1, K.JET) : 2.4); q += 0.5) D.met(D.bulles, v.x + sx * q, 0.14, v.z + cz * q, 0, 0, 0, 0.17, 0.12, 0.17, ok ? '#ffd400' : '#ffffff'); } // jaune : à portée
      }
      if (roi && prise < 0.98) { const k = 1.7 - prise * 0.35; D.met(D.anneaux, T.x, 1.0, T.z, 0, 0, 0, k * 0.78, 1.6, k * 0.78, prise < 0.35 && Math.sin(temps * 24) > 0 ? '#ffffff' : prise < 0.55 ? '#ff3b3b' : '#ffb52e'); } // prise du roi : l'anneau rougit avant l'éjection
      if (fin > 0.7) { // chasse d'eau : un geyser soulève le trône
        for (let i = 0; i < 9; i++) { const k = (i + temps * 5 % 1) / 9, y = k * (T.y + 0.1), s = 1.35 + Math.sin(temps * 9 + i * 2) * 0.16; if (y < T.y + 0.1) D.met(D.bulles, T.x + Math.sin(temps * 7 + i * 1.7) * 0.08, y, T.z, 0, i, 0, s, 0.9, s, EAU[i % 4]); }
        for (let i = 0; i < 3; i++) { const a = Math.random() * PI * 2; bout(T.x + Math.cos(a) * 0.6, T.y + 0.1, T.z + Math.sin(a) * 0.6, Math.cos(a) * (2 + Math.random() * 2), 1.5 + Math.random() * 2.5, Math.sin(a) * (2 + Math.random() * 2), 0.2 + Math.random() * 0.2, 0.9, 13, EAU[i % 4]); } if (Math.random() < dt * 30) bout(T.x + (Math.random() - 0.5) * 11, 8.5, T.z + (Math.random() - 0.5) * 5, (Math.random() - 0.5), 0, 0, 0.2, 2.4, 2.6, CONFETTIS[Math.floor(Math.random() * 5)]); if (papiers.length < 8 && Math.random() < dt * 9) papiers.push({ x: T.x, y: T.y + 0.8, z: T.z, vx: (Math.random() - 0.5) * 8, vy: 5 + Math.random() * 3, vz: Math.random() * 3 - 1, t: 1.8, n: Math.random() * 6 });
      }
      if (T.v > 5) for (const s of [-1, 1]) if (Math.random() < dt * 40) bout(T.x + s * Math.cos(T.ang) * 0.5, 0.12, T.z - s * Math.sin(T.ang) * 0.5, 0, 0.7, 0, 0.26, 0.4, 0, '#fff6ff', 1); // poussière des roulettes
      for (let i = papiers.length - 1; i >= 0; i--) { const q = papiers[i]; if ((q.t -= dt) <= 0) { papiers.splice(i, 1); continue; } q.vy -= 13 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.24) { q.y = 0.24; q.vy = Math.abs(q.vy) * 0.5; } D.met(D.rouleaux, q.x, q.y, q.z, temps * 7 + q.n, q.n, 0, 1.15 * Math.min(1, q.t * 4)); }
      for (const e of D.gains) { e.vie = Math.max(0, e.vie - dt * 1.15); e.s.visible = e.vie > 0; if (!e.vie) continue; const k = 1 - e.vie, s = (e.moi ? 1.5 : 1.0) * (1 + Math.max(0, 0.2 - k) * 3) * Math.min(1, e.vie * 4); e.s.scale.set(s * 2.6, s, 1); e.s.position.set(e.x, e.y + k * 1.2, e.z); }
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; if (q.g) { const f = Math.exp(-dt * 4); q.vx *= f; q.vz *= f; } q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (!q.g && q.y < 0.06) { q.y = 0.06; q.vy = Math.abs(q.vy) * 0.3; q.vx *= 0.6; q.vz *= 0.6; } D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, q.s * Math.min(1, q.t * (q.g ? 3.2 : 4)), undefined, undefined, q.c); }
      D.montre(...lots);
    },
    // Texte sous le chrono.
    info() { if (!x || fin >= 0) return ''; const l = [...(monde?.mine ?? [])]; return x.r[3] ? (l.length === 1 && l[0] === x.r[3] ? (x.r[6] ? 'À sec ! Tiens bon !' : 'Un prout pour filer !') : 'Ventouse : reste appuyé !') : 'La place est libre !'; },
    get arrive() { return arrivee >= 0; },
  };
}
