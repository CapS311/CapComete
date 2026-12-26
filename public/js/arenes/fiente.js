// Arène de Fiente alors ! : des pigeons à tête de joueur, un fil qui ondule et deux cortèges (décor et fil : fiente/decor.js et blender/fiente.py ; titres : fiente/ecran.js ; sons : fiente/sons.js ; visages : moches/grimaces.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { FIENTE as K, MARIEE, MAIRE, PARAPLUIE, marche, tache, vent, avance } from '/shared/fiente.js';
import { loadPack, uN } from '../brume/paquet.js';
import { V, alea, construire } from './fiente/decor.js';
import { grimace } from './moches/grimaces.js';
import { ecran } from './fiente/ecran.js';
import { son } from './fiente/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); };
const TAILLE = 0.98, OR = '#ffc21f', CONFETTIS = ['#ff5f95', '#ffd23f', '#29c4c9', '#8f6df0', '#ffffff'], RUE = { 1: 0.55, '-1': -0.55 }, LANCE = 0.6;
const pale = COLORS.map((c) => `#${new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.5).getHexString()}`);
let pack = null, decor = null;
export const loadFiente = async () => { pack ??= await loadPack('fiente'); };
export const fienteReady = () => !!pack;

export function buildFiente(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, C = D.corde, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [], sol = [], passants = new Map(), chutes = new Map();
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, rang = [], tic = 99, lance = 0, pas = 0, couleurs = new Map(), statue = 0;
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai';
  const bout = (px, py, pz, vx, vy, vz, s, t, p, c) => { if (bouts.length < 480) bouts.push({ x: px, y: py, z: pz, vx, vy, vz, s, t, p, c }); };
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.16, haut = 3.5, vie = 0.9, poids = 14 } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3 * force; bout(px, py, pz, Math.cos(a) * f, (0.4 + Math.random()) * haut, Math.sin(a) * f, taille * (0.5 + Math.random()), vie, poids, cs[Math.floor(Math.random() * cs.length)]); } };
  const dit = (texte, px, py, pz, fond, grand = false, encre) => { const e = D.gains.reduce((m, g) => (g.vie < m.vie ? g : m)); Object.assign(e, { vie: 1, x: px, y: py, z: pz, moi: grand }); D.ecris(e, texte, fond, encre); };
  const membres = (p, oui) => { const m = p.h.membres; if (!m) return; for (const g of [m.torse, m.aL, m.aR, m.lL, m.lR]) if (g) g.visible = oui; };
  const vide = () => { for (const v of vus.values()) { v.g?.oublie(); v.bec?.removeFromParent(); if (v.tete) v.tete.position.copy(v.base); } vus.clear(); bouts.length = sol.length = 0; passants.clear(); chutes.clear(); for (const g of D.gains) { g.s.visible = false; g.vie = 0; } C.calme(); D.cable.visible = true; for (const g of D.poteaux) g.visible = true; };
  decor.vide = vide;

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; for (const [pid, p] of world.people) couleurs.set(pid, p.color);
    if (arrivee >= 0) arrivee = x.t > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    if (x.g >= 0) { if (fin < 0) { fin = 0; statue = 0; const l = world.snap.p, max = Math.max(...l.map((p) => p[7])); rang = l.filter((p) => p[7] === max).map((p) => p[0]); } fin += dt; }
    const r = Math.ceil(K.DUREE - x.t); if (fin < 0 && arrivee < 0 && r !== tic) { tic = r; if (r === 15 && vraie()) hud.titre('Le vent se lève !', '', 1.3); hud.compte(r <= 5 && r > 0 ? r : ''); if (r <= 5 && r > 0) son('tic', 5 - r); } if (fin >= 0) hud.compte('');
    lance = Math.max(0, lance - dt * 2.5); for (const m of x.m) if (m[2] < -0.5) lance = 1; const q = Math.floor(temps * 3.2 * (1 + avance(x.t) * 0.7)); if (q !== pas) { pas = q; if (fin < 0 && vraie()) son('pouet', q); }
    // Le défilé avance tout seul entre deux nouvelles du serveur
    const la = new Set(), v = fin >= 0 ? 0 : marche(x.t); for (const [n, type, gx, sens, sali] of x.d) { la.add(n); let g = passants.get(n); if (!g) passants.set(n, g = { x: gx, type, s: sens, sali: 0, quand: 9 }); g.x += v * sens * dt; const e = gx - g.x; g.x += Math.abs(e) > 1 ? e : e * Math.min(1, dt * 10); g.quand += dt; if (sali && !g.sali) { g.sali = sali; g.quand = 0; } } for (const n of passants.keys()) if (!la.has(n)) passants.delete(n);
    const en = new Set(); for (const [n, fx, k, g, pid] of x.b) { en.add(n); let f = chutes.get(n); if (!f) { const h = vus.get(pid); chutes.set(n, f = { k: 0, y: h?.y ?? K.HAUT, g, pid }); } f.x = fx; f.k = Math.min(1, Math.max(k, f.k + dt / K.TOMBE)); } for (const n of chutes.keys()) if (!en.has(n)) chutes.delete(n);
    C.avance(dt, vent(x.t));
  }

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 38 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, 1.6 / (monde?.camera.aspect ?? 1.6)) * (vraie() ? 1 : 1.12), vue = () => { const w = large(); return [0, 6.6, 16.8 * w, 0, 4.35, 0]; };

  return {
    id: 'fiente', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 38, cam: [0, 6.6, 16.8], vise: [0, 4.35, 0],
    mood: { sun: '#fff2d8', sunI: 2.8, dir: [-12, 26, 20], sky: '#e2f2ff', ground: '#ffe6d0', hemi: 1.9, env: 0.3, expo: 0.84, bloom: 0, fog: '#cfeeff', near: 60, far: 190, top: '#3aa0f7', low: '#c8f1ff' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = -1; fin = -1; rang = []; tic = 99; lance = 0; arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.compte(); uN.value = 0; if (msg?.lead) hud.titre('Fiente alors !', '', 2.8); },
    quitte(world) { for (const p of (world ?? monde)?.people.values() ?? []) { membres(p, true); p.h.teint?.('#ff5a4a', 0); const m = p.h.membres; if (m) { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); } p.h.root.scale.setScalar(1); p.h.root.position.y = 0; const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); } vide(); hud.fin(); },
    place(p, dt, o, world) {
      suivre(world, dt); const j = x?.j.find((l) => l[0] === p.pid); if (!j || !p.goal) { o.visible = false; return { speed: 0 }; }
      let v = vus.get(p.pid); if (!v) { vus.set(p.pid, v = { n: vus.size, x: p.goal.x, y: K.HAUT, z: 0, gros: j[1], vite: 0, face: 0, mange: 9, lache: 9, g: p.h.membres ? grimace(p) : null, teint: 0 }); const t = p.h.membres?.head; if (t) { v.tete = t; v.base = t.position.clone(); v.bec = new THREE.Mesh(D.geo('bec'), D.M.uni); v.bec.position.set(0, -0.1, 0.36); v.bec.castShadow = true; v.bec.userData.partage = true; t.add(v.bec); } }
      v.j = j; v.mange += dt; v.lache += dt; membres(p, false); p.cheer = p.stun = false; o.visible = true; o.scale.setScalar(TAILLE); o.rotation.order = 'YXZ'; const ax = v.x, [, g, h, trop] = j; v.gros += (g - v.gros) * Math.min(1, dt * (g < v.gros ? 16 : 7)); let type = 2, visage = 0, face = 0, vole = 0;
      if (fin > 0.35) {
        if (rang.includes(p.pid)) { const q = rang.indexOf(p.pid); v.x = (q - (rang.length - 1) / 2) * 1.5; v.y = 1.82; v.z = -4.3; v.gros = 0.75; } // la statue
        else { const l = x.j.map((q) => q[0]).filter((q) => !rang.includes(q)), q = l.indexOf(p.pid), n = l.length, a = temps * 0.9 + q / n * PI * 2; v.x = Math.sin(a) * 2.7; v.z = -4.3 + Math.cos(a) * 1.5; v.y = 4.0 + Math.sin(temps * 5 + q * 2) * 0.15; face = a + PI / 2; vole = 1; v.gros = 0.3; type = 0; visage = 0.6; }
      } else { v.x += (p.goal.x - v.x) * (1 - Math.exp(-dt * 20)); v.z = vent(x.t) * 0.16 * (1 - (v.x / 9.6) ** 2); if (!h) C.pese(v.x, 9 + v.gros * 34); v.y = C.y(v.x) + h; vole = h > 0.05 ? 1 : 0; const d = (v.x - ax) / Math.max(dt, 0.001); v.vite += (d - v.vite) * Math.min(1, dt * 12); face = Math.abs(v.vite) > 0.6 ? Math.sign(v.vite) * 0.95 : Math.sin(temps * 0.7 + v.n) * 0.25; if (vole) { type = 3; visage = 0.8; } else if (trop > 0) { type = 2; visage = 0.95; } else if (v.lache < 0.6) { type = 5; visage = 0.6 * (1 - v.lache / 0.6); } else if (g > 0.65) visage = (g - 0.65) * 1.6; }
      v.vole = vole; v.g?.regle(type, borne(visage), temps + v.n, 0); const or = fin > 0.35 && rang.includes(p.pid), t = or ? 0.8 : Math.round(borne(trop / K.TROP) * 5) / 10; if (t !== v.teint) { v.teint = t; p.h.teint?.(or ? OR : '#ff4a3a', t); }
      const e = Math.atan2(Math.sin(face - v.face), Math.cos(face - v.face)); v.face += e * Math.min(1, dt * 10); const tremble = trop > 0 ? Math.sin(temps * 60) * 0.05 : 0; o.position.set(v.x + tremble, v.y, v.z); o.rotation.set(0, v.face, 0);
      if (v.tete) { const w = Math.sin(temps * 13 + v.n), m = Math.min(1, Math.abs(v.vite) / 3); v.tete.position.copy(v.base); v.tete.position.z += w * 0.09 * m; v.tete.position.y += v.gros * 0.06; v.tete.rotation.set(v.mange < 0.22 ? Math.sin(v.mange / 0.22 * PI) * 0.7 : 0, 0, vole ? w * 0.15 : 0); }
      return { air: false, speed: 0, face: v.face };
    },
    fx([kind, fx, fz, a, b, c, pare], world) {
      const moi = mien(a), v = vus.get(a), tape = (k) => { world.shake = Math.max(world.shake, k); }, teinte = pale[couleurs.get(a) ?? 0];
      if (kind === 'miam') { if (v) v.mange = 0; if (moi) son('miam'); jette(fx, C.y(fx) + 0.3, 0.3, 4, ['#ffe9b8', '#e8a050'], { force: 0.6, haut: 2, taille: 0.1, vie: 0.5 }); }
      else if (kind === 'lache') { if (v) v.lache = 0; son(moi ? 'lache' : 'loin', b); if (b >= 0.5) { C.fouette(fx, 9 + b * 7); son('fil'); } jette(fx, C.y(fx) + 0.2, 0, 4 + Math.round(b * 8), ['#fff6ee', COLORS[couleurs.get(a) ?? 0]], { force: 0.8 + b * 0.7, haut: 2.5, taille: 0.13 }); if (c) dit('Oups !', fx, C.y(fx) + 2.4, 0.5, '#d92f4f', moi); }
      else if (kind === 'saute') { if (moi) son('roucoule'); jette(fx, C.y(fx) + 0.8, 0, 5, ['#ffffff', COLORS[couleurs.get(a) ?? 0]], { force: 0.7, haut: 3, taille: 0.12, vie: 1, poids: 5 }); }
      else if (kind === 'splash') { const gros = b >= 5; son(moi ? 'splash' : 'floc', c); if (gros) son('vip'); if (moi) tape(0.06 + c * 0.18); jette(fx, 1.4, 0, 8 + Math.round(c * 22), [teinte, '#ffffff'], { force: 0.9 + c * 1.1, haut: 3 + c * 2, taille: 0.15 + c * 0.1 }); if (sol.length > 34) sol.shift(); sol.push({ x: fx, z: (Math.random() - 0.5) * 1.2, r: 0.7 + c * 1.5, c: teinte, t: 9 }); if (b) dit(`+${b}`, fx, 2.7, 1, moi || gros ? COLORS[couleurs.get(a) ?? 0] : '#6a5a8a', moi || gros, gros ? '#fff07a' : '#ffffff'); if (pare && !b) { son('pare'); dit('Paré !', fx, 2.9, 1, '#8f5fe0', moi); } }
      else if (kind === 'fin') { son('fin'); son('roucoule'); if (vraie()) hud.titre('Une statue bien méritée !', '', 3.6); } else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const w = large(); if (fin >= 0) return plan(entre(vue(), [0, 4.3, -4.3 + 9.4 * w, 0, 3.15, -4.3], (fin - 0.05) / 0.8));
      if (arrivee >= 0) return plan(entre([3.2 - arrivee * 1.2, 6.9, 8.2, 0.4, 5.6, 0], vue(), (arrivee - 1.4) / 1.6)); return plan(vue());
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; const final = fin > 0.35; D.anime(temps, fin >= 0 ? 1 : 0, lance); D.cable.visible = !final; for (const g of D.poteaux) g.visible = !final;
      const lots = [...D.gens, D.taches, D.fientes, D.miettes, D.corps, D.colliers, D.pattes, D.ailes, D.lauriers, D.anneaux, D.bulles]; for (const m of lots) m.count = 0;
      for (const [pid, v] of vus) {
        const p = people.get(pid); if (!p?.goal || !v.j) continue; const moi = mien(pid), or = final && rang.includes(pid), c = or ? OR : COLORS[p.color], g = v.gros, s = TAILLE, w = Math.sin(temps * 13 + v.n), m = Math.min(1, Math.abs(v.vite) / 3) * (final ? 0 : 1), gonfle = 1 + Math.max(0, 0.25 - v.mange) * 0.6 + (v.j[3] > 0 ? Math.sin(temps * 40) * 0.03 : 0), l = s * (0.88 + g * 0.72) * gonfle, h = s * (0.94 + g * 0.1), y = v.y + Math.abs(w) * 0.04 * m, tremble = v.j[3] > 0 ? Math.sin(temps * 60) * 0.05 : 0, px = v.x + tremble, sx = Math.sin(v.face), cz = Math.cos(v.face);
        D.met(D.corps, px, y, v.z, 0, v.face, w * 0.07 * m, l, h, l, c); D.met(D.colliers, px, y, v.z, 0, v.face, w * 0.07 * m, l, h, l, or ? OR : null); D.met(D.pattes, px, v.y, v.z, v.vole ? 0.5 : 0, v.face, 0, s, s, s, or ? OR : null);
        const bat = v.vole ? Math.sin(temps * 34 + v.n) * 0.9 : v.lache < 0.4 ? 0.7 : v.j[3] > 0 ? 0.35 + Math.sin(temps * 40) * 0.2 : -1.15; for (const q of [1, -1]) { const r = 0.5 * l; D.met(D.ailes, px + cz * q * r, y + 0.95 * h, v.z - sx * q * r, 0, v.face, q * bat, q * s * (v.vole ? 1.25 : 0.95), s, s, c); }
        if (or) { D.met(D.lauriers, px, v.y + 1.78 * s, v.z + 0.02, -0.15, 0, 0, 1.05); continue; } if (final) { if (Math.random() < dt * 2.2 && v.z > -5.4) { bout(v.x, v.y, v.z, -v.x * 0.9, 0, (-4.3 - v.z) * 0.9, 0.34, 0.9, 7, pale[p.color]); } continue; }
        if (moi) { D.met(D.anneaux, v.x, v.y + 0.02, v.z, 0, 0, 0, 0.75 + g * 0.2, 1, 0.75 + g * 0.2, '#ffffff'); const r = tache(g); D.met(D.anneaux, v.x, 0.12, 0, 0, 0, 0, r, 0.9, 1.15, '#ffffff'); D.met(D.anneaux, v.x, 0.13, 0, 0, 0, 0, r * 0.9, 1, 1.03, c); } // là où ça tombera
      }
      if (final) { statue += dt; for (let i = 0; i < Math.min(9, statue * 4); i++) { const pl = pale[couleurs.get(x.j[(i + 1) % x.j.length][0]) ?? 0]; D.met(D.taches, (alea(i, 1) - 0.5) * 2, 1.82 + (i % 3 ? 0 : 0.02), -4.3 + 0.35 + alea(i, 2) * 0.55, 0, i, 0, 0.55 + alea(i, 3) * 0.4, undefined, undefined, pl); } }
      // Les cortèges
      if (!final) for (const [n, g] of passants) {
        const t = temps * 7 * (1 + avance(x.t) * 0.5) + n, choc = g.quand < 0.5 ? Math.sin(g.quand / 0.5 * PI) : 0, z = RUE[g.s], y = Math.abs(Math.sin(t)) * 0.13 + choc * 0.45, r = g.s * 0.85 + (g.sali ? Math.sin(temps * 14 + n) * 0.35 : 0), w = Math.sin(t) * 0.1; D.met(D.gens[g.type], g.x, y, z, choc * -0.25, r, w, 1.06, 1.06 * (1 - choc * 0.2), 1.06);
        if (g.sali) D.met(D.taches, g.x, y + (g.type === MAIRE ? 1.86 : g.type === MARIEE ? 1.66 : 1.68), z, 0, r, w, 1.0 * Math.min(1, 0.5 + g.quand * 6), undefined, undefined, pale[couleurs.get(g.sali) ?? 0]); else if (g.type === MAIRE || g.type === MARIEE) { const e = g.type === MAIRE ? 3 : 2; for (let i = 0; i < e; i++) { const a = temps * 3 + i / e * PI * 2; D.met(D.bulles, g.x + Math.cos(a) * 0.5, 2.15 + Math.sin(temps * 5 + i) * 0.08, z + Math.sin(a) * 0.5, 0, 0, 0, 0.16, undefined, undefined, '#ffe14a'); } }
      }
      for (let i = sol.length - 1; i >= 0; i--) { const q = sol[i]; if ((q.t -= dt) <= 0) { sol.splice(i, 1); continue; } const r = q.r * Math.min(1, q.t); if (!final) D.met(D.taches, q.x, 0.05, q.z, 0, i, 0, r, 0.35, r * 0.7, q.c); }
      if (!final) { for (const f of chutes.values()) { const k = f.k, s = 0.5 + f.g * 1.0; D.met(D.fientes, f.x, f.y - (f.y - 1.5) * k * k, 0.05, 0, 0, 0, s * (1 - k * 0.15), s * (1 + k * 0.5), s * (1 - k * 0.15), pale[couleurs.get(f.pid) ?? 0]); } // les miettes : mamie les lance, puis elles restent sur le fil
        for (const [n, mx, mt] of x.m) { const k = borne(1 + mt / LANCE), y = C.y(mx), F = D.FENETRE; if (mt < 0) D.met(D.miettes, F.x + (mx - F.x) * k, F.y + (y - F.y) * k + Math.sin(k * PI) * 1.8, F.z * (1 - k), temps * 9, n, 0, 1.25); else D.met(D.miettes, mx, y + Math.abs(Math.sin(temps * 5 + n)) * 0.06, vent(x.t) * 0.16, 0, n + temps, 0, 1.25 * (mt > 7 ? Math.max(0.01, 8 - mt) : 1)); } }
      if (final && Math.random() < dt * 26) bout((Math.random() - 0.5) * 10, 7.5, -5 + Math.random() * 4, 0, 0, 0, 0.18, 2.6, 2.4, CONFETTIS[Math.floor(Math.random() * 5)]);
      for (const e of D.gains) { e.vie = Math.max(0, e.vie - dt * 1.1); e.s.visible = e.vie > 0; if (!e.vie) continue; const k = 1 - e.vie, s = (e.moi ? 1.05 : 0.7) * (1 + Math.max(0, 0.2 - k) * 3) * Math.min(1, e.vie * 4); e.s.scale.set(s * 2.6, s, 1); e.s.position.set(e.x, e.y + k * 0.8, e.z); }
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.1) { q.y = 0.1; q.vy = Math.abs(q.vy) * 0.2; q.vx *= 0.5; q.vz *= 0.5; } D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, q.s * Math.min(1, q.t * 4), undefined, undefined, q.c); }
      D.montre(...lots);
    },
    // Texte sous le chrono.
    info() { if (!x || fin >= 0) return ''; const v = [...vus.entries()].find(([pid]) => mien(pid))?.[1]; return v?.j?.[3] > 0 ? 'Tu débordes !' : x.t > K.DUREE - 15 ? 'Accroche-toi au fil !' : 'Mariée 3 points, maire 5 points'; },
    get arrive() { return arrivee >= 0; },
  };
}
