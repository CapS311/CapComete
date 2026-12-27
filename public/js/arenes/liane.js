// Arène de Lâche pas la liane ! : une jungle vue de côté ; chacun son tour, on se balance et on s'envole (décor : liane/decor.js et blender/liane.py ; pastilles et titres : liane/ecran.js ; sons : liane/sons.js).
import { avec } from '../brume/capture.js';
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { LIANE as K, attente, balancer, corps, duree, vol } from '/shared/liane.js';
import { loadPack, uN } from '../brume/paquet.js';
import { OS } from '../brume/os.js';
import { NOEUD, V, construire } from './liane/decor.js';
import { ecran } from './liane/ecran.js';
import { son } from './liane/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); };
const RETOUR = 0, PRET = 1, BALANCE = 2, VOL = 3, LIT = 4, FIN = 5, TAILLE = 1.3, MAINS = 1.72 * TAILLE, DEVANT = 0.3 * TAILLE, MILIEU = 0.95 * TAILLE, FEUILLES = ['#8bd151', '#62b83e', '#c4e86a'], TERRE = ['#dcc98a', '#c9a86a', '#8cc24a'], FETE = ['#ffd93b', '#ff7fb0', '#7fd0ff', '#8dff7a', '#ffffff'];
// ---------- Gestes ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); m.lL.rotation.set(0, 0, 0); m.lR.rotation.set(0, 0, 0); m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
// Milieu des deux mains, dans le repère du personnage : chaque skin a ses bras, on mesure donc les siens.
const g1 = V(), g2 = V(), mg = new THREE.Matrix4();
function mains(h, out) {
  if (!h.osMains) { const l = []; h.root.traverse((o) => { if (o.isBone && /(Left|Right)Hand$/.test(o.name)) l.push(o); }); h.osMains = l; }
  const { aL, aR } = h.membres; h.root.updateWorldMatrix(true, true); mg.copy(h.root.matrixWorld).invert();
  if (h.osMains.length === 2) { g1.setFromMatrixPosition(h.osMains[0].matrixWorld); g2.setFromMatrixPosition(h.osMains[1].matrixWorld); }
  else { const os = (h.osJeu ??= (() => { let s = null; aL.traverse((o) => { if (o.isSkinnedMesh) s ??= o.skeleton; }); return s; })())?.bones; if (!os) return false; g1.set(0, -0.48, 0).applyMatrix4(os[OS.pli(0) + 4].matrixWorld).applyMatrix4(aL.matrixWorld); g2.set(0, -0.48, 0).applyMatrix4(os[OS.pli(1) + 4].matrixWorld).applyMatrix4(aR.matrixWorld); }
  out.addVectors(g1, g2).multiplyScalar(0.5).applyMatrix4(mg); return Number.isFinite(out.y);
}
const GESTES = { // MAINS, DEVANT : où les mains serrent la liane, au-dessus des pieds et devant le visage ; MILIEU : milieu du corps ; TAILLE : personnages un peu grandis, pour les lire de loin
  attend: (T, i, regard) => avec('repos', (m) => { raz(m); const w = Math.sin(T * 2.2 + i * 1.9); m.body.rotation.z = w * 0.025; m.head.rotation.set(-0.08, regard, 0); m.aL.rotation.set(-0.15 + w * 0.04, 0, -0.22); m.aR.rotation.set(-0.15 - w * 0.04, 0, 0.22); }),
  encourage: (T, i, regard) => avec('danse', (m) => { raz(m); const w = Math.sin(T * 9 + i * 2); m.body.position.y = Math.abs(w) * 0.12; m.head.rotation.set(-0.1, regard, 0); m.aL.rotation.set(0, 0, -2.5 + w * 0.3); m.aR.rotation.set(0, 0, 2.5 + w * 0.3); }),
  // k : jambes, de -1 (derrière) à 1 (devant) ; les deux mains se rejoignent sur la liane, devant le visage
  pend: (T, k, serre = 1) => (m) => { raz(m); const w = Math.sin(T * 7) * 0.05; m.aL.rotation.set(-2.42, 0, 0.5 * serre); m.aR.rotation.set(-2.58, 0, -0.5 * serre); m.head.rotation.x = -0.06 - k * 0.1; m.lL.rotation.set(-0.35 - k * 0.75 + w, 0, -0.05); m.lR.rotation.set(-0.1 - k * 0.65 - w, 0, 0.05); },
  // k : 0 au départ, 1 en plein vol, puis les pieds devant pour se poser
  vole: (T, pose) => (m) => { raz(m); const w = Math.sin(T * 9), c = 1 - pose; m.aL.rotation.set(-0.5 * pose, 0, -1.5 - 0.9 * c + w * 0.16); m.aR.rotation.set(-0.5 * pose, 0, 1.5 + 0.9 * c - w * 0.16); m.lL.rotation.set(0.25 * c + w * 0.3 * c - 0.75 * pose, 0, -0.12); m.lR.rotation.set(0.25 * c - w * 0.3 * c - 0.5 * pose, 0, 0.12); m.head.rotation.x = -0.45 * c; },
  glisse: (k) => (m) => { raz(m); m.body.position.y = -0.28 * k; m.body.rotation.x = 0.25 * k; m.lL.rotation.set(-0.95 * k, 0, -0.1); m.lR.rotation.set(-0.25 * k, 0, 0.1); m.aL.rotation.set(0.5 * k, 0, -0.25 - 1.1 * k); m.aR.rotation.set(0.5 * k, 0, 0.25 + 1.1 * k); },
  boule: () => (m) => { raz(m); m.body.rotation.x = 0.5; m.head.rotation.x = 0.5; m.lL.rotation.set(-1.9, 0, -0.1); m.lR.rotation.set(-1.9, 0, 0.1); m.aL.rotation.set(-1.3, 0, -0.1); m.aR.rotation.set(-1.3, 0, 0.1); },
  sonne: (T) => (m) => { raz(m); const w = Math.sin(T * 5); m.body.rotation.z = w * 0.1; m.head.rotation.set(0.15, 0, w * 0.2); m.lL.rotation.set(-1.45, 0, -0.35); m.lR.rotation.set(-1.45, 0, 0.35); m.aL.rotation.set(-0.3, 0, -0.5); m.aR.rotation.set(-0.3, 0, 0.5); },
};
let pack = null, decor = null;
export const loadLiane = async () => { pack ??= await loadPack('liane'); };
export const lianeReady = () => !!pack;

export function buildLiane(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [], A = V(), B = V(), main = V(0, K.PIVOT - K.CORDE, K.Z);
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, etape = -1, tour = 0, peur = 0, prise = 1, lache = false, sens = 0, cote = 1, alerte = -1, rang = [];
  const ici = { a: 0, v: 0, g: 0 }, loin = { a: 0, v: 0, g: 0 }; let folle = 0; let snap = null; // la liane affichée, et celle du serveur prolongée jusqu'à maintenant
  let envol = null; // saut en cours à l'écran : { s : départ, t, d : durée, dx, dy : écart au lâcher, pose : arrivée reçue du serveur }
  let phi = 0, dphi = 0, jambes = 0, tourne = 0, amp = 0, retour = null; // corps au bout de la liane ; amplitude pour la caméra
  const cam = { x: 0, y: 6.6, l: 24, pret: false };
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai';
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.16, haut = 3.5, vie = 0.9, poids = 13, feuille = false } = {}) => { for (let i = 0; i < n && bouts.length < 380; i++) { const g = Math.random() * PI * 2, f = Math.random() * 3 * force; bouts.push({ x: px, y: py, z: pz, vx: Math.cos(g) * f, vy: (0.3 + Math.random()) * haut, vz: Math.sin(g) * f, s: taille * (0.5 + Math.random()), t: vie * (0.7 + Math.random() * 0.6), p: poids, r: Math.random() * 6, f: feuille, c: cs[Math.floor(Math.random() * cs.length)] }); } };
  const vide = () => { vus.clear(); bouts.length = 0; for (const e of D.etiquettes) e.s.visible = false; };
  decor.vide = vide;
  const nouveau = (n) => ({ n, x: 0, y: K.PLATEFORME, z: 0, face: 0, roule: 0, penche: 0, etat: 0, dist: null, chute: 9, px: 0, vx: 0, bond: 9, de: null, place: null });

  // ---------- La liane ---------- une vraie corde : des points reliés, qui gardent leur élan
  const N = 24, FIL = 20, PAS = 1 / 240, noeuds = Array.from({ length: N + 1 }, () => { const p = V(0, 0, K.Z); p.ox = p.oy = 0; return p; }); let maille = K.CORDE / FIL, avantX = 0, avantY = 0, reste = 0;
  const droite = () => { for (let i = 0; i <= N; i++) { const p = noeuds[i]; p.x = p.ox = 0; p.y = p.oy = K.PIVOT - K.CORDE * i / FIL; } avantX = 0; avantY = K.PIVOT - K.CORDE; };
  droite();
  function corde(dt, tenue) {
    // Tendue en bas, elle prend du mou dès qu'elle remonte.
    const mou = tenue ? 0.13 * doux((Math.abs(ici.a) - 0.6) / 1.2) : 0; maille += (K.CORDE * (1 + mou) / FIL - maille) * Math.min(1, dt * 9); reste += dt; const n = Math.min(24, Math.floor(reste / PAS)); reste = Math.min(PAS, reste - n * PAS); const fx = avantX, fy = avantY;
    for (let k = 1; k <= n; k++) {
      for (let i = 1; i <= N; i++) { const p = noeuds[i], f = i > FIL ? 0.992 : 0.9965, vx = (p.x - p.ox) * f, vy = (p.y - p.oy) * f; p.ox = p.x; p.oy = p.y; p.x += vx; p.y += vy - 26 * PAS * PAS; }
      for (let i = 1; i < N; i++) { const a = noeuds[i - 1], b = noeuds[i], c = noeuds[i + 1], dx = (a.x + c.x) / 2 - b.x, dy = (a.y + c.y) / 2 - b.y; b.x += dx * 0.12; b.y += dy * 0.12; if (i > 1) { a.x -= dx * 0.06; a.y -= dy * 0.06; } c.x -= dx * 0.06; c.y -= dy * 0.06; } // un peu raide : elle s'arrondit au lieu de se casser
      const hx = fx + (main.x - fx) * k / n, hy = fy + (main.y - fy) * k / n;
      for (let r = 0; r < 12; r++) {
        noeuds[0].set(0, K.PIVOT, K.Z); if (tenue) noeuds[FIL].set(hx, hy, K.Z);
        for (let j = 1; j <= N; j++) { const i = r % 2 ? N + 1 - j : j, a = noeuds[i - 1], b = noeuds[i], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1e-4, e = (l - maille) / l, wa = i === 1 || (tenue && i - 1 === FIL) ? 0 : 1, wb = tenue && i === FIL ? 0 : 1, w = e / (wa + wb || 1); a.x += dx * w * wa; a.y += dy * w * wa; b.x -= dx * w * wb; b.y -= dy * w * wb; }
      }
      if (tenue) noeuds[FIL].set(hx, hy, K.Z);
    }
    if (n) { avantX = tenue ? main.x : noeuds[FIL].x; avantY = tenue ? main.y : noeuds[FIL].y; }
  }

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; hud.cote(!vraie()); hud.montre(arrivee < 0 && fin < 0);
    if (arrivee >= 0) arrivee = x.t > 0 || x.e > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    if (x.q !== tour || (x.e < etape && x.e === RETOUR)) { // au suivant : la caméra revient à l'arbre, il attrape la liane
      const premier = !tour; if (envol?.pose) atterrit(envol.pose); tour = x.q; envol = null; lache = false; ici.a = ici.v = ici.g = loin.a = loin.v = loin.g = ici.b = ici.d = loin.b = loin.d = 0; folle = 0; phi = dphi = jambes = tourne = amp = 0; alerte = -1; sens = 0; retour = cam.pret && !premier ? { t: 0, x: cam.x, y: cam.y, l: cam.l } : null; if (Math.abs(cam.x) > 25 || premier) droite(); const w = vus.get(x.q); if (w) { w.de = [w.x, w.y, w.z]; w.bond = 0; } prise = 0; if (arrivee < 0) { son('grimpe'); if (vraie() && mien(x.q)) hud.titre('À toi !', '', 1.5); }
    }
    if (x.e !== etape) { etape = x.e; if (x.e === BALANCE) { Object.assign(ici, { a: x.a, v: x.v, g: x.k, b: x.b2, d: x.d }); Object.assign(loin, ici); snap = s; } }
    for (const [pid, etat, dist] of x.j) { const w = vus.get(pid); if (w) { w.etat = etat; w.dist = dist; } }
    if (x.g >= 0) { if (fin < 0) { if (envol?.pose) atterrit(envol.pose); envol = null; fin = 0; const max = Math.max(...x.j.map((l) => l[2] ?? -999)); rang = x.j.filter((l) => l[2] === max).map((l) => l[0]); } fin += dt; }
    if (retour) { retour.t += dt; if (retour.t > 1.4) retour = null; } prise = Math.min(1, prise + dt / 0.75);
    if (x.e === BALANCE && !lache) {
      // Le même calcul qu'au serveur, image par image ; l'écart avec lui se résorbe sans à-coup.
      if (snap !== s) { snap = s; loin.a = x.a; loin.v = x.v; loin.g = x.k; loin.b = x.b2; loin.d = x.d; } else balancer(loin, x.i, dt); balancer(ici, x.i, dt); const k = 1 - Math.exp(-dt * 5); ici.a += (loin.a - ici.a) * k; ici.v += (loin.v - ici.v) * k; ici.g += (loin.g - ici.g) * k;
      const n = Math.sign(ici.v); if (n !== sens) { sens = n; if (x.t > 0.4 && mien(x.q)) son('grince'); } if (cote * ici.a < 0) son('passe', borne(Math.abs(ici.v) / 8)); cote = ici.a || 1;
      if (ici.g > 0.12 && Math.random() < dt * 60 * ici.g) jette(main.x, main.y - 1, K.Z, 1, ['#fff3a0', '#ffb52e', '#ff7a3a'], { force: 0.3, haut: 0.4, poids: 1.5, taille: 0.2 + ici.g * 0.25, vie: 0.55 }); // plus elle va vite, plus elle laisse d'étincelles
      const f = ici.g < 0.1 ? 0 : ici.g < 0.35 ? 1 : 2; if (f > folle) { folle = f; if (vraie()) hud.titre(f > 1 ? 'Liane folle !' : 'Elle s’emballe !', '', 0.9); }
      const tient = (1 - x.u) * K.TENUE / (1 + K.USURE * x.k); if (tient < K.CRAC) { const c = Math.ceil(tient * 2); if (c !== alerte) { alerte = c; son('grince'); jette(NOEUD[0], NOEUD[1] - 0.3, K.Z, 3, FEUILLES, { feuille: true, taille: 0.5, haut: 1, poids: 4 }); if (vraie() && tient > K.CRAC - 0.6) hud.titre('Ça craque !', 'Lâche !', 1.1); } }
    } else if (x.e <= PRET) { ici.a = Math.sin(temps * 1.6) * 0.03 * prise; ici.v = 0; }
    const tenue = x.e <= PRET || (x.e === BALANCE && !lache); amp += (Math.hypot(ici.a, ici.v / K.W / (1 + ici.g)) * (tenue ? 1 : 0) - amp) * Math.min(1, dt * 1.7);
    if (tenue) {
      main.set(Math.sin(ici.a) * K.CORDE, K.PIVOT - Math.cos(ici.a) * K.CORDE, K.Z);
      // Le corps pend au bout de la liane : il traîne derrière elle, puis la rattrape.
      const cible = ici.a - borne(ici.v * 0.075, -0.6, 0.6); for (let i = 0; i < 4; i++) { dphi += ((cible - phi) * 95 - dphi * 13) * dt / 4; phi += dphi * dt / 4; } phi = borne(phi, ici.a - 0.85, ici.a + 0.85); jambes += (borne(ici.v * 0.16 + dphi * 0.05 + (x.e === BALANCE ? x.i * 0.25 : 0), -1, 1) - jambes) * Math.min(1, dt * 8);
    }
    corde(dt, tenue);
    if (envol) { envol.t += dt; if (x.e === VOL) envol.t += borne(x.t - envol.t, -0.1, 0.1) * Math.min(1, dt * 3); else envol.t += Math.max(0, envol.d + x.t - envol.t) * Math.min(1, dt * 6); if (envol.t >= envol.d && envol.pose) { const p = envol.pose; envol = null; atterrit(p); } }
    peur += ((envol ? 1 : 0) - peur) * Math.min(1, dt * 2.5);
    hud.record(x.r, x.b); hud.liste(x.j.map(([pid, , d]) => { const w = vus.get(pid); return [pid, envol && pid === x.q && w ? Math.round(w.x * K.METRE) : d ?? 0]; }), fin < 0 ? x.q : 0, world);
    cadrer(dt);
  }
  function atterrit([, fx, fz, pid, b, c]) {
    const w = vus.get(pid), moi = mien(pid), fort = borne(b / 160, 0.25, 1); son('plouf'); if (w) { w.chute = 0; w.dist = b; w.x = fx; w.vx ||= 1; }
    jette(fx, 0.2, fz, 14 + 26 * fort, TERRE, { force: 0.7 + fort, taille: 0.24, haut: 2.5 + 3 * fort }); jette(fx, 0.3, fz, 10, FEUILLES, { feuille: true, taille: 0.5, haut: 3, poids: 6 }); monde.shake = Math.max(monde.shake, (moi ? 0.4 : 0.22) * fort);
    const tete = x && b > 0 && x.j.every((l) => l[0] === pid || (l[2] ?? -999) < b); son(c ? 'record' : b <= 0 ? 'rate' : tete ? 'tete' : 'distance');
    if (vraie() || b) hud.titre(`${b} m`.replace('-', '−'), c ? 'Nouveau record !' : tete && x.j.some((l) => l[2] !== null && l[0] !== pid) ? 'En tête !' : '', 2, true); if (c) jette(fx, 2, fz, 60, FETE, { force: 2, taille: 0.2, haut: 8, poids: 9, vie: 1.8 });
  }

  // ---------- Caméra ---------- (x, y : centre ; l : largeur montrée ; de côté : serrée au départ, elle recule avec l'élan, suit le vol, puis se colle à l'arrivée)
  const film = { eye: V(), look: V(), fov: 30 }, format = () => Math.max(0.6, monde?.camera.aspect ?? 1.7);
  let ecart = null;
  function visee() {
    const w = vus.get(x.q), px = w ? w.px : 0, k = doux((amp - 0.15) / 1.9), jeu = [0.3 + k * 0.5, 6.7 + k * 3.1, 24 + k * 19];
    if (arrivee >= 0) { const q = doux((arrivee - 0.6) / 2.7), g = x.r / K.METRE; return [g - 1 + (jeu[0] - g + 1) * q, 5 + (jeu[1] - 5) * q + Math.sin(q * PI) * 7, 18 + (jeu[2] - 18) * q + Math.sin(q * PI) * 24]; }
    if (fin >= 0) { const l = rang.map((pid) => vus.get(pid)?.px ?? 0), g = Math.min(...l), d = Math.max(...l); return [(g + d) / 2, 2.3, Math.max(9.5, d - g + 9)]; }
    if (envol) { const h = w?.y ?? 0; return [px - 3, Math.max(7.6, h - 1.5), 40 - borne((h - 20) / 40) * 6]; }
    if (x.e === LIT || lache) return [px + 1.3, 2.35, 10.4];
    if (retour) { const q = doux(retour.t / 1.4); return [retour.x + (jeu[0] - retour.x) * q, retour.y + (jeu[1] - retour.y) * q + Math.sin(q * PI) * 2.5, retour.l + (jeu[2] - retour.l) * q + Math.sin(q * PI) * 14]; }
    return jeu;
  }
  // Un changement de plan laisse un écart, qui se referme vite : la caméra ne prend jamais de retard sur un sauteur lancé à toute allure.
  let plan = '';
  function cadrer(dt) {
    const [cx, cy, l] = visee(), p = arrivee >= 0 ? 'a' : fin >= 0 ? 'f' : envol ? 'v' : x.e === LIT || lache ? 'l' : 'j'; if (!cam.pret) { ecart = null; cam.pret = true; } else if (p !== plan && p !== 'j') ecart = { x: cam.x - cx, y: cam.y - cy, l: cam.l - l }; else if (p !== plan && !retour) ecart = null; plan = p;
    if (ecart) { const k = Math.exp(-dt * (p === 'v' ? 2.6 : p === 'l' ? 7 : 4)); ecart.x *= k; ecart.y *= k; ecart.l *= k; } cam.x = cx + (ecart?.x ?? 0); cam.y = cy + (ecart?.y ?? 0); cam.l = l + (ecart?.l ?? 0);
    const large = cam.l * Math.max(1, 1.5 / format()), dist = large / 2 / format() / Math.tan(film.fov * PI / 360); film.eye.set(cam.x, cam.y + dist * 0.045, K.Z + dist); film.look.set(cam.x, cam.y, K.Z);
    // En montant, le ciel vire au bleu nuit de l'espace.
    D.hauteur(cam.y, cam.x, temps, envol ? vus.get(x.q) : null); if (api.ton) { const h = doux((cam.y - 26) / 34); api.ton.top = teinte.set(api.mood.top).lerp(nuit, h).getStyle(); api.ton.low = teinte.set(api.mood.low).lerp(violet, h).getStyle(); }
  }
  const teinte = new THREE.Color(), nuit = new THREE.Color('#1d1a6b'), violet = new THREE.Color('#4a48b8');

  const api = {
    id: 'liane', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 30, cam: [0.3, 8, 40], vise: [0.3, 6.7, K.Z], ombre: 40, recul: 1.22,
    mood: { sun: '#fff1c9', sunI: 2.7, dir: [10, 26, 18], sky: '#dcf2e4', ground: '#d6e6a8', hemi: 1.9, env: 0.3, expo: 0.82, bloom: 0, fog: '#d2f0c8', near: 60, far: 200, top: '#1b6fea', low: '#8accff' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = etape = -1; fin = -1; tour = 0; Object.assign(ici, { a: 0, v: 0, g: 0, b: 0, d: 0 }); Object.assign(loin, ici); snap = envol = retour = ecart = null; phi = dphi = jambes = tourne = amp = peur = 0; prise = 1; lache = false; rang = []; cam.pret = false; droite(); arrivee = msg?.lead ? 0 : -1; hud.titre(); uN.value = 0; if (msg?.lead) hud.titre('Lâche pas la liane !', 'Un seul saut chacun', 2.8); },
    quitte(world) { vide(); hud.fin(); for (const p of (world ?? monde)?.people.values() ?? []) { p.pose = null; const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); p.h.root.scale.setScalar(1); } },
    tient(p, dt) {
      if (monde) suivre(monde, dt); const o = p.h.root; if (!x || !p.goal) { o.visible = false; return; }
      const i = x.o.indexOf(p.pid); let w = vus.get(p.pid); if (!w) { vus.set(p.pid, w = nouveau(i)); const [ax, az] = attente(i, x.o.length); Object.assign(w, { x: ax, z: az, place: [ax, K.PLATEFORME, az] }); w.de = w.place; }
      w.bond += dt; w.chute += dt; const joue = p.pid === x.q && fin < 0, jeu = vus.get(x.q), vers = (qx, qz) => borne(Math.atan2((jeu?.px ?? 0) - qx, 3 + K.Z - qz), -1, 1); let geste, px, py, pz, face = 0, roule = 0, vif = 14; // roule : dans le plan de l'écran, autour des pieds
      if (joue && (x.e <= PRET || (x.e === BALANCE && !lache))) { // au bout de la liane, les mains devant le visage
        const u = noeuds[FIL - 2], ux = u.x - main.x, uy = u.y - main.y, l = Math.hypot(ux, uy) || 1, devant = (ux * Math.cos(phi) + uy * Math.sin(phi)) / l; // si la liane part vers la nuque, il se tourne vers nous : elle passe toujours devant lui
        tourne += (doux((0.3 - devant) / 0.6) - tourne) * Math.min(1, dt * 9); w.face = PI / 2 - tourne * 1.35; face = w.face; roule = phi; w.tenues ??= V(0, MAINS / TAILLE, DEVANT / TAILLE); if (w.pend && mains(p.h, A)) w.tenues.lerp(A, Math.min(1, dt * 14)); w.pend = true; const haut = w.tenues.y * TAILLE, loin = Math.max(0.2, w.tenues.z) * TAILLE, fx = Math.sin(face) * loin, fz = Math.cos(face) * loin, c = Math.cos(phi), n = Math.sin(phi);
        px = main.x + n * haut - fx * c; py = main.y - c * haut - fx * n; pz = K.Z - fz; geste = GESTES.pend(temps, jambes); const k = arrivee >= 0 ? 1 : borne(w.bond / 0.75);
        if (k < 1) { const d = w.de ?? w.place, proche = Math.hypot(d[0], d[1] - K.PLATEFORME) < 6 ? d : w.place, q = doux(k); px = proche[0] + (px - proche[0]) * q; py = proche[1] + (py - proche[1]) * q + Math.sin(k * PI) * 1.3; pz = proche[2] + (pz - proche[2]) * q; if (k < 0.55) geste = GESTES.boule(); }
        w.roule = roule; w.x = main.x; w.y = main.y - 1; w.enVol = false;
      } else if (joue && envol) { w.pend = false;
        const [qx, qy] = vol(envol.s, Math.min(envol.t, envol.d)), k = Math.exp(-envol.t * 9), reste = envol.d - envol.t, pose = doux(1 - reste / 0.55), vy = envol.s[3] - K.VOL * envol.t, avant = envol.s[2] >= 0; w.vx = envol.s[2]; w.x = qx + envol.dx * k; w.y = qy + envol.dy * k; w.z = K.Z + envol.dz * k;
        face = avant ? PI / 2 : -PI / 2; const haut = envol.haut > 42 ? doux((envol.t / envol.d - 0.3) / 0.42) * PI * 2 : 0; let but = -(Math.atan2(Math.abs(envol.s[2]), vy) * (1 - pose) * (vy > 0 ? 1 : Math.max(0.55, 1 + vy / 60))) * (avant ? 1 : -1); // les très grands sauts font une galipette dans l'espace
        if (envol.fr === undefined) { envol.fr = w.roule - Math.round((w.roule - but) / (PI * 2)) * PI * 2; } envol.fr += (but - envol.fr) * Math.min(1, dt * 7); roule = envol.fr - haut; vif = 9; geste = haut > 0.4 && haut < PI * 2 - 0.4 ? GESTES.boule() : GESTES.vole(temps, pose);
        px = w.x + Math.sin(roule) * MILIEU; py = w.y - Math.cos(roule) * MILIEU + 0.45 * pose; pz = w.z; w.roule = roule; w.enVol = true;
      } else if ((joue && (x.e === LIT || lache)) || w.etat === 2) { // retombé : une glissade, puis il attend à côté de son fanion
        if (w.dist !== null) w.x = w.dist / K.METRE; const c = w.chute, sx = Math.sign(w.vx) || 1, bien = w.dist > 0 && w.dist >= Math.max(...x.j.map((l) => l[2] ?? -999)), recule = joue ? 0 : doux((c - 2.2) / 0.7), g = borne(c / 0.55), long = borne(Math.abs(w.vx) / 45, 0.3, 1) * 2.2; px = w.x + sx * (1 - (1 - g) ** 3) * long; py = 0; pz = K.Z - recule * (1.5 + (i % 4) * 0.62); w.y = 0;
        if (w.dist !== null && w.dist <= 0 && fin < 0) { geste = GESTES.sonne(temps); face = 0.3; py = -0.42 * TAILLE + Math.max(0, Math.sin(g * PI)) * 0.5; vif = 8; } // vers l'arrière : sur les fesses, tout étourdi
        else { const recoit = 1 - doux((c - 0.35) / 0.4); face = c < 0.7 ? sx * PI / 2 : 0.35; vif = 7; geste = recoit > 0.02 ? GESTES.glisse(recoit) : (fin >= 0 ? rang.includes(p.pid) : bien && c < 3.5) ? GESTES.encourage(temps, i, 0) : GESTES.attend(temps, i, joue ? 0 : vers(px, pz)); if (fin >= 0 && rang.includes(p.pid)) py += Math.abs(Math.sin(temps * 5 + i)) * 0.7; }
        w.roule += (0 - w.roule) * Math.min(1, dt * 16); roule = w.roule = Math.abs(w.roule) < 0.002 ? 0 : w.roule % (PI * 2);
      } else { const [ax, ay, az] = w.place; px = ax; py = ay; pz = az; w.x = px; w.y = py; w.z = pz; w.roule = 0; geste = envol && (jeu?.x ?? 0) > 8 ? GESTES.encourage(temps, i, 0.5) : GESTES.attend(temps, i, vers(ax, az) * 0.8); face = vers(ax, az) * 0.5; }
      let d = (face - w.face) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; w.face += d * Math.min(1, dt * vif);
      o.visible = true; o.scale.setScalar(TAILLE); o.rotation.order = 'ZYX'; o.rotation.set(0, w.face, roule); o.position.set(px, py, pz); p.pose = geste; w.px = px; w.py = py; w.pz = pz;
    },
    fx([kind, fx, fz, pid, b, c], world) {
      const w = vus.get(pid); monde = world;
      if (kind === 'elance') { son('elance'); if (w) w.chute = 9; }
      else if (kind === 'lache' || kind === 'craque') {
        son(kind); lache = true; const c2 = Math.cos(w?.roule ?? 0), n = Math.sin(w?.roule ?? 0); envol = { s: b, t: 0, d: duree(b), haut: b[1] + Math.max(0, b[3]) ** 2 / (2 * K.VOL), dx: 0, dy: 0, dz: 0, pose: null }; if (w) { envol.dx = borne(w.px - n * MILIEU - b[0], -3, 3); envol.dy = borne(w.py + c2 * MILIEU - b[1], -3, 3); envol.dz = w.pz - K.Z; w.chute = 9; }
        if (kind === 'craque') { jette(NOEUD[0], NOEUD[1], K.Z, 16, FEUILLES, { feuille: true, taille: 0.7, haut: 2, poids: 5, vie: 1.6 }); if (vraie()) hud.titre('Crac !', '', 0.9); } else jette(b[0], b[1], K.Z, 6, FEUILLES, { feuille: true, taille: 0.5, haut: 1.5, poids: 4 });
      } else if (kind === 'pose') { const recu = [kind, fx, fz, pid, b, c]; if (envol && envol.t < envol.d) envol.pose = recu; else { envol = null; atterrit(recu); } }
      else if (kind === 'fin') { son('fin'); if (vraie()) setTimeout(() => { if (fin >= 0) hud.titre(rang.length > 1 ? 'Rois de la jungle !' : 'Roi de la jungle !', '', 3); }, 60); } else return false;
      return true;
    },
    film() { return x && monde && cam.pret ? film : null; },
    update(_, dt, people, world) {
      monde = world; suivre(world, dt); uN.value = 0; if (world.panel === 'resultats') hud.titre(); hud.passe(dt); if (!x) return; D.anime(temps, peur);
      const lots = [D.anneaux, D.feuilles, D.bulles, D.mats, D.fanions]; for (const m of lots) m.count = 0;
      D.liane(noeuds);
      // Fanions aux points de chute, distances, record
      const record = x.r / K.METRE; D.record.position.set(record, 0.05 + Math.sin(temps * 2) * 0.06, 1.9); D.record.rotation.y = temps * 0.8; let k = 0;
      const s = Math.min(2, 0.031 * cam.l), poses = [...vus].filter(([, w]) => w.etat === 2).sort((p, q) => p[1].dist - q[1].dist); poses.forEach(([, w], i) => { const d = i ? poses[i - 1][1] : null; w.etage = d && (w.dist - d.dist) / K.METRE < s * 2.1 ? (d.etage + 1) % 4 : 0; }); // deux distances proches : l'une au-dessus de l'autre
      for (const [pid, w] of vus) {
        const p = people.get(pid); if (!p?.goal || k >= 8) continue; const c = COLORS[p.color], e = D.etiquettes[k], montree = w.dist !== null && w.chute > 0.35 && !envol && (w.etat === 2 || (pid === x.q && x.e >= LIT)); e.s.visible = false;
        if (montree) { const g = Math.min(1, (w.chute - 0.35) * 4), fx = w.dist / K.METRE; D.met(D.mats, fx, 0, K.Z - 0.9, 0, 0, 0, 1, g, 1); D.met(D.fanions, fx + 0.05, 2.1 * g, K.Z - 0.9, 0, Math.sin(temps * 2.4 + k) * 0.22, 0, g, g, g, c);
          if (w.etat === 2 && fin < 0) { D.ecris(e, `${w.dist} m`.replace('-', '−'), '#ffffff', c); e.s.visible = true; e.s.scale.set(s * 2.5, s, 1); e.s.position.set(fx + 0.6, 3.3 + w.etage * s * 0.8, K.Z - 0.9); } }
        if (pid === x.q && fin < 0 && x.e >= BALANCE && (envol || !lache)) { const h = borne(1 - w.y * 0.04, 0.45, 1); D.met(D.anneaux, w.x, 0.1, K.Z, 0, 0, 0, 0.95 * h, 1.4, 0.95 * h, c); if (envol && Math.random() < dt * 30) jette(w.x, w.y, K.Z, 1, [c, '#ffffff'], { force: 0.2, haut: 0.4, poids: 2, taille: 0.3, vie: 0.6 }); }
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
  return api;
}
