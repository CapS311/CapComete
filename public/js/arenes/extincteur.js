// Arène d'Extincteur Express : on secoue sur le toit, on vole le long de l'avenue, et le gagnant fait le tour de la Terre.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { EXT as K, SECOUER, PRET, VOL, APRES, FINALE, OBJETS, FEU, PANNEAU, HOTDOG, BUS, TAXI, charge, fin as finDe, places } from '/shared/extincteur.js';
import { loadPack, uN } from '../brume/paquet.js';
import { pastille } from './bousculade.js';
import { avenue, V, C, TAU, borne, doux, mix, hasard, MOUSSE, FEUX, FUMEE } from './extincteur/decor.js';
import { POSES } from './extincteur/corps.js';
import { ecran } from './extincteur/ecran.js';
import { sons, siffle, musique, silence } from './extincteur/sons.js';
import { finale } from './extincteur/finale.js';

const H = K.TOIT, GROS = 1.25, VIF = ['#ff5a7a', '#ffce3a', '#5cc9f0', '#8fe05a', '#c48aff', '#ff9a3a'].map((c) => C(c, 1.3));
// Ouverture : début de chaque plan, en secondes.
const Q = { GRIL: 3.2, FEU: 5.2, VIDE: 7.2, SECOUE: 8.9 };
let ville = null, pack = null, gags = null, decor = null;
export const loadExtincteur = async () => { if (!pack) { const [v, a, b] = await Promise.all([loadPack('avenue'), loadPack('extincteur'), loadPack('gags')]); ville = v; gags = b.filter((p) => p.name === 'satellite'); pack = a; } };
export const extincteurReady = () => !!pack;

export function buildExtincteur(renderer) {
  decor ??= avenue(ville, pack, gags, renderer); const D = decor, E = D.E, root = new THREE.Group(); root.add(D.root); const A = ecran();
  const vue = { eye: V(0, H + 5, 14), look: V(0, H + 1, -8), fov: 50, roulis: 0 }, vols = new Map(), prises = new Map(), anneaux = new Map(), bulles = [];
  let monde = null, x = null, vu = null, age = 0, T = 0, image = -1, arrivee = -1, rang = 0, phase = -1, t = 0, film = null, fige = null, foule = null;
  const gens = () => (x?.j ?? []).map((j) => monde?.people.get(j[0])).filter((p) => p?.goal), qui = (pid) => monde?.people.get(pid), css = (pid) => COLORS[(qui(pid)?.color ?? 0) % 8], nom = (pid) => qui(pid)?.name ?? '', mien = (pid) => !!monde?.mine?.has(pid);

  // ---------- Particules de mousse, de fumée et de confettis ----------
  const souffle = (p, v, n, taille = 0.3, vie = 0.8, cols = MOUSSE, large = 1) => { for (let i = 0; i < n && bulles.length < 420; i++) bulles.push({ x: p.x + (Math.random() - 0.5) * 0.3 * large, y: p.y + (Math.random() - 0.5) * 0.3 * large, z: p.z + (Math.random() - 0.5) * 0.3 * large, vx: v.x + (Math.random() - 0.5) * 3 * large, vy: v.y + (Math.random() - 0.5) * 3 * large, vz: v.z + (Math.random() - 0.5) * 3 * large, s: taille * (0.6 + Math.random() * 0.8), t: 0, d: vie * (0.7 + Math.random() * 0.6), c: cols[Math.floor(Math.random() * cols.length)] }); };
  const eclate = (p, n, force = 5, taille = 0.35, cols = MOUSSE, vie = 0.9) => { for (let i = 0; i < n && bulles.length < 420; i++) { const a = Math.random() * TAU, h = Math.random(), f = force * (0.4 + Math.random() * 0.8); bulles.push({ x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * f, vy: h * f, vz: Math.sin(a) * f, s: taille * (0.6 + Math.random() * 0.8), t: 0, d: vie * (0.7 + Math.random() * 0.6), c: cols[Math.floor(Math.random() * cols.length)] }); } };
  function bouillonner(dt) { for (let i = bulles.length - 1; i >= 0; i--) { const b = bulles[i]; b.t += dt / b.d; if (b.t >= 1) { bulles.splice(i, 1); continue; } const f = Math.exp(-dt * 2.2); b.vx *= f; b.vz *= f; b.vy = b.vy * f - 1.5 * dt; b.x += b.vx * dt; b.y = Math.max(0.05, b.y + b.vy * dt); b.z += b.vz * dt; E.boule(b.x, b.y, b.z, b.s * Math.sin(Math.min(1, b.t * 1.15 + 0.12) * Math.PI) ** 0.6, b.c); } }

  // ---------- Extincteurs ----------
  function prise(p) { // l'extincteur suit le corps du personnage
    let e = prises.get(p.pid); if (!e) { const g = new THREE.Group(); g.add(D.model('extincteur')); g.traverse((o) => { o.userData.partage = true; }); prises.set(p.pid, e = { g, k: 0, clic: -9, n: 0 }); }
    const m = p.h.membres; if (m && e.g.parent !== m.body) m.body.add(e.g); return e;
  }
  const chargeDe = (pid) => { const o = x?.o.find((q) => q[0] === pid); return o ? o[1] : charge(x?.j.find((q) => q[0] === pid)?.[1] ?? 0); };
  const gonfle = (e, c, plus = 0) => { const s = 1.05 + c * 0.75 + plus; e.g.scale.set(s * (1 + c * 0.12), s, s * (1 + c * 0.12)); };

  // ---------- Avancer le temps, une fois par image ----------
  function suivre(dt) {
    if (!monde || image === monde.time) return; image = monde.time; T += dt; age += dt; const neuf = monde.snap?.x; if (!neuf) return; if (neuf !== vu) { vu = neuf; x = neuf; age = 0; }
    if (fige?.x) x = { ...x, ...fige.x }; if (x.s !== phase) { entrer(x.s, phase); phase = x.s; t = 0; } t = fige?.t ?? Math.max(t + dt, x.T - x.d);
    const la = new Set(); for (const [pid, d, X, h, v, vx, vy, tv, sol, reste, glisse, choc, fini] of x.v) {
      la.add(pid); let s = vols.get(pid); if (!s) vols.set(pid, s = { d, x: X, h, sol: 0, choque: 9, spin: 0 }); const a = Math.min(age, 0.12), actif = x.s === VOL && !fini; Object.assign(s, { v, vx, vy, reste, glisse, choc, fini, T: tv + (actif ? a : 0) });
      if (x.s === PRET) { s.d = 0; s.x = X; s.h = H; s.v = 0; continue; }
      const vd = d + (actif ? v * a : 0), vh = sol || glisse || fini ? 0 : Math.max(0, h + vy * a - K.G * a * a / 2), vX = X + (actif ? vx * a : 0), k = 1 - Math.exp(-dt * 26);
      s.d += actif ? v * dt : 0; s.d += (vd - s.d) * k; s.h += (vh - s.h) * Math.min(1, k * 1.5); s.x += (vX - s.x) * k; s.sol = sol ? s.sol + dt : 0; s.choque += dt;
    }
    for (const pid of vols.keys()) if (!la.has(pid)) vols.delete(pid);
  }
  function entrer(s, avant) {
    if (avant === -1 && s !== SECOUER) return;
    if (s === PRET) { D.vider(); A.titre(); if (!x.e) { const [pid, c] = x.o[x.i]; A.titre(nom(pid), `Chargé à ${Math.round(c * 100)} %`); sons.grince(); } }
    if (s === VOL) A.titre();
    if (s === FINALE) { siffle(0); film?.debut(); }
  }
  const devant = () => { const l = [...vols].filter(([, s]) => !s.fini), a = l.filter(([pid]) => mien(pid)), c = a.length ? a : l.length ? l : [...vols]; const m = c.reduce((v, [, s]) => v + s.x / c.length, 0), ecart = Math.max(0, ...c.map(([, s]) => Math.abs(s.x - m))); return c.length ? c.reduce((o, [, s]) => { o.d += s.d / c.length; o.x += s.x / c.length; o.h += s.h / c.length; o.v += s.v / c.length; o.T = s.T; return o; }, { d: 0, x: 0, h: 0, v: 0, T: 0, ecart }) : null; };

  // ---------- Personnages ----------
  const poser = (p, X, y, z, ry, pose, taille = GROS, rx = 0) => { const o = p.h.root; o.visible = true; o.rotation.order = 'YXZ'; o.position.set(X, y, z); o.rotation.set(rx, ry, 0); o.scale.setScalar(taille); p.pose = p.h.membres ? pose : null; };
  function attendre(p, i) { // ceux qui ne volent pas regardent depuis le toit
    const n = gens().length, [X, z] = places(n)[i] ?? [0, 5]; poser(p, X + Math.sign(X || (i % 2 ? 1 : -1)) * 2.4, H, z + 2.6, Math.PI, POSES.regarde(prise(p).g, T, i, 0.5));
  }
  function jouer(p, dt) {
    const i = Math.max(0, x.j.findIndex((q) => q[0] === p.pid)), e = prise(p), s = vols.get(p.pid);
    if (x.s === FINALE) { film.place(p, i, e, poser); return; }
    if (arrivee >= 0) return ouvrir(p, i, e);
    if (x.s === SECOUER) {
      const n = x.j[i][1]; if (n > e.n) { e.clic = T; e.haut = !e.haut; } e.n = n; const but = e.haut ? 1 : 0; e.k += (but - e.k) * (1 - Math.exp(-dt * 34)); const c = charge(n), u = T - e.clic; gonfle(e, c, u < 0.12 ? 0.12 : 0);
      poser(p, p.goal.x, H, p.goal.z, Math.PI, POSES.secoue(e.g, T, e.k, c)); if (c > 0.25 && Math.random() < c * 7 * dt) souffle(V(p.goal.x + (Math.random() - 0.5) * 0.5, H + (e.haut ? 2.9 : 1.7), p.goal.z), V(0, 1.5, 0), 1, 0.12 + c * 0.12, 0.7); return;
    }
    if (!s) { e.n = 0; return attendre(p, i); } const c = chargeDe(p.pid);
    if (x.s === PRET) { // au bord du toit : demi-tour, grosse frayeur, explosion
      const D0 = x.e ? 1.2 : K.PRET, a = t, tour = doux(D0 - 1.75, D0 - 1.25, a), peur = doux(D0 - 1.2, D0, a); gonfle(e, c, peur * 0.2 + Math.sin(T * 50) * 0.06 * peur); poser(p, s.x, H + Math.sin(tour * Math.PI) * 0.5, x.e ? mix(p.goal.z, 0.9, doux(0, 0.7, a)) : mix(2.4, 0.9, doux(0, 1, a)), Math.PI * (1 - tour), POSES.porte(e.g, T, i, peur)); if (peur > 0.1 && Math.random() < peur * 34 * dt) souffle(V(s.x + (Math.random() - 0.5) * 0.4, H + 1.4, 1.6), V(0, 1, 2), 1, 0.16, 0.5); return;
    }
    gonfle(e, c * borne(1 - s.T / 6), 0); const z = -s.d;
    if (s.fini || x.s === APRES) return arreter(p, s, e, i);
    if (s.choc > 0) { const a = 0.55 - s.choc; s.spin += dt * 15; poser(p, s.x, s.h + 0.1, z, s.spin, POSES.crepe(e.g, T, a), GROS, a * 5); }
    else if (s.glisse) { s.spin += dt * s.v * 0.7; poser(p, s.x, 0, z, s.spin, POSES.assis(e.g, T)); if (Math.random() < 40 * dt) souffle(V(s.x, 0.2, z), V(0, 1.5, 0), 1, 0.3, 0.7); }
    else { s.spin = 0; poser(p, s.x, s.h, z, borne(s.vx * 0.05, -0.6, 0.6), s.sol ? POSES.tasse(e.g, T) : POSES.vole(e.g, T, s.v, borne(s.vy / 14, -1, 1))); p.h.root.rotation.z = -s.vx * 0.03; }
    const pousse = s.T < 1.3 ? 3 : s.jet > T ? 3 : 0; if (pousse) souffle(V(s.x, s.h + 1.1, z + 0.9), V(0, -6, 5), Math.floor(pousse * dt * 60 + Math.random()), 0.26, 0.5); else if (!s.glisse && Math.random() < 20 * dt) souffle(V(s.x, s.h + 1.2, z + 0.8), V(0, 0, 3), 1, 0.17, 0.5);
  }
  function arreter(p, s, e, i) { // où finit le vol : tête la première dans une benne, assis dans une fontaine, ou drapeau planté et révérence
    const a = x.s === APRES ? t : 0, g = finDe(s.d), z = -s.d; gonfle(e, 0); if (x.e) { poser(p, s.x, 0, z, 0, POSES.assis(e.g, T)); return; }
    if (g === 2) { poser(p, s.x, Math.sin(borne(a * 2.5) * Math.PI) * 0.5, z, 0, a < 0.4 ? POSES.assis(e.g, T) : s.d > (s.battre || 0) ? POSES.gagne(e.g, T) : POSES.salue(e.g, T)); return; }
    const k = borne((a - 0.15) / 0.6), but = z - 3.4, haut = Math.sin(k * Math.PI) * 3; if (k < 1) { poser(p, s.x, mix(0, g ? 0.5 : 1.7, k) + haut, mix(z, but, k), 0, POSES.crepe(e.g, T, a), GROS, g ? 0 : k * Math.PI * 1.02); return; }
    if (g === 0) poser(p, s.x, 3.3, but, 0, POSES.tete(e.g, T), GROS, Math.PI); else poser(p, s.x, 0.75, but, 0, POSES.assis(e.g, T));
  }

  // ---------- Ouverture ----------
  const rond = (i, n) => { const a = Math.PI + (i + 0.5) / n * TAU, r = n > 4 ? 2.5 : 2; return [Math.sin(a) * r, 7.6 + Math.cos(a) * r, a + Math.PI]; };
  function ouvrir(p, i, e) {
    const a = arrivee, n = x.j.length, [X, z, ry] = rond(i, n); gonfle(e, 0); if (a < Q.FEU) return poser(p, X, H, z, ry, POSES.tranquille(e.g, T, i));
    if (a < Q.VIDE) { const w = T * 2.6 + i * TAU / n, r = 3.4 + (i % 2) * 0.8; return poser(p, Math.sin(w) * r, H, 7.6 + Math.cos(w) * r, w + Math.PI / 2, POSES.affole(e.g, T, i)); }
    if (a < Q.SECOUE) { const k = doux(Q.VIDE, Q.VIDE + 0.25, a); return poser(p, X * 1.25, H + Math.sin(k * Math.PI) * 0.5, 7.6 + (z - 7.6) * 1.25, ry, POSES.porte(e.g, T, i, a > Q.VIDE + 0.8 ? 0.7 : 0)); }
    const k = doux(Q.SECOUE, Q.SECOUE + 1, a); poser(p, mix(X * 1.25, p.goal.x, k), H + Math.abs(Math.sin(k * 9)) * 0.25 * (1 - k), mix(7.6 + (z - 7.6) * 1.25, p.goal.z, k), mix(ry, Math.PI, k), POSES.porte(e.g, T, i));
  }
  const piste = [[0.1, () => { musique(0.25); sons.ascenseur(); }], [0.4, () => A.titre('Ça va pschitter', 'Un petit barbecue entre voisins…')], [2.2, () => sons.klaxon(0.5)], [Q.GRIL, () => A.titre()], [Q.FEU - 0.1, () => { sons.feu(); A.titre('Au feu !'); gens().forEach((_, i) => sons.cri(i, 0.7)); }], [Q.FEU + 1, () => sons.feu()], [Q.VIDE, () => { A.titre('Vite, les extincteurs !'); sons.tada(); }], [Q.VIDE + 0.9, () => { A.titre('Pfft…', '', true); sons.pfft(); for (const p of gens()) souffle(p.h.root.position.clone().setY(H + 1.3), V(0, 0.5, 0), 2, 0.12, 0.6); }], [Q.SECOUE, () => A.titre('Coincés ! Secouez-les !')], [K.ARRIVEE - 0.4, () => { A.titre(); musique(1); }]];
  const feu = (X, y, z, k) => { for (let i = 0; i < 34 * Math.min(1.4, k + 0.2); i++) { const u = (T * (1.1 + hasard(i) * 0.7) + hasard(i, 1)) % 1, w = hasard(i, 2) * TAU, r = 0.55 * (1 - u) * k * hasard(i, 3); E.flamme(X + Math.cos(w) * r * 1.5, y + u * 2.8 * k, z + Math.sin(w) * r * 1.5, 0.3 * k * (1 - u) + 0.03, 1.7, FEUX[Math.min(3, Math.floor(u * 4.5))]); } };
  const fumer = (X, y, z, k, n = 14) => { for (let i = 0; i < n; i++) { const u = (T * 0.35 + i / n) % 1; E.boule(X + Math.sin(i * 2 + T) * u * 0.8, y + u * 5 * k, z + u * 0.8, (0.12 + u * 0.5) * k * Math.min(1, (1 - u) * 3), FUMEE[i % 2]); } };

  // ---------- Caméra ----------
  const cadre = (eye, look, fov = 50, roulis = 0) => { vue.eye.copy(eye); vue.look.copy(look); vue.fov = fov; vue.roulis = roulis; }, entre = (a, b, k) => V().lerpVectors(a, b, k);
  const surToit = () => { const n = x.j.length, l = n > 4 ? 1 : 0; return [V(0, H + 4.7 + l * 0.9, 11.6 + l * 2.4), V(0, H + 0.6, -3)]; };
  function camera(dt) {
    if (arrivee >= 0) {
      const a = arrivee; if (a < Q.GRIL) { const k = a / Q.GRIL, e = k * k * (3 - 2 * k); return cadre(V(mix(-7, 6, e), mix(16, H + 5, e), mix(-190, -16, e)), V(0, mix(18, H + 0.5, e), 8), 52, Math.sin(k * 5) * 0.03); }
      if (a < Q.FEU) { const k = (a - Q.GRIL) / 2; return cadre(V(mix(-4.4, -2.2, k), H + 2.6, 7.6 - 6.6), V(0, H + 1.2, 7.6), 46); }
      if (a < Q.VIDE) { const k = (a - Q.FEU) / 2; return cadre(V(mix(6, 8, k), H + 5.4, -1.5), V(0, H + 1.6, 7.6), 48, 0.03); }
      if (a < Q.SECOUE) return cadre(V(0.6, H + 3.4, 0.6 - (x.j.length > 4 ? 1 : 0)), V(0, H + 0.9, 7.6), 46);
      const [eye, look] = surToit(), k = doux(Q.SECOUE, K.ARRIVEE - 0.3, a); return cadre(entre(V(9, H + 6, 12), eye, k), entre(V(0, H + 1, 5), look, k), 50);
    }
    if (x.s === SECOUER) { const c = Math.max(0, ...x.j.map((j) => charge(j[1]))), [eye, look] = surToit(); return cadre(eye, look, 50 - c * 3); }
    const o = devant(); if (!o) return;
    if (x.s === PRET) { const u = doux(0, 0.8, t), [eye, look] = surToit(), z = x.e ? 1 : u; return cadre(entre(eye, V(1.6 * (1 - u), H + 2.9, 6.4), x.e ? 0.3 : z), entre(look, V(0, H + 1.1, -4), z), 50 - doux(1.6, 3, t) * 6); }
    if (x.s === VOL) {
      const vite = borne(o.v / 50), k = 1 - Math.exp(-dt * 7), dir = V(o.x * 0.72, Math.max(3.7, o.h + 2.9), -o.d + 7.3 + vite * 1.5 + o.ecart * 0.9), but = V(o.x * 0.86, Math.max(1, o.h * 0.72 + 0.6), -o.d - 9);
      if (!foule) foule = { eye: vue.eye.clone(), look: vue.look.clone(), z: 0, d: o.d, f: 50 }; foule.eye.z -= o.d - foule.d; foule.look.z -= o.d - foule.d; foule.d = o.d; foule.eye.lerp(dir, k); foule.look.lerp(but, k); foule.f += (52 + vite * 14 - foule.f) * k; return cadre(foule.eye, foule.look, foule.f, (foule.roulis = mix(foule.roulis ?? 0, -(vols.values().next().value?.vx ?? 0) * 0.004, k)));
    }
    if (x.s === APRES) { const z = -o.d, k = doux(0, 0.9, t), e = foule ?? { eye: V(o.x, 4, z + 9), look: V(o.x, 1, z - 6), f: 55 }; return cadre(entre(e.eye, V(o.x * 0.8 + 3.2, 3.7, z + 6.6), k), entre(e.look, V(o.x, 1.4, z - 1.8), k), mix(e.f, 46, k)); }
  }

  // ---------- Atterrissage : l'anneau se referme sur la cible au moment d'appuyer ----------
  function viser() {
    let n = 0; if (x.s === VOL) for (const [pid, s] of vols) {
      if (s.fini || (x.e && !mien(pid) && [...vols.keys()].some(mien))) continue; const c = D.cibles[n++], z = -s.d, l = (s.vy + Math.sqrt(Math.max(0, s.vy * s.vy + 2 * K.G * s.h))) / K.G; c.ombre.visible = true; c.ombre.position.set(s.x, 0.09, z); c.ombre.scale.setScalar(borne(1.5 - s.h * 0.05, 0.4, 1.5));
      const on = !s.glisse && !s.choc && (l < 1.1 || s.sol); c.fixe.visible = c.bouge.visible = !!on; if (!on) continue; const d = s.sol ? 0 : l, X = borne(s.x + s.vx * d, -K.LARGE, K.LARGE), zz = z - s.v * d, pile = d <= K.PILE + 0.02, r = 1 + d * 3.4;
      c.fixe.position.set(X, 0.1, zz); c.bouge.position.set(X, 0.11, zz); c.fixe.scale.setScalar(1.15); c.bouge.scale.setScalar(r * 1.15); c.bouge.material.color.set(pile ? '#ffe23f' : css(pid)); c.fixe.material.color.set(d < K.TOT ? '#ffe23f' : '#ffffff'); c.bouge.material.opacity = 0.95;
    }
    for (; n < D.cibles.length; n++) { const c = D.cibles[n]; c.fixe.visible = c.bouge.visible = c.ombre.visible = false; }
  }
  function reperes() { // anneaux de couleur sur le toit, remplis selon la charge, et drapeaux plantés dans la rue
    for (const [i, p] of gens().entries()) { let a = anneaux.get(p.pid); if (!a) { a = pastille(css(p.pid)); a.userData.partage = false; root.add(a); anneaux.set(p.pid, a); } a.visible = arrivee < 0 && x.s === SECOUER; a.position.set(p.goal.x, H + 0.1, p.goal.z); a.scale.setScalar(1.15); const u = a.material.uniforms; u.full.value = charge(x.j[i][1]); u.mine.value = mien(p.pid) ? 1 : 0; u.bord.value = 0.75; }
    for (const f of D.fanions) f.g.visible = false; if (x.s !== FINALE || (film.t ?? 0) < 8.5) for (const [pid, d, X] of x.r) { const f = D.fanions[(qui(pid)?.color ?? 0) % 8], la = x.s === APRES && x.o[x.i]?.[0] === pid; f.g.visible = true; f.g.position.set(X - 2.9, 0, -d - 1.5); f.g.scale.setScalar(la ? 1.35 * doux(0.2, 0.55, t) + 0.001 : 1.35); }
    D.benne.visible = D.fontaine.visible = false; if (x.s === APRES && !x.e) for (const [, s] of vols) { const g = finDe(s.d), m = g ? D.fontaine : D.benne; if (g < 2) { m.visible = true; m.position.set(s.x, 0, -s.d - 3.4); const k = t > 0.75 ? Math.sin((t - 0.75) * 22) * 0.12 * Math.exp(-(t - 0.75) * 5) : 0; m.scale.set(1 + k * 0.5, 1 - k, 1 + k * 0.5); } }
  }
  function afficher() {
    const seul = x.s === VOL || x.s === APRES ? (x.e ? [...vols].find(([pid]) => mien(pid)) : [...vols][0]) : null, s = seul?.[1], record = Math.round(Math.max(0, ...x.r.filter((r) => r[0] !== seul?.[0]).map((r) => r[1])));
    A.vol(!!s && !(x.e && !mien(seul[0])), s?.d ?? 0, s ? s.v / K.VMAX : 0, s?.reste ?? 1, record); if (s) s.battre = record;
    A.ordre(!x.e && x.s >= PRET && x.s < FINALE ? x.o.map(([pid], i) => { const r = x.r.find((q) => q[0] === pid); return { nom: nom(pid), c: css(pid), la: i === x.i, m: r ? `${Math.round(r[1])} m` : '' }; }) : null);
  }

  film = finale({ D, E, A, vue, cadre, entre, souffle, eclate, feu, fumer, VIF, H, etat: () => ({ x, T, monde, gens, qui, nom, css }), t: () => t });
  const cacher = () => { for (const e of prises.values()) e.g.removeFromParent(); };

  const arena = {
    id: 'extincteur', root, modele: true, sansAnneau: true, mist: new THREE.Group(), cam: [0, H + 5, 14], vise: [0, H + 1, -8], fov: 50, recul: 1.15,
    ombre: 46, // ombres des immeubles sur la rue
    mood: { sun: '#ffe6c2', sunI: 3.9, expo: 0.96, dir: [27, 58, 34], sky: '#bcd0ea', ground: '#8a8278', hemi: 1.5, env: 0.3, fog: '#c3cfdb', near: 90, far: 420, top: '#3d78c2', low: '#d3dde6' },
    get arrive() { return arrivee >= 0; },
    reset(msg) { silence(); D.vider(); vols.clear(); bulles.length = 0; vu = null; x = msg?.snap?.x ?? null; phase = -1; t = 0; rang = 0; foule = null; fige = null; image = -1; arrivee = msg?.lead ? 0 : -1; for (const e of prises.values()) Object.assign(e, { n: 0, k: 0, clic: -9, haut: false }); film?.fin(); A.titre(); A.flash(0); musique(1); },
    quitte(world) { silence(); musique(1); A.fin(); cacher(); D.vider(); film.fin(); for (const p of world.people.values()) { const o = p.h.root, m = p.h.membres; o.rotation.order = 'XYZ'; o.rotation.set(0, 0, 0); o.scale.setScalar(1); p.pose = null; if (m) { m.body.position.set(0, 0, 0); m.body.scale.setScalar(1); m.lL.rotation.set(0, 0, 0); m.lR.rotation.set(0, 0, 0); } } for (const a of anneaux.values()) a.material.dispose(); },
    essai(o) { fige = o; }, // moment réglé à la main, pendant les essais : a pour l'ouverture, t et x pour le reste
    tient(p, dt) { suivre(dt); if (x) jouer(p, dt); else p.h.root.position.copy(p.goal); },
    film: () => vue,
    fx([kind, fx, fz, pid, b, c], world) {
      monde = world; const s = vols.get(pid), moi = mien(pid), fort = moi || !x?.e, at = V(fx, s?.h ?? 0, fz); if (kind === 'secoue') { sons.secoue(moi ? 1 : 0.16, charge(x?.j.find((j) => j[0] === pid)?.[1] ?? 0)); return true; }
      if (kind === 'boum') { foule = null; A.titre(); if (!x?.e || moi) { sons.boum(1); sons.cri(qui(pid)?.color ?? 0); world.shake = 0.9; A.mot('BOUM !', '#ffce3a'); } eclate(V(fx, H + 1.2, 0.8), x?.e ? 22 : 70, 9, 0.6, MOUSSE, 1.3); return true; }
      if (!fort) return true;
      if (kind === 'rebond') { sons.rebond(b); eclate(at.setY(0.15), [5, 9, 18][b], [2.5, 4, 6][b], 0.24, b === 2 ? VIF : MOUSSE, 0.6); if (b === 2) { A.mot(c > 1 ? `Parfait ×${c}` : 'Parfait !', '#ffe23f'); world.shake = 0.14; } else A.mot(b ? 'Bien !' : 'Raté…', b ? '#8fe8ff' : '#ff9a8a'); return true; }
      if (kind === 'bonus') { const o = OBJETS[b]; D.touches.set(c, { t: 0 }); if (b <= BUS) sons.klaxon(0.8); sons.boing(); A.mot(o.mot, '#8fe05a'); eclate(at.setY(o.haut), 14, 5, 0.22, VIF, 0.7); return true; }
      if (kind === 'choc') { const o = OBJETS[b]; D.touches.set(c, { t: 0, vol: true, v: (s?.v ?? 20) * 1.4, vx: (Math.random() - 0.5) * 12 }); if (s) s.choque = 0; if (b === PANNEAU || b === FEU) sons.bong(); else sons.choc(); if (b <= BUS) sons.klaxon(); if (b === HOTDOG) D.lancerSaucisses(fx, 1, fz); A.mot(o.mot, '#ff9a8a'); world.shake = 0.6; eclate(at.setY(at.y + 1), 16, 7, 0.3, [...VIF, ...MOUSSE], 0.7); return true; }
      if (kind === 'souffle') { sons.jet(1, 0.9); if (s) s.jet = T + 0.6; A.mot('Dernier souffle !', '#8fe8ff'); eclate(at.setY(at.y + 1), 26, 6, 0.4); world.shake = 0.3; return true; }
      if (kind === 'arret') { siffle(0); if (x?.e) return true; const g = finDe(b), r = Math.max(0, ...(x?.r ?? []).filter((q) => q[0] !== pid).map((q) => q[1])); A.titre(`${b} m`, b > r ? (r ? `${nom(pid)} passe en tête !` : nom(pid)) : ['Aux ordures…', 'Un petit bain ?', 'Pas mal, mais pas assez'][g], true); setTimeout(() => { if (g === 0) sons.benne(); else if (g === 1) sons.plouf(); else sons.tada(); if (g === 1) eclate(V(fx, 1, fz - 3.4), 34, 6, 0.3, [C('#8fe0ff'), C('#d8f6ff')], 0.9); }, 750); return true; }
      return true;
    },
    update(_, dt, people, world) {
      monde = world; suivre(dt); if (!x) return; uN.value = 0; if (fige) arrivee = fige.a ?? -1;
      if (arrivee >= 0) { arrivee += fige ? 0 : dt; while (rang < piste.length && piste[rang][0] <= arrivee) { const [q, f] = piste[rang++]; if (arrivee - q < 0.7 && gens().length) f(); } if (!fige && (arrivee >= K.ARRIVEE || x.T > 0)) { arrivee = -1; A.titre(); musique(1); } }
      D.mer.visible = D.espace.visible = false; for (const n of D.nuages) n.visible = false; D.toit.visible = D.bbq.visible = true; E.debut(world.camera.position);
      const o = devant(), scene = arrivee >= 0; D.bbq.position.set(scene ? 0 : -8.6, H, scene ? 7.6 : 5.2); D.bbq.visible = x.s !== FINALE;
      if (x.s === FINALE) film.jouer(t, dt); else {
        camera(dt); const z = vue.eye.z, d = o && x.s >= VOL ? o.d : 0; D.tronconner(scene ? 0 : Math.min(0, z)); D.circuler(x.g, scene ? Math.max(0, -z - 20) : d, x.s >= VOL ? (o?.T ?? 0) : T * 0.4 % 6, dt, 170, x.s === APRES || (x.s === VOL && !x.e && [...vols.values()].some((s) => s.glisse && s.v < 7)));
        const feuK = scene ? (arrivee < Q.FEU ? 0.22 + doux(Q.FEU - 0.7, Q.FEU, arrivee) * 0.9 : 1.5) : 0.7; if (vue.eye.z > -60) { feu(D.bbq.position.x, H + 1.3, D.bbq.position.z, feuK); if (feuK > 0.5) fumer(D.bbq.position.x, H + 2.6, D.bbq.position.z, 0.8, 8); }
        siffle(x.s === VOL && o ? borne(o.v / K.VMAX) * 0.8 : 0); if (x.s === VOL && o.v > 30 && !x.e) for (let i = 0; i < 12; i++) { const w = hasard(i) * TAU, r = 5 + hasard(i, 1) * 5, u = (T * 2.4 + hasard(i, 2)) % 1, q = V(o.x + Math.cos(w) * r, Math.max(0.6, o.h + 1 + Math.sin(w) * r * 0.7), -o.d - 26 + u * 36); E.trait(q, q.clone().setZ(q.z + 2.4), 0.022); }
      }
      viser(); reperes(); if (arrivee < 0) afficher(); else { A.vol(false); A.ordre(null); } D.bouger(dt, T); bouillonner(dt); E.fin(); if (world.panel === 'resultats') A.titre();
    },
  };
  return arena;
}
