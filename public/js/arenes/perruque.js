// Arène de Perruque-toi de là ! : un concours de coiffure où l'on s'arrache les perruques (décor : perruque/decor.js et blender/perruque.py ; titres, photos et album : perruque/ecran.js ; sons : perruque/sons.js ; visages : moches/grimaces.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { PERRUQUE as K, PERRUQUES, mannequins } from '/shared/perruque.js';
import { loadPack, uN } from '../brume/paquet.js';
import { V, construire } from './perruque/decor.js';
import { grimace } from './moches/grimaces.js';
import { ecran } from './perruque/ecran.js';
import { son } from './perruque/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); };
const TAILLE = 1.25, CHEVEUX = ['court', 'afro', 'long', 'chignon', 'pics'], CONFETTIS = ['#ff5f95', '#ffd23f', '#29c4c9', '#8f6df0', '#ffffff'], ETOILES = ['#ffd93b', '#ffffff', '#ff9f4a'], POILS = ['#ff5fa8', '#ff8a2c', '#4fd04a', '#ffffff', '#3f8dff', '#9a55f0', '#ffd21f'];
// ---------- Gestes : posés par-dessus la marche du moteur ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); for (const g of [m.lL, m.lR]) { g.rotation.set(0, 0, 0); g.scale.setScalar(1); } m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const GESTES = {
  plonge: (m) => { raz(m); m.body.rotation.x = 0.75; m.body.position.y = 0.16; m.aL.rotation.set(-2.5, 0, 0.15); m.aR.rotation.set(-2.5, 0, -0.15); m.lL.rotation.x = 0.5; m.lR.rotation.x = 0.15; m.head.rotation.x = -0.5; },
  sonne: (m, T, i) => { raz(m); const w = Math.sin(T * 16 + i); m.body.rotation.set(-0.25, 0, w * 0.12); m.aL.rotation.set(-2.7, 0, 0.35); m.aR.rotation.set(-2.7, 0, -0.35); m.head.rotation.z = w * 0.15; },
  star: (m, T, i) => { raz(m); const k = i % 3; m.body.rotation.set(-0.08, 0.25, 0.1); m.lL.rotation.set(-0.35, 0, -0.1); m.aR.rotation.set(-0.3, 0, k === 1 ? 2.7 : 0.95); m.aL.rotation.set(k === 2 ? -2.4 : -0.3, 0, k === 0 ? -2.7 : -0.95); m.head.rotation.set(-0.12, -0.3, -0.12); }, // pose de couverture
  jaloux: (m, T, i) => { raz(m); m.body.rotation.set(0.1, 0, (i % 2 ? 1 : -1) * 0.12); m.aL.rotation.set(-1.5, 0, i % 2 ? 0.25 : -0.4); m.aR.rotation.set(-1.5, 0, i % 2 ? 0.4 : -0.25); m.head.rotation.z = (i % 2 ? -1 : 1) * 0.15; },
  honte: (m) => { raz(m); m.body.rotation.x = 0.18; m.aL.rotation.set(-2.9, 0, 0.42); m.aR.rotation.set(-2.9, 0, -0.42); m.lL.rotation.z = 0.12; m.lR.rotation.z = -0.12; },
  joie: (m, T, i) => { raz(m); const w = Math.sin(T * 9 + i); m.body.position.y = Math.abs(w) * 0.14; m.aL.rotation.set(0, 0, -2.6 + w * 0.3); m.aR.rotation.set(0, 0, 2.6 + w * 0.3); m.head.rotation.z = w * 0.22; },
  bravo: (m, T, i) => { raz(m); const w = Math.sin(T * 15 + i); m.aL.rotation.set(-1.35, 0, 0.3 + w * 0.16); m.aR.rotation.set(-1.35, 0, -0.3 - w * 0.16); m.head.rotation.z = Math.sin(T * 3 + i) * 0.08; },
};
let pack = null, decor = null;
export const loadPerruque = async () => { pack ??= await loadPack('perruque'); };
export const perruqueReady = () => !!pack;

export function buildPerruque(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [], vols = D.perruques.map(() => ({ sur: null, t: 1, de: V(), n: 0 })), A = V(), oeil = new THREE.PerspectiveCamera(36, 1.6, 0.5, 200);
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, joie = 0, vote = 0, neuf = 0, rang = [], cible = -1, clic = 0, tic = 9, S0 = null;
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai';
  const bout = (px, py, pz, vx, vy, vz, s, t, p, c) => { if (bouts.length < 480) bouts.push({ x: px, y: py, z: pz, vx, vy, vz, s, t, p, c }); };
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.16, haut = 3.5, vie = 0.9, poids = 14 } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3 * force; bout(px, py, pz, Math.cos(a) * f, (0.4 + Math.random()) * haut, Math.sin(a) * f, taille * (0.5 + Math.random()), vie, poids, cs[Math.floor(Math.random() * cs.length)]); } };
  const dit = (texte, px, py, pz, fond, grand = false, encre) => { const e = D.gains.reduce((m, g) => (g.vie < m.vie ? g : m)); Object.assign(e, { vie: 1, x: px, y: py, z: pz, moi: grand }); D.ecris(e, texte, fond, encre); };
  const range = (g) => { g.visible = false; D.root.add(g); }, vide = () => { for (const v of vus.values()) { v.g?.oublie(); for (const m of v.cheveux) m.visible = true; } vus.clear(); bouts.length = 0; for (const g of [...D.perruques, ...D.poils, ...D.chauves]) range(g); for (const v of vols) { v.sur = null; v.t = 1; } for (const g of D.gains) { g.s.visible = false; g.vie = 0; } };
  decor.vide = vide;
  const choisie = (avis) => { if (vraie() || avis) hud.titre(`${PERRUQUES[x.c]} !`, avis ? 'Le jury change d’avis !' : '', 1.4); };

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; joie = Math.max(0, joie - dt * 0.7); neuf += dt; vote += ((x.f >= 0 ? 1 : 0) - vote) * Math.min(1, dt * 12);
    if (arrivee >= 0) { const a = arrivee; arrivee = x.t > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt; if (a < 2.3 && arrivee >= 2.3) { choisie(false); son('cible'); neuf = 0; } }
    if (x.c !== cible) { cible = x.c; neuf = 0; } if (x.g >= 0) { if (fin < 0) { fin = 0; const l = world.snap.p, max = Math.max(...l.map((p) => p[7])); rang = l.filter((p) => p[7] === max).map((p) => p[0]); if (vraie()) { hud.album(); hud.titre('La coupe du siècle !', '', 4); } } fin += dt; }
    const r = Math.ceil(x.r); if (x.f < 0 && fin < 0 && arrivee < 0 && r !== tic) { tic = r; if (r <= 3 && r > 0) son('tic', 3 - r); }
  }
  // Pose chaque perruque sur la tête de qui la porte ; elle vole d'une tête à l'autre quand elle change de main.
  function coiffe(people, dt) {
    const tete = (pid) => (pid < 0 ? D.poupees[-1 - pid].userData.tete : people.get(pid)?.h.membres?.head), porte = new Map(); for (const [pid, s] of x.j) if (s >= 0) porte.set(s, pid); x.q.forEach((s, i) => { if (s >= 0) porte.set(s, -1 - i); });
    D.perruques.forEach((g, s) => {
      const v = vols[s], pid = porte.get(s), h = pid === undefined ? null : tete(pid); if (!h) { if (g.visible) range(g); v.sur = null; return; } const ami = pid > 0 ? people.get(pid).h.casque : null;
      if (v.sur !== pid) { if (v.sur !== null) { g.updateWorldMatrix(true, false); v.de.setFromMatrixPosition(g.matrixWorld); v.t = 0; v.n = Math.random() < 0.5 ? -1 : 1; D.root.add(g); g.scale.setScalar(TAILLE); } else v.t = 1; v.sur = pid; v.tete = null; g.visible = true; }
      if (v.t < 1) { v.t += dt / 0.3; h.updateWorldMatrix(true, false); A.setFromMatrixPosition(h.matrixWorld); const k = borne(v.t); g.position.lerpVectors(v.de, A, k); g.position.y += Math.sin(k * PI) * 1.1; g.rotation.set(k * PI * 2, k * 5 * v.n, 0); if (v.t < 1) return; }
      if (v.tete !== h || !g.parent || g.parent === D.root) { v.tete = h; h.add(g); g.position.set(0, ami ? ami[1] * 0.6 : 0, 0); g.scale.setScalar(ami ? ami[0] : 1); g.rotation.set(0, 0, 0); v.pose = temps; }
      const k = Math.exp(-(temps - (v.pose ?? -9)) * 7), b = ami ? ami[0] : 1; g.scale.set(b * (1 + k * 0.25), b * (1 - k * 0.3), b * (1 + k * 0.25)); g.rotation.z = Math.sin(temps * 20) * 0.12 * k;
    });
  }

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 38 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, 1.6 / (monde?.camera.aspect ?? 1.6)) * (vraie() ? 1 : 1.12), vue = () => { const w = large(); return [0, 11.2 * w, 13.6 * w, 0, 0.7, -1.3]; };

  return {
    id: 'perruque', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 38, cam: [0, 11.2, 13.6], vise: [0, 0.7, -1.3],
    mood: { sun: '#fff0dc', sunI: 2.8, dir: [-14, 28, 16], sky: '#e6e4ff', ground: '#ffe0f0', hemi: 1.9, env: 0.3, expo: 0.84, bloom: 0, fog: '#d9b8ff', near: 80, far: 230, top: '#7a5fd8', low: '#f0c8ff' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = -1; fin = -1; joie = vote = neuf = 0; rang = []; cible = -1; clic = 0; S0 = null; tic = 9; arrivee = msg?.lead ? 0 : -1; hud.titre(); uN.value = 0; const l = x ? mannequins(x.j.length) : []; D.poupees.forEach((g, i) => { g.visible = i < l.length; if (l[i]) g.position.set(l[i][0], 0, l[i][1]); }); if (msg?.lead) hud.titre('Perruque-toi de là !', '', 2.2); },
    quitte(world) { vide(); for (const p of (world ?? monde)?.people.values() ?? []) { const m = p.h.membres; if (m) raz(m); p.h.root.scale.setScalar(1); p.h.root.position.y = 0; const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); } hud.fin(); },
    place(p, dt, o, world) {
      suivre(world, dt); const j = x?.j.find((l) => l[0] === p.pid); if (!j || !p.goal) { o.visible = false; return { speed: 0 }; }
      let v = vus.get(p.pid); if (!v) { vus.set(p.pid, v = { n: vus.size, x: p.goal.x, z: p.goal.z, geste: null, vite: 0, cheveux: [], g: p.h.membres ? grimace(p) : null }); p.h.membres?.head.traverse((m) => { if (m.isMesh && CHEVEUX.includes(m.name)) { v.cheveux.push(m); m.visible = false; } }); }
      v.j = j; o.visible = true; o.scale.setScalar(TAILLE); p.cheer = p.stun = false; v.geste = null; const ax = v.x, az = v.z, chauve = j[1] < 0, star = j[1] === x.c, gagne = fin >= 0 && rang.includes(p.pid); let gx = p.goal.x, gz = p.goal.z, face = p.ang, type = 3, visage = 0;
      if (fin >= 0) { if (gagne) { const i = rang.indexOf(p.pid); gx = -0.3 + (i - (rang.length - 1) / 2) * 1.5; gz = 1.6; } else { const l = [...vus.keys()].filter((q) => !rang.includes(q)), i = l.indexOf(p.pid); gx = -3.6 + (l.length > 1 ? i / (l.length - 1) : 0.5) * 6; gz = -1.9 + (i % 2) * 0.9; } face = 0; v.geste = gagne ? 'joie' : 'bravo'; }
      else if (x.f >= 0) { face = 0; v.geste = star ? 'star' : chauve ? 'honte' : 'jaloux'; if (!star) { type = chauve ? 3 : [1, 0, 4, 2][(v.n + x.m) % 4]; visage = chauve ? 0.9 : 0.75; } else { type = 1; visage = 0.6; } }
      else if (j[2] === 1) { v.geste = 'plonge'; type = 1; visage = 0.7; } else if (j[2] === 2) { v.geste = 'sonne'; type = 3; visage = 0.8; } else if (arrivee >= 0) face = 0; else if (star && x.r < 2) { type = 3; visage = 0.45; }
      if (x.f >= 0 && fin < 0 && !star && S0) { const dx = gx - S0[0], dz = gz - S0[1]; if (Math.abs(dx) < 1.5 && dz > -0.9 && dz < 4.5) { const c = dx ? Math.sign(dx) : v.n % 2 ? 1 : -1; gx = S0[0] + c * (1.35 + (v.n >> 1) * 0.12); gz = S0[1] - 0.5 - (v.n % 3) * 0.35; } } // le flash : on s'écarte pour laisser poser la star
      const k = 1 - Math.exp(-dt * (fin >= 0 ? 7 : 20)); v.x += (gx - v.x) * k; v.z += (gz - v.z) * k; v.g?.regle(type, visage, temps + v.n, 0); o.position.set(v.x, 0.05, v.z); v.face = face; const vit = Math.hypot(v.x - ax, v.z - az) / Math.max(dt, 0.001); v.vite += (vit - v.vite) * Math.min(1, dt * 14); return { air: false, speed: v.geste ? 0 : v.vite, face, joie: v.geste === 'joie' };
    },
    fx([kind, fx, fz, a, b, c, d], world) {
      const moi = mien(a), tape = (k) => { world.shake = Math.max(world.shake, k); };
      if (kind === 'elan') { if (moi) son('elan'); jette(fx, 0.2, fz, 5, ['#ffffff', '#ffd6ea'], { force: 0.6, haut: 1.2 }); }
      else if (kind === 'echange') { if (moi) { son('arrache'); tape(0.14); } else if (mien(b)) { son('vole'); tape(0.26); } jette(fx, 2.3, fz, 14, [c >= 0 ? POILS[c] : '#ffc6a4', d >= 0 ? POILS[d] : '#ffffff', '#ffffff'], { force: 1.2, haut: 3, taille: 0.15 }); joie = Math.max(joie, 0.5); }
      else if (kind === 'cible') { neuf = 0; x = world.snap?.x ?? x; son(b ? 'avis' : 'cible'); hud.titre(`${PERRUQUES[a]} !`, b ? 'Le jury change d’avis !' : '', 1.4); }
      else if (kind === 'photo') { son('flash'); clic = 0.24; joie = 1; const s = world.snap?.x; for (const [pid, , , pts] of s?.j ?? []) if (mien(pid)) son(pts === K.BON ? 'bravo' : pts ? 'bof' : 'zero'); }
      else if (kind === 'fin') { son('fin'); joie = 1; } else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const w = large(); if (fin >= 0) return plan(entre(vue(), [2.7, 3.1, 1.6 + 7.6 * w, 2.7, 2.0, 0], (fin - 0.05) / 0.8));
      if (arrivee >= 0) return plan(entre([-4.6 + arrivee * 0.7, 4.3, 1.8, -5.0, 2.1, -5.4], vue(), (arrivee - 1.3) / 1.4)); return plan(vue());
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; if (fin >= 0) joie = 1; D.anime(temps, x.c, neuf, joie, vote);
      const lots = [D.anneaux, D.bulles, D.fleches, D.peignes]; for (const m of lots) m.count = 0; let k = 0, S = null; const bat = 1 + Math.sin(temps * 9) * 0.07;
      for (const [pid, v] of vus) {
        const p = people.get(pid); if (!p?.goal || !v.j) continue; const c = COLORS[p.color], moi = mien(pid), chauve = v.j[1] < 0, ami = p.h.casque; if (v.geste && p.h.membres && !(v.geste === 'joie' && p.h.demarche)) GESTES[v.geste](p.h.membres, temps, v.n + (x.f >= 0 ? x.m : 0));
        const g = ami ? D.chauves[k] : D.poils[k]; k++; if (chauve && p.h.membres) { if (v.crane !== g || !g.visible) { v.crane = g; p.h.membres.head.add(g); g.position.set(0, ami ? ami[1] * 0.3 : 0, 0); g.scale.setScalar(ami ? 1.12 : 1); g.visible = true; } } else if (v.crane) { range(v.crane); v.crane = null; }
        if (v.j[1] === x.c) S = [v.x, v.z]; if (fin >= 0) continue; D.met(D.anneaux, v.x, 0.09, v.z, 0, 0, 0, 0.72, 1.4, 0.72, c); if (moi) D.met(D.anneaux, v.x, 0.08, v.z, 0, 0, 0, 0.95, 1.2, 0.95, '#ffffff');
        if (moi && x.f < 0 && arrivee < 0 && !v.j[2]) for (let q = 1.15; q < 2.6; q += 0.45) D.met(D.bulles, v.x + Math.sin(v.face) * q, 0.12, v.z + Math.cos(v.face) * q, 0, 0, 0, 0.17, 0.1, 0.17, '#ffffff'); // portée du plongeon
        if (v.j[2] === 2) for (let q = 0; q < 3; q++) { const a = temps * 7 + q * 2.1; D.met(D.bulles, v.x + Math.cos(a) * 0.75, 2.6, v.z + Math.sin(a) * 0.75, 0, 0, 0, 0.2, undefined, undefined, '#ffd93b'); }
      }
      x.q.forEach((s, i) => { const g = D.poupees[i]; if (s === x.c) S = [g.position.x, g.position.z]; });
      S0 = S; if (fin >= 0) for (const g of D.poupees) g.visible = false;
      coiffe(people, dt);
      // Qui porte la bonne perruque : un anneau doré et une flèche qui rebondit
      if (S && fin < 0 && x.f < 0 && arrivee < 0) { const r = 1.25 * bat; D.met(D.anneaux, S[0], 0.1, S[1], 0, 0, 0, r, 2.4, r, '#ffd400'); D.met(D.fleches, S[0], 3.55 + Math.abs(Math.sin(temps * 6)) * 0.35, S[1], 0, temps * 3, 0, 1.05); }
      if (S && x.f >= 0 && x.f < 1 && Math.random() < dt * 40) jette(S[0], 3.2, S[1], 2, CONFETTIS, { force: 0.8, haut: 2 });
      if (fin >= 0) { for (let i = 0; i < 10; i++) { const a = temps * 1.3 + i / 10 * PI * 2; D.met(D.peignes, -0.3 + Math.cos(a) * 2.3, 2.5 + Math.sin(temps * 3 + i) * 0.4, 1.0 + Math.sin(a) * 1.2, a, temps * 2 + i, 0, 0.75); } if (Math.random() < dt * 30) bout(-5 + Math.random() * 11, 6.5, Math.random() * 4 - 1, 0, 0, 0, 0.18, 2.4, 2.6, CONFETTIS[Math.floor(Math.random() * 5)]); }
      for (const e of D.gains) { e.vie = Math.max(0, e.vie - dt * 0.85); e.s.visible = e.vie > 0; if (!e.vie) continue; const q = 1 - e.vie, s = (e.moi ? 1.6 : 0.85) * (1 + Math.max(0, 0.2 - q) * 3) * Math.min(1, e.vie * 4); e.s.scale.set(s * 2.6, s, 1); e.s.position.set(e.x, e.y + q * 0.8, e.z); }
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.1) { q.y = 0.1; q.vy = Math.abs(q.vy) * 0.3; q.vx *= 0.6; q.vz *= 0.6; } D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, q.s * Math.min(1, q.t * 4), undefined, undefined, q.c); }
      D.montre(...lots);
      if (clic > 0 && (clic -= dt) <= 0) { clic = 0; if (vraie() && S) this.photographie(world, S); hud.eclair(vraie() ? 1 : 0.6); for (const [pid, v] of vus) { const pts = v.j?.[3], p = people.get(pid); if (p) dit(pts ? `+${pts}` : 'Chauve !', v.x, 3.5, v.z, COLORS[p.color], mien(pid) || pts === K.BON, pts === K.BON ? '#ffe94a' : '#ffffff'); } }
    },
    // La photo : une image de plus, cadrée sur la perruque réclamée, gardée pour l'album.
    photographie(world, [sx, sz]) {
      const caches = [D.anneaux, D.fleches, ...D.sechoirs.filter((g) => g.position.z > sz - 1 && Math.abs(g.position.x - sx) < 3), ...D.poupees.filter((g) => g.position.z > sz + 0.3 && Math.abs(g.position.x - sx) < 1.6), ...D.gains.map((g) => g.s)], avant = caches.map((o) => o.visible); for (const o of caches) o.visible = false; for (const p of world.people.values()) if (vus.has(p.pid)) p.h.root.rotation.y = 0; world.scene.updateMatrixWorld(true);
      const a = world.camera.aspect; oeil.aspect = a; oeil.fov = 2 * Math.atan(1.75 * Math.max(1, 1.5 / a) / 5.6) * 180 / PI; oeil.position.set(sx * 0.93, 2.5, sz + 5.6); oeil.lookAt(sx, 1.9, sz); oeil.updateProjectionMatrix(); oeil.updateMatrixWorld();
      world.stage.render(oeil); hud.garde(renderer.domElement); caches.forEach((o, i) => { o.visible = avant[i]; });
    },
    // Texte sous le chrono.
    info() { if (!x || fin >= 0) return ''; return x.f >= 0 ? 'Clic clac !' : `${PERRUQUES[x.c]} !`; },
    get arrive() { return arrivee >= 0; },
  };
}
