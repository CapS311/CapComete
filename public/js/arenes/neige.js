// Arène de T'as perdu la boule : on pousse une boule de neige qui grossit, on la lâche sur les autres, et le bord finit par s'effondrer (décor : neige/decor.js et blender/neige.py ; titres : neige/ecran.js ; sons : neige/sons.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { NEIGE as K, MORCEAUX, bord, grand, part } from '/shared/neige.js';
import { loadPack, uN } from '../brume/paquet.js';
import { V, construire, BANC, MER, SOLEIL } from './neige/decor.js';
import { ecran } from './neige/ecran.js';
import { son } from './neige/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k, LIBRE = 0, RAMASSE = 1, POUSSE = 2, SOL = 3, OUVERTURE = 3, ENFONCE = 0.1, FOV = 48, TAILLE = 1.25;
const POUDRE = ['#ffffff', '#e6f3ff'], EAU = ['#ffffff', '#9fe6ff', '#5cc4f0'], GIVRE = ['#9fe8ff', '#ffffff', '#c8f4ff'];
// ---------- Gestes (repère de chaque membre : voir brume/gestes.js) ----------
const GESTES = {
  ramasse: (m, v, T) => { const w = Math.sin(T * 15); m.body.position.y = 0.07; m.body.rotation.x = 0.72; m.lL.rotation.set(-1.15, 0, -0.16); m.lR.rotation.set(-0.15, 0, 0.16); m.aL.rotation.set(-1.15 + w * 0.3, 0, 0.22); m.aR.rotation.set(-1.15 - w * 0.3, 0, -0.22); m.head.rotation.x = -0.3; },
  pousse: (m, v) => { const k = v.k, s = Math.sin(v.pas), a = Math.min(1, v.vite / 2.2), e = mix(0.62, 0.3, k); m.body.position.y = (1 - Math.cos(e)) * 0.95 + Math.abs(s) * 0.05 * a; m.body.rotation.set(e, s * 0.07 * a, 0); m.lL.rotation.set(-e * 0.75 + s * 0.75 * a, 0, -0.05); m.lR.rotation.set(-e * 0.75 - s * 0.75 * a, 0, 0.05); const b = mix(-1.25, -1.72, k); m.aL.rotation.set(b + s * 0.07, 0, mix(0.14, -0.16, k)); m.aR.rotation.set(b - s * 0.07, 0, mix(-0.14, 0.16, k)); m.head.rotation.x = -e * 0.7; },
  lance: (m, v) => { const k = 1 - doux(v.depuis / 0.32); m.body.rotation.x = 0.55 * k; m.aL.rotation.set(-1.75 * k, 0, -0.1); m.aR.rotation.set(-1.75 * k, 0, 0.1); m.lL.rotation.x = -0.75 * k; m.lR.rotation.x = 0.45 * k; m.head.rotation.x = -0.3 * k; },
  sol: (m, v, T) => { const k = doux(v.depuis / 0.14), w = Math.sin(T * 20 + v.n) * 0.3; m.body.rotation.x = -1.42 * k; m.body.position.y = 0.24 * k; m.aL.rotation.set(0, 0, -0.3 - 1.5 * k + w); m.aR.rotation.set(0, 0, 0.3 + 1.5 * k + w); m.lL.rotation.set(-0.55 * k + w, 0, -0.2); m.lR.rotation.set(-0.55 * k - w, 0, 0.2); m.head.rotation.x = 0.3 * k; },
  vole: (m, v, T) => { const w = Math.sin(T * 24 + v.n) * 0.45; m.body.position.y = 0.5; m.body.rotation.set(-1.2 - v.depuis * 9, 0, 0.2); m.aL.rotation.set(0, 0, -2.1 + w); m.aR.rotation.set(0, 0, 2.1 + w); m.lL.rotation.set(-0.6 + w, 0, -0.35); m.lR.rotation.set(-0.6 - w, 0, 0.35); },
  chute: (m, v, T) => { const w = Math.sin(T * 26 + v.n); m.body.rotation.set(-0.35, 0, w * 0.12); m.aL.rotation.set(0, 0, -2.5 + w * 0.5); m.aR.rotation.set(0, 0, 2.5 + w * 0.5); m.lL.rotation.set(-0.7 + w * 0.6, 0, -0.15); m.lR.rotation.set(-0.7 - w * 0.6, 0, 0.15); m.head.rotation.x = -0.2; },
  banc: (m, v, T) => { const a = Math.max(0, Math.sin(T * 0.7 + v.n * 1.9)), w = Math.sin(T * 11 + v.n); m.body.position.y = Math.abs(w) * 0.05 * a; m.aL.rotation.set(-0.25, 0, -0.3 - a * (1.9 + w * 0.25)); m.aR.rotation.set(-0.25, 0, 0.3 + a * (1.9 + w * 0.25)); m.head.rotation.y = Math.sin(T * 0.9 + v.n) * 0.15; },
  joie: (m, v, T) => { const w = Math.sin(T * 9 + v.n); m.body.position.y = Math.abs(w) * 0.16; m.body.rotation.z = w * 0.05; m.aL.rotation.set(0, 0, -2.6 + w * 0.3); m.aR.rotation.set(0, 0, 2.6 + w * 0.3); m.head.rotation.x = -0.15; },
};
let pack = null, decor = null;
export const loadNeige = async () => { pack ??= await loadPack('neige'); };
export const neigeReady = () => !!pack;

export function buildNeige(renderer) {
  decor ??= construire(pack, renderer); const D = decor, root = new THREE.Group(), hud = ecran(), vus = new Map(), libres = new Map(), bouts = [], brume = []; root.add(D.root);
  const A = V(), q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), e3 = new THREE.Euler(), un = V(), axe = V(), ton = new THREE.Color(), film = { eye: V(), look: V(), fov: 48 };
  let x = null, g = 1, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, joie = 0, assis = 0, fondu = 0, zoom = 1, roi = null, rois = [], annonce = false;
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai', secoue = (k) => { monde.shake = Math.max(monde.shake, k); };
  const bout = (px, py, pz, vx, vy, vz, s, t, c, poids = 14) => { if (bouts.length < 420) bouts.push({ x: px, y: py, z: pz, vx, vy, vz, s, t, c, p: poids, r: Math.random() * 6 }); };
  const souffle = (px, py, pz, vx, vy, vz, s, t, a = 0.55, c = '#ffffff') => { if (brume.length < D.poudre.n) brume.push({ x: px, y: py, z: pz, vx, vy, vz, s, t, d: t, a, c }); };
  const jette = (px, py, pz, n, force, haut, taille, cs = POUDRE, vie = 1) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = Math.sqrt(Math.random()) * force; bout(px + Math.cos(a) * 0.2, py, pz + Math.sin(a) * 0.2, Math.cos(a) * f, (0.3 + Math.random()) * haut, Math.sin(a) * f, taille * (0.4 + Math.random()), vie * (0.6 + Math.random() * 0.6), cs[Math.floor(Math.random() * cs.length)]); } };
  const nuage = (px, py, pz, n, force, s, a = 0.55, c) => { for (let i = 0; i < n; i++) { const b = Math.random() * PI * 2, f = Math.random() * force; souffle(px, py, pz, Math.cos(b) * f, Math.random() * force * 0.45, Math.sin(b) * f, s * (0.6 + Math.random() * 0.8), 0.45 + Math.random() * 0.5, a, c); } };
  const plouf = (px, pz, k = 1) => { son('plouf'); jette(px, MER + 0.2, pz, Math.round(26 * k), 3.2 * k, 7.5 * k, 0.17, EAU, 1); nuage(px, MER + 0.4, pz, 10, 3 * k, 1.3 * k, 0.5); };
  const poseBloc = (b, y, dx = 0, dz = 0, tx = 0, tz = 0) => { b.grp.scale.set(g, 1, g); b.grp.position.set(b.c[0] * g + dx, y, b.c[1] * g + dz); b.grp.rotation.set(tx, 0, tz); };
  const vide = () => { vus.clear(); libres.clear(); bouts.length = brume.length = 0; for (const m of D.boules) m.visible = false; };
  const neuf = (i, tombe = false) => { const b = D.blocs[i]; Object.assign(b, { y: tombe ? -20 : 0, v: 0, t: 0, tombe, mouille: tombe, a0: Math.random() * 6 }); b.grp.visible = !tombe; poseBloc(b, 0); };

  function suivre(world, dt) { // une fois par image
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; joie = Math.max(0, joie - dt * 0.6); fondu += dt;
    if (arrivee >= 0) arrivee = arrivee > OUVERTURE ? -1 : arrivee + dt;
    const debout = world.snap.p.filter((p) => { const j = x.j.find((l) => l[0] === p[0]); const q2 = world.people.get(p[0]); return q2?.alive && !j?.[3]; });
    if (fin < 0 && vraie() && arrivee < 0 && x.j.length > 1 && (debout.length <= 1 || world.snap.time <= 0.04)) { fin = 0; rois = debout.map((p) => p[0]); roi = rois.length === 1 ? rois[0] : null; joie = 1; } if (fin >= 0) { const avant = fin; fin += dt; joie = 1; if (avant < 0.25 && fin >= 0.25) { son('fin'); hud.titre(roi ? 'Dernier debout !' : rois.length ? 'Ex æquo !' : 'Tous à l’eau !', '', 2.2); } }
    const reste = x.m || x.a.length ? 1 : 0; if (reste && !annonce && vraie()) { annonce = true; son('annonce'); hud.titre('Le bord s’effondre !', '', 1.7); }
  }
  // ---------- Caméra ----------
  const plan = (l, fov = FOV) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); film.fov = fov; return film; }, entre = (a, b, k) => a.map((v, i) => mix(v, b[i], doux(k)));
  const vue = () => { const w = Math.max(1, 1.62 / (monde?.camera.aspect ?? 1.62)) * zoom * (vraie() ? 1 : 1.08); return [0, 12.1 * w, 21.8 * w, 0, 0.75 * w, -6.8 * w]; };

  return {
    id: 'neige', root, modele: true, vide: true, mist: new THREE.Group(), fov: FOV, cam: [0, 12.1, 21.8], vise: [0, 0.75, -6.8], ombre: 17,
    mood: { sun: '#ffe6d2', sunI: 2.5, dir: SOLEIL, sky: '#dbe6ff', ground: '#a79bf0', hemi: 1.75, env: 0.35, expo: 0.85, bloom: 0.06, fog: '#9a72c4', near: 70, far: 300, top: '#14165c', low: '#e889a8' },
    reset(msg) {
      vide(); x = msg?.snap?.x ?? null; g = grand(x?.j.length ?? 4); image = -1; fin = -1; roi = null; rois = []; joie = 0; assis = 0; annonce = false; zoom = g; D.neige.efface(); for (let i = 0; i <= MORCEAUX; i++) neuf(i, !!(x && i && x.m & (1 << i))); uN.value = 0;
      arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.compte(); if (msg?.lead) hud.titre('T’as perdu la boule', '', 2.6);
    },
    quitte(world) { for (const p of (world ?? monde)?.people.values() ?? []) p.h.root.scale.setScalar(1); vide(); hud.fin(); },
    place(p, dt, o, world) {
      suivre(world, dt); const j = x?.j.find((l) => l[0] === p.pid); if (!j || !p.goal) { o.visible = false; return { speed: 0 }; }
      let v = vus.get(p.pid); if (!v) vus.set(p.pid, v = { n: vus.size, x: p.goal.x, y: p.goal.y, z: p.goal.z, etat: 0, depuis: 9, k: 0, pas: 0, vite: 0, r: 0, q: new THREE.Quaternion(), place: -1, attend: 0, pied: 0, cote: 1, enfonce: 0, vole: false, lance: 9, ang: p.ang });
      if (j[1] !== v.etat) { if (v.etat === POUSSE && j[1] === LIBRE) v.lance = 0; if (j[1] !== SOL) v.vole = false; v.etat = j[1]; v.depuis = 0; if (v.etat !== POUSSE) v.r = 0; } v.j = j; v.depuis += dt; v.lance += dt; o.visible = true; p.stun = p.cheer = false;
      if (!p.alive) { // éliminé : il rejoint le petit iceberg des spectateurs
        if (v.place < 0) { v.place = assis++; v.attend = 0.7; plouf(v.x, v.z); } if ((v.attend -= dt) > 0) { o.visible = false; return { speed: 0 }; }
        const i = v.place, bx = BANC[0] + [0, -1.15, 1.15, -2.3, 2.2, 0.55, -0.6][i % 7], bz = BANC[2] + (i > 4 ? -1.2 : 0.5 - Math.abs(i % 5 - 0) * 0.08), h = Math.max(0, 1 + v.attend / 0.45); o.position.set(bx, BANC[1] + h * h * 5, bz); if (!v.pose && h <= 0) { v.pose = true; nuage(bx, BANC[1] + 0.1, bz, 7, 1.6, 0.6); jette(bx, BANC[1] + 0.1, bz, 6, 1.6, 2, 0.08); }
        o.scale.setScalar(TAILLE); return { speed: 0, face: Math.atan2(-bx, 2 - bz), geste: h > 0 ? (m) => GESTES.chute(m, v, temps) : (m) => GESTES.banc(m, v, temps) };
      }
      const ax = v.x, az = v.z, f = 1 - Math.exp(-dt * 20); v.x += (p.goal.x - v.x) * f; v.z += (p.goal.z - v.z) * f; v.y += (p.goal.y - v.y) * (1 - Math.exp(-dt * 24)); const vit = Math.hypot(v.x - ax, v.z - az) / Math.max(dt, 0.001); v.vite += (vit - v.vite) * Math.min(1, dt * 12); v.pas += vit * dt * 3.1;
      const sol = j[3] || v.y > 0.1 ? 0 : borne(D.neige.haut(v.x / g, v.z / g), -0.13, 0.03); v.enfonce += (sol - v.enfonce) * Math.min(1, dt * 14); o.position.set(v.x, v.y + v.enfonce, v.z); o.scale.setScalar(TAILLE);
      if (v.etat === LIBRE && v.y < 0.05 && !j[3] && (v.pied += vit * dt) > 0.62) { v.pied = 0; v.cote = -v.cote; const c = Math.cos(p.ang) * 0.15 * v.cote, s = -Math.sin(p.ang) * 0.15 * v.cote, dx = Math.sin(p.ang) * 0.07, dz = Math.cos(p.ang) * 0.07; D.neige.creuse((v.x + c - dx) / g, (v.z + s - dz) / g, (v.x + c + dx) / g, (v.z + s + dz) / g, 0.13 / g, 0.085, 0.02); }
      let geste = null; if (fin >= 0 && rois.includes(p.pid) && v.etat !== SOL) { geste = GESTES.joie; p.regard = 0; } else if (j[3]) geste = v.vole ? GESTES.vole : GESTES.chute; else if (v.etat === SOL) geste = v.vole ? GESTES.vole : GESTES.sol; else if (v.etat === RAMASSE) geste = GESTES.ramasse; else if (v.etat === POUSSE) geste = GESTES.pousse; else if (v.lance < 0.32) geste = GESTES.lance;
      if (v.etat === POUSSE) { v.r += (j[2] - v.r) * (v.r ? Math.min(1, dt * 12) : 1); v.k = part(v.r); }
      const face = fin >= 0 && rois.includes(p.pid) ? 0 : arrivee >= 0 && arrivee < OUVERTURE - 0.5 ? Math.atan2(-v.x, -v.z) : p.ang; if (v.etat === POUSSE) o.rotation.y = face; return { speed: geste ? 0 : v.vite, air: false, face, geste: geste ? (m) => geste(m, v, temps) : null };
    },
    fx([kind, fx, fz, a, b, c], world) {
      const nom = (pid) => world.people.get(pid)?.name ?? '', moi = mien(a);
      if (kind === 'ramasse') { if (moi) son('ramasse'); jette(fx, 0.2, fz, 5, 1.2, 1.8, 0.06); }
      else if (kind === 'geante') { son('geante'); const v = vus.get(a); if (v) jette(v.x, 1.6, v.z, 14, 2.2, 3.2, 0.07, GIVRE, 0.9); }
      else if (kind === 'lache') { son(b >= K.MOYENNE ? 'lacheGrosse' : 'lache'); nuage(fx, 0.25, fz, 6, 1.6, 0.6, 0.45); if (moi && b >= K.MOYENNE) secoue(0.12); }
      else if (kind === 'eclate') { const k = part(a); son('eclate'); jette(fx, a * 0.9, fz, Math.round(16 + k * 44), 2.6 + k * 3.4, 3 + k * 3, 0.1 + k * 0.1); nuage(fx, a * 0.8, fz, Math.round(8 + k * 14), 2.4 + k * 2.6, 0.9 + k * 1.1, 0.6); D.neige.creuse(fx / g, fz / g, fx / g + 0.01, fz / g, a * 0.9 / g, 0.07, 0.07); }
      else if (kind === 'touche') { const v = vus.get(a); son(c === 2 ? 'ejecte' : 'touche'); if (v) v.vole = c === 2; joie = Math.max(joie, 0.4 + c * 0.3); secoue((moi || mien(b) ? 0.22 : 0.08) + c * 0.1); jette(fx, 1, fz, 8 + c * 8, 2.5 + c, 3.5, 0.12); }
      else if (kind === 'perdu') { son('tombe'); joie = 1; const v = world.people.get(a); if (v) world.note?.(b && b !== a ? `${nom(b)} envoie ${v.name} à la mer !` : `${v.name} tombe à l’eau !`, COLORS[v.color]); nuage(fx, 0, fz, 6, 1.4, 0.7); }
      else if (kind === 'fissure') { son('fissure'); nuage(fx, 0.1, fz, 8, 2, 0.8, 0.45); }
      else if (kind === 'morceau') { son('morceau'); secoue(0.16); nuage(fx, -0.2, fz, 14, 2.6, 1.2); jette(fx, 0, fz, 14, 2.4, 2, 0.15); }
      else return false; return true;
    },
    film() {
      uN.value = 0; if (!x || !monde) return null; const jeu = vue();
      if (fin >= 0) { const v = roi && vus.get(roi), cx = v ? v.x : 0, cz = v ? v.z : 0, d = (v ? 7.4 : 12) * Math.max(1, 1.5 / monde.camera.aspect); return plan(entre(jeu, [cx * 0.9 + 1.2, v ? 2.3 : 4.2, cz + d, cx, 2.1, cz], (fin - 0.1) / 1), mix(FOV, 46, doux(fin - 0.1))); }
      if (arrivee >= 0) return plan(entre([13 - arrivee * 1.6, 2.6, 25, -3 - arrivee, 7.5, -30], jeu, (arrivee - 0.9) / 1.9), mix(50, FOV, doux((arrivee - 0.9) / 1.9))); return plan(jeu);
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); D.uPx.value = world.stage?.ratio || 1; D.anime(temps, joie); if (!x) return;
      // ---------- Plateau ----------
      const alerte = new Map(x.a), rayon = (x.m >>> (1 + K.PARTS[1])) === (1 << K.PARTS[2]) - 1 ? 0.84 : 1; zoom += (g * rayon - zoom) * Math.min(1, dt * 0.8);
      for (let i = 1; i <= MORCEAUX; i++) {
        const b = D.blocs[i]; if (!b.grp.visible) continue; const c = b.a;
        if (!b.tombe && x.m & (1 << i)) { b.tombe = true; b.t = 0; b.v = -0.4; }
        if (b.tombe) { // il tombe à la mer, plonge, puis flotte en s'éloignant
          b.t += dt; if (!b.mouille) { b.v -= 15 * dt; b.y += b.v * dt; if (b.y < -5.6) { b.mouille = true; b.v *= 0.35; const [px, pz] = [b.c[0] * g, b.c[1] * g]; plouf(px, pz, 1.25); } } else { b.v += (-6.5 - b.y) * 9 * dt; b.v *= Math.exp(-dt * 1.9); b.y += b.v * dt; }
          const l = Math.min(1, b.t / 9), e = (1 - (1 - l) ** 2) * 6.5, pen = Math.min(1, b.t * 0.8) * (0.1 + Math.exp(-b.t * 0.7) * 0.5); poseBloc(b, b.y + Math.sin(temps * 1.3 + b.a0) * 0.1, Math.sin(c) * e, Math.cos(c) * e, Math.cos(c) * pen + Math.sin(temps + b.a0) * 0.04, -Math.sin(c) * pen + Math.cos(temps * 1.1 + b.a0) * 0.04);
        } else if (alerte.has(i)) { const k = alerte.get(i), w = 0.03 + k * 0.05; poseBloc(b, -0.1 * k + Math.sin(temps * 31 + i) * w * 0.5, Math.sin(temps * 47 + i) * w, Math.cos(temps * 41 + i) * w, Math.cos(c) * 0.05 * k, -Math.sin(c) * 0.05 * k); b.sale = true; if (Math.random() < dt * 14) { const a = c + (Math.random() - 0.5) * 0.5, r = bord(i > K.PARTS[1] ? 2 : 1, a) * g; bout(Math.sin(a) * r, -0.3, Math.cos(a) * r, 0, 0, 0, 0.12, 1.1, '#dff3ff'); } } else if (b.sale) { b.sale = false; poseBloc(b, 0); }
      }
      // ---------- Boules ----------
      let n = 0, lueurs = 0; const montre = (px, py, pz, r, quat, geante) => { const m = D.boules[n++]; if (!m) return; m.visible = true; m.material = geante ? D.matG : D.matB; m.position.set(px, py, pz); m.scale.setScalar(r); m.quaternion.copy(quat); if (geante && lueurs < 10) { D.halo.setMatrixAt(lueurs++, m4.compose(A.set(px, py, pz), q.identity(), un.setScalar(r * 2.3))); if (Math.random() < dt * 16) { const a = Math.random() * 6.3, h = Math.random() * 2 - 1, s = Math.sqrt(1 - h * h); bout(px + Math.cos(a) * s * r * 1.1, py + h * r, pz + Math.sin(a) * s * r * 1.1, 0, 0.9, 0, 0.05, 0.7, GIVRE[0], 0); } } };
      const roule = (b, nx, nz, r) => { const dx = nx - b.x, dz = nz - b.z, d = Math.hypot(dx, dz); if (d > 1e-4 && d < 2) b.q.premultiply(q.setFromAxisAngle(axe.set(dz / d, 0, -dx / d), d / r)); b.x = nx; b.z = nz; return d; };
      const sillon = (b, px, pz, r) => { if (b.sx !== undefined && Math.hypot(px - b.sx, pz - b.sz) < 0.09) return; const w = Math.min(0.8, r * 0.74) / g; D.neige.creuse((b.sx ?? px) / g, (b.sz ?? pz) / g, px / g, pz / g, w, 0.1 + r * 0.115, 0.035 + r * 0.035); b.sx = px; b.sz = pz; };
      for (const [pid, v] of vus) {
        const p = people.get(pid); if (!p?.alive || !v.j || v.j[3]) { v.b = null; continue; } const a = p.h.root.rotation.y, s = Math.sin(a), c = Math.cos(a);
        if (v.etat === RAMASSE) { const r = 0.16 + v.j[2] * (K.MIN - 0.16), d = K.CORPS + 0.32; v.b = null; montre(v.x + s * d, r * 0.9, v.z + c * d, r, v.q, false); if (Math.random() < dt * 22) { const e = Math.random() * 6.3; bout(v.x + s * d + Math.cos(e) * 0.5, 0.05, v.z + c * d + Math.sin(e) * 0.5, -Math.cos(e) * 1.4, 1.5, -Math.sin(e) * 1.4, 0.07, 0.35, '#ffffff'); } }
        else if (v.etat === POUSSE && v.r > 0) { const r = v.r, d = K.CORPS + r * 0.92, px = v.x + s * d, pz = v.z + c * d; v.b ??= { x: px, z: pz, q: v.q, l: 0 }; v.b.l += roule(v.b, px, pz, r); sillon(v.b, px, pz, r); montre(px, r - ENFONCE, pz, r * (1 + Math.max(0, 0.18 - v.depuis) * 0.8), v.q, r >= K.GEANTE); if (v.b.l > 0.85) { v.b.l = 0; if (mien(pid)) son('roule'); } if (v.vite > 2 && Math.random() < dt * 26 * (0.4 + v.k)) { const e = (Math.random() < 0.5 ? -1 : 1) * r * 0.7; bout(px + c * e, 0.05, pz - s * e, c * e * 0.9, 1 + Math.random(), -s * e * 0.9, 0.06 + v.k * 0.05, 0.4, '#ffffff'); } } else v.b = null;
      }
      const la = new Set(); for (const [id, bx, by, bz, r, pid] of x.b) {
        la.add(id); let b = libres.get(id); if (!b) { const v = vus.get(pid); libres.set(id, b = { x: bx, y: by, z: bz, q: new THREE.Quaternion().copy(v?.q ?? q.identity()), vu: 0 }); } const f = 1 - Math.exp(-dt * 30), nx = b.x + (bx - b.x) * f, nz = b.z + (bz - b.z) * f; b.y += (by - b.y) * f; b.vu += dt; const d = roule(b, nx, nz, r); if (by > -0.05) { sillon(b, nx, nz, r); if (Math.random() < dt * 50) souffle(nx, 0.15, nz, (Math.random() - 0.5) * 1.4, 0.5, (Math.random() - 0.5) * 1.4, 0.45 + r * 0.5, 0.5, 0.4); if (d > 0 && Math.random() < dt * 30) bout(nx, 0.1, nz, (Math.random() - 0.5) * 3, 1.6, (Math.random() - 0.5) * 3, 0.07 + r * 0.04, 0.45, '#ffffff'); } montre(nx, r - ENFONCE + b.y, nz, r, b.q, r >= K.GEANTE);
      }
      for (const [id, b] of libres) if (!la.has(id)) { if (b.y < -3) plouf(b.x, b.z, 0.7); libres.delete(id); } for (let i = n; i < D.boules.length; i++) D.boules[i].visible = false; D.halo.count = lueurs; D.halo.instanceMatrix.needsUpdate = true; D.neige.envoie();
      // ---------- Éclats et poudre ----------
      for (let i = bouts.length - 1; i >= 0; i--) { const e = bouts[i]; if ((e.t -= dt) <= 0) { bouts.splice(i, 1); continue; } e.vy -= e.p * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; if (e.y < 0.04 && e.y > -0.4 && e.vy < 0 && Math.hypot(e.x, e.z) < (x.m ? K.RAYON[1] : K.RAYON[2]) * g - 0.2) { e.y = 0.04; e.vy = 0; e.vx *= 0.5; e.vz *= 0.5; } }
      bouts.forEach((e, i) => { const s = e.s * Math.min(1, e.t * 5); D.eclats.setMatrixAt(i, m4.compose(A.set(e.x, e.y, e.z), q.setFromEuler(e3.set(e.r + e.t * 7, e.r * 2, e.t * 5)), un.setScalar(s))); D.eclats.setColorAt(i, ton.set(e.c)); }); D.eclats.count = bouts.length; D.eclats.instanceMatrix.needsUpdate = D.eclats.instanceColor.needsUpdate = true;
      for (let i = brume.length - 1; i >= 0; i--) { const e = brume[i]; if ((e.t -= dt) <= 0) { brume.splice(i, 1); continue; } const f = Math.exp(-dt * 3.4); e.vx *= f; e.vy *= f; e.vz *= f; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; }
      const P = D.poudre; for (let i = 0; i < P.n; i++) { const e = brume[i]; if (!e) { P.s[i * 2 + 1] = P.s[i * 2] = 0; continue; } const k = 1 - e.t / e.d; P.p.set([e.x, e.y, e.z], i * 3); P.s[i * 2] = e.s * (0.6 + k * 1.1); P.s[i * 2 + 1] = e.a * (1 - k) * Math.min(1, k * 12); ton.set(e.c); P.c.set([ton.r, ton.g, ton.b], i * 3); } P.g.setDrawRange(0, Math.max(1, brume.length)); for (const k of ['position', 's', 'teint']) P.g.attributes[k].needsUpdate = true;
    },
    get arrive() { return arrivee >= 0; },
  };
}
