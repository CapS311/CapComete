// Arène de File-moi le fromage : un chalet, une raclette géante et des fils qui s'étirent (décor et fils : fromage/decor.js et blender/fromage.py ; titres : fromage/ecran.js ; sons : fromage/sons.js ; visages : moches/grimaces.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { FROMAGE as K, LIBRE, TREMPE, FIL, ASPIRE, SONNE, COLLE, coule } from '/shared/fromage.js';
import { loadPack, uN } from '../brume/paquet.js';
import { V, construire } from './fromage/decor.js';
import { grimace } from './moches/grimaces.js';
import { ecran } from './fromage/ecran.js';
import { son } from './fromage/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); }, metres = (v) => `${v}`.replace('.', ',');
const TAILLE = 1.2, CRANS = 18, JAUNES = ['#ffd23a', '#ffe682', '#ffb93a'], CONFETTIS = ['#ff5f95', '#ffd23f', '#29c4c9', '#8f6df0', '#ffffff'];
// ---------- Gestes : posés par-dessus la marche du moteur ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); for (const g of [m.lL, m.lR]) { g.rotation.set(0, 0, 0); g.scale.setScalar(1); } m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const GESTES = {
  trempe: (m, T, i) => { raz(m); const w = Math.sin(T * 24 + i); m.body.rotation.x = 0.35; m.aR.rotation.set(-1.5 + w * 0.12, 0, -0.1); m.aL.rotation.set(-0.5, 0, -0.5); },
  tire: (m, T, i, v) => { raz(m); const w = Math.sin(T * (6 + v * 3) + i) * Math.min(1, v * 0.5); m.body.rotation.set(-0.28 - Math.min(0.15, v * 0.04), 0, 0); m.head.rotation.x = 0.12; m.aR.rotation.set(-1.45, 0, -0.18); m.aL.rotation.set(-1.3, 0, 0.3); m.lL.rotation.x = w * 0.7 - 0.2; m.lR.rotation.x = -w * 0.7 - 0.2; },
  aspire: (m, T, i) => { raz(m); const w = Math.sin(T * 40 + i); m.body.rotation.x = 0.18; m.head.rotation.set(-0.1 + w * 0.05, 0, w * 0.04); m.aL.rotation.set(-0.3, 0, -1.0); m.aR.rotation.set(-0.3, 0, 1.0); },
  sonne: (m, T, i) => { raz(m); const w = Math.sin(T * 18 + i); m.body.rotation.set(-0.35, 0, w * 0.12); m.head.rotation.x = -0.25; m.aL.rotation.set(-2.3 + w * 0.3, 0, 0.4); m.aR.rotation.set(-2.3 - w * 0.3, 0, -0.4); m.lL.rotation.x = -0.5 + w * 0.3; m.lR.rotation.x = -0.5 - w * 0.3; },
  colle: (m, T, i) => { raz(m); const w = Math.sin(T * 22 + i); m.body.rotation.set(0.35, w * 0.25, 0); m.aL.rotation.set(-1.4, 0, -0.9 + w * 0.3); m.aR.rotation.set(-1.4, 0, 0.9 + w * 0.3); m.lL.rotation.x = w * 0.6; m.lR.rotation.x = -w * 0.6; },
  repu: (m, T, i) => { raz(m); const w = Math.sin(T * 7 + i); m.body.position.y = Math.abs(w) * 0.06; m.body.rotation.set(-0.16, 0, w * 0.05); m.aL.rotation.set(0, 0, -2.5 + w * 0.2); m.aR.rotation.set(0, 0, 2.5 + w * 0.2); m.lL.rotation.z = -0.2; m.lR.rotation.z = 0.2; },
  cocon: (m, T, i) => { raz(m); m.head.rotation.set(0, Math.sin(T * 6 + i) * 0.35, 0); m.aL.rotation.set(0, 0, 0.1); m.aR.rotation.set(0, 0, -0.1); },
};
let pack = null, decor = null;
export const loadFromage = async () => { pack ??= await loadPack('fromage'); };
export const fromageReady = () => !!pack;

export function buildFromage(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), bouts = [], A = V(), B = V();
  let x = null, image = -1, monde = null, temps = 0, arrivee = -1, fin = -1, rang = [], tic = 99, grince = 0;
  const mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai';
  const bout = (px, py, pz, vx, vy, vz, s, t, p, c) => { if (bouts.length < 480) bouts.push({ x: px, y: py, z: pz, vx, vy, vz, s, t, p, c }); };
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.16, haut = 3.5, vie = 0.9, poids = 14 } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3 * force; bout(px, py, pz, Math.cos(a) * f, (0.4 + Math.random()) * haut, Math.sin(a) * f, taille * (0.5 + Math.random()), vie, poids, cs[Math.floor(Math.random() * cs.length)]); } };
  const dit = (texte, px, py, pz, fond, grand = false, encre) => { const e = D.gains.reduce((m, g) => (g.vie < m.vie ? g : m)); Object.assign(e, { vie: 1, x: px, y: py, z: pz, moi: grand }); D.ecris(e, texte, fond, encre); };
  const vide = () => { for (const v of vus.values()) v.g?.oublie(); vus.clear(); bouts.length = 0; for (const g of D.gains) { g.s.visible = false; g.vie = 0; } for (let k = 0; k < 8; k++) D.sansFil(k); D.finFils(); D.meule.visible = D.marmotte.visible = true; };
  decor.vide = vide;

  function suivre(world, dt) { // une fois par image : reprend l'état du serveur
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s;
    if (arrivee >= 0) arrivee = x.t > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    if (x.g >= 0) { if (fin < 0) { fin = 0; const max = Math.max(...[...vus.values()].map((v) => v.mange)); rang = x.j.map((j) => j[0]).filter((pid) => (vus.get(pid)?.mange ?? 0) >= max - 0.01); } fin += dt; }
    const r = Math.ceil(K.DUREE - x.t); if (fin < 0 && arrivee < 0 && r !== tic) { tic = r; if (r === 10) { son('coucou'); if (vraie()) hud.titre('Ça coule !', '', 1.2); } hud.compte(r <= 5 && r > 0 ? r : ''); if (r <= 5 && r > 0) son('tic', 5 - r); } if (fin >= 0) hud.compte('');
  }

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 38 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, 1.6 / (monde?.camera.aspect ?? 1.6)) * (vraie() ? 1 : 1.1), vue = () => { const w = large(); return [0, 13.5 * w, 12.8 * w, 0, 0, -0.5]; };

  return {
    id: 'fromage', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 38, cam: [0, 13.5, 12.8], vise: [0, 0, -0.5],
    mood: { sun: '#fff0d6', sunI: 2.8, dir: [-12, 28, 17], sky: '#e2f0ff', ground: '#ffe6d0', hemi: 1.9, env: 0.3, expo: 0.84, bloom: 0, fog: '#cfeaff', near: 60, far: 190, top: '#4aa8f7', low: '#d8f2ff' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; image = -1; fin = -1; rang = []; tic = 99; arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.compte(); uN.value = 0; if (msg?.lead) hud.titre('File-moi le fromage', '', 2.8); },
    quitte(world) { for (const p of (world ?? monde)?.people.values() ?? []) { const m = p.h.membres; if (m) raz(m); p.h.root.scale.setScalar(1); p.h.root.position.y = 0; const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, r.y, 0); } vide(); hud.fin(); },
    place(p, dt, o, world) {
      suivre(world, dt); const j = x?.j.find((l) => l[0] === p.pid); if (!j || !p.goal) { o.visible = false; return { speed: 0 }; }
      let v = vus.get(p.pid); if (!v) vus.set(p.pid, v = { n: vus.size, x: p.goal.x, z: p.goal.z, geste: null, vite: 0, mange: 0, ventre: 0, splat: 9, gagne: 9, g: p.h.membres ? grimace(p) : null });
      v.j = j; v.mange = Math.max(v.mange, world.snap.p.find((q) => q[0] === p.pid)?.[7] ?? 0); v.splat += dt; v.gagne += dt; p.cheer = p.stun = false; o.visible = true; o.scale.setScalar(TAILLE); o.rotation.order = 'YXZ'; o.rotation.x = 0; const ax = v.x, az = v.z, e = j[1]; let gx = p.goal.x, gz = p.goal.z, face = p.ang, type = 2, visage = 0, vif = 20; v.geste = null;
      if (fin > 0.35) {
        vif = 99; face = 0; if (rang.includes(p.pid)) { const q = rang.indexOf(p.pid); gx = (q - (rang.length - 1) / 2) * 1.7; gz = 3.7; v.geste = 'repu'; } else { const l = x.j.map((q) => q[0]).filter((q) => !rang.includes(q)), q = l.indexOf(p.pid), n = l.length; gx = (q - (n - 1) / 2) * (n > 5 ? 1.6 : 1.9); if (n % 2 && q === (n - 1) / 2) gx = n === 1 ? 2.2 : gx + 0.9; gz = 1.7 - (q % 2) * 0.5; v.geste = 'cocon'; type = q % 3 ? 3 : 5; visage = 0.55; }
      } else if (e === TREMPE) { v.geste = 'trempe'; face = Math.atan2(-v.x, -v.z); } else if (e === FIL) { v.geste = 'tire'; face = Math.atan2(-v.x, -v.z); if (j[2] > 0.6) { type = 3; visage = j[2] * 0.8; } } else if (e === ASPIRE) { v.geste = 'aspire'; type = 2; visage = 0.95; face = Math.atan2(-v.x, -v.z); } else if (e === SONNE) { v.geste = 'sonne'; face = Math.atan2(-v.x, -v.z); } else if (e === COLLE) { v.geste = 'colle'; type = 3; visage = 0.7; } else if (v.gagne < 0.5) { type = 2; visage = 0.7 * (1 - v.gagne * 2); }
      const k = vif > 90 ? 1 : 1 - Math.exp(-dt * vif); v.x += (gx - v.x) * k; v.z += (gz - v.z) * k; v.g?.regle(type, borne(visage), temps + v.n, 0); o.position.set(v.x, 0.03, v.z); v.face = face; const vit = Math.hypot(v.x - ax, v.z - az) / Math.max(dt, 0.001); v.vite += (Math.min(9, vit) - v.vite) * Math.min(1, dt * 14); if (vif > 90 || e === FIL) o.rotation.y = face; return { air: false, speed: v.geste ? 0 : v.vite, face };
    },
    fx([kind, fx, fz, a, b], world) {
      const moi = mien(a), v = vus.get(a), tape = (k) => { world.shake = Math.max(world.shake, k); };
      if (kind === 'trempe') { if (moi) son('trempe'); jette(fx * 0.8, 1.1, fz * 0.8, 7, JAUNES, { force: 0.7, haut: 2.6, taille: 0.17, vie: 0.5 }); } else if (kind === 'fil') { if (moi) son('fil'); } else if (kind === 'aspire') { if (moi) son('aspire', borne(b / 9)); }
      else if (kind === 'miam') { if (v) { v.mange = Math.round((v.mange + b) * 10) / 10; v.gagne = 0; } if (moi) son('miam', Math.min(8, b)); const gros = b >= 6; dit(`+${metres(b)} m`, fx, 2.9, fz, moi || gros ? '#d9581f' : '#b88a2c', moi || gros, gros ? '#fff07a' : '#ffffff'); jette(fx, 1.4, fz, gros ? 14 : 5, JAUNES, { force: 0.9, haut: 3, taille: 0.15 }); }
      else if (kind === 'casse') { son('casse'); tape(moi ? 0.4 : 0.12); if (v) { v.splat = 0; } jette(fx, 1.5, fz, 18, JAUNES, { force: 1.3, haut: 3.6, taille: 0.22 }); dit(b ? 'Coupé !' : 'Splatch !', fx, 2.9, fz, '#d92f4f', moi || mien(b)); }
      else if (kind === 'colle') { son('colle'); dit('Collé !', fx, 2.9, fz, '#7a4fd0', moi); jette(fx, 1, fz, 8, JAUNES, { force: 0.8, haut: 2 }); } else if (kind === 'fin') { son('coucou'); son('fin'); if (vraie()) hud.titre('Plein la panse !', '', 3.6); } else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const w = large(); if (fin >= 0) return plan(entre(vue(), [0, 3.9, 6 + 5.2 * w, 0, 1.3, 1.5], (fin - 0.05) / 0.8));
      if (arrivee >= 0) return plan(entre([1.6 - arrivee * 0.7, 5.4, 9.4, 0, 1.5, 0], vue(), (arrivee - 1.5) / 1.6)); return plan(vue());
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; const fond = coule(x.t); D.anime(temps, fond, (fin >= 0 && fin < 2.6) || (x.t > K.DUREE - 10 && x.t < K.DUREE - 8.6)); D.marmotte.visible = true;
      const lots = [D.pains, D.splats, D.cocons, D.perles, D.anneaux, D.bulles, D.ventres, D.gouttes]; for (const m of lots) if (m !== D.gouttes) m.count = 0; let fort = 0;
      for (const [pid, v] of vus) {
        const p = people.get(pid); if (!p?.goal || !v.j) { D.sansFil(v.n); continue; } const c = COLORS[p.color], moi = mien(pid), e = v.j[1], T = v.j[2], sx = Math.sin(v.face), cz = Math.cos(v.face), final = fin > 0.35, gagnant = final && rang.includes(pid); if (v.geste && p.h.membres) GESTES[v.geste](p.h.membres, temps, v.n, v.vite);
        // Le ventre gonfle avec les mètres avalés
        const but = gagnant ? 1.42 : Math.min(1.15, 0.3 + v.mange * 0.019); v.ventre += (but - v.ventre) * Math.min(1, dt * 5); if (v.ventre > 0.28 && (!final || gagnant)) { const r = v.ventre * (1 + Math.max(0, 0.3 - v.gagne) * 0.8 + (gagnant ? Math.sin(temps * 7) * 0.03 : 0)), pen = v.geste === 'tire' ? 0.12 : 0; D.met(D.ventres, v.x + sx * (0.12 + r * 0.16 - pen), gagnant ? 0.8 : 0.84, v.z + cz * (0.12 + r * 0.16 - pen), 0, v.face, 0, r * 0.98, r * 0.92, r * 0.9, c); }
        if (final) { D.sansFil(v.n); if (!gagnant) { D.met(D.cocons, v.x, 0.02, v.z, 0, v.n, 0, 1.12, 1.12, 1.12); } else D.met(D.anneaux, v.x, 0.12, v.z, 0, 0, 0, 0.8, 1.3, 0.8, c); continue; }
        D.met(D.anneaux, v.x, 0.13, v.z, 0, 0, 0, 0.58, 1.3, 0.58, c); if (moi) D.met(D.anneaux, v.x, 0.12, v.z, 0, 0, 0, 1.0, 1.1, 1.0, '#ffffff');
        if (e === FIL) for (let i = 0; i < CRANS; i++) { const a = i / CRANS * PI * 2, on = i < T * CRANS; D.met(D.perles, v.x + Math.sin(a) * 0.81, 0.15, v.z - Math.cos(a) * 0.81, 0, 0, 0, on ? 0.25 : 0.12, undefined, undefined, on ? (T > 0.75 ? '#ff3b2f' : T > K.FIN_FIL ? '#ff9a2c' : '#5fd06a') : '#7a5a70'); } // tension du fil
        const d = Math.hypot(v.x, v.z) || 1; A.set(v.x / d * (K.RP - 0.35), 1.12, v.z / d * (K.RP - 0.35)); const av = v.geste === 'aspire' ? 0.42 : 0.86, main = v.geste === 'aspire' ? 1.42 : 1.22; B.set(v.x - v.x / d * av, main, v.z - v.z / d * av);
        if (e === FIL || e === ASPIRE) { if (e === ASPIRE) A.lerp(B, 1 - v.j[3]); const L = Math.hypot(B.x - A.x, B.z - A.z); D.fil(v.n, A, B, e === ASPIRE ? 0.25 : T, (1 - T) * Math.min(1.0, L * 0.16) * (1 + fond * 0.5), temps); if (moi) fort = Math.max(fort, e === FIL ? T : 0); if (T > 0.3 && Math.random() < dt * 5) { const u = 0.2 + Math.random() * 0.6; bout(A.x + (B.x - A.x) * u, 0.8, A.z + (B.z - A.z) * u, 0, 0, 0, 0.12, 0.7, 9, JAUNES[0]); } } else D.sansFil(v.n);
        if (e === LIBRE || e === TREMPE || e === FIL) { const pr = e === LIBRE ? 0.45 : 0.36; D.met(D.pains, v.x + sx * pr - cz * (e === LIBRE ? 0.42 : 0.1), e === LIBRE ? 1.0 : 1.2, v.z + cz * pr + sx * (e === LIBRE ? 0.42 : 0.1), e === LIBRE ? -0.5 : e === TREMPE ? 0.35 : 0, v.face, 0, 1.05); }
        if (v.splat < 1.9) { const k = Math.min(1, v.splat * 9), f = v.splat > 1.5 ? 1 - (v.splat - 1.5) / 0.4 : 1; D.met(D.splats, v.x + sx * 0.42, 1.66 - Math.max(0, v.splat - 0.6) * 0.25, v.z + cz * 0.42, -0.25, v.face, 0, (0.6 + k * 0.55) * f, undefined, undefined, '#ffd23a'); }
      }
      D.finFils(); if (fort > 0.5 && (grince -= dt) <= 0) { grince = 0.24 - fort * 0.12; son('grince', fort); }
      if (fin > 0.35 && Math.random() < dt * 30) bout((Math.random() - 0.5) * 11, 6, -1 + Math.random() * 5, 0, 0, 0, 0.2, 2.4, 2.6, CONFETTIS[Math.floor(Math.random() * 5)]);
      for (const e of D.gains) { e.vie = Math.max(0, e.vie - dt * 1.1); e.s.visible = e.vie > 0; if (!e.vie) continue; const k = 1 - e.vie, s = (e.moi ? 1.25 : 0.85) * (1 + Math.max(0, 0.2 - k) * 3) * Math.min(1, e.vie * 4); e.s.scale.set(s * 2.6, s, 1); e.s.position.set(e.x, e.y + k * 0.9, e.z); }
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.1) { q.y = 0.1; q.vy = Math.abs(q.vy) * 0.2; q.vx *= 0.5; q.vz *= 0.5; } D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, q.s * Math.min(1, q.t * 4), undefined, undefined, q.c); }
      D.montre(...lots);
    },
    // Texte sous le chrono : le total à battre.
    info() { if (!x || fin >= 0) return ''; const m = Math.max(0, ...[...vus.values()].map((v) => v.mange)); return m ? `En tête : ${metres(m)} m avalés` : 'Trempe, recule, aspire !'; },
    get arrive() { return arrivee >= 0; },
  };
}
