// Arène de L'ascenseur en panne : une cabine pendue à quatre câbles, une équipe qui la garde droite et un grutier au-dessus (cage, câbles et grue : panne/decor.js et blender/panne.py ; titres : panne/ecran.js ; sons : panne/sons.js ; visages : moches/grimaces.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { PANNE as K, COINS, VISE, COUPE, sol } from '/shared/panne.js';
import { loadPack, uN } from '../brume/paquet.js';
import { V, construire } from './panne/decor.js';
import { grimace } from './moches/grimaces.js';
import { ecran } from './panne/ecran.js';
import { son } from './panne/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); };
const TAILLE = 1.2, CRANS = 14, POUSSIERE = ['#fff2dc', '#ffd9c0', '#e6e0f4'], ETINCELLES = ['#ffd23f', '#ff8a2c', '#ffffff'], CONFETTIS = ['#ff5f95', '#ffd23f', '#29c4c9', '#8f6df0', '#ffffff'], ROUGE = '#ff2f3f', VERT = '#3fdc6a';
const MONTE = 2.6, LACHE = 3.25, ALLUME = 3.6; // ouverture : fin de la montée et « ding », barres lâchées, grue allumée
// ---------- Gestes ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); for (const g of [m.lL, m.lR]) { g.rotation.set(0, 0, 0); g.scale.setScalar(1); } m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const GESTES = {
  accroche: (m, T) => { raz(m); const w = Math.sin(T * 40) * 0.05; m.body.rotation.set(0.12, 0, w); m.head.rotation.set(-0.15, w * 3, 0); m.aL.rotation.set(0.75, 0, -0.95 + w); m.aR.rotation.set(0.75, 0, 0.95 - w); m.lL.rotation.set(-0.25, 0, -0.2 + w); m.lR.rotation.set(-0.25, 0, 0.2 + w); },
  glisse: (m, T) => { raz(m); const w = T * 17; m.body.rotation.x = -0.18; m.aL.rotation.set(Math.sin(w) * 0.5, 0, -1.7 + Math.cos(w) * 0.7); m.aR.rotation.set(-Math.sin(w) * 0.5, 0, 1.7 + Math.cos(w) * 0.7); m.lL.rotation.x = Math.sin(T * 26) * 0.8; m.lR.rotation.x = -Math.sin(T * 26) * 0.8; },
  plonge: (m) => { raz(m); m.body.rotation.x = 1.0; m.head.rotation.x = -0.7; m.aL.rotation.set(-2.7, 0, -0.1); m.aR.rotation.set(-2.7, 0, 0.1); m.lL.rotation.x = 0.9; m.lR.rotation.x = 0.6; },
  aplati: (m, T) => { raz(m); const w = Math.sin(T * 20) * 0.1; m.aL.rotation.set(0, 0, -1.6 + w); m.aR.rotation.set(0, 0, 1.6 - w); m.lL.rotation.z = -0.8; m.lR.rotation.z = 0.8; },
  tombe: (m, T) => { raz(m); const w = Math.sin(T * 24); m.aL.rotation.set(0, 0, -2.5 + w * 0.5); m.aR.rotation.set(0, 0, 2.5 + w * 0.5); m.lL.rotation.set(w * 0.8, 0, -0.3); m.lR.rotation.set(-w * 0.8, 0, 0.3); },
  salut: (m, T) => { raz(m); const w = Math.sin(T * 6) * 0.05; m.body.rotation.x = -0.06; m.head.rotation.x = -0.08; m.aR.rotation.set(-2.72 + w, 0, -0.3); m.aL.rotation.set(0, 0, -0.12); },
  grue: (m, T, v) => { raz(m); const w = Math.sin(T * 5) * 0.08; m.body.rotation.x = 0.12; m.aL.rotation.set(-1.0 + w + v * 0.05, 0, 0.1); m.aR.rotation.set(-1.0 - w - v * 0.05, 0, -0.1); },
  coucou: (m, T) => { raz(m); m.aL.rotation.set(-0.4, 0, -0.5); m.aR.rotation.set(0, 0, 2.7 + Math.sin(T * 13) * 0.35); },
  hisse: (m, T) => { raz(m); const w = Math.sin(T * 4.5); m.body.rotation.z = w * 0.1; m.aR.rotation.set(0, 0, 3.0); m.aL.rotation.set(0, 0, -1.3 + w * 0.35); m.lL.rotation.set(-0.5 + w * 0.25, 0, -0.1); m.lR.rotation.set(0.25 - w * 0.25, 0, 0.1); },
  decu: (m, T) => { raz(m); m.body.rotation.x = 0.3; m.head.rotation.set(0.35, Math.sin(T * 4) * 0.35, 0); m.aL.rotation.set(-0.35, 0, -0.05); m.aR.rotation.set(-0.35, 0, 0.05); },
  joie: (m, T) => { raz(m); const w = Math.sin(T * 9); m.body.position.y = Math.abs(w) * 0.12; m.aL.rotation.set(0, 0, -2.6 + w * 0.25); m.aR.rotation.set(0, 0, 2.6 + w * 0.25); },
};
let pack = null, decor = null;
export const loadPanne = async () => { pack ??= await loadPack('panne'); };
export const panneReady = () => !!pack;

export function buildPanne(renderer) {
  decor ??= construire(pack, renderer); decor.oublie?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [], chutes = [], cables = COINS.map(() => ({ plein: 1, depuis: 9, vise: 0 })), P = V();
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, gagne = false, tic = 99, a = 0, b = 0, haut = 0, grince = 0, cran = -1, dernier = -1, sx = 0, sz = 0, morts = 0, allume = false;
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai';
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.16, haut: h = 3.2, vie = 0.7, poids = 14 } = {}) => { for (let i = 0; i < n && bouts.length < 380; i++) { const w = Math.random() * PI * 2, f = Math.random() * 3 * force; bouts.push({ x: px, y: py, z: pz, vx: Math.cos(w) * f, vy: (0.4 + Math.random()) * h, vz: Math.sin(w) * f, s: taille * (0.5 + Math.random()), t: vie, p: poids, c: cs[Math.floor(Math.random() * cs.length)] }); } };
  const dit = (texte, px, py, pz, fond, grand = false, encre) => { const e = D.gains.reduce((m, g) => (g.vie < m.vie ? g : m)); Object.assign(e, { vie: 1, x: px, y: py, z: pz, moi: grand }); D.ecris(e, texte, fond, encre); };
  const monter = (px, pz, dy = 0) => P.set(px, dy, pz).applyMatrix4(D.cab.matrixWorld); // de la cabine au monde
  const vide = () => { for (const v of vus.values()) v.g?.oublie(); vus.clear(); bouts.length = chutes.length = 0; for (const g of D.gains) { g.s.visible = false; g.vie = 0; } for (const c of cables) Object.assign(c, { plein: 1, depuis: 9, vise: 0 }); D.vide(); a = b = haut = 0; morts = 0; cran = -1; dernier = -1; allume = false; };
  decor.oublie = vide;

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s;
    if (arrivee >= 0) { arrivee = x.t > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt; if (arrivee >= 0) ouverture(world); }
    if (x.g >= 0) { if (fin < 0) { fin = 0; gagne = !x.j.some((l) => l[1]); } fin += dt; }
    if (fin < 0 && x.t > 0.3) hud.titre(); // sur un ordinateur lent, le titre ne reste pas devant le jeu
    const k = 1 - Math.exp(-dt * 22), va = a; a += (x.i[0] - a) * k; b += (x.i[1] - b) * k; const vit = Math.abs(a - va) / Math.max(dt, 0.001);
    if ((grince -= dt) <= 0 && vit > 0.12 && arrivee < 0 && fin < 0) { grince = 0.42 + Math.random() * 0.25; son('grince', borne(vit * 1.2)); }
    const q = world.people.get(x.s); if (q?.goal) { sx += (q.goal.x - sx) * k; sz += (q.goal.z - sz) * k; }
    x.k.forEach(([etat], i) => { const c = cables[i], coupe = etat === COUPE || (fin > 0.15 && gagne); if (coupe) { if (c.plein === 1 || c.depuis > 90) c.depuis = 0; c.depuis += dt; c.plein = 0; } else { c.plein = Math.min(1, c.plein + dt * 3.2); c.depuis = 99; } c.vise = etat === VISE ? c.vise + dt : 0; });
    haut = arrivee >= 0 ? montee(arrivee) : fin >= 0 ? (gagne ? -9 * Math.max(0, fin - 0.5) ** 2 : 2.0 * doux((fin - 0.5) / 3)) : 0;
    const r = Math.ceil(K.DUREE - x.t); if (fin < 0 && arrivee < 0 && r !== tic) { tic = r; hud.compte(r <= 5 && r > 0 ? r : ''); if (r <= 5 && r > 0) son('tic', 5 - r); } if (fin >= 0) hud.compte('');
    const w = arrivee >= 0 && arrivee < MONTE + 0.5 ? Math.sin(arrivee * 26) * 0.035 * (1 - (arrivee / MONTE * 5 % 1)) : 0; D.cab.position.set(0, haut, 0); D.cab.rotation.set(b, 0, -a + w); D.cab.visible = haut > -22; D.cabine();
  }
  // La montée par saccades : cinq à-coups, chacun dépasse un peu puis retombe
  const montee = (t) => { if (t >= MONTE) return Math.sin((t - MONTE) * 24) * 0.14 * Math.exp(-(t - MONTE) * 5); const u = t / MONTE * 5, n = Math.floor(u), f = u - n; return -9 + (n + Math.min(1, f * 2.2) + Math.sin(Math.min(1, f * 1.3) * PI) * 0.1) * 1.8; };
  function ouverture(world) {
    const n = Math.floor(arrivee / MONTE * 5); if (n !== cran && n < 5) { cran = n; son('saccade'); world.shake = Math.max(world.shake, 0.22); }
    if (cran < 5 && arrivee >= MONTE) { cran = 5; son('ding'); son('alarme'); world.shake = 0.45; if (vraie()) hud.titre('DING !', 'Panne générale', 1.1); }
    if (cran < 6 && arrivee >= LACHE) { cran = 6; son('barres'); }
    if (cran < 7 && arrivee >= ALLUME) { cran = 7; allume = true; son('lampe'); }
  }

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 38, roulis: 0 }, plan = (l, r = 0) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); film.roulis = r; return film; }, entre = (p, q, k) => p.map((v, i) => v + (q[i] - v) * doux(k)), large = () => Math.max(1, 1.7 / (monde?.camera.aspect ?? 1.7)), vue = () => { const w = large(); return [2.6 * w, 4.9 + 8.2 * w, 19.6 * w, 0.1, 4.9, 0]; };
  const cote = () => (sx > 0 ? -1.9 : 1.9); // de quel côté de la nacelle descend le crochet
  const palier = (i) => [(i % 2 ? 1 : -1) * (9.7 + (i >> 2) * 0.5), 1.22, 0.3 - (i >> 1) * 1.55];

  return {
    id: 'panne', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 38, cam: [2.6, 13.1, 19.6], vise: [0.1, 4.9, 0],
    mood: { sun: '#fff0d2', sunI: 2.5, dir: [-7, 24, 13], sky: '#e8ecff', ground: '#ffd9c0', hemi: 1.75, env: 0.35, expo: 0.84, bloom: 0, fog: '#7f8fe0', near: 40, far: 90, top: '#6fc3e8', low: '#6a53d0' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = -1; fin = -1; tic = 99; arrivee = msg?.lead ? 0 : -1; allume = arrivee < 0; hud.titre(); hud.compte(); uN.value = 0; if (msg?.lead) hud.titre('L’ascenseur en panne', '', 2.4); },
    quitte(world) { for (const p of (world ?? monde)?.people.values() ?? []) { const m = p.h.membres; if (m) raz(m); p.h.root.scale.setScalar(1); p.h.root.position.y = 0; const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); } vide(); hud.fin(); },
    place(p, dt, o, world) {
      suivre(world, dt); const seul = x?.s === p.pid, n = seul ? -1 : x?.j.findIndex((l) => l[0] === p.pid) ?? -1; if (!x || (!seul && n < 0) || !p.goal) { o.visible = false; return { speed: 0 }; }
      let v = vus.get(p.pid); if (!v) vus.set(p.pid, v = { x: p.goal.x, z: p.goal.z, vite: 0, face: 0, mort: -1, rang: 0, plat: 0, geste: null, y: 0, g: p.h.membres ? grimace(p) : null });
      p.cheer = p.stun = false; o.visible = true; o.rotation.order = 'ZXY'; o.scale.setScalar(TAILLE); const avant = v.geste; let face = p.ang, type = 0, visage = 0, vite = 0; v.geste = null; v.seul = seul;
      if (seul) {
        v.sol = false; face = 0; const h = fin - 1.5; o.position.set(sx, K.HAUT + 0.08, sz); o.rotation.x = o.rotation.z = 0;
        if (fin >= 0 && gagne) { v.geste = h > 0 ? 'hisse' : 'joie'; type = 2; if (h > -0.35) { const k = borne((h + 0.35) / 0.35); o.position.x += cote() * k; o.position.y += Math.sin(k * PI) * 0.7 + Math.max(0, h) * 0.85 - k * 0.25; } if (h > 0) { o.position.x += Math.sin(h * 2.2) * 0.35; o.rotation.z = Math.sin(h * 2.2) * 0.14; } } else if (fin >= 0) { v.geste = 'decu'; type = 5; visage = 0.6; } else if (arrivee >= 0) v.geste = 'coucou'; else v.geste = 'grue';
        const d = Math.hypot(p.goal.x - v.x, p.goal.z - v.z); v.x = sx; v.z = sz; v.vite = d;
      } else {
        const j = x.j[n], ax = v.x, az = v.z; let gx = p.goal.x, gz = p.goal.z, vif = 20; v.sol = true;
        if (!j[1]) { // tombé : il disparaît dans le vide, puis les ressorts du fond le renvoient sur un palier
          if (v.mort < 0) { v.mort = 0; v.rang = morts++; monter(v.x, v.z); Object.assign(v, { fx: P.x, fy: P.y, fz: P.z, dx: Math.abs(v.x) > K.CABINE[0] - 0.3 ? Math.sign(v.x) * 2.2 : 0, dz: v.z > K.CABINE[1] - 0.3 ? 1.8 : v.z < -K.CABINE[1] + 0.3 ? -1.4 : 0 }); }
          v.mort += dt; v.sol = false; const t = v.mort, q = palier(v.rang), k = (t - 1.35) / 0.95; o.rotation.x = o.rotation.z = 0;
          if (t < 1.35) { o.position.set(v.fx + v.dx * t, v.fy + 1.2 * t - 11 * t * t, v.fz + v.dz * t); o.rotation.x = t * 4; v.geste = 'tombe'; type = 3; visage = 1; }
          else if (k < 1) { if (!v.boing) { v.boing = true; son('ressort'); } o.position.set(v.fx + v.dx + (q[0] - v.fx - v.dx) * k, -10 + (q[1] + 10) * k + Math.sin(k * PI) * 5.2, v.fz + v.dz + (q[2] - v.fz - v.dz) * k); o.rotation.x = -k * PI * 4; v.geste = 'tombe'; type = 3; visage = 0.9; }
          else { o.position.set(q[0], q[1], q[2]); v.geste = fin >= 0 ? (gagne ? 'decu' : 'joie') : k < 2.4 ? 'decu' : null; type = 5; visage = fin >= 0 && !gagne ? 0.2 : 0.45; }
          face = k < 1 ? 0 : Math.atan2(-q[0], 14); v.face = face; if (v.geste !== avant && avant && !v.geste && p.h.membres) raz(p.h.membres); v.g?.regle(type, visage, temps + n, 0); o.rotation.y = face; return { air: false, speed: 0, face, joie: v.geste === 'joie' };
        }
        v.mort = -1; v.boing = false; const l = x.j.length;
        if (arrivee >= 0 && arrivee < LACHE) { gx = (n - (l - 1) / 2) * Math.min(2.1, 8.4 / l); gz = -2.3; vif = 99; face = 0; v.geste = 'accroche'; type = 3; visage = arrivee > MONTE ? 1 : 0.6; } else if (arrivee >= 0) { vif = 7; face = 0; type = 3; visage = 0.4; }
        if (fin > 0.3) { const l2 = x.j.filter((q) => q[1]), i = l2.findIndex((q) => q[0] === p.pid); gx = (i - (l2.length - 1) / 2) * Math.min(1.7, 8 / l2.length); gz = 1.2; vif = 8; face = 0; if (fin > 0.9) { v.geste = 'salut'; type = 2; visage = 0; } }
        const k = vif > 90 ? 1 : 1 - Math.exp(-dt * vif); v.x += (gx - v.x) * k; v.z += (gz - v.z) * k; vite = Math.hypot(v.x - ax, v.z - az) / Math.max(dt, 0.001); v.vite += (Math.min(9, vite) - v.vite) * Math.min(1, dt * 14);
        const raide = Math.hypot(a, b); if (fin < 0 && arrivee < 0) { if (j[2]) { v.geste = 'aplati'; type = 0; visage = 0.9; } else if (j[3]) { v.geste = 'plonge'; type = 3; visage = 0.7; } else if (raide > 0.21 && v.vite > 1.2) { v.geste = 'glisse'; type = 3; visage = 0.95; } else if (raide > 0.12) { type = 3; visage = 0.5; } }
        v.plat += ((j[2] && fin < 0 ? 1 : 0) - v.plat) * Math.min(1, dt * (j[2] ? 26 : 9)); const e = v.plat; o.scale.set(TAILLE * (1 + e * 0.45), TAILLE * (1 - e * 0.72), TAILLE * (1 + e * 0.45)); const saut = j[3] && fin < 0 ? 0.35 : arrivee >= LACHE && arrivee < LACHE + 0.4 ? Math.sin((arrivee - LACHE) / 0.4 * PI) * 0.7 : 0;
        monter(v.x, v.z, 0.03); o.position.copy(P); o.position.y += saut; o.rotation.x = b * 0.55; o.rotation.z = -a * 0.55; vite = v.geste ? 0 : v.vite;
      }
      if (avant && !v.geste && p.h.membres) raz(p.h.membres); v.face = face; if (v.geste) o.rotation.y = face; v.g?.regle(type, borne(visage), temps + n, 0); return { air: false, speed: vite, face, joie: v.geste === 'joie' };
    },
    fx([kind, fx, fz, c, d], world) {
      const tape = (k) => { world.shake = Math.max(world.shake, k); }, chef = mien(x?.s), y = sol(fx, fz, a, b);
      if (kind === 'lache') son('lache');
      else if (kind === 'boum') { son('boum'); tape(d ? 0.5 : 0.32); jette(fx, y + 0.2, fz, 20, POUSSIERE, { force: 1.7, taille: 0.3, haut: 2.6 }); dit(d ? 'Crêpe !' : 'Boum !', fx, y + 2.6, fz, d ? '#c2314f' : '#4a3aa8', !!d, d ? '#fff07a' : undefined); }
      else if (kind === 'aplati') son('aplati'); else if (kind === 'plonge') son('plonge');
      else if (kind === 'vise') { son('vise'); dit('Clic clic…', fx * 1.02, 8.6, fz, '#c2314f', chef); }
      else if (kind === 'coupe') { son('coupe'); tape(0.5); jette(fx * 1.08, 7.6, fz, 22, ETINCELLES, { force: 1.5, haut: 3, taille: 0.2 }); dit('Clac !', fx * 1.02, 8.6, fz, '#c2314f', true, '#fff07a'); }
      else if (kind === 'repare') { son('repare'); dit('Réparé !', fx * 1.02, 5.8, fz, '#2f9f5a'); }
      else if (kind === 'tombe') { son('tombe'); dit('Aaaah !', fx * 1.1, y + 1.2, fz, '#4a3aa8', mien(c)); }
      else if (kind === 'glisse') chutes.push({ g: c, x: fx, y, z: fz, vx: Math.abs(fx) > K.CABINE[0] ? Math.sign(fx) * 3 : 0, vy: 0, vz: Math.abs(fz) > K.CABINE[1] ? Math.sign(fz) * 3 : 0, r: 0 });
      else if (kind === 'pouf') jette(fx, y + 0.6, fz, 14, POUSSIERE, { taille: 0.3, haut: 2 });
      else if (kind === 'fin') { son('fin'); if (c) { son('coupe'); for (const [px, pz] of COINS) jette(px * 5.2, 7.6, pz * 3.2, 10, ETINCELLES, { taille: 0.2 }); } if (vraie()) hud.titre(c ? 'Tout le monde descend !' : 'Sains et saufs !', c ? 'La grue gagne' : 'L’équipe gagne', 3.6); } else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const w = large(), v = vue(); if (fin >= 0) return plan(entre(v, gagne ? [sx * 0.6 + 1.2 + cote() * 0.5, 9.2 + Math.max(0, fin - 1.5) * 0.7, 13.5 * w, sx + cote() * 0.5, 8.0 + Math.max(0, fin - 1.5) * 0.75, sz] : [1.2, 5.6 + haut, 15 * w, 0, 2.4 + haut, 0], (fin - (gagne ? 0.9 : 0.3)) / 1.1), a * 0.16 * borne(1 - fin));
      if (arrivee >= 0) return plan(entre([-1.6, 3.6, 12.6 * w, 0, 1.6 + Math.max(-4, haut * 0.45), -0.5], v, (arrivee - LACHE - 0.1) / 1.0)); return plan(v, a * 0.16);
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; D.vide(); const raide = Math.hypot(a, b), enFin = fin >= 0;
      // Grue : potence, nacelle, faisceau, prochain poids, recharge
      D.potence.position.x = sx; D.nacelle.position.set(sx, K.HAUT, sz); const on = allume && !enFin && D.cab.visible; D.phare.visible = on; if (on) { D.phare.position.set(sx, (K.HAUT - 0.5) / 2, sz); D.phare.material.opacity = arrivee >= 0 && Math.sin(arrivee * 60) > 0.3 && arrivee < ALLUME + 0.35 ? 0.03 : 0.12; }
      for (const q of x.w) if (q[0] > dernier) dernier = q[0]; const suivant = (dernier + 1) % 3, charge = borne(x.r[1]); if (!enFin && charge > 0.35) { const s = Math.min(1, (charge - 0.35) * 1.7) * 0.8; D.met(D.poids[suivant], sx, K.HAUT - 0.62 - s * 1.4, sz, 0, Math.sin(temps) * 0.3, Math.sin(temps * 3) * 0.06, s); }
      if (allume && !enFin) for (let i = 0; i < CRANS; i++) { const w = i / CRANS * PI * 2, plein = i < charge * CRANS; D.met(D.perles, sx + Math.sin(w) * 1.14, K.HAUT - 0.12, sz + Math.cos(w) * 1.14, 0, 0, 0, plein ? 0.24 : 0.13, plein ? '#ffd23f' : '#7a7098'); }
      // Ciseaux : ouverts près du câble visé quand ils sont prêts, ils se ferment pendant l'avertissement
      const coupe = x.k.findIndex((q) => q[0] === VISE), cible = coupe >= 0 ? coupe : x.r[0] >= 1 && allume ? x.v : -1; D.ciseaux.visible = cible >= 0 && !enFin && arrivee < 0;
      if (D.ciseaux.visible) { const [px, pz] = COINS[cible], ouvre = coupe >= 0 ? 0.12 + Math.abs(Math.cos(cables[cible].vise / K.CISEAUX * PI * 2.5)) * 0.5 : 0.42 + Math.sin(temps * 4) * 0.08; P.set(px * 5.35, 7.4, pz * 3.4); const g = D.ciseaux.position; g.lerp(P.set(P.x + px * 1.15, P.y - 0.2, P.z + 0.35), g.lengthSq() < 0.01 ? 1 : 1 - Math.exp(-dt * 12)); D.ciseaux.rotation.z = px * 1.45; D.lames.forEach((l, i) => { l.rotation.z = (i ? 1 : -1) * ouvre; }); D.ciseaux.scale.setScalar(coupe >= 0 ? 1.15 : 0.85); }
      // Câbles
      cables.forEach((c, k) => D.cable(k, c.plein, c.depuis, c.vise > 0 ? 1 : raide > 0.25 ? 0.25 : 0, temps));
      // Jauges, flèche, gyrophare
      D.aiguilles.forEach((g) => { g.rotation.z = borne(-a / 0.44, -1, 1) * 1.7 + Math.sin(temps * 30) * raide * 0.06; });
      const danger = borne((raide - 0.07) / 0.2), c1 = danger < 0.15 ? VERT : danger < 0.6 ? '#ff9a2c' : ROUGE; if (raide < 0.035 || enFin) for (const k of [-1, 0, 1]) D.met2(D.bulles, k * 0.42, -0.62, 3.29, 0, 0, 0, 0.3, VERT); else D.met2(D.fleches, 0, -0.62, 3.29, 0, 0, Math.atan2(-b, a), 0.95 + danger * 0.35 + Math.sin(temps * 12) * 0.08 * danger, c1);
      const alarme = enFin ? !gagne : x.k.some((q) => q[0]) || (arrivee >= MONTE), bat = Math.sin(temps * (enFin ? 9 : 14)) > 0; D.met2(D.domes, 0, 3.64, -3.12, 0, temps * 6, 0, alarme && bat ? 1.25 : 1.05, enFin && !gagne ? (bat ? '#4dff80' : '#2fae58') : alarme ? (bat ? ROUGE : '#a82a48') : '#ffb84a');
      // Barres d'appui : elles se décrochent à la fin de l'ouverture
      D.barres.forEach(({ g, x: bx, z: bz }, i) => { const t = arrivee >= 0 ? arrivee - LACHE - i * 0.06 : 9; g.visible = arrivee >= 0 && t < 1.2; if (!g.visible) return; const q = Math.max(0, t); g.position.set(bx + Math.sign(bx) * q * 2.4, q * 1.5 - 9 * q * q, bz + Math.sign(bz) * q * 2.6); g.rotation.set(Math.sign(bz) * q * 3, 0, -Math.sign(bx) * q * 3); });
      // Poids : la cible se resserre au sol pendant la chute
      for (const [n, genre, px, pz, t] of x.w) {
        if (t > 0) { const f = 1 - t / K.CHUTE, h = (K.HAUT - 1.7) * (1 - f * f), feu = Math.sin(temps * 30) > 0 ? ROUGE : '#ffffff'; D.met2(D.cibles, px, 0.07, pz, 0, temps * 2, 0, K.ECRASE + (1 - f) * 1.1, ROUGE); D.met2(D.anneaux, px, 0.07, pz, 0, 0, 0, K.ECRASE, feu); D.met2(D.poids[genre], px, h, pz, 0, n, Math.sin(f * 9) * 0.08, 0.8 + f * 0.2); } else D.met2(D.poids[genre], px, 0.02, pz, 0, n, 0, 1);
      }
      for (let i = chutes.length - 1; i >= 0; i--) { const q = chutes[i]; q.vy -= 22 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.r += dt * 4; if (q.y < -16) { chutes.splice(i, 1); continue; } D.met(D.poids[q.g], q.x, q.y, q.z, q.r, 0, q.r * 0.7); }
      // Personnages : gestes et anneaux de couleur
      for (const [pid, v] of vus) {
        const p = people.get(pid), m = p?.h.membres; if (!p?.goal) continue; if (m && v.geste && !(v.geste === 'joie' && p.h.demarche)) GESTES[v.geste](m, temps + pid, v.vite);
        if (v.sol && !(enFin && gagne)) { const col = COLORS[p.color]; D.met2(D.anneaux, v.x, 0.06, v.z, 0, 0, 0, 0.7, col, 1.2); if (mien(pid)) D.met2(D.anneaux, v.x, 0.05, v.z, 0, 0, 0, 0.92, '#ffffff', 1.1); if (v.geste === 'glisse' && Math.random() < dt * 20) { monter(v.x, v.z, 0.1); jette(P.x, P.y, P.z, 1, POUSSIERE, { force: 0.5, haut: 1.4, vie: 0.45 }); } }
        if (v.seul) { const col = COLORS[p.color]; D.met(D.anneaux, sx, K.HAUT + 0.02, sz, 0, 0, 0, 1.12, col, 1.4); if (mien(pid)) D.met(D.anneaux, sx, K.HAUT - 0.3, sz, 0, 0, 0, 1.05, '#ffffff', 1.2); }
      }
      // Fin : le crochet doré vient chercher le grutier
      D.crochet.visible = enFin && gagne; if (!D.crochet.visible) D.corde(null); if (D.crochet.visible) { const h = fin - 1.5, v = Math.sin(Math.max(0, h) * 2.2), haute = K.HAUT + 2.75 + (h > 0 ? h * 0.85 : 9 * (1 - doux((fin - 0.5) / 1))); D.crochet.position.set(sx + cote() + v * 0.35, haute, sz + 0.05); D.crochet.scale.setScalar(1.15); D.corde(D.crochet.position); D.crochet.rotation.z = v * 0.1; D.crochet.rotation.y = 0.2; }
      if (enFin && fin > 0.6 && Math.random() < dt * 34) { const y = gagne ? 13 : 8 + haut; bouts.push({ x: (Math.random() - 0.5) * 13, y, z: -2 + Math.random() * 6, vx: 0, vy: 0, vz: 0, s: 0.2, t: 2.6, p: 2.4, c: CONFETTIS[Math.floor(Math.random() * 5)] }); }
      for (const e of D.gains) { e.vie = Math.max(0, e.vie - dt * 1.1); e.s.visible = e.vie > 0; if (!e.vie) continue; const k = 1 - e.vie, s = (e.moi ? 1.3 : 0.95) * (1 + Math.max(0, 0.2 - k) * 3) * Math.min(1, e.vie * 4); e.s.scale.set(s * 2.6, s, 1); e.s.position.set(e.x, e.y + k * 0.9, e.z); }
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, q.s * Math.min(1, q.t * 4), q.c); }
      D.finCables(); D.montre();
    },
    // Texte sous le chrono : l'état de la cabine.
    info() { if (!x || fin >= 0) return ''; const n = x.j.filter((l) => l[1]).length, c = x.k.filter((q) => q[0] !== COUPE).length; return `Dans la cabine : ${n} sur ${x.j.length} · Câbles : ${c} sur 4`; },
    get arrive() { return arrivee >= 0; },
  };
}
