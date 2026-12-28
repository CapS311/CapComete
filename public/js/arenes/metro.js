// Arène de Métro, boulot, solo ! : concert sur un quai de métro (décor : metro/decor.js et blender/metro.py ; partitions et tableaux : metro/ecran.js ; synchronisation avec la musique : metro/horloge.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { FAUSSE, Juge, METRO as K, MORCEAUX, MOYEN, RATE, VOIE, VOIES, multiple, partition } from '/shared/metro.js';
import { avec } from '../brume/capture.js';
import { loadPack, uN } from '../brume/paquet.js';
import { V, construire } from './metro/decor.js';
import { ecran } from './metro/ecran.js';
import { horloge } from './metro/horloge.js';
import { place } from './metro/places.js';
import { roulette } from './metro/roulette.js';
import { son } from './metro/sons.js';

const PALIERS_VITESSE = [0.35, 0.6, 0.8]; // annoncés à l'écran ; mêmes paliers dans outils/morceaux/chanson.py
const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); };
const CHOIX = 0, JEU = 1, FIN = 2, TIRAGE = 3, GUITARE = 0, BATTERIE = 1, BASSE = 2, CHANT = 3, TAILLE = 1.22, SOL = 0.19, FETE = ['#ffd93b', '#ff5fa2', '#38d1ff', '#8be04e', '#ffffff', '#a678ff'];
let pack = null, decor = null;
export const loadMetro = async () => { pack ??= await loadPack('metro'); };
export const metroReady = () => !!pack;

// ---------- Gestes ---------- c : force du dernier coup (1 à l'appui, puis 0) ; v : voie jouée ; b : pouls de la musique ; r : note ratée il y a peu (1, puis 0). aL est à gauche de l'écran.
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); m.lL.rotation.set(0, 0, -0.06); m.lR.rotation.set(0, 0, 0.06); m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const danse = (m, T, b, r) => { m.body.position.y = b * 0.045; m.body.rotation.z = Math.sin(T * PI) * 0.05; m.head.rotation.set(-0.06 + b * 0.16 + r * 0.2, Math.sin(T * PI / 2) * 0.18 + Math.sin(r * 26) * r * 0.4, -Math.sin(T * PI) * 0.08); };
const GESTES = [
  (T, c, v, b, r) => (m) => { raz(m); danse(m, T, b, r); m.body.rotation.x = -0.08 * c; m.aL.rotation.set(-0.62 + 0.5 * c, 0, 0.5 + 0.14 * c); m.aR.rotation.set(-1.02 - 0.1 * v, 0, 0.62 - 0.12 * v); m.lL.rotation.set(-0.12, 0, -0.2); m.lR.rotation.set(0.1, 0, 0.2); },
  (T, c, v, b, r) => (m) => { raz(m); danse(m, T, b, r); const g = v === 2 ? 0 : c, d = v === 0 ? 0 : c; m.aL.rotation.set(-1.75 + 1.05 * g, 0, -0.18 + 0.2 * (v === 1)); m.aR.rotation.set(-1.75 + 1.05 * d, 0, 0.18 - 0.2 * (v === 1)); m.body.rotation.x = 0.1 + 0.06 * c; },
  (T, c, v, b, r) => (m) => { raz(m); danse(m, T, b, r); m.aL.rotation.set(-0.95, 0, 0.42 - 0.3 * c); m.aR.rotation.set(-2.2 + 0.3 * v, 0, -0.05); m.body.rotation.y = -0.12; },
  (T, c, v, b, r) => (m) => { raz(m); danse(m, T, b, r); m.body.rotation.x = -0.2 * c; m.head.rotation.x -= 0.25 * c; m.aL.rotation.set(-0.3 - 1.4 * c, 0, -0.5 - 0.5 * c); m.aR.rotation.set(-1.5 - 0.12 * c, 0, -0.12); },
];
const FETES = [(T, i) => avec('danse', (m) => { raz(m); const w = Math.sin(T * 9 + i * 2); m.body.position.y = Math.abs(w) * 0.12; m.head.rotation.x = -0.15; m.aL.rotation.set(0, 0, -2.6 + w * 0.3); m.aR.rotation.set(0, 0, 2.6 + w * 0.3); }), (T, i) => avec('repos', (m) => { raz(m); const w = Math.sin(T * 2 + i); m.head.rotation.x = 0.14; m.body.rotation.z = w * 0.03; m.aL.rotation.set(-0.1, 0, -0.15); m.aR.rotation.set(-0.1, 0, 0.15); })];

export function buildMetro(renderer) {
  decor ??= construire(pack, renderer); const D = decor, root = new THREE.Group(), hud = ecran(), tirage = roulette(son), h = horloge(); root.add(D.root);
  const vus = new Map(), bouts = [], mg = new THREE.Matrix4(), mr = new THREE.Matrix4(), pt = V(), dir = V(), haut = V(0, 1, 0), qt = new THREE.Quaternion(), ech = V(); // vus : ce qu'on sait de chaque joueur, à l'écran
  let x = null, monde = null, image = -1, temps = 0, arrivee = -1, T = null, etape = -1, pouls = 0, temps4 = 0, clic = 99, joie = 0.3, rang = [], plan = -1, vitesse = 0, dtVu = 1 / 60, fini = 0;
  const feux = [0, 0, 0, 0], mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai', morceau = () => MORCEAUX[x?.m ?? 0] ?? MORCEAUX[0];
  const nouveau = () => ({ inst: 0, de: null, bond: 9, x: 0, z: 0, juge: null, brut: 0, combo: 0, max: 0, n: [0, 0, 0, 0], touches: 0, coup: 9, voie: 1, rate: 9, flash: Array.from({ length: VOIES }, () => [9, 0]), mot: null, secoue: 0, bondC: 0, mult: 1, main: [V(), V()] });
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.16, haut: up = 3.5, vie = 0.9, poids = 13, note = false } = {}) => { for (let i = 0; i < n && bouts.length < 280; i++) { const g = Math.random() * PI * 2, f = Math.random() * 3 * force; bouts.push({ x: px, y: py, z: pz, vx: Math.cos(g) * f, vy: up * (0.5 + Math.random() * 0.8), vz: Math.sin(g) * f, t: vie * (0.7 + Math.random() * 0.6), s: taille * (0.6 + Math.random() * 0.8), p: poids, c: cs[Math.floor(Math.random() * cs.length)], f: note, r: Math.random() * 6 }); } };
  const total = (w) => (w.inst >= 0 ? (w.parfait ??= {})[`${x.m}/${w.inst}`] ??= new Juge(partition(x.m, w.inst)).parfait : 1), points = (w) => (w.juge ? w.juge.score : Math.round(K.TOTAL * w.brut / total(w)));
  const etat = (w) => (w.juge ? w.juge : w);

  // Un joueur vient de réussir (j ≤ MOYEN), de rater ou de se tromper.
  function joue(pid, w, v, j, moi) {
    if (j <= MOYEN) { w.coup = 0; w.voie = v; if (moi) { w.bondC = 1; son('touche', v); } if (Math.random() < 0.5) jette(w.x, 2.5, w.z + 0.3, 1, [COLORS[monde.people.get(pid)?.color ?? 0], '#ffffff', '#ffe07a'], { note: true, force: 0.5, haut: 1.6, poids: 0.4, taille: 0.5, vie: 1.3 }); } else { w.rate = 0; if (moi) { w.secoue = 0.3; if (j === FAUSSE) son('fausse'); h.etouffe(); } }
    const m = multiple(etat(w).combo); if (m > w.mult && moi) { son('palier', m); jette(w.x, 1.6, w.z, 26, FETE, { force: 1.6, taille: 0.17, haut: 6 }); if (vraie() && [...monde.mine].length === 1) hud.titre(['', '', 'Ça groove ! ×2', 'En feu ! ×3', 'Légendaire ! ×4'][m], '', 1); } w.mult = m;
  }
  function suivre(world, dt) { // une fois par image
    if (image === world.time) return; image = world.time; temps += dt; dtVu = dt; monde = world; const s = world.snap; if (!s?.x) return; x = s.x; hud.cote(!vraie()); if (arrivee >= 0) arrivee = x.t > 0 || x.e === JEU || x.e === FIN || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    if (x.e !== etape) { etape = x.e; if (etape === FIN) { h.finit(); fini = 0; son('public'); son('fin'); } }
    h.prepare(morceau()); T = h.avance(s, x.e === JEU ? x.t : null, dt); const N = 60 / morceau().bpm;
    for (const [pid, inst, pret, brut = 0, combo = 0, max = 0, a = 0, b = 0, c = 0, d = 0, f = 0] of x.j) {
      let w = vus.get(pid); if (!w) { vus.set(pid, w = nouveau()); w.inst = inst; w.neuf = true; }
      const r = x.j.filter((p) => p[1] === inst && p[0] < pid).length, [px, pz] = place(inst, r); if (w.neuf) { w.neuf = false; w.x = px; w.z = pz; w.but = [px, pz]; } else if (w.but[0] !== px || w.but[1] !== pz) { w.de = [w.x, w.z]; w.but = [px, pz]; w.bond = 0; } w.inst = inst; w.pret = pret;
      const moi = mien(pid), n = a + b + c, rates = d + f; if (x.e === JEU || x.e === FIN) {
        if (moi && x.e === JEU && !w.juge) { w.juge = new Juge(partition(x.m, inst)); if (n + rates > 0 || x.t > 1) w.juge.reprend(x.t + 0.2, brut, combo, max, [a, b, c, d]); }
        if (!w.juge && (n > w.touches || rates > (w.rates ?? 0))) { Object.assign(w, { brut, combo, max }); if (n > w.touches) joue(pid, w, Math.floor(Math.random() * 3), 1, false); else joue(pid, w, 0, RATE, false); }
        Object.assign(w, { brut, combo, max, touches: n, rates }); w.n = [a, b, c, d]; if (x.e === FIN) w.juge = null;
      }
      if (w.juge && T !== null) { const q = w.juge, rate = q.avance(T); if (rate) { w.mot = { t: 0, j: RATE }; joue(pid, w, q.dernier.v, RATE, true); } }
      w.bond += dt; w.coup += dt; w.rate += dt; w.secoue = Math.max(0, w.secoue - dt * 1.2); w.bondC = Math.max(0, w.bondC - dt * 7); for (const q of w.flash) q[0] += dt; if (w.mot) w.mot.t += dt;
      const k = borne(w.bond / 0.42); if (w.de && k < 1) { w.x = w.de[0] + (w.but[0] - w.de[0]) * doux(k); w.z = w.de[1] + (w.but[1] - w.de[1]) * doux(k); } else [w.x, w.z] = w.but;
    }
    if (x.e === JEU && T !== null && vraie()) { const n = PALIERS_VITESSE.filter((p) => T / morceau().duree > p).length; if (n > vitesse) hud.titre(['', 'Ça accélère !', 'Plus vite !', 'Dernière ligne droite !'][n], '', 1.4); vitesse = n; } else vitesse = 0;
    const battements = x.e === JEU && T !== null ? T / N : temps / N; temps4 = battements; pouls = (1 - (((battements % 1) + 1) % 1)) ** 2;
    if (x.e === JEU && T !== null && T < 0) { const c = Math.ceil(-T / N); if (c !== clic) { clic = c; if (c <= 4 && c > 0) { son('clic', c === 4); if (vraie() || true) hud.titre(`${c}`, '', N * 0.9); } } } else clic = 99;
    const combos = [...vus.values()].map((w) => borne(etat(w).combo / 35)); joie += ((x.e === FIN ? 1 : x.e === JEU ? 0.25 + 0.75 * combos.reduce((a, b) => a + b, 0) / Math.max(1, combos.length) : 0.25) - joie) * Math.min(1, dt * 1.5);
    for (let i = 0; i < 4; i++) { const l = [...vus.values()].filter((w) => w.inst === i); feux[i] += ((l.length ? 0.55 + 0.6 * borne(1 - Math.min(...l.map((w) => w.coup)) / 0.25) : 0.1) - feux[i]) * Math.min(1, dt * 12); }
    if (x.e === FIN) { fini += dt; const max = Math.max(...x.j.map(([pid]) => points(vus.get(pid)))); rang = x.j.filter(([pid]) => points(vus.get(pid)) === max).map((p) => p[0]); }
    cadrer(dt, N);
  }

  // ---------- Caméra ---------- un plan toutes les huit pulsations, comme un clip ; les mêmes pour tout le monde
  const film = { eye: V(), look: V(), fov: 40 }, format = () => Math.max(0.6, monde?.camera.aspect ?? 1.7);
  // [œil, regard, champ, glissement de l'œil pendant le plan]
  const PLANS = [[[1.5, 2.6, 13.4], [0.2, 2.1, -3], 42, [-2.4, 0, -1.4]], ['m', CHANT, [1.1, 1.0, 4.4], 1.9, 36, [-0.8, 0.3, 0]], ['m', GUITARE, [-1.7, 1.2, 4.2], 1.75, 38, [1.4, 0.3, 0]], [[-12.5, 1.5, 6.6], [2, 1.9, -2.5], 46, [2.2, 0, 0]], ['m', BATTERIE, [1.2, 2.5, 5.0], 1.45, 38, [-1.8, -0.6, 0]], [[0, 7.2, 11.5], [0, 1.2, -2.6], 44, [0, -1.6, 0]], ['m', BASSE, [-0.6, 1.1, 5.0], 2.0, 36, [1.0, 0.4, 0]], [[11.5, 1.1, 5.4], [-2.5, 2.2, -2.5], 46, [-2, 0.6, 0]]];
  function cadrer(dt, N) {
    let e, l, fov;
    if (arrivee >= 0) { // sortie du tunnel, au ras des rails, puis la station en grand
      const a = arrivee / (K.ARRIVEE - 0.4), q = doux((a - 0.45) / 0.55), px = -36 + 27 * Math.min(1, a / 0.62) ** 0.9; e = [px + (1.5 - px) * q, 1.5 + 1.1 * q + Math.sin(q * PI) * 2.2, -8.2 + 21.6 * q]; const r = doux((a - 0.32) / 0.6); l = [px + 12 - (px + 12) * r, 1.6 + 0.5 * r, -8.2 + 5.2 * r]; fov = 58 - 16 * q;
    } else if (x.e === FIN) { const w = vus.get(rang[0]) ?? { x: 0, z: 0 }, k = doux(fini / 1.2); e = [w.x * 0.8 + 1.2, 2.0 + 2.4 * (1 - k), w.z + 9.4 + 4 * (1 - k)]; l = [w.x, 0.05, w.z]; fov = 40; }
    else if (x.e === CHOIX || x.e === TIRAGE) { e = [0, 2.9, 14.2]; l = [0, 1.0, -2]; fov = 42; }
    else {
      const p = Math.max(0, Math.floor((T ?? 0) / N / 8)), k = (T ?? 0) < 0 ? 0 : ((T ?? 0) / N / 8) % 1; let c = PLANS[(p * 1) % PLANS.length]; if (c[0] === 'm' && ![...vus.values()].some((w) => w.inst === c[1])) c = PLANS[[0, 3, 5, 7][p % 4]]; plan = p;
      if (c[0] === 'm') { const g = [...vus.values()].filter((w) => w.inst === c[1]), w = g[p % g.length]; e = [w.x + c[2][0] + c[5][0] * k, c[2][1] + c[5][1] * k, w.z + c[2][2] + c[5][2] * k]; l = [w.x, c[3], w.z - 0.2]; fov = c[4]; } else { e = c[0].map((v, i) => v + c[3][i] * k); l = c[1]; fov = c[2]; }
      // Partition au milieu : le musicien filmé de près est poussé sur le côté, dans la partie libre de l'image.
      const nb = [...vus.keys()].filter(mien).length; if (nb === 1 && vraie() && c[0] === 'm') { const d = Math.hypot(e[0] - l[0], e[2] - l[2]), s = d * Math.tan(fov * PI / 360) * format() * 0.5, ux = (l[2] - e[2]) / d, uz = -(l[0] - e[0]) / d; e = [e[0] + ux * s, e[1], e[2] + uz * s]; l = [l[0] + ux * s, l[1], l[2] + uz * s]; }
    }
    const serre = Math.max(1, 1.5 / format()); film.look.set(...l); film.eye.set(l[0] + (e[0] - l[0]) * serre, l[1] + (e[1] - l[1]) * serre, l[2] + (e[2] - l[2]) * serre); film.fov = fov;
  }

  // ---------- Instruments en main ----------
  function mains(p, w) { // place des deux mains, dans le monde : chaque skin a ses bras
    const l = p.h.osMains ??= (() => { const o = []; p.h.root.traverse((q) => { if (q.isBone && /(Left|Right)Hand$/.test(q.name)) o.push(q); }); return o; })(); p.h.root.updateWorldMatrix(true, true);
    if (l.length === 2) { const [a, b] = l[0].name.includes('Right') ? l : [l[1], l[0]]; w.main[0].setFromMatrixPosition(a.matrixWorld); w.main[1].setFromMatrixPosition(b.matrixWorld); } else { w.main[0].set(0, -0.5, 0).applyMatrix4(p.h.membres.aL.matrixWorld); w.main[1].set(0, -0.5, 0).applyMatrix4(p.h.membres.aR.matrixWorld); }
  }
  // Un objet posé dans le repère du personnage : rx, ry, rz dans l'ordre Y X Z.
  const e3 = new THREE.Euler(), colle = (l, o, px, py, pz, rx, ry, rz, s, c) => { mg.compose(pt.set(px, py, pz), qt.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), ech.setScalar(s)); metMonde(l, o, c); }, metMonde = (l, o, c) => { mr.multiplyMatrices(o, mg); D.metM(l, mr, c); };
  function instrument(inst, o, w, p, c) { // o : repère du sol, sous le musicien ; p : null pour un instrument sans musicien
    const J = D.jeu, k = w ? borne(1 - w.coup / 0.16) : 0;
    if (inst === GUITARE) { if (p) for (const l of [J.guitare, J.guitarec]) colle(l, p.h.root.matrixWorld, -0.1, 0.86 + pouls * 0.03, 0.3, 0.1, 0.1, -1.12 - 0.05 * k, 0.74, l === J.guitarec ? c : null); else for (const l of [J.guitare, J.guitarec]) colle(l, o, 0, 0.72, 0, -0.16, 0.2, 0, 1.1, l === J.guitarec ? c : null); }
    else if (inst === BATTERIE) {
      colle(J.batterie, o, 0, 0, 0.55, 0, 0, 0, 1.06, null); colle(J.logo, o, 0, 0.68, 0.55 + 0.6, 0, 0, 0, 1.06, null); colle(J.batteriec, o, 0, 0, 0.55, 0, 0, 0, 1.06, c); [[-1.05, 1.98, 0.15, 0.25], [1.1, 2.08, 0.1, -0.25], [-1.35, 1.15, -0.35, 0.05]].forEach(([a, b, d, r], i) => { const v = k * (w?.voie === [0, 2, 0][i] ? 1 : 0.15); colle(J.cymbale, o, a * 1.06, b * 1.06, d * 1.06 + 0.55, 0.22 + Math.sin(temps * 30) * v * 0.2, 0, r + Math.cos(temps * 27) * v * 0.2, 1.06, null); });
      if (p) for (const i of [0, 1]) { const m = w.main[i], tape = w.voie === 1 || w.voie === i * 2 ? k : 0; dir.set((i ? -1 : 1) * 0.2, 0.75 - 1.15 * tape, 0.9).normalize(); mg.compose(pt.copy(m), qt.setFromUnitVectors(haut, dir), ech.setScalar(1.25)); D.metM(J.baguette, mg, null); }
    } else if (inst === BASSE) colle(J.contrebasse, o, 0.34, 0, 0.5, -0.1, -0.12, 0.1 + Math.sin(temps4 * PI) * 0.03 * (p ? 1 : 0), 0.92, null);
    else if (p) { // devant la bouche, un peu de côté : on voit toujours le visage
      const f = (w.face ?? 0) + 0.5; pt.setFromMatrixPosition(p.h.membres.head.matrixWorld); pt.x += Math.sin(f) * 0.36; pt.z += Math.cos(f) * 0.36; pt.y += 0.1; mg.compose(pt, qt.setFromEuler(e3.set(-0.1 - 0.2 * k, f, 0, 'YXZ')), ech.setScalar(0.86 + 0.1 * k)); D.metM(J.megaphone, mg, null); D.metM(J.megaphonec, mg, c); } else for (const l of [J.megaphone, J.megaphonec]) colle(l, o, 0, 0.36, 0.2, 0.05, 0.6, 0, 1.05, l === J.megaphonec ? c : null);
  }

  const api = {
    id: 'metro', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 42, cam: [0, 3, 14], vise: [0, 1.4, -2], ombre: 30, recul: 1.2,
    mood: { sun: '#fff0d8', sunI: 1.5, dir: [5, 24, 13], sky: '#ffe9d6', ground: '#d99a7a', hemi: 1.2, env: 0.35, expo: 0.82, bloom: 0, fog: '#d99a96', near: 60, far: 160, top: '#e9b0a4', low: '#d08f92' },
    reset(msg) { vus.clear(); bouts.length = 0; x = msg?.snap?.x ?? null; image = etape = -1; T = null; clic = 99; fini = 0; rang = []; plan = -1; joie = 0.3; h.zero(); tirage.range(); hud.titre(); hud.tableau(null); hud.choix(null); hud.autres(null); uN.value = 0; arrivee = msg?.lead ? 0 : -1; if (x) h.prepare(morceau()); if (msg?.lead) { hud.titre('Métro, boulot, solo !', 'Le concert va commencer', 4.6); son('rame'); } },
    quitte(world) { h.ferme(); tirage.range(); hud.fin(); for (const p of (world ?? monde)?.people.values() ?? []) { p.pose = null; p.h.root.scale.setScalar(1); } },
    // Appui sur une flèche : jugé tout de suite, à l'heure de la musique entendue. Rend ce qu'il faut envoyer au serveur.
    touche(pid, d) {
      const w = vus.get(pid); if (!x || !w || arrivee >= 0) return false; if (x.e === CHOIX) { if (!w.pret) son(d === 1 || d === 3 ? 'bouge' : 'choisi'); return {}; }
      if (x.e !== JEU || !w.juge || T === null || !(d in VOIE)) return false; const v = VOIE[d], q = T - dtVu / 2; if (q < -0.3) return false; // l'appui a eu lieu en moyenne une demi-image plus tôt
      const j = w.juge.frappe(v, q); w.flash[v] = [0, j]; w.mot = { t: 0, j }; joue(pid, w, v, j, true); return { q: Math.round(q * 1000) / 1000 };
    },
    tient(p, dt) {
      if (monde) suivre(monde, dt); const o = p.h.root, w = vus.get(p.pid); if (!x || !p.goal || !w) { o.visible = false; return; }
      const i = x.j.findIndex((q) => q[0] === p.pid), saut = w.bond < 0.42 ? Math.sin(borne(w.bond / 0.42) * PI) * 1.3 : 0, gagne = x.e === FIN && rang.includes(p.pid), b = x.e === JEU || x.e === CHOIX ? pouls : 0; w.face = (w.inst === BASSE ? 0.12 : w.inst === GUITARE ? -0.14 : w.inst === CHANT ? 0.45 + Math.sin(temps4 * PI / 8) * 0.25 : 0) - w.x * 0.03;
      p.pose = x.e === FIN ? FETES[gagne ? 0 : 1](temps, i) : GESTES[w.inst](temps4, borne(1 - w.coup / 0.16), w.voie, b, borne(1 - w.rate / 0.5));
      o.visible = true; o.scale.setScalar(TAILLE); o.rotation.set(0, w.face, 0); const recule = w.inst === BATTERIE ? -0.78 : w.inst === BASSE ? -0.25 : 0; o.position.set(w.x - (w.inst === BASSE ? 0.3 : 0), SOL + (w.inst === BATTERIE ? 0.42 : 0) + saut + (gagne ? Math.abs(Math.sin(temps * 5 + i)) * 0.55 : 0), w.z + recule);
    },
    fx([kind]) { if (kind === 'choisi' || kind === 'musique' || kind === 'fin') return true; return false; },
    film() { return x && monde && film.fov ? film : null; },
    update(_, dt, people, world) {
      monde = world; suivre(world, dt); uN.value = 0; if (!x) return; if (world.panel === 'resultats') { hud.titre(); hud.tableau(null); } hud.passe(dt);
      const lots = Object.values(D.jeu); D.vide(...lots, D.bulles, D.notes); const pris = new Set(), estrade = new THREE.Matrix4(), force = arrivee >= 0 ? -99 : null;
      for (const [pid, w] of vus) { const p = people.get(pid); if (!p?.goal) continue; const c = COLORS[p.color]; pris.add(w.inst * 10); mains(p, w); estrade.makeTranslation(w.but[0], 0, w.but[1]); D.metM(D.jeu.estrade, estrade); D.metM(D.jeu.estradec, estrade, c); estrade.makeTranslation(w.x, SOL, w.z); if (x.e !== FIN) instrument(w.inst, estrade, w, p, c); else if (w.inst === BATTERIE || w.inst === BASSE) instrument(w.inst, estrade, w, null, c); else instrument(w.inst, estrade, w, p, c); }
      for (let i = 0; i < 4; i++) if (!pris.has(i * 10)) { const [px, pz] = place(i, 0); estrade.makeTranslation(px, 0, pz); D.metM(D.jeu.estrade, estrade); D.metM(D.jeu.estradec, estrade, '#cfc4e6'); estrade.makeTranslation(px, SOL, pz); instrument(i, estrade, null, null, '#ff7a3c'); }
      D.anime(temps + 1.2, pouls, joie, feux, x.e === JEU ? () => {} : son, force);
      // Roulette, partitions, choix, pastilles, tableau
      if (x.e === TIRAGE && x.l && vraie() && x.t > 0) tirage.montre(x.l, x.m, x.r, x.t, dt); else tirage.range();
      const miens = x.j.filter(([pid]) => mien(pid)); hud.choix(x.e === CHOIX && arrivee < 0 ? x.j : null, mien, world, K.CHOIX - x.t);
      hud.partitions(x.e === JEU ? miens.slice(0, 4).map(([pid]) => { const w = vus.get(pid), q = w.juge; return { juge: q, couleur: COLORS[people.get(pid)?.color ?? 0], score: points(w), combo: etat(w).combo, flash: w.flash, mot: w.mot, secoue: w.secoue, bond: w.bondC }; }) : [], T, pouls, morceau().duree);
      const liste = x.j.map(([pid]) => { const w = vus.get(pid); return [pid, w.inst, points(w), etat(w).combo]; }).sort((a, b) => b[2] - a[2]); hud.autres(x.e === JEU && arrivee < 0 && x.j.length > 1 && miens.length < 3 ? liste.filter((l) => miens.length !== 2 || !mien(l[0])) : null, world, miens.length === 2);
      if (x.e === FIN && fini > 0.8 && world.panel !== 'resultats') hud.tableau(x.j.map(([pid]) => { const w = vus.get(pid), v = w.n.reduce((a, b) => a + b, 0); return { pid, inst: w.inst, score: points(w), max: w.max, n: w.n, precision: v ? Math.round((w.n[0] * 100 + w.n[1] * 70 + w.n[2] * 35) / v) : 0 }; }).sort((a, b) => b.score - a.score), world);
      if (x.e === FIN && Math.random() < dt * 30) { const w = vus.get(rang[Math.floor(Math.random() * rang.length)]); if (w) jette(w.x + (Math.random() - 0.5) * 7, 6.6, w.z + (Math.random() - 0.5) * 4, 2, FETE, { force: 0.5, haut: 0.5, poids: 3, taille: 0.2, vie: 2.3 }); }
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.08) { q.y = 0.08; q.vy = Math.abs(q.vy) * 0.3; q.vx *= 0.6; q.vz *= 0.6; } const s = q.s * Math.min(1, q.t * 4); D.met(q.f ? D.notes : D.bulles, q.x, q.y, q.z, 0, q.f ? Math.sin(temps * 4 + q.r) * 0.5 : 0, q.f ? Math.sin(temps * 5 + q.r) * 0.25 : 0, s, s, s, q.c); }
      D.montre(...lots, D.bulles, D.notes);
    },
    get arrive() { return arrivee >= 0; }, get heure() { return T; }, get horloge() { return h; }, juge: (pid) => vus.get(pid)?.juge, // pour les essais
  };
  return api;
}
