// Arène de Vent de face : la bande bronze sur le dos au bord de l'eau, et se crache dessus en comptant avec le vent.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { VENT as K, T_VOL, ZONES, TETE, H_BOUCHE, surCorps, bouche } from '/shared/vent.js';
import { loadPack, uN } from '../brume/paquet.js';
import { plage, V, C, TAU, borne, doux, mix, hasard, relief } from './vent/decor.js';
import { habiller, rendre, visage, POSES } from './vent/corps.js';
import { ecran } from './vent/ecran.js';
import { sons, vent as souffler, musique, silence } from './vent/sons.js';

const G = K.G, COUCHE = 0.235 * G, CAM = [0, 9.9, 10.9], VISE = [0, 0, 1], PRES = [0, 8.2, 9.3], VISE_PRES = [0, 0, 1.2];
// Scène d'ouverture : début de chaque plan, en secondes.
const Q = { VENTRES: 3, GORGE: 5.5, TIR: 6.7, PLOUF: 9.2, REVEIL: 9.7, JEU: 11.2 };
let pack = null, tenue = null, decor = null;
export const loadVent = async () => { if (!pack) { const [a, b] = await Promise.all([loadPack('vent'), loadPack('maillot')]); tenue = Object.fromEntries(b.map((p) => [p.name, p.geo])); pack = a; } };
export const ventReady = () => !!pack;

export function buildVent(renderer) {
  decor ??= plage(pack, renderer); const D = decor, root = new THREE.Group(); root.add(D.root); const A = ecran(), couleurs = COLORS.map(C), blanc = C('#ffffff'), pale = C('#e6fbff');
  const vue = { eye: V(...CAM), look: V(...VISE), fov: 42, roulis: 0 }, vol = new Map(), sable = [], eclats = [], vises = new Map();
  let monde = null, x = null, vu = null, T = 0, arrivee = -1, fin = -1, rang = 0, avant = 0, film = false, vent = [0, 0], vague = 1, cri = 4, rafale = false, fige = null;
  const gens = () => (x?.j ?? []).map((j) => monde?.people.get(j[0])).filter((p) => p?.goal), teinte = (pid) => couleurs[(monde?.people.get(pid)?.color ?? 0) % 8], css = (pid) => COLORS[(monde?.people.get(pid)?.color ?? 0) % 8], moi = (pid) => !!monde?.mine?.has(pid), nom = (pid) => monde?.people.get(pid)?.name ?? '';
  // Les deux vedettes de l'ouverture : celui qui crache, et son voisin le plus proche.
  const duo = () => { const l = gens(), a = l[0], b = l.slice(1).sort((p, q) => p.goal.distanceTo(a.goal) - q.goal.distanceTo(a.goal))[0]; return [a, b ?? a]; };
  const tete = (p) => V(p.goal.x, COUCHE + 0.12 * G, p.goal.z - 0.47 * G);
  const gicle = (at, n, f, vers = null) => { for (let i = 0; i < n && eclats.length < 110; i++) { const a = Math.random() * TAU, s = (0.6 + Math.random() * 2.2) * f; eclats.push({ p: at.clone(), v: V(Math.cos(a) * s + (vers?.x ?? 0), (1.2 + Math.random() * 2.6) * f, Math.sin(a) * s + (vers?.z ?? 0)), t: 0, r: (0.035 + Math.random() * 0.06) * (0.7 + f * 0.3) }); } };

  // ---------- Bave collée sur la peau ----------
  function tacher(p, lx, s, zone, gros = 1) {
    const m = p.h.membres, P = p.plage; if (!m || !P?.taches) return; const g = new THREE.Group(), t = zone === TETE, R = 0.345; let z;
    if (t) { const X = borne(lx, -0.24, 0.24), Y = borne(s - 1.42, -0.2, 0.22); z = Math.sqrt(Math.max(0.02, R * R - X * X - Y * Y)) - 0.005; g.position.set(X, Y, z); g.quaternion.setFromUnitVectors(V(0, 0, 1), V(X, Y, z).normalize()); m.head.add(g); } else { z = zone === 1 ? 0.225 : zone === 2 ? 0.2 - lx * lx * 1.4 : zone === 3 ? 0.08 : 0.1; g.position.set(lx, s, z); m.body.add(g); }
    const blobs = [[0, 0, 0.085, 0.035], [0.07, 0.03, 0.05, 0.026], [-0.06, 0.045, 0.045, 0.024], [0.01, -0.075, 0.05, 0.026], [-0.055, -0.05, 0.032, 0.02], [0.1, -0.05, 0.022, 0.016]].map(([a, b, r, h], i) => { const o = new THREE.Mesh(D.boule, D.bave); o.userData.partage = true; o.position.set(a, b, 0); o.scale.set(r, r, h); g.add(o); return { o, r, h, i }; });
    P.taches.push({ g, blobs, t: 0, gros: gros * (0.95 + Math.random() * 0.3), coule: t ? 1 : 0.4 }); if (P.taches.length > 6) P.taches.shift().g.removeFromParent();
  }
  const baver = (P, dt) => { for (const t of P.taches) { t.t += dt; const e = Math.min(1, t.t * 9), f = borne((9 - t.t) / 1.5); t.g.scale.setScalar(Math.max(0.001, t.gros * (e + Math.sin(Math.min(1, t.t * 5) * Math.PI) * 0.35) * f)); const k = borne(t.t / 4) * t.coule; for (const { o, r, i } of t.blobs) if (i === 1 || i === 3) { const s = i === 1 ? 1 : -0.4; o.position.x = (i === 1 ? 0.07 : 0.01) + s * k * 0.09; o.scale.x = r * (1 + k * 0.9); } } for (const t of P.taches.filter((q) => q.t > 9)) t.g.removeFromParent(); P.taches = P.taches.filter((q) => q.t <= 9); };

  // ---------- Les personnages ----------
  function jouer(p, dt) {
    const o = p.h.root, P = habiller(p, tenue), i = Math.max(0, x.j.findIndex((q) => q[0] === p.pid)), j = x.j[i]; if (P.simple) { o.position.copy(p.goal); return; }
    let debout = 0, leve = 1, joue = -1, pose; const [a, b] = arrivee >= 0 ? duo() : [], y0 = COUCHE;
    if (arrivee >= 0) {
      const t = arrivee, r = doux(Q.REVEIL + i * 0.06, Q.REVEIL + 0.35 + i * 0.06, t); leve = doux(Q.REVEIL + 0.7 + i * 0.05, Q.REVEIL + 1 + i * 0.05, t); pose = r > 0 ? POSES.sursaut(T, i, r * (1 - doux(Q.JEU, Q.JEU + 0.8, t)), Math.sign((p === b ? a : b).goal.x - p.goal.x) || 1) : POSES.bronze(T, i);
      if (p === a && t > Q.GORGE && t < Q.REVEIL) { joue = t < Q.TIR ? borne((t - Q.GORGE - 0.2) / 0.9) : t < Q.TIR + 0.2 ? -2 : -1; pose = POSES.vise(T, i, 0.3, joue, t - Q.TIR < 0 ? 9 : t - Q.TIR, 9, 9); } if (p === b && t > Q.PLOUF && t < Q.REVEIL + 0.3) pose = POSES.vise(T, i, 0, -1, 9, t - Q.PLOUF, 9); if (joue === -1 && r > 0.2 && r < 1) joue = -2;
    } else {
      let s = vises.get(p.pid); if (!s) vises.set(p.pid, s = { a: j[1], k: -1 }); let d = (j[1] - s.a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; s.a += d * borne(dt * 22); s.k = j[2] < 0 ? -1 : s.k < 0 ? j[2] : mix(s.k, j[2], borne(dt * 22));
      const tir = T - P.crache; joue = tir < 0.16 || T - P.tape < 0.3 ? -2 : s.k; pose = POSES.vise(T, i, s.a, s.k, tir, T - P.tape, T - P.rit);
      if (fin >= 0) { if (x.g.includes(p.pid)) { debout = doux(1.5, 1.95, fin); if (debout > 0.35) pose = POSES.gagne(T); joue = -1; } else if (x.g.length && fin > 1.5) pose = POSES.trempe(T, i); else pose = POSES.vise(T, i, Math.PI, -1, 9, 9, (fin * 0.8) % 1.1); }
    }
    o.visible = true; o.scale.setScalar(G); o.position.set(p.goal.x, mix(y0, 0.14 + Math.sin(debout * Math.PI) * 0.8, debout), p.goal.z + mix(0.95, 0.5, debout) * G); o.rotation.set(-Math.PI / 2 * (1 - debout), 0, 0); p.pose = pose; visage(P, leve, joue, T); baver(P, dt);
  }

  // ---------- Crachats, flaques et visée ----------
  function lancer(at, dir, r, c, traine) { // une goutte étirée dans le sens de sa course, suivie de plus petites
    const v = dir.length(), q = D.versDir(dir.x, dir.y, dir.z).clone(), e = 1 + Math.min(1.1, v * 0.07); D.put(D.gouttes, at.x, at.y, at.z, r, r, r * e, pale, q);
    for (let i = 1; i <= traine; i++) { const k = i * 0.035, s = r * (0.72 - i * 0.11); D.put(D.gouttes, at.x - dir.x * k + Math.sin(i * 5) * 0.03, at.y - (dir.y + K.GRAVITE * k * 0.5) * k, at.z - dir.z * k + Math.cos(i * 4) * 0.03, s, s, s * e, i % 2 ? c : pale, q); }
  }
  function crachats(dt) {
    const la = new Set(); if (arrivee < 0) for (const [id, pid, px, py, pz, vx, vy, vz] of x.b) {
      la.add(id); let g = vol.get(id); if (!g) vol.set(id, g = { p: V(px, py, pz), v: V(vx, vy, vz) }); else if (x !== vu) { g.v.set(vx, vy, vz); g.p.lerp(V(px, py, pz), 0.35); } g.v.x += vent[0] * K.SOUFFLE * dt; g.v.z += vent[1] * K.SOUFFLE * dt; g.v.y -= K.GRAVITE * dt; g.p.addScaledVector(g.v, dt);
      lancer(g.p, g.v, moi(pid) ? 0.17 : 0.15, teinte(pid), 4); const h = borne(g.p.y / 4.4); D.put(D.ombres, g.p.x, 0.16, g.p.z, 0.16 + h * 0.2, 1, 0.16 + h * 0.2, teinte(pid));
    }
    for (const id of vol.keys()) if (!la.has(id)) vol.delete(id);
    for (const e of eclats) { e.t += dt; e.v.y -= 9 * dt; e.v.x += vent[0] * 0.05 * dt; e.v.z += vent[1] * 0.05 * dt; e.p.addScaledVector(e.v, dt); if (e.p.y < 0.03) e.t = 9; const s = e.r * borne((0.9 - e.t) * 4); if (s > 0) D.put(D.gouttes, e.p.x, e.p.y, e.p.z, s, s, s, pale); } for (let i = eclats.length - 1; i >= 0; i--) if (eclats[i].t > 0.9) eclats.splice(i, 1);
    for (const f of sable) { f.t += dt; const e = Math.min(1, f.t * 8), s = e * borne((7 - f.t) / 1.5); for (let i = 0; i < 5; i++) { const w = i * 2.4 + f.x, d = i ? 0.17 : 0, r = (i ? 0.075 : 0.17) * s; D.put(D.flaques, f.x + Math.cos(w) * d, 0.035 + f.n * 0.0006, f.z + Math.sin(w) * d, r, 1, r, f.c); } } for (let i = sable.length - 1; i >= 0; i--) if (sable[i].t > 7) sable.splice(i, 1);
  }
  // Seulement pour les joueurs de cet écran : où tomberait le crachat s'il n'y avait pas de vent.
  function viser() {
    if (arrivee >= 0 || fin >= 0 || x.t >= K.DUREE) return; let n = 0;
    for (const [pid, , , r] of x.j) {
      const p = monde.people.get(pid), s = vises.get(pid); if (!moi(pid) || !p?.goal || !s) continue; const [bx, bz] = bouche(p.goal.x, p.goal.z), dx = Math.sin(s.a), dz = Math.cos(s.a), c = teinte(pid), k = Math.max(0, s.k), tire = s.k >= 0, max = 16;
      for (let i = 1; i <= max; i++) { const e = i / max, d = e * K.PORTEE, plein = tire && e <= k, g = plein ? 0.085 : 0.05; D.put(D.points, bx + dx * d, Math.max(0.2, 0.75 - d * 0.5), bz + dz * d, g, g, g, plein ? c : blanc); }
      if (tire) { for (let i = 1; i < 14; i++) { const u = i / 14, t = u * T_VOL, v = k * K.PORTEE / T_VOL; D.put(D.points, bx + dx * v * t, H_BOUCHE + K.VOL * t - K.GRAVITE * t * t / 2, bz + dz * v * t, 0.045, 0.045, 0.045, c); } }
      const a = D.anneaux[n++ % 8], d = tire ? k * K.PORTEE : 1.15; a.g.visible = true; a.g.position.set(bx + dx * d, 0.2, bz + dz * d); a.g.scale.setScalar(tire ? 0.95 + Math.sin(T * 16) * 0.05 : 0.5); a.a.material.color.copy(c); a.c.material.color.copy(c); a.a.material.opacity = tire ? 1 : 0.75 * (1 - r);
    }
  }

  // ---------- Ouverture et fin ----------
  const cadre = (eye, look, fov = 42, roulis = 0) => { vue.eye.copy(eye); vue.look.copy(look); vue.fov = fov; vue.roulis = roulis; }, entre = (a, b, k) => V(0, 0, 0).lerpVectors(a, b, k);
  function trajet(k) { const [a, b] = duo(), p = tete(a).setY(H_BOUCHE + 0.1), q = tete(b).setY(0.95), e = k < 0.45 ? 0 : ((k - 0.45) / 0.55) ** 1.6; return V(mix(p.x, q.x, e), mix(p.y, q.y, k) + Math.sin(k * Math.PI) * 6.2, mix(p.z, q.z, e)); }
  const piste = [[0, () => { musique(0.2); sons.vague(1.3); sons.guitare(); }], [0.4, () => A.titre('Vent de face', 'Une après-midi bien tranquille…')], [1.7, () => sons.mouette(1.4)], [2.9, () => A.titre()], [3.3, () => sons.ronfle()], [4.2, () => sons.vague()], [4.8, () => sons.ronfle()], [Q.GORGE + 0.15, () => sons.racle()], [Q.TIR, () => { sons.crache(1.4); const [a] = duo(); gicle(tete(a).setY(1.1), 5, 0.6); }], [Q.TIR + 0.95, () => { sons.rafale(); A.titre('Oh oh.', '', true); }], [Q.PLOUF, () => { const [, b] = duo(); A.titre('Splatch !'); sons.splat(1.5); gicle(tete(b).setY(1), 22, 1.1); if (b.plage) tacher(b, 0.02, 1.44, TETE, 1.7); if (monde) monde.shake = 0.3; }], [Q.REVEIL + 0.05, () => gens().forEach((_, i) => sons.hein(i))], [Q.REVEIL + 0.75, () => { A.titre('C’est la guerre !'); sons.guerre(); }], [Q.JEU + 0.7, () => { A.titre(); musique(1); }]];
  function camera(dt) {
    film = false;
    if (arrivee >= 0) {
      const t = arrivee, l = gens(); if (!l.length) return; film = true; const [a, b] = duo(), bord = Math.max(...l.map((p) => Math.abs(p.goal.x))), za = Math.max(...l.map((p) => p.goal.z));
      if (t < Q.VENTRES) { const k = t / Q.VENTRES; return cadre(V(mix(-11, -4.5, k), mix(1.3, 2.3, k), mix(10.5, 9.4, k)), V(mix(2, 1, k), mix(1.6, 0.9, k), -4), 46); }
      if (t < Q.GORGE) { const k = (t - Q.VENTRES) / (Q.GORGE - Q.VENTRES), X = mix(-bord - 0.8, bord + 0.2, k); return cadre(V(X - 0.6, 2.5, za + 3.1), V(X + 0.7, 0.45, za - 0.4), 40, 0.03); }
      const h = tete(a); if (t < Q.TIR) { const k = doux(Q.GORGE, Q.TIR, t); return cadre(V(h.x + 1.3 - k * 0.3, mix(2.9, 2.5, k), h.z + mix(2.6, 1.9, k)), V(h.x, 0.6, h.z), 38, -0.04); }
      if (t < Q.PLOUF) { const k = (t - Q.TIR) / (Q.PLOUF - Q.TIR), g = trajet(k), u = doux(0.55, 1, k); return cadre(entre(V(g.x + 1.2, g.y + 0.6, g.z + 5), V(g.x + 0.8, g.y + 2.2, g.z + 3.6), u), V(g.x, g.y - u * 0.6, g.z), 46, Math.sin(k * 9) * 0.03); }
      const c = tete(b); if (t < Q.REVEIL + 0.1) { const k = (t - Q.PLOUF) / 0.6; return cadre(V(c.x + 0.5, 2.6, c.z + 2.5 - k * 0.15), V(c.x, 0.65, c.z), 38, 0.04); }
      const e = doux(Q.JEU - 0.1, K.ARRIVEE - 0.2, t); return cadre(entre(V(0, 5, za + 7.2), V(...arena.cam), e), entre(V(0, 0.4, -0.4), V(...arena.vise), e), 42);
    }
    if (fin >= 1.45 && x.g.length === 1) { // un seul vainqueur : on va le voir ; à égalité, la vue d’ensemble les montre tous
      film = true; const g = monde.people.get(x.g[0]); if (!g?.goal) { film = false; return; }
      const k = doux(1.45, K.FIN, fin); cadre(V(g.goal.x + mix(-1.6, 1.2, k), 2.4, g.goal.z + mix(7.2, 6.2, k)), V(g.goal.x, 1.6, g.goal.z), 42);
    }
  }
  const finir = () => { fin = -1; A.titre(); };

  const arena = {
    id: 'vent', root, modele: true, sansAnneau: true, mist: new THREE.Group(), cam: CAM, vise: VISE, fov: 42, recul: 1.12,
    mood: { sun: '#fff0cf', sunI: 3, sky: '#e8f6ff', ground: '#ffd9a8', hemi: 1.9, env: 0.26, fog: '#bfe8ff', near: 90, far: 330, top: '#4aa8ff', low: '#d4f2ff' },
    get arrive() { return arrivee >= 0; },
    reset(msg) { silence(); vol.clear(); sable.length = eclats.length = 0; vises.clear(); finir(); vu = null; x = msg?.snap?.x ?? null; rang = 0; avant = 0; rafale = false; fige = null; arrivee = msg?.lead ? 0 : -1; if (monde) for (const p of monde.people.values()) if (p.plage?.taches) { for (const t of p.plage.taches) t.g.removeFromParent(); p.plage.taches = []; p.plage.crache = p.plage.tape = p.plage.rit = -9; } musique(1); },
    quitte(world) { silence(); musique(1); A.fin(); for (const p of world.people.values()) rendre(p); for (const d of D.draps) d.visible = false; },
    essai(o) { fige = o; }, // moment réglé à la main, pendant les essais : a pour l'ouverture, f pour la fin
    tient(p, dt) { if (x) jouer(p, dt); },
    film: () => (film ? vue : null),
    fx([kind, fx, fz, a, b, zone, points], world) {
      monde = world; const p = world.people.get(a), P = p?.plage, mien = moi(a);
      if (kind === 'crache') { if (P) P.crache = T; sons.crache(mien ? 1 : 0.35); gicle(V(fx, H_BOUCHE + 0.1, fz), 3, 0.5); return true; }
      if (kind === 'touche' || kind === 'soi') {
        const v = world.people.get(b), t = zone === TETE; if (v?.goal && v.plage) { v.plage.tape = T; const [lx, s] = surCorps(v.goal.x, v.goal.z, fx, fz); tacher(v, lx, s, zone, t ? 1.35 : 1.1); } if (P && kind === 'touche') P.rit = T;
        const at = V(fx, 0.95, fz), fort = mien || moi(b); gicle(at, t ? 16 : 9, t ? 1 : 0.75); sons.splat(fort ? 1 : 0.45); if (fort) world.shake = Math.max(world.shake, t ? 0.28 : 0.1);
        if (mien) { if (kind === 'soi') sons.soi(); else if (t) sons.tete(); else sons.points(); } const [sx, sy] = world.project(V(fx, 1.5, fz));
        A.points(sx, sy, kind === 'soi' ? `Retour à l’envoyeur ${points ? '−1' : '0'}` : t ? `Tête ! +${points}` : `${ZONES[zone].nom} +${points}`, css(a), mien || t); return true;
      }
      if (kind === 'sable') { const [c, s] = [teinte(a).clone().lerp(blanc, 0.25), relief(fx, fz)]; if (s > -0.3) sable.push({ x: fx, z: fz, t: 0, c, n: sable.length % 40 }); if (sable.length > 38) sable.shift(); gicle(V(fx, 0.1, fz), 4, 0.5); sons.sable(mien ? 1 : 0.4); return true; }
      if (kind === 'fini') { sons.fin(); musique(0.25, 0.3); A.titre('Terminé !', 'On compte les points'); return true; }
      return false;
    },
    update(nouveau, dt, people, world) {
      monde = world; x = nouveau; arena.cam = x.j.length <= 4 ? PRES : CAM; arena.vise = x.j.length <= 4 ? VISE_PRES : VISE; const now = performance.now(), vrai = avant ? Math.min(1, (now - avant) / 1000) : dt; avant = now; T += dt; uN.value = 0;
      if (fige) { x = { ...x, ...fige.x }; arrivee = fige.a ?? -1; fin = fige.f ?? -1; }
      if (arrivee >= 0) { arrivee += vrai; while (rang < piste.length && piste[rang][0] <= arrivee) { const [t, f] = piste[rang++]; if (arrivee - t < 0.7 && gens().length) f(); } if (!fige && (arrivee >= K.ARRIVEE || x.t > 0)) { arrivee = -1; A.titre(); musique(1); for (const p of people.values()) if (p.plage) p.plage.tape = p.plage.crache = p.plage.rit = -9; } }
      if (x.f) { const f0 = fin; fin = fin < 0 ? 0 : fin + vrai; if (f0 < 1.5 && fin >= 1.5) { const n = monde.people.get(x.g[0])?.score ?? 0; if (x.g.length) A.titre(x.g.length > 1 ? 'Égalité !' : `${nom(x.g[0])} gagne !`, `${x.g.length > 1 ? `${x.g.map(nom).join(', ')} : ` : ''}${n} point${n > 1 ? 's' : ''}`); else A.titre('Match nul !', 'Personne n’a marqué'); sons.victoire(); sons.rire(3); musique(0.6); } } else if (fin >= 0) { finir(); musique(1); }
      // Vent affiché : dans l'ouverture il se lève juste après le tir.
      const scene = arrivee >= 0; if (scene) { const [a, b] = gens().length ? duo() : [], k = 5 + 45 * doux(Q.TIR + 0.7, Q.TIR + 1.1, arrivee) * (1 - doux(Q.REVEIL, Q.JEU, arrivee)), d = a && b !== a ? b.goal.clone().sub(a.goal).normalize() : V(1, 0, 0); vent = [d.x * k, d.z * k]; } else vent = [mix(vent[0], x.v[0], borne(dt * 12)), mix(vent[1], x.v[1], borne(dt * 12))];
      const kmh = Math.hypot(...vent), r = kmh > 40; if (r && !rafale && !scene) sons.rafale(); rafale = r; souffler(kmh); A.scene(scene || fin >= 0); if (!scene) A.vent(vent, x.n, x.c, x.r, K.ANNONCE);
      if ((vague -= vrai) < 0) { vague = 5 + Math.random() * 2; sons.vague(0.8); } if ((cri -= vrai) < 0) { cri = 9 + Math.random() * 8; sons.mouette(0.7); }
      D.debut(); D.vit(dt, vent[0], vent[1]); for (const d of D.draps) d.visible = false; for (const p of gens()) { const d = D.draps[p.color % 8]; d.visible = true; d.position.set(p.goal.x, 0.02, p.goal.z); p.alive = 1; }
      if (scene && arrivee > Q.TIR && arrivee < Q.PLOUF && gens().length) { const k = (arrivee - Q.TIR) / (Q.PLOUF - Q.TIR), g = trajet(k); lancer(g, trajet(Math.min(1, k + 0.02)).sub(g).multiplyScalar(20), 0.17, pale, 4); }
      if (world.panel === 'resultats') A.titre(); // le tableau des résultats prend la place du titre
      crachats(dt); viser(); camera(dt); D.fin(); vu = x;
    },
  };
  return arena;
}
