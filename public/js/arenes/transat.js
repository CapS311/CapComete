// Arène de Transat en commun : une plage en plein cagnard, une seule ombre et des transats qui mordent (décor et transats : transat/decor.js, blender/transat.py et blender/plage.py ; titres : transat/ecran.js ; sons : transat/sons.js ; visages : moches/grimaces.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { TRANSAT as K, LIBRE, OUVRE, VOL, PLIE, CUIT, bond, vol } from '/shared/transat.js';
import { loadPack, uN } from '../brume/paquet.js';
import { V, construire } from './transat/decor.js';
import { grimace } from './moches/grimaces.js';
import { ecran } from './transat/ecran.js';
import { son } from './transat/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
const TAILLE = 1.2, CRANS = 18, VAPEUR = ['#ffffff', '#f2f6ff', '#e6ecf7'], SABLES = ['#ffe0a0', '#fff0c4', '#f0c078'], EAUX = ['#ffffff', '#a8f2ec', '#5fdcea'], CONFETTIS = ['#ff5f95', '#ffd23f', '#29c4c9', '#8f6df0', '#ffffff'], VIF = 0.55, PLONGEON = 1.15;
// ---------- Gestes : le corps est assis dans le transat, « haut » est la pente du dossier et « bas » celle de l'assise ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); for (const g of [m.lL, m.lR]) { g.rotation.set(0, 0, 0); g.scale.setScalar(1); } m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const assis = (m, H, HZ, bas, haut) => { raz(m); const y = (H + 0.17) / TAILLE, z = (HZ + 0.27) / TAILLE; m.body.rotation.x = -haut; m.body.position.set(0, y - 0.52 * Math.cos(haut), z + 0.52 * Math.sin(haut)); m.lL.rotation.x = m.lR.rotation.x = -PI / 2 - bas + haut; m.lL.rotation.z = -0.1; m.lR.rotation.z = 0.1; };
const GESTES = {
  repos: (m, T, i) => { m.aL.rotation.set(-0.75, 0, -0.35); m.aR.rotation.set(-0.75, 0, 0.35); m.head.rotation.set(0.15, Math.sin(T * 1.3 + i) * 0.25, 0); },
  ouvre: (m, T, i, c) => { const w = Math.sin(T * 38 + i) * 0.07 * c; m.aL.rotation.set(-2.5 * c - 0.4, 0, -0.5 + w); m.aR.rotation.set(-2.5 * c - 0.4, 0, 0.5 + w); m.head.rotation.x = 0.35 * c + w; },
  vole: (m, T, i) => { const w = Math.sin(T * 24 + i); m.aL.rotation.set(-0.4, 0, -2.1 + w * 0.45); m.aR.rotation.set(-0.4, 0, 2.1 - w * 0.45); m.lL.rotation.x += w * 0.25; m.lR.rotation.x -= w * 0.25; },
  sandwich: (m, T, i) => { const w = Math.sin(T * 30 + i); m.aL.rotation.set(-0.3 + w * 0.5, 0, -1.75); m.aR.rotation.set(-0.3 - w * 0.5, 0, 1.75); m.lL.rotation.set(-PI / 2 - 0.9 + w * 0.25, 0, -0.75); m.lR.rotation.set(-PI / 2 - 0.9 - w * 0.25, 0, 0.75); m.head.rotation.set(-0.1, w * 0.2, w * 0.12); },
  roi: (m, T, i) => { m.aL.rotation.set(-0.5, 0, -2.4); m.aR.rotation.set(-1.45, 0, 0.42); m.head.rotation.set(0.12, Math.sin(T * 1.8) * 0.2, 0.06); m.lL.rotation.x += Math.sin(T * 5) * 0.08; },
  brule: (m, T, i) => { raz(m); const w = Math.sin(T * 26 + i); m.body.rotation.x = 0.25; m.aL.rotation.set(-2.7 + w * 0.4, 0, -0.35); m.aR.rotation.set(-2.7 - w * 0.4, 0, 0.35); m.lL.rotation.x = w * 1.1; m.lR.rotation.x = -w * 1.1; },
  trempe: (m, T, i) => { raz(m); m.body.rotation.x = -0.12; m.head.rotation.set(-0.15, Math.sin(T * 0.9 + i) * 0.3, 0); m.aL.rotation.set(-0.5, 0, -1.25); m.aR.rotation.set(-0.5, 0, 1.25); },
  evente: (m, T, i, g) => { raz(m); const w = Math.sin(T * 9 + i); m.body.rotation.set(0.1, 0, w * 0.04); m.aL.rotation.set(-1.5 + w * 0.35, 0, 0.1); m.aR.rotation.set(-1.5 + w * 0.35, 0, -0.1); m.head.rotation.y = -g * 0.3; },
};
let pack = null, plage = null, decor = null;
export const loadTransat = async () => { if (!pack) [pack, plage] = await Promise.all([loadPack('transat'), loadPack('transat-plage')]); };
export const transatReady = () => !!pack;

export function buildTransat(renderer) {
  decor ??= construire(pack, plage, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [];
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, rang = -1, tic = 0;
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai';
  const bout = (px, py, pz, vx, vy, vz, s, t, p, c) => { if (bouts.length < 500) bouts.push({ x: px, y: py, z: pz, vx, vy, vz, s, t, d: t, p, c }); };
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.16, haut = 3.5, vie = 0.9, poids = 14 } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3 * force; bout(px, py, pz, Math.cos(a) * f, (0.4 + Math.random()) * haut, Math.sin(a) * f, taille * (0.5 + Math.random()), vie, poids, cs[Math.floor(Math.random() * cs.length)]); } };
  const fume = (px, py, pz, s = 0.3) => bout(px + (Math.random() - 0.5) * 0.5, py, pz + (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, 1.1, 0, s * (0.6 + Math.random() * 0.7), 0.9, -1.2, VAPEUR[Math.floor(Math.random() * 3)]);
  const dit = (texte, px, py, pz, fond, grand = false, encre) => { const e = D.gains.reduce((m, g) => (g.vie < m.vie ? g : m)); Object.assign(e, { vie: 1, x: px, y: py, z: pz, moi: grand }); D.ecris(e, texte, fond, encre); };
  const vide = () => { for (const [pid, v] of vus) { v.g?.oublie(); monde?.people.get(pid)?.h.teint?.('#ff4a2a', 0); } vus.clear(); bouts.length = 0; for (const g of D.gains) { g.s.visible = false; g.vie = 0; } D.cocktail.visible = false; for (const m of D.lots) m.count = 0; };
  decor.vide = vide;

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s;
    if (arrivee >= 0) arrivee = x.t > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    if (x.g >= 0) { if (fin < 0) { fin = 0; rang = x.j.find((j) => j[1] !== CUIT)?.[0] ?? -1; } fin += dt; }
  }

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 38 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, 1.6 / (monde?.camera.aspect ?? 1.6)) * (vraie() ? 1 : 1.1), vue = () => { const w = large(); return [0, 14 * w, 14.9 * w, 0, 0, 0.35]; };

  return {
    id: 'transat', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 38, cam: [0, 14, 14.9], vise: [0, 0, 0.35],
    mood: { sun: '#fff0cf', sunI: 3.1, dir: [-9, 26, 6], sky: '#dff2ff', ground: '#ffe2b0', hemi: 1.75, env: 0.3, expo: 0.84, bloom: 0, fog: '#bfeaff', near: 70, far: 240, top: '#2f9df5', low: '#c8f0ff' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = -1; fin = -1; rang = -1; arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.compte(); uN.value = 0; if (msg?.lead) hud.titre('Transat en commun', '', 2.8); },
    quitte(world) { for (const p of (world ?? monde)?.people.values() ?? []) { const m = p.h.membres; if (m) raz(m); p.h.teint?.('#ff4a2a', 0); p.h.root.scale.setScalar(1); p.h.root.position.y = 0; const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); } vide(); hud.fin(); },
    place(p, dt, o, world) {
      suivre(world, dt); const j = x?.j.find((l) => l[0] === p.pid); if (!j || !p.goal) { o.visible = false; return { speed: 0 }; }
      let v = vus.get(p.pid); if (!v) vus.set(p.pid, v = { n: vus.size, x: p.goal.x, z: p.goal.z, y: 0, face: p.ang, bas: 0.12, haut: 0.5, bascule: 0, pas: vus.size, vite: 0, etat: LIBRE, depuis: 9, rire: 9, mer: -1, geste: 'repos', g: p.h.membres ? grimace(p) : null });
      if (j[1] !== v.etat) { v.etat = j[1]; v.depuis = 0; } else v.depuis += dt; v.j = j; v.rire += dt; p.cheer = p.stun = false; o.visible = true; o.scale.setScalar(TAILLE); o.rotation.order = 'YXZ';
      const e = j[1], c = j[2], q = j[3], ax = v.x, az = v.z; let bas = 0.12, haut = 0.5, vif = 16, visage = 0, type = 3, geste = 'repos', k = 1 - Math.exp(-dt * 20); v.y = 0; v.bascule = 0; v.final = fin > 0.35; v.debout = false; v.c = c;
      if (v.final) {
        k = 1; if (p.pid === rang) { v.gx = 0; v.gz = 0.6; v.face = 0; haut = 0.62; bas = 0.2; geste = 'roi'; type = 1; visage = 0.45; }
        else { const l = x.j.map((t) => t[0]).filter((t) => t !== rang), i = l.indexOf(p.pid), g = i % 2 ? 1 : -1, r = i >> 1; v.gx = g * (1.9 + r * 1.25); v.gz = 0.4 - r * 0.25; v.face = -g * 0.75; v.debout = true; geste = 'evente'; v.cote = g; type = 3; visage = 0.4; }
      } else if (e === CUIT) {
        v.debout = true; if (v.mer < 0) { v.mer = [...vus.values()].filter((t) => t.mer >= 0).length; v.dx = v.x; v.dz = v.z; v.plouf = false; } const nb = Math.max(1, x.j.length - 1), bx = (v.mer - (nb - 1) / 2) * (nb > 4 ? 2.15 : 2.8), bz = 6.85; const u = borne((v.depuis - VIF) / PLONGEON); k = 1; v.gx = mix(v.dx, bx, u); v.gz = mix(v.dz, bz, u); type = 3;
        if (u < 1) { geste = 'brule'; visage = 1; v.y = u ? Math.sin(u * PI) * 2.6 - u * 0.95 : Math.abs(Math.sin(v.depuis * 16)) * 0.35; v.face += (Math.atan2(bx - v.dx, bz - v.dz) - v.face) * Math.min(1, dt * 12); v.bascule = u * 1.1; } else { if (!v.plouf) { v.plouf = true; son('plouf'); jette(bx, 0, bz, 20, EAUX, { force: 0.9, haut: 4.2, taille: 0.22 }); } geste = 'trempe'; v.y = -0.95 + Math.sin(temps * 1.6 + v.n) * 0.05; v.face += (PI * 0.94 * (bx > 0 ? -1 : 1) - v.face) * Math.min(1, dt * 4); type = 0; visage = 0.3; }
      } else {
        v.gx = p.goal.x; v.gz = p.goal.z; const d = p.ang - v.face; v.face += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 16);
        if (e === OUVRE) { const t = Math.min(1, c), trop = Math.max(0, c - 1); bas = mix(0.12, -0.02, t); haut = mix(0.5, 1.42, t) + Math.sin(temps * 55) * (0.02 * t + trop * 0.12); geste = 'ouvre'; type = 1; visage = 0.4 + t * 0.6; vif = 30; }
        else if (e === VOL) { const d = vol(j[5]); v.vol = v.depuis ? Math.min(1, (v.vol ?? 0) + dt / d) : 0; const u = v.vol; v.y = Math.sin(u * PI) * (0.55 + j[5] * 1.5); v.bascule = mix(-0.35, 0.3, u) * (0.4 + j[5]); const f = u < 0.45 ? 1 : 1 - (u - 0.45) / 0.55; bas = mix(0.12, 0.95, f); haut = mix(0.5, 0.05, f); geste = 'vole'; type = 3; visage = 0.6; vif = 45; k = 1 - Math.exp(-dt * 30); }
        else if (e === PLIE) { const f = v.depuis < K.PLIE - 0.2 ? 1 : 0; bas = mix(0.12, 1.42, f); haut = mix(0.5, 0.02, f); bas += Math.sin(temps * 32) * 0.05 * f; geste = f ? 'sandwich' : 'repos'; type = 5; visage = 0.9; vif = 40; v.y = Math.abs(Math.sin(v.depuis * 14)) * 0.12 * f; }
        else if (v.rire < 1) { type = 0; visage = 1 - v.rire * 0.6; } else if (q > 0.55) { type = 3; visage = (q - 0.45) * 1.4; }
      }
      const w = 1 - Math.exp(-dt * vif); v.bas += (bas - v.bas) * w; v.haut += (haut - v.haut) * w; v.x += (v.gx - v.x) * k; v.z += (v.gz - v.z) * k; const vit = Math.hypot(v.x - ax, v.z - az) / Math.max(dt, 0.001); v.vite += (Math.min(6, vit) - v.vite) * Math.min(1, dt * 12); if (e === LIBRE || e === OUVRE) v.pas += dt * (e === OUVRE ? 26 * Math.min(1, c) + 4 : v.vite * 9); else if (e === VOL) v.pas += dt * 30;
      v.geste = geste; v.g?.regle(type, borne(visage), temps + v.n, 0); p.h.teint?.('#ff4a2a', (e === CUIT || (v.final && p.pid !== rang) ? 1 : doux(q)) * 0.8); o.position.set(v.x, v.y + 0.02, v.z); o.rotation.set(v.bascule, v.face, 0); return { air: false, speed: 0, face: v.face };
    },
    fx([kind, fx, fz, a, b], world) {
      const moi = mien(a), v = vus.get(a), tape = (k) => { world.shake = Math.max(world.shake, k); };
      if (kind === 'clac') { if (moi || Math.random() < 0.3) son('clac', b); jette(fx, 0.15, fz, 4 + Math.round(b * 8), SABLES, { force: 0.8 + b * 0.5, haut: 2.4, taille: 0.17, vie: 0.5 }); } else if (kind === 'pose') { if (moi) son('pose'); jette(fx, 0.12, fz, 7, SABLES, { force: 0.9, haut: 1.8, taille: 0.16, vie: 0.45 }); }
      else if (kind === 'plie') { son('plie'); const par = vus.get(b); if (par) par.rire = 0; if (moi || mien(b)) tape(moi ? 0.32 : 0.16); jette(fx, 0.9, fz, 12, ['#ffffff', '#ffe07a', COLORS[monde?.people.get(a)?.color] ?? '#ffffff'], { force: 1.2, haut: 3.4 }); dit(b ? 'Sandwich !' : 'Mordu !', fx, 2.7, fz, b ? '#c2314f' : '#7a4fd0', moi || mien(b), b ? '#fff07a' : '#ffffff'); }
      else if (kind === 'cuit') { son('cuit'); tape(moi ? 0.45 : 0.18); dit('Cuit !', fx, 3, fz, '#e0401f', true, '#ffe07a'); for (let i = 0; i < 16; i++) fume(fx, 0.6 + Math.random(), fz, 0.5); } else if (kind === 'fin') { son('fin'); if (vraie()) hud.titre('À la fraîche !', '', 3.6); } else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const w = large(); if (fin >= 0) return plan(entre(vue(), [0, 4.2, 6 + 4.4 * w, 0, 1.7, 0], (fin - 0.05) / 0.8));
      if (arrivee >= 0) return plan(entre([-1.6 + arrivee * 0.8, 5.2, 4.6, 0, 1.9, -7], vue(), (arrivee - 1.6) / 1.6)); return plan(vue());
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; const final = fin > 0.35; D.anime(temps, dt, arrivee >= 0 ? [Math.sin(arrivee * 2.6) * 1.6 * (1 - doux((arrivee - 1.4) / 1.6)), 0, x.o[2]] : x.o, final, arrivee >= 0 && arrivee < 2); for (const m of D.lots) m.count = 0; let grille = 0;
      for (const [pid, v] of vus) {
        const p = people.get(pid); if (!p?.goal || !v.j) continue; const c = COLORS[p.color], moi = mien(pid), m = p.h.membres, e = v.j[1], cuit = v.j[3]; if (m) { if (!v.debout) assis(m, D.H, D.HZ, v.bas, v.geste === 'sandwich' ? 0.05 : v.haut); GESTES[v.geste](m, temps, v.n, v.geste === 'evente' ? v.cote : Math.min(1, v.c)); }
        if (v.final && pid !== rang) { D.met(D.anneaux, v.x, 0.12, v.z, 0, 0, 0, 0.6, 1.3, 0.6, c); if (Math.random() < dt * 5) fume(v.x, 2.1, v.z, 0.26); continue; }
        if (e === CUIT) { const s = 1 - doux(v.depuis / VIF); if (s > 0.02) D.transat(v.dx, 0, v.dz, v.face, 0, s, 0.12, 0.5, temps * 30, c); const eau = v.depuis > VIF + PLONGEON; if (eau) { D.met(D.bouees, v.x, D.MER - 0.05 + Math.sin(temps * 1.6 + v.n) * 0.05, v.z, 0, v.n, 0, 0.78, undefined, undefined); D.met(D.anneaux, v.x, D.MER + 0.02, v.z, 0, 0, 0, 1, 1.1, 1, c); } if (Math.random() < dt * (eau ? 5 : 45)) fume(v.x, v.y + 1.6, v.z, eau ? 0.28 : 0.42); continue; }
        D.transat(v.x, v.y, v.z, v.face, v.bascule, 1, v.bas, v.haut, v.pas, c); const sx = Math.sin(v.face), cz = Math.cos(v.face); if (v.final) { D.cocktail.visible = true; D.cocktail.position.set(0.62, 1.32 + Math.sin(temps * 3) * 0.04, 1.35); D.met(D.anneaux, v.x, 0.12, v.z, 0, 0, 0, 1.05, 1.3, 1.05, c); continue; }
        D.met(D.anneaux, v.x, 0.12, v.z, 0, 0, 0, 0.86, 1.3, 0.86, c); if (moi) D.met(D.anneaux, v.x, 0.11, v.z, 0, 0, 0, 1.36, 1.1, 1.36, '#ffffff');
        for (let i = 0; i < CRANS; i++) { const a = i / CRANS * PI * 2, on = i < cuit * CRANS; D.met(D.perles, v.x + Math.sin(a) * 1.12, 0.14, v.z - Math.cos(a) * 1.12, 0, 0, 0, on ? 0.27 : 0.11, undefined, undefined, on ? (cuit > 0.75 ? '#ff2a1f' : cuit > 0.4 ? '#ff7a2c' : '#ffc02c') : '#b07a50'); } // cuisson
        if (e === OUVRE && moi) { const d = bond(Math.min(1, v.c)), bx = borne(v.x + sx * d, K.RJ - K.SABLE[0], K.SABLE[0] - K.RJ), bz = borne(v.z + cz * d, K.RJ - K.SABLE[1], K.SABLE[1] - K.RJ); for (let i = 1; i < 6; i++) D.met(D.perles, mix(v.x, bx, i / 6), 0.2 + Math.sin(i / 6 * PI) * v.c, mix(v.z, bz, i / 6), 0, 0, 0, 0.2); D.met(D.anneaux, bx, 0.13, bz, 0, 0, 0, 0.62 + Math.sin(temps * 14) * 0.05, 1.3, undefined, v.c > 1 ? '#ff3b2f' : '#ffffff'); if (Math.random() < dt * 14) son('ouvre', Math.min(1, v.c)); }
        if (!v.j[4] && cuit > 0.35 && Math.random() < dt * cuit * 9) fume(v.x, v.y + 1.7, v.z, 0.16 + cuit * 0.2); if (moi && !v.j[4]) grille = Math.max(grille, cuit);
      }
      if (grille > 0.3 && fin < 0 && (tic -= dt) <= 0) { tic = 0.32 - grille * 0.16; son('grille', grille); }
      if (final && Math.random() < dt * 30) bout((Math.random() - 0.5) * 10, 6, -1 + Math.random() * 4, 0, 0, 0, 0.2, 2.4, 2.6, CONFETTIS[Math.floor(Math.random() * 5)]);
      for (const e of D.gains) { e.vie = Math.max(0, e.vie - dt * 1.1); e.s.visible = e.vie > 0; if (!e.vie) continue; const k = 1 - e.vie, s = (e.moi ? 1.2 : 0.8) * (1 + Math.max(0, 0.2 - k) * 3) * Math.min(1, e.vie * 4); e.s.scale.set(s * 2.6, s, 1); e.s.position.set(e.x, e.y + k * 0.9, e.z); }
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.1 && q.p > 0 && q.z < 6) { q.y = 0.1; q.vy = Math.abs(q.vy) * 0.2; q.vx *= 0.5; q.vz *= 0.5; } D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, q.s * Math.min(1, q.t * 4, q.p < 0 ? 0.4 + (q.d - q.t) * 2 : 1), undefined, undefined, q.c); }
      D.montre(...D.lots);
    },
    // Texte sous le chrono : où en est la cuisson.
    info() { if (!x || fin >= 0) return ''; const l = x.j.filter((j) => mien(j[0]) && j[1] !== CUIT); if (l.length === 1) return l[0][4] ? 'Au frais !' : `Cuisson : ${Math.round(l[0][3] * 100)} %`; const n = x.j.filter((j) => j[1] !== CUIT).length; return `Encore ${n} à l'ombre`; },
    get arrive() { return arrivee >= 0; },
  };
}
