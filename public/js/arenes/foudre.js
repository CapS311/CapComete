// Arène de Coup de foudre : le toit d'un château-laboratoire, sous une Nuée d'orage qui finit amoureuse du vainqueur (décor : foudre/decor.js et blender/foudre.py ; titres et obscurité : foudre/ecran.js ; sons : foudre/sons.js).
import { avec } from '../brume/capture.js';
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { ECLAIRS, FLASH, FOUDRE as C, OBJETS, ROSE } from '/shared/foudre.js';
import { loadPack, uN } from '../brume/paquet.js';
import { sfx } from '../audio.js';
import { BOBINES, BOULE, V, alea, construire } from './foudre/decor.js';
import { ecran } from './foudre/ecran.js';
import { son } from './foudre/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); }, vers = (a, b, k) => a + (b - a) * borne(k);
const JAUNE = '#ffd21f', OR = ['#ffd23f', '#fff0a0', '#ff9f2c'], FUMEE = ['#5b5480', '#7a739e', '#443d66'], ROSES = ['#ff5f9e', '#ffc2da', '#ffd93b', '#ffffff'], PLUIE = ['#6fd0ff', '#a8e6ff'];
const CAM = [0, 8.4, 18.2], VISE = [0, 4.2, -1], NUEE = [0, 7.5, -7.6], REVEIL = 1.75, MONTEE = 2.35;
// ---------- Gestes ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); m.lL.rotation.set(0, 0, 0); m.lR.rotation.set(0, 0, 0); m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(-0.95, 0, 0.3); };
const GESTES = {
  attend: (T, i, k) => avec(k < 0.35 ? 'repos' : null, (m) => { raz(m); const w = Math.sin(T * 2.6 + i * 1.7); m.body.position.y = -0.05 * k + w * 0.015; m.body.rotation.set(0.1 + 0.12 * k, 0, w * 0.03); m.head.rotation.set(-0.12, Math.sin(T * 0.9 + i * 2.1) * 0.35 * (1 - k), w * 0.04); m.lL.rotation.set(-0.12 - 0.12 * k, 0, -0.14); m.lR.rotation.set(0.12 + 0.12 * k, 0, 0.14); m.aL.rotation.set(-0.45 - 0.5 * k, 0, -0.35 - 0.2 * k); m.aR.rotation.set(-1.0 - 0.25 * k + w * 0.05, 0, 0.28); }),
  leve: (q) => (m) => { raz(m); const k = borne(q / 0.08), h = Math.sin(borne(q / 0.45) * PI); m.body.position.y = h * 0.28; m.body.rotation.set(-0.12 * k, 0, 0.05 * k); m.head.rotation.set(-0.35 * k, 0, 0); m.aR.rotation.set(-0.95 - 2.0 * k, 0, 0.12); m.aL.rotation.set(-0.2, 0, -0.9 * k - 0.25); m.lL.rotation.set(-0.35 * h, 0, -0.2); m.lR.rotation.set(0.35 * h, 0, 0.2); },
  grille: (T, i) => (m) => { raz(m); const s = Math.sin(T * 75 + i), c = Math.cos(T * 61 + i); m.body.position.set(s * 0.05, 0.08 + c * 0.03, 0); m.body.rotation.set(0, c * 0.08, s * 0.07); m.head.rotation.set(-0.2, c * 0.18, s * 0.12); m.aL.rotation.set(0, 0, -1.75 + c * 0.25); m.aR.rotation.set(0, 0, 1.75 + s * 0.25); m.lL.rotation.set(0, 0, -0.45 + s * 0.1); m.lR.rotation.set(0, 0, 0.45 + c * 0.1); },
  penaud: (T, i) => (m) => { raz(m); m.head.rotation.set(0.42, Math.sin(T * 2 + i) * 0.2, 0); m.body.rotation.x = 0.12; m.aL.rotation.set(-0.15, 0, 0.02); m.aR.rotation.set(-0.35, 0, 0.12); m.lR.rotation.x = Math.max(0, Math.sin(T * 4 + i)) * -0.3; },
  danse: (T, i) => avec('danse', (m) => { raz(m); const w = Math.sin(T * 7 + i * 0.8); m.body.position.y = Math.abs(w) * 0.3; m.body.rotation.y = w * 0.4; m.aL.rotation.set(0, 0, -2.6 + w * 0.35); m.aR.rotation.set(0, 0, 2.6 + w * 0.35); m.lL.rotation.set(0, 0, -0.15 - Math.max(0, w) * 0.25); m.lR.rotation.set(0, 0, 0.15 + Math.max(0, -w) * 0.25); m.head.rotation.z = w * 0.15; }),
  vole: () => (m) => { raz(m); m.aL.rotation.set(0, 0, -2.2); m.aR.rotation.set(0, 0, 2.2); m.lL.rotation.set(-0.7, 0, -0.1); m.lR.rotation.set(0.5, 0, 0.1); },
  fond: (T, i) => (m) => { raz(m); const w = Math.sin(T * 3 + i); m.body.rotation.set(-0.08, w * 0.12, w * 0.09); m.aL.rotation.set(-1.75, 0, 0.62); m.aR.rotation.set(-1.75, 0, -0.62); m.head.rotation.set(-0.15, 0, 0.22 + w * 0.08); m.lR.rotation.set(0.55, 0, 0.05); },
};
let pack = null, decor = null;
export const loadFoudre = async () => { pack ??= await loadPack('foudre'); };
export const foudreReady = () => !!pack;

export function buildFoudre(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [], at = V(), un = V(), but = V(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), m4 = new THREE.Matrix4(), ton = new THREE.Color(), gueule = V(), T1 = V(), T2 = V();
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, eveil = false, ronfle = 0, tour = 0, etat = -1, frappe = 9, dore = false, crache = 9, chutes = [], feinte = 9, travers = 9, cible = 0, enfle = 0, tension = 0, nuit = 0, abri = 0, rang = [], regard = [0, 0], cligne = 2, saute = 0, bise = false, coeurs = [];
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai';
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.14, haut = 3.5, vie = 0.9, poids = 15 } = {}) => { for (let i = 0; i < n && bouts.length < 300; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3 * force; bouts.push({ x: px, y: py, z: pz, vx: Math.cos(a) * f, vy: (0.4 + Math.random()) * haut, vz: Math.sin(a) * f, s: taille * (0.5 + Math.random()), t: vie, p: poids, c: cs[Math.floor(Math.random() * cs.length)] }); } };

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; frappe += dt; crache += dt; feinte += dt; travers += dt; saute = Math.max(0, saute - dt);
    if (arrivee >= 0) arrivee = x.t > 0 || x.r > 1 || arrivee > C.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    if (x.g >= 0) { if (fin < 0) { fin = 0; const l = [...world.people.values()].filter((p) => p.goal), max = Math.max(...l.map((p) => vus.get(p.pid)?.score ?? 0)); rang = l.filter((p) => (vus.get(p.pid)?.score ?? 0) === max).map((p) => p.pid); hud.titre(); } fin += dt; }
    if (x.r !== tour) { tour = x.r; for (const v of vus.values()) v.capte = v.faute = null; if (arrivee < 0 && vraie() && fin < 0) { if (x.y === 2) hud.titre('Éclair d’or !', 'Points doublés', 1.5); else if (x.y === 1) hud.titre('Noir complet !', '', 1.3); } }
    if (x.s !== etat) { if (x.s === 2 && x.y === 3 && vraie()) hud.titre('Éclair jumeau !', '', 0.9); etat = x.s; }
    for (const l of world.snap.p) { const v = vus.get(l[0]); if (v) v.score = l[7]; }
  }
  const range = (v) => { v.canne?.removeFromParent(); v.main?.removeFromParent(); v.canne = v.main = null; };
  const vide = () => { for (const v of vus.values()) range(v); vus.clear(); bouts.length = 0; coeurs = []; for (const l of D.leurres) l.visible = false; D.lampe.intensity = 0; D.arcs.debut(); D.arcs.fin(); };
  decor.vide = vide;
  function canne(p, v) { // elle suit la main droite
    const m = p.h.membres; if (!m) return; if (!v.canne) { v.main = new THREE.Object3D(); v.main.position.set(0, -0.42, 0); m.aR.add(v.main); v.canne = new THREE.Mesh(D.geo('canne'), D.M.uni); v.canne.castShadow = true; v.canne.userData.partage = true; p.h.root.add(v.canne); }
    p.h.root.updateWorldMatrix(true, true); v.canne.position.copy(p.h.root.worldToLocal(v.main.getWorldPosition(at))); v.incl += ((v.leve < 0.9 ? 0 : 1) - v.incl) * 0.35; v.canne.rotation.set(0.32 * v.incl, 0, -0.16 * v.incl); v.canne.scale.setScalar(1.12); v.canne.visible = fin < 0.5; v.pointe.set(0, 1.35, 0); v.canne.updateWorldMatrix(true, false); v.canne.localToWorld(v.pointe);
  }

  // ---------- La Nuée ----------
  function nuee(dt) {
    const dort = arrivee >= 0 && arrivee < REVEIL, amour = fin >= 0, g = D.nuee, c = crache < 0.55 ? 1 - crache / 0.55 : 0, n = Math.max(2, rang.length);
    enfle += ((x?.a && !amour && arrivee < 0 ? 1 : 0) - enfle) * Math.min(1, dt * 14); const sursaut = arrivee >= REVEIL && arrivee < REVEIL + 0.5 ? Math.sin((arrivee - REVEIL) / 0.5 * PI) : 0;
    const penche = amour ? Math.sin(borne((fin - 2.5) / 1.3) * PI) : 0; but.set(Math.sin(temps * 0.7) * 0.35, NUEE[1] + Math.sin(temps * 1.3) * 0.22, NUEE[2]); if (dort) but.y -= 0.5; if (amour) but.set(Math.sin(temps * 1.6) * 0.5 * (1 - penche), 5.9 - penche * 0.65, 0.2 + penche * 1.9);
    g.position.lerp(but, amour ? 1 - Math.exp(-dt * 3.2) : 1 - Math.exp(-dt * 6)); const s = (amour ? vers(0.92, 0.74, fin / 1.2) : 0.92), souffle = dort ? Math.sin(temps * 2.6) * 0.05 : Math.sin(temps * 2) * 0.012;
    g.scale.set(s * (1 + enfle * 0.1 + souffle - c * 0.07), s * (1 + enfle * 0.06 - souffle + sursaut * 0.18 + c * 0.05), s * (1 + enfle * 0.1)); g.rotation.set(penche * 0.3 + c * 0.1, 0, amour ? Math.sin(temps * 2.4) * 0.07 : Math.sin(temps * 0.9) * 0.025 + (enfle > 0.3 ? Math.sin(temps * 42) * 0.012 : 0));
    cligne -= dt; if (cligne < -0.14) cligne = 1.4 + Math.random() * 3; const ferme = dort ? 1 : cligne < 0 && !c ? 1 : 0; if (Math.random() < dt * 0.9) regard = [(Math.random() - 0.5) * 0.9, -0.1 - Math.random() * 0.35];
    for (const o of D.yeux) {
      const paup = amour ? -0.75 : ferme ? 1.25 : c ? -0.7 : sursaut ? -0.8 : enfle > 0.3 ? 0.42 : -0.05; o.paupiere.rotation.x += (paup - o.paupiere.rotation.x) * Math.min(1, dt * 22); o.pupille.visible = o.paupiere.rotation.x < 0.75 && (!amour || fin < 0.35); o.coeur.visible = amour && fin >= 0.35; o.coeur.scale.setScalar(0.95 * (1 + Math.max(0, Math.sin(temps * 8)) * 0.16) * borne((fin - 0.35) / 0.25)); o.coeur.position.z = 0.86;
      const px = c ? 0 : regard[0] * 0.55, py = c ? -0.42 : regard[1]; o.pupille.position.x += (px - o.pupille.position.x) * Math.min(1, dt * 9); o.pupille.position.y += (py - o.pupille.position.y) * Math.min(1, dt * 9); o.pupille.position.z = Math.sqrt(Math.max(0.2, 1.0 - o.pupille.position.x ** 2 - o.pupille.position.y ** 2)) - 0.02; o.pupille.rotation.set(-o.pupille.position.y, o.pupille.position.x, 0); o.pupille.scale.setScalar(c || sursaut ? 0.7 : 1);
      const col = amour || dort ? -0.12 : 0.34 + enfle * 0.2; o.sourcil.rotation.z += (o.s * col - o.sourcil.rotation.z) * Math.min(1, dt * 12); o.sourcil.position.y = 1.32 + (amour ? 0.22 : c || sursaut ? 0.25 : -enfle * 0.14);
    }
    const b = D.bouche.scale, bx = dort ? 0.42 + Math.sin(temps * 2.6) * 0.14 : amour ? (penche > 0.3 ? 0.5 : 0.95) : c ? 1.5 : enfle > 0.2 ? 0.34 : sursaut ? 1.2 : 0.72, by = dort ? 0.42 + Math.sin(temps * 2.6) * 0.14 : amour ? (penche > 0.3 ? 0.5 : 0.75) : c ? 1.45 : enfle > 0.2 ? 0.34 : sursaut ? 1.2 : 0.3; b.x += (bx - b.x) * Math.min(1, dt * 24); b.y += (by - b.y) * Math.min(1, dt * 24); b.z = 1;
    g.updateWorldMatrix(true, true); D.bouche.getWorldPosition(gueule);
    if (amour && !bise && fin > 3.15) { bise = true; son('bisou'); for (let i = 0; i < 26; i++) coeurs.push({ x: (Math.random() - 0.5) * n * 1.5, y: 2.2, z: 6.2, vx: (Math.random() - 0.5) * 5, vy: 1.5 + Math.random() * 4, t: 1.8 + Math.random(), s: 0.25 + Math.random() * 0.3, i }); jette(0, 2.4, 6, 24, ROSES, { force: 1.6, taille: 0.16, haut: 4 }); }
  }
  // Leurre : il tombe comme l'éclair, rebondit sur l'antenne et file dans le vide. Le suivant peut tomber avant qu'il ait disparu.
  function leurre(chute, dt) {
    chute.t += dt; const o = D.leurres[chute.k], k = chute.t / C.LEURRE; o.visible = chute.t < C.LEURRE + 1.1; if (!o.visible) return;
    if (k < 1) { const u = k * (0.45 + 0.55 * k); o.position.set(gueule.x + (BOULE.x - gueule.x) * u, vers(gueule.y, BOULE.y + 0.95, u), vers(gueule.z, BOULE.z, u)); o.rotation.set(0, Math.sin(chute.t * 6) * 0.5, chute.sens * chute.t * 2.4); o.scale.setScalar(1.3 * vers(0.35, 1, k / 0.18)); }
    else { if (!chute.tape) { chute.tape = true; son('rebond'); jette(BOULE.x, BOULE.y + 0.4, BOULE.z, 12, OR, { force: 1.2 }); } const a = chute.t - C.LEURRE; o.position.set(chute.sens * a * 5, BOULE.y + 0.95 + a * 6 - a * a * 13, BOULE.z + a * 5.5); o.rotation.z += dt * 9 * chute.sens; o.scale.setScalar(1.3 * borne((1.1 - a) * 4)); }
  }

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 40 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, 1.5 / (monde?.camera.aspect ?? 1.6)), jeu = () => { const w = large(); return [CAM[0], CAM[1] * w, CAM[2] * w, ...VISE]; };

  const arena = {
    id: 'foudre', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 40, cam: CAM, vise: VISE,
    mood: { sun: '#ffe2b8', sunI: 2.8, dir: [-14, 26, 16], sky: '#d6e4ff', ground: '#ffe0c0', hemi: 1.9, env: 0.3, expo: 0.82, bloom: 0, fog: '#b8ece4', near: 60, far: 250, top: '#4a5fe8', low: '#a5f2e6' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = etat = -1; fin = -1; tour = 0; frappe = crache = feinte = travers = 9; chutes = []; enfle = tension = nuit = abri = saute = 0; rang = []; bise = eveil = false; ronfle = 0; arrivee = msg?.lead ? 0 : -1; D.nuee.position.set(...NUEE); hud.titre(); hud.ciel(0, 0); uN.value = 0; },
    quitte(world) { vide(); hud.fin(); for (const p of (world ?? monde)?.people.values() ?? []) { p.pose = null; const r = p.h.root.rotation; r.set(0, r.y, 0); } },
    appui(p) { const v = vus.get(p.pid); if (v && fin < 0 && arrivee < 0 && x?.s !== 3 && v.capte === null && v.faute === null) v.leve = 0; }, // la canne monte tout de suite, sans attendre le serveur
    tient(p, dt) {
      if (monde) suivre(monde, dt); const o = p.h.root; if (!x || !p.goal) { o.visible = false; return; }
      let v = vus.get(p.pid); if (!v) vus.set(p.pid, v = { x: p.goal.x, z: p.goal.z, y: arrivee >= 0 ? -3.2 : C.PIED, n: vus.size, leve: 9, incl: 1, pointe: V(), capte: null, faute: null, score: 0, vert: 0, gagnant: false, d: null, face: p.ang, ne: temps });
      v.leve += dt; let haut = C.PIED + v.score * C.MONTE; if (arrivee >= 0) haut = arrivee < MONTEE + v.n * 0.09 ? -3.2 : C.PIED; v.vert += ((haut - v.y) * 150 - v.vert * 15) * Math.min(dt, 0.03); v.y += v.vert * Math.min(dt, 0.03); if (Math.abs(v.vert) > 40) v.vert = 0; if (arrivee >= 0 && haut > 0 && !v.sorti) { v.sorti = true; son('monte'); jette(v.x, 0.15, v.z, 8, ['#ffffff', '#ffe0b8'], { force: 0.9 }); }
      const heureux = fin >= 0 && rang.includes(p.pid); let px = v.x, py = v.y, pz = v.z, face = p.ang, geste;
      if (heureux) { const i = rang.indexOf(p.pid), k = borne((fin - 0.5 - i * 0.06) / 0.65), e = doux(k); px = vers(v.x, (i - (rang.length - 1) / 2) * Math.min(1.7, 9 / rang.length), e); pz = vers(v.z, 5.5, e); py = vers(v.y, 0, e) + Math.sin(k * PI) * 2.2; face = 0; geste = k > 0 && k < 1 ? GESTES.vole() : fin > 3.1 ? GESTES.fond(temps, i) : GESTES.danse(temps, i); }
      else if (fin >= 0) geste = GESTES.penaud(temps, v.n);
      else if (v.faute !== null) { const f = temps - v.faute; geste = f < 0.75 ? GESTES.grille(temps, v.n) : GESTES.penaud(temps, v.n); if (f < 0.75 && Math.random() < dt * 40) jette(v.x, v.y + 1.2 + Math.random(), v.z + 0.3, 1, FUMEE, { force: 0.5, taille: 0.4, haut: 2, poids: -1, vie: 0.8 }); }
      else if (v.capte !== null && x.s === 3 && temps - v.capte > 0.55) geste = GESTES.danse(temps, v.n); else geste = v.leve < 0.9 ? GESTES.leve(v.leve) : GESTES.attend(temps, v.n, arrivee < 0 ? tension : 0);
      let d = (face - v.face) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; v.face += d * Math.min(1, dt * 12); o.visible = v.y > -2.4; o.scale.setScalar(1); o.position.set(px, py, pz); o.rotation.set(0, v.face, 0); p.pose = geste; canne(p, v);
    },
    fx([kind, fx, fz, a, b], world) {
      const v = vus.get(a), moi = mien(a), tape = (k) => { world.shake = Math.max(world.shake, k); };
      if (kind === 'eclair') { son(a ? 'or' : 'eclair'); crache = frappe = 0; dore = !!a; tape(a ? 0.5 : 0.35); jette(BOULE.x, BOULE.y, BOULE.z, a ? 40 : 24, OR, { force: 2, taille: 0.17, haut: 5 }); }
      else if (kind === 'leurre') { crache = 0; if (a < OBJETS) { son('leurre'); chutes = chutes.filter((c) => c.k !== a); chutes.push({ k: a, t: 0, sens: Math.random() < 0.5 ? -1 : 1, tape: false }); } else if (a === FLASH) { son('flash'); feinte = 0; tape(0.2); } else if (a === ROSE) { son('rose'); travers = 0; cible = Math.random() < 0.5 ? 0 : 1; const s = BOBINES[cible]; jette(s.x, s.y, s.z, 14, ROSES, { force: 1.4, haut: 3 }); } }
      else if (kind === 'rien') { son('rien'); crache = 0.25; jette(gueule.x, gueule.y, gueule.z + 0.4, 8, ['#ffffff', '#cfc8ff'], { force: 0.8, taille: 0.35, haut: 1.4, poids: -1 }); }
      else if (kind === 'capte') { if (v) { v.capte = temps; if (v.leve > 0.5) v.leve = 0; jette(v.pointe.x, v.pointe.y, v.pointe.z, b ? 7 : 16, OR, { force: 1.2, taille: 0.13, haut: 3 }); } if (moi || !b) son('capte'); if (!b) saute = 1.2; }
      else if (kind === 'faute') { if (v) { v.faute = temps; v.leve = 9; } const p = world.people.get(a); jette(fx, (v?.y ?? 1) + 1.4, fz, 12, [...FUMEE, '#ffd23f'], { force: 1.2, taille: 0.3, haut: 2.5, poids: 2 }); if (moi) { son('faute'); tape(0.25); } if (p) p.cheer = false; }
      else if (kind === 'fin') { son('amour'); sfx('or'); if (vraie()) hud.titre('Coup de foudre !', rang.length > 1 ? 'La Nuée est amoureuse des vainqueurs' : 'La Nuée est amoureuse du vainqueur', 4.6, 'pied'); } else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const w = large(); if (fin >= 0) return plan(entre(jeu(), [Math.sin(fin * 0.4) * 1.1, 4.4, 17.6 * w, 0, 2.75, 2], (fin - 0.2) / 1.2)); if (arrivee < 0) return null;
      const a = arrivee, pres = [-3.4 + a * 0.7, 6.6, 6.4, 0, 7.6, -7]; return plan(entre(pres, jeu(), (a - 2.15) / 1.6));
    },
    update(_, dt, people, world) {
      monde = world; suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; const actif = fin < 0 && arrivee < 0, cam = world.camera, gr = Math.floor(temps * 22);
      if (arrivee >= 0) { ronfle -= dt; if (arrivee < REVEIL - 0.6 && ronfle <= 0) { ronfle = 1.5; son('ronfle'); } if (!eveil && arrivee >= REVEIL) { eveil = true; son('reveil'); world.shake = Math.max(world.shake, 0.25); jette(0, 8, -4, 22, OR, { force: 2, taille: 0.2, haut: 4 }); } }
      if (x.a && enfle < 0.05 && actif) { enfle = 0.06; son('gonfle'); } tension += ((x.a ? 1 : x.s === 0 ? 0.35 : 0) - tension) * Math.min(1, dt * 10); nuee(dt); for (const c of chutes) leurre(c, dt); chutes = chutes.filter((c) => D.leurres[c.k].visible);
      const faux = Math.min(feinte, travers + 0.15), flash = Math.max(frappe < 0.5 ? (1 - frappe / 0.5) ** 1.6 : 0, faux < 0.4 ? (1 - faux / 0.4) ** 1.6 : 0), dor = dore && frappe < 0.5, noirs = actif && x.y === 1 && x.s < 2 ? 1 : 0; nuit += (noirs - nuit) * Math.min(1, dt * (noirs ? 4 : 30)); hud.ciel(nuit * 0.93, flash * (dor ? 0.55 : 0.42)); D.lampe.intensity = flash * 420; D.lampe.color.set(travers < 0.4 ? '#ff8fc4' : dor ? '#ffb52e' : '#fff2b0'); abri += ((actif && (x.s === 1 || x.s === 2 || x.a) ? 1 : 0) - abri) * Math.min(1, dt * 12);
      D.anime(temps, dt, fin >= 0 ? 1 : saute > 0 ? 0.7 : 0.06, abri, fin >= 0 ? 0.6 : borne(0.12 + tension * 0.35 + flash * 0.6));
      // Arcs électriques : la foudre, ceux qui l'ont captée, les fautifs, les bobines
      D.arcs.debut(); if (frappe < 0.42) { const l = (1 - frappe / 0.42) ** 0.5; D.arcs.trace(gueule, BOULE, (dore ? 0.8 : 0.62) * l, 1.0, dore ? '#ff9a1f' : JAUNE, gr >> 1, cam); for (let i = 0; i < 2; i++) { T1.copy(gueule).lerp(BOULE, 0.35 + i * 0.22); T2.copy(T1).add(at.set((i ? -1 : 1) * 2.6, -1.6, 0.5)); D.arcs.trace(T1, T2, 0.2 * l, 0.5, dore ? '#ff9a1f' : JAUNE, (gr >> 1) + 20 + i, cam); } }
      if (travers < 0.34) D.arcs.trace(gueule, BOBINES[cible], 0.5 * (1 - travers / 0.34) ** 0.5, 0.9, '#ff4fa3', gr >> 1, cam);
      for (const [pid, v] of vus) { const p = people.get(pid); if (!p?.goal) continue; const c = v.capte === null ? 9 : temps - v.capte; if (c < 0.6) D.arcs.trace(BOULE, v.pointe, 0.2 * (1 - c / 0.6) + 0.05, 0.4, COLORS[p.color], gr + v.n * 7, cam); const f = v.faute === null ? 9 : temps - v.faute; if (f < 0.55) { const s = BOBINES[v.x < 0 ? 0 : 1]; D.arcs.trace(s, at.set(v.x, v.y + 1.9, v.z), 0.17, 0.55, '#c07bff', gr + v.n * 5, cam); } }
      const tique = (arrivee > REVEIL - 0.45 && arrivee < REVEIL + 0.15) || (actif && alea(Math.floor(temps * 1.4), 3) < 0.4 && (temps * 1.4) % 1 < 0.35); if (tique) { const s = BOBINES[Math.floor(temps * 1.4) % 2]; if (arrivee >= 0) for (const q of BOBINES) D.arcs.trace(q, at.set(q.x * 0.55, 7.4, -7), 0.2, 0.6, '#5fd8ff', gr, cam); else D.arcs.trace(s, at.set(s.x * (0.72 + alea(gr, 2) * 0.12), 7.6, -6.6), 0.1, 0.35, '#5fd8ff', gr, cam); }
      if (fin > 1.2 && fin < 5) for (const [i, pid] of rang.entries()) if ((temps * 1.7 + i * 0.37) % 1 < 0.22 && i < 5) { const v = vus.get(pid), r = people.get(pid)?.h.root.position; if (v && r) D.arcs.trace(at.set(r.x - 0.75, r.y + 0.2, r.z - 0.2), T1.set(r.x + 0.75, r.y + 2.3, r.z - 0.2), 0.08, 0.3, JAUNE, gr + i, cam); }
      D.arcs.fin();
      // Socles, cercles et écrans
      let k = 0, nn = 0; for (const [pid, v] of vus) {
        const p = people.get(pid); if (!p?.goal || k >= 8) continue; const e = D.ecrans[k], y = v.y; D.socles.setMatrixAt(k, m4.compose(at.set(v.x, y, v.z), q.identity(), un.set(1, 1, 1))); D.cercles.setMatrixAt(k, m4.compose(at.set(v.x, y + 0.01, v.z), q, un.setScalar(mien(pid) ? 1.08 : 1))); D.cercles.setColorAt(k, ton.set(COLORS[p.color])); D.trappes.setMatrixAt(k, m4.compose(at.set(v.x, 0, v.z), q, un.setScalar(1)));
        e.m.visible = true; e.m.position.set(v.x, y - 0.42, v.z + 1.095); const r = x.m.find((l) => l[0] === pid); if (v.faute !== null && x.s < 4) D.ecris(k, '−1', 'trop tôt', '#e8455f'); else if (r?.[2] && x.s < 4) D.ecris(k, `+${r[2]}`, `${(r[1] / 1000).toFixed(2).replace('.', ',')} s`, r[2] >= C.POINTS[0] * (x.y === 2 ? C.OR : 1) ? '#e08a00' : '#2a9d6a'); else D.ecris(k, `${v.score}`, '', mien(pid) ? '#3b2f8f' : '#57508f');
        if ((fin > 0.6 && !rang.includes(pid)) || (fin < 0 && v.faute !== null && temps - v.faute > 0.7)) { const s = Math.min(1, fin >= 0 ? (fin - 0.6) * 4 : (temps - v.faute - 0.7) * 5); D.nuelles.setMatrixAt(nn++, m4.compose(at.set(v.x + Math.sin(temps * 1.7 + k) * 0.1, y + 2.85, v.z), q, un.setScalar(s * 0.95))); if (Math.random() < dt * 16 && bouts.length < 260) bouts.push({ x: v.x + (Math.random() - 0.5) * 0.9, y: y + 2.6, z: v.z + (Math.random() - 0.5) * 0.5, vx: 0, vy: -3, vz: 0, s: 0.09, t: 0.42, p: 8, c: PLUIE[k % 2] }); }
        k++;
      }
      for (let i = k; i < 8; i++) D.ecrans[i].m.visible = false; for (const m of [D.socles, D.cercles, D.trappes]) { m.count = k; m.instanceMatrix.needsUpdate = true; } if (D.cercles.instanceColor) D.cercles.instanceColor.needsUpdate = true; D.nuelles.count = nn; D.nuelles.instanceMatrix.needsUpdate = true;
      // Pluie de cœurs et confettis
      if (fin > 0.8 && coeurs.length < 34 && Math.random() < dt * 12) coeurs.push({ x: (Math.random() - 0.5) * 15, y: 9.5, z: 2 + Math.random() * 5, vx: 0, vy: -1.6, t: 4, s: 0.22 + Math.random() * 0.25, i: Math.random() * 9 }); let nc = 0; coeurs = coeurs.filter((c) => (c.t -= dt) > 0); for (const c of coeurs) { c.vy += (-1.7 - c.vy) * Math.min(1, dt * 2.5); c.vx *= Math.exp(-dt * 1.5); c.x += (c.vx + Math.sin(temps * 2 + c.i) * 0.5) * dt; c.y += c.vy * dt; if (nc < 60) D.coeurs.setMatrixAt(nc++, m4.compose(at.set(c.x, c.y, c.z), q.setFromEuler(e3.set(0, Math.sin(temps * 2 + c.i) * 0.6, Math.sin(temps * 1.6 + c.i) * 0.25)), un.setScalar(c.s * Math.min(1, c.t * 4)))); } q.identity(); D.coeurs.count = nc; D.coeurs.instanceMatrix.needsUpdate = true;
      if (actif && x.y === 2 && x.s < 2 && Math.random() < dt * 26) jette(gueule.x + (Math.random() - 0.5) * 9, gueule.y + Math.random() * 3 - 1, gueule.z, 1, OR, { force: 0.3, taille: 0.2, haut: 0.4, poids: 3, vie: 1.2 });
      let nm = 0; for (let i = bouts.length - 1; i >= 0; i--) { const b = bouts[i]; if ((b.t -= dt) <= 0) { bouts.splice(i, 1); continue; } b.vy -= b.p * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < 0.07 && Math.hypot(b.x, b.z) < 11) { b.y = 0.07; b.vy = Math.abs(b.vy) * 0.35; b.vx *= 0.6; b.vz *= 0.6; } D.eclats.setMatrixAt(nm, m4.compose(at.set(b.x, b.y, b.z), q, un.setScalar(b.s * Math.min(1, b.t * 4)))); D.eclats.setColorAt(nm++, ton.set(b.c)); }
      D.eclats.count = nm; D.eclats.instanceMatrix.needsUpdate = D.eclats.instanceColor.needsUpdate = true;
    },
    // Texte sous le chrono.
    info() { if (!x || fin >= 0) return ''; return x.s === 3 ? (x.r < ECLAIRS.length ? 'Prépare-toi…' : 'Dernier éclair passé') : x.y === 2 ? 'Éclair d’or : compte double' : 'Attends l’éclair jaune !'; },
    get arrive() { return arrivee >= 0; },
  };
  return arena;
}
