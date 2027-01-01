// Arène de Quel boulet ! : un vieux fort au bord de la mer, des plateaux qui tournent tout seuls et des canons (décor et pièces : canons/decor.js et blender/canons.py ; titres : canons/ecran.js ; sons : canons/sons.js ; visages : moches/grimaces.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { CANONS as K, tourne, ecart } from '/shared/canons.js';
import { loadPack, uN } from '../brume/paquet.js';
import { V, MER, construire } from './canons/decor.js';
import { grimace } from './moches/grimaces.js';
import { ecran } from './canons/ecran.js';
import { son } from './canons/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k, hasard = (l) => l[Math.floor(Math.random() * l.length)];
const TAILLE = 0.95, ARRIERE = 0.84, SOL = 0.28, CADRE = [1, 1, 0.76, 0.9, 0.95, 0.99, 1.02, 1.1, 1.17]; // place du canonnier sur son plateau ; recul de la caméra selon le nombre de joueurs
const FUMEE = ['#ffffff', '#f1f1f4', '#dcdde4'], FEUX = ['#fff3b0', '#ffc83d', '#ff8a1f', '#f2541b'], SUIE = ['#6b625f', '#8a807b', '#55504f'], EAUX = ['#ffffff', '#c4f6f4', '#7fe0ec'], PIERRES = ['#f3d9a8', '#dcb884', '#c99f6a'], CONFETTIS = ['#ff5f95', '#ffd23f', '#29c4c9', '#8f6df0', '#ffffff'];
// ---------- Gestes du canonnier, debout derrière son canon ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); for (const g of [m.lL, m.lR]) { g.rotation.set(0, 0, 0); g.scale.setScalar(1); } m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const GESTES = {
  vise: (m, T, i) => { m.body.rotation.x = 0.16; m.body.position.y = Math.sin(T * 5 + i) * 0.015; m.aL.rotation.set(-1.25, 0, 0.12); m.aR.rotation.set(-1.25 + Math.sin(T * 5 + i) * 0.05, 0, -0.12); m.head.rotation.set(-0.1, Math.sin(T * 1.7 + i) * 0.12, 0); m.lL.rotation.x = -0.22; m.lR.rotation.x = 0.24; },
  tire: (m, T, i, t) => { const k = Math.min(1, t * 9) * (1 - doux((t - 0.25) / 0.35)); m.body.rotation.x = 0.16 - 0.42 * k; m.aL.rotation.set(mix(-1.25, 0.5, k), 0, -0.2 * k); m.aR.rotation.set(mix(-1.25, -2.9, k), 0, 0.3 * k); m.head.rotation.x = -0.25 * k; m.lL.rotation.x = -0.22 - 0.3 * k; m.lR.rotation.x = 0.24 + 0.1 * k; },
  charge: (m, T, i) => { const w = Math.sin(T * 13 + i); m.body.rotation.x = 0.3 + w * 0.05; m.aL.rotation.set(-1.35 + w * 0.3, 0, 0.2); m.aR.rotation.set(-1.35 - w * 0.3, 0, -0.2); m.lL.rotation.x = -0.25; m.lR.rotation.x = 0.28; m.head.rotation.x = 0.15; },
  secoue: (m, T, i) => { const w = Math.sin(T * 30 + i); m.body.rotation.set(-0.2, 0, w * 0.12); m.aL.rotation.set(-0.4, 0, -2 + w * 0.5); m.aR.rotation.set(-0.4, 0, 2 + w * 0.5); m.lL.rotation.x = w * 0.5; m.lR.rotation.x = -w * 0.5; m.head.rotation.z = w * 0.2; },
  vole: (m, T, i) => { const w = Math.sin(T * 26 + i); m.aL.rotation.set(-0.4, 0, -2.2 + w * 0.6); m.aR.rotation.set(-0.4, 0, 2.2 - w * 0.6); m.lL.rotation.x = w * 0.9; m.lR.rotation.x = -w * 0.9; },
};
let pack = null, decor = null;
export const loadCanons = async () => { pack ??= await loadPack('canons'); };
export const canonsReady = () => !!pack;

export function buildCanons(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, L = D.lots, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [];
  let x = null, recu = null, depuis = 0, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, rois = [], vite = false;
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai', couleur = (pid) => COLORS[monde?.people.get(pid)?.color] ?? '#ffffff';
  const bout = (lot, px, py, pz, vx, vy, vz, s, t, p, c, sol = 0.06) => { if (bouts.length < 640) bouts.push({ lot, x: px, y: py, z: pz, vx, vy, vz, s, t, d: t, p, c, sol, r: Math.random() * 6, w: (Math.random() - 0.5) * 16 }); };
  const jette = (px, py, pz, n, cs, { force = 3, taille = 0.18, haut = 3.5, vie = 0.9, poids = 14, sol } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = Math.random() * force; bout(L.bulles, px, py, pz, Math.cos(a) * f, (0.3 + Math.random()) * haut, Math.sin(a) * f, taille * (0.5 + Math.random()), vie * (0.7 + Math.random() * 0.5), poids, hasard(cs), sol); } };
  const nuage = (px, py, pz, n, cs, s, { vx = 0, vz = 0, vie = 0.7, ecarte = 1 } = {}) => { for (let i = 0; i < n; i++) { const k = Math.random(); bout(L.bulles, px + (Math.random() - 0.5) * s * ecarte, py + (Math.random() - 0.3) * s * 0.6, pz + (Math.random() - 0.5) * s * ecarte, vx * k + (Math.random() - 0.5) * 1.1, 0.5 + Math.random() * 0.8, vz * k + (Math.random() - 0.5) * 1.1, s * (0.5 + Math.random() * 0.7), vie * (0.6 + Math.random() * 0.7), -0.6, hasard(cs)); } };
  const boum = (px, py, pz, s) => { nuage(px, py, pz, Math.round(9 + s * 6), FEUX, 0.55 * s, { vie: 0.42, ecarte: 1.8 }); nuage(px, py + 0.2, pz, Math.round(5 + s * 4), SUIE, 0.55 * s, { vie: 0.95, ecarte: 1.9 }); jette(px, py, pz, Math.round(6 + s * 6), FEUX, { force: 5 * s, haut: 4, taille: 0.12, vie: 0.6 }); };
  const planches = (px, pz, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = 1 + Math.random() * 3.4; bout(L.planches, px, 0.5, pz, Math.cos(a) * f, 3 + Math.random() * 4, Math.sin(a) * f, 0.6 + Math.random() * 0.5, 1.3, 15, null, 0.1); } };
  const dit = (texte, px, py, pz, fond, grand = false, encre) => { const e = D.mots.reduce((m, g) => (g.vie < m.vie ? g : m)); Object.assign(e, { vie: 1, x: px, y: py, z: pz, moi: grand }); D.ecris(e, texte, fond, encre); };
  const vide = () => { for (const v of vus.values()) v.g?.oublie(); vus.clear(); bouts.length = 0; for (const g of D.mots) { g.s.visible = false; g.vie = 0; } D.raz(); };
  decor.vide = vide;

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; if (recu !== s) { recu = s; depuis = 0; } else depuis += dt;
    if (arrivee >= 0) arrivee = x.t > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    if (x.g >= 0) { if (fin < 0) { fin = 0; const l = x.j.filter((j) => j[2] > 0), m = Math.max(0, ...l.map((j) => j[2])); rois = l.filter((j) => j[2] === m).map((j) => j[0]); } fin += dt; }
    if (!vite && x.t >= K.VITE && x.g < 0) { vite = true; if (vraie()) { hud.titre('Ça s’emballe !', '', 1.6); son('vite'); } } else if (x.t < K.VITE) vite = false;
  }

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 38 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k));
  const large = () => Math.max(1, 1.6 / (monde?.camera.aspect ?? 1.6)) * (CADRE[x?.j.length] ?? 1) * (vraie() ? 1 : 1.08), vue = () => { const w = large(); return [0, 16.6 * w, 12.2 * w - 0.95, 0, 0, -0.65]; };
  const avance = (j, v) => (x.g >= 0 || arrivee >= 0 || x.t === 0 ? j[1] : j[1] + Math.max(0, depuis - j[4]) * tourne(x.t)); // le plateau continue de tourner entre deux messages du serveur

  return {
    id: 'canons', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 38, cam: [0, 16.6, 11.3], vise: [0, 0, -0.8], ombre: 15,
    mood: { sun: '#fff0cc', sunI: 3.1, dir: [-14, 24, 11], sky: '#dcefff', ground: '#ffdca8', hemi: 1.75, env: 0.3, expo: 0.82, bloom: 0, fog: '#bfe6ff', near: 80, far: 300, top: '#2b8ff0', low: '#cdeeff' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; recu = null; depuis = 0; image = -1; fin = -1; rois = []; vite = false; arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.compte(); uN.value = 0; if (msg?.lead) hud.titre('Quel boulet !', '', 2.8); },
    quitte(world) { for (const p of (world ?? monde)?.people.values() ?? []) { const m = p.h.membres; if (m) raz(m); p.h.root.scale.setScalar(1); p.h.root.position.y = 0; p.h.root.visible = true; const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); } vide(); hud.fin(); },
    place(p, dt, o, world) {
      suivre(world, dt); const j = x?.j.find((l) => l[0] === p.pid); if (!j || !p.goal) { o.visible = false; return { speed: 0 }; }
      let v = vus.get(p.pid); if (!v) vus.set(p.pid, v = { n: vus.size, x: p.goal.x, z: p.goal.z, ang: j[1], recul: 0, tir: 9, coup: 9, rire: 9, mort: -1, pret: true, geste: 'vise', g: p.h.membres ? grimace(p) : null });
      v.j = j; v.x = p.goal.x; v.z = p.goal.z; v.tir += dt; v.coup += dt; v.rire += dt; v.recul *= Math.exp(-dt * 5); v.ang += ecart(avance(j, v), v.ang) * (1 - Math.exp(-dt * 30)); if (Math.abs(ecart(avance(j, v), v.ang)) > 1) v.ang = avance(j, v);
      const roi = fin > 0.35 && rois.includes(p.pid); p.stun = false; p.cheer = roi; o.visible = true; o.scale.setScalar(TAILLE); o.rotation.order = 'YXZ'; let type = 1, visage = 0;
      if (j[2] <= 0) { // éjecté par-dessus le rempart, jusque dans la mer
        if (v.mort < 0) { v.mort = 0; const e = Math.hypot(v.x / K.MUR[0], v.z / K.MUR[1]) || 1, fond = v.z < -2; v.cx = fond ? Math.sign(v.x || 1) * 16.5 : v.x / e * 1.62; v.cz = fond ? v.z - 2 : v.z / e * 1.62; v.sx = v.x - Math.sin(v.ang) * ARRIERE; v.sz = v.z - Math.cos(v.ang) * ARRIERE; } v.mort += dt; const u = Math.min(1, v.mort / 1.5); v.geste = 'vole'; v.g?.regle(3, 1, temps + v.n, 0);
        if (u >= 1) { if (!v.plouf) { v.plouf = true; son('plouf'); jette(v.cx, MER + 0.3, v.cz, 26, EAUX, { force: 3, haut: 8, taille: 0.34, sol: MER }); } o.visible = false; return { air: true, speed: 0 }; }
        o.position.set(mix(v.sx, v.cx, u), mix(SOL, MER, u * u) + Math.sin(u * PI) * 6.5, mix(v.sz, v.cz, u)); o.rotation.set(v.mort * 9, v.ang + v.mort * 4, 0); return { air: true, speed: 0, face: v.ang + v.mort * 4 };
      }
      if (v.coup < 0.75) { v.geste = 'secoue'; type = 3; visage = 1 - v.coup; } else if (v.tir < 0.6) { v.geste = 'tire'; type = 1; visage = 0.7 * (1 - v.tir); } else if (j[3] > 0) v.geste = 'charge'; else v.geste = 'vise'; if (v.rire < 0.9 && v.coup > 1) { type = 0; visage = 1 - v.rire * 0.8; } if (roi) v.geste = null;
      const s = Math.sin(v.ang), c = Math.cos(v.ang); v.g?.regle(type, borne(visage), temps + v.n, 0); o.position.set(v.x - s * (ARRIERE + v.recul * 0.08), SOL + (roi ? Math.abs(Math.sin(fin * 7)) * 0.3 : v.coup < 0.4 ? Math.sin(v.coup / 0.4 * PI) * 0.5 : 0), v.z - c * (ARRIERE + v.recul * 0.08)); const face = roi ? 0 : v.ang; o.rotation.set(0, face, 0);
      if (j[5] > 0 && v.coup > 0.5 && fin < 0) o.visible = Math.sin(temps * 32) > -0.25; return { air: false, speed: 0, face };
    },
    fx([kind, fx, fz, a, b], world) {
      const moi = mien(a), v = vus.get(a), tape = (k) => { world.shake = Math.max(world.shake, k); };
      if (kind === 'tir') { const s = Math.sin(b), c = Math.cos(b), mx = fx + s * 1.9, mz = fz + c * 1.9; if (v) { v.tir = 0; v.recul = 1; v.ang = b; } son('tir', moi ? 1 : 0.45); if (moi) tape(0.14); nuage(mx, K.HAUT, mz, 9, FUMEE, 0.42, { vx: s * 3.4, vz: c * 3.4, vie: 0.8 }); nuage(mx, K.HAUT, mz, 5, FEUX, 0.34, { vx: s * 4, vz: c * 4, vie: 0.2 }); }
      else if (kind === 'pare') { son('pare'); nuage(fx, K.HAUT, fz, 4, FEUX, 0.3, { vie: 0.25 }); jette(fx, K.HAUT, fz, 12, ['#fff6c8', '#ffd75a', '#ffffff'], { force: 5, haut: 3.6, taille: 0.1, vie: 0.5 }); const q = vus.get(a); if (q) bout(L.boulets, fx, K.HAUT, fz, (fx - q.x) * 2.4, 6.5, (fz - q.z) * 2.4, 1, 0.9, 15, null); if (moi || mien(b)) dit('Paré !', fx, 2.5, fz, '#2256c9', moi); if (moi) tape(0.12); }
      else if (kind === 'sauf') { nuage(fx, K.HAUT, fz, 6, FUMEE, 0.35); son('mur'); } else if (kind === 'choc') { son('choc'); boum(fx, K.HAUT, fz, 0.8); dit('Clang !', fx, 2.4, fz, '#a8501a', false, '#ffe07a'); }
      else if (kind === 'mur') { son('mur'); nuage(fx * 1.03, 0.8, fz * 1.03, 6, ['#fff3da', '#ecd3a8'], 0.45); jette(fx, 0.8, fz, 7, PIERRES, { force: 2.6, haut: 3.4, taille: 0.17 }); }
      else if (kind === 'touche') { son('touche'); if (v) v.coup = 0; const q = vus.get(b); if (q) q.rire = 0; boum(fx, 0.8, fz, 1.25); planches(fx, fz, 5); if (moi) tape(0.5); else if (mien(b)) tape(0.22); if (world.snap?.x.j.find((j) => j[0] === a)?.[2] > 0) dit(moi ? 'Aïe !' : 'Touché !', v?.x ?? fx, 2.9, v?.z ?? fz, '#c2261a', moi || mien(b), '#ffe07a'); }
      else if (kind === 'boum') { son('boum'); tape(moi ? 0.7 : 0.32); boum(fx, 0.8, fz, 2.1); planches(fx, fz, 11); if (vraie()) dit('Et plouf !', fx, 3.3, fz, '#1b5fb8', true); }
      else if (kind === 'fin') { son('fin'); if (vraie()) hud.titre(world.snap?.x.j.filter((j) => j[2] > 0).length !== 1 ? 'Cessez le feu !' : 'Dernier boulet debout !', '', 3.6); } else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const w = Math.max(1, 1.6 / monde.camera.aspect), v = rois.length === 1 ? vus.get(rois[0]) : null;
      if (fin >= 0) return v ? plan(entre(vue(), [v.x * 0.9, 4.6, v.z + 3.2 + 4.6 * w, v.x, 1.35, v.z], (fin - 0.5) / 0.9)) : plan(vue());
      if (arrivee >= 0) return plan(entre([-9.5 + arrivee * 1.5, 7.2 - arrivee * 0.3, 16.5, 0.6, 1.6, -5], vue(), (arrivee - 1.5) / 1.7)); return plan(vue());
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; D.raz(); D.anime(temps); let i = -1;
      for (const [pid, v] of vus) {
        i++; const p = people.get(pid); if (!p?.goal || !v.j) continue; const c = couleur(pid), moi = mien(pid), m = p.h.membres, [, , vies, charge, , sauf] = v.j; if (m && v.geste) { raz(m); GESTES[v.geste](m, temps, v.n, v.tir); } else if (m && fin > 0.35) m.body.rotation.set(0, 0, 0);
        for (let k = 0; k < K.VIES; k++) { const plein = k < vies; D.met(L.vies, v.x + (k - 1) * 0.46, 0.26, v.z + 2.12, 0, 0, 0, plein ? 0.36 : 0.18, undefined, undefined, plein ? c : '#4b4650'); }
        if (vies <= 0) { D.met(L.socles, v.x, 0, v.z); D.met(L.brules, v.x, 0.02, v.z, 0, v.n * 1.7); if (Math.random() < dt * 5) nuage(v.x, 0.5, v.z, 1, SUIE, 0.45, { vie: 1.5 }); continue; }
        const reste = Math.max(0, charge - depuis), k = 1 - reste / K.RECHARGE, leve = reste > 0 && reste < 0.95 ? 1 - reste / 0.95 : -1, blanc = sauf > 0 && fin < 0 && Math.sin(temps * 32) < -0.25; D.plateau(v.x, v.z, v.ang, v.recul, leve, c, blanc);
        if (reste <= 0 && !v.pret && moi && fin < 0) son('prete'); v.pret = reste <= 0;
        const { m: cercle, u } = D.cercles[i], rouge = v.coup < 0.8; cercle.visible = fin < 0; cercle.position.set(v.x, 0.17, v.z); cercle.rotation.y = v.ang; u.k.value = rouge ? 1 : k; u.c.value.set(rouge ? '#ff2a1f' : reste <= 0 ? '#3dff86' : '#1f9e54'); u.f.value = reste <= 0 && !rouge ? 1.15 + Math.sin(temps * 9 + i) * 0.2 : 1;
        const l = D.visees[i]; l.visible = moi && fin < 0 && arrivee < 0; if (l.visible) { const s = Math.sin(v.ang), z = Math.cos(v.ang); l.position.set(v.x + s * 1.95, 0.1, v.z + z * 1.95); l.rotation.y = v.ang; l.scale.z = 5.5; l.material.uniforms.l.value = 5.5; l.material.uniforms.a.value = reste <= 0 ? 1 : 0.28; }
      }
      for (const [, , bx, bz, ang] of x.b) { const d = K.VITESSE * Math.min(0.1, depuis), s = Math.sin(ang), c = Math.cos(ang), px = bx + s * d, pz = bz + c * d; D.met(L.boulets, px, K.HAUT, pz, temps * 14, ang, 0, 1.12); if (Math.random() < dt * 42) bout(L.bulles, px - s * 0.3, K.HAUT, pz - c * 0.3, -s, 0.35, -c, 0.2 + Math.random() * 0.14, 0.5, -0.4, hasard(FUMEE)); if (Math.random() < dt * 30) bout(L.bulles, px - s * 0.25, K.HAUT, pz - c * 0.25, -s * 2, 0, -c * 2, 0.17, 0.13, 0, hasard(FEUX)); }
      if (fin > 0.6) { const v = vus.get(rois[0]); if (v && Math.random() < dt * 34) bout(L.bulles, (rois.length > 1 ? 0 : v.x) + (Math.random() - 0.5) * 8, 6, (rois.length > 1 ? 0 : v.z) - 1 + Math.random() * 4, 0, 0, 0, 0.17, 2.4, 2.6, hasard(CONFETTIS)); }
      for (const e of D.mots) { e.vie = Math.max(0, e.vie - dt * 1.15); e.s.visible = e.vie > 0; if (!e.vie) continue; const k = 1 - e.vie, s = (e.moi ? 1.25 : 0.85) * (1 + Math.max(0, 0.2 - k) * 3) * Math.min(1, e.vie * 4); e.s.scale.set(s * 2.6, s, 1); e.s.position.set(e.x, e.y + k * 0.9, e.z); }
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.p < 0) { q.vx *= 1 - dt * 2.2; q.vz *= 1 - dt * 2.2; } else if (q.p > 5 && q.y < q.sol && q.vy < 0) { q.y = q.sol; q.vy *= -0.3; q.vx *= 0.5; q.vz *= 0.5; q.w *= 0.4; } const s = q.s * Math.min(1, q.t * 4, q.p < 0 ? 0.35 + (q.d - q.t) * 4 : 1); q.r += q.w * dt; const tourneur = q.lot === L.planches; D.met(q.lot, q.x, q.y, q.z, tourneur ? q.r : 0, tourneur ? q.r * 0.7 : 0, 0, s, undefined, undefined, q.c); }
      D.montre();
    },
    // Texte sous le chrono.
    info() { if (!x || fin >= 0) return ''; const l = x.j.filter((j) => mien(j[0])); if (l.length === 1) return l[0][2] <= 0 ? 'À l’eau !' : l[0][3] > 0 ? 'Recharge…' : 'Canon prêt !'; return `Encore ${x.j.filter((j) => j[2] > 0).length} en jeu`; },
    get arrive() { return arrivee >= 0; },
  };
}
