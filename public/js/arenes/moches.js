// Arène de Souriez, vous êtes moches ! : on gâche les photos d'un mariage chic (décor : moches/decor.js et blender/moches.py ; têtes : moches/grimaces.js ; titres, photos et album : moches/ecran.js ; sons : moches/sons.js).
import { avec } from '../brume/capture.js';
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { MOCHES as K, POSE, BILAN, VISEUR, CHARGE, RATE, DOUTE, REGARDE, CACHE, SORTI, COINCE, SONNE, cachettes } from '/shared/moches.js';
import { loadPack, uN } from '../brume/paquet.js';
import { NOEUDS, V, construire } from './moches/decor.js';
import { GRIMACES, grimace } from './moches/grimaces.js';
import { ecran } from './moches/ecran.js';
import { son } from './moches/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); };
const BAS = -1.75, PETALES = ['#ff8fb8', '#ffffff', '#ffc2d8', '#ffd23f'], FLEURS = ['#ff5f95', '#ffd23f', '#ffffff', '#c79bff'], SUEUR = ['#8fdcff', '#d9f4ff'], FUMEE = ['#e8e8f4', '#cfd2e6'], CONFETTIS = ['#ff5f95', '#ffd23f', '#5fb8ff', '#7fd88a', '#ffffff'];
// ---------- Gestes ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); m.lL.rotation.set(0, 0, 0); m.lR.rotation.set(0, 0, 0); m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const BRAS = {
  oreilles: (m, w) => { m.aL.rotation.set(-0.3, 0, -2.35 + w * 0.22); m.aR.rotation.set(-0.3, 0, 2.35 + w * 0.22); },
  hanches: (m, w) => { m.aL.rotation.set(0, 0, -1.15 + w * 0.1); m.aR.rotation.set(0, 0, 1.15 + w * 0.1); },
  joues: (m, w) => { m.aL.rotation.set(-1.9, 0, -0.75 + w * 0.05); m.aR.rotation.set(-1.9, 0, 0.75 - w * 0.05); },
  haut: (m, w) => { m.aL.rotation.set(0, 0, -2.75 + w * 0.3); m.aR.rotation.set(0, 0, 2.75 - w * 0.3); },
};
const GESTES = {
  grimace: (T, i, v) => (m) => { raz(m); const w = Math.sin(T * 13 + i), k = v.k, tr = v.rouge * Math.sin(T * 55) * 0.09; BRAS[GRIMACES[v.type].bras](m, w); m.body.rotation.z = Math.sin(T * 4 + i) * 0.06 * k; m.head.rotation.set(0.05, Math.sin(T * 3.1 + i) * 0.16 * k, Math.sin(T * 5 + i * 2) * 0.13 * k + tr); m.head.scale.setScalar(1 + v.k * v.enfle); },
  sonne: (T, i) => (m) => { raz(m); const w = Math.sin(T * 6 + i); m.body.rotation.set(-0.12, 0, w * 0.14); m.head.rotation.set(-0.15, 0, w * 0.22); m.aL.rotation.set(0, 0, -1.3 + w * 0.3); m.aR.rotation.set(0, 0, 1.3 + w * 0.3); m.head.scale.setScalar(1); },
  danse: (T, i, v) => avec('danse', (m) => { raz(m); const w = Math.sin(T * 9 + i * 1.3); m.body.position.y = Math.abs(w) * 0.16; m.body.rotation.z = w * 0.12; m.head.rotation.z = -w * 0.2; m.aL.rotation.set(0, 0, -2.5 + w * 0.4); m.aR.rotation.set(-0.5, 0, 2.6); m.lL.rotation.x = -Math.max(0, w) * 0.7; m.lR.rotation.x = -Math.max(0, -w) * 0.7; m.head.scale.setScalar(1 + v.k * 0.35); }),
};
let pack = null, decor = null;
export const loadMoches = async () => { pack ??= await loadPack('moches'); };
export const mochesReady = () => !!pack;

export function buildMoches(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [], A = V(), B = V(), oeil = new THREE.PerspectiveCamera(30, 1.6, 0.5, 400);
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, etat = -1, tour = 0, joie = 0, choc = 0, rang = [], places = cachettes(4), bas = 0, tourne = 0, clic = 0, flash = 0, lueur = 0, dit = 9;
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai';
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.16, haut = 3.5, vie = 0.9, poids = 14 } = {}) => { for (let i = 0; i < n && bouts.length < 400; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3 * force; bouts.push({ x: px, y: py, z: pz, vx: Math.cos(a) * f, vy: (0.4 + Math.random()) * haut, vz: Math.sin(a) * f, s: taille * (0.5 + Math.random()), t: vie, p: poids, c: cs[Math.floor(Math.random() * cs.length)] }); } };
  const vide = () => { for (const v of vus.values()) v.g?.oublie(); vus.clear(); bouts.length = 0; for (const c of D.caches) c.visible = false; for (const g of D.gains) g.s.visible = false; D.bulle.s.visible = D.halo.visible = false; };
  decor.vide = vide;
  const large = () => Math.max(1, 1.6 / (monde?.camera.aspect ?? 1.6)), PZ = 1.2, X = -6.2; // le photographe

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; if (places.length !== x.j.length) places = cachettes(x.j.length);
    joie = Math.max(0, joie - dt * 0.55); choc = Math.max(0, choc - dt * 0.8); clic = Math.max(0, clic - dt * 5); flash = Math.max(0, flash - dt * 4); dit += dt;
    if (arrivee >= 0) arrivee = x.t > 0 || x.r > 1 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    for (const l of world.snap.p) { const v = vus.get(l[0]); if (v) v.score = l[7]; }
    if (x.g >= 0) { if (fin < 0) { fin = 0; const l = [...world.people.values()].filter((p) => p.goal), max = Math.max(...l.map((p) => vus.get(p.pid)?.score ?? 0)); rang = l.filter((p) => (vus.get(p.pid)?.score ?? 0) === max).map((p) => p.pid); if (vraie()) { hud.album(); hud.titre(rang.length > 1 ? 'Les plus moches !' : 'Le plus moche !', '', 4); } } fin += dt; }
    if (x.r !== tour) { tour = x.r; if (vraie() && arrivee < 0 && tour > 1) hud.titre(tour === K.PHOTOS ? 'Dernière photo !' : `Photo ${tour}`, tour === K.PHOTOS ? 'Points doublés' : '', 1.3); }
    etat = x.s === POSE && arrivee < 0 ? x.a : VISEUR; hud.alerte(etat === REGARDE);
    bas += ((etat === REGARDE ? 1 : etat === DOUTE ? 0.4 + Math.sin(temps * 22) * 0.07 : fin >= 0 ? 0.9 : 0) - bas) * (1 - Math.exp(-dt * 16)); tourne += ((etat === REGARDE ? 1 : 0) - tourne) * (1 - Math.exp(-dt * 18)); lueur += ((etat === CHARGE ? 1 : 0) - lueur) * Math.min(1, dt * (etat === CHARGE ? 5 : 16));
  }

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 36 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k));
  const jeu = () => { const d = 11.3 * large() * (vraie() ? 1 : 1.32), h = places.length > 4 ? 0.5 : 0; return [-1, 3.1 + h, PZ + d, -1, 1.95 + h, -1.5]; };

  return {
    id: 'moches', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 36, cam: [-1, 3.4, 12.5], vise: [-1, 2.2, -1.5],
    mood: { sun: '#fff0d2', sunI: 2.8, dir: [-12, 26, 18], sky: '#dcecff', ground: '#ffe6d8', hemi: 1.9, env: 0.3, expo: 0.84, bloom: 0, fog: '#d6eeff', near: 70, far: 220, top: '#4f9ff8', low: '#d3f0ff' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = etat = -1; fin = -1; tour = 0; joie = choc = bas = tourne = clic = flash = lueur = 0; dit = 9; rang = []; arrivee = msg?.lead ? 0 : -1; if (x) places = cachettes(x.j.length); hud.titre(); hud.alerte(false); uN.value = 0; if (msg?.lead) hud.titre('Souriez, vous êtes moches !', '', 2.8); },
    quitte(world) { for (const p of (world ?? monde)?.people.values() ?? []) { p.pose = null; p.h.teint?.('#ff3b3b', 0); p.h.membres?.head.scale.setScalar(1); const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); } vide(); hud.fin(); },
    tient(p, dt) {
      if (monde) suivre(monde, dt); const o = p.h.root; if (!x || !p.goal) { o.visible = false; return; } const j = x.j.find((l) => l[0] === p.pid); if (!j) { o.visible = false; return; }
      let v = vus.get(p.pid); if (!v) vus.set(p.pid, v = { n: vus.size, y: BAS, k: 0, type: j[3], etat: CACHE, score: 0, rouge: 0, touche: 9, g: p.h.membres ? grimace(p) : null, teint: 0, parle: 0, enfle: p.h.casque ? 2.2 : 1.25 });
      v.j = j; v.touche += dt; v.etat = j[1]; const [cx, cz, cy] = places[j[6]] ?? [0, 0, 0]; v.cx = cx; v.cz = cz; v.cy = cy; const sorti = v.etat === SORTI || v.etat === COINCE, gagne = fin >= 0 && rang.includes(p.pid); let py, geste, px = cx, pz = cz - 1;
      if (sorti && v.y < BAS + 0.7) v.type = j[3];
      const k = gagne ? 0.75 : sorti ? Math.max(0.12, j[2]) : 0; v.k += (k - v.k) * (1 - Math.exp(-dt * (sorti || gagne ? 20 : 26))); v.rouge += ((v.etat === COINCE ? 1 : sorti ? j[5] * 0.6 : 0) - v.rouge) * Math.min(1, dt * 10);
      if (gagne) { const i = rang.indexOf(p.pid); px = (i - (rang.length - 1) / 2) * 1.3 + Math.min(1, rang.length - 1) * 0.55; pz = 2.6; py = 0; geste = GESTES.danse(temps, i, v); if (v.type === 2) v.type = 1; v.y = 0; }
      else if (v.etat === SONNE) { py = v.touche < 1.2 ? 0.3 : BAS; geste = GESTES.sonne(temps, v.n); } else if (sorti) { py = 0.36 + v.k * 0.54; geste = GESTES.grimace(temps, v.n, v); } else { py = BAS; geste = GESTES.grimace(temps, v.n, v); }
      if (!gagne) { v.y += (py - v.y) * (1 - Math.exp(-dt * (py > v.y ? 24 : 15))); py = v.y; } v.g?.regle(v.type, v.etat === SONNE ? 0 : v.k, temps + v.n, v.rouge); const t = Math.round(v.rouge * 0.55 * 20) / 20; if (t !== v.teint) { v.teint = t; p.h.teint?.('#ff3b3b', t); }
      o.visible = py > BAS + 0.05; o.scale.setScalar(1); o.rotation.order = 'YXZ'; o.rotation.set(0, gagne ? 0.12 : -cx * 0.018, 0); if (!gagne) py += cy; o.position.set(px, py, pz); p.pose = geste; v.px = px; v.py = py; v.pz = pz;
    },
    fx([kind, , , a], world) {
      const v = vus.get(a), moi = mien(a), tape = (k) => { world.shake = Math.max(world.shake, k); };
      if (kind === 'sort') { if (moi) son('sort'); if (v) { v.parle = 0.35; jette(v.cx, v.cy + 1.5, v.cz, 5, PETALES, { force: 0.6, haut: 2 }); } }
      else if (kind === 'charge') { son('charge'); dit = 0; }
      else if (kind === 'rate') { son('rate'); clic = 1; const l = this.lampe(); jette(l.x, l.y, l.z, 16, FUMEE, { force: 0.5, taille: 0.34, haut: 1.4, poids: 0.4, vie: 0.8 }); }
      else if (kind === 'doute') { son('doute'); dit = 0; } else if (kind === 'regarde') { son('regarde'); dit = 0; }
      else if (kind === 'vu') { son('vu'); if (v) { v.touche = 0; v.fleurs = false; } joie = Math.max(joie, 0.5); if (moi) tape(0.4); }
      else if (kind === 'coince') { if (moi) { son('coince'); tape(0.15); } }
      else if (kind === 'flash') { son('flash'); this.clic = true; clic = flash = 1; if ([...vus.values()].some((w) => w.j?.[4] > 0)) { son('points'); choc = joie = 1; } }
      else if (kind === 'fin') { son('fin'); joie = 1; } else return false;
      return true;
    },
    lampe: () => { const r = D.photo.rotation.y, c = Math.cos(bas * 1.05), s = Math.sin(bas * 1.05), y = 1.05 * c - 0.86 * s, z = 0.86 * c + 1.05 * s, lx = 0.2; return A.set(D.photo.position.x + lx * Math.cos(r) + z * Math.sin(r), 1.4 + y, PZ - lx * Math.sin(r) + z * Math.cos(r)); },
    film() {
      if (!x || !monde) return null; const w = large(); if (fin >= 0) return plan(entre(jeu(), [3.0 * w, 2.1, 2.6 + 6.4 * w, 2.5 * w, 1.45, 2.6], fin / 0.8));
      if (arrivee >= 0) return plan(entre([-2.4 + arrivee * 0.5, 1.9, 6.4, 0, 1.55, 0], jeu(), (arrivee - 1.4) / 1.6)); return plan(jeu());
    },
    update(_, dt, people, world) {
      monde = world; suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; if (fin >= 0) joie = 1; D.anime(temps, joie, choc); D.estrade.visible = places.length > 4;
      const lots = [D.noeuds, D.anneaux, D.bouquets, D.bulles]; for (const m of lots) m.count = 0; for (const c of D.caches) c.visible = false;
      // Photographe : l'œil dans l'appareil, il hésite, puis il le baisse et surveille
      const face = Math.atan2(-X, -PZ + 0.4); D.photo.position.set(X, Math.abs(Math.sin(temps * 2)) * 0.02, PZ); D.photo.rotation.set(0, face - tourne * 0.45, etat === CHARGE ? Math.sin(temps * 40) * 0.012 : 0); D.bras.rotation.x = bas * 1.05 + clic * -0.12; const fache = etat === REGARDE; D.tetes[0].visible = !fache; D.tetes[1].visible = fache; for (const t of D.tetes) { t.rotation.set(0.12 * (1 - bas), tourne * (-0.35 + Math.sin(temps * 5) * 0.4), etat === DOUTE ? Math.sin(temps * 9) * 0.2 : 0); t.scale.setScalar(1 + tourne * 0.16); }
      const l = this.lampe(); D.halo.visible = lueur > 0.03 || flash > 0; D.halo.position.copy(l); D.halo.scale.setScalar(flash > 0 ? 3 + flash * 16 : lueur * (1.5 + Math.sin(temps * 45) * 0.3)); D.halo.material.opacity = flash > 0 ? flash : 1;
      const b = D.bulle, mots = fin >= 0 || arrivee >= 0 || x.s !== POSE ? null : etat === CHARGE ? ['Ouistiti !', '#ffffff', '#3b5fc4'] : etat === RATE ? ['Raté…', '#e4e4f0', '#6a6a8a'] : etat === DOUTE ? ['Hum ?', '#ffe07a', '#8a5a10'] : fache ? ['Je vous vois !', '#ff3f5f', '#ffffff'] : null; b.s.visible = !!mots; if (mots) { D.parle(...mots); const s = 1.25 * (1 + Math.max(0, 0.2 - dit) * 2); b.s.scale.set(s * 2.56, s, 1); b.s.position.set(X + 0.95, 3.1 + s * 0.4, PZ); }
      // Cachettes et joueurs
      let k = 0; for (const [pid, v] of vus) {
        const p = people.get(pid); if (!p?.goal || !v.j || k >= 8) continue; const c = COLORS[p.color], g = D.caches[v.j[6]], moi = mien(pid), sorti = v.etat === SORTI || v.etat === COINCE; const [ny, nz] = NOEUDS[v.j[6]], gagne = fin >= 0 && rang.includes(pid);
        g.visible = true; const tr = sorti ? Math.sin(temps * 26 + v.n) * 0.025 * v.k : !gagne && v.etat === CACHE ? Math.max(0, Math.sin(temps * 1.7 + v.n * 2.3) - 0.93) * Math.sin(temps * 40) * 0.5 : 0; g.position.set(v.cx, v.cy, v.cz); g.rotation.set(0, -v.cx * 0.03, tr);
        D.met(D.noeuds, v.cx, v.cy + ny, v.cz + nz, 0, 0, tr + Math.sin(temps * 2 + v.n) * 0.04, 0.78, 0.78, 0.78, c); D.met(D.anneaux, v.cx, v.cy + 0.05, v.cz + 0.1, 0, 0, 0, 1.0, 1.4, 1.0, c);
        if (moi && arrivee >= 0) for (let i = 0; i < 3; i++) D.met(D.bulles, v.cx, v.cy + 2.35 + i * 0.3 + Math.sin(temps * 6) * 0.12, v.cz, 0, 0, 0, 0.24 + i * 0.12, undefined, undefined, c); // où est ma cachette ?
        if (gagne) { D.met(D.bouquets, v.px + 0.62, v.py + 2.25 + Math.abs(Math.sin(temps * 9 + rang.indexOf(pid) * 1.3)) * 0.16, v.pz + 0.25, 0.3, 0, -0.3, 1.1); if (Math.random() < dt * 16) jette(v.px + (Math.random() - 0.5) * 4, 4.6, v.pz, 1, CONFETTIS, { force: 0.4, haut: 0.4, poids: 2.4, vie: 2.2 }); }
        else if (v.touche < 1.6) { // le bouquet part de la mariée et arrive en pleine figure
          const t = v.touche / 0.28; if (t < 1) { A.set(-0.5, 1.2, 0.5); B.set(v.cx, v.cy + 1.75, v.cz - 0.5); A.lerp(B, t); D.met(D.bouquets, A.x, A.y + Math.sin(t * PI) * 1.1, A.z, temps * 14, 0, temps * 9, 1.4); } else { if (!v.fleurs) { v.fleurs = true; jette(v.cx, v.cy + 1.9, v.cz - 0.4, 26, FLEURS, { force: 1.3, haut: 3.6 }); } if (v.y > BAS + 0.2) D.met(D.bouquets, v.px, v.py + 1.5, v.pz + 0.42, -1.45, 0, 0.3, 1.25); }
        } else if (v.touche > 1.6) v.fleurs = true;
        if (sorti && x.s === POSE) {
          if (moi && (v.parle -= dt) <= 0) { v.parle = 0.42; son('bouh', v.type); } if (v.rouge > 0.15 && Math.random() < dt * 22 * v.rouge) jette(v.px + (Math.random() < 0.5 ? -0.7 : 0.7), v.py + 2.1, v.pz + 0.3, 1, SUEUR, { force: 0.5, haut: 2.4, taille: 0.2, vie: 0.6 });
        }
        const e = D.gains[k], pts = x.s === BILAN && v.j[4] > 0, colle = x.s === POSE && v.etat === COINCE; e.s.visible = (pts && x.t > 0.12) || colle; if (e.s.visible) { D.ecris(e, pts ? `+${v.j[4]}` : 'Coincé !', pts ? c : '#d92f4f', pts ? 104 : 72); const s = (pts ? 1.05 : 0.85) * (1 + (pts ? Math.max(0, 0.45 - x.t) * 1.6 : Math.sin(temps * 14) * 0.05)); e.s.scale.set(s * 2.5, s, 1); e.s.position.set(v.px, v.py + 2.4 + v.k * 0.62, v.pz); }
        k++;
      }
      for (; k < 8; k++) D.gains[k].s.visible = false;
      if (Math.random() < dt * 5 && bouts.length < 200) bouts.push({ x: -13 + Math.random() * 26, y: 6.5, z: -5 + Math.random() * 7, vx: 0.4 + Math.random() * 0.4, vy: 0, vz: 0, s: 0.12, t: 5, p: 0.22, c: PETALES[Math.floor(Math.random() * 3)] }); // pétales au vent
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.06) { q.y = 0.06; q.vy = Math.abs(q.vy) * 0.3; q.vx *= 0.6; q.vz *= 0.6; } D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, q.s * Math.min(1, q.t * 4), undefined, undefined, q.c); }
      D.montre(...lots);
      if (this.clic) { this.clic = false; if (vraie()) this.photographie(world); hud.eclair(vraie() ? 1 : 0.6); }
    },
    // La photo : une image de plus, vue par le photographe, gardée pour l'album.
    photographie(world) {
      const caches = [D.photo, D.bulle.s, D.halo, ...D.gains.map((g) => g.s)], avant = caches.map((o) => o.visible); for (const o of caches) o.visible = false;
      const a = world.camera.aspect, h = 12, etage = places.length > 4, demi = etage ? 3.35 : places.length > 2 ? 3.1 : 2.3; oeil.aspect = a; oeil.fov = 2 * Math.atan(demi * Math.max(1, 1.5 / a) / h) * 180 / PI; oeil.position.set(0, 2.7, h - 2); oeil.lookAt(0, etage ? 2.6 : 1.75, -2); oeil.updateProjectionMatrix(); oeil.updateMatrixWorld();
      world.stage.render(oeil); hud.garde(renderer.domElement); caches.forEach((o, i) => { o.visible = avant[i]; });
    },
    // Texte sous le chrono.
    info() { if (!x || fin >= 0) return ''; if (x.s === BILAN) return 'Clic clac !'; return (x.r === K.PHOTOS ? 'Points doublés ! ' : '') + (etat === REGARDE ? 'Cache-toi !' : etat === DOUTE ? 'Il se méfie…' : 'Maintiens pour grimacer'); },
    get arrive() { return arrivee >= 0; },
  };
}
