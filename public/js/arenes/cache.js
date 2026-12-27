// Arène de Cache-cache à la ferme (blender/cache.py) : on se cache pendant que le rideau du chercheur est fermé, puis il a 3 chances.
import { avec } from '../brume/capture.js';
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { CACHE as K, CACHER, COURSE, RIDEAU, CHERCHER, FOUILLE, FIN, CACHETTES, CHERCHEUR } from '/shared/cache.js';
import { loadPack, packMaterials, packMeshes, uN } from '../brume/paquet.js';
import { sfx } from '../audio.js';
import { pastille } from './bousculade.js';
import { ecran } from './cache/ecran.js';
import { sons } from './cache/sons.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, doux = (a, b, v) => { const k = borne((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const GROS = 1.25, FESTIF = ['#ff5a7a', '#ffce3a', '#5cc9f0', '#8fe05a', '#c48aff'], ECLATS = ['#ffd768', '#bfe4ff', '#7fdcff', '#fff6e6', '#dca066'];
const relief = (x, z) => (3.4 + 1.6 * Math.sin(x * 0.11 + 1) + 0.9 * Math.sin(x * 0.23 + z * 0.05)) * doux(17, 46, -z) + 4.5 * doux(46, 80, -z) + 1.4 * doux(24, 44, Math.abs(x));
let pack = null, decor = null;
export const loadCache = async () => { pack ??= await loadPack('cache'); };
export const cacheReady = () => !!pack;

// ---------- Poses ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.body.scale.setScalar(1); m.head.rotation.set(0, 0, 0); m.aL.rotation.set(0, 0, -0.2); m.aR.rotation.set(0, 0, 0.2); m.lL.rotation.set(0, 0, 0); m.lR.rotation.set(0, 0, 0); m.aL.scale.setScalar(1); m.aR.scale.setScalar(1); m.aL.position.z = m.aR.position.z = 0; };
const POSES = {
  attend: (T, i) => avec('repos', (m) => { raz(m); const w = Math.sin(T * 3 + i * 1.7); m.body.position.y = Math.abs(w) * 0.05; m.body.rotation.y = w * 0.12; m.head.rotation.set(0, Math.sin(T * 1.3 + i * 2) * 0.55, 0); m.aL.rotation.x = w * 0.25; m.aR.rotation.x = -w * 0.25; }),
  compte: (T) => (m) => { raz(m); const b = Math.max(0, Math.sin(T * Math.PI * 2)) * 0.05; m.body.position.y = b; m.head.rotation.set(0.18 + b, 0, Math.sin(T * 1.6) * 0.06); m.aL.rotation.set(-2.5, 0, 0.2); m.aR.rotation.set(-2.5, 0, -0.2); m.aL.position.z = m.aR.position.z = 0.14; m.aL.scale.y = m.aR.scale.y = 1.4; }, // les mains sur les yeux
  court: (T, i) => avec('course', (m) => { raz(m); const s = Math.sin(T * 17 + i); m.body.position.y = Math.abs(Math.cos(T * 17 + i)) * 0.12; m.body.rotation.x = 0.22; m.lL.rotation.x = s; m.lR.rotation.x = -s; m.aL.rotation.set(-s * 1.2, 0, -0.25); m.aR.rotation.set(s * 1.2, 0, 0.25); }),
  plonge: (T, i) => (m) => { raz(m); const w = Math.sin(T * 22 + i); m.aL.rotation.set(0, 0, -2.6 + w * 0.2); m.aR.rotation.set(0, 0, 2.6 - w * 0.2); m.lL.rotation.x = -0.7 + w * 0.3; m.lR.rotation.x = 0.5 - w * 0.3; },
  ecoute: (T) => (m) => { raz(m); const w = Math.sin(T * 1.7); m.body.rotation.y = w * 0.35; m.head.rotation.set(0.05, w * 0.4, 0.12); m.aL.rotation.set(-0.2, 0, -0.95); m.aR.rotation.set(-2.2, 0, -0.35); },
  ouvre: (T, k) => (m) => { raz(m); m.body.rotation.x = 0.2 - k * 0.45; m.aL.rotation.set(-1.4 - k * 1.3, 0, 0.1); m.aR.rotation.set(-1.4 - k * 1.3, 0, -0.1); m.head.rotation.x = -k * 0.15; },
  montre: (T) => (m) => { raz(m); m.body.position.y = Math.abs(Math.sin(T * 8)) * 0.16; m.aR.rotation.set(-1.5, 0, 0.1); m.aL.rotation.set(0, 0, -0.95); m.head.rotation.z = Math.sin(T * 8) * 0.1; },
  bof: (T) => (m) => { raz(m); const w = Math.sin(T * 5) * 0.08; m.aL.rotation.set(-0.5, 0, -0.95 - w); m.aR.rotation.set(-0.5, 0, 0.95 + w); m.head.rotation.set(0.1, Math.sin(T * 4) * 0.45, 0.12); },
  penaud: (T, i) => (m) => { raz(m); m.head.rotation.set(0.42, Math.sin(T * 2 + i) * 0.2, 0); m.body.rotation.x = 0.1; m.aL.rotation.set(-0.15, 0, 0.02); m.aR.rotation.set(-0.15, 0, -0.02); m.lR.rotation.x = Math.max(0, Math.sin(T * 4 + i)) * -0.35; },
  danse: (T, i) => avec('danse', (m) => { raz(m); const w = Math.sin(T * 7 + i * 0.8); m.body.position.y = Math.abs(w) * 0.32; m.body.rotation.y = w * 0.4; m.aL.rotation.set(0, 0, -2.6 + w * 0.35); m.aR.rotation.set(0, 0, 2.6 + w * 0.35); m.lL.rotation.set(0, 0, -0.15 - Math.max(0, w) * 0.25); m.lR.rotation.set(0, 0, 0.15 + Math.max(0, -w) * 0.25); m.head.rotation.z = w * 0.15; }),
  assis: (T) => (m) => { raz(m); m.body.position.y = -0.4; m.lL.rotation.set(-1.45, 0, -0.3); m.lR.rotation.set(-1.45, 0, 0.3); m.aL.rotation.set(-0.9, 0, 0.35); m.aR.rotation.set(-0.9, 0, -0.35); m.head.rotation.set(0.4, Math.sin(T * 3) * 0.35, 0); m.body.rotation.x = 0.15; },
};

function build(renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), model = (n, ombre = true) => { const g = packMeshes(pack.filter((p) => p.name === n), M); g.traverse((o) => { o.castShadow = ombre && o.castShadow; }); return g; };
  const pose = (n, x, z, ry = 0, s = 1, y = null, dans = root) => { const g = model(n, Math.hypot(x, z) < 26); g.position.set(x, y ?? relief(x, z), z); g.rotation.y = ry; g.scale.setScalar(s); dans.add(g); return g; };
  root.add(model('sol', false));
  // Les cinq cachettes, chacune avec sa partie qui s'ouvre.
  const lieux = CACHETTES.map(({ id, x, z }) => { const g = new THREE.Group(), corps = new THREE.Group(); corps.add(model(id)); g.add(corps); g.position.set(x, 0, z); g.rotation.y = -x * 0.045; root.add(g); return { g, corps, ouvert: 0, vit: 0, remue: 9, clou: null }; });
  const mobile = (i, n, p) => { const h = new THREE.Group(); h.add(model(n)); h.position.set(...p); lieux[i].corps.add(h); lieux[i].clou = h; };
  mobile(1, 'porte', [-0.97, 0.12, 1.16]); mobile(2, 'seau', [0, 2.15, 0]); mobile(3, 'toit', [0, 2.75, -1.3]); mobile(4, 'couvercle', [0, 2.52, 0]);
  // La ferme autour.
  pose('grange', -13, -17.5, 0.42, 1.15); pose('silo', -21.5, -18, 0, 1.15); pose('tracteur', -4.6, -13.6, -0.75, 1.05); pose('mare', 9, -14, 0.1); pose('moulin', 20.5, -21, -0.45, 1.05);
  const ailes = pose('ailes', 0, 0, 0, 1, 0); ailes.position.set(20.5, relief(20.5, -21) + 6.8, -21).add(V(0, 0, 3).applyAxisAngle(V(0, 1, 0), -0.45)); ailes.rotation.y = -0.45;
  for (const [x, z, s] of [[-17, -4, 1], [17.5, -6, 1.1], [15.5, -11.5, 0.85], [-27, -12, 1.3], [28, -14, 1.35], [3.5, -21, 1.1], [-3, -25, 1.2], [32, -30, 1.6], [-33, -30, 1.6], [12, -32, 1.4], [-18, 5, 0.85], [18.5, 4, 0.9]]) pose('arbre', x, z, x * 1.7, s);
  for (const [x, z, ry] of [[1.5, -17.5, 1.1], [14.5, -19, 0.4], [-8, -22, 2.2], [25, -20, 0.9], [-12.6, 4.6, 0.7]]) pose('botte', x, z, ry);
  for (const [x, z, ry] of [[-13.4, 2.4, 1.2], [13.2, 3.2, -1.1], [2.9, -10.6, 0.2]]) pose('ballot', x, z, ry); pose('ballot', 3.1, -10.6, -0.15, 0.95, 0.8);
  for (let i = 0; i < 9; i++) pose('tournesol', 12.2 + (i % 3) * 1.05, -6.6 - Math.floor(i / 3) * 1.1, -0.25 + (i % 2) * 0.2, 0.95 + (i % 4) * 0.08);
  for (let i = -4; i <= 4; i++) if (Math.abs(i) !== 1) pose('barriere', i * 3.25, -9.6 - Math.abs(i) * -0.35, i * -0.1);
  const vaches = [[8.5, -18.5, -0.7], [-0.5, -14.5, 0.5], [16, -15.5, -1.2]].map(([x, z, ry]) => pose('vache', x, z, ry, 1.05));
  const nuages = [[-38, 25, -70, 2], [6, 30, -85, 2.4], [45, 24, -72, 1.9], [-75, 28, -80, 2.4], [80, 31, -85, 2.6]].map(([x, y, z, s]) => pose('nuage', x, z, 0, s, y)); for (const n of nuages) n.traverse((o) => { o.castShadow = false; });
  const poules = Array.from({ length: 6 }, (_, i) => pose('poule', 0, 0, 0, i === 5 ? 1.15 : 1, 0));
  // Cercle au sol des cachettes à choisir, flèche au-dessus, et boules de couleur pour ceux qui s'y trouvent.
  const cercles = CACHETTES.map((c) => { const m = new THREE.Mesh(new THREE.RingGeometry(c.r + 0.35, c.r + 0.68, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false })); m.position.set(c.x, 0.09, c.z); root.add(m); return m; });
  const pointe = new THREE.LatheGeometry([[0, -0.75], [0.12, -0.7], [0.72, 0.3], [0.7, 0.45], [0.55, 0.5], [0, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)), 28), fleche = () => { const m = new THREE.Mesh(pointe, new THREE.MeshStandardMaterial({ roughness: 0.35, emissiveIntensity: 0.45 })); root.add(m); return m; }, fleches = Array.from({ length: 8 }, fleche);
  const cibles = CACHETTES.map((c, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(c.r + 0.3, c.r + 0.5, 4.6, 10), new THREE.MeshBasicMaterial()); m.position.set(c.x, 2.1, c.z); m.updateMatrixWorld(); m.userData.n = i; return m; });
  root.traverse((o) => { o.userData.partage = true; }); return { root, lieux, ailes, vaches, nuages, poules, cercles, fleches, cibles };
}

export function buildCache(renderer) {
  decor ??= build(renderer); const D = decor, root = new THREE.Group(); root.add(D.root); const A = ecran(), rayon = new THREE.Raycaster(), souris = new THREE.Vector2();
  const vue = { eye: V(0, 11, 18), look: V(0, 1, -1.6), fov: 42 }, corps = new Map(), anneaux = new Map(), choix = new Map(), curseur = new Map();
  let monde = null, x = null, vu = null, t = 0, T = 0, s = -1, image = -1, arrivee = -1, ouverte = -1, trouvailles = [], survol = -1, dejaOuvert = false, fige = null, poule = 9;
  const qui = (pid) => monde?.people.get(pid), nom = (pid) => qui(pid)?.name ?? '', css = (pid) => COLORS[(qui(pid)?.color ?? 0) % 8], mien = (pid) => !!monde?.mine?.has(pid);
  const chasseur = () => mien(x.S), locaux = () => x.c.map((c) => c[0]).filter(mien), mixte = () => chasseur() && locaux().length > 0; // mixte : le chercheur et des joueurs à cacher devant le même écran
  const occupants = (n) => x.c.filter((c) => c[1] === n), dehors = (i, j, m) => { const c = CACHETTES[i], r = m > 4 ? Math.ceil(m / 2) : m, k = j < r ? j : j - r, l = j < r ? r : m - r; return V(borne(c.x + (k - (l - 1) / 2) * 1.35, -12.5, 12.5), 0, c.z + 3.6 - (j < r ? 0 : 1.1)); };
  const nid = (i) => V(CACHETTES[i].x, CACHETTES[i].fond, CACHETTES[i].z), rideauFerme = () => chasseur() && (arrivee >= 0 ? doux(4.3, 5, arrivee) : s <= COURSE ? 1 : s === RIDEAU ? 1 - doux(0.1, 1.15, t) : 0);
  const confettis = (p, n = 16, f = 1, cols = FESTIF) => { for (const c of cols) monde.burst(p, c, Math.ceil(n / cols.length), f); };

  // ---------- Le temps, une fois par image ----------
  function suivre(dt) {
    if (!monde || image === monde.time) return; image = monde.time; T += dt; const neuf = monde.snap?.x; if (!neuf) return; if (fige) { x = { ...neuf, ...fige.x }; if (x.s !== s) entrer(x.s); t = fige.t ?? t; return; }
    if (neuf !== vu) { vu = neuf; x = neuf; if (x.s !== s) { entrer(x.s); t = x.T; } else if (Math.abs(t - x.T) > 0.25 && x.s !== FIN) t = x.T; }
    t = x.s === FIN ? t + dt : Math.min(t + dt, x.T + 0.25);
  }
  function entrer(n) {
    s = n; dejaOuvert = false; for (const c of corps.values()) c.de = c.p.clone();
    if (n === COURSE) sfx('go');
    if (n === RIDEAU && chasseur()) sons.rideau();
    if (n === FOUILLE) { ouverte = x.e.at(-1); trouvailles = occupants(ouverte).map((c) => c[0]); }
    if (n === FIN) ouverte = -1;
  }

  // ---------- Personnages ----------
  const moi = (p) => { let c = corps.get(p.pid); if (!c) corps.set(p.pid, c = { p: p.goal.clone(), de: p.goal.clone(), ry: 0, vu: true }); return c; };
  function placer(p, c, pos, ry, pose, visible = true) { c.p.copy(pos); let d = (ry - c.ry) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; c.ry += d * 0.25; c.vu = visible; const o = p.h.root; o.visible = visible; o.position.copy(pos); o.rotation.set(0, c.ry, 0); o.scale.setScalar(GROS); p.pose = p.h.membres ? pose : null; }
  const vers = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), banc = (i) => V(-9.4 + (i % 4) * 1.35, 0, 5.1 - Math.floor(i / 4) * 1.3);
  function trajet(p, c, i, but, k, ry) { const pos = V().lerpVectors(c.de, but, k); return placer(p, c, pos, k < 1 && c.de.distanceTo(but) > 0.4 ? vers(c.de, but) : ry, k < 1 && c.de.distanceTo(but) > 0.4 ? POSES.court(T, i) : null); }
  function cache(p, i, c) {
    const [, n, pris] = x.c[i], lieu = CACHETTES[n], rang = x.c.filter((q) => q[2]).findIndex((q) => q[0] === p.pid);
    if (arrivee >= 0) { const m = x.c.length, a = (i + 0.5) / m * Math.PI * 1.5 + Math.PI * 1.25 + Math.PI, r = 2.7, k = doux(3.6, 4.6, arrivee), cx = V(Math.sin(a) * r, 0, 1.6 + Math.cos(a) * r); return placer(p, c, cx.lerp(p.goal, k), k > 0.02 && k < 1 ? 0 : k ? 0 : vers(cx, { x: 0, z: 1.6 }), k > 0 && k < 1 ? POSES.court(T, i) : POSES.attend(T, i)); }
    if (s === CACHER) return placer(p, c, p.goal, mien(p.pid) && (choix.get(p.pid) ?? -1) >= 0 ? vers(p.goal, CACHETTES[choix.get(p.pid)]) : 0, POSES.attend(T, i));
    if (s === COURSE) {
      const d = i * 0.06, k = doux(d, 1.05 + d, t), b = V(lieu.x * 0.86, 0, lieu.z + lieu.r + 0.9); if (k < 1) return placer(p, c, V().lerpVectors(p.goal, b, k), vers(p.goal, b), POSES.court(T, i));
      const u = borne((t - 1.05 - d) / 0.42), f = nid(n), pos = V().lerpVectors(b, f, u); pos.y = u < 0.5 ? mix(0, lieu.haut, Math.sin(u * Math.PI)) : mix(f.y, lieu.haut, Math.sin(u * Math.PI)); if (u >= 1 && c.vu) { monde.burst(V(lieu.x, lieu.haut, lieu.z), ECLATS[n], 8, 0.6); sfx(n === 2 ? 'plouf' : 'pose'); } return placer(p, c, pos, vers(b, f), n === 1 ? POSES.court(T, i) : POSES.plonge(T, i), u < 1);
    }
    if (s === FOUILLE && trouvailles.includes(p.pid)) { // il jaillit de sa cachette
      const j = trouvailles.indexOf(p.pid), u = borne((t - K.OUVRE - 0.08 - j * 0.07) / 0.55), a = nid(n), b = dehors(n, j, trouvailles.length), pos = V().lerpVectors(a, b, u); pos.y = mix(a.y, 0, u) + Math.sin(u * Math.PI) * lieu.haut * 1.15; return placer(p, c, pos, 0, u < 1 ? POSES.plonge(T, i) : POSES.penaud(T, i), u > 0);
    }
    if (s === FIN) {
      const m = x.c.length, r = m > 4 ? Math.ceil(m / 2) : m, k = i < r ? i : i - r, l = i < r ? r : m - r;
      if (x.g) { const b = V((k - (l - 1) / 2) * 1.9, 0, -0.6 - (i < r ? 0 : 1.5)); trajet(p, c, i, b, doux(0, 0.9, t), 0); if (t >= 0.9 && p.pose === null) p.pose = p.h.membres ? POSES.penaud(T, i) : null; return; }
      const b = V((k - (l - 1) / 2) * 2, 0, 0.4 - (i < r ? 0 : 1.6)); if (pris) { trajet(p, c, i, b, doux(0.6, 1.8, t), 0); if (!p.pose) p.pose = p.h.membres ? POSES.danse(T, i) : null; return; }
      const u = borne((t - 0.35 - i * 0.09) / 0.7), a = nid(n), q = V(lieu.x * 0.8, 0, lieu.z + 3), w = doux(1.1 + i * 0.09, 2.1 + i * 0.09, t); if (u < 1) { const pos = V().lerpVectors(a, q, u); pos.y = mix(a.y, 0, u) + Math.sin(u * Math.PI) * (lieu.haut + 1); return placer(p, c, pos, 0, POSES.plonge(T, i), u > 0); }
      return placer(p, c, q.clone().lerp(b, w), w < 1 && w > 0 ? vers(q, b) : 0, w < 1 && w > 0 ? POSES.court(T, i) : POSES.danse(T, i));
    }
    if (rang >= 0) { trajet(p, c, i, banc(rang), doux(0, 0.9, t), 0.5); if (!p.pose) p.pose = p.h.membres ? POSES.penaud(T, i) : null; return; }
    return placer(p, c, nid(n), 0, null, false);
  }
  function chercheur(p, c) {
    const base = V(CHERCHEUR[0], 0, CHERCHEUR[1]);
    if (arrivee >= 0) { const k = doux(3.4, 4.3, arrivee), a = V(0, 0, 1.6); return placer(p, c, a.lerp(base, k), 0, k > 0 && k < 1 ? POSES.court(T, 0) : k ? POSES.compte(T) : POSES.danse(T, 0)); }
    if (s <= COURSE) return placer(p, c, base, 0, POSES.compte(T));
    if (s === RIDEAU) return placer(p, c, base, Math.PI * doux(0.2, 0.7, t), POSES.ecoute(T));
    if (s === CHERCHER) { const b = V(0, 0, 3.6), k = doux(0, 0.9, t); trajet(p, c, 0, b, k, Math.PI); if (!p.pose) p.pose = p.h.membres ? POSES.ecoute(T) : null; return; }
    if (s === FOUILLE) { // il court jusqu'à la cachette, l'ouvre, puis s'écarte
      const l = CACHETTES[ouverte], cote = l.x > 0 ? -1 : 1, b = V(l.x + cote * 1.2, 0, l.z + l.r + 0.8), w = 1.6 + Math.min(4, trouvailles.length) * 0.68, q = V(l.x + cote * w, 0, l.z + 3.1), k = borne(t / 1), z = trouvailles.length ? doux(K.OUVRE, K.OUVRE + 0.45, t) : 0;
      if (k < 1) return placer(p, c, V().lerpVectors(c.de, b, k), vers(c.de, b), POSES.court(T, 0)); if (t < K.OUVRE + 0.15) return placer(p, c, b, vers(b, l), POSES.ouvre(T, doux(1.02, K.OUVRE + 0.1, t)));
      return placer(p, c, b.lerp(q, z), trouvailles.length ? -cote * 0.9 : 0, trouvailles.length ? POSES.montre(T) : POSES.bof(T));
    }
    const b = V(0, 0, 3.4); trajet(p, c, 0, b, doux(0, 0.8, t), 0); if (!p.pose) p.pose = p.h.membres ? (x.g ? POSES.danse(T, 0) : POSES.assis(T)) : null;
  }

  // ---------- Décor vivant ----------
  function cachettes(dt) {
    const enCourse = s === COURSE && t > 0.35 && t < 1.72, fin = s === FIN && !x.g && arrivee < 0;
    D.lieux.forEach((l, i) => {
      const plein = occupants(i).length > 0, but = arrivee >= 0 ? 0 : (enCourse && plein) || (s === FOUILLE && i === ouverte && t >= K.OUVRE) || (s > COURSE && x.e.includes(i) && !(s === FOUILLE && i === ouverte)) || (fin && t > 0.3) ? 1 : 0;
      l.vit += ((but - l.ouvert) * 170 - l.vit * 15) * dt; l.ouvert += l.vit * dt; l.remue += dt; const o = l.ouvert, r = l.remue < 0.6 ? (1 - l.remue / 0.6) * Math.sin(l.remue * 48) : 0, h = survol === i && arrivee < 0 ? Math.sin(T * 9) * 0.02 + 0.03 : 0;
      l.corps.rotation.z = r * 0.075; l.corps.position.x = r * 0.05; l.corps.scale.set(1 + h - r * 0.02, 1 + h + Math.abs(r) * 0.04, 1 + h);
      if (i === 0) l.corps.scale.y *= 1 - o * 0.3; if (i === 0) { l.corps.scale.x *= 1 + o * 0.08; l.corps.scale.z *= 1 + o * 0.08; }
      if (i === 1) l.clou.rotation.y = -o * 1.9; if (i === 3) l.clou.rotation.x = -o * 1.25;
      if (i === 2) { l.clou.position.set(mix(0, 2.3, o), mix(2.15, 0.02, o) + Math.sin(borne(o) * Math.PI) * 1.4, mix(0, 1.5, o)); l.clou.rotation.z = Math.sin(T * 2) * 0.06 * (1 - o) + r * 0.6; }
      if (i === 4) { l.clou.position.set(mix(0, 2.1, o), mix(2.52, 0.55, o) + Math.sin(borne(o) * Math.PI) * 2, mix(0, 1.0, o)); l.clou.rotation.set(0, 0, -o * 1.2 + r * 0.12); }
    });
  }
  function basseCour(dt) {
    poule += dt; const chasse = s === FIN && !x.g && t > 1.2 && arrivee < 0;
    D.poules.forEach((g, i) => {
      if (chasse && i < 5) { const a = T * 2.6 + i / 5 * Math.PI * 2; g.position.set(Math.sin(a) * 1.75, Math.abs(Math.sin(T * 14 + i)) * 0.22, 3.4 + Math.cos(a) * 1.35); g.rotation.set(0, a + Math.PI / 2, Math.sin(T * 14 + i) * 0.1); return; }
      if (i === 0 && poule < 1.5 && ouverte >= 0) { const l = CACHETTES[ouverte], u = poule / 1.5; g.position.set(l.x + (l.x > 4 ? -1 : 1) * u * 2.6, mix(1, 0, u) + Math.sin(u * Math.PI) * 4, l.z + 1 + u * 3.2); g.rotation.set(0, T * 9, Math.sin(T * 40) * 0.4); return; }
      const w = T * 0.22 + i * 1.9, cx = [7.5, 11.6, -11.8, 8.4, -7.6, 12.2][i], cz = [1.6, -4.4, -4.6, -8, -8.2, 1.7][i], px = cx + Math.sin(w) * 0.9, pz = cz + Math.sin(w * 1.7) * 0.7, pic = Math.max(0, Math.sin(T * 0.9 + i * 2.2)); g.position.set(px, 0, pz); g.rotation.set(pic > 0.6 ? Math.abs(Math.sin(T * 9)) * 0.55 : 0, Math.atan2(Math.cos(w) * 0.9, Math.cos(w * 1.7) * 1.2), 0);
    });
    D.ailes.rotation.z = T * 0.5; D.vaches.forEach((v, i) => { v.rotation.z = Math.sin(T * 0.8 + i) * 0.02; }); D.nuages.forEach((n, i) => { n.position.x += dt * (0.5 + i * 0.1); if (n.position.x > 105) n.position.x = -105; });
  }
  // Ce que chacun a le droit de voir : jamais les cachettes sur l'écran du chercheur avant qu'il ne les ouvre.
  function reperes() {
    const cacher = s === CACHER && arrivee < 0 && !chasseur(), cherche = s === CHERCHER && chasseur(), L = locaux(), bat = Math.sin(T * 6) * 0.5 + 0.5;
    D.cercles.forEach((m, i) => { const on = (cacher && L.length > 0) || (cherche && !x.e.includes(i)); m.visible = on; if (!on) return; const vise = survol === i || (cherche && curseur.get(x.S) === i) || (cacher && L.some((p) => curseur.get(p) === i)); m.material.color.set(vise ? '#ffe23f' : '#ffffff'); m.material.opacity = vise ? 1 : 0.45 + bat * 0.35; m.scale.setScalar(vise ? 1.06 + bat * 0.05 : 1); });
    let n = 0; const montrer = (i, j, m, c, haut = 0) => { const f = D.fleches[n++], l = CACHETTES[i]; if (!f) return; f.visible = true; const q = m > 4 ? Math.ceil(m / 2) : m, k = j < q ? j : j - q, r = j < q ? q : m - q; f.position.set(l.x + (k - (r - 1) / 2) * 1.0, [4.5, 5, 6.3, 5.1, 4.1][i] + (j < q ? 0 : 1.15) + haut + Math.sin(T * 5 + j) * 0.12, l.z); f.scale.setScalar(0.62 + haut * 0.2); f.material.color.set(c); f.material.emissive.set(c); };
    if (cacher) { const vises = L.map((p) => [p, choix.get(p) ?? curseur.get(p) ?? -1]).filter((v) => v[1] >= 0); for (const [p, i] of vises) { const m = vises.filter((v) => v[1] === i); montrer(i, m.findIndex((v) => v[0] === p), m.length, css(p), choix.has(p) ? 0 : 0.5); } }
    else if (cherche && curseur.has(x.S)) montrer(curseur.get(x.S), 0, 1, css(x.S), 0.5);
    else if (!chasseur() && arrivee < 0 && s >= RIDEAU && s <= FOUILLE) for (let i = 0; i < 5; i++) { const o = occupants(i).filter((c) => !c[2]); o.forEach((c, j) => montrer(i, j, o.length, css(c[0]))); }
    for (; n < D.fleches.length; n++) D.fleches[n].visible = false;
    for (const p of monde.people.values()) { if (!p.goal) continue; let a = anneaux.get(p.pid); if (!a) { a = pastille(css(p.pid)); a.material.uniforms.bord.value = 0.75; root.add(a); anneaux.set(p.pid, a); } const c = corps.get(p.pid); a.visible = !!c?.vu && c.p.y < 0.4; if (!c) continue; a.position.set(c.p.x, 0.08, c.p.z); a.scale.setScalar(1.1); a.material.uniforms.mine.value = mien(p.pid) ? 1 : 0; }
  }
  function camera(dt) {
    const a = monde.camera.aspect, large = Math.max(1, 1.62 / a); let eye = V(0, 11, 18), look = V(0, 1, -1.6), k = 1 - Math.exp(-dt * 3.2);
    if (arrivee >= 0) { const u = doux(0, 2.3, arrivee), w = doux(3.5, 4.8, arrivee); eye = V(mix(-19, 0, u), mix(15, 4.8, u), mix(-6, 11, u)).lerp(eye, w); look = V(mix(6, 0, u), mix(2, 1.4, u), mix(-16, 0, u)).lerp(look, w); k = 1; }
    else if (s === FOUILLE) { const l = CACHETTES[ouverte]; eye = V(l.x * 0.72, 6.1, l.z + 13.2); look = V(l.x * 0.9, 1.7, l.z + 0.8); }
    else if (s === FIN) { eye = V(0, 5.2, 14); look = V(0, 1.5, 0); }
    eye.sub(look).multiplyScalar(large).add(look); if (fige) k = 1; vue.eye.lerp(eye, k); vue.look.lerp(look, k);
  }

  // ---------- Textes ----------
  function ecrire() {
    const joue = !monde.panel || monde.panel !== 'resultats', ch = chasseur(), L = locaux(), m = mixte(); A.essai(monde.panel === 'essai'); A.rideau(rideauFerme()); A.touches(m && s === CACHER && arrivee < 0);
    A.etat(K.CHANCES - x.e.length, K.CHANCES, arrivee < 0 && s >= RIDEAU && joue ? x.c.map((c) => [css(c[0]), c[2]]) : null); let c = '', a = '', b = '';
    if (!joue) { A.titre(); A.consigne(); return; }
    if (arrivee >= 0) { if (arrivee > 0.3 && arrivee < 2.2) a = 'Ferme-la, on se cache !'; else if (arrivee >= 2.2 && arrivee < 4.2) { a = ch && !m ? 'C’est toi qui cherches !' : `${nom(x.S)} cherche !`; b = ch && !m ? '3 chances pour trouver tout le monde' : 'Tous les autres se cachent'; } }
    else if (s === CACHER) {
      if (m) { a = 'Chacun choisit en secret !'; c = `${nom(x.S)}, ne regarde pas les mains des autres…`; } else if (ch) { a = 'Ils se cachent…'; b = 'Interdit de regarder !'; }
      else if (L.length) { const reste = L.filter((p) => !choix.has(p)); c = !reste.length ? (L.length === 1 ? `Ta cachette : ${CACHETTES[choix.get(L[0])].nom}. Tu peux encore changer.` : 'Tout le monde est prêt !') : L.length === 1 ? 'Clique sur ta cachette' : `${nom(reste[0])}, choisis ta cachette`; }
    } else if (s === COURSE) { if (ch) { a = 'Ils se cachent…'; b = 'Interdit de regarder !'; } else a = 'Tous cachés !'; } else if (s === RIDEAU) a = ch ? 'J’arrive !' : '';
    else if (s === CHERCHER) c = ch ? 'Une cachette qui remue, c’est peut-être quelqu’un… ou le vent. Clique !' : `${nom(x.S)} réfléchit… plus un bruit !`;
    else if (s === FOUILLE && t > K.OUVRE + 0.15) { const n = trouvailles.length; a = !n ? 'Personne !' : n === 1 ? 'Trouvé !' : `${n} d’un coup !`; b = n ? trouvailles.map(nom).join(', ') : ''; }
    else if (s === FIN && t > 0.4) { const r = x.c.filter((q) => !q[2]).length; a = x.g ? 'Tout le monde est trouvé !' : r === 1 ? 'Il en restait un !' : `Il en restait ${r} !`; b = x.g ? `${nom(x.S)} gagne` : 'Les cachés gagnent'; }
    A.titre(a, b); A.consigne(c);
  }

  // ---------- Souris et commandes ----------
  const sous = (e) => { if (!monde || !x || arrivee >= 0 || e.target.closest?.('button, .panel, #help, #corner')) return -1; souris.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); rayon.setFromCamera(souris, monde.camera); return rayon.intersectObjects(D.cibles)[0]?.object.userData.n ?? -1; };
  const libre = (n) => n >= 0 && ((s === CACHER && !chasseur() && locaux().length > 0) || (s === CHERCHER && chasseur() && !x.e.includes(n)));
  const bouge = (e) => { const n = sous(e), v = libre(n) ? n : -1; if (v !== survol && v >= 0) sfx('move'); survol = v; document.body.style.cursor = v >= 0 ? 'pointer' : ''; };
  const appuie = (e) => { const n = sous(e); if (!libre(n)) return; if (s === CHERCHER) return choisir(x.S, n); const L = locaux(); choisir(L.find((p) => !choix.has(p)) ?? L[0], n); };
  function choisir(pid, n) { if (s === CACHER) { choix.set(pid, n); sfx('ok'); } curseur.set(pid, n); monde.choisir?.(pid, n); }
  addEventListener('pointermove', bouge); addEventListener('pointerdown', appuie);

  return {
    id: 'cache', root, modele: true, sansAnneau: true, mist: new THREE.Group(), cam: [0, 11, 18], vise: [0, 1, -1.6], fov: 42, recul: 1.5,
    mood: { sun: '#fff1d0', sunI: 3, sky: '#e8f6ff', ground: '#d8e6a0', hemi: 1.8, env: 0.26, fog: '#d9f0ff', near: 90, far: 260, top: '#4fa8ff', low: '#d9f2ff' },
    get arrive() { return arrivee >= 0; },
    reset(msg) { vu = null; x = msg?.snap?.x ?? null; s = -1; t = 0; image = -1; ouverte = -1; trouvailles = []; survol = -1; poule = 9; fige = null; choix.clear(); curseur.clear(); corps.clear(); arrivee = msg?.lead ? 0 : -1; for (const l of D.lieux) Object.assign(l, { ouvert: 0, vit: 0, remue: 9 }); A.titre(); A.consigne(); },
    quitte(world) { removeEventListener('pointermove', bouge); removeEventListener('pointerdown', appuie); document.body.style.cursor = ''; A.fin(); for (const a of anneaux.values()) a.material.dispose(); for (const p of world.people.values()) { p.pose = null; p.h.root.scale.setScalar(1); p.h.root.rotation.set(0, 0, 0); if (p.h.membres) raz(p.h.membres); } },
    essai(o) { fige = o; }, // moment réglé à la main, pendant les essais : a pour l'ouverture, t et x pour le reste
    // Clavier et manettes : gauche et droite pour viser, l'action pour choisir. Devant un écran partagé avec le chercheur, une touche par cachette, sans rien montrer.
    commande(pid, dx, dz, a) {
      if (!x || arrivee >= 0) return; const cherche = pid === x.S; if (cherche ? s !== CHERCHER : s !== CACHER) return;
      if (!cherche && mixte()) { const n = a ? 4 : dx < 0 ? 0 : dx > 0 ? 3 : dz < 0 ? 1 : dz > 0 ? 2 : -1; if (n >= 0) { sfx('ok'); monde.choisir?.(pid, n); } return; }
      if (dx) { let n = curseur.get(pid) ?? (dx > 0 ? -1 : 5); do n = (n + dx + 5) % 5; while (cherche && x.e.includes(n)); curseur.set(pid, n); sfx('move'); }
      if (a && curseur.has(pid) && !(cherche && x.e.includes(curseur.get(pid)))) choisir(pid, curseur.get(pid));
    },
    tient(p, dt) { suivre(dt); if (!x || !monde) { p.h.root.position.copy(p.goal); return; } const i = x.c.findIndex((c) => c[0] === p.pid), c = moi(p); if (i >= 0) cache(p, i, c); else chercheur(p, c); },
    film: () => vue,
    fx([kind, , , n], world) {
      monde = world;
      if (kind === 'choisi' && !mien(n)) sfx('tick');
      if (kind === 'bruit') { const l = CACHETTES[n]; D.lieux[n].remue = 0; sons.remue(n); world.burst(V(l.x, 2.4, l.z + l.r * 0.6), ECLATS[n], 5, 0.45); }
      if (kind === 'fin') { if (n) { sfx('win'); sons.cot(); } else sons.cocorico(); }
      return true;
    },
    update(_, dt, people, world) {
      monde = world; suivre(dt); if (!x) return; uN.value = 0; if (fige) arrivee = fige.a ?? -1; else if (arrivee >= 0 && ((arrivee += dt) >= K.ARRIVEE || x.T > 0)) arrivee = -1;
      if (s === FOUILLE && t >= K.OUVRE && !dejaOuvert) { dejaOuvert = true; const l = CACHETTES[ouverte], p = V(l.x, l.haut, l.z + 0.6); sons.ouvre(); world.shake = 0.25; world.burst(p, ECLATS[ouverte], 26, 1); if (trouvailles.length) { confettis(p, 20); sfx('pris'); } else { poule = 0; sons.cot(); setTimeout(() => sons.rate(), 350); } }
      if (s === FIN && t > 0.5 && t < 5 && Math.random() < dt * 7) confettis(V((Math.random() - 0.5) * 13, 5.5, (Math.random() - 0.5) * 3), 10, 0.7);
      cachettes(dt); basseCour(dt); reperes(); camera(dt); ecrire();
    },
  };
}
