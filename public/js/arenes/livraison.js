// Arène de Livraison Express : porteurs, ouvreurs et robots dans l'usine de colis (décor et machines : livraison/decor.js et blender/livraison.py ; titres : livraison/ecran.js ; sons : livraison/sons.js).
import * as THREE from 'three';
import { COLORS, TEAM_COLORS } from '/shared/content.js';
import { LIVRAISON as K, COTE, DORE, rouleau, piston, sens } from '/shared/livraison.js';
import { loadPack, uN } from '../brume/paquet.js';
import { V, construire, BOUTONS, RUBANS } from './livraison/decor.js';
import { ecran } from './livraison/ecran.js';
import { son } from './livraison/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); };
const TAILLE = 1.5, HAUT = 2.08 * TAILLE, ETAGE = 0.535, CARTON = ['#e0aa6c', '#c98f55', '#f0c48c'], FEU = ['#ffd23f', '#ff8a2c', '#ff4f4f', '#ffffff'], CONFETTIS = ['#ff5f95', '#ffd23f', '#29c4c9', '#8f6df0', '#ffffff'], EQUIPES = ['orange', 'bleue'];
let pack = null, decor = null;
export const loadLivraison = async () => { pack ??= await loadPack('livraison'); };
export const livraisonReady = () => !!pack;

export function buildLivraison(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), penches = new Map(), bouts = [], vols = [], caisses = new Map(), portes = [[0, 0], [0, 0]], enfonce = [[0, 0, 0], [0, 0, 0]];
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, gagne = 0, tic = 99, zr = 1, pi = 0, gele = false, file = 0; const cadre = { x: 0.75, z: -0.85, w: 27.5, pret: false }, sommets = new Map();
  // Une grosse flèche à la couleur du joueur flotte au-dessus de chaque personnage de cet écran.
  const fleches = [0, 1].map(() => { const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ toneMapped: false }), blanc = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), forme = new THREE.ConeGeometry(0.42, 0.62, 5); forme.rotateX(PI); const a = new THREE.Mesh(forme, mat), b = new THREE.Mesh(forme, blanc); b.scale.set(1.35, 1.32, 1.35); b.position.y = 0.05; blanc.side = THREE.BackSide; g.add(a, b); g.visible = false; g.mat = mat; root.add(g); return g; });
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai';
  const bout = (px, py, pz, vx, vy, vz, s, t, p, c) => { if (bouts.length < 480) bouts.push({ x: px, y: py, z: pz, vx, vy, vz, s, t, p, c }); };
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.2, haut = 3.4, vie = 0.7, poids = 13 } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3.2 * force; bout(px, py, pz, Math.cos(a) * f, (0.3 + Math.random()) * haut, Math.sin(a) * f, taille * (0.5 + Math.random()), vie * (0.7 + Math.random() * 0.6), poids, cs[Math.floor(Math.random() * cs.length)]); } };
  const dit = (texte, px, py, pz, fond, grand = false, encre) => { const e = D.gains.reduce((m, g) => (g.vie < m.vie ? g : m)); Object.assign(e, { vie: 1, x: px, y: py, z: pz, moi: grand }); D.ecris(e, texte, fond, encre); };
  const lance = (k, a, b, duree, arc, dans = 0) => vols.push({ k, a, b, t: -dans, duree, arc });
  const vide = () => { vus.clear(); penches.clear(); sommets.clear(); for (const f of fleches) f.visible = false; cadre.pret = false; caisses.clear(); bouts.length = vols.length = 0; for (const g of D.gains) { g.s.visible = false; g.vie = 0; } for (const m of D.lots) m.count = 0; };
  decor.vide = vide;
  const paire = (pid) => x?.q.find((q) => q[1] === pid || q[2] === pid), estPorteur = (q, pid) => q[1] === pid;
  const alerte = () => !!x && fin < 0 && (x.g > 0 || x.m || (x.t > K.MI - 3 && x.t < K.MI) || x.t > K.DUREE - 5);

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; const k = 1 - Math.exp(-dt * 22);
    if (arrivee >= 0) arrivee = x.t > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt; if (x.f >= 0) { if (fin < 0) { fin = 0; gagne = x.n[0] > x.n[1] ? 0 : 1; } fin += dt; }
    const r = Math.ceil((x.t < K.MI ? K.MI : K.DUREE) - x.t), la = fin < 0 && arrivee < 0 && !x.m && !(x.g > 0) && r <= (x.t < K.MI ? 3 : 5) && r > 0; if (fin < 0 && r !== tic) { tic = r; if (la) { hud.compte(r); son('tic', 5 - r); } } if (!la) hud.compte('');
    hud.bords(alerte() && vraie()); for (const e of [0, 1]) { x.d[e].forEach((v, i) => { portes[e][i] += (v - portes[e][i]) * k; }); for (const [i, v] of enfonce[e].entries()) enfonce[e][i] = Math.max(0, v - dt * 2.5); }
    zr += (rouleau(x.h) - zr) * k; pi += (piston(x.h) - pi) * Math.min(1, k * 1.5); const f = sens(x.t, 0); if (file && f !== file && fin < 0) son('tapis'); file = f; if (!(x.g > 0)) gele = false;
    for (const q of x.q) { let p = penches.get(q[1]); if (!p) penches.set(q[1], p = { x: q[4], z: q[5] }); p.x += (q[4] - p.x) * k; p.z += (q[5] - p.z) * k;
      // Chaque colis suit celui du dessous avec un peu de retard, comme une vraie pile : elle ondule quand on tourne ou qu'on freine.
      p.l ??= Array.from({ length: K.MAX }, () => ({ x: 0, z: 0, vx: 0, vz: 0 })); let bx = p.x * 0.45, bz = p.z * 0.45; const pas = Math.min(dt, 0.05) / 3; p.l.forEach((c, i) => { const cx = p.x * (0.45 + 0.75 * (i + 1) / Math.max(1, q[3].length)), cz = p.z * (0.45 + 0.75 * (i + 1) / Math.max(1, q[3].length)), r = 420 / (1 + i * 0.55), f = 17; for (let j = 0; j < 3; j++) { c.vx += ((cx * 0.75 + bx * 0.25 - c.x) * r - c.vx * f) * pas; c.vz += ((cz * 0.75 + bz * 0.25 - c.z) * r - c.vz * f) * pas; c.x += c.vx * pas; c.z += c.vz * pas; } bx = c.x; bz = c.z; }); }
    // Cadrage : on suit de près les personnages de cet écran, sans perdre leur coéquipier de vue.
    const l = [...(world.mine ?? [])].map((pid) => vus.get(pid)).filter((v) => v && Number.isFinite(v.x)); let tx = 0.75, tz = -0.85, tw = 27.5;
    if (l.length && vraie()) { const xs = l.map((v) => v.x), zs = l.map((v) => v.z), g = Math.min(...xs), d = Math.max(...xs); tw = Math.min(27.5, Math.max(20, d - g + 13)); const bordure = (27.5 - tw) / 2; tx = Math.max(0.75 - bordure, Math.min(0.75 + bordure, (g + d) / 2 + 1.2)); tz = -0.85 + (zs.reduce((a, b) => a + b, 0) / zs.length) * 0.42 * (1 - (tw - 20) / 7.5); }
    const kc = cadre.pret ? 1 - Math.exp(-dt * 3.2) : 1; cadre.x += (tx - cadre.x) * kc; cadre.z += (tz - cadre.z) * kc; cadre.w += (tw - cadre.w) * kc; cadre.pret ||= l.length > 0;
    for (const [id, , cx, cz] of x.c) { const c = caisses.get(id); if (!c) caisses.set(id, { x: cx, z: cz, but: cz, t: 0, la: true }); else { c.but = cz; c.la = true; } } for (const [id, c] of caisses) { c.t += dt; c.z += (c.but - c.z) * k; if (!c.la) { caisses.delete(id); jette(c.x, 0.2, c.z, 10, ['#ffd9ec', '#ffffff', '#e2d5ff']); } c.la = false; }
  }
  // Position d'un équipier, joueur ou robot : lissée, avec le retour au départ et la scène de fin.
  function suit(pid, gx, gy, gz, ang, dt) {
    const q = paire(pid); let v = vus.get(pid); if (!v) vus.set(pid, v = { x: gx, y: gy, z: gz, face: ang, vite: 0, pas: Math.random() * 6, montre: 1 }); v.q = q; v.porteur = !!q && estPorteur(q, pid); const tube = v.porteur && q[7] > 0 ? q[7] : 0; let face = ang; v.haut = Math.abs(v.z) > 3.72 && v.x < 12 ? 0.12 : 0;
    if (fin > 0.4 && q) { const equipe = x.q.filter((r) => r[0] === q[0]).flatMap((r) => [r[1], r[2]]), i = equipe.indexOf(pid), n = equipe.length; gx = 9.7 + (i - (n - 1) / 2) * 1.35; gz = COTE[q[0]] * 2; gy = q[0] === gagne ? Math.abs(Math.sin(temps * 7 + i)) * 0.45 : 0; face = 0; v.rang = i; }
    const loin = Math.hypot(gx - v.x, gz - v.z), k = loin > 1.9 ? 1 : 1 - Math.exp(-dt * 20), ax = v.x, az = v.z; if (loin > 1.9 && x.g > 0) jette(gx, 0.8, gz, 12, ['#ffffff', '#ffe07a']); v.x += (gx - v.x) * k; v.z += (gz - v.z) * k; v.y += (gy - v.y) * Math.min(1, dt * 26); const d = face - v.face; v.face += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 16);
    const vit = loin > 1.9 ? 0 : Math.hypot(v.x - ax, v.z - az) / Math.max(dt, 0.001); v.vite += (Math.min(9, vit) - v.vite) * Math.min(1, dt * 14); v.pas += dt * v.vite; v.monte = tube > 0.5 ? (K.TUBE - tube) * 9 : tube * 13; v.montre = tube > 0.5 ? borne(1 - (K.TUBE - tube) * 2.2, 0.02) : 1; v.tourne = tube > 0.5 ? (K.TUBE - tube) * 18 : 0; v.tube = tube; return v;
  }

  // ---------- Caméra : de haut et de trois quarts, elle suit doucement le joueur de cet écran ----------
  const film = { eye: V(), look: V(), fov: 34 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, 1.72 / (monde?.camera.aspect ?? 1.72)) * (vraie() ? 1 : 1.32), vue = () => { const w = cadre.w * large(); return [cadre.x, 0.735 * w, 0.678 * w + cadre.z + 0.1, cadre.x, 0, cadre.z]; };

  return {
    id: 'livraison', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 34, cam: [0.75, 20.2, 17.9], vise: [0.75, 0, -0.85],
    mood: { sun: '#fff0d2', sunI: 2.7, dir: [-10, 24, 15], sky: '#e6f0ff', ground: '#ffe6d2', hemi: 1.8, env: 0.35, expo: 0.84, bloom: 0, fog: '#d5e2f7', near: 60, far: 170, top: '#7fb4f0', low: '#dfeaff' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = -1; fin = -1; tic = 99; file = 0; gele = false; arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.compte(); hud.bords(false); uN.value = 0; if (msg?.lead) hud.titre('Livraison Express', '', 2.6); },
    quitte(world) { for (const p of (world ?? monde)?.people.values() ?? []) { p.h.root.scale.setScalar(1); p.h.root.position.y = 0; const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); } vide(); hud.fin(); },
    place(p, dt, o, world) {
      suivre(world, dt); if (!x || !p.goal) { o.visible = false; return { speed: 0 }; } const v = suit(p.pid, p.goal.x, p.goal.y, p.goal.z, p.ang, dt), final = fin > 0.4, s = TAILLE * v.montre;
      o.visible = true; o.scale.setScalar(s); o.rotation.order = 'YXZ'; o.position.set(v.x, 0.02 + v.haut + v.y + v.monte, v.z); o.rotation.set(0, v.face + v.tourne, 0); p.cheer = final && v.q?.[0] === gagne; if (final) p.stun = false;
      return { air: v.y > 0.15 || v.tube > 0, speed: final ? 0 : v.vite, face: v.face + v.tourne };
    },
    fx([kind, fx, fz, a, b, c, d], world) {
      const tape = (k) => { world.shake = Math.max(world.shake, k); }, e = fz > 0 ? 0 : 1;
      if (kind === 'bouton') { son('bouton'); enfonce[e][a] = 1; jette(fx, 0.5, fz, 6, [BOUTONS[a], '#ffffff'], { taille: 0.13 }); }
      else if (kind === 'refus') son('refus'); else if (kind === 'claque') { son('claque'); tape(0.08); for (let i = -2; i < 3; i++) bout(fx, 0.15, fz + i * 0.6, (Math.random() - 0.5) * 2, 1, 0, 0.2, 0.4, 5, '#ffffff'); }
      else if (kind === 'choc') { son('choc'); tape(0.16); dit(['Bing !', 'Aïe !', 'Ouille !'][Math.floor(Math.random() * 3)], fx, 3, fz, '#c2314f'); jette(fx, 1.2, fz, 6, ['#ffd23f', '#ffffff'], { taille: 0.16 }); }
      else if (kind === 'casse') { son('casse'); tape(0.12); jette(fx, b ? 2.6 : 0.6, fz, 18, [...CARTON, RUBANS[a] ?? '#ffffff'], { taille: 0.24 }); }
      else if (kind === 'boum') { son('boum'); tape(0.5); dit('Boum !', fx, 3, fz, '#c2314f', true, '#fff07a'); jette(fx, 1, fz, 34, FEU, { force: 1.7, taille: 0.42, haut: 5 }); }
      else if (kind === 'tombe') { son('tombe'); tape(0.12); dit('Oups !', fx, 2.6, fz, '#d9581f'); { let s = null, m = 9; for (const v of vus.values()) if (v.porteur) { const d = Math.hypot(v.x - fx, v.z - fz); if (d < m) { m = d; s = v; } } if (s) lance(a, [s.x + (fx - s.x) * 0.45, HAUT + (s.q[3].length || 1) * ETAGE, s.z + (fz - s.z) * 0.45], [fx, 0.1, fz], 0.36, 0.5); } jette(fx, 0.2, fz, 8, ['#ffffff', '#cbd1e0']); }
      else if (kind === 'ramasse') { son('ramasse'); dit(a === DORE ? 'Colis doré !' : 'Hop !', fx, 2.8, fz, a === DORE ? '#c98500' : '#2f8f4c', mien(b)); }
      else if (kind === 'pose') { son('pose'); jette(fx, 3.4, fz, 8, [RUBANS[a], '#ffffff'], { taille: 0.15 }); }
      else if (kind === 'saut') { son('saut'); jette(fx, 0.1, fz, 5, ['#ffffff'], { taille: 0.14, haut: 1.4 }); } else if (kind === 'passe') { son('passe'); dit('Attrape !', fx, 3.6, fz, '#7a4fd0', mien(a)); }
      else if (kind === 'vent') { son('vent'); dit('Pfouuu !', 6.9, 3, 0, TEAM_COLORS[1 - a], true); } else if (kind === 'caisse') { son('caisse'); dit('Attention !', fx, 2.6, COTE[a] * 1, TEAM_COLORS[1 - a], true); }
      else if (kind === 'charge') { son('charge'); if (a) dit('Turbo !', fx, 3.8, fz, '#2f8f4c', true); jette(fx, 0.15, fz, 8, ['#ffffff', '#cbd1e0'], { haut: 1.6 }); }
      else if (kind === 'livre') { son('livre', b); dit(c ? `Parfait ! +${b}` : `+${b}`, fx, 4.6, fz, TEAM_COLORS[a], true, c ? '#fff07a' : '#ffffff'); [...d].forEach((k, i) => lance(+k, [fx, HAUT + i * ETAGE, fz], +k === DORE ? [12.7, 0.5, COTE[a] * 4.7] : [13.6, 0.4, COTE[a] * 2], 0.5, 1.6, i * 0.09)); jette(fx, 1.5, fz, c ? 26 : 10, CONFETTIS, { force: 1.4, haut: 5, taille: 0.2, vie: 1 }); }
      else if (kind === 'dore') { son('dore'); dit('Colis doré !', fx, 2.6, 0, '#c98500', true, '#fff3a0'); jette(fx, 1, 0, 14, ['#ffd23f', '#fff3a0'], { taille: 0.16 }); }
      else if (kind === 'gong') { son('gong'); tape(0.4); gele = true; hud.titre('Échange des rôles !', 'Porteurs et ouvreurs changent de place', K.GEL + 0.2); } else if (kind === 'subite') { son('gong'); hud.titre('Mort subite !', 'Le premier colis livré gagne', 2); }
      else if (kind === 'fin') { son('fin'); if (vraie()) hud.titre(`L’équipe ${EQUIPES[a]} gagne !`, `${x?.n[0] ?? ''} à ${x?.n[1] ?? ''}`, 3.8, true); } else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; if (fin >= 0) { const w = large(); return plan(entre(vue(), [9.7, 8.6 * w, 11.5 * w, 9.7, 0.4, -0.1], (fin - 0.15) / 0.8)); }
      if (arrivee >= 0) return plan(entre([-9.5 + arrivee * 1.5, 6.2, 9.5, -9.2 + arrivee * 1.5, 1.2, 0], vue(), (arrivee - 1.3) / 1.8)); return plan(vue());
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; for (const m of D.lots) m.count = 0; const final = fin > 0.4; D.machines(x, gele || final ? 0 : temps, dt, { portes, zr, pi, enfonce, alerte: alerte() });
      for (const r of x.r) { // robots intérimaires
        const v = suit(r[0], r[1], r[2], r[3], r[4], dt), c = TEAM_COLORS[v.q?.[0] ?? 0], pw = v.porteur && !v.tube && !final, sonne = r[5] && !final, joie = final && v.q?.[0] === gagne, w = Math.sin(temps * 9 + r[0]); D.repere(v.x, 0.02 + v.haut + v.y + v.monte, v.z, sonne ? Math.sin(temps * 30) * 0.12 : Math.min(0.2, v.vite * 0.03), v.face + v.tourne, 0, 1.26 * v.montre);
        D.met2(D.roues, 0, 0.27, 0, v.pas / 0.27, 0, 0); D.met2(D.robots, 0, 0, 0, 0, 0, 0, 1, 1, 1, c); D.met2(D.robotes, 0, 1.2, 0, 0, sonne ? temps * 14 : 0, 0); if (!(final && !joie)) D.met2(D.casquettes, 0, 1.76, 0, 0, 0, 0, pw ? 0.01 : 1, undefined, undefined, c);
        const leve = pw || joie ? 2.75 + (joie ? w * 0.25 : 0) : v.q?.[9] >= 0 && !v.porteur ? 1.5 : 0.25; for (const s of [-1, 1]) { if (leve === 1.5) D.met2(D.bras, s * 0.4, 1.02, 0, -1.45, 0, 0); else D.met2(D.bras, s * 0.4, 1.02, 0, leve === 0.25 ? w * s * 0.4 * borne(v.vite / 3) : 0, 0, s * leve, 1, leve > 2 ? 1.5 : 1, 1); }
      }
      let nf = 0; for (const f of fleches) f.visible = false; sommets.clear();
      for (const [pid, v] of vus) {
        if (!v.q) continue; const p = people.get(pid), y = 0.02 + v.haut + v.y + v.monte, m = p?.h.membres, joue = !final && !v.tube, moi = mien(pid), eq = TEAM_COLORS[v.q[0]];
        if (m && !(final && v.q[0] === gagne)) { if (v.porteur && joue) { m.aL.rotation.set(0, 0, -2.8); m.aR.rotation.set(0, 0, 2.8); } else if (joue && v.q[9] >= 0) { m.aL.rotation.set(-1.4, 0, 0.1); m.aR.rotation.set(-1.4, 0, -0.1); } }
        if (!v.tube) { D.met(D.anneaux, v.x, 0.05 + v.haut, v.z, 0, 0, 0, 0.62, 1.2, 0.62, p ? COLORS[p.color] : '#d8dcec'); D.met(D.anneaux, v.x, 0.04 + v.haut, v.z, 0, 0, 0, 0.8, 1.1, 0.8, moi ? '#ffffff' : eq); if (moi) D.met(D.anneaux, v.x, 0.03 + v.haut, v.z, 0, 0, 0, 0.96 + Math.sin(temps * 5) * 0.04, 1, 0.96 + Math.sin(temps * 5) * 0.04, eq); }
        if (v.porteur && joue) { // la pile : chaque colis penche un peu plus que celui du dessous
          const l = penches.get(pid) ?? { x: 0, z: 0, l: [] }, n = v.q[3].length, grand = Math.hypot(l.x, l.z); let px = v.x, py = y + HAUT, pz = v.z; for (let i = 0; i < n; i++) { const lx = l.l[i]?.x ?? 0, lz = l.l[i]?.z ?? 0; D.colis(+v.q[3][i], px, py, pz, lx, lz, v.face + (i % 2 ? 0.12 : -0.08), 1, temps); px += Math.sin(lx) * ETAGE; pz += Math.sin(lz) * ETAGE; py += Math.cos(Math.hypot(lx, lz)) * ETAGE; } sommets.set(pid, py);
          if (n && grand > 0.24) { const b = Math.sin(temps * 16) * 0.12; for (const s of [-1, 1]) D.met(D.gouttes, px + s * 0.42, py + 0.45 + b * s, pz, 0, 0, s * -0.5, 0.9 + grand * 0.9); }
          if (v.q[8] > 0 && Math.random() < dt * 30) bout(v.x, 0.3, v.z, -2, 1.4, (Math.random() - 0.5), 0.2, 0.4, 3, '#8dffb0');
        } else if (joue && v.q[9] >= 0) D.colis(v.q[9], v.x + Math.sin(v.face) * 0.72, y + 0.85, v.z + Math.cos(v.face) * 0.72, 0, 0, v.face, 0.95, temps);
        if (moi && !final && !v.tube && nf < 2) { const f = fleches[nf++]; f.visible = true; f.mat.color.set(COLORS[p?.color ?? 0]); f.position.set(v.x, (sommets.get(pid) ?? y + HAUT + 0.1) + 0.75 + Math.sin(temps * 6) * 0.14, v.z); f.rotation.y = temps * 2; }
        if (final && v.q[0] !== gagne) { const t = borne((fin - 0.9 - (v.rang ?? 0) * 0.14) / 0.35), bas = p ? 1.02 * TAILLE : 1.35, yb = bas + (1 - t * t) * 7; if (t > 0) D.colis(0, v.x, yb, v.z, Math.sin(temps * 5 + v.rang) * 0.08, 0, 0.2, 1.8, temps); } // les perdants finissent la tête dans un carton
      }
      for (const [, k, ox, oz, r] of x.o) { if (K.SOL - r < 0.34) continue; // encore en l'air
        const s = Math.min(1, r * 5), clig = r < 1 && Math.sin(temps * 26) > 0; D.colis(k, ox, 0.02, oz, 0, 0, ox, s, temps); D.met(D.anneaux, ox, 0.04, oz, 0, 0, 0, 0.55 + 0.3 * r / K.SOL, 1, 0.55 + 0.3 * r / K.SOL, clig ? '#ff3b3b' : '#fff07a'); }
      if (x.b >= 0) { D.colis(DORE, K.PLACES[x.b], 0.62 + Math.sin(temps * 3) * 0.12, 0, 0, 0, temps * 1.6, 1.12, temps); if (Math.random() < dt * 8) bout(K.PLACES[x.b] + (Math.random() - 0.5), 1, (Math.random() - 0.5), 0, 1, 0, 0.13, 0.7, 0, '#fff3a0'); }
      for (const c of caisses.values()) { const k = borne(c.t / 0.3); D.met(D.caisses, c.x, 0.05 + (1 - k) * 2, c.z, 0, 0.1, 0, 0.95); }
      for (const e of [0, 1]) if (x.v[e] > 0) for (let i = 0; i < 2; i++) bout(3.9 + Math.random() * 3.9, 0.5 + Math.random() * 2.6, COTE[e] * 0.4, (Math.random() - 0.5) * 1.5, 0.3, COTE[e] * (5 + Math.random() * 3), 0.17, 0.5, 0, '#ffffff');
      for (let i = vols.length - 1; i >= 0; i--) { const o = vols[i]; if ((o.t += dt) >= o.duree) { vols.splice(i, 1); continue; } const k = borne(o.t / o.duree); D.colis(o.k, o.a[0] + (o.b[0] - o.a[0]) * k, o.a[1] + (o.b[1] - o.a[1]) * k + Math.sin(k * PI) * o.arc, o.a[2] + (o.b[2] - o.a[2]) * k, k * 3, 0, k * 2, 1 - k * 0.2, temps); }
      if (final && Math.random() < dt * 34) bout(5.7 + Math.random() * 8, 7, COTE[gagne] * (0.4 + Math.random() * 3.4), 0, 0, 0, 0.2, 2.4, 2.6, CONFETTIS[Math.floor(Math.random() * 5)]);
      for (const e of D.gains) { e.vie = Math.max(0, e.vie - dt * 1.1); e.s.visible = e.vie > 0; if (!e.vie) continue; const k = 1 - e.vie, s = (e.moi ? 1.35 : 0.95) * (1 + Math.max(0, 0.2 - k) * 3) * Math.min(1, e.vie * 4); e.s.scale.set(s * 2.6, s, 1); e.s.position.set(e.x, e.y + k * 0.9, e.z); }
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.08) { q.y = 0.08; q.vy = Math.abs(q.vy) * 0.3; q.vx *= 0.5; q.vz *= 0.5; } D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, q.s * Math.min(1, q.t * 4), undefined, undefined, q.c); }
      D.montre(D.lots);
    },
    // Texte sous le chrono : le rôle du joueur de cet écran.
    info() { if (!x || fin >= 0) return ''; const l = [...(monde?.mine ?? [])].filter((pid) => paire(pid)); if (l.length !== 1) return x.m ? 'Le premier colis livré gagne' : ''; return estPorteur(paire(l[0]), l[0]) ? 'Tu portes la pile' : 'Tu ouvres le passage'; },
    get arrive() { return arrivee >= 0; },
  };
}
