// Arène de Menteur ! : quatre coffres, un piège et un Maître qui raconte ce qu'il veut (décor : menteur/decor.js et blender/menteur.py ; titres : menteur/ecran.js ; sons : menteur/sons.js ; visages : moches/grimaces.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { MENTEUR as K, POSE, CHOISIT, OUVRE, SONNE, MAITRE, TAPIS, surTapis, depart } from '/shared/menteur.js';
import { loadPack, uN } from '../brume/paquet.js';
import { V, construire } from './menteur/decor.js';
import { grimace } from './moches/grimaces.js';
import { ecran } from './menteur/ecran.js';
import { son } from './menteur/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); }, rebond = (k) => (k < 0.7 ? (k / 0.7) ** 2 : 1 - 0.09 * Math.sin((k - 0.7) / 0.3 * PI));
const FEU = ['#ffd23f', '#ff8a3d', '#ff4d4d', '#fff3b0'], SUIE = ['#3a2b5c', '#5a4a80', '#8576a8'], OR = ['#ffc845', '#ffe07a', '#fff3b0'], ETOILES = ['#ffd93b', '#ffffff', '#ff9f4a'], CONFETTIS = ['#ff5f95', '#ffd23f', '#29c4c9', '#8f6df0', '#ffffff'], TAILLE = 1.42, NOIR = '#2b2140', GX = 0, GZ = 0.6, GE = 1.7; // GX, GZ, GE : place et taille du grand coffre d'or de la fin
// ---------- Gestes : posés par-dessus la marche du moteur ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); for (const g of [m.lL, m.lR]) { g.rotation.set(0, 0, 0); g.scale.setScalar(1); } m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const GESTES = {
  saute: (m, T, i, k) => { raz(m); const h = Math.sin(borne(k) * PI); m.lL.rotation.x = -0.9 * h; m.lR.rotation.x = 0.5 * h; m.aL.rotation.set(0, 0, -0.25 - 2 * h); m.aR.rotation.set(0, 0, 0.25 + 2 * h); m.body.rotation.x = 0.15 * h; },
  montre: (m, T, i, cote) => { raz(m); const w = Math.sin(T * 5) * 0.08, [a, z] = cote > 0 ? [m.aL, -1] : [m.aR, 1]; a.rotation.set(-0.5, 0, z * (1.5 + w)); (cote > 0 ? m.aR : m.aL).rotation.set(0.3, 0, -z * 0.75); m.body.rotation.z = z * 0.08; m.body.position.y = Math.abs(w) * 0.3; }, // le bras tendu vers le coffre désigné
  crie: (m, T, i, k) => { raz(m); m.body.rotation.x = 0.28 * k; m.body.position.y = 0.12 * k; m.aL.rotation.set(-1.7 * k, 0, 0.35 * k); m.aR.rotation.set(-1.7 * k, 0, -0.35 * k); },
  rit: (m, T, i) => { raz(m); const w = Math.sin(T * 17 + i); m.body.rotation.x = -0.14 + w * 0.06; m.body.position.y = Math.abs(w) * 0.05; m.aL.rotation.set(-0.75, 0, 0.45); m.aR.rotation.set(-0.75, 0, -0.45); m.head.rotation.x = -0.22; },
  peur: (m, T, i) => { raz(m); const w = Math.sin(T * 30 + i * 2) * 0.05; m.body.rotation.set(-0.08, 0, w); m.aL.rotation.set(-2.2, 0, 0.5 + w); m.aR.rotation.set(-2.2, 0, -0.5 + w); m.lL.rotation.z = 0.1; m.lR.rotation.z = -0.1; }, // il retient son souffle
  elan: (m) => { raz(m); m.body.rotation.x = 0.55; m.aL.rotation.set(-1.4, 0, 0.2); m.aR.rotation.set(-1.4, 0, -0.2); m.lL.rotation.x = -0.6; m.lR.rotation.x = 0.6; },
  tombe: (m, T, i, [t, d]) => { raz(m); const k = doux(t / 0.15) * (1 - doux((t - d + 0.2) / 0.2)), w = Math.sin(T * 22 + i) * 0.35 * k; m.body.rotation.x = -1.45 * k; m.body.position.y = 0.26 * k; m.aL.rotation.set(0, 0, -0.25 - 1.6 * k + w); m.aR.rotation.set(0, 0, 0.25 + 1.6 * k + w); m.lL.rotation.x = -0.7 * k + w; m.lR.rotation.x = -0.7 * k - w; },
  tousse: (m, T, i) => { raz(m); const w = Math.max(0, Math.sin(T * 9 + i)); m.body.rotation.x = 0.12 + w * 0.22; m.aL.rotation.set(-0.3, 0, -0.5); m.aR.rotation.set(-1.9, 0, -0.55); m.head.rotation.x = w * 0.15; },
  joie: (m, T, i) => { raz(m); const w = Math.sin(T * 9 + i); m.body.position.y = Math.abs(w) * 0.14; m.aL.rotation.set(0, 0, -2.6 + w * 0.3); m.aR.rotation.set(0, 0, 2.6 + w * 0.3); },
  danse: (m, T, i) => { raz(m); const w = Math.sin(T * 10 + i), c = Math.cos(T * 5 + i); m.body.position.y = Math.abs(w) * 0.16; m.body.rotation.set(0, c * 0.5, w * 0.12); m.aL.rotation.set(-0.3 * w, 0, c > 0 ? -2.7 : -0.9); m.aR.rotation.set(0.3 * w, 0, c > 0 ? 0.9 : 2.7); m.lL.rotation.set(-0.5 * Math.max(0, w), 0, -0.12); m.lR.rotation.set(-0.5 * Math.max(0, -w), 0, 0.12); m.head.rotation.z = w * 0.14; },
};
let pack = null, decor = null;
export const loadMenteur = async () => { pack ??= await loadPack('menteur'); };
export const menteurReady = () => !!pack;

export function buildMenteur(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [], S = { x: 0, z: -3, h: 0, cri: 0 }, chute = [0, 0, 0, 0, 0];
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, joie = 0, rang = [], noirci = 0, corde = 0, zoom = 0, tic = 0, crepite = 0, fait = {};
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai', seul = () => mien(x.m) && monde.mine.size === 1; // seul : le Maître est seul devant cet écran, le piège peut rester visible
  const piege = () => fin < 0 && arrivee < 0 && x.s[0] !== OUVRE && mien(x.m) && (seul() || x.s[0] === POSE);
  const bout = (px, py, pz, vx, vy, vz, s, t, p, c, g = 0) => { if (bouts.length < 760) bouts.push({ x: px, y: py, z: pz, vx, vy, vz, s, t, p, c, g, n: Math.random() * 6 }); }; // g : 0 boule qui tombe, 1 fumée, 2 pièce
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.16, haut = 3.5, vie = 0.9, poids = 14, g = 0 } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3 * force; bout(px, py, pz, Math.cos(a) * f, (0.4 + Math.random()) * haut, Math.sin(a) * f, taille * (0.5 + Math.random()), vie * (0.7 + Math.random() * 0.5), poids, cs[Math.floor(Math.random() * cs.length)], g); } };
  const fumee = (px, py, pz, n, k = 1) => jette(px, py, pz, n, SUIE, { force: 1.1 * k, taille: 0.75 * k, haut: 1.8, vie: 1.1, poids: -0.6, g: 1 }), dore = (px, py, pz, n, k = 1) => jette(px, py, pz, n, ['#ffffff'], { force: 0.75 * k, taille: 1.1, haut: 5.5 * k, vie: 1.3, g: 2 });
  const dit = (texte, px, py, pz, fond, grand = false, encre) => { const e = D.gains.reduce((m, g) => (g.vie < m.vie ? g : m)); Object.assign(e, { vie: 1, x: px, y: py, z: pz, moi: grand }); D.ecris(e, texte, fond, encre); };
  const vide = () => { for (const v of vus.values()) v.g?.oublie(); vus.clear(); bouts.length = 0; for (const g of D.gains) { g.s.visible = false; g.vie = 0; } for (const o of [...D.coffres, D.or]) o.k = 0; };
  decor.vide = vide;

  const annonce = () => { son('maitre'); const moi = mien(x.m); if (vraie()) hud.titre(moi ? 'À toi de mentir !' : x.T[0] === x.T[1] ? 'Dernier tour !' : `Tour ${x.T[0]} sur ${x.T[1]}`, x.T[0] === x.T[1] ? 'Tous les points comptent double' : moi ? (monde.mine.size > 1 ? 'Les autres, fermez les yeux !' : 'Toi seul vois la mèche') : '', 1.7); };
  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; joie = Math.max(0, joie - dt * 0.6); S.cri = Math.max(0, S.cri - dt * 3);
    if (arrivee >= 0) {
      const a = arrivee; arrivee = x.t > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt; const passe = (t) => a < t && arrivee >= t; if (passe(0.35)) son('porte'); for (let i = 0; i < 4; i++) { const t = 1.75 + i * 0.24; if (passe(t + 0.32)) { son('clac'); world.shake = Math.max(world.shake, 0.22); const [cx, cz] = K.COFFRES[i]; jette(cx, 0.15, cz + 0.9, 10, ['#ffffff', '#f3dcc0'], { force: 1.3, haut: 1.3, taille: 0.4, vie: 0.6, poids: 0, g: 1 }); } } if (passe(3.05)) son('saut'); if (arrivee < 0) annonce();
    }
    if (x.g >= 0) { if (fin < 0) { fin = 0; const l = world.snap.p, max = Math.max(...l.map((p) => p[7])), bas = l.filter((p) => p[7] < max); rang = l.filter((p) => p[7] === max).map((p) => p[0]); noirci = !rang.includes(x.m) ? x.m : bas.length ? bas.reduce((a, b) => (b[7] < a[7] ? b : a))[0] : 0; } fin += dt; } // la suie va au dernier Maître ; s'il a gagné, au dernier du classement
    const [ph, t, d] = x.s; if (ph === CHOISIT && fin < 0) { const r = Math.ceil(d - t); hud.compte(r <= 3 && r > 0 ? r : ''); if (r <= 3 && r !== tic) { tic = r; son('tic'); } } else { hud.compte(''); tic = 0; }
    corde += ((ph === POSE && fin < 0 ? 0 : 1) - corde) * (1 - Math.exp(-dt * 12)); zoom = ph === OUVRE && fin < 0 ? doux((t - 0.22) / 0.25) * (1 - doux((t - 1.35) / 0.4)) : 0;
    if (x.i >= 0) { const [cx, cz] = K.COFFRES[x.i], k = 1 - Math.exp(-dt * 13); if (S.h < 0.05) { S.x = cx; S.z = cz; } S.x += (cx - S.x) * k; S.z += (cz - S.z) * k; } S.h += ((x.i >= 0 && fin < 0 && arrivee < 0 ? 1 : 0) - S.h) * (1 - Math.exp(-dt * 14));
  }

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 38 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, 1.6 / (monde?.camera.aspect ?? 1.6)) * (vraie() ? 1 : 1.1), vue = () => { const w = large(); return [0, 13.4 * w, 14.4 * w, 0, 0.5, -1.7]; };
  // Un saut : d'où l'on part, puis une cloche jusqu'à la place actuelle
  const vol = (v, o, bx, by, bz, h) => { const k = borne(v.saut.t / v.saut.d), e = doux(k); o.x = v.saut.x + (bx - v.saut.x) * e; o.z = v.saut.z + (bz - v.saut.z) * e; o.y = v.saut.y + (by - v.saut.y) * e + Math.sin(k * PI) * h; if (k >= 1) v.saut = null; return k; };

  return {
    id: 'menteur', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 38, cam: [0, 13.4, 14.4], vise: [0, 0.5, -1.7],
    mood: { sun: '#fff0cf', sunI: 2.6, dir: [-12, 28, 18], sky: '#fff6e0', ground: '#ffe0c0', hemi: 1.8, env: 0.35, expo: 0.84, bloom: 0, fog: '#8fd8cc', near: 80, far: 230, top: '#6cc9bd', low: '#b9efe4' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = -1; fin = -1; joie = zoom = tic = noirci = 0; corde = 0; rang = []; fait = {}; Object.assign(S, { h: 0, cri: 0 }); arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.compte(); uN.value = 0; if (msg?.lead) hud.titre('Menteur !', '', 2.4); },
    quitte(world) { for (const p of (world ?? monde)?.people.values() ?? []) { p.h.teint?.(NOIR, 0); const m = p.h.membres; if (m) raz(m); p.h.root.position.y = 0; p.h.root.scale.setScalar(1); const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); } vide(); hud.fin(); },
    place(p, dt, o, world) {
      suivre(world, dt); const j = x?.j.find((l) => l[0] === p.pid); if (!j || !p.goal) { o.visible = false; return { speed: 0 }; }
      let v = vus.get(p.pid); if (!v) vus.set(p.pid, v = { n: vus.size, x: p.goal.x, z: p.goal.z, y: j[1] === MAITRE ? K.ESTRADE[2] : 0, etat: j[1], depuis: 9, elan: 9, cri: 9, geste: null, teint: 0, g: p.h.membres ? grimace(p) : null, vite: 0, saut: null, suie: 0, souffle: 0 });
      const n = x.j.length, maitre = j[1] === MAITRE; let gx = p.goal.x, gz = p.goal.z, gy = maitre ? K.ESTRADE[2] : 0; o.visible = true; p.cheer = p.stun = false; v.geste = null; v.depuis += dt; v.elan += dt; v.cri += dt; if (v.saut) v.saut.t += dt; const ax = v.x, az = v.z; let face = p.ang, type = 2, visage = 0;
      if (arrivee >= 0) { // chacun bondit sur le tapis de départ, le premier Maître compris
        if (maitre) { const pris = [...world.people.values()].filter((q) => q.goal && q !== p).map((q) => q.goal.x); gx = Array.from({ length: n }, (_, i) => depart(i, n)[0]).sort((a, b) => Math.min(...pris.map((q) => Math.abs(q - b))) - Math.min(...pris.map((q) => Math.abs(q - a))))[0]; gz = 4.3; gy = 0; }
        const t = arrivee - 2.9 - v.n * 0.07, k = borne(t / 0.6); v.x = gx * (0.5 + 0.5 * k); v.z = 11 + (gz - 11) * k; v.y = Math.sin(k * PI) * 2.6; o.visible = t > 0; face = PI; if (k < 1) v.geste = [GESTES.saute, k]; else if (t < 1.1) v.geste = [GESTES.joie, 0]; v.etat = -1;
      } else {
        if (j[1] !== v.etat) { if (fin < 0 && (maitre || v.etat === MAITRE || v.etat === -1 && maitre)) { v.saut = { x: v.x, y: v.y, z: v.z, t: 0, d: 0.6 }; if (maitre) son('saut'); } v.etat = j[1]; v.depuis = 0; }
        if (x.s[0] === POSE) v.suie = v.souffle = 0; const [ph, t] = x.s;
        if (fin >= 0) {
          const i = rang.indexOf(p.pid); if (i >= 0) { // le vainqueur danse sur le couvercle ouvert
            const l = rang.length, px = GX + (i - (l - 1) / 2) * Math.min(1.25, 3.6 / l), pz = GZ - 2.2; if (!v.haut && fin > 1.35) { v.haut = 1; v.saut = { x: v.x, y: v.y, z: v.z, t: 0, d: 0.5 }; son('saut'); }
            if (!v.haut) { v.y = Math.max(0, v.y - dt * 6); v.x += (px * 1.4 + (l === 1 ? -3 : 0) - v.x) * Math.min(1, dt * 6); v.z += (2.4 - v.z) * Math.min(1, dt * 6); v.geste = [GESTES.joie, 0]; } else if (v.saut) v.geste = [GESTES.saute, vol(v, v, px, 1.02 * GE + 0.05, pz, 1.6)]; else v.geste = [GESTES.danse, 0]; face = 0;
          } else { const l = [...vus.keys()].filter((q) => !rang.includes(q) && q !== noirci), q = l.indexOf(p.pid), noir = p.pid === noirci, s = noir ? 1 : q % 2 ? 1 : -1, r = Math.floor(q / 2), px = noir ? 3.5 : s * (s > 0 ? 4.7 + r * 0.75 : 3.6 + r * 0.9), pz = noir ? 2.6 : 2.4 - r * 0.8, e = 1 - Math.exp(-dt * 6); v.x += (px - v.x) * e; v.z += (pz - v.z) * e; v.y += (0 - v.y) * e; face = -s * 0.35; v.geste = noir ? (fin > 1.9 ? [GESTES.tousse, 0] : null) : [GESTES.joie, 0]; v.suie = noir && fin > 1.9 ? 1 : 0; if (noir && fin > 1.9) { type = 3; visage = 0.55; } }
        } else if (v.saut) { const k = vol(v, v, gx, gy, gz, 2.2); v.geste = [GESTES.saute, k]; face = maitre ? 0 : PI; }
        else {
          const k = 1 - Math.exp(-dt * 19); v.x += (gx - v.x) * k; v.z += (gz - v.z) * k; v.y += (gy - v.y) * k;
          if (maitre) { face = x.i < 0 ? 0 : K.COFFRES[x.i][0] * 0.07; if (ph === OUVRE && t > K.BOUM) { if (x.n === 0) { v.suie = 1; v.geste = [GESTES.tousse, 0]; type = 3; visage = 0.6; } else v.geste = [GESTES.rit, 0]; } else if (v.cri < 0.35) { v.geste = [GESTES.crie, Math.sin(v.cri / 0.35 * PI)]; } else if (x.i >= 0) v.geste = [GESTES.montre, x.i > 1 ? 1 : -1]; }
          else if (v.etat === SONNE) { const d = v.souffle ? 9 : K.SONNE; v.y = Math.max(0, Math.sin(borne(v.depuis / (v.souffle ? 0.65 : 0.3)) * PI)) * (v.souffle ? 2.6 : 0.5); v.geste = [GESTES.tombe, [v.depuis, d]]; type = v.souffle && v.depuis < 0.7 ? 3 : 5; visage = 0.7; if (v.souffle) face = Math.atan2(K.COFFRES[x.b][0] - v.x, K.COFFRES[x.b][1] - v.z); }
          else if (ph === OUVRE) { if (t < K.BOUM) { if (surTapis(gx, gz) >= 0) { v.geste = [GESTES.peur, 0]; type = 1; visage = 0.55; } } else if (surTapis(gx, gz) >= 0) v.geste = [GESTES.joie, 0]; }
          else if (v.elan < 0.2) v.geste = [GESTES.elan, 0];
        }
      }
      v.g?.regle(type, borne(visage), temps + v.n, 0); const t = v.suie ? 0.85 : 0; if (t !== v.teint) { v.teint = t; p.h.teint?.(NOIR, t); } const e = v.haut ? 1.12 : 1; o.scale.setScalar(TAILLE * e);
      o.position.set(v.x, v.y, v.z); v.face = face; const vit = Math.hypot(v.x - ax, v.z - az) / Math.max(dt, 0.001); v.vite += (vit - v.vite) * Math.min(1, dt * 14); return { air: false, speed: v.geste ? 0 : v.vite, face };
    },
    fx([kind, fx, fz, a, pts], world) {
      const v = vus.get(a), moi = mien(a), tape = (k) => { world.shake = Math.max(world.shake, k); };
      if (kind === 'maitre') { if (x && arrivee < 0) { monde = world; x = world.snap?.x ?? x; annonce(); } }
      else if (kind === 'ici') { son('ici'); S.cri = 1; jette(fx, 2.6, fz - 0.6, 6, OR, { haut: 2 }); } else if (kind === 'cri') { son('cri'); S.cri = 1; const m = vus.get(x?.m); if (m) m.cri = 0; dit('ICI !', K.ESTRADE[0], 5, K.ESTRADE[1], '#d3203f', true); }
      else if (kind === 'ouvert') { son('ouvert'); if (vraie()) hud.titre('Choisis !', 'Le coffre « ICI ! » vaut double… s’il est plein', 1.4); } else if (kind === 'elan') { if (moi) son('elan'); if (v) v.elan = 0; jette(fx, 0.15, fz, 5, ['#ffffff'], { force: 0.8, haut: 0.8, taille: 0.35, vie: 0.4, poids: 0, g: 1 }); }
      else if (kind === 'pousse') { son('pousse'); if (moi) tape(0.22); jette(fx, 1.3, fz, 7, ETOILES, { haut: 2.6 }); joie = Math.max(joie, 0.4); } else if (kind === 'ferme') { son('ferme'); hud.compte(''); }
      else if (kind === 'gain') { dit(`+${pts}`, fx, 3.1, fz, pts > K.GAIN ? '#e08a00' : '#2f9e5a', moi || pts > K.GAIN); if (moi) son('pieces'); } else if (kind === 'souffle') { if (v) { v.souffle = v.suie = 1; v.depuis = 0; } dit(`${pts}`, fx, 3.4, fz, NOIR, moi, '#ff8a8a'); if (moi) tape(0.6); }
      else if (kind === 'piege') dit(`+${pts}`, fx, 5.2, fz, '#2f9e5a', moi);
      else if (kind === 'rate') { dit(`${pts}`, fx, 5.2, fz, NOIR, moi, '#ff8a8a'); fumee(fx, K.ESTRADE[2] + 1.3, fz + 0.5, 12, 0.8); }
      else if (kind === 'boum') {
        joie = 1; K.COFFRES.forEach(([cx, cz], i) => { if (i !== x.b) dore(cx, 1.3, cz + 0.2, 12, 0.85); }); son('pieces'); if (a) { son('boum'); tape(0.65); jette(fx, 1.6, fz, 34, FEU, { force: 2.3, taille: 0.55, haut: 5, vie: 0.7, poids: 5, g: 1 }); fumee(fx, 1.6, fz, 22, 1.3); jette(fx, 1.4, fz, 12, ETOILES, { force: 2, haut: 5 }); } else { son('rate'); fumee(fx, 1.8, fz, 8, 0.6); }
        if (vraie()) hud.titre(x.i === x.b ? 'Menteur !' : 'C’était vrai !', a ? (a > 1 ? `${a} dans le piège` : 'Un dans le piège') : 'Personne dans le piège, le Maître perd des points', 1.5);
      } else if (kind === 'fin') joie = 1; else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const w = large(); if (fin >= 0) return plan(entre(vue(), [0, 9.2, 0.8 + 9.6 * w, 0, 2.0, -0.6], fin / 0.9));
      if (arrivee >= 0) return plan(entre([0, 4.9, 22.5, 0, 4.6, 8], vue(), (arrivee - 0.75) / 1.35)); const v = vue(); if (zoom <= 0) return plan(v); const [cx, cz] = K.COFFRES[x.b]; return plan(v.map((c, i) => c + ([cx * 0.75, 5.6, cz + 9.4 * w, cx, 1.5, cz + 0.6][i] - c) * zoom));
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; if (fin >= 0) joie = 1; D.anime(temps, joie); const [ph, t] = x.s, ouvre = ph === OUVRE && fin < 0;
      if (fin > 0.72 && !fait.or) { fait.or = 1; son('clac'); world.shake = Math.max(world.shake, 0.4); jette(GX, 0.2, GZ + 1, 16, ['#ffffff', '#f3dcc0'], { force: 2, haut: 1.5, taille: 0.5, vie: 0.6, poids: 0, g: 1 }); } if (fin > 1.05 && !fait.tresor) { fait.tresor = 1; son('tresor'); for (const s of [-1, 1]) dore(GX + s * 1.3, 2, GZ, 14, 1.2); if (vraie()) hud.titre('Champion du bluff !', '', 2.8); }
      if (fin > 1.9 && !fait.suie && noirci) { fait.suie = 1; son('suie'); const v = vus.get(noirci); if (v) fumee(v.x, 1.6, v.z + 0.3, 26, 1.1); }
      const lots = [D.tapis, D.ampoules, D.pieces, D.couronnes, D.anneaux, D.bulles]; for (const m of lots) m.count = 0;
      // Portes blindées de l'ouverture
      const porte = arrivee >= 0 && arrivee < 2.3; D.porteG.visible = D.porteD.visible = porte; if (porte) { const e = doux((arrivee - 0.4) / 1.1) * 12; D.porteG.position.set(-e, 0, 8.6); D.porteD.position.set(e, 0, 8.6); }
      D.cordon.position.y = -1.3 * corde; D.cordon.visible = corde < 0.97;
      // Coffres : chute de l'ouverture, tremblement, puis couvercle
      D.coffres.forEach((o, i) => {
        const [cx, cz, a] = K.COFFRES[i], ta = arrivee - 1.75 - i * 0.24, piegee = i === x.b, k = ouvre ? doux((t - (piegee ? K.BOUM - 0.2 : K.BOUM)) / 0.2) : 0; o.k += (k - o.k) * Math.min(1, dt * (ouvre ? 40 : 14)); const y = arrivee >= 0 ? 12 * (1 - rebond(borne(ta / 0.45))) : 0, tr = ouvre && t < K.BOUM ? 0.05 : 0, bas = fin >= 0 ? doux(fin / 0.45) : 0;
        o.g.visible = bas < 1 && (arrivee < 0 || ta > 0); o.g.position.set(cx + Math.sin(temps * 61 + i) * tr, y - bas * 2, cz); o.g.rotation.set(0, a, Math.sin(temps * 47 + i * 2) * tr * 0.7); const l = arrivee >= 0 && ta > 0.32 ? Math.exp(-(ta - 0.32) * 9) * 0.35 : 0, e = 1 - l * 0.4; o.g.scale.set(1 + l * 0.3, e, 1 + l * 0.3); o.c.rotation.x = -1.95 * o.k; o.t.visible = o.k > 0.04 && !(piegee && (ouvre || o.k < 0.9)); o.t.scale.y = 0.4 + 0.6 * o.k;
        // Tapis : crème, puis vert ou rouge quand tout s'ouvre
        if (fin < 0 && arrivee < 0) { const [mx, mz] = TAPIS[i], bat = ph === CHOISIT ? 0.5 + 0.5 * Math.sin(temps * 7) : 0, vu = ouvre && t > K.BOUM; D.met(D.tapis, mx, 0.03, mz, 0, 0, 0, 1, 1, 1, vu ? (piegee ? '#ff6a6a' : '#7fe08a') : ph === CHOISIT ? '#fff1b8' : '#e8cfae'); D.met(D.anneaux, mx, 0.1, mz, 0, 0, 0, 1.38 + bat * 0.05, 1, 1.38 + bat * 0.05, vu ? (piegee ? '#d3203f' : '#2f9e5a') : '#ffc845'); }
      });
      // Bombe : elle jaillit juste avant d'exploser ; sans personne, elle reste là, vexée
      const [bx, bz] = K.COFFRES[x.b], jail = ouvre ? (t - K.BOUM + 0.2) / 0.2 : 0; D.bombe.visible = jail > 0 && (t < K.BOUM + 0.03 || x.n === 0); if (D.bombe.visible) { const e = 1.05 * (0.6 + 0.4 * doux(jail)) * (t < K.BOUM ? 1 + Math.sin(temps * 50) * 0.05 : 1); D.bombe.position.set(bx, 0.55 + doux(jail) * 0.55 + Math.sin(temps * 6) * 0.04, bz + 0.1); D.bombe.scale.setScalar(e); D.bombe.rotation.set(0.05, 0, Math.sin(temps * 5) * 0.08); if (Math.random() < dt * 40) bout(bx + 0.4, 2.9, bz, (Math.random() - 0.5) * 2, 2, (Math.random() - 0.5) * 2, 0.16, 0.3, 4, FEU[Math.floor(Math.random() * 4)]); }
      // Mèche : seulement sur l'écran du Maître
      const m = piege(); D.meche.visible = m; if (m) { const e = 1.35 + Math.sin(temps * 9) * 0.14; D.meche.position.set(bx, 1.8, bz + 0.35); D.meche.scale.setScalar(e); D.meche.rotation.set(0.25, temps * 0.8, 0); const h = 1.8 + 0.86 * e; for (let i = 0; i < 2; i++) if (Math.random() < dt * 34) bout(bx, h, bz + 0.6, (Math.random() - 0.5) * 3, 1 + Math.random() * 2, (Math.random() - 0.5) * 3, 0.17, 0.35, 6, FEU[Math.floor(Math.random() * 4)]); D.met(D.bulles, bx, h, bz + 0.6, 0, 0, 0, 0.34 + Math.sin(temps * 21) * 0.08, undefined, undefined, '#ffe04a'); const c = (temps * 1.3) % 1; D.met(D.anneaux, bx, 1.1, bz, 0, 0, 0, 1.3 + c * 0.7, 1.3, 1.3 + c * 0.7, '#ff2f3f'); if ((crepite -= dt) <= 0) { crepite = 0.22; son('meche'); } }
      // Panneau « ICI ! », son projecteur et ses ampoules
      const haut = S.h; D.panneau.visible = D.spot.visible = haut > 0.04; if (haut > 0.04) { const cri = Math.sin(S.cri * PI), e = (0.5 + 0.5 * haut) * (1 + cri * 0.14), pz = S.z - 1.15, py = (1 - haut) * 6; D.panneau.position.set(S.x, py, pz); D.panneau.scale.setScalar(e); D.panneau.rotation.set(0, 0, Math.sin(temps * 26) * 0.09 * cri + Math.sin(temps * 2.2) * 0.02); D.spot.position.set(S.x, 0.05, S.z); const r = D.panneau.rotation.z; for (let i = 0; i < 14; i++) { const u = i / 14 * 6.8, [ax, ay] = u < 2.3 ? [-1.15 + u, 1.8] : u < 3.4 ? [1.15, 1.8 - (u - 2.3)] : u < 5.7 ? [1.15 - (u - 3.4), 0.7] : [-1.15, 0.7 + (u - 5.7)], lx = ax * e, ly = (2.1 + ay) * e; D.met(D.ampoules, S.x + lx * Math.cos(r) - ly * Math.sin(r), py + ly * Math.cos(r) + lx * Math.sin(r), pz + 0.36 * e, 0, 0, 0, 1, undefined, undefined, (i + Math.floor(temps * 6)) % 2 ? '#fff6c0' : '#ff9f2e'); } }
      D.plafond.visible = arrivee >= 0 && arrivee < 1.5; D.spotMaitre.visible = fin < 0 && arrivee < 0 && ph === POSE; D.spotMaitre.position.set(K.ESTRADE[0], K.ESTRADE[2], K.ESTRADE[1]);
      // Grand coffre d'or de la victoire
      D.or.g.visible = fin > 0.35; if (fin > 0.35) { const k = borne((fin - 0.35) / 0.42), e = Math.exp(-Math.max(0, fin - 0.72) * 8) * (fin > 0.72 ? 0.16 : 0), o = doux((fin - 1.0) / 0.3); D.or.g.position.set(GX, 11 * (1 - rebond(k)), GZ); D.or.g.scale.set(GE * (1 + e), GE * (1 - e), GE * (1 + e)); D.or.c.rotation.x = -PI * 0.99 * o; D.or.t.visible = o > 0.05; if (fin > 1.1) { for (const s of [-1, 1]) if (Math.random() < dt * 24) bout(GX + s * (0.9 + Math.random() * 0.8), 2, GZ + (Math.random() - 0.5) * 1.2, s * (1.6 + Math.random() * 3), 6 + Math.random() * 4, (Math.random() - 0.3) * 3, 0.9 + Math.random() * 0.5, 1.8, 13, '#ffffff', 2); if (Math.random() < dt * 26) bout((Math.random() - 0.5) * 12, 9, GZ + (Math.random() - 0.6) * 6, (Math.random() - 0.5), -1, 0, 1.1, 2.2, 5, '#ffffff', 2); if (Math.random() < dt * 16) bout((Math.random() - 0.5) * 12, 9, (Math.random() - 0.5) * 6, 0, 0, 0, 0.2, 2.4, 2.6, CONFETTIS[Math.floor(Math.random() * 5)]); } }
      for (const [pid, v] of vus) {
        const p = people.get(pid); if (!p?.goal || !p.h.root.visible) continue; const c = COLORS[p.color], moi = mien(pid); if (v.geste && p.h.membres) v.geste[0](p.h.membres, temps, v.n, v.geste[1]);
        if (fin >= 0) { if (rang.includes(pid)) D.met(D.couronnes, v.x, v.y + (p.h.casque ? 1.88 : 1.82) * TAILLE * (v.haut ? 1.12 : 1) + Math.abs(Math.sin(temps * 10 + v.n)) * 0.18, v.z, -0.05, v.face, 0, 1.15); } if (v.suie) { // fumée et taches de suie sur les vêtements
          if (Math.random() < dt * (fin >= 0 ? 16 : 7)) fumee(v.x + (Math.random() - 0.5), v.y + 0.8 + Math.random() * 1.4, v.z - 0.3, 1, fin >= 0 ? 0.65 : 0.45); if (v.etat !== SONNE || fin >= 0) { const sx = Math.sin(v.face), cz = Math.cos(v.face); [[-0.12, 1.18, 0.17], [0.13, 1.05, 0.2], [0.02, 0.88, 0.13], [0.15, 1.28, 0.1]].forEach(([a, h, r]) => D.met(D.bulles, v.x + cz * a + sx * 0.2, v.y + h, v.z - sx * a + cz * 0.2, 0, v.face, 0, r * 1.2, r, r * 0.5, '#2f2546')); }
        }
        if (arrivee >= 0 && v.y > 0.05) continue; const sol = pid === x.m && !v.saut && fin < 0 && arrivee < 0 ? K.ESTRADE[2] : v.haut ? 1.02 * GE + 0.06 : 0.1; D.met(D.anneaux, v.x, sol + 0.02, v.z, 0, 0, 0, 0.62, 1.2, 0.62, c); if (moi) D.met(D.anneaux, v.x, sol, v.z, 0, 0, 0, 0.8 + Math.sin(temps * 6) * 0.03, 1, 0.8 + Math.sin(temps * 6) * 0.03, '#ffffff');
        if (v.etat === SONNE && v.souffle && v.depuis > 0.6 && fin < 0) for (let q = 0; q < 4; q++) { const a = temps * 5 + q * PI / 2; D.met(D.bulles, v.x - Math.sin(v.face) * 1.3 + Math.cos(a) * 0.5, 0.95, v.z - Math.cos(v.face) * 1.3 + Math.sin(a) * 0.5, 0, 0, 0, 0.2, undefined, undefined, '#ffd93b'); }
      }
      for (const e of D.gains) { e.vie = Math.max(0, e.vie - dt * 0.95); e.s.visible = e.vie > 0; if (!e.vie) continue; const k = 1 - e.vie, s = (e.moi ? 1.6 : 1.15) * (1 + Math.max(0, 0.2 - k) * 3) * Math.min(1, e.vie * 4); e.s.scale.set(s * 2.6, s, 1); e.s.position.set(e.x, e.y + k * 1.1, e.z); }
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; if (q.g === 1) { const f = Math.exp(-dt * 3); q.vx *= f; q.vy *= f; q.vz *= f; } q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.g !== 1 && q.y < 0.1) { q.y = 0.1; q.vy = Math.abs(q.vy) * 0.35; q.vx *= 0.6; q.vz *= 0.6; } const s = q.s * Math.min(1, q.t * (q.g === 1 ? 2.6 : 4)); if (q.g === 2) { if (D.pieces.count < 260) D.met(D.pieces, q.x, q.y + 0.1, q.z, temps * 9 + q.n, q.n * 3 + temps * 5, 0, s); } else if (D.bulles.count < 640) D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, s, undefined, undefined, q.c); }
      D.montre(...lots);
    },
    // Texte sous le chrono.
    info() { if (!x || fin >= 0) return ''; const T = `Tour ${x.T[0]} sur ${x.T[1]}`; if (mien(x.m) && monde.mine.size === 1) return x.s[0] === POSE ? `${T} · Plante ton panneau !` : `${T} · Bluffe !`; return x.s[0] === POSE ? `${T} · Le Maître réfléchit` : `${T} · Vrai ou mensonge ?`; },
    get arrive() { return arrivee >= 0; },
  };
}
