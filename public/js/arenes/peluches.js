// Arène de La machine à pince : chacun chevauche sa pince (décor : peluches/decor.js et blender/peluches.py ; titres : peluches/ecran.js ; sons : peluches/sons.js ; visages : moches/grimaces.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { PELUCHES as K, OR, BOMBE, POINTS, VISE, DESCEND, SERRE, MONTE, SONNE, LACHE, GOULOTTES } from '/shared/peluches.js';
import { loadPack, uN } from '../brume/paquet.js';
import { V, construire } from './peluches/decor.js';
import { grimace } from './moches/grimaces.js';
import { ecran } from './peluches/ecran.js';
import { son } from './peluches/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); };
const CONFETTIS = ['#ff5f95', '#ffd23f', '#29c4c9', '#8f6df0', '#ffffff'], ETOILES = ['#ffd93b', '#ffffff', '#ff9f4a'], FEU = ['#ff7a2a', '#ffd23f', '#fff3c4', '#5a4a70'], DORE = ['#ffd23f', '#fff3a8', '#ffae2a'], FONDS = ['#a8541a', '#5a78c0', '#c07a00'];
const BAS = 1.4, HAUT = 2.0, TAILLE = 0.92, MILIEU = [0.75, 0.75, 0.85, 0.56], GROS = [1, 1, 1.05, 1.05]; // BAS : hauteur de la pince au sol ; HAUT : course de la chaîne ; TAILLE : joueurs ; MILIEU : centre de chaque prise ; GROS : sa taille
// ---------- Gestes : posés par-dessus la marche du moteur ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); for (const g of [m.lL, m.lR]) { g.rotation.set(0, 0, 0); g.scale.setScalar(1); } m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const GESTES = { // à cheval sur la pince
  tient: (m, T, i, k) => { raz(m); const w = Math.sin(T * 5 + i); m.lL.rotation.set(-1.15 + w * 0.06, 0, -0.55); m.lR.rotation.set(-1.15 - w * 0.06, 0, 0.55); m.aL.rotation.set(-0.95 - k * 0.3, 0, 0.18); m.aR.rotation.set(-0.95 - k * 0.3, 0, -0.18); m.body.rotation.x = 0.1 + k * 0.12; m.head.rotation.x = 0.18; },
  plonge: (m, T, i, k) => { raz(m); const w = Math.sin(T * 26 + i) * 0.12; m.lL.rotation.set(-1.3, 0, -0.75 + w); m.lR.rotation.set(-1.3, 0, 0.75 + w); m.aL.rotation.set(0, 0, -2.5 * k - 0.2 + w); m.aR.rotation.set(0, 0, 2.5 * k + 0.2 + w); m.body.rotation.x = -0.12; },
  sonne: (m, T, i) => { raz(m); const w = Math.sin(T * 6 + i); m.lL.rotation.set(-0.9, 0, -0.5); m.lR.rotation.set(-0.9, 0, 0.5); m.body.rotation.set(0.25, 0, w * 0.2); m.head.rotation.set(0.2, 0, w * 0.35); m.aL.rotation.set(0.1, 0, -0.5); m.aR.rotation.set(0.1, 0, 0.5); },
  joie: (m, T, i) => { raz(m); const w = Math.sin(T * 9 + i); m.body.rotation.z = w * 0.08; m.lL.rotation.set(-1.25 + w * 0.25, 0, -0.6); m.lR.rotation.set(-1.25 - w * 0.25, 0, 0.6); m.aL.rotation.set(0, 0, -2.6 + w * 0.3); m.aR.rotation.set(0, 0, 2.6 + w * 0.3); m.head.rotation.x = -0.1; },
};
let pack = null, decor = null;
export const loadPeluches = async () => { pack ??= await loadPack('peluches'); };
export const peluchesReady = () => !!pack;

export function buildPeluches(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), prises = new Map(), chutes = [], bouts = [], billets = [], repere = new THREE.Matrix4(), e3 = new THREE.Euler(), q4 = new THREE.Quaternion(), un = V(1, 1, 1), A = V();
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, rang = [], neuf = true, jackpot = false, dits = 0, sons = 0, frisson = 0;
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai', enScene = () => arrivee >= 0 || fin >= 0;
  const bout = (px, py, pz, vx, vy, vz, s, t, p, c, g = 0) => { if (bouts.length < 520) bouts.push({ x: px, y: py, z: pz, vx, vy, vz, s, t, p, c, g }); };
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.16, haut = 3.5, vie = 0.9, poids = 14 } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3 * force; bout(px, py, pz, Math.cos(a) * f, (0.4 + Math.random()) * haut, Math.sin(a) * f, taille * (0.5 + Math.random()), vie, poids, cs[Math.floor(Math.random() * cs.length)]); } };
  const dit = (texte, px, py, pz, fond, grand = false, encre) => { const e = D.gains.reduce((m, g) => (g.vie < m.vie ? g : m)); Object.assign(e, { vie: 1, x: px, y: py, z: pz, moi: grand }); D.ecris(e, texte, fond, encre); };
  const vide = () => { for (const v of vus.values()) v.g?.oublie(); vus.clear(); prises.clear(); chutes.length = bouts.length = billets.length = 0; for (const g of D.gains) { g.s.visible = false; g.vie = 0; } };
  decor.vide = vide;

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; frisson = Math.max(0, frisson - dt * 3);
    if (arrivee >= 0) arrivee = x.t > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    if (x.g >= 0) { if (fin < 0) { fin = 0; const l = world.snap.p, max = Math.max(...l.map((p) => p[7])); rang = l.filter((p) => p[7] === max).map((p) => p[0]); } fin += dt; }
    // Prises posées : elles tombent, rebondissent et se tassent
    const la = new Set(); for (const [id, k, px, pz] of x.o) { la.add(id); let o = prises.get(id); if (!o) prises.set(id, o = { k, x: px, z: pz, y: neuf ? 0 : 9, vy: 0, tasse: 0, n: (id * 2.4) % 6.28, tenu: 0 }); if (o.tenu) { o.tenu = 0; o.vy = 1.5; } const f = 1 - Math.exp(-dt * 12); o.x += (px - o.x) * f; o.z += (pz - o.z) * f; if (o.y > 0 || o.vy > 0) { o.vy -= 22 * dt; o.y += o.vy * dt; if (o.y <= 0) { o.y = 0; o.tasse = Math.min(1, -o.vy / 9); o.vy = o.vy < -5 ? -o.vy * 0.28 : 0; } } o.tasse = Math.max(0, o.tasse - dt * 3.5); }
    for (const j of x.j) if (j[3]) { la.add(j[3]); let o = prises.get(j[3]); if (!o) prises.set(j[3], o = { k: j[4], x: 0, z: 0, y: 0, vy: 0, tasse: 0, n: 0 }); if (!o.tenu) { o.tenu = j[0]; o.colle = 0; } } for (const id of prises.keys()) if (!la.has(id)) prises.delete(id); neuf = false;
    if (!jackpot && x.t > K.DUREE - K.JACKPOT && vraie() && fin < 0) { jackpot = true; son('jackpot'); hud.titre('Pluie d’or !', '', 1.6); } const reste = Math.ceil(K.DUREE - x.t); hud.compte(fin < 0 && reste <= 3 && reste > 0 ? reste : '');
  }
  const ouverture = (v, dt) => { // doigts : 0 fermés, 1 grands ouverts
    let o = 0.55; if (v.etat === DESCEND) o = 0.95; else if (v.etat === SERRE || v.etat === MONTE) o = v.j[3] ? 0.3 : 0.02; else if (v.etat === LACHE) o = 1; else if (v.etat === SONNE) o = 0.5 + Math.sin(temps * 16) * 0.35; else if (v.j[3]) o = 0.3;
    if (arrivee > 2.3 && arrivee < 3.5) o = 0.5 + Math.sin(arrivee * 16) * 0.45; if (fin >= 0) o = rang.includes(v.pid) ? 0.42 : 0.1; v.ouvre += (o - v.ouvre) * (1 - Math.exp(-dt * 18)); };

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 38 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, 1.6 / (monde?.camera.aspect ?? 1.6)) * (vraie() ? 1 : 1.1), vue = () => { const w = large(); return [0, 14.2 * w, 15.2 * w, 0, 0.9, -0.5]; };
  const FENTE = [2.2, 0.6, 17.5, 0, -1.7, 7], DEVANT = [0, 3.4, 33, 0, 3.6, 0];

  return {
    id: 'peluches', root, modele: true, recul: 1.32, sansAnneau: true, mist: new THREE.Group(), fov: 38, cam: [0, 14.2, 15.2], vise: [0, 0.9, -0.5],
    mood: { sun: '#fff0dc', sunI: 2.7, dir: [-12, 28, 14], sky: '#e6dcff', ground: '#ffd6ea', hemi: 1.9, env: 0.3, expo: 0.86, bloom: 0, fog: '#ffd3e6', near: 70, far: 190, top: '#7f8cf5', low: '#ffd0e4' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = -1; fin = -1; rang = []; neuf = true; jackpot = false; dits = sons = frisson = 0; arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.compte(); uN.value = 0; },
    quitte(world) { for (const p of (world ?? monde)?.people.values() ?? []) { const m = p.h.membres; if (m) raz(m); p.h.root.position.y = 0; p.h.root.scale.setScalar(1); const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); } vide(); hud.fin(); },
    place(p, dt, o, world) {
      suivre(world, dt); const j = x?.j.find((l) => l[0] === p.pid); if (!j || !p.goal) { o.visible = false; return { speed: 0 }; }
      let v = vus.get(p.pid); if (!v) vus.set(p.pid, v = { pid: p.pid, n: vus.size, x: p.goal.x, z: p.goal.z, h: 1, etat: 0, depuis: 9, vx: 0, vz: 0, rx: 0, rz: 0, wx: 0, wz: 0, ouvre: 0.5, tas: [], monte: 0, gx: 0, gz: 0, choc: 0, g: p.h.membres ? grimace(p) : null });
      if (j[1] !== v.etat) { if (j[1] === MONTE && mien(p.pid)) son('remonte'); v.etat = j[1]; v.depuis = 0; } v.j = j; v.depuis += dt; v.choc = Math.max(0, v.choc - dt * 3); o.visible = true; o.scale.setScalar(TAILLE); p.cheer = p.stun = false; ouverture(v, dt);
      const ax = v.x, az = v.z, i = rang.indexOf(p.pid), k = 1 - Math.exp(-dt * (fin >= 0 ? 5 : 20)), ecart = Math.min(3.6, 15 / Math.max(1, rang.length)), place = (i - (rang.length - 1) / 2) * ecart; let gx = p.goal.x, gz = p.goal.z, gh = j[2]; [v.gx, v.gz] = GOULOTTES[j[5]];
      if (fin >= 0) { if (i >= 0) { gx = place; gz = 0; gh = fin < 0.7 ? 0.75 : 0.95 + Math.sin(temps * 4 + i) * 0.06; const f = doux((fin - 0.1) / 0.8); v.gx += (place + 2.1 - v.gx) * f; v.gz += (1.6 - v.gz) * f; } else { v.monte += dt * (4 + v.monte * 3); gh = 1; } } else v.monte = 0;
      if (arrivee > 2.2 && arrivee < 3.6) gh = 1 - Math.sin((arrivee - 2.2) / 1.4 * PI) * 0.42;
      v.x += (gx - v.x) * k; v.z += (gz - v.z) * k; v.h += (gh - v.h) * (1 - Math.exp(-dt * 24)); v.vx += ((v.x - ax) / Math.max(dt, 0.001) - v.vx) * 0.3; v.vz += ((v.z - az) / Math.max(dt, 0.001) - v.vz) * 0.3;
      // Balancement : la pince traîne derrière son mouvement, puis revient
      const salue = arrivee > 2.4 && arrivee < 3.5 ? Math.sin((arrivee - 2.4) * 17) * 0.24 : 0, tz = borne(v.vx * 0.035, -0.28, 0.28) + salue, tx = borne(-v.vz * 0.035, -0.28, 0.28); v.wz += ((tz - v.rz) * 90 - v.wz * 9) * dt; v.wx += ((tx - v.rx) * 90 - v.wx * 9) * dt; v.rz = borne(v.rz + v.wz * dt, -0.6, 0.6); v.rx = borne(v.rx + v.wx * dt, -0.6, 0.6);
      v.y = BAS + v.h * HAUT + v.monte + v.choc * Math.sin(temps * 50) * 0.05; const haut = 0.74 - 0.5 * TAILLE; o.position.set(v.x - Math.sin(v.rz) * haut, v.y + haut, v.z + Math.sin(v.rx) * haut + 0.16); o.rotation.order = 'XZY'; o.rotation.set(v.rx, 0, v.rz);
      const bombe = j[3] && j[4] === BOMBE; v.geste = fin >= 0 ? (i >= 0 ? [GESTES.joie, 0] : [GESTES.sonne, 0]) : arrivee > 2.2 ? [GESTES.joie, 0] : v.etat === SONNE ? [GESTES.sonne, 0] : v.etat === DESCEND || v.etat === SERRE || bombe ? [GESTES.plonge, 1] : [GESTES.tient, j[3] ? 1 : 0];
      const [type, vis] = fin >= 0 && i < 0 ? [2, 0.6] : v.etat === SONNE ? [5, 0.8] : bombe ? [3, 0.9] : v.etat === DESCEND ? [1, 0.6] : v.choc > 0.3 ? [3, v.choc] : [2, 0]; v.g?.regle(type, vis, temps + v.n, 0); return { air: false, speed: 0, face: 0 };
    },
    fx([kind, fx, fz, a, b], world) {
      const v = vus.get(a), w = vus.get(b), moi = mien(a), p = world.people.get(a), c = p ? COLORS[p.color] : '#6a2fa8', tape = (k) => { world.shake = Math.max(world.shake, k); };
      if (kind === 'descend') { if (moi) son('chaine'); }
      else if (kind === 'prend') { if (moi) son('prend'); jette(fx, 0.6, fz, 7, b === OR ? DORE : ['#a07cf6', '#ffffff', '#7a62e6'], { force: 0.9, haut: 2.6 }); if (b === BOMBE) dit('Oh oh !', fx, 3.2, fz, '#33304f', moi, '#ff6a6a'); }
      else if (kind === 'rate') { if (moi) { son('rate'); dit('Raté !', fx, 2.6, fz, '#6a5a90', false); } jette(fx, 0.2, fz, 6, ['#a07cf6', '#8d6cf2', '#6f7cf0'], { haut: 2.4 }); }
      else if (kind === 'glisse') { if (moi) { son('glisse'); dit('Presque !', fx, 3.4, fz, '#6a5a90', false, '#ffe27a'); } }
      else if (kind === 'perd') { const q = world.people.get(b); if (moi) { son('perd'); tape(0.3); } else if (mien(b)) son('vole'); dit('Lâche !', fx, 4.6, fz, q ? COLORS[q.color] : c, moi || mien(b)); jette(fx, 2.2, fz, 12, ETOILES, { force: 1.2, haut: 2.6 }); }
      else if (kind === 'choc') { const nous = moi || mien(b); son(nous ? 'choc' : 'frole'); if (nous) tape(0.22); for (const q of [v, w]) if (q) q.choc = 1; jette(fx, 2.8, fz, 7, ETOILES, { force: 1.3, haut: 1.8, taille: 0.13, vie: 0.5 }); }
      else if (kind === 'gagne') { if (moi) son('gagne', b); else son('loin'); if (v) { chutes.push({ v, k: b, x: v.x, y: v.y - 1.4, z: v.z, vy: 0, n: Math.random() * 6 }); } dit(`+${POINTS[b]}`, fx, 2.6, fz, b === OR ? FONDS[OR] : c, moi || b === OR, b === OR ? '#fff3a8' : '#ffffff'); jette(fx, 1.2, fz, b === OR ? 26 : 9, b === OR ? DORE : CONFETTIS, { force: 0.9, haut: b === OR ? 5 : 3.4 }); }
      else if (kind === 'boum') { son('boum'); tape(moi ? 0.6 : 0.3); if (v) v.choc = 1; const y = 2.2; for (let i = 0; i < 46; i++) { const t = Math.random() * PI * 2, u = Math.random() * 2 - 1, r = Math.sqrt(1 - u * u), f = 4 + Math.random() * 5; bout(fx, y, fz, Math.cos(t) * r * f, u * f + 1, Math.sin(t) * r * f, 0.4 + Math.random() * 0.6, 0.35 + Math.random() * 0.4, 0, FEU[i % 4], 1); } dit('Boum !', fx, 4.4, fz, '#c0302a', true, '#ffe27a'); }
      else if (kind !== 'fin') return false; return true;
    },
    film() {
      if (!x || !monde) return null; const w = large(), D2 = DEVANT.map((n, i) => (i === 2 ? n * w : n)); if (fin >= 0) return plan(entre(vue(), [0, 6.0, 1 + (12.4 + Math.max(0, rang.length - 2) * 2.2) * w, 0, 2.7, 0], (fin - 0.05) / 0.9));
      if (arrivee >= 0) return plan(arrivee < 3.3 ? entre(FENTE, D2, (arrivee - 1.15) / 0.95) : entre(D2, vue(), (arrivee - 3.3) / 1.25)); return plan(vue());
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return;
      D.anime(temps, arrivee < 0 ? 99 : Math.max(0, arrivee - 1.05) * 15, jackpot || fin >= 0, arrivee < 0 ? 1 : doux((arrivee - 3.2) / 0.7));
      // Pièce géante qui tombe dans la fente
      if (arrivee >= 0) { for (const [t, n, s] of [[0.95, 1, 'cling'], [1.15, 2, 'neons'], [2.3, 3, 'salut']]) if (arrivee >= t && sons < n) { sons = n; son(s); if (n === 1) { world.shake = Math.max(world.shake, 0.3); jette(0, -1.6, 7.7, 22, DORE, { force: 1.3, haut: 4 }); } } const t = arrivee, y = t < 0.95 ? 6.5 - 8.0 * (t / 0.95) ** 2 : -1.5 - (t - 0.95) * 9; D.piece.visible = y > -4.4; D.piece.position.set(0, y, 7.5); D.piece.rotation.set(0, t < 0.95 ? (0.95 - t) * 9 : 0, 0); for (const c of D.piece.children) { c.updateMatrix(); } } else D.piece.visible = false;
      if (fin > 0.75 && !dits) { dits = 1; son('tickets'); world.shake = Math.max(world.shake, 0.25); if (vraie()) hud.titre('Jackpot !', '', 3); }
      const lots = [D.goulottes, D.bords, D.tetes, D.moteurs, D.doigts, D.maillons, ...D.prises, D.tickets, D.couronnes, D.anneaux, D.bulles, D.ombres]; for (const m of lots) m.count = 0;
      for (const [pid, v] of vus) {
        const p = people.get(pid); if (!p?.goal || !v.j) continue; const c = COLORS[p.color], moi = mien(pid), gagne = rang.includes(pid); if (v.geste && p.h.membres) v.geste[0](p.h.membres, temps, v.n, v.geste[1]);
        // Goulotte et ce qu'elle a déjà avalé
        const part = fin >= 0 && !gagne ? 1 - doux(fin / 0.6) : 1, bat = (1 + (v.gobe = Math.max(0, (v.gobe ?? 0) - dt * 4)) * 0.12) * part, plat = (2 - bat / Math.max(part, 0.01)) * part, tremble = fin > 0.8 && gagne ? Math.sin(temps * 40) * 0.03 : 0; D.met(D.goulottes, v.gx, 0, v.gz, 0, 0, tremble, bat, plat, bat, c); D.met(D.bords, v.gx, 0, v.gz, 0, 0, tremble, bat, plat, bat); if (moi && fin < 0) { const k = v.j[3] && v.j[4] !== BOMBE ? 1.45 + Math.sin(temps * 9) * 0.12 : 1.38; D.met(D.anneaux, v.gx, 0.14, v.gz, 0, 0, 0, k, 1.4, k, v.j[3] && v.j[4] !== BOMBE ? '#ffe14a' : '#ffffff'); }
        v.tas.forEach((k, i) => { const a = i * 2.4 + v.n; D.met(D.prises[k], v.gx + Math.sin(a) * 0.4, 0.42 + Math.floor(i / 3) * 0.12, v.gz + Math.cos(a) * 0.4, -0.35, Math.sin(a) * 0.5, Math.sin(a * 3) * 0.3, 0.62 * part); });
        if (v.monte > 14) continue; // pince rentrée dans le plafond
        repere.compose(A.set(v.x, v.y, v.z), q4.setFromEuler(e3.set(v.rx, 0, v.rz, 'XZY')), un); D.met(D.tetes, 0, 0, 0, 0, 0, 0, 1, 1, 1, c, repere); D.met(D.moteurs, 0, 0, 0, 0, 0, 0, 1, 1, 1, null, repere);
        for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + PI / 3; D.met(D.doigts, Math.sin(a) * 0.42, -0.1, Math.cos(a) * 0.42, 0.12 - v.ouvre * 0.75, a, 0, 1, 1, 1, null, repere); } const L = Math.min(32, Math.ceil((11 - v.y) / 0.3)); for (let i = 0; i < L; i++) D.met(D.maillons, 0, 0.98 + i * 0.3, 0, 0, i % 2 * PI / 2, 0, 1, 1, 1, null, repere);
        if (fin >= 0) { if (gagne) { D.met(D.prises[OR], 0, -2.35 + 0.1, 0.1, 0, Math.sin(temps * 2.2) * 0.35, Math.sin(temps * 5) * 0.08, 1.4, undefined, undefined, null, repere); const h = (p.h.casque ? 1.78 : 1.72) * TAILLE; D.met(D.couronnes, v.x - Math.sin(v.rz) * h, v.y + 0.28 + h, v.z + 0.16, -0.05, 0, v.rz, 0.95); if (Math.random() < dt * 14) bout(v.x + (Math.random() - 0.5) * 2, v.y - 1.4 + (Math.random() - 0.5) * 2, v.z + 0.7, 0, 0.6, 0, 0.13, 0.6, 0, '#fff3a8', 1); if (fin > 0.8 && billets.length < 80 && Math.random() < dt * 26 / Math.sqrt(rang.length)) billets.push({ x: v.gx, y: 1.1, z: v.gz, vx: (Math.random() - 0.35) * 7, vy: 7 + Math.random() * 4, vz: (Math.random() - 0.5) * 3.5, t: 2.6, a: Math.random() * 6, w: 4 + Math.random() * 8, c: CONFETTIS[billets.length % 4] }); } continue; }
        if (arrivee >= 0 && arrivee < 3.4) continue;
        // Ombre au sol, droit sous la pince : c'est elle qui vise. Dorée quand la prise est bonne.
        let cible = null, e = 9; if (!v.j[3] && (v.etat === VISE || v.etat === DESCEND)) for (const o of prises.values()) if (!o.tenu && o.y < 0.3) { const d = Math.hypot(o.x - v.x, o.z - v.z) - K.PRISE[o.k]; if (d < e) { e = d; cible = o; } } const bon = moi && e <= 0, r = 0.82 - v.h * 0.12; if (bon) cible.vise = 1;
        D.met(D.ombres, v.x, 0.07, v.z, 0, 0, 0, r, 1, r, '#1d1140'); D.met(D.anneaux, v.x, 0.12, v.z, 0, 0, 0, r, 1.5, r, c); if (moi) { const k = r + 0.17 + (bon ? Math.sin(temps * 14) * 0.03 : 0); D.met(D.anneaux, v.x, 0.12, v.z, 0, 0, 0, k, 1.3, k, bon ? '#ffe14a' : '#ffffff'); if (v.etat === VISE && !v.j[3]) for (let q = 0.45; q < v.y - 1.5; q += 0.34) D.met(D.bulles, v.x, q, v.z, 0, 0, 0, 0.09, undefined, undefined, bon ? '#ffe14a' : '#ffffff'); }
        if (v.etat === SONNE) for (let q = 0; q < 4; q++) { const a = temps * 5 + q * PI / 2; D.met(D.bulles, v.x + Math.cos(a) * 0.55, v.y + 2.2, v.z + Math.sin(a) * 0.55, 0, 0, 0, 0.17, undefined, undefined, '#ffd93b'); }
      }
      // Prises : posées dans les balles, ou pendues à une pince
      for (const o of prises.values()) {
        const m = D.prises[o.k]; let s = GROS[o.k]; if (fin >= 0) { s *= 1 - doux(fin / 0.5); if (s < 0.02) continue; }
        if (o.tenu) { const v = vus.get(o.tenu); if (!v) continue; o.colle = Math.min(1, o.colle + dt * 9); const k = doux(o.colle), py = v.y - 0.98 - MILIEU[o.k] * s, tx = v.x + Math.sin(v.rz) * 1.5, tz = v.z - Math.sin(v.rx) * 1.5; o.x += (tx - o.x) * k; o.z += (tz - o.z) * k; o.y = Math.max(0, py); o.vy = 0; let gonfle = 1, teinte = null; if (o.k === BOMBE) { const f = v.j[6], vite = 6 + (K.MECHE - f) * 7, b = Math.sin(temps * vite) > 0; gonfle = 1 + (1 - f / K.MECHE) * 0.3 + (b ? 0.07 : 0); teinte = b ? '#ff8a7a' : null; if (b && !o.bip) son('meche'); o.bip = b; bout(o.x + 0.28, o.y + 1.5 * s, o.z, (Math.random() - 0.5) * 2, 1 + Math.random() * 1.5, (Math.random() - 0.5) * 2, 0.16, 0.3, 4, FEU[1 + Math.floor(Math.random() * 2)]); } D.met(m, o.x, o.y, o.z, -0.12 + v.rx * 1.6, Math.sin(temps * 2 + o.n) * 0.25, v.rz * 1.6, s * gonfle, undefined, undefined, teinte); continue; }
        const vise = o.vise ? 1.1 + Math.sin(temps * 14) * 0.03 : 1; o.vise = 0; const t = o.tasse; D.met(m, o.x, o.y - 0.1, o.z, -0.42, Math.sin(o.n) * 0.35, Math.sin(o.n * 3) * 0.14 + (o.y > 0.5 ? Math.sin(temps * 9) * 0.3 : 0), s * vise * (1 + t * 0.18), s * vise * (1 - t * 0.26), s * vise * (1 + t * 0.18)); if (o.k === OR && Math.random() < dt * 1.6) bout(o.x + (Math.random() - 0.5) * 1.3, 0.6 + Math.random(), o.z + 0.3, 0, 0.7, 0, 0.12, 0.6, 0, '#fff3a8', 1); // l'or scintille
      }
      for (let i = chutes.length - 1; i >= 0; i--) { const o = chutes[i], f = 1 - Math.exp(-dt * 12); o.vy -= 24 * dt; o.y += o.vy * dt; o.x += (o.v.gx - o.x) * f; o.z += (o.v.gz - o.z) * f; if (o.y < 0.4) { o.v.gobe = 1; o.v.tas.push(o.k); if (o.v.tas.length > 6) o.v.tas.shift(); chutes.splice(i, 1); continue; } D.met(D.prises[o.k], o.x, o.y, o.z, -0.2, 0, Math.sin(temps * 8 + o.n) * 0.3, borne(o.y / 2.4, 0.62, 1)); }
      for (let i = billets.length - 1; i >= 0; i--) { const q = billets[i]; if ((q.t -= dt) <= 0) { billets.splice(i, 1); continue; } q.vy = Math.max(-2.6, q.vy - 13 * dt); q.vx *= 1 - dt * 0.8; q.x += q.vx * dt + Math.sin(temps * 4 + q.a) * dt * 0.7; q.y = Math.max(0.12, q.y + q.vy * dt); q.z += q.vz * dt; const a = q.y > 0.13 ? temps * q.w + q.a : q.a; D.met(D.tickets, q.x, q.y, q.z, q.y > 0.13 ? a : 0, q.a, q.y > 0.13 ? a * 0.6 : 0, 1.05 * Math.min(1, q.t * 4), undefined, undefined, q.c); }
      if (fin > 0.7 && Math.random() < dt * 34) bout((Math.random() - 0.5) * 13, 8.6, (Math.random() - 0.5) * 6, Math.random() - 0.5, 0, 0, 0.18, 2.4, 2.6, CONFETTIS[Math.floor(Math.random() * 5)]);
      for (const e of D.gains) { e.vie = Math.max(0, e.vie - dt * 1.2); e.s.visible = e.vie > 0 && fin < 0; if (!e.vie) continue; const k = 1 - e.vie, s = (e.moi ? 1.5 : 1.0) * (1 + Math.max(0, 0.2 - k) * 3) * Math.min(1, e.vie * 4); e.s.scale.set(s * 2.6, s, 1); e.s.position.set(e.x, e.y + k * 1.2, e.z); }
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; if (q.g) { const f = Math.exp(-dt * 4); q.vx *= f; q.vz *= f; } q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (!q.g && q.y < 0.08 && q.z < 5.7) { q.y = 0.08; q.vy = Math.abs(q.vy) * 0.3; q.vx *= 0.6; q.vz *= 0.6; } D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, q.s * Math.min(1, q.t * (q.g ? 3.2 : 4)), undefined, undefined, q.c); }
      D.montre(...lots);
    },
    // Texte sous le chrono.
    info() { if (!x || fin >= 0) return ''; const l = [...(monde?.mine ?? [])], j = l.length === 1 ? x.j.find((q) => q[0] === l[0]) : null; return !j ? 'Remplis ta goulotte !' : j[3] ? (j[4] === BOMBE ? 'Une bombe ! Colle les autres !' : 'Vite, à ta goulotte !') : j[1] === SONNE ? 'Pince en panne…' : 'Vise avec l’ombre !'; },
    get arrive() { return arrivee >= 0; },
  };
}
