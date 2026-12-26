// Le tuto de Brumebourg : ce que montre la caméra à chaque chapitre (textes et durées : shared/tuto.js).
// Un chapitre est une suite de plans { d, oeil, vise, … }, sur la vraie map. Les scènes des lieux (brume/quartiers) y sont rejouées pour de faux, sans rien changer à la partie.
import * as THREE from 'three';
import { TUTO } from '/shared/tuto.js';
import { SCENES } from '/shared/animations.js';
import { canvasTexture } from './geo.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, doux = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const suite = (a, b) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => a + (b > a ? i : -i));

// Plans. num : [chemin, case]. tourne : la caméra glisse d'un angle à l'autre autour d'un point, d'une distance à l'autre.
const tourne = (d, [x, y, z], [a0, a1], [r0, r1], [h0, h1], plus = {}) => ({ d, oeil: (t) => { const k = t / d, a = mix(a0, a1, k), r = mix(r0, r1, k); return V(x + Math.sin(a) * r, y + mix(h0, h1, k), z + Math.cos(a) * r); }, vise: () => V(x, y, z), ...plus });
const longe = (d, de, a, [dx, dy, dz], plus = {}) => { const A = V(...de), B = V(...a), c = V(), o = V(dx, dy, dz); return { d, vise: (t) => c.lerpVectors(A, B, doux(-0.4, d + 0.4, t)).clone(), oeil: (t) => c.lerpVectors(A, B, doux(-0.4, d + 0.4, t)).clone().add(o), ...plus }; };
const scene = (lieu, num, plus = {}) => ({ d: SCENES[lieu], lieu, num, ...plus });
const ciel = (d, routes) => ({ d, routes, ciel: true });

const PLANS = {
  accueil: () => [tourne(8.5, [4, 0, 0], [-0.75, 0.35], [78, 62], [46, 34], { ciel: true })],
  comete: () => [tourne(11, [-26, 1.8, 12], [-0.35, 0.4], [13, 10], [6.4, 4.6], { comete: ['main', 8] })],
  bonnes: () => [longe(14, [-6, 0.5, 21.5], [-28, 0.5, 9], [1, 8.6, 10.5])],
  mauvaises: () => [longe(13, [27, 1, 7.5], [13, 0.5, 15], [0.5, 8.6, 10.5])],
  phare: () => [tourne(5.5, [-47.6, 0.9, -17.6], [0.3, 0.05], [14, 11.5], [9.5, 7.6], { fete: true }), tourne(6, [4, 1.6, 18], [-0.25, 0.1], [17, 14.5], [10.5, 8.6])],
  boutique: () => [tourne(4.5, [-21, 1.8, 16], [0.35, -0.1], [12.5, 11], [6.5, 5.4]), tourne(4.5, [31, 1.8, -4], [-0.1, 0.3], [12.5, 11], [6.5, 5.4])],
  cimetiere: () => [tourne(10.5, [-36, 1.4, 14], [0.55, -0.15], [20, 13], [11, 6.8], { routes: [['cimetiere', 0, 7, '#c9a3ff']] })],
  village: () => [scene('cloche', ['main', 12]), tourne(7.3, [-15, 1.5, -20], [-0.35, 0.2], [17, 14], [12, 9.5], { routes: [['ruelle', 0, 2, '#ffd23f']] })],
  bois: () => [tourne(11 - SCENES.rafale, [-17, 1.5, -32], [0.6, 0.2], [17, 14], [14, 11.5], { routes: [['bois', 0, 9, '#8dffb0']] }), scene('rafale', ['bois', 4])],
  manoir: () => [tourne(9, [12, 4, -17], [-0.5, 0.35], [24, 18], [11, 8])],
  etang: () => [tourne(11.5 - SCENES.feufollet, [-4, 1, 5], [-0.45, 0.2], [20, 14], [12, 8.6], { routes: [['pont', 0, 7, '#7fdcff']] }), scene('feufollet', ['pont', 2])],
  puits: () => [scene('puits', ['sud', 1], { plus: { gagne: true } }), tourne(9.5 - SCENES.puits, [-4, 1.6, 14], [0, 0.35], [11, 12.5], [5.4, 6.4])],
  colline: () => [tourne(10.5 - SCENES.telescope, [44, 6, -21], [-0.35, 0.05], [22, 16], [10, 7.5], { routes: [['colline', 0, 4, '#ffd23f']] }), scene('telescope', ['colline', 2])],
  moulin: () => [tourne(9.5 - SCENES.moulin - 1.4, [45, 4, 3], [-0.35, 0.1], [27, 21], [12, 9]), scene('moulin', ['moulin', 2], { plus: { n: 20 }, d: SCENES.moulin + 1.4 })],
  potager: () => [tourne(8.5, [18, 1, -1.5], [-0.4, 0.3], [18, 14], [10, 7.6], { routes: [['potager', 0, 4, '#8dffb0']] })],
  quai: () => [tourne(15 - SCENES.peche - SCENES.barque, [12, 1, 34], [-0.3, 0], [19, 15], [9, 7]), scene('peche', ['quai', 4]), scene('barque', ['quai', 6], { vers: ['bois', 1] })],
  suivre: () => [{ ...ciel(10.5, [['main', 0, 9, '#ffd23f', [['pont', 0, 3]]]]), comete: ['pont', 3], grande: true }],
  court: () => [ciel(11, [['main', 9, 9, '#7fdcff', [['pont', 0, 5], ['potager', 0, 4], ['main', 32, 32]]]])],
  pauvre: () => [ciel(10, [['main', 32, 32, '#ffb347', [['moulin', 0, 9], ['main', 36, 39], ['quai', 0, 8], ['main', 3, 3]]]])],
  riche: () => [ciel(10, [['main', 30, 30, '#ff9ad0', [['colline', 0, 4], ['moulin', 1, 9], ['main', 36, 36]]]])],
  boucle: () => [ciel(10, [['main', 0, 43, '#8dffb0', [['main', 0, 0]]]])],
  fin: () => [tourne(10.5, [-19, 0.9, 35.6], [-0.1, 0.2], [14, 11], [9.5, 7.2], { fete: true })],
};

// Un chemin lumineux posé au-dessus des cases : il se dessine peu à peu, ses flèches défilent dans le sens de la marche. Visible à travers les toits.
function ruban(board, [chemin, a, b, couleur, encore = []], large) {
  const ids = [[chemin, a, b], ...encore].flatMap(([c, i, j]) => suite(i, j).map((k) => board.map.start[c] + k)), pts = ids.map((i) => { const n = board.nodes[i]; return V(n.x, n.y + 0.75, n.z); }); if (pts.length < 2) return null;
  const courbe = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), long = courbe.getLength(), N = Math.ceil(long * 2.2), P = [], U = [], I = [], p = V(), t = V();
  for (let i = 0; i <= N; i++) { courbe.getPointAt(i / N, p); courbe.getTangentAt(i / N, t); const l = Math.hypot(t.x, t.z) || 1, nx = (-t.z / l) * large, nz = (t.x / l) * large; P.push(p.x + nx, p.y, p.z + nz, p.x - nx, p.y, p.z - nz); U.push((i / N) * (long / (large * 2.6)), 1, (i / N) * (long / (large * 2.6)), 0); if (i < N) { const o = i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const map = canvasTexture(128, 128, (c) => { c.fillStyle = '#3b2f7a'; c.fillRect(0, 0, 128, 128); c.fillStyle = couleur; c.fillRect(0, 13, 128, 102); c.strokeStyle = '#fffdf5'; c.lineWidth = 17; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(48, 36); c.lineTo(80, 64); c.lineTo(48, 92); c.stroke(); }); map.wrapS = THREE.RepeatWrapping; map.anisotropy = 8;
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0.93, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.renderOrder = 6; m.frustumCulled = false; g.setDrawRange(0, 0);
  return { m, avance(t, duree) { g.setDrawRange(0, Math.floor(doux(0.5, duree, t) * N) * 6); map.offset.x = -t * 0.9; }, fin() { m.removeFromParent(); g.dispose(); map.dispose(); m.material.dispose(); } };
}

export function jouerTuto(R, { n, pid }) {
  const ch = TUTO[n], w = R.world, B = w.board, p = w.people.get(pid) ?? [...w.people.values()][0]; if (!ch || !PLANS[ch.id] || !B?.brume || !p) return;
  R.effets(); const plans = PLANS[ch.id](); let k = -1, plan = null, t0 = 0, q = null, rang = 0, rubans = [], prises = 0; const e0 = V(), l0 = V(), T = R.trophee;
  const lu = (f, t) => (typeof f === 'function' ? f(t) : f), noeud = ([c, i]) => B.nodes[B.map.start[c] + i];
  const rendre = () => { p.node = B.map.depart ?? 0; p.moves = []; p.h.root.position.copy(w.rest(p)); p.h.root.rotation.set(0, 0, 0); };
  const quitter = () => { q?.fin?.(); if (plan?.lieu) rendre(); q = null; for (const r of rubans) r.fin(); rubans = []; T.visible = R.colonne.visible = R.halo.visible = false; };
  const suivant = () => { // entre dans le plan suivant : la caméra part de là où elle est
    if (plan) quitter(); plan = plans[++k]; rang = 0; e0.copy(w.eye); l0.copy(w.look);
    if (plan.lieu) { const c = noeud(plan.num), at = V(c.x, c.y + w.lift(0), c.z); p.node = c.id; p.moves = []; p.h.root.position.copy(at); p.h.root.rotation.y = 0; q = B.lieu(plan.lieu, { lieu: plan.lieu, pid: p.pid, node: plan.vers ? noeud(plan.vers).id : c.id, joueur: p, at: at.clone(), monde: w, regie: R, duree: SCENES[plan.lieu], ...plan.plus }); }
    if (plan.routes) { rubans = plan.routes.map((r) => ruban(B, r, plan.ciel ? 1.15 : 0.62)).filter(Boolean); for (const r of rubans) w.scene.add(r.m); }
    if (plan.fete) [...w.people.values()].forEach((o, i) => R.fait(o.pid, { sauts: [[1 + (i % 4) * 0.14, 0.55, 1, 1], [3.4 + (i % 4) * 0.14, 0.55, 1, -1]], fete: [1.7 + (i % 4) * 0.14, 3.3] }));
    prises = 0;
  };
  // Vue du ciel : toute l'île tient au-dessus du bandeau de texte, quelle que soit la forme de l'écran.
  const haut = () => { const z = Math.max(1, 1.6 / w.camera.aspect); return [V(6, 104 * z, 62 * z), V(6, 0, 15 * z)]; };
  const cadreDe = (t) => (plan.ciel && !plan.oeil ? haut() : plan.lieu ? (q ? [lu(q.oeil, t), lu(q.vise, t)] : [w.eye.clone(), w.look.clone()]) : [plan.oeil(t), plan.vise(t)]);
  R.lancer('tuto', { duree: ch.d, reperes: [
    [0, () => { R.sfx('souffle'); R.ecran.tuto(ch, n, TUTO.length); }], [0.35, () => R.sfx('pose2')],
    ...(plans[0].ciel && plans[0].routes ? [[0.9, () => R.sfx('scintille')]] : []), ...(ch.id === 'fin' ? [[1.6, () => { R.sfx('win'); R.confettis(V(-19, 3.4, 36.6), 80, 1.3); }]] : []),
  ], pas: (t, dt) => {
    while (k < 0 || (k < plans.length - 1 && t >= t0 + plan.d)) { if (k >= 0) t0 += plan.d; suivant(); } const u = t - t0;
    if (q) { while (rang < (q.reperes?.length ?? 0) && q.reperes[rang][0] <= u) q.reperes[rang++][1](); if (u < SCENES[plan.lieu]) q.pas?.(u, dt); }
    for (const r of rubans) r.avance(u, Math.min(plan.d - 1.5, 4.5));
    if (plan.comete) { // une fausse étoile tombe sur sa case ; de loin, elle est dessinée plus grande
      const c = noeud(plan.comete), g = plan.grande ? 3.4 : 1, a = doux(0.7, 1.7, u), y = c.y + 3.7 * (plan.grande ? 1.5 : 1); T.visible = u > 0.7; T.position.set(c.x, mix(y + 24, y, a * a) + Math.sin(t * 2) * 0.18 * g, c.z); T.scale.setScalar(g); T.userData.core.rotation.y += dt * 1.8; if (a < 1 && u > 0.7) R.trainee(T.position, 4, 0.9, 1.8);
      if (a >= 1 && !prises) { prises = 1; R.sfx('impact'); R.sfx('comet'); w.shake = 0.35; R.onde(V(c.x, c.y + 0.45, c.z), 4 * Math.min(2, g)); w.burst(V(c.x, c.y + 1, c.z), '#ffc93a', 40); }
      R.halo.visible = a >= 1; R.halo.position.copy(T.position); R.halo.scale.setScalar(6 * g); R.halo.material.rotation = t * 0.6;
    }
  }, cadre: (t) => {
    if (!plan) return null; const u = t - t0, [o, v] = cadreDe(Math.min(u, plan.d)), loin = e0.distanceTo(o), m = doux(0, loin > 30 ? 1.5 : 1, u), oeil = R.entre(e0, o, m); oeil.y += Math.sin(m * Math.PI) * Math.min(11, loin * 0.14); return [oeil, R.entre(l0, v, m)];
  }, fin: () => { if (plan) quitter(); T.scale.setScalar(1); } });
  R.s.large = true; R.s.net = () => !!plan?.ciel; // vue de haut : ni brume ni ombre coupée (world.js)
}
