// Arène de Laisse béton : une dalle fraîche, un maître aux chaussures en truelles et des chiens en laisse (rue et laisses : beton/decor.js et blender/beton.py ; dalle et empreintes : beton/dalle.js ; titres : beton/ecran.js ; sons : beton/sons.js ; visages : moches/grimaces.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { BETON as K, DEBOUT, TIRE, CREVE, SOL, LIBRE, PLANTE, FESSES, dessus } from '/shared/beton.js';
import { loadPack, uN } from '../brume/paquet.js';
import { V, construire } from './beton/decor.js';
import { grimace } from './moches/grimaces.js';
import { ecran } from './beton/ecran.js';
import { son } from './beton/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k, pour = (v) => `${Math.round(v * 100)} %`;
const TAILLE = 1.2, CHIEN = 1.22, CRANS = 16, BETONS = ['#8c9ab8', '#aab6d0', '#6d7a9c'], CONFETTIS = ['#ff5f95', '#ffd23f', '#29c4c9', '#8f6df0', '#ffffff'];
// ---------- Gestes du maître ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); for (const g of [m.lL, m.lR]) { g.rotation.set(0, 0, 0); g.scale.setScalar(1); } m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const GESTES = {
  marche: (m, T, v, f) => { raz(m); const w = Math.sin(T * 9) * Math.min(1, v * 0.4); m.lL.rotation.x = w * 0.6; m.lR.rotation.x = -w * 0.6; m.aR.rotation.set(-1.25, 0, 0.1); m.aL.rotation.set(-1.1, 0, 0.35); m.body.rotation.set(-0.06 - f * 0.3, 0, Math.sin(T * 30) * 0.12 * f + w * 0.05); },
  tire: (m, T) => { raz(m); const w = Math.sin(T * 34) * 0.05; m.body.rotation.x = -0.42 + w; m.head.rotation.x = 0.2; m.aL.rotation.set(-1.5 + w * 3, 0, 0.3); m.aR.rotation.set(-1.5 - w * 3, 0, -0.2); m.lL.rotation.x = -0.45; m.lR.rotation.x = 0.1; },
  creve: (m, T) => { raz(m); const w = Math.sin(T * 11); m.body.rotation.x = 0.55 + w * 0.05; m.head.rotation.x = -0.35 + w * 0.08; m.aL.rotation.set(-0.7, 0, -0.1); m.aR.rotation.set(-1.0, 0, 0.1); },
  sol: (m, T) => { raz(m); const w = Math.sin(T * 26); m.head.rotation.x = -0.75; m.aL.rotation.set(-0.1, 0, -2.3 + w * 0.12); m.aR.rotation.set(-0.1, 0, 2.3 - w * 0.12); m.lL.rotation.set(Math.max(0, w) * 0.7, 0, -0.35); m.lR.rotation.set(Math.max(0, -w) * 0.7, 0, 0.35); },
  fier: (m, T) => { raz(m); const w = Math.sin(T * 7); m.body.position.y = Math.abs(w) * 0.08; m.aL.rotation.set(0, 0, -2.6 + w * 0.2); m.aR.rotation.set(0, 0, 2.6 + w * 0.2); m.lL.rotation.z = -0.15; m.lR.rotation.z = 0.15; },
};
let pack = null, decor = null;
export const loadBeton = async () => { pack ??= await loadPack('beton'); };
export const betonReady = () => !!pack;

export function buildBeton(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [], A = V(), B = V();
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, gagne = false, tic = 99, pas = 0, penche = 0;
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai';
  const membres = (p, oui) => { const m = p?.h.membres; if (!m) return; for (const g of [m.torse, m.aL, m.aR, m.lL, m.lR]) if (g) g.visible = oui; };
  const bout = (px, py, pz, vx, vy, vz, s, t, p, c) => { if (bouts.length < 480) bouts.push({ x: px, y: py, z: pz, vx, vy, vz, s, t, p, c }); };
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.16, haut = 3.2, vie = 0.7, poids = 14 } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3 * force; bout(px, py, pz, Math.cos(a) * f, (0.4 + Math.random()) * haut, Math.sin(a) * f, taille * (0.5 + Math.random()), vie, poids, cs[Math.floor(Math.random() * cs.length)]); } };
  const dit = (texte, px, py, pz, fond, grand = false, encre) => { const e = D.gains.reduce((m, g) => (g.vie < m.vie ? g : m)); Object.assign(e, { vie: 1, x: px, y: py, z: pz, moi: grand }); D.ecris(e, texte, fond, encre); };
  const vide = () => { for (const [pid, v] of vus) { v.g?.oublie(); if (v.tete) v.tete.position.copy(v.base); membres(monde?.people.get(pid), true); } vus.clear(); bouts.length = 0; for (const g of D.gains) { g.s.visible = false; g.vie = 0; } for (let k = 0; k < 7; k++) D.sansLaisse(k); D.finLaisses(); D.sol.vide(); for (const m of D.lots) m.count = 0; };
  decor.vide = vide;

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s;
    if (arrivee >= 0) arrivee = x.t > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    if (x.g >= 0) { if (fin < 0) { fin = 0; gagne = x.a < x.b; } fin += dt; }
    const r = Math.ceil(K.DUREE - x.t); if (fin < 0 && arrivee < 0 && r !== tic) { tic = r; hud.compte(r <= 5 && r > 0 ? r : ''); if (r <= 5 && r > 0) son('tic', 5 - r); } if (fin >= 0) hud.compte('');
  }

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 38 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, 1.6 / (monde?.camera.aspect ?? 1.6)) * (vraie() ? 1 : 1.1), vue = () => { const w = large(); return [0, 13.4 * w, 13.6 * w, 0, 0, -0.4]; };

  return {
    id: 'beton', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 38, cam: [0, 13.4, 13.6], vise: [0, 0, -0.4],
    mood: { sun: '#fff0d2', sunI: 2.9, dir: [-10, 24, 15], sky: '#e0f0ff', ground: '#ffe2cc', hemi: 1.8, env: 0.35, expo: 0.84, bloom: 0, fog: '#cfeaff', near: 60, far: 170, top: '#4aa8f7', low: '#d8f2ff' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = -1; fin = -1; tic = 99; arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.compte(); uN.value = 0; if (msg?.lead) hud.titre('Laisse béton', '', 2.8); },
    quitte(world) { for (const p of (world ?? monde)?.people.values() ?? []) { const m = p.h.membres; if (m) raz(m); p.h.root.scale.setScalar(1); p.h.root.position.y = 0; const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); } vide(); hud.fin(); },
    place(p, dt, o, world) {
      suivre(world, dt); const seul = x?.s[0] === p.pid, j = seul ? x.s : x?.j.find((l) => l[0] === p.pid); if (!j || !p.goal) { o.visible = false; return { speed: 0 }; }
      let v = vus.get(p.pid); if (!v) { vus.set(p.pid, v = { k: x.j.findIndex((l) => l[0] === p.pid), x: p.goal.x, z: p.goal.z, face: p.ang, vite: 0, pas: 0, couche: 0, cabre: 0, y: 0, depuis: 9, etat: 0, ouaf: 2 + Math.random() * 6, tete: null, g: p.h.membres ? grimace(p) : null }); if (!seul && p.h.membres) { v.tete = p.h.membres.head; v.base = v.tete.position.clone(); membres(p, false); } if (seul) membres(p, true); }
      if (j[1] !== v.etat) { v.etat = j[1]; v.depuis = 0; } else v.depuis += dt; v.j = j; v.seul = seul; p.cheer = p.stun = false; o.visible = true; o.scale.setScalar(TAILLE); o.rotation.order = 'YXZ'; const ax = v.x, az = v.z, final = fin > 0.35; v.final = final; let gx = p.goal.x, gz = p.goal.z, face = p.ang, type = 0, visage = 0;
      if (final) { if (seul) { gx = 0; gz = gagne ? 0.4 : 0; face = 0; } else { const n = x.j.length, i = v.k, a = (i - (n - 1) / 2) * Math.min(0.62, 2.6 / Math.max(1, n - 1)); gx = Math.sin(a) * 3.7; gz = 1.0 - Math.cos(a) * 1.9; face = Math.atan2(-gx * 0.5, 1.6); } }
      if (arrivee >= 0 && arrivee < 2.2) face = 0;
      const k = final && fin < 0.45 ? 1 : 1 - Math.exp(-dt * 18); v.x += (gx - v.x) * k; v.z += (gz - v.z) * k; const d = face - v.face; v.face += Math.atan2(Math.sin(d), Math.cos(d)) * (final && fin < 0.45 ? 1 : Math.min(1, dt * 16)); const vit = Math.hypot(v.x - ax, v.z - az) / Math.max(dt, 0.001); v.vite += (Math.min(9, vit) - v.vite) * Math.min(1, dt * 14); v.pas += dt * v.vite * 4.2;
      if (seul) {
        const plat = final ? !gagne : j[1] === SOL; v.couche += ((plat ? 1 : 0) - v.couche) * Math.min(1, dt * (plat ? 11 : 7)); if (plat) { type = 5; visage = 0.7; } else if (final) { type = 2; visage = 0.3; } else if (j[1] === TIRE) { type = 1; visage = 0.9; } else if (j[1] === CREVE) { type = 0; visage = 0.8; } else if (j[3] > 0.2) { type = 3; visage = j[3]; }
        const c = v.couche; o.position.set(v.x - Math.sin(v.face) * 0.85 * c, 0.05 + c * 0.24 + Math.sin(c * PI) * 0.4, v.z - Math.cos(v.face) * 0.85 * c); o.rotation.set(c * PI * 0.5, v.face, 0);
      } else {
        const e = final ? LIBRE : j[1]; v.cabre += ((e === FESSES ? -0.55 : e === PLANTE ? 0.16 : 0) - v.cabre) * Math.min(1, dt * 14); v.y = final ? (gagne ? 0 : Math.abs(Math.sin(temps * 9 + v.k)) * 0.32) : e === LIBRE ? Math.abs(Math.sin(v.pas)) * 0.08 * Math.min(1, v.vite / 3) : 0; if (final && gagne) v.cabre = -0.35; if (v.tete) { v.tete.position.set(0, 0.96, 0.5); v.tete.rotation.set(-v.cabre * 0.9 - 0.12, 0, Math.sin(temps * 5 + v.k) * 0.05); }
        if (e === FESSES) { type = 3; visage = 0.7; } else if (e === PLANTE) { type = 1; visage = 0.9; } else if (final) { type = gagne ? 5 : 0; visage = 0.6; } else { type = 0; visage = 0.45; } o.position.set(v.x, 0.04 + v.y, v.z); o.rotation.set(v.cabre, v.face, 0);
      }
      v.g?.regle(type, borne(visage), temps + v.k, 0); return { air: false, speed: 0, face: v.face };
    },
    fx([kind, fx, fz, a, b], world) {
      const chef = mien(x?.s[0]), tape = (k) => { world.shake = Math.max(world.shake, k); };
      if (kind === 'tire') { son('tire'); dit('Au pied !', fx, 3.1, fz, '#2f5fb8', chef); } else if (kind === 'creve') { son('creve'); dit('Pfff…', fx, 3, fz, '#7a4fd0', chef); }
      else if (kind === 'platventre') { son('platventre'); if (b) son('plouf'); tape(0.5); D.sol.chute(fx, fz, a); for (let i = -2; i < 3; i++) jette(fx + Math.sin(a) * i * 0.4, 0.2, fz + Math.cos(a) * i * 0.4, 7, b ? BETONS : ['#ffffff', '#f2bd9a'], { force: 1.2, taille: 0.22 }); dit('Splotch !', fx, 2.4, fz, '#c2314f', true, '#fff07a'); }
      else if (kind === 'fin') { son('fin'); if (vraie()) hud.titre(a ? 'Nickel, la dalle !' : 'Vie de chien !', a ? 'Le maître gagne' : 'Les chiens gagnent', 3.6); } else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const w = large(); if (fin >= 0) return plan(entre(vue(), [0, 5.6, 4.6 + 5.4 * w, 0, 0.9, -0.4], (fin - 0.05) / 0.8));
      if (arrivee >= 0) return plan(entre([2.6 - arrivee * 0.9, 3.4, 11.2, 0, 1.1, 3], vue(), (arrivee - 1.6) / 1.6)); return plan(vue());
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; const final = fin > 0.35; D.anime(temps); for (const m of D.lots) m.count = 0;
      const chiens = [...vus.values()].filter((v) => !v.seul), neuves = D.sol.lis(x.c, x.t, x.q, chiens.map((v) => [v.x, v.z, v.face])); if (neuves && fin < 0 && (pas -= dt) <= 0) { pas = 0.07; son('patte', Math.random()); } pas -= dt;
      const m = vus.get(x.s[0]), pm = people.get(x.s[0]), f = x.s[3];
      if (m && pm?.h.membres) {
        const h = pm.h.membres, c = COLORS[pm.color], geste = m.couche > 0.4 ? 'sol' : final ? 'fier' : x.s[1] === TIRE ? 'tire' : x.s[1] === CREVE ? 'creve' : 'marche'; GESTES[geste](h, temps, m.vite, f); D.tete(h.head); if (m.haut === undefined) { h.head.updateWorldMatrix(true, true); const inv = h.head.matrixWorld.clone().invert(), box = new THREE.Box3(), une = new THREE.Box3(); h.head.traverseVisible((o) => { if (!o.isMesh) return; o.geometry.boundingBox ?? o.geometry.computeBoundingBox(); une.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(inv); if (une.max.y < 1.2) box.union(une); }); m.tour = borne((box.max.x - box.min.x) / 0.7, 0.4, 1); m.haut = borne(box.max.y - 0.27 * m.tour, 0.18 * m.tour, 0.6); /* casque à la taille de la tête */ } D.tete(h.head); D.met2(D.casques, 0, m.haut, m.haut > 0.3 ? 0.02 : -0.03, -0.12, 0, m.haut > 0.3 ? 0.1 : 0, 0.92 * m.tour);
        for (const l of [h.lL, h.lR]) { D.tete(l); D.met2(D.truelles, 0, -0.52, 0.06); } if (f > 0.25 && fin < 0 && (penche -= dt) <= 0) { penche = 0.14; son('penche'); if (f > 0.4 && Math.random() < 0.3) dit('Houlà…', m.x, 3, m.z, '#d9581f', mien(x.s[0])); }
        D.met(D.anneaux, m.x, 0.09, m.z, 0, 0, 0, 0.72, 1.3, 0.72, c); D.met(D.anneaux, m.x, 0.08, m.z, 0, 0, 0, 0.9, 1.1, 0.9, mien(x.s[0]) ? '#ffffff' : '#ffce3a');
        if (!final) for (let i = 0; i < CRANS; i++) { const a = i / CRANS * PI * 2, on = i < x.s[2] * CRANS; D.met(D.perles, m.x + Math.sin(a) * 1.18, 0.12, m.z - Math.cos(a) * 1.18, 0, 0, 0, on ? 0.24 : 0.12, undefined, undefined, f > 0.05 && i / CRANS < f ? '#ff2a1f' : on ? '#4fd0f0' : '#8a7a90'); } // souffle, et déséquilibre en rouge
        if (x.s[1] === CREVE && !final && Math.random() < dt * 9) bout(m.x, 1.9, m.z, (Math.random() - 0.5) * 2, 2, 0.6, 0.12, 0.6, 9, '#a8e4f8');
      }
      for (const [pid, v] of vus) {
        if (v.seul) continue; const p = people.get(pid); if (!p?.goal || !v.j) continue; const c = COLORS[p.color], moi = mien(pid), e = final ? LIBRE : v.j[1], T = v.j[2], bat = Math.sin(v.pas), am = Math.min(1, v.vite / 3), frein = e === PLANTE ? 1 : 0;
        D.repere(v.x, 0.04 + v.y - frein * 0.06, v.z, v.cabre, v.face, 0, CHIEN); D.met2(D.corps, 0, 0, 0, 0, 0, 0, 1, 1, 1, c); D.met2(D.ventres, 0, 0, 0); D.met2(D.colliers, 0, 0.92, 0.46, 0.5, 0, 0, 1.02, 1.02, 1.02, moi ? '#ffffff' : '#3a2430'); D.met2(D.queues, 0, 0.72, -0.5, e === FESSES ? -0.9 : 0, 0, Math.sin(temps * (final && !gagne ? 26 : 15) + v.k) * (e === LIBRE ? 0.55 : 0.12), 1, 1, 1, c);
        for (let i = 0; i < 4; i++) { const av = i < 2, s = i % 2 ? 1 : -1, w = (av === (s > 0) ? bat : -bat) * 0.75 * am; D.met2(D.pattes, s * 0.21, 0.44, av ? 0.34 : -0.36, e === FESSES ? (av ? -0.5 + Math.sin(temps * 30 + i) * 0.3 : -1.5) : frein ? (av ? -0.6 : -0.45) : w, 0, frein * s * 0.25, 1, 1, 1, c); }
        if (v.tete) { D.tete(v.tete); for (const s of [-1, 1]) D.met2(D.oreilles, s * 0.24, 0.26, 0, 0, s > 0 ? 0 : PI, Math.sin(v.pas * 1.0 + s) * 0.25 * am + (e === FESSES ? 0.7 : 0), 1.05, 1.05, 1.05, c); D.met2(D.museaux, 0, -0.1, 0.36); }
        D.met(D.anneaux, v.x, 0.09, v.z, 0, 0, 0, 0.66, 1.3, 0.66, c); if (moi) D.met(D.anneaux, v.x, 0.08, v.z, 0, 0, 0, 0.95, 1.1, 0.95, '#ffffff'); if (final && !gagne) { D.repere(v.x, 1.0 + v.y, v.z, 0, v.face, 0, 1); D.met2(D.oss, 0, 0.0, 1.16, 0, 0, 0.12, 0.72); }
        // Laisse : du poing du maître au collier
        if (m && !(final && !gagne)) { const sx = Math.sin(m.face), cz = Math.cos(m.face); A.set(m.x + sx * 0.6 + cz * 0.16, m.couche > 0.4 ? 0.35 : 1.35, m.z + cz * 0.6 - sx * 0.16); B.set(v.x + Math.sin(v.face) * 0.62, 1.05 + v.y, v.z + Math.cos(v.face) * 0.62); const L = Math.hypot(A.x - B.x, A.z - B.z); D.laisse(v.k, A, B, e === FESSES || T > 0.3 ? 0.05 : borne((K.LAISSE - L) * 0.32, 0.05, 0.95), e === FESSES ? 0.8 : T, c, temps); } else D.sansLaisse(v.k);
        const mouille = dessus(v.x, v.z); if (e === LIBRE && v.vite > 1.5 && mouille && Math.random() < dt * 12) bout(v.x, 0.15, v.z, (Math.random() - 0.5) * 2, 2.2, (Math.random() - 0.5) * 2, 0.12, 0.45, 12, BETONS[Math.floor(Math.random() * 3)]); if ((e === FESSES || (frein && T > 0.2)) && Math.random() < dt * 28) bout(v.x, 0.12, v.z, (Math.random() - 0.5) * 2.5, 1.6, (Math.random() - 0.5) * 2.5, 0.17, 0.45, 9, mouille ? BETONS[0] : '#ffe2cc');
        if (fin < 0 && arrivee < 0 && (v.ouaf -= dt) <= 0) { v.ouaf = 4 + Math.random() * 7; son('ouaf', v.k); if (Math.random() < 0.5) dit(v.k % 3 === 0 ? 'Ouaf !' : v.k % 3 === 1 ? 'Wouf !' : 'Kaï !', v.x, 2.4, v.z, '#8a5a34'); }
      }
      D.finLaisses(); if (final && Math.random() < dt * 30) bout((Math.random() - 0.5) * 10, 6, -2 + Math.random() * 5, 0, 0, 0, 0.2, 2.4, 2.6, CONFETTIS[Math.floor(Math.random() * 5)]);
      for (const e of D.gains) { e.vie = Math.max(0, e.vie - dt * 1.1); e.s.visible = e.vie > 0; if (!e.vie) continue; const k = 1 - e.vie, s = (e.moi ? 1.25 : 0.85) * (1 + Math.max(0, 0.2 - k) * 3) * Math.min(1, e.vie * 4); e.s.scale.set(s * 2.6, s, 1); e.s.position.set(e.x, e.y + k * 0.9, e.z); }
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.1) { q.y = 0.1; q.vy = Math.abs(q.vy) * 0.2; q.vx *= 0.5; q.vz *= 0.5; } D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, q.s * Math.min(1, q.t * 4), undefined, undefined, q.c); }
      D.montre(...D.lots);
    },
    // Texte sous le chrono : l'état de la dalle.
    info() { return !x || fin >= 0 ? '' : `Dalle abîmée : ${pour(x.a)} sur ${pour(x.b)}`; },
    get arrive() { return arrivee >= 0; },
  };
}
