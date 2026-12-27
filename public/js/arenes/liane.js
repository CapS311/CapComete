// Arène de Lâche pas la liane ! : une jungle vue de côté ; chacun son tour, on se balance et on s'envole (décor : liane/decor.js et blender/liane.py ; pastilles et titres : liane/ecran.js ; sons : liane/sons.js).
import { avec } from '../brume/capture.js';
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { LIANE as K, attente, corps } from '/shared/liane.js';
import { loadPack, uN } from '../brume/paquet.js';
import { BRANCHE, NOEUD, V, construire } from './liane/decor.js';
import { ecran } from './liane/ecran.js';
import { son } from './liane/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); };
const GRIMPE = 0, PRET = 1, BALANCE = 2, VOL = 3, LIT = 4, FIN = 5, MAINS = 1.85, FEUILLES = ['#8bd151', '#62b83e', '#c4e86a'], TERRE = ['#dcc98a', '#c9a86a', '#8cc24a'], FETE = ['#ffd93b', '#ff7fb0', '#7fd0ff', '#8dff7a', '#ffffff'];
// ---------- Gestes ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); m.lL.rotation.set(0, 0, 0); m.lR.rotation.set(0, 0, 0); m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const GESTES = {
  attend: (T, i, regard) => avec('repos', (m) => { raz(m); const w = Math.sin(T * 2.2 + i * 1.9); m.body.rotation.z = w * 0.025; m.head.rotation.set(-0.08, regard, 0); m.aL.rotation.set(-0.15 + w * 0.04, 0, -0.22); m.aR.rotation.set(-0.15 - w * 0.04, 0, 0.22); }),
  encourage: (T, i, regard) => avec('danse', (m) => { raz(m); const w = Math.sin(T * 9 + i * 2); m.body.position.y = Math.abs(w) * 0.12; m.head.rotation.set(-0.1, regard, 0); m.aL.rotation.set(0, 0, -2.5 + w * 0.3); m.aR.rotation.set(0, 0, 2.5 + w * 0.3); }),
  tient: (T) => (m) => { raz(m); const w = Math.sin(T * 3); m.body.rotation.x = 0.05 + w * 0.02; m.head.rotation.x = 0.1; m.aL.rotation.set(-2.5, 0, -0.1); m.aR.rotation.set(-2.65, 0, 0.1); m.lL.rotation.set(0.12, 0, -0.08); m.lR.rotation.set(-0.16, 0, 0.08); },
  // k : jambes, de -1 (derrière) à 1 (devant)
  pend: (T, k) => (m) => { raz(m); const w = Math.sin(T * 7) * 0.06; m.aL.rotation.set(-0.05, 0, -2.95); m.aR.rotation.set(-0.05, 0, 2.95); m.head.rotation.x = -0.1 - k * 0.15; m.lL.rotation.set(-k * 0.95 + w, 0, -0.06); m.lR.rotation.set(-k * 0.8 - w, 0, 0.06); },
  vole: (T) => (m) => { raz(m); const w = Math.sin(T * 17); m.aL.rotation.set(0, 0, -2.5 + w * 0.22); m.aR.rotation.set(0, 0, 2.5 - w * 0.22); m.lL.rotation.set(0.3 + w * 0.35, 0, -0.16); m.lR.rotation.set(0.3 - w * 0.35, 0, 0.16); m.head.rotation.x = -0.6; },
  boule: () => (m) => { raz(m); m.body.rotation.x = 0.5; m.head.rotation.x = 0.5; m.lL.rotation.set(-1.9, 0, -0.1); m.lR.rotation.set(-1.9, 0, 0.1); m.aL.rotation.set(-1.3, 0, -0.1); m.aR.rotation.set(-1.3, 0, 0.1); },
  sonne: (T) => (m) => { raz(m); const w = Math.sin(T * 5); m.body.rotation.z = w * 0.1; m.head.rotation.set(0.15, 0, w * 0.2); m.lL.rotation.set(-1.45, 0, -0.35); m.lR.rotation.set(-1.45, 0, 0.35); m.aL.rotation.set(-0.3, 0, -0.5); m.aR.rotation.set(-0.3, 0, 0.5); },
};
let pack = null, decor = null;
export const loadLiane = async () => { pack ??= await loadPack('liane'); };
export const lianeReady = () => !!pack;

export function buildLiane(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [], A = V(), B = V(), noeud = V(...NOEUD), main = V(-3, 6, K.Z);
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, etape = -1, tour = 0, a = K.DEPART, v = 0, libre = 0, libreV = 0, mou = 1, peur = 0, prise = 1, jambes = 0, lache = false, sens = 0, alerte = -1, rang = [], conseil = 0;
  const cam = { x: 1.5, y: 8, l: 40, pret: false };
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai';
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.16, haut = 3.5, vie = 0.9, poids = 13, feuille = false } = {}) => { for (let i = 0; i < n && bouts.length < 380; i++) { const g = Math.random() * PI * 2, f = Math.random() * 3 * force; bouts.push({ x: px, y: py, z: pz, vx: Math.cos(g) * f, vy: (0.3 + Math.random()) * haut, vz: Math.sin(g) * f, s: taille * (0.5 + Math.random()), t: vie * (0.7 + Math.random() * 0.6), p: poids, r: Math.random() * 6, f: feuille, c: cs[Math.floor(Math.random() * cs.length)] }); } };
  const vide = () => { vus.clear(); bouts.length = 0; for (const e of D.etiquettes) e.s.visible = false; };
  decor.vide = vide;
  const nouveau = (n) => ({ n, x: 0, y: K.PLATEFORME, z: 0, face: 0, roule: 0, penche: 0, etat: 0, dist: -1, chute: 9, px: 0, vx: 0, vy: 0, bond: 9, de: null, place: null });

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; hud.cote(!vraie()); hud.montre(arrivee < 0 && fin < 0);
    if (arrivee >= 0) arrivee = x.t > 0 || x.e > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    if (x.q !== tour) { tour = x.q; prise = 0; lache = false; a = K.DEPART; v = 0; alerte = -1; conseil = 0; const w = vus.get(x.q); if (w) { w.de = [w.x, w.y, w.z]; w.bond = 0; } if (arrivee < 0) { son('grimpe'); if (vraie() && mien(x.q)) hud.titre('À toi !', '', 1.3); } }
    if (x.e !== etape) { etape = x.e; if (x.e === BALANCE) { a = x.a; v = x.v; } }
    for (const [pid, etat, dist] of x.j) { const w = vus.get(pid); if (w) { w.etat = etat; w.dist = dist; } }
    if (x.g >= 0) { if (fin < 0) { fin = 0; const max = Math.max(...x.j.map((l) => l[2])); rang = x.j.filter((l) => l[2] === max).map((l) => l[0]); } fin += dt; }
    // La liane : le même pendule qu'au serveur, recalé en douceur ; une fois lâchée, elle revient toute seule.
    if (x.e === BALANCE && !lache) {
      a += v * dt; v += -K.G / K.L * Math.sin(a) * dt; const k = 1 - Math.exp(-dt * 16); a += (x.a - a) * k; v += (x.v - v) * k; libre = a; libreV = v; jambes += ((Math.sign(v) * (Math.abs(v) > 0.4 ? 1 : 0) + x.i * 0.4) * 0.7 - jambes) * Math.min(1, dt * 7);
      const n = Math.sign(v); if (n !== sens) { sens = n; if (x.t > 0.4 && mien(x.q)) son('grince'); if (conseil < 9) conseil++; } if (w0 * a < 0) son('passe', borne(Math.abs(v) / 2.6)); w0 = a;
      const reste = K.TENUE - x.t; if (reste < K.CRAC) { const c = Math.ceil(reste * 2); if (c !== alerte) { alerte = c; son('grince'); jette(NOEUD[0], NOEUD[1] - 0.3, K.Z, 3, FEUILLES, { feuille: true, taille: 0.5, haut: 1, poids: 4 }); if (vraie() && reste > K.CRAC - 0.6) hud.titre('Ça craque !', 'Lâche !', 1.1); } }
    } else { libreV += (-K.G / K.CORDE * Math.sin(libre) - libreV * 0.7) * dt; libre += libreV * dt; }
    const tension = v * v * K.L + K.G * Math.cos(a); mou += ((x.e === BALANCE && !lache ? borne((9 - tension) / 14) : x.e <= PRET ? 1 : 0) - mou) * Math.min(1, dt * 9); prise = Math.min(1, prise + dt / (K.GRIMPE * 0.95));
    peur += ((x.e === VOL ? 1 : 0) - peur) * Math.min(1, dt * 2.5);
    const l = x.e === BALANCE && !lache, p = Math.sign(v), e = K.G / K.L, haut = borne((v * v / 2 - e * Math.cos(a) + e) / (e - e * Math.cos(K.MAXI))); hud.elan(l && Math.abs(v) > 0.15 && mien(x.q) ? p : null, x.i, haut);
    hud.record(x.r, x.b); hud.liste(x.j.map(([pid, , d]) => { const w = vus.get(pid); return [pid, x.e === VOL && pid === x.q && w ? Math.max(0, Math.round(w.x * K.METRE)) : Math.max(0, d)]; }), fin < 0 ? x.q : 0, world);
    cadrer(dt);
  }
  let w0 = 1;
  // Où sont les mains du joueur en cours, donc le bout de la liane.
  const bout = (o) => { if (x.e <= PRET || (x.e === BALANCE && !lache)) { if (x.e === BALANCE) return o.set(Math.sin(a) * K.CORDE, K.PIVOT - Math.cos(a) * K.CORDE, K.Z); const k = doux((prise - 0.35) / 0.65), rx = NOEUD[0] + Math.sin(libre) * K.CORDE, ry = K.PIVOT - Math.cos(libre) * K.CORDE; return o.set(rx + (BRANCHE[0] + 0.62 - rx) * k, ry + (BRANCHE[1] + 1.95 - ry) * k, K.Z); } return o.set(Math.sin(libre) * K.CORDE, K.PIVOT - Math.cos(libre) * K.CORDE, K.Z); };

  // ---------- Caméra ---------- (x, y : centre ; l : largeur montrée ; vue de côté, elle recule pendant le vol)
  const film = { eye: V(), look: V(), fov: 30 }, format = () => Math.max(0.6, monde?.camera.aspect ?? 1.7);
  function visee() {
    const w = vus.get(x.q), px = w ? w.x : 0, jeu = [1.4, 8.5, 35.5];
    if (arrivee >= 0) { const k = doux((arrivee - 0.5) / 2.5), g = x.r / K.METRE; return [g - 1 + (jeu[0] - g + 1) * k, 5 + (jeu[1] - 5) * k, 20 + (jeu[2] - 20) * k + Math.sin(k * PI) * 16]; }
    if (fin >= 0) { const l = rang.map((pid) => vus.get(pid)?.px ?? 0), g = Math.min(...l), d = Math.max(...l); return [(g + d) / 2, 3.6, Math.max(15, d - g + 12)]; }
    if (x.e === VOL) { const l = Math.max(jeu[2], px + 23.5); return [jeu[0] + (l - jeu[2]) / 2, Math.max(jeu[1] + (l - jeu[2]) * 0.18, (w?.y ?? 0) - l * 0.16), l]; }
    if (x.e === LIT) { const k = doux((x.t - 0.15) / 0.8), l = Math.max(jeu[2], px + 23.5), m = [jeu[0] + (l - jeu[2]) / 2, jeu[1] + (l - jeu[2]) * 0.18, l]; return [m[0] + (px - m[0]) * k, m[1] + (5 - m[1]) * k, m[2] + (24 - m[2]) * k]; }
    return jeu;
  }
  function cadrer(dt) {
    const [cx, cy, l] = visee(), direct = !cam.pret || arrivee >= 0, k = direct ? 1 : 1 - Math.exp(-dt * (x.e === VOL || x.e === LIT ? 5 : fin >= 0 ? 3 : 5)); cam.pret = true; cam.x += (cx - cam.x) * k; cam.y += (cy - cam.y) * k; cam.l += (l - cam.l) * k;
    const large = cam.l * Math.max(1, 1.5 / format()), dist = large / 2 / format() / Math.tan(film.fov * PI / 360); film.eye.set(cam.x, cam.y + dist * 0.045, K.Z + dist); film.look.set(cam.x, cam.y, K.Z);
  }

  return {
    id: 'liane', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 30, cam: [1.2, 11, 64], vise: [1.2, 9.2, K.Z], ombre: 40, recul: 1.22,
    mood: { sun: '#fff1c9', sunI: 2.7, dir: [10, 26, 18], sky: '#dcf2e4', ground: '#d6e6a8', hemi: 1.9, env: 0.3, expo: 0.82, bloom: 0, fog: '#d2f0c8', near: 60, far: 200, top: '#1b6fea', low: '#8accff' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = etape = -1; fin = -1; tour = 0; a = K.DEPART; v = libre = libreV = 0; w0 = -1; mou = 1; peur = 0; prise = 1; lache = false; rang = []; cam.pret = false; arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.elan(null); uN.value = 0; if (msg?.lead) hud.titre('Lâche pas la liane !', 'Un seul saut chacun', 2.8); },
    quitte(world) { vide(); hud.fin(); for (const p of (world ?? monde)?.people.values() ?? []) { p.pose = null; const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); } },
    tient(p, dt) {
      if (monde) suivre(monde, dt); const o = p.h.root; if (!x || !p.goal) { o.visible = false; return; }
      const i = x.o.indexOf(p.pid); let w = vus.get(p.pid); if (!w) { vus.set(p.pid, w = nouveau(i)); const [ax, az] = attente(i, x.o.length); Object.assign(w, { x: ax, z: az, place: [ax, K.PLATEFORME, az] }); if (p.pid === x.q) Object.assign(w, { x: BRANCHE[0], y: BRANCHE[1], z: K.Z, bond: x.e === GRIMPE && arrivee < 0 ? 0 : 9, de: [ax, K.PLATEFORME, az] }); }
      w.bond += dt; w.chute += dt; const joue = p.pid === x.q && fin < 0; let geste, px, py, pz, face = 0, roule = 0, penche = 0, pivot = 0; // roule : dans le plan de l'écran ; penche : bascule vers l'avant
      const jeu = vus.get(x.q), vers = (qx, qz) => Math.atan2((jeu?.x ?? 0) - qx, 3 + K.Z - qz);
      if (joue && x.e <= PRET && !lache) { // il saute de la plateforme à la branche, puis tient la liane
        const k = arrivee >= 0 ? 0 : borne(w.bond / (K.GRIMPE * 0.95)), d = w.de ?? w.place, q = doux(k); px = d[0] + (BRANCHE[0] - d[0]) * q; pz = d[2] + (K.Z - d[2]) * doux(k * 1.6); py = d[1] + (BRANCHE[1] - d[1]) * q + Math.sin(k * PI) * 2.2; face = k < 0.75 ? -PI / 2 : PI / 2; penche = k > 0.1 && k < 0.85 ? doux((k - 0.1) / 0.75) * PI * 2 : 0; pivot = 0.9; geste = k > 0 && k < 0.85 ? GESTES.boule() : k ? GESTES.tient(temps) : GESTES.attend(temps, i, 0); if (k > 0 && k < 1) w.penche = penche; else w.penche = 0; penche = w.penche;
      } else if (joue && x.e === BALANCE && !lache) { bout(A); const c = Math.min(1, x.t / 0.25); roule = a * c; px = A.x + Math.sin(roule) * MAINS; py = A.y - Math.cos(roule) * MAINS; pz = K.Z; face = PI / 2; w.face = face; penche = w.penche = 0; geste = GESTES.pend(temps, jambes); w.chute = 9; if (c < 1) { px += (BRANCHE[0] - px) * (1 - doux(c)); py += (BRANCHE[1] - py) * (1 - doux(c)); } }
      else if (joue && (x.e === VOL || lache) && x.e !== LIT) { // le point du serveur est le milieu du corps
        const k = 1 - Math.exp(-dt * 24); if (w.sort) { w.x = p.goal.x; w.y = p.goal.y; w.sort = false; } else { w.x += w.vx * dt; w.y += w.vy * dt; w.vy -= K.VOL * dt; w.x += (p.goal.x - w.x) * k * 0.6; w.y += (p.goal.y - w.y) * k * 0.6; }
        px = w.x; py = Math.max(0.1, w.y) - 0.9; pz = K.Z; pivot = 0.9; face = w.vx < 0 ? -PI / 2 : PI / 2; penche = Math.atan2(Math.abs(w.vx), w.vy); geste = GESTES.vole(temps); w.enVol = true;
      } else if ((joue && x.e === LIT) || w.etat === 2) { // retombé : roulade, puis il attend à côté de son fanion
        const c = w.chute, r = borne(c / 0.7), sx = Math.sign(w.vx) || 1, bien = w.dist >= Math.max(...x.j.map((l) => l[2])) && w.dist > 0, recule = doux((c - 1.2) / 0.7); w.x += (p.goal.x - w.x) * Math.min(1, dt * 14); px = w.x + sx * doux(r) * 1.5; py = Math.abs(Math.sin(r * PI * 2)) * (1 - r) * 0.9; pz = K.Z - recule * (1.5 + (i % 4) * 0.62); w.y = py;
        if (w.dist <= 0 && fin < 0) { penche = 0; geste = r < 0.5 ? GESTES.boule() : GESTES.sonne(temps); face = 0; py += r < 0.5 ? 0 : -0.42; } else { penche = r < 1 ? (1 - r) * (1 - r) * -PI * 2 : 0; pivot = 0.8; face = r < 1 ? sx * PI / 2 : 0; w.penche = penche; geste = r < 0.9 ? GESTES.boule() : (fin >= 0 ? rang.includes(p.pid) : bien && c < 3.5) ? GESTES.encourage(temps, i, 0) : GESTES.attend(temps, i, joue ? 0 : borne(vers(px, pz), -1, 1)); if (fin >= 0 && rang.includes(p.pid)) py += Math.abs(Math.sin(temps * 5 + i)) * 0.7; }
      } else { const [ax, ay, az] = w.place; px = ax; py = ay; pz = az; if (w.enVol || w.bond < 0.6) { w.enVol = false; w.penche = 0; w.roule = 0; w.sort = false; } const suit = x.e === VOL || x.e === LIT; geste = suit && (jeu?.x ?? 0) > 8 ? GESTES.encourage(temps, i, 0.5) : GESTES.attend(temps, i, borne(vers(ax, az), -1, 1) * 0.8); face = borne(vers(ax, az), -1, 1) * 0.5; }
      if (!(joue && x.e === VOL)) { w.x = joue && x.e === LIT ? w.x : px; if (w.etat === 2) w.x = px - (Math.sign(w.vx) || 1) * doux(borne(w.chute / 0.7)) * 1.5; w.y = joue && x.e === BALANCE ? corps(a)[1] : py; } w.z = pz;
      let d = (face - w.face) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; w.face += d * Math.min(1, dt * 14); if (joue && (x.e === VOL)) w.penche += (penche - w.penche) * Math.min(1, dt * 10); else w.penche = penche;
      // La bascule tourne autour du milieu du corps ; l'ordre ZYX garde « roule » dans le plan de l'écran.
      const s = Math.sin(w.penche) * pivot, co = Math.cos(w.penche) * pivot; o.visible = true; o.scale.setScalar(1); if (roule) { o.rotation.order = 'ZYX'; o.rotation.set(0, w.face, roule); } else { o.rotation.order = 'YXZ'; o.rotation.set(w.penche, w.face, 0); } o.position.set(px - Math.sin(w.face) * s, py + pivot - co, pz - Math.cos(w.face) * s); p.pose = geste; w.px = px; w.py = py; w.pz = pz;
    },
    fx([kind, fx, fz, pid, b, c], world) {
      const w = vus.get(pid), moi = mien(pid), tape = (k) => { world.shake = Math.max(world.shake, k); };
      if (kind === 'elance') { son('elance'); jette(BRANCHE[0], BRANCHE[1], K.Z, 8, FEUILLES, { feuille: true, taille: 0.6, haut: 2, poids: 4, vie: 1.4 }); if (w) w.chute = 9; }
      else if (kind === 'lache' || kind === 'craque') { son(kind); lache = true; if (w) { const vy = Math.tan(a) * b; Object.assign(w, { sort: true, vx: b, vy: Number.isFinite(vy) ? borne(vy, -25, 25) : 0, x: fx, y: c }); } libreV *= 0.6; if (kind === 'craque') { jette(NOEUD[0], NOEUD[1], K.Z, 16, FEUILLES, { feuille: true, taille: 0.7, haut: 2, poids: 5, vie: 1.6 }); if (vraie()) hud.titre('Crac !', '', 0.9); } else jette(fx, c, K.Z, 5, FEUILLES, { feuille: true, taille: 0.5, haut: 1.5, poids: 4 }); }
      else if (kind === 'pose') {
        son('plouf'); if (w) { w.chute = 0; w.dist = b; w.x = fx; if (!w.vx) w.vx = 1; } jette(fx, 0.2, fz, 26, TERRE, { force: 1.2, taille: 0.26 }); jette(fx, 0.3, fz, 8, FEUILLES, { feuille: true, taille: 0.5, haut: 3, poids: 6 }); tape(moi ? 0.35 : 0.18);
        const tete = x && b > 0 && x.j.every((l) => l[0] === pid || l[2] < b); son(c ? 'record' : !b ? 'rate' : tete ? 'tete' : 'distance'); if (vraie()) hud.titre(c ? 'Nouveau record !' : b ? `${b} m` : 'Zéro mètre…', c ? `${b} m` : b && tete && x.j.some((l) => l[2] >= 0 && l[0] !== pid) ? 'En tête !' : '', 1.7); if (c) jette(fx, 2, fz, 60, FETE, { force: 2, taille: 0.24, haut: 8, poids: 9, vie: 1.8 });
      } else if (kind === 'fin') { son('fin'); if (vraie()) setTimeout(() => { if (fin >= 0) hud.titre(rang.length > 1 ? 'Rois de la jungle !' : 'Roi de la jungle !', '', 3); }, 60); } else return false;
      return true;
    },
    film() { return x && monde && cam.pret ? film : null; },
    update(_, dt, people, world) {
      monde = world; suivre(world, dt); uN.value = 0; if (world.panel === 'resultats') hud.titre(); hud.passe(dt); if (!x) return; D.anime(temps, peur);
      const lots = [D.brins, D.anneaux, D.feuilles, D.bulles, D.mats, D.fanions]; for (const m of lots) m.count = 0;
      // La liane, d'autant plus courbée qu'elle est molle, et son petit bout qui dépasse des mains
      bout(main); const tenue = (x.e <= PRET || x.e === BALANCE) && !lache && prise > 0.35, N = 18, creux = 0.15 + mou * 2.1 * (tenue ? 1 : 0.12), alea1 = K.TENUE - x.t < K.CRAC && x.e === BALANCE ? Math.sin(temps * 60) * 0.05 : 0; A.copy(noeud); A.y -= 0.35;
      for (let i = 1; i <= N; i++) { const k = i / N; B.lerpVectors(noeud, main, k); B.y -= 0.35 * (1 - k) + Math.sin(k * PI) * creux * (tenue ? 1 : 0.3); B.x += alea1 * Math.sin(k * PI * 3) + Math.sin(k * PI) * (tenue ? 0 : libreV * -0.1); D.fil(D.brins, A, B, 0.17); A.copy(B); }
      for (let i = 1; i <= 3; i++) { B.set(main.x + (tenue && x.e === BALANCE ? Math.sin(a) : 0.05) * 0.3 * i, main.y - 0.3 * i, main.z); D.fil(D.brins, A, B, 0.17 - i * 0.025); A.copy(B); }
      // Fanions aux points de chute, distances, record
      const record = x.r / K.METRE; D.record.position.set(record, 0.05 + Math.sin(temps * 2) * 0.06, 1.9); D.record.rotation.y = temps * 0.8; let k = 0;
      const s = 0.031 * cam.l * (x.e === VOL || x.e === LIT ? 0.8 : 1), poses = [...vus].filter(([, w]) => w.etat === 2).sort((p, q) => p[1].dist - q[1].dist); poses.forEach(([, w], i) => { const d = i ? poses[i - 1][1] : null; w.etage = d && (w.dist - d.dist) / K.METRE < s * 2.1 ? (d.etage + 1) % 4 : 0; }); // deux distances proches : l'une au-dessus de l'autre
      for (const [pid, w] of vus) {
        const p = people.get(pid); if (!p?.goal || k >= 8) continue; const c = COLORS[p.color], e = D.etiquettes[k], montree = w.dist >= 0 && w.chute > 0.35 && (w.etat === 2 || (pid === x.q && x.e >= LIT)); e.s.visible = false;
        if (montree) { const g = Math.min(1, (w.chute - 0.35) * 4), fx = w.dist > 0 ? w.dist / K.METRE : p.goal.x; D.met(D.mats, fx, 0, K.Z - 0.9, 0, 0, 0, 1, g, 1); D.met(D.fanions, fx + 0.05, 2.1 * g, K.Z - 0.9, 0, Math.sin(temps * 2.4 + k) * 0.22, 0, g, g, g, c);
          if (w.etat === 2 && fin < 0) { D.ecris(e, `${w.dist} m`, '#ffffff', c); e.s.visible = true; e.s.scale.set(s * 2.5, s, 1); e.s.position.set(fx + 0.6, 3.3 + w.etage * s * 0.8, K.Z - 0.9); } }
        if (pid === x.q && fin < 0 && x.e >= BALANCE && x.e <= VOL) { const h = borne(1 - w.y * 0.04, 0.45, 1); D.met(D.anneaux, w.x, 0.1, K.Z, 0, 0, 0, 0.95 * h, 1.4, 0.95 * h, c); if (x.e === VOL && Math.random() < dt * 30) jette(w.x, w.y, K.Z, 1, [c, '#ffffff'], { force: 0.2, haut: 0.4, poids: 2, taille: 0.3, vie: 0.6 }); }
        k++;
      }
      for (; k < 8; k++) D.etiquettes[k].s.visible = false;
      if (fin >= 0 && Math.random() < dt * 26) { const w = vus.get(rang[Math.floor(Math.random() * rang.length)]); if (w) jette(w.x + (Math.random() - 0.5) * 8, 8, K.Z + (Math.random() - 0.5) * 3, 2, FETE, { force: 0.5, haut: 0.6, poids: 3, taille: 0.26, vie: 2.2 }); }
      if (Math.random() < dt * 2) jette(cam.x + (Math.random() - 0.5) * cam.l, 11 + Math.random() * 4, 6 + Math.random() * 3, 1, FEUILLES, { feuille: true, force: 0.4, haut: 0, poids: 0.7, taille: 0.7, vie: 5 }); // quelques feuilles tombent
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; if (q.f) q.vy = Math.max(q.vy, -2.2); q.x += (q.vx + (q.f ? Math.sin(temps * 3 + q.r) * 0.6 : 0)) * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.08) { q.y = 0.08; q.vy = Math.abs(q.vy) * 0.3; q.vx *= 0.6; q.vz *= 0.6; } const s = q.s * Math.min(1, q.t * 4); if (q.f) D.met(D.feuilles, q.x, q.y, q.z, temps * 2 + q.r, q.r * 2, Math.sin(temps * 2 + q.r), s, s, s, q.c); else D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, s, s, s, q.c); }
      D.montre(...lots);
    },
    get arrive() { return arrivee >= 0; },
  };
}
