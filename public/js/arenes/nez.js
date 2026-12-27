// Arène de Ça me monte au nez : des crottes de nez dans une narine coupée en long, des poils trop peu nombreux qu'on se dispute, et des éternuements (décor et poils : nez/decor.js et blender/nez.py ; titres : nez/ecran.js ; sons : nez/sons.js ; visages : moches/grimaces.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { NEZ as K, CALME, AT, TCHOUM, RIEN, LIBRE, GLISSE, DOIGT, TIENT, DEHORS } from '/shared/nez.js';
import { loadPack, uN } from '../brume/paquet.js';
import { V, construire } from './nez/decor.js';
import { grimace } from './moches/grimaces.js';
import { ecran } from './nez/ecran.js';
import { son } from './nez/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
const TAILLE = 1.7, PETIT = 1.2, // PETIT : taille dans le mouchoir, où il faut de la place pour tous
  VERTS = ['#8ed63f', '#c2f06a', '#5aa82a'], VENTS = ['#ffffff', '#e6ffd0', '#c2f06a'], CONFETTIS = ['#ff5f95', '#ffd23f', '#29c4c9', '#8f6df0', '#ffffff'], VOL = 0.75, PEAU = '#8ed63f';
// ---------- Gestes ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); for (const g of [m.lL, m.lR]) { g.rotation.set(0, 0, 0); g.scale.setScalar(1); } m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const GESTES = {
  glisse: (m, T, i) => { raz(m); const w = Math.sin(T * 24 + i); m.aL.rotation.set(-0.5 + w * 0.6, 0, -1.7); m.aR.rotation.set(-0.5 - w * 0.6, 0, 1.7); m.lL.rotation.x = -0.6 + w * 0.5; m.lR.rotation.x = -0.6 - w * 0.5; m.head.rotation.z = w * 0.1; },
  tient: (m, T, i, v) => { raz(m); const w = Math.sin(T * (6 + v * 16) + i) * (0.1 + v * 0.22); m.aL.rotation.set(-3.0, 0, 0.12); m.aR.rotation.set(-3.0, 0, -0.12); m.lL.rotation.set(w, 0, -0.08); m.lR.rotation.set(-w, 0, 0.08); m.head.rotation.set(-0.25, w * 0.6, 0); },
  coude: (m, T, i) => { raz(m); const w = Math.sin(T * 30 + i); m.aL.rotation.set(-3.0, 0, 0.12); m.aR.rotation.set(-0.3, 0, 1.7); m.lL.rotation.set(-0.2, 0, -0.9 + w * 0.2); m.lR.rotation.set(-0.2, 0, 0.9 - w * 0.2); m.body.rotation.y = w * 0.25; }, // il écarte les autres en restant accroché
  elan: (m) => { raz(m); m.body.rotation.x = 0.55; m.aL.rotation.set(-1.4, 0, 0.2); m.aR.rotation.set(-1.4, 0, -0.2); m.lL.rotation.x = -0.6; m.lR.rotation.x = 0.6; },
  vole: (m, T, i) => { raz(m); const w = Math.sin(T * 30 + i); m.aL.rotation.set(w * 0.5, 0, -2.2); m.aR.rotation.set(-w * 0.5, 0, 2.2); m.lL.rotation.set(w * 0.8, 0, -0.4); m.lR.rotation.set(-w * 0.8, 0, 0.4); },
  splat: (m, T, i) => { raz(m); const w = Math.sin(T * 3 + i) * 0.12; m.aL.rotation.set(-0.2, 0, -1.9 + w); m.aR.rotation.set(-0.2, 0, 1.9 + w); m.lL.rotation.z = -0.5; m.lR.rotation.z = 0.5; m.head.rotation.z = w * 1.5; },
  guette: (m, T, i) => { raz(m); const w = Math.sin(T * 14 + i); m.body.position.y = -0.03 + Math.abs(w) * 0.03; m.aL.rotation.set(-1.7 + w * 0.15, 0, -0.35); m.aR.rotation.set(-1.7 - w * 0.15, 0, 0.35); },
  gagne: (m, T, i) => { raz(m); const w = Math.sin(T * 8 + i); m.body.position.y = Math.abs(w) * 0.14; m.aL.rotation.set(-0.3, 0, -2.5 + w * 0.3); m.aR.rotation.set(-2.9, 0, 0.1); m.lL.rotation.z = -0.15; m.lR.rotation.z = 0.15; },
};
let pack = null, decor = null;
export const loadNez = async () => { pack ??= await loadPack('nez'); };
export const nezReady = () => !!pack;

export function buildNez(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [], poils = [], A = V(), B = V(), M = V(), N = V(), U = V(), F = V(), S = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), CIEL = V(0, 1, 0), FACE = V(0, 0, 1);
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, rang = -1, phase = -1, tour = 0, vent = 0, souffle = 0, dits = 0, lent = 0;
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai';
  const bout = (px, py, pz, vx, vy, vz, s, t, p, c) => { if (bouts.length < 500) bouts.push({ x: px, y: py, z: pz, vx, vy, vz, s, t, p, c }); };
  const jette = (p, n, cs, { force = 1, taille = 0.16, vie = 0.8, poids = 9, dx = 0 } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3.4 * force; bout(p.x, p.y, p.z + 0.3, Math.cos(a) * f + dx, Math.sin(a) * f + 1, 1 + Math.random() * 2 * force, taille * (0.5 + Math.random()), vie, poids, cs[Math.floor(Math.random() * cs.length)]); } };
  const dit = (texte, p, fond, grand = false, encre) => { const e = D.gains.reduce((m, g) => (g.vie < m.vie ? g : m)); Object.assign(e, { vie: 1, x: p.x, y: p.y + 1.2, z: p.z + 1.5, moi: grand }); D.ecris(e, texte, fond, encre); };
  const vide = () => { for (const [pid, v] of vus) { v.g?.oublie(); monde?.people.get(pid)?.h.teint?.(PEAU, 0); } vus.clear(); bouts.length = poils.length = 0; for (const g of D.gains) { g.s.visible = false; g.vie = 0; } for (let k = 0; k < 6; k++) D.sansPoil(k); D.finPoils(); for (const m of D.lots) m.count = 0; };
  decor.vide = vide;

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s;
    if (arrivee >= 0) { arrivee = x.t > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt; if (arrivee < 0) combien(); }
    if (x.g >= 0) { if (fin < 0) { fin = 0; rang = world.snap.p.find((p) => p[5])?.[0] ?? -1; hud.compte(); } fin += dt; }
    if (x.f[2] !== tour) { tour = x.f[2]; poils.length = 0; } if (x.f[0] !== phase) { phase = x.f[0]; dits = 0; souffle = 0; } const tp = x.f[1]; vent += ((phase === TCHOUM && fin < 0 ? 1 : 0) - vent) * Math.min(1, dt * 9);
    if (fin < 0 && arrivee < 0 && phase === AT) { const n = 1 + Math.floor(tp / 0.62); if (n !== dits) { dits = n; hud.compte(Array(Math.min(4, n)).fill('At…').join(' ')); son('at', Math.min(4, n)); } }
  }
  // Taille du poil h pendant qu'il pousse, et place des pieds de la crotte qui le tient, couchée dans le vent
  const pousse = (h) => { const k = poils[h] ?? 0; return k * k * (3 - 2 * k); };
  const pieds = (h, o) => { const ond = Math.sin(temps * 13 + h) * 0.22 * vent; return D.point(x.h[h][0] + mix(K.PIED, 3.7, vent), x.h[h][1] + ond * 0.6, mix(0.04, 1.7, vent) + ond, o); };

  const reste = () => x.j.filter((j) => j[4] > 0).length, combien = () => { x = monde?.snap?.x ?? x; if (vraie() && fin < 0) hud.titre(x.h.length > 1 ? `${x.h.length} poils` : 'Un seul poil', `pour ${reste()} crottes`, 1.3); };
  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 38 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, 1.7 / (monde?.camera.aspect ?? 1.7)) * (vraie() ? 1 : 1.05), vue = () => { const w = large(); return [1.6, 1.0, -2 + 21.5 * w, 1.6, 0.75, -2]; };

  return {
    id: 'nez', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 38, cam: [1.6, 1, 19.5], vise: [1.6, 0.75, -2],
    mood: { sun: '#fff2dc', sunI: 2.5, dir: [-5, 11, 24], sky: '#eaf6ff', ground: '#ffd6dc', hemi: 2.0, env: 0.35, expo: 0.84, bloom: 0, fog: '#cfeaff', near: 70, far: 200, top: '#54b4f5', low: '#d6f3ff' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = -1; fin = -1; rang = -1; phase = -1; tour = 0; vent = 0; arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.compte(); uN.value = 0; if (msg?.lead) hud.titre('Ça me monte au nez', '', 2.8); },
    quitte(world) { for (const p of (world ?? monde)?.people.values() ?? []) { const m = p.h.membres; if (m) raz(m); p.h.teint?.(PEAU, 0); p.h.root.scale.setScalar(1); p.h.root.position.y = 0; const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, 0, 0); } vide(); hud.fin(); },
    place(p, dt, o, world) {
      suivre(world, dt); const j = x?.j.find((l) => l[0] === p.pid); if (!j || !p.goal) { o.visible = false; return { speed: 0 }; }
      let v = vus.get(p.pid); if (!v) vus.set(p.pid, v = { n: vus.size, x: p.goal.x, z: p.goal.z, face: 0, vite: 0, etat: LIBRE, depuis: 9, elan: 9, coude: 9, taille: TAILLE, geste: null, q: new THREE.Quaternion(), pos: D.point(p.goal.x, p.goal.z), de: V(), splat: false, g: p.h.membres ? grimace(p) : null });
      const e = j[1]; if (e !== v.etat) { if (e === DEHORS) { v.de.copy(v.pos); v.splat = false; } if (v.etat === DEHORS || v.etat === TIENT) { v.x = p.goal.x; v.z = p.goal.z; } v.etat = e; v.depuis = 0; } else v.depuis += dt; v.j = j; v.elan += dt; v.coude += dt; v.taille = TAILLE; p.cheer = p.stun = false; o.visible = true;
      let vif = 18, type = 0, visage = 0; v.geste = null; v.final = fin > 0.35; const ax = v.x, az = v.z;
      if (v.final && p.pid === rang) { D.point(5.6, 2.6, 0, M); U.set(0, 1, 0.1); F.set(-0.15, 0, 1); vif = 99; v.geste = 'gagne'; type = 1; visage = 0.4; }
      else if (e === DEHORS) {
        const u = borne(v.depuis / VOL); v.taille = mix(TAILLE, PETIT, u); const c = v.n % 2, l = v.n >> 1; S.set(11.35 + c * 2.5, 0.3 + (Math.ceil(vus.size / 2) - 1) * 1.12 - l * 2.25 - c * 0.5, -5.55); M.copy(v.de).lerp(S, u); M.y += Math.sin(u * PI) * 1.2; M.z += Math.sin(u * PI) * 5; vif = 99; type = 3; visage = 1;
        if (u < 1) { v.geste = 'vole'; const a = u * 9 + v.n; U.set(Math.sin(a), Math.cos(a), 0.2); F.copy(FACE); } else { if (!v.splat) { v.splat = true; son('splat'); jette(S, 14, VERTS, { taille: 0.22 }); } const a = (v.n * 1.7) % 1.2 - 0.6; U.set(Math.sin(a), Math.cos(a), 0); F.copy(FACE); M.y -= doux(v.depuis / 6) * 0.35; v.geste = 'splat'; type = 5; visage = 0.7; }
      } else if (e === TIENT) {
        pieds(j[2], M); D.normale(x.h[j[2]][1], N); const tire = vent; U.copy(N).addScaledVector(CIEL, 1.1 * (1 - tire)).multiplyScalar(1 - tire).addScaledVector(A.set(-1, 0.12, 0.1), tire); F.copy(FACE).addScaledVector(D.versBas(x.h[j[2]][1], B), 0.35); if (tire < 0.5) F.set(-1, 0, 0.4); vif = 26;
        v.geste = v.coude < 0.35 ? 'coude' : 'tient'; type = vent > 0.4 ? 3 : 1; visage = vent > 0.4 ? 0.9 : 0.6;
      } else {
        v.x += (p.goal.x - v.x) * (1 - Math.exp(-dt * 18)); v.z += (p.goal.z - v.z) * (1 - Math.exp(-dt * 18)); D.point(v.x, v.z, e === DOIGT ? 0.35 : 0.02, M); D.normale(v.z, N); U.copy(N).addScaledVector(CIEL, 1.15); const d = p.ang - v.face; v.face += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 14); F.set(Math.sin(v.face), 0, 0).addScaledVector(D.versBas(v.z, B), Math.cos(v.face)); vif = 60;
        const vit = Math.hypot(v.x - ax, v.z - az) / Math.max(dt, 0.001); v.vite += (Math.min(9, vit) - v.vite) * Math.min(1, dt * 14);
        if (e === GLISSE) { v.geste = 'glisse'; U.addScaledVector(F, -1.1); type = 3; visage = 0.6; } else if (e === DOIGT) { v.geste = 'glisse'; type = 5; visage = 0.9; } else if (v.elan < 0.22) { v.geste = 'elan'; } else if (phase === TCHOUM) { v.geste = 'glisse'; type = 3; visage = 1; U.x += 0.5; } else if (phase === AT) { type = 3; visage = 0.45; if (v.vite < 0.6) v.geste = 'guette'; }
      }
      const k = vif > 90 ? 1 : 1 - Math.exp(-dt * vif); v.pos.lerp(M, k); v.q.slerp(D.cadre(U, F, q1), vif > 90 && v.geste !== 'gagne' ? 1 : 1 - Math.exp(-dt * 16)); v.g?.regle(type, borne(visage), temps + v.n, 0); p.h.teint?.(PEAU, 0.78); o.scale.setScalar(v.taille); o.position.copy(v.pos); o.quaternion.copy(v.q); return { air: false, speed: v.geste ? 0 : v.vite };
    },
    fx([kind, fx, fz, a, b], world) {
      const moi = mien(a), v = vus.get(a), tape = (k) => { world.shake = Math.max(world.shake, k); }, p = D.point(fx, fz, 0.8, V());
      if (kind === 'tient') { if (moi) son('tient'); jette(p, 6, VERTS, { force: 0.6, taille: 0.13, vie: 0.5 }); if (moi) dit('Je tiens !', p, '#4d8f1f', true); }
      else if (kind === 'elan') { if (v) v.elan = 0; if (moi) son('elan'); } else if (kind === 'coude') { if (v) v.coude = 0; if (moi) son('elan'); jette(p, 8, VENTS, { force: 1.3, taille: 0.12, vie: 0.35, poids: 0 }); } else if (kind === 'pousse') { if (moi || mien(b)) { son('pousse'); tape(moi ? 0.25 : 0.12); } jette(p, 7, VERTS, { taille: 0.14 }); }
      else if (kind === 'deloge') { son('lache'); if (moi || mien(b)) tape(0.3); jette(p, 12, VERTS); if (moi || mien(b)) dit(moi ? 'Délogé !' : 'Dégage !', p, '#c2314f', true, '#fff07a'); }
      else if (kind === 'ejecte') { if (moi) tape(0.4); if (v) jette(v.pos, 10, VERTS, { dx: 6, force: 1.2 }); } else if (kind === 'at') { hud.titre(); } else if (kind === 'tchoum') { son('tchoum'); tape(0.75); hud.compte('TCHOUM !'); for (let i = 0; i < 40; i++) crache(); } else if (kind === 'rien') { son('rien'); hud.compte('Non, rien…'); } else if (kind === 'calme') { hud.compte(); son('renifle'); combien(); }
      else if (kind === 'menace') son('menace'); else if (kind === 'colle') { son('colle'); if (moi) tape(0.3); dit('Beurk !', p, '#d9581f', moi); jette(p, 8, VERTS); } else if (kind === 'fin') { son('fin'); if (vraie()) hud.titre('À tes souhaits !', '', 3.6); } else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const w = large(); if (fin >= 0) return plan(entre(vue(), [9, 0.4, 2 + 10.4 * w, 9.2, 0, -4], (fin - 0.05) / 0.8));
      if (arrivee >= 0) return plan(entre([10.5 - arrivee * 1.6, 1.4, 10.5, 0.5, -0.2, -3.5], vue(), (arrivee - 1.6) / 1.6)); return plan(vue());
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; const final = fin > 0.35; D.anime(temps, final ? 0 : x.d, vent > 0.3 ? 1 : phase === AT ? -1 : 0); for (const m of D.lots) m.count = 0;
      // Poils : ils poussent, se tortillent pendant les « At… », puis se couchent dans le vent
      for (let h = 0; h < 6; h++) {
        const l = x.h[h]; if (!l) { D.sansPoil(h); continue; } poils[h] = Math.min(1, (poils[h] ?? 0) + dt * 1.6); const g = pousse(h), nb = final ? 0 : x.j.filter((j) => j[2] === h).length; D.point(l[0], l[1], 0, A); D.normale(l[1], N); D.met(D.bulbes, A.x, A.y, A.z, ...angles(l[1]), 0.6 + g * 0.45 + (phase === AT && !nb ? Math.abs(Math.sin(temps * 9)) * 0.12 : 0));
        const tr = phase === AT ? Math.sin(temps * 17 + h * 2) * 0.28 : Math.sin(temps * 2 + h * 2) * 0.2; M.copy(A).addScaledVector(N, 1.35 * g); M.x += tr * 0.2; if (nb) { const j = x.j.find((q) => q[2] === h), v = vus.get(j?.[0]); B.copy(v ? v.pos : M); if (v) B.add(S.set(0, 1.38 * TAILLE, 0.13 * TAILLE).applyQuaternion(v.q)); M.x += vent * 0.35; } else { B.copy(A).addScaledVector(N, g * mix(2.6, 1.25, vent)); B.x += tr * g + vent * (1.9 + Math.sin(temps * 25 + h) * 0.15); B.y += Math.sin(temps * 31 + h) * 0.12 * vent; }
        D.poil(h, A, M, B, 0.5 + g * 0.95, 0, temps);
        if (!nb && !final && phase !== TCHOUM) { const s = phase === AT ? 1.25 + Math.sin(temps * 14) * 0.16 : 1.05; D.point(l[0], l[1], 0.08, A); D.repere(A, D.cadre(N, FACE, q2), 1); D.met2(D.anneaux, 0, 0, 0, s * g, 1.6, s * g, phase === AT ? '#ffe04a' : '#fff3c0'); } // un poil libre se voit de loin
      }
      D.finPoils();
      for (const [pid, v] of vus) {
        const p = people.get(pid); if (!p?.goal || !v.j) continue; const c = COLORS[p.color], moi = mien(pid), m = p.h.membres, e = v.j[1]; p.h.root.quaternion.copy(v.q); if (v.geste && m) GESTES[v.geste](m, temps, v.n, vent);
        const saut = m?.body.position.y ?? 0, w = Math.sin(temps * 9 + v.n) * 0.04; D.repere(v.pos, v.q, v.taille); D.met2(D.morves, 0, 0.16 + saut, 0, 1 + w, 0.86 - w, 1 + w); D.met2(D.echarpes, 0, 0.08 + saut, 0, 1, 1, 1, c); if (v.final && pid === rang) { A.set(0.32, 1.6 + saut, 0.1).multiplyScalar(TAILLE).applyQuaternion(v.q).add(v.pos); B.copy(A).add(S.set(0.35 + Math.sin(temps * 8) * 0.2, 1.5, 0)); M.copy(A).lerp(B, 0.5); M.x += 0.35; D.poil(5, B, M, A, 1, 0, temps); D.finPoils(); }
        if (e === DEHORS) { if (v.splat) { D.met(D.flaques, v.pos.x, v.pos.y + 0.9, -5.95, 0, 0, v.n, 1.05); } else if (Math.random() < dt * 40) bout(v.pos.x, v.pos.y, v.pos.z, 0, 0, 0, 0.2, 0.5, 2, VERTS[0]); continue; }
        // Anneau, vies et secousse, posés sur la paroi
        if (e !== TIENT || vent < 0.5) { const z = e === TIENT ? x.h[v.j[2]][1] : v.z, px = v.pos.x; D.point(final ? 5.4 : px, final ? 2.6 : z, 0.1, A); D.normale(final ? 2.6 : z, N); D.repere(A, D.cadre(N, FACE, q2), 1); D.met2(D.anneaux, 0, 0, 0, 0.92, 1.4, 0.92, c); if (moi && !final) D.met2(D.anneaux, 0, -0.02, 0, 1.28, 1.2, 1.28, '#ffffff'); if (!final && v.j[4] > 1) for (let i = 0; i < v.j[4]; i++) D.met2(D.perles, (i - (v.j[4] - 1) / 2) * 0.42, 0.03, 1.32, 0.3, undefined, undefined, '#b8f04a'); }
        if (vent > 0.4 && Math.random() < dt * 14) bout(v.pos.x, v.pos.y, v.pos.z + 0.3, 12, 0.5, 1, 0.13, 0.4, 3, VERTS[Math.floor(Math.random() * 3)]);
      }
      if (phase === TCHOUM && fin < 0) for (souffle += dt * 95; souffle > 1; souffle--) crache(); else if (phase === AT && (lent += dt * 26) > 1) { lent = 0; const z = (Math.random() - 0.5) * 9; D.point(7, z, 1 + Math.random() * 2.5, A); bout(A.x, A.y, A.z, -9, 0, 0, 0.11, 1.3, 0, '#ffffff'); } // il inspire
      for (let i = 0; i < 12; i++) { const a = i * 2.4, u = (temps * (phase === TCHOUM ? 0.9 : 0.05) + i * 0.137) % 1; D.point(-8 + u * 16, Math.sin(a) * 4.6, 1.2 + Math.sin(a * 3 + temps) * 0.5, A); D.met(D.poussieres, A.x, A.y, A.z, temps * 0.4 + i, i, 0, 0.32 + 0.12 * Math.sin(i * 5)); }
      if (final && Math.random() < dt * 30) bout(3 + Math.random() * 12, 6, -4 + Math.random() * 4, 0, 0, 0, 0.2, 2.4, 2.6, CONFETTIS[Math.floor(Math.random() * 5)]);
      for (const e of D.gains) { e.vie = Math.max(0, e.vie - dt * 1.1); e.s.visible = e.vie > 0; if (!e.vie) continue; const k = 1 - e.vie, s = (e.moi ? 1.35 : 0.9) * (1 + Math.max(0, 0.2 - k) * 3) * Math.min(1, e.vie * 4); e.s.scale.set(s * 2.6, s, 1); e.s.position.set(e.x, e.y + k * 0.9, e.z); }
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const long = Math.abs(q.vx) > 8 ? 1 + Math.abs(q.vx) * 0.22 : 1, s = q.s * Math.min(1, q.t * 5); D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, s * long, s / Math.sqrt(long), s / Math.sqrt(long), q.c); }
      D.montre(...D.lots);
    },
    // Texte sous le chrono : ce que fait le nez.
    info() { if (!x || fin >= 0) return ''; return phase === AT ? 'Attrape un poil !' : phase === TCHOUM ? 'Tiens bon !' : phase === RIEN ? 'Fausse alerte' : x.d ? 'Gare au doigt !' : `${x.h.length > 1 ? `${x.h.length} poils` : 'Un seul poil'} pour ${reste()} crottes`; },
    get arrive() { return arrivee >= 0; },
  };
  function crache() { D.point(-9 + Math.random() * 6, (Math.random() - 0.5) * 11, 0.3 + Math.random() * 4, A); bout(A.x, A.y, A.z, 24 + Math.random() * 10, (Math.random() - 0.5) * 2, 0, 0.1 + Math.random() * 0.14, 0.75, 0, VENTS[Math.floor(Math.random() * 3)]); }
  function angles(z) { return [PI / 2 + z / K.R, 0, 0]; }
}
