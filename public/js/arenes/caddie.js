// Arène de Caddie qui rit : la descente du parking, vue de derrière le caddie (décor : caddie/decor.js et blender/caddie.py ; écran : caddie/ecran.js ; sons : caddie/sons.js).
import * as THREE from 'three';
import { ITEMS, SPACE_ITEMS } from '/shared/content.js';
import { CADDIE as K, PLOT, MAMIE, FLAQUE, DOS, piste, mamie, sol, xRayon, rayonDe } from '/shared/caddie.js';
import { loadPack, uN } from '../brume/paquet.js';
import { V, MAG, construire, pente } from './caddie/decor.js';
import { ecran } from './caddie/ecran.js';
import { son } from './caddie/sons.js';
import { grimace } from './moches/grimaces.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); };
const CONFETTIS = ['#ff5f95', '#ffd23f', '#29c4c9', '#8f6df0', '#ffffff'], MOUSSE = ['#ffffff', '#5fd0ff', '#c8f1ff'], CRIS = ['Malotru !', 'Chauffard !', 'Mon cabas !', 'Oh, le voyou !'], TAILLE = 1, FOND = 2.6, RECUL = 3.6; // FOND : mètres parcourus dans le rayon après le choc ; RECUL : où il ressort, en mètres devant la façade
// ---------- Gestes : assis dans le panier ----------
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); for (const g of [m.lL, m.lR]) { g.rotation.set(-1.42, 0, 0); g.scale.setScalar(1); } m.lL.rotation.z = -0.1; m.lR.rotation.z = 0.1; };
const GESTES = {
  tient: (m, T, u) => { raz(m); const w = Math.sin(T * 22) * 0.03; m.body.rotation.set(-0.06 + w, 0, borne(u * 0.05, -0.3, 0.3)); m.aL.rotation.set(-0.75 + w, 0, -0.62); m.aR.rotation.set(-0.75 - w, 0, 0.62); m.head.rotation.set(0.06, borne(-u * 0.06, -0.4, 0.4), 0); },
  crie: (m, T) => { raz(m); const w = Math.sin(T * 24) * 0.2; m.body.rotation.x = -0.2; m.aL.rotation.set(0, 0, -2.6 + w); m.aR.rotation.set(0, 0, 2.6 + w); m.head.rotation.set(-0.2, w * 0.4, 0); m.lL.rotation.x += w; m.lR.rotation.x -= w; },
  pied: (m, T, u, k, cote) => { GESTES.tient(m, T, u); const p = Math.sin(borne(k / 0.32) * PI), g = cote > 0 ? m.lR : m.lL; g.rotation.set(-1.42 + 0.2 * p, 0, 0.1 * cote + cote * p * 1.15); m.body.rotation.z = -cote * p * 0.28; m.head.rotation.set(0.3 * p, -cote * p * 0.5, 0); },
  joie: (m, T) => { raz(m); const w = Math.sin(T * 9); m.body.rotation.z = w * 0.09; m.aL.rotation.set(0, 0, -2.7 + w * 0.25); m.aR.rotation.set(0, 0, 2.7 + w * 0.25); m.head.rotation.x = -0.12; m.lL.rotation.x += w * 0.2; m.lR.rotation.x -= w * 0.2; },
  boude: (m, T) => { raz(m); const w = Math.sin(T * 3); m.body.rotation.x = 0.22; m.head.rotation.set(0.35, w * 0.22, 0); m.aL.rotation.set(-0.2, 0, -0.2); m.aR.rotation.set(-0.2, 0, 0.2); },
};
let pack = null, decor = null; const images = new Map();
// Les images des objets sont chargées avec le décor : les panneaux sont remplis dès l'ouverture.
export const loadCaddie = async () => {
  const T = new THREE.TextureLoader(); await Promise.all([...SPACE_ITEMS, 'tonnerre'].map(async (n) => { if (images.has(n)) return; const t = await T.loadAsync(`/icones/${n}.webp`).catch(() => new THREE.Texture()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; images.set(n, t); }));
  pack ??= await loadPack('caddie');
};
export const caddieReady = () => !!pack;

export function buildCaddie(renderer) {
  decor ??= construire(pack, renderer, images); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const bouts = [], vols = [], piles = [], touchees = new Map(), oiseaux = [], P = { pid: 0, x: 0, d: 0, y: 0, u: 0, v: 0, roule: 0, couine: 0, rz: 0, wz: 0, tombe: 0, geste: null, g: null }, ici = V(), qPente = new THREE.Quaternion(), qCap = new THREE.Quaternion(), quat = new THREE.Quaternion(), quat2 = new THREE.Quaternion(), e3 = new THREE.Euler(), siege = V(), ici2 = V();
  let x = null, image = -1, monde = null, temps = 0, T = 0, arrivee = -1, fin = -1, graine = null, route = [], sons = 0, parti = false, objet = null, choc = null;
  const vraie = () => monde?.panel !== 'essai';
  const bout = (px, py, pz, vx, vy, vz, s, t, p, c, bas = null) => { if (bouts.length < 380) bouts.push({ x: px, y: py, z: pz, vx, vy, vz, s, t, p, c, bas: bas ?? sol(-pz) + 0.06 }); };
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.2, haut = 3.4, vie = 0.7, poids = 13, vz = 0 } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3.2 * force; bout(px, py, pz, Math.cos(a) * f, (0.3 + Math.random()) * haut, Math.sin(a) * f + vz, taille * (0.5 + Math.random()), vie * (0.7 + Math.random() * 0.6), poids, cs[Math.floor(Math.random() * cs.length)]); } };
  const dit = (texte, px, py, pz, fond, encre) => { const e = D.gains.find((g) => g.vie > 0 && g.texte === texte) ?? D.gains.reduce((m, g) => (g.vie < m.vie ? g : m)); Object.assign(e, { vie: 1, texte, x: px, y: py - sol(P.d), dz: Math.min(-0.5, pz + P.d) }); // la bulle suit le caddie, sinon la caméra la traverse
    D.ecris(e, texte, fond, encre); };
  const range = () => { piles.length = 0; for (let i = 0; i < K.RAYONS; i++) for (let e = 0; e < 4; e++) for (let k = 0; k < 4 - e; k++) for (let p = 0; p < 2; p++) piles.push({ i, x: xRayon(i) + (k - (3 - e) / 2) * 0.55, y: D.bas + 0.02 + e * [0.58, 0.5, 0.56, 0.62, 0.5, 0.6][i], z: -MAG - 0.75 - p * 0.6, vx: 0, vy: 0, vz: 0, a: (e * 3 + k + p) % 3 * 0.25 - 0.25, b: 0, w: 0, vole: false, dans: 0 }); };
  const vide = () => { bouts.length = vols.length = oiseaux.length = 0; touchees.clear(); for (const g of D.gains) { g.s.visible = false; g.vie = 0; } for (const m of D.lots) m.count = 0; D.lotGagne.visible = D.rayon.visible = false; range(); };
  decor.vide = vide; range();

  function preparer(s) { // une nouvelle descente : la piste, les objets des panneaux, les pigeons
    graine = s.s; route = piste(graine); vide(); fin = -1; choc = null; objet = null; T = 0; parti = false; Object.assign(P, { x: 0, d: 0, y: 0, u: 0, v: 0, rz: 0, wz: 0, tombe: 0 });
    hud.objets(s.i); s.i.forEach((it, i) => { const m = D.panneaux[i].material; m.map = D.tex(it === 'rate' ? 'tonnerre' : it); m.needsUpdate = true; }); [30, 57, 88].forEach((d, n) => { for (let k = 0; k < 6; k++) oiseaux.push({ d: d + Math.sin(k * 2.4) * 1.3, x: (n % 2 ? 1 : -1) * 3 + Math.cos(k * 2.4) * 1.5, n: k * 1.7 + n, t: -1, g: n }); });
  }
  function suivre(world, dt) { // une fois par image : reprend l'état du serveur, et avance entre deux messages
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; if (s.s !== graine) preparer(s);
    if (arrivee >= 0) arrivee = x.t > 0 || arrivee > K.ARRIVEE + 0.05 ? -1 : arrivee + dt; if (x.g >= 0) fin = fin < 0 ? 0 : fin + dt;
    const p = [...world.people.values()].find((q) => q.goal); if (!p) return; P.pid = p.pid; const file = x.t > 0 && x.g < 0; if (file && !parti) { parti = true; hud.titre(); son('elan'); jette(0, 0.3, 0.8, 10, ['#ffffff', '#d9ddf2'], { haut: 1.6 }); }
    if (file) T += dt; T += (x.t - T) * (Math.abs(x.t - T) > 0.3 ? 1 : borne(dt * 6)); const k = borne(dt * 14), d = -p.goal.z; P.v = x.v; P.u += (x.u - P.u) * k;
    if (x.g < 0) { if (file) { P.d += P.v * dt; P.x += x.u * dt; } if (Math.abs(P.d - d) > 3) { P.d = d; P.x = p.goal.x; } P.d += (d - P.d) * borne(dt * 9); P.x += (p.goal.x - P.x) * k; P.y += (p.goal.y - P.y) * borne(dt * 26); }
    else { P.y += -P.y * borne(dt * 12); P.x += (xRayon(x.r) - P.x) * borne(dt * 5); P.d = K.L + FOND * (1 - Math.exp(-fin * 9)) - (FOND + RECUL) * doux((fin - 0.3) / 0.6); }
    P.wz += ((-P.u * 0.022 - P.rz) * 120 - P.wz * 10) * dt; P.rz = borne(P.rz + P.wz * dt, -0.35, 0.35); P.tombe = Math.max(0, P.tombe - dt * 3);
    if (file && x.h[2] < 0) { const f = borne(P.v / K.VMAX); if ((P.roule -= dt) <= 0) { P.roule = 0.13 - f * 0.05; son('roule', f); } if (x.k > K.COUP && (P.couine -= dt) <= 0) { P.couine = 0.42 - f * 0.18; son('couine', f); } }
    hud.cote(!vraie()); hud.montre(x.g < 0 && arrivee < 0 && P.d < 100); hud.face(x.g >= 0 ? x.r : rayonDe(P.x)); hud.roue(x.c, x.k < K.COUP, x.k / K.RECHARGE);
  }
  // Place du caddie : posé sur la pente, tourné vers sa route ; il pivote quand une mamie le cogne et fait un demi-tour dans le rayon.
  function placer() {
    ici.set(P.x, sol(P.d) + P.y, -P.d); const tremble = x.g < 0 && x.t > 0 && x.h[2] < 0 ? Math.sin(temps * 47) * 0.012 * P.v / 10 : 0, toupie = x.h[0] > 0 ? x.h[0] / K.SONNE * PI * 2 * Math.sign(x.u || 1) : x.h[1] > 0 ? Math.sin((K.GLISSE - x.h[1]) * 9) * 0.5 : 0, retour = fin >= 0 ? doux((fin - 0.3) / 0.55) * PI : 0;
    qPente.setFromEuler(e3.set(pente(P.d), 0, 0)); qCap.setFromEuler(e3.set((P.y > 0.1 ? -0.16 : 0) - P.tombe * 0.08, PI - Math.atan2(P.u, Math.max(6, P.v)) * (fin >= 0 ? 0 : 1) + toupie + retour, P.rz + tremble, 'YXZ')); quat.copy(qPente).multiply(qCap);
  }

  // ---------- Caméra : derrière le caddie, de plus en plus large avec la vitesse ----------
  const film = { eye: V(), look: V(), fov: 46 }, plan = (l, fov = 46) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); film.fov = fov; return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, Math.min(1.7, 1.6 / (monde?.camera.aspect ?? 1.6)));
  const suivi = () => { const w = large(), y = sol(P.d) + P.y * 0.35; return [P.x * 0.8, y + 4.1 * w, -P.d + 7.4 * w, P.x * 0.86, y + 0.2 + pente(P.d) * 6, -P.d - 7.5]; }, facade = (k) => { const w = large(); return [-4 + 8 * k, D.bas + 4.4, -K.L + 13.5 * w - k * 1.5, -1.6 + 3.2 * k, D.bas + 3.9, -MAG]; };

  return {
    id: 'caddie', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 46, cam: [0, 4.1, 7.4], vise: [0, 0.2, -7.5], ombre: 30,
    mood: { sun: '#fff0d2', sunI: 2.7, dir: [-12, 24, 12], sky: '#e6f0ff', ground: '#ffe6d2', hemi: 1.8, env: 0.35, expo: 0.84, bloom: 0, fog: '#cfe6ff', near: 95, far: 260, top: '#5fb0f5', low: '#d8efff' },
    reset(msg) { x = msg?.snap?.x ?? null; image = -1; graine = null; sons = 0; fin = -1; arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.montre(false); uN.value = 0; if (x) preparer(x); if (msg?.lead) hud.titre('Caddie qui rit', 'Vise le rayon de ton objet !', 2.3, true); },
    quitte(world) { P.g?.regle?.(2, 0, 0, 0); for (const p of (world ?? monde)?.people.values() ?? []) { p.h.root.scale.setScalar(1); const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, 0, 0); } vide(); hud.fin(); },
    place(p, dt, o, world) {
      suivre(world, dt); if (!x || p.pid !== P.pid || !p.goal) { o.visible = false; return { speed: 0 }; } if (P.qui !== p) { P.qui = p; P.g = p.h.membres ? grimace(p) : null; } placer(); p.cheer = p.stun = false; o.visible = true; o.scale.setScalar(TAILLE);
      siege.set(0, 0.74 - 0.5 * TAILLE + (fin > 0.7 && objet && objet !== 'rate' ? Math.abs(Math.sin(temps * 7)) * 0.12 : 0), -0.3).applyQuaternion(quat); o.position.copy(ici).add(siege); o.quaternion.copy(quat);
      const gagne = fin >= 0 && objet !== 'rate', rate = fin > 0.8 && objet === 'rate', peur = x.h[0] > 0 || x.h[2] >= 0 || (fin >= 0 && fin < 0.7); P.geste = rate ? GESTES.boude : peur ? GESTES.crie : gagne ? GESTES.joie : x.k < 0.32 ? GESTES.pied : arrivee >= 0 && arrivee < 3 ? GESTES.joie : GESTES.tient;
      const [type, vis] = rate ? [5, 0.7] : peur ? [3, 0.9] : gagne ? [2, 0] : x.k < 0.32 ? [1, 0.6] : [2, 0]; P.g?.regle(type, vis, temps, 0); return { air: false, speed: 0 };
    },
    fx([kind, fx, fz, a, b], world) {
      const y = sol(-fz), tape = (k) => { world.shake = Math.max(world.shake, k); };
      if (kind === 'pied') { son('pied'); dit('Clac !', fx + (x?.c ?? 1) * 1.6, y + 1.5, fz - 0.5, '#2f8f4c', '#ffffff'); jette(fx + (x?.c ?? 1) * 0.6, y + 0.3, fz - 1, 9, ['#ffd23f', '#fff3a0', '#ffffff'], { taille: 0.13, vie: 0.45, vz: -P.v }); }
      else if (kind === 'plot') { son('plot'); tape(0.16); vols.push({ x: fx, y: y + 0.3, z: fz, vx: (Math.random() - 0.5) * 7, vy: 6 + Math.random() * 3, vz: -b * 0.9 - Math.random() * 3, a: 0, w: 8 + Math.random() * 8, t: 2.6 }); }
      else if (kind === 'mamie') { son('mamie'); tape(0.35); touchees.set(a, temps); dit(CRIS[Math.floor(Math.random() * 4)], fx - b * 1.2, y + 2.5, fz, '#c2314f', '#fff07a'); jette(fx, y + 1.2, fz, 14, ['#ffd23f', '#ffffff', '#ff9f4a'], { taille: 0.17, vz: -4 }); }
      else if (kind === 'flaque') { son('flaque'); jette(fx, y + 0.2, fz, 20, MOUSSE, { force: 1.2, haut: 4, taille: 0.24, vz: -6 }); dit('Ça glisse !', P.x, y + 3.1, fz, '#2f7fc0', '#ffffff'); }
      else if (kind === 'dos') { son('dos'); tape(0.14); } else if (kind === 'retombe') { son('retombe'); tape(0.22); P.tombe = 1; jette(fx, y + 0.1, fz, 8, ['#ffffff', '#d9ddf2'], { haut: 1.5, vz: -P.v * 0.6 }); }
      else if (kind === 'bord') { son('bord'); tape(0.26); dit('Tuuut !', fx + a * 1.5, y + 2.6, fz - 1, '#d9581f', '#fff07a'); jette(fx + a * 0.7, y + 0.8, fz, 9, ['#ffd23f', '#ffffff'], { taille: 0.14, vz: -5 }); }
      else if (kind === 'choc') { son('choc'); tape(0.7); objet = b; choc = a; for (const o of piles) if (o.i === a) { o.vole = true; const e = o.x - fx; o.vx = e * 3.2 + (Math.random() - 0.5) * 3; o.vy = 3.5 + Math.random() * 6; o.vz = Math.random() < 0.6 ? 2 + Math.random() * 5.5 : -Math.random() * 3; o.w = (Math.random() - 0.5) * 16; } jette(fx, D.bas + 0.8, -MAG - 0.4, 30, ['#ffffff', '#ffe07a', '#ffb47a'], { force: 1.6, haut: 5, taille: 0.26 }); }
      else return false; return true;
    },
    film() {
      if (!x || !monde) return null;
      if (fin >= 0) { const w = large(), f = [xRayon(x.r) + 0.6, D.bas + 3.1, -K.L + RECUL + 7.6 * w, xRayon(x.r), D.bas + 1.7, -K.L + RECUL]; return plan(entre(suivi(), f, fin / 0.75), 46); }
      if (arrivee >= 0) return plan(arrivee < 2.3 ? facade(arrivee / 2.3) : entre(facade(1), suivi(), (arrivee - 2.3) / 1.7), 46); return plan(suivi(), 46 + borne((P.v - 5) / 10) * 9 * (x.t > 0 ? 1 : 0));
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; for (const m of D.lots) m.count = 0; placer(); if (P.geste && P.qui?.h.membres) P.geste(P.qui.h.membres, temps, P.u, x.k, x.c);
      if (arrivee >= 0.25 && sons < 1) { sons = 1; son('dingdong'); }
      if (x.g < 0 && x.t > 0 && Math.random() < dt * P.v) world.shake = Math.max(world.shake, 0.018);
      // Le caddie et ses roues ; la tordue est rouge et bat dans tous les sens
      D.repere(ici, quat); D.met2(D.caddies, 0, 0, 0); const droit = x.k < K.COUP; for (const a of [-1, 1]) for (const b of [-0.62, 0.66]) { const tordue = b < 0 && a === -x.c, bat = tordue && !droit && x.t > 0 && fin < 0; D.met2(D.roulettes, a * 0.42, 0.27, b, 0, bat ? Math.sin(temps * 38) * 0.7 - x.c * 0.5 : tordue && !droit ? -x.c * 0.7 : 0, tordue && !droit ? a * -0.45 : 0, tordue ? 1.5 : 1, undefined, undefined, tordue ? (droit ? '#7dffa0' : '#ff5a5a') : null); if (bat && Math.random() < dt * 26) { siege.set(a * 0.45, 0.1, b).applyQuaternion(quat).add(ici); bout(siege.x, siege.y, siege.z, x.c * 2 + (Math.random() - 0.5) * 2, 1.4 + Math.random() * 1.5, -P.v * 0.6, 0.1, 0.35, 9, Math.random() < 0.5 ? '#ffd23f' : '#ff9a3a'); } }
      // La piste
      const vu = new Set(x.o); let f = 0;
      route.forEach((o, i) => {
        const y = sol(o.d), p = pente(o.d); if (o.k === PLOT) { if (!vu.has(i)) D.met(D.plots, o.x, y, -o.d, p); } else if (o.k === FLAQUE) { const s = 1 + Math.sin(temps * 2 + i) * 0.02; D.met(D.flaques, o.x, y + 0.02, -o.d, p, i, 0, s); if (f++ % 3 === 0) D.met(D.bidons, o.x + (o.x > 0 ? 0.9 : -0.9), y + 0.17, -o.d + 0.7, p + PI / 2, 0.6, 0); } else if (o.k === DOS) D.met(D.dos, 0, y, -o.d, p);
        else {
          const [mx, sens] = mamie(o, T), t = touchees.has(i) ? temps - touchees.get(i) : 9, saute = t < 0.6 ? Math.sin(t / 0.6 * PI) * 0.9 : 0, face = t < 0.6 ? sens * PI / 2 + t / 0.6 * PI * 4 : t < 4 ? PI : sens * PI / 2, w = Math.sin(temps * 9 * o.v + i), l = D.mamies[i % 3], colere = t > 0.6 && t < 4 ? Math.sin(temps * 22) * 0.12 : 0, c = Math.cos(face), s = Math.sin(face), pt = (px, py, pz) => [mx + px * c + pz * s, y + saute + py, -o.d - px * s + pz * c];
          D.met(l, ...pt(0, Math.abs(w) * 0.05, 0), 0, face, w * 0.05 + colere, 1.12); for (const q of [-1, 1]) D.met(D.chaussons, ...pt(q * 0.16, Math.max(0, w * q) * 0.1, w * q * 0.2 * (t < 4 ? 0.2 : 1)), 0, face, 0, 1.12); D.met(D.cabas, ...pt(0.56, 0, -0.62), 0, face, 0, 1.05, undefined, undefined, ['#8f5fe0', '#ff7fa8', '#4fc8d8'][i % 3]);
        }
      });
      for (const o of oiseaux) { const y = sol(o.d); if (o.t < 0 && x.t > 0 && P.d > o.d - 7 && P.d < o.d + 3) { o.t = 0; if (o.n % 1.7 < 0.1 || !o.g) son('envol'); } if (o.t >= 0) o.t += dt; if (o.t > 3) continue; const e = Math.max(0, o.t), a = Math.cos(o.n), b = Math.sin(o.n); D.met(D.pigeons, o.x + a * e * 5, y + e * 5 + (o.t < 0 ? Math.max(0, Math.sin(temps * 6 + o.n * 3)) * 0.06 : 0), -o.d - 2 * e + b * e * 3, o.t >= 0 ? -0.4 : Math.max(0, Math.sin(temps * 3 + o.n)) * 0.7, o.t >= 0 ? a * 1.2 + PI : o.n * 2, o.t >= 0 ? Math.sin(temps * 40) * 0.5 : 0, 1.15); }
      for (let i = vols.length - 1; i >= 0; i--) { const o = vols[i]; if ((o.t -= dt) <= 0) { vols.splice(i, 1); continue; } o.vy -= 17 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.a += o.w * dt; const s = sol(-o.z) + 0.3; if (o.y < s) { o.y = s; o.vy = Math.abs(o.vy) * 0.45; o.vx *= 0.7; o.vz *= 0.75; o.w *= 0.7; } D.met(D.plots, o.x, o.y, o.z, o.a, o.a * 0.6, 0, Math.min(1, o.t * 3)); }
      // Rayons : piles de produits, qui explosent dans celui où on finit
      for (const o of piles) { if (o.vole) { o.vy -= 15 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.a += o.w * dt; o.b += o.w * 0.7 * dt; if (o.y < D.bas + 0.3) { o.y = D.bas + 0.3; if (o.vy < -2) o.vy *= -0.4; else o.vy = 0; o.vx *= 0.8; o.vz *= 0.8; o.w *= 0.6; } if (o.z < -MAG - 4.4) { o.z = -MAG - 4.4; o.vz = Math.abs(o.vz) * 0.5; } } if (!o.vole) D.met(D.produits[o.i], o.x, o.y, o.z, 0, o.a, 0, 1); else { quat2.setFromEuler(e3.set(o.b, o.a, 0, 'YXZ')); siege.set(0, -0.28, 0).applyQuaternion(quat2); D.repere(ici2.set(o.x, o.y, o.z).add(siege), quat2); D.met2(D.produits[o.i], 0, 0, 0); } }
      const face = rayonDe(P.x), proche = x.t > 0 && fin < 0 && P.d > 30; D.panneaux.forEach((m, i) => { const la = fin >= 0 ? i === x.r : proche && i === face; m.scale.setScalar(1 + (la ? 0.16 + Math.sin(temps * 11) * 0.08 : 0)); }); D.rayon.visible = proche; if (proche) { D.rayon.position.set(xRayon(face), D.bas + 5.3, -MAG + 0.36); D.rayon.scale.setScalar(1.28 + Math.sin(temps * 11) * 0.08); }
      if (proche && P.d > 70) { const k = 0.95 + Math.sin(temps * 9) * 0.08; D.met(D.anneaux, xRayon(face), D.bas + 0.08, -MAG + 1.2, 0, 0, 0, k, 1.4, k, '#ffe14a'); }
      if (arrivee >= 0 || P.d > 25) for (const s of [-1, 1]) D.gonflable(s * 10.6, D.bas, -MAG + 3.6, temps + s, s < 0 ? '#ff5f8f' : '#3fb8f0');
      // Arrivée : l'objet sort du tas, ou Petit Tonnerre
      if (fin >= 0) {
        if (fin > 0.7 && sons < 2) { sons = 2; son(objet === 'rate' ? 'rate' : 'gagne'); if (objet === 'rate') world.shake = Math.max(world.shake, 0.5); if (vraie()) hud.titre(objet === 'rate' ? 'Petit Tonnerre !' : ITEMS[objet]?.name ?? '', objet === 'rate' ? 'Rayon vide, rien pour toi' : '', 3, true); }
        const k = borne((fin - 0.7) / 0.35), gros = k <= 0 ? 0 : 1 + Math.sin(k * PI) * 0.35 - (1 - k) * 0.9, px = ici.x, py = D.bas + 0.3, pz = ici.z;
        if (objet !== 'rate') { const s = D.lotGagne; s.visible = gros > 0; if (s.material.map !== D.tex(objet)) { s.material.map = D.tex(objet); s.material.needsUpdate = true; } s.scale.setScalar(1.35 * gros); s.position.set(px, py + 2.95 + Math.sin(temps * 4) * 0.07, pz + 0.7); if (gros > 0) { D.rayon.visible = true; D.rayon.position.set(px, s.position.y, pz + 0.4); D.rayon.scale.setScalar(gros * (0.92 + Math.sin(temps * 6) * 0.05)); if (Math.random() < dt * 40) bout(px + (Math.random() - 0.5) * 5, py + 5, pz + Math.random() * 2, 0, 0, 0, 0.17, 1.8, 3, CONFETTIS[Math.floor(Math.random() * 5)], D.bas + 0.06); } }
        else if (gros > 0) { D.met(D.tonnerres, px, py + 2.15 + Math.sin(temps * 5) * 0.08, pz + 0.1, 0, Math.sin(temps * 2) * 0.2, Math.sin(temps * 24) * 0.03, 0.95 * gros); if (Math.sin(temps * 13) > 0 && fin < 2.4) for (const s of [-1, 0, 1]) D.met(D.eclairs, px + s * 0.55, py + 1.75 - Math.abs(s) * 0.15, pz + 0.65, 0, 0, s * 0.35, 1.3); if (Math.random() < dt * 22) bout(px + (Math.random() - 0.5) * 0.8, py + 1.2, pz + 0.4, (Math.random() - 0.5), 1.8, 0.3, 0.3, 0.8, -1, Math.random() < 0.5 ? '#6a6488' : '#8f88ac', D.bas); }
      }
      for (const e of D.gains) { e.vie = Math.max(0, e.vie - dt * 1.15); e.s.visible = e.vie > 0; if (!e.vie) continue; const k = 1 - e.vie, s = 0.85 * (1 + Math.max(0, 0.2 - k) * 3) * Math.min(1, e.vie * 4); e.s.scale.set(s * 3.25, s, 1); e.s.position.set(e.x, sol(P.d) + e.y + k * 0.7, -P.d + e.dz); }
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < q.bas) { q.y = q.bas; q.vy = Math.abs(q.vy) * 0.3; q.vx *= 0.5; q.vz *= 0.5; } D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, q.s * Math.min(1, q.t * 4), undefined, undefined, q.c); }
      D.montre(D.lots);
    },
    info() { return ''; },
    get arrive() { return arrivee >= 0; },
  };
}
