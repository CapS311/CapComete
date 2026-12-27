// Arène d'Ascenseur pour les gros gaz : papy, des nuages verts, des éventails et une botte à ressort (décor : ascenseur/decor.js et blender/ascenseur.py ; titres : ascenseur/ecran.js ; sons : ascenseur/sons.js ; visages : moches/grimaces.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { ASCENSEUR as K, ETAGES, vires } from '/shared/ascenseur.js';
import { loadPack, uN } from '../brume/paquet.js';
import { V, alea, construire } from './ascenseur/decor.js';
import { grimace } from './moches/grimaces.js';
import { ecran } from './ascenseur/ecran.js';
import { son } from './ascenseur/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); };
const TAILLE = 1.18, CRANS = 18, GAZ = ['#b6ee3c', '#d3f76a', '#9fdc2e', '#c6f452'], CONFETTIS = ['#ff5f95', '#ffd23f', '#29c4c9', '#8f6df0', '#ffffff'], ETOILES = ['#ffd93b', '#ffffff', '#ff9f4a'], ECLATS = [['#5fd4ff', '#ffffff'], ['#8ae06a', '#ffe14a'], ['#ffc93f', '#ff6a80'], ['#ffffff', '#bfe8ff'], ['#ffffff', '#ff8fbf'], ['#d9d3ea', '#b9aee0']];
// ---------- Gestes : posés par-dessus la marche du moteur ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); for (const g of [m.lL, m.lR]) { g.rotation.set(0, 0, 0); g.scale.setScalar(1); } m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const GESTES = {
  saut: (m) => { raz(m); m.aL.rotation.set(-0.4, 0, -1.5); m.aR.rotation.set(-0.4, 0, 1.5); m.lL.rotation.set(-1.1, 0, -0.1); m.lR.rotation.set(-0.7, 0, 0.1); },
  peur: (m, T, i) => { raz(m); const w = Math.sin(T * 26 + i); m.body.rotation.set(0.1, 0, w * 0.03); m.aL.rotation.set(-2.2, 0, 0.45); m.aR.rotation.set(-2.2, 0, -0.45); m.lL.rotation.z = 0.12; m.lR.rotation.z = -0.12; m.head.rotation.y = w * 0.1; },
  vole: (m, T, i) => { raz(m); const w = Math.sin(T * 30 + i); m.aL.rotation.set(w * 0.6, 0, -2.2); m.aR.rotation.set(-w * 0.6, 0, 2.2); m.lL.rotation.set(0.6 + w * 0.5, 0, -0.35); m.lR.rotation.set(0.6 - w * 0.5, 0, 0.35); },
  aplati: (m, T, i) => { raz(m); const w = Math.sin(T * 14 + i) * 0.2; m.body.rotation.x = -1.35; m.body.position.y = 0.26; m.aL.rotation.set(0, 0, -1.8 + w); m.aR.rotation.set(0, 0, 1.8 + w); m.lL.rotation.set(-0.7 + w, 0, -0.3); m.lR.rotation.set(-0.7 - w, 0, 0.3); },
  ouf: (m, T, i) => { raz(m); const w = Math.sin(T * 12 + i); m.aR.rotation.set(-2.5 + w * 0.15, 0, -0.5); m.aL.rotation.set(-0.2, 0, -0.5); m.body.rotation.z = 0.05 * w; },
  joie: (m, T, i) => { raz(m); const w = Math.sin(T * 9 + i); m.body.position.y = Math.abs(w) * 0.14; m.aL.rotation.set(0, 0, -2.6 + w * 0.3); m.aR.rotation.set(0, 0, 2.6 + w * 0.3); m.head.rotation.x = -0.2; },
  nausee: (m, T, i) => { raz(m); const w = Math.sin(T * 5 + i); m.body.rotation.set(0.3, 0, w * 0.08); m.aL.rotation.set(-1.1, 0, 0.5); m.aR.rotation.set(-1.1, 0, -0.5); m.head.rotation.x = 0.15 + w * 0.08; },
};
let pack = null, decor = null;
export const loadAscenseur = async () => { pack ??= await loadPack('ascenseur'); };
export const ascenseurReady = () => !!pack;

export function buildAscenseur(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [], nues = new Map(), P = { x: 0, z: 0, ang: 0, pete: 9 };
  const tasse = {};
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, haut = 0, allure = 0, ouvre = 0, rang = [], ding = -1, renifle = false, ferme = false, tic = 9, dehors = false;
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai', duel = () => x?.j.length === 2;
  const bout = (px, py, pz, vx, vy, vz, s, t, p, c, g = 0) => { if (bouts.length < 520) bouts.push({ x: px, y: py, z: pz, vx, vy, vz, s, t, p, c, g }); };
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.16, haut: h = 3.5, vie = 0.9, poids = 14 } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3 * force; bout(px, py, pz, Math.cos(a) * f, (0.4 + Math.random()) * h, Math.sin(a) * f, taille * (0.5 + Math.random()), vie, poids, cs[Math.floor(Math.random() * cs.length)]); } };
  const dit = (texte, px, py, pz, fond, grand = false, encre) => { const e = D.gains.reduce((m, g) => (g.vie < m.vie ? g : m)); Object.assign(e, { vie: 1, x: px, y: py, z: pz, moi: grand }); D.ecris(e, texte, fond, encre); };
  const sortie = (oui) => { dehors = oui; for (const g of D.dehors) g.visible = oui; }, vide = () => { for (const v of vus.values()) v.g?.oublie(); vus.clear(); nues.clear(); bouts.length = 0; for (const g of D.gains) { g.s.visible = false; g.vie = 0; } for (const g of [...D.etages, D.botte, D.plat]) g.visible = false; sortie(false); };
  decor.vide = vide;

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; P.pete += dt;
    if (arrivee >= 0) arrivee = x.t > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    if (x.g >= 0) { if (fin < 0) { fin = 0; const max = Math.max(...x.j.map((j) => j[4])); rang = x.j.filter((j) => (duel() ? j[4] === max : world.people.get(j[0])?.alive)).map((j) => j[0]); } fin += dt; }
    if (fin >= 0) ding = -1; else if (x.d < 0) { ding = -1; renifle = ferme = false; } else if (ding < 0 || Math.abs(x.d - ding) > 0.3) ding = x.d; else ding += dt;
    if (ding > 0.6 && !renifle) { renifle = true; son('renifle'); } if (ding > 2.35 && !ferme) { ferme = true; son('portes'); }
    const but = fin >= 0 ? (fin > 0.35 ? 1 : 0) : arrivee >= 0 ? (arrivee < 1.5 ? 1 : 0) : ding >= 0 && ding < 2.35 ? 1 : 0; ouvre += (but - ouvre) * Math.min(1, dt * 9); if (ding < 0 && fin < 0 && ouvre < 0.03) for (const g of D.etages) g.visible = false; if (arrivee >= 0 && arrivee < 2) D.etages[(x.h + 3) % 6].visible = true;
    if (fin > 0.05 && !dehors) { sortie(true); for (const g of D.etages) g.visible = false; } allure += (((ding < 0 && fin < 0 && (arrivee < 0 || arrivee > 2)) ? 5.5 : 0) - allure) * Math.min(1, dt * 4); haut += allure * dt;
    const r = Math.ceil(x.r); if (fin < 0 && ding < 0 && arrivee < 0 && r !== tic) { tic = r; if (r <= 3 && r > 0) son('tic', 3 - r); hud.compte(r <= 3 && r > 0 ? r : ''); } if (ding >= 0) hud.compte('');
    { const cote = ding > 0.2 && ding < 2.5, k = Math.min(1, dt * (ding >= 0 ? 7 : 15)); P.x += ((cote ? 3.6 : x.o[0]) - P.x) * k; P.z += ((cote ? 0.2 : x.o[1]) - P.z) * k; } const e = x.o[2] - P.ang; P.ang += Math.atan2(Math.sin(e), Math.cos(e)) * Math.min(1, dt * 8);
    const la = new Set(); for (const [n, gx, gz, gr] of x.n) { la.add(n); let g = nues.get(n); if (!g) nues.set(n, g = { x: gx, z: gz, r: 0.1, vx: 0, vz: 0 }); const k = 1 - Math.exp(-dt * 16), ax = g.x, az = g.z; g.x += (gx - g.x) * k; g.z += (gz - g.z) * k; g.r += (gr - g.r) * k; g.vx = (g.x - ax) / Math.max(dt, 0.001); g.vz = (g.z - az) / Math.max(dt, 0.001); } for (const [n, g] of nues) if (!la.has(n) && (g.r -= dt * 3) < 0.05) nues.delete(n);
  }
  // Les plus puants du moment : ceux que le liftier virerait maintenant.
  const menaces = (people) => { const l = x.j.filter((j) => people.get(j[0])?.alive); return l.filter((j) => j[1] > 0.04).sort((a, b) => b[1] - a[1]).slice(0, duel() ? 1 : vires(l.length)).map((j) => j[0]); };

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 38 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, 1.6 / (monde?.camera.aspect ?? 1.6)) * (vraie() ? 1 : 1.1), vue = () => { const w = large(); return [0, 12.1 * w, 13.2 * w - 0.4, 0, 0.5, -0.95]; };

  return {
    id: 'ascenseur', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 38, cam: [0, 12.1, 12.8], vise: [0, 0.5, -0.95],
    mood: { sun: '#fff0d6', sunI: 2.8, dir: [-10, 28, 18], sky: '#e2f2ff', ground: '#ffe6d0', hemi: 1.9, env: 0.3, expo: 0.84, bloom: 0, fog: '#9fe0ee', near: 60, far: 210, top: '#3aa0f7', low: '#c8f1ff' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = -1; fin = ding = -1; haut = allure = 0; rang = []; renifle = ferme = false; tic = 9; arrivee = msg?.lead ? 0 : -1; ouvre = msg?.lead ? 1 : 0; Object.assign(P, { x: 0, z: 0, ang: 0, pete: 9 }); hud.titre(); hud.compte(); uN.value = 0; if (msg?.lead) hud.titre('Ascenseur pour les gros gaz', '', 2.8); },
    quitte(world) { for (const p of (world ?? monde)?.people.values() ?? []) { p.h.teint?.('#7fd32e', 0); const m = p.h.membres; if (m) raz(m); p.h.root.scale.setScalar(1); p.h.root.position.y = 0; const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); } vide(); hud.fin(); },
    place(p, dt, o, world) {
      suivre(world, dt); const j = x?.j.find((l) => l[0] === p.pid); if (!j || !p.goal) { o.visible = false; return { speed: 0 }; }
      let v = vus.get(p.pid); if (!v) vus.set(p.pid, v = { n: vus.size, x: p.goal.x, y: 0, z: p.goal.z, geste: null, vite: 0, teint: 0, coup: 9, g: p.h.membres ? grimace(p) : null });
      v.j = j; v.coup += dt; p.cheer = p.stun = false; v.geste = null; o.scale.setScalar(TAILLE); o.rotation.order = 'YXZ'; o.rotation.x = 0; const ax = v.x, az = v.z, i = x.v.indexOf(p.pid); let gx = p.goal.x, gz = p.goal.z, y = 0, face = p.ang, type = 2, visage = 0, vu = true, vif = 20;
      if (fin >= 0) {
        if (rang.includes(p.pid)) { gx = 0; gz = D.Z0 - 5.7; vif = 5; face = fin < 0.9 ? PI : 0; v.geste = fin < 0.9 ? null : 'joie'; } else { const l = x.j.map((q) => q[0]).filter((q) => !rang.includes(q)), q = l.indexOf(p.pid); vif = 99; gx = (q - (l.length - 1) / 2) * 1.35 + (l.length % 2 ? 1.9 * (q === (l.length - 1) / 2 ? 1 : 0) : 0); gz = D.Z0 - 7.7 - (q % 2) * 0.6; face = 0; v.geste = 'nausee'; type = 0; visage = 0.75; vu = fin > 0.1; }
      } else if (i >= 0 && ding >= 0) { // le voilà viré : il recule devant la porte, prend la botte, et s'envole dans l'étage
        const px = (i - (x.v.length - 1) / 2) * 1.7, zp = D.Z0 + 1.92, t = ding - K.VIRE; if (t < 0) { const k = doux((ding - 0.35) / 0.6); gx += (px - gx) * k; gz += (zp - gz) * k; face = k > 0.05 ? PI : p.ang; if (ding > 0.3) { v.geste = 'peur'; type = 3; visage = 0.8; } vif = 14; }
        else { const k = borne(t / 0.62), but = D.Z0 - 4.6 - i * 0.7; vif = 99; gx = px * (1 + k * 0.8); gz = zp + (but - zp) * k; y = Math.sin(k * PI) * 1.5; o.rotation.x = k < 1 ? -k * PI * 4 : 0; face = PI; v.geste = k < 1 ? 'vole' : 'aplati'; type = k < 1 ? 3 : 5; visage = 0.9; if (k >= 1) { face = 0; if (!v.tombe) { v.tombe = true; son('plouf'); jette(gx, 0.3, gz, 22, ECLATS[x.h], { force: 1.4, haut: 4.5, taille: 0.24 }); } } vu = ding < 2.75; }
      } else if (!p.alive) { vu = false; } else { v.tombe = false; if (ding > 0.3) { v.geste = 'ouf'; face = Math.atan2(-v.x, D.Z0 - v.z); } else if (p.goal.y > 0.04) { y = p.goal.y; v.geste = 'saut'; } else if (arrivee >= 0) face = Math.atan2(P.x - v.x, P.z - v.z); else if (j[3]) { type = j[1] > 0.55 ? 0 : 2; visage = 0.4 + Math.min(0.5, j[1] * 0.5); } else if (j[1] > 0.7) { type = 0; visage = 0.45; } }
      const k = vif > 90 ? 1 : 1 - Math.exp(-dt * vif); v.x += (gx - v.x) * k; v.z += (gz - v.z) * k; v.y = v.geste === 'saut' || (v.y < 1.2 && y === 0 && i < 0 && fin < 0) ? v.y + (y - v.y) * Math.min(1, dt * 26) : y; v.vu = vu; o.visible = vu; v.g?.regle(type, borne(visage), temps + v.n, 0); const t = Math.round(borne(fin >= 0 ? (rang.includes(p.pid) ? 0 : 0.6) : j[1] * 0.75, 0, 0.7) * 10) / 10; if (t !== v.teint) { v.teint = t; p.h.teint?.('#7fd32e', t); }
      o.position.set(v.x, 0.03 + v.y, v.z); v.face = face; const vit = Math.hypot(v.x - ax, v.z - az) / Math.max(dt, 0.001); v.vite += (Math.min(9, vit) - v.vite) * Math.min(1, dt * 14); if (vif > 90) o.rotation.y = face; return { air: false, speed: v.geste ? 0 : v.vite, face, joie: v.geste === 'joie' };
    },
    fx([kind, fx, fz, a, b], world) {
      const moi = mien(a), tape = (k) => { world.shake = Math.max(world.shake, k); };
      if (kind === 'prout') { son('prout', borne((b - 0.8) / 0.9)); P.pete = 0; for (let i = 0; i < 9; i++) bout(fx + Math.sin(a) * 0.7, 0.75, fz + Math.cos(a) * 0.7, Math.sin(a) * (2 + Math.random() * 4) + Math.random() - 0.5, Math.random(), Math.cos(a) * (2 + Math.random() * 4) + Math.random() - 0.5, 0.28, 0.4, 0, GAZ[i % 4], 1); }
      else if (kind === 'vent') { son(moi ? 'vent' : 'loin'); const v = vus.get(a); if (v) v.coup = 0; for (let i = 0; i < 9; i++) { const e = b + (Math.random() - 0.5) * 1.1, f = 7 + Math.random() * 5; bout(fx + Math.sin(e) * 0.6, 0.6 + Math.random() * 0.7, fz + Math.cos(e) * 0.6, Math.sin(e) * f, 0, Math.cos(e) * f, 0.12, 0.3, 0, '#ffffff', 1); } }
      else if (kind === 'pousse') { son('gonfle'); dit('Hmpf !', fx, 3.4, fz, '#c2314f', true); }
      else if (kind === 'vague') { son('prout', 1); son('prout', 0.7); P.pete = 0; tape(0.22); if (!x?.e) hud.titre('Saute !', '', 0.9); }
      else if (kind === 'saut') { if (moi) son('saute'); jette(fx, 0.1, fz, 4, ['#ffffff'], { taille: 0.13, haut: 1.2, vie: 0.4 }); }
      else if (kind === 'touche') { if (moi) son('beurk'); if (moi) dit('Beurk !', fx, 3, fz, '#5f9a12', true); jette(fx, 0.5, fz, 8, GAZ, { taille: 0.2, haut: 2.5, vie: 0.5 }); if (moi) tape(0.12); }
      else if (kind === 'esquive') { if (moi) dit('Hop !', fx, 3.4, fz, '#2f8f4c'); }
      else if (kind === 'ding') { son('ding'); ding = 0; D.etages.forEach((g, i) => { g.visible = i === a; }); hud.titre(`${ETAGES[a]} !`, '', 1.5); }
      else if (kind === 'vire') { son('botte'); tape(moi ? 0.45 : 0.28); const v = vus.get(a); if (v) { jette(v.x, 1, v.z + 0.4, 14, ETOILES, { force: 1.2, haut: 3 }); dit('Dehors !', 0, 3.75, D.Z0 + 0.9, '#d92f4f', true); } }
      else if (kind === 'monte') son('portes'); else if (kind === 'fin') { son('fin'); son('portes'); if (vraie()) hud.titre('Enfin de l’air pur !', '', 3.6); } else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const w = large(), porte = [0, 5.4 * w, 6.6 * w - 1.6, 0, 1.3, D.Z0]; if (fin >= 0) return plan(entre(porte, [0, 2.6, D.Z0 - 0.9 + (w - 1) * 2, 0, 1.45, D.Z0 - 6], fin / 1.3));
      if (arrivee >= 0) return plan(entre([1.4 - arrivee * 0.5, 4.6, 6.6, 0, 1.35, -0.6], vue(), (arrivee - 1.6) / 1.5)); if (ding >= 0) return plan(entre(entre(vue(), porte, ding / 0.7), vue(), (ding - 2.3) / 0.65)); return plan(vue());
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; D.anime(temps, haut, ouvre, ding >= 0 || fin >= 0 ? 1 : 1 - x.f, dehors);
      const lots = [D.eventails, D.mouches, D.perles, D.anneaux, D.bulles, D.fleches, D.gaz]; for (const m of lots) m.count = 0; const jeu = fin < 0 && ding < 0, danger = fin < 0 ? (ding >= 0 ? x.v : menaces(people)) : [];
      // Papy : il se dandine, gonfle, et se soulève quand il se soulage ; à chaque étage, il finit son cassoulet
      { const k = Math.exp(-P.pete * 6), w = Math.sin(temps * 7), g = (1.12 + x.e * 0.035) * (1 + x.p * 0.22); D.papy.visible = fin < 0; D.papy.position.set(P.x, k * 0.25 + Math.abs(w) * 0.04, P.z); D.papy.rotation.set(k * 0.35, ding >= 0 || arrivee >= 0 ? 0 : P.ang, w * 0.06 + (x.p ? Math.sin(temps * 40) * 0.05 : 0), 'YXZ'); D.papy.scale.set(g * (1 + k * 0.1), g * (1 - k * 0.08), g * (1 + k * 0.1)); const mange = ding > 0.5 && ding < 2.7; D.plat.visible = mange; if (mange) { D.plat.position.set(P.x, 0.95 + Math.abs(Math.sin(temps * 14)) * 0.08, P.z + 0.85); D.plat.scale.setScalar(0.85); if (Math.random() < dt * 16) bout(P.x, 1.7, P.z + 0.8, Math.random() * 2 - 1, 2, 1, 0.13, 0.5, 12, '#fff0c8'); } }
      { const r = ding > 0.45 && ding < 1.3 ? Math.sin(temps * 26) * 0.12 : 0; D.groom.visible = fin < 0; D.groom.rotation.set(0.1 + r, 0.35 + (ding > 0.3 && ding < 1.5 ? 0.3 : Math.sin(temps) * 0.15), 0); D.groom.position.y = 1.25 + Math.abs(r) * 0.4; }
      // La botte à ressort : elle s'arme, puis frappe
      { const t = ding - K.VIRE, on = ding > 0.85 && ding < 2.15; D.botte.visible = on; if (on) { const z = t < -0.12 ? 0.4 + doux((ding - 0.85) / 0.45) * 0.7 : t < 0 ? 1.1 - (t + 0.12) / 0.12 * 2.1 : -1.0 + doux((t - 0.15) / 0.4) * 3; D.botte.position.set(0, 0.85, z + D.Z0 + 3.62); D.botte.rotation.set(t < 0 ? 0.25 : -0.1, 0, 0); D.botte.scale.set(1.3 * (x.v.length > 1 ? 1.8 : 1), 1.3, 1.3); if (t > 0.5) D.botte.scale.multiplyScalar(Math.max(0.01, 1 - (t - 0.5) * 10)); } }
      for (const [pid, v] of vus) {
        const p = people.get(pid); if (!p?.goal || !v.j || !v.vu) continue; const c = COLORS[p.color], moi = mien(pid), sx = Math.sin(v.face), cz = Math.cos(v.face), pue = v.j[1]; if (v.geste && p.h.membres && !(v.geste === 'joie' && p.h.demarche)) GESTES[v.geste](p.h.membres, temps, v.n);
        if (fin >= 0) { if (!rang.includes(pid)) for (let q = 0; q < 3; q++) { const a = temps * 5 + q * 2.1; D.met(D.mouches, v.x + Math.cos(a) * 0.6, 2.3 + Math.sin(a * 2) * 0.2, v.z + Math.sin(a) * 0.6, 0, -a, 0, 1.3); } continue; }
        if ((v.y < 0.1 || v.geste === 'saut') && v.z > D.Z0) { D.met(D.anneaux, v.x, 0.12, v.z, 0, 0, 0, 0.56, 1.3, 0.56, c); if (moi) D.met(D.anneaux, v.x, 0.11, v.z, 0, 0, 0, 0.98, 1.1, 0.98, '#ffffff');
          for (let i = 0; i < CRANS; i++) { const a = PI + i / CRANS * PI * 2, on = i < Math.min(1, pue) * CRANS; D.met(D.perles, v.x + Math.sin(a) * 0.79, 0.14, v.z - Math.cos(a) * 0.79, 0, 0, 0, on ? 0.23 : 0.12, undefined, undefined, on ? '#7fdc1c' : '#5a4a80'); } } // puanteur
        for (let q = 0; q < Math.floor(Math.min(1, pue) * 4); q++) { const a = temps * 6 + q * 1.7 + v.n; D.met(D.mouches, v.x + Math.cos(a) * 0.65, v.y + 2.35 + Math.sin(a * 1.7) * 0.25, v.z + Math.sin(a) * 0.65, 0, -a, 0, 1.25); }
        const l = danger.indexOf(pid); if (l >= 0 && !(ding > K.VIRE)) D.met(D.fleches, v.x, 3.0 + Math.abs(Math.sin(temps * 7)) * 0.3, v.z, 0, temps * 3, 0, 0.85, undefined, undefined, x.r < 3 || ding >= 0 ? '#ff3b4f' : '#7fdc1c'); // c'est lui que le liftier virerait
        if (v.geste !== 'vole' && v.geste !== 'aplati' && v.geste !== 'peur') { const k = Math.exp(-v.coup * 7), b = v.coup < 0.4 ? Math.sin(v.coup * 16) * k : 0; D.met(D.eventails, v.x + sx * (0.5 + k * 0.3) - cz * 0.34, 0.95 + k * 0.2, v.z + cz * (0.5 + k * 0.3) + sx * 0.34, 0.35 + k * 0.9 * (1 + b), v.face, -0.2 + b, 0.8 + k * 0.25, undefined, undefined, c); }
      }
      // Les nuages : cinq boules qui roulent, et un visage endormi
      const dissipe = ding < 0 ? 1 : 1 - 0.6 * doux(ding / 0.6) * (1 - doux((ding - 2.4) / 0.5)); // ils se tassent pendant l'éjection, pour ne rien cacher
      if (fin < 0) for (const [n, c] of nues) { const g = Object.assign(tasse, c); g.r *= dissipe; if (g.r < 0.06) continue; const s = Math.min(0.35, Math.hypot(g.vx, g.vz) * 0.03); for (let i = 0; i < 6; i++) { const a = i / 5 * PI * 2 + temps * 0.8 + n, q = i === 5 ? 0 : 0.52, r = g.r * (i === 5 ? 0.72 : 0.42 + alea(n, i) * 0.14) * (1 + Math.sin(temps * 3 + i + n) * 0.05); D.met(D.gaz, g.x + Math.cos(a) * g.r * q, 0.62 + g.r * 0.28 + Math.sin(a * 2 + n) * g.r * 0.12, g.z + Math.sin(a) * g.r * q, 0, 0, 0, r * (1 + s), r * 0.86, r * (1 + s), GAZ[(i + n) % 4]); }
        const y = 0.62 + g.r * 0.9, z = g.z + g.r * 0.42; if (g.r > 0.4) { for (const c of [-1, 1]) D.met(D.bulles, g.x + c * g.r * 0.24, y, z, 0, 0, c * 0.3, g.r * 0.2, g.r * 0.26, g.r * 0.14, '#3f5a12'); D.met(D.bulles, g.x, y - g.r * 0.2, z + g.r * 0.12, 0, 0, 0, g.r * 0.26, g.r * 0.12, g.r * 0.12, '#3f5a12'); } }
      // La vague : un anneau de petites boules de gaz qui grandit, coupé par les murs
      if (jeu) for (const [vx, vz, vr] of x.u) { const nb = Math.min(76, Math.ceil(vr * 7)), r = K.VAGUE[4] * (1 + Math.sin(temps * 9) * 0.08) * Math.min(1, (16 - vr) / 2); for (let i = 0; i < nb && D.gaz.count < 318; i++) { const a = i / nb * PI * 2 + vr * 0.12, px = vx + Math.sin(a) * vr, pz = vz + Math.cos(a) * vr; if (Math.abs(px) < K.CABINE[0] - 0.1 && Math.abs(pz) < K.CABINE[1] - 0.1) D.met(D.gaz, px, 0.26 + Math.abs(Math.sin(i * 1.9 + temps * 8)) * 0.1, pz, 0, 0, 0, r * 1.25, r * 1.1, r * 1.25, i % 2 ? '#e2ff5a' : '#8fd320'); } }
      if (fin >= 0) { if (Math.random() < dt * 30) bout((Math.random() - 0.5) * 9, 5.5, D.Z0 - 4.6 - Math.random() * 4, 0, 0, 0, 0.18, 2.4, 2.6, CONFETTIS[Math.floor(Math.random() * 5)]); if (Math.random() < dt * 22) bout(-6, 0.8 + Math.random() * 3, D.Z0 - 4.6 - Math.random() * 4, 9, 0, 0, 0.1, 1.3, 0, '#ffffff'); }
      for (const e of D.gains) { e.vie = Math.max(0, e.vie - dt * 1.1); e.s.visible = e.vie > 0; if (!e.vie) continue; const k = 1 - e.vie, s = (e.moi ? 1.4 : 1.0) * (1 + Math.max(0, 0.2 - k) * 3) * Math.min(1, e.vie * 4); e.s.scale.set(s * 2.6, s, 1); e.s.position.set(e.x, e.y + k * 0.9, e.z); }
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; if (q.g) { const f = Math.exp(-dt * 4); q.vx *= f; q.vz *= f; } q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (!q.g && q.y < 0.1) { q.y = 0.1; q.vy = Math.abs(q.vy) * 0.3; q.vx *= 0.6; q.vz *= 0.6; } D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, q.s * Math.min(1, q.t * 4), undefined, undefined, q.c); }
      D.montre(...lots);
    },
    // Texte sous le chrono.
    info() { if (!x || fin >= 0) return ''; if (ding >= 0) return ding < K.VIRE ? 'Snif, snif…' : 'Dehors !'; return duel() ? `Étages tenus : ${x.j[0][4]} à ${x.j[1][4]}` : `Étage ${x.e + 1} : souffle et saute !`; },
    get arrive() { return arrivee >= 0; },
  };
}
