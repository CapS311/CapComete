// Arène de Ça va partir en slip : des slips géants servent de lance-pierre, dans une cour d'immeubles pleine de linge (décor : slip/decor.js et blender/slip.py ; titres : slip/ecran.js ; sons : slip/sons.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { SLIP as K, CIBLES, DRAP, BAIN, OR, depart, places } from '/shared/slip.js';
import { loadPack, uN } from '../brume/paquet.js';
import { ATTACHE, FIL_FIN, POTEAU, V, construire } from './slip/decor.js';
import { ecran } from './slip/ecran.js';
import { son } from './slip/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); };
const ASSIS = 0, VOLE = 1, POSE = 2, CRAQUE = 3, REPOS = 1.42, MOUSSE = ['#ffffff', '#e4f6ff', '#fff0f6'], HERBE = ['#6fce4e', '#93e062', '#b98a5a'], ETOILES = ['#ffd93b', '#ffffff', '#ff9f4a'], LINGE = ['#ffffff', '#ff8fb5', '#7fd0ff', '#ffe07a'], DORE = ['#ffd23f', '#fff0a0', '#ff9f2c'];
// ---------- Gestes ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); m.lL.rotation.set(0, 0, 0); m.lR.rotation.set(0, 0, 0); m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const GESTES = {
  assis: (T, i, k) => (m) => { raz(m); const w = Math.sin(T * 2.4 + i * 1.7), tr = k > 0.9 ? Math.sin(T * 60 + i) * 0.05 : 0; m.body.rotation.set(-0.1 - 0.3 * k, 0, w * 0.03 + tr); m.head.rotation.set(0.1 + 0.25 * k, Math.sin(T * 0.9 + i * 2.1) * 0.3 * (1 - k), tr); m.lL.rotation.set(-1.35 + w * 0.08, 0, -0.28); m.lR.rotation.set(-1.35 - w * 0.08, 0, 0.28); m.aL.rotation.set(-0.5 - k * 0.5, 0, -1.0); m.aR.rotation.set(-0.5 - k * 0.5, 0, 1.0); },
  vole: (T, i) => (m) => { raz(m); const w = Math.sin(T * 16 + i); m.aL.rotation.set(0, 0, -2.5 + w * 0.2); m.aR.rotation.set(0, 0, 2.5 - w * 0.2); m.lL.rotation.set(0.35 + w * 0.35, 0, -0.18); m.lR.rotation.set(0.35 - w * 0.35, 0, 0.18); m.head.rotation.x = -0.6; },
  pend: (T, i) => (m) => { raz(m); const w = Math.sin(T * 5 + i); m.body.rotation.z = w * 0.08; m.aL.rotation.set(0, 0, -2.85); m.aR.rotation.set(0, 0, 2.85); m.lL.rotation.set(w * 0.4, 0, -0.15); m.lR.rotation.set(-w * 0.4, 0, 0.15); },
  plante: (T, i) => (m) => { raz(m); const w = Math.sin(T * 11 + i * 2); m.aL.rotation.set(0, 0, -1.5); m.aR.rotation.set(0, 0, 1.5); m.lL.rotation.set(w * 0.6, 0, -0.3); m.lR.rotation.set(-w * 0.6, 0, 0.3); },
  joie: (T, i) => (m) => { raz(m); const w = Math.sin(T * 9 + i); m.body.rotation.z = w * 0.09; m.aL.rotation.set(0, 0, -2.6 + w * 0.35); m.aR.rotation.set(0, 0, 2.6 + w * 0.35); m.lL.rotation.set(-1.3, 0, -0.3); m.lR.rotation.set(-1.3, 0, 0.3); m.head.rotation.z = w * 0.15; },
  drap: (T, i) => (m) => { raz(m); const w = Math.sin(T * 3 + i) * 0.06; m.body.rotation.z = w; m.aL.rotation.set(0, 0, -2.2); m.aR.rotation.set(0, 0, 2.2); m.lL.rotation.set(0, 0, -0.6); m.lR.rotation.set(0, 0, 0.6); },
  sonne: (T, i) => (m) => { raz(m); const w = Math.sin(T * 5 + i); m.body.rotation.set(0.05, 0, w * 0.12); m.head.rotation.set(0.1, 0, w * 0.2); m.lL.rotation.set(-1.45, 0, -0.35); m.lR.rotation.set(-1.45, 0, 0.35); m.aL.rotation.set(-0.3, 0, -0.5); m.aR.rotation.set(-0.3, 0, 0.5); },
};
let pack = null, decor = null;
export const loadSlip = async () => { pack ??= await loadPack('slip'); };
export const slipReady = () => !!pack;

export function buildSlip(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [], A = V(), B = V(), C = V(), ton = new THREE.Color();
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, manche = 0, etat = -1, joie = 0, peur = 0, rang = [], suit = 0, vent = 0;
  const culotte = (px, py, pz, rx, ry, rz, sx, sy, sz, c) => { D.met(D.slips, px, py, pz, rx, ry, rz, sx, sy, sz, c); D.met(D.bords, px, py, pz, rx, ry, rz, sx, sy, sz); };
  const enfile = (p, c) => { const o = p.h.root, r = o.rotation; C.set(0, 0.8, 0).applyEuler(r).add(o.position); culotte(C.x, C.y, C.z, r.x, r.y, r.z, 0.45, 0.42, 0.4, c); };
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai';
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.16, haut = 3.5, vie = 0.9, poids = 14 } = {}) => { for (let i = 0; i < n && bouts.length < 330; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3 * force; bouts.push({ x: px, y: py, z: pz, vx: Math.cos(a) * f, vy: (0.4 + Math.random()) * haut, vz: Math.sin(a) * f, s: taille * (0.5 + Math.random()), t: vie, p: poids, c: cs[Math.floor(Math.random() * cs.length)] }); } };
  const vide = () => { vus.clear(); bouts.length = 0; for (let i = 0; i < 8; i++) { D.cible(i, -1); D.gains[i].s.visible = false; } };
  decor.vide = vide;

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; joie = Math.max(0, joie - dt * 0.6);
    if (arrivee >= 0) arrivee = x.t > 0 || x.r > 1 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    for (const l of world.snap.p) { const v = vus.get(l[0]); if (v) v.score = l[7]; }
    if (x.g >= 0) { if (fin < 0) { fin = 0; const l = [...world.people.values()].filter((p) => p.goal), max = Math.max(...l.map((p) => vus.get(p.pid)?.score ?? 0)); rang = l.filter((p) => (vus.get(p.pid)?.score ?? 0) === max).map((p) => p.pid); } fin += dt; }
    if (x.r !== manche) { manche = x.r; for (const v of vus.values()) { v.saute = true; v.gain = 0; v.pose = v.choc = 9; } if (vraie() && arrivee < 0 && manche > 1) hud.titre(manche === K.MANCHES ? 'Dernière manche !' : `Manche ${manche}`, manche === K.MANCHES ? 'Points doublés, et le vent se lève' : 'La culotte en or se promène', 2); }
    if (x.s !== etat) { etat = x.s; if (x.s !== 1) hud.compte(); }
    const reste = Math.ceil(K.VISE - x.t); hud.compte(x.s === 0 && arrivee < 0 && x.t > 0 && reste <= 3 && reste > 0 ? reste : '');
    peur += ((x.s === 1 ? 1 : 0) - peur) * Math.min(1, dt * 3); vent += (x.w - vent) * Math.min(1, dt * 2); suit += ((x.s === 1 || x.s === 2 ? 1 : 0) - suit) * (1 - Math.exp(-dt * (x.s === 1 ? 2 : 4)));
  }
  // Centre du slip pendant la visée : il recule dans la direction opposée au tir.
  const recul = (v, k, o) => o.set(v.lx - Math.sin(v.vise) * k * 3.1, REPOS - k * 0.45, K.Z + Math.cos(v.vise) * k * 3.1);

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 42 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, 1.6 / (monde?.camera.aspect ?? 1.6));
  const jeu = () => { const n = Math.max(3, vus.size), w = large(), z = 18.6 + n; return [0, 8.6 + n * 0.15 + (w - 1) * 5, K.Z + (z - K.Z) * w, 0, 0.1, -5]; }, vol = () => { const w = large(), k = doux(x?.s === 1 ? x.t / 2.2 : 1); return [0, 9.4 - k * 0.9 + (w - 1) * 4, K.Z + (5.5 - k * 6) + (w - 1) * 16, 0, 1.8 - k * 0.8, -9.5 - k]; };

  return {
    id: 'slip', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 42, cam: [0, 9.5, 24], vise: [0, 0.1, -5],
    mood: { sun: '#fff0d2', sunI: 2.8, dir: [-12, 26, 18], sky: '#d8ecff', ground: '#ffe6c8', hemi: 1.9, env: 0.3, expo: 0.84, bloom: 0, fog: '#cdeeff', near: 60, far: 210, top: '#3f9bf5', low: '#c9efff' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = etat = -1; fin = -1; manche = 0; joie = peur = suit = vent = 0; rang = []; arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.compte(); uN.value = 0; if (msg?.lead) hud.titre('Ça va partir en slip !', '', 2.6); },
    quitte(world) { vide(); hud.fin(); for (const p of (world ?? monde)?.people.values() ?? []) { p.pose = null; const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); } },
    tient(p, dt) {
      if (monde) suivre(monde, dt); const o = p.h.root; if (!x || !p.goal) { o.visible = false; return; } const j = x.j.find((l) => l[0] === p.pid); if (!j) { o.visible = false; return; }
      let v = vus.get(p.pid); if (!v) vus.set(p.pid, v = { n: vus.size, lx: 0, x: p.goal.x, y: 0, z: p.goal.z, vx: 0, vy: 0, vz: -1, tend: 0, vise: 0, etat: ASSIS, face: PI, penche: 0, score: 0, gain: 0, pose: 9, choc: 9, saute: true, slip: V(), toile: 0, grince: 0, corde: 9, tour: 0, mur: 9 });
      v.j = j; v.pose += dt; v.choc += dt; v.corde += dt; v.mur += dt; const avant = v.etat; v.etat = j[1]; v.vise += (j[3] - v.vise) * Math.min(1, dt * 18); v.tend += (j[2] - v.tend) * Math.min(1, dt * 18);
      if (v.saute || (avant !== ASSIS && v.etat === ASSIS)) { v.lx = p.goal.x; v.saute = false; v.tend = j[2]; v.vise = j[3]; v.x = p.goal.x; v.z = p.goal.z; v.toile = 0; }
      let geste, px, py, pz, penche = 0, face = PI, roule = 0, pivot = 0; // penche : bascule vers l'avant, autour du milieu du corps
      if (fin >= 0) {
        const perdants = x.j.map((l) => l[0]).filter((q) => !rang.includes(q)), i = rang.includes(p.pid) ? rang.indexOf(p.pid) : perdants.indexOf(p.pid);
        if (rang.includes(p.pid)) { const a = fin * 1.9 + i * PI * 2 / rang.length, r = 3.8; px = Math.sin(a) * r; pz = 4.6 + Math.cos(a) * 1.8; py = 4.9 + Math.sin(a * 2) * 0.35 + Math.min(0, fin - 0.6) * 5; face = a + PI / 2; penche = 1.25; pivot = 0.9; geste = GESTES.vole(temps * 0.3, i); }
        else { px = (i - (perdants.length - 1) / 2) * 1.45; py = FIL_FIN.y - 2.2; pz = FIL_FIN.z; face = 0; roule = Math.sin(temps * 2.2 + i) * 0.09; geste = GESTES.pend(temps, i); }
        Object.assign(v, { x: px, y: py, z: pz });
      } else if (v.etat === ASSIS) {
        recul(v, v.tend, v.slip); px = v.slip.x; pz = v.slip.z - 0.05; py = v.slip.y - 0.42; face = PI - v.vise; geste = GESTES.assis(temps, v.n, v.tend); v.x = px; v.y = py; v.z = pz;
        if (arrivee >= 0) { const h = Math.max(0, 1 - arrivee / 0.7); v.slip.y += Math.sin(temps * 9) * 0.05 * h; }
      } else {
        const k = 1 - Math.exp(-dt * 20), ax = v.x, ay = v.y, az = v.z; v.x += (p.goal.x - v.x) * k; v.y += (p.goal.y - v.y) * k; v.z += (p.goal.z - v.z) * k; const d = 1 - Math.exp(-dt * 10); if (dt > 0) { v.vx += ((v.x - ax) / dt - v.vx) * d; v.vy += ((v.y - ay) / dt - v.vy) * d; v.vz += ((v.z - az) / dt - v.vz) * d; }
        px = v.x; py = v.y; pz = v.z;
        if (v.etat === VOLE) {
          const plane = j[4]; v.toile += ((plane ? 1 : 0) - v.toile) * Math.min(1, dt * 12); face = Math.atan2(v.vx, Math.min(-0.5, v.vz)); pivot = 0.9;
          if (v.mur < 0.35) { penche = 0; face = PI; geste = GESTES.drap(temps, v.n); } else if (plane) { penche = 0.15; geste = GESTES.pend(temps, v.n); } else { penche = Math.atan2(Math.hypot(v.vx, v.vz), v.vy); geste = GESTES.vole(temps, v.n); }
          if (v.choc < 0.7) v.tour += dt * 16 * (1 - v.choc / 0.7); else v.tour *= Math.exp(-dt * 8); roule = v.tour;
        } else if (v.etat === CRAQUE) { py = 0.02 - 0.42; pz = K.Z + 0.6; px = v.lx; v.x = px; v.y = py; v.z = pz; face = 0; geste = GESTES.sonne(temps, v.n); }
        else {
          const c = j[6] >= 0 ? x.c[j[6]] : null, reb = Math.max(0, 1 - v.pose * 2.2) * Math.sin(v.pose * 18) * 0.18; v.toile *= Math.exp(-dt * 14); v.tour = 0;
          if (!c || (c[0] === 0)) { penche = PI * (1 + reb * 0.4); pivot = 1.0; py = (c ? 0.45 : -0.7) + Math.min(0, reb); face = v.n; geste = GESTES.plante(temps, v.n); } // planté la tête la première
          else if (c[0] === DRAP) { py = v.y + reb; pz = c[2] + 0.3; face = PI; geste = GESTES.drap(temps, v.n); }
          else { py = (c[0] === OR ? 0.75 : 0.5) + reb; px = v.x + (c[0] === OR ? c[1] - (v.cx ??= c[1]) : 0); face = 0; geste = GESTES.joie(temps, v.n); }
        }
        if (v.etat !== POSE) v.cx = undefined;
      }
      let d = (face - v.face) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; v.face += d * Math.min(1, dt * 14); v.penche += (penche - v.penche) * Math.min(1, dt * 14);
      const s = Math.sin(v.penche) * pivot, co = Math.cos(v.penche) * pivot; o.visible = true; o.scale.setScalar(1); o.rotation.order = 'YXZ'; o.rotation.set(v.penche, v.face, roule); o.position.set(px - Math.sin(v.face) * s, py + pivot - co, pz - Math.cos(v.face) * s); p.pose = geste; v.px = px; v.py = py; v.pz = pz;
    },
    fx([kind, fx, fz, a, b, c], world) {
      const v = vus.get(a), moi = mien(a), tape = (k) => { world.shake = Math.max(world.shake, k); };
      if (kind === 'envol') { son('envol'); tape(0.35); for (const w of vus.values()) { w.corde = 0; jette(w.lx, 1.2, K.Z, 5, LINGE, { force: 1 }); } if (vraie()) hud.titre('En l’air !', '', 0.9); }
      else if (kind === 'craque') { son('craque'); if (v) v.corde = 0; jette(fx, 1.5, fz + 1, 14, ETOILES, { force: 1.5 }); if (moi) tape(0.3); }
      else if (kind === 'toile') { son('toile'); }
      else if (kind === 'choc') { son('choc'); joie = Math.min(1, joie + 0.5); for (const w of [v, vus.get(b)]) if (w) w.choc = 0; jette(fx, c + 0.9, fz, 12, ETOILES, { force: 1.6, taille: 0.2, haut: 2.5 }); if (moi || mien(b)) tape(0.3); }
      else if (kind === 'mur') { son('mur'); if (v) v.mur = 0; jette(fx, (v?.y ?? 3) + 1, fz + 0.4, 10, ETOILES, { force: 1 }); if (moi) tape(0.35); }
      else if (kind === 'plouf') { son('plouf'); if (v) v.pose = 0; jette(fx, 0.2, fz, 14, HERBE, { force: 1.1 }); if (moi) tape(0.2); }
      else if (kind === 'cible') { const t = b === OR ? 'or' : b === BAIN ? 'bain' : b === DRAP ? 'drap' : 'panier'; son(t); if (v) v.pose = 0; joie = 1; jette(fx, CIBLES[b].haut, fz, b === BAIN ? 30 : 18, b === OR ? DORE : b === BAIN ? MOUSSE : LINGE, { force: 1.3, taille: b === BAIN ? 0.3 : 0.18, haut: 4.5 }); if (moi) tape(0.2); }
      else if (kind === 'fin') { son('fin'); joie = 1; if (vraie()) hud.titre(rang.length > 1 ? 'Rois du slip !' : 'Roi du slip !', '', 3); } else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const w = large(); if (fin >= 0) return plan(entre(vol(), [0, 5.2, 1.5 + 13 * w, 0, 3.3, 0], fin / 0.9));
      if (arrivee >= 0) { const c = x.c[0], a = arrivee; return plan(entre([c[1] - 2.6 + a * 0.6, 3.4, c[2] + 6.5, c[1], 1.6, c[2]], jeu(), (a - 1.3) / 1.7)); }
      return plan(entre(jeu(), vol(), suit));
    },
    update(_, dt, people, world) {
      monde = world; suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; if (fin >= 0) joie = 1; D.anime(temps, joie, vent, peur);
      const lots = [D.poteaux, D.slips, D.bords, D.toiles, D.bordsToile, D.sangles, D.anneaux, D.bulles, D.capes, D.pinces]; for (const m of lots) m.count = 0;
      // Lance-slips
      const n = x.j.length; for (const [lx, lz] of places(n)) for (const s of [-1, 1]) if (fin < 0) D.met(D.poteaux, lx + s * Math.min(POTEAU, 19 / Math.max(1, n - 1) / 2 - 0.08), 0, lz);
      const ecart = Math.min(POTEAU, 19 / Math.max(1, n - 1) / 2 - 0.08); let k = 0;
      for (const [pid, v] of vus) {
        const p = people.get(pid); if (!p?.goal || !v.j || k >= 8) continue; const c = COLORS[p.color], tremble = v.tend > 0.97 && v.etat === ASSIS ? Math.sin(temps * 70) * 0.05 : 0;
        if (fin < 0) {
          if (v.etat === ASSIS) {
            const s = v.slip; culotte(s.x + tremble, s.y, s.z, 0.1 + v.tend * 0.3, -v.vise, 0, 0.92 - v.tend * 0.1, 0.95 - v.tend * 0.06, 0.74 + v.tend * 0.42, c); for (const q of [-1, 1]) D.fil(D.sangles, A.set(v.lx + q * ecart, ATTACHE, K.Z), B.set(s.x + Math.cos(v.vise) * q * 0.7 + tremble, s.y + 0.04, s.z + Math.sin(v.vise) * q * 0.7), 0.15 - v.tend * 0.07);
            if (v.j[2] > 0.05 && !v.j[7] && mien(pid) && (v.grince -= dt) <= 0) { v.grince = 0.13; son('grince', v.tend); } if (v.j[7] && !v.pret && mien(pid)) son('pret'); v.pret = v.j[7];
          } else {
            const w = Math.sin(v.corde * 26) * Math.exp(-v.corde * 3.2) * 1.3; B.set(v.lx, ATTACHE - 0.55, K.Z - w); for (const q of [-1, 1]) D.fil(D.sangles, A.set(v.lx + q * ecart, ATTACHE, K.Z), B, 0.13);
            if (v.etat === CRAQUE) culotte(v.px, 1.75, v.pz + 0.02, 0.1, 0, Math.sin(temps * 5 + v.n) * 0.15, 0.6, 0.5, 0.6, c); // le slip en pleine figure
            else if (v.etat === VOLE && v.toile > 0.06) {
              const g = 0.45 + v.toile * 0.75 + Math.sin(temps * 14) * 0.02; for (const [m, t] of [[D.toiles, c], [D.bordsToile, null]]) D.met(m, v.px, v.py + 2.75, v.pz, 0, v.face, Math.sin(temps * 4 + v.n) * 0.07, g, g * (0.4 + 0.6 * v.toile), g, t); for (const q of [-1, 1]) D.fil(D.sangles, A.set(v.px + q * 0.32, v.py + 1.75, v.pz), B.set(v.px + q * 0.95 * g, v.py + 2.8, v.pz), 0.06);
            } else enfile(p, c); // par-dessus le pantalon, comme un super-héros
          }
          if (v.etat === VOLE || v.etat === ASSIS) { const h = v.etat === VOLE ? 1 : 0, s = (mien(pid) ? 1.05 : 0.8) * (h ? 1 - Math.min(0.35, v.py * 0.04) : 0.85); D.met(D.anneaux, v.px, h ? 0.09 : 0.03, v.pz, 0, 0, 0, s, 1.4, s, c); if (h && mien(pid)) D.met(D.anneaux, v.px, 0.09, v.pz, 0, 0, 0, 0.32, 2.4, 0.32, '#ffffff'); }
          // Début de la trajectoire, pour les joueurs de cet écran
          if (v.etat === ASSIS && v.tend > 0.05 && mien(pid)) { const [vy, vh] = depart(v.tend); for (let i = 1; i <= 9; i++) { const t = i * 0.085 + (temps * 0.25 % 0.085); D.met(D.bulles, v.lx + Math.sin(v.vise) * vh * t, K.H + 0.8 + vy * t - K.GRAVITE * t * t / 2, K.Z - Math.cos(v.vise) * vh * t, 0, 0, 0, 0.36 - i * 0.022, undefined, undefined, i % 2 ? c : '#ffffff'); } }
          else if (v.etat === ASSIS && mien(pid) && x.s === 0) for (let i = 1; i <= 5; i++) D.met(D.bulles, v.lx + Math.sin(v.vise) * i * 0.8, 0.25, K.Z - 0.6 - Math.cos(v.vise) * i * 0.8, 0, 0, 0, 0.3 - i * 0.025, undefined, undefined, '#ffffff');
        } else if (rang.includes(pid)) { const o = p.h.root; C.set(0, 1.4, -0.3).applyEuler(o.rotation).add(o.position); D.met(D.capes, C.x, C.y, C.z, v.penche - 0.12 + Math.sin(temps * 15) * 0.1, v.face, 0, 1.15, 1.3, 0.6); if (Math.random() < dt * 30) jette(C.x, C.y, C.z, 1, DORE, { force: 0.3, haut: 0.5, poids: 4 }); }
        else for (const q of [-1, 1]) D.met(D.pinces, v.px + q * 0.42, FIL_FIN.y + 0.02, FIL_FIN.z, 0, 0, q * -0.1, 1.1);
        // Points gagnés, au-dessus de la tête pendant le bilan
        const g = D.gains[k], montre = fin < 0 && v.j[5] > 0 && v.etat !== ASSIS; g.s.visible = montre; if (montre) { D.ecris(g, `+${v.j[5]}`, c, '#ffffff'); const s = 1.5 * (1 + Math.max(0, 0.4 - v.pose) * 1.6); g.s.scale.set(s * 2, s, 1); g.s.position.set(v.px, v.py + (v.etat === VOLE ? 3.2 : 2.9), v.pz); }
        k++;
      }
      for (; k < 8; k++) D.gains[k].s.visible = false;
      if (fin >= 0 && rang.length < n) { const l = Math.max(2.4, (n - rang.length) * 0.75 + 0.7); for (const s of [-1, 1]) D.met(D.poteaux, s * l, 0, FIL_FIN.z, 0, 0, 0, 1.75, FIL_FIN.y / 2.05, 1.75); D.fil(D.sangles, A.set(-l, FIL_FIN.y, FIL_FIN.z), B.set(l, FIL_FIN.y, FIL_FIN.z), 0.09); }
      // Cibles et pancartes
      const double = x.r === K.MANCHES ? 2 : 1; for (let i = 0; i < 8; i++) {
        const c = fin < 0 ? x.c[i] : null, o = D.cible(i, c ? c[0] : -1); if (!c) continue; const g = o.o.g, visite = [...vus.values()].filter((v) => v.etat === POSE && v.j[6] === i), choc = visite.length ? Math.min(...visite.map((v) => v.pose)) : 9, reb = Math.max(0, 1 - choc * 1.8) * Math.sin(choc * 20) * 0.12;
        g.position.set(c[1], 0, c[2]); g.rotation.y = c[0] === BAIN ? i : 0; g.scale.set(1 + reb, 1 - reb, 1 + reb); if (o.o.drap) o.o.drap.rotation.set(Math.sin(temps * 1.7 + i) * 0.07 - Math.max(0, 1 - choc) * Math.sin(choc * 9 + 1.2) * 0.5, 0, vent * 0.05);
        if (c[0] === OR && Math.random() < dt * 7) jette(c[1] + (Math.random() - 0.5) * 2, 1.4, c[2], 1, DORE, { force: 0.2, haut: 1.6, poids: 2, taille: 0.13 });
        const s = D.panneaux[i]; s.s.visible = !visite.length && arrivee < 0 && x.s < 2; D.ecris(s, `${CIBLES[c[0]].points * double}`, c[0] === OR ? '#e08a00' : double === 2 ? '#c2386b' : '#3b5fc4'); s.s.position.set(c[1], (c[0] === DRAP ? 4.1 : c[0] === OR ? 3.4 : 2.6) + Math.sin(temps * 2.6 + i) * 0.1, c[2]); const t = (c[0] === OR ? 1.8 : 1.35) * (0.35 + world.camera.position.distanceTo(s.s.position) / 38); s.s.scale.set(t * 2, t, 1); // de loin, le chiffre reste lisible
      }
      // Vent : des feuilles de linge filent dans son sens
      if (x.w && x.s < 2 && Math.random() < dt * 14 && bouts.length < 200) bouts.push({ x: -Math.sign(x.w) * 14, y: 1.5 + Math.random() * 7, z: 4 - Math.random() * 24, vx: x.w * (4 + Math.random() * 2), vy: 0.4, vz: 0, s: 0.2, t: 3, p: 0.2, c: '#ffffff' });
      for (let i = bouts.length - 1; i >= 0; i--) { const b = bouts[i]; if ((b.t -= dt) <= 0) { bouts.splice(i, 1); continue; } b.vy -= b.p * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < 0.08) { b.y = 0.08; b.vy = Math.abs(b.vy) * 0.35; b.vx *= 0.6; b.vz *= 0.6; } D.met(D.bulles, b.x, b.y, b.z, 0, 0, 0, b.s * Math.min(1, b.t * 4), undefined, undefined, b.c); }
      D.montre(...lots);
    },
    // Texte sous le chrono.
    info() { if (!x || fin >= 0) return ''; const d = x.r === K.MANCHES ? 'Points doublés ! ' : ''; return d + (x.s === 0 ? `Envol dans ${Math.max(0, Math.ceil(K.VISE - x.t))} s` : x.s === 1 ? 'Vise bien en tombant !' : 'Points de la manche'); },
    get arrive() { return arrivee >= 0; },
  };
}
