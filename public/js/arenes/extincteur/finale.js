// La grande fin d'Extincteur Express : il en restait un peu dans l'extincteur du gagnant. Tout dépend du temps écoulé, sauf les sons et les titres.
import * as THREE from 'three';
import { EXT as K, places } from '/shared/extincteur.js';
import { V, C, TAU, borne, doux, mix, hasard, MOUSSE, FEUX, MER, ESPACE } from './decor.js';
import { POSES } from './corps.js';
import { sons, siffle, musique } from './sons.js';

// Début de chaque plan, en secondes : arrêt, gonflage, départ dans la rue, montée, mer, espace, retour, ralenti, choc, sacre.
const P = { GONFLE: 3.2, FUSEE: 5.6, MONTE: 8.9, MER: 11.4, ESPACE: 14.6, RETOUR: 20.8, LENT: 23, CHOC: 25.2, SACRE: 27.2 };
// Montage court : [durée à l'écran, début, fin] de chaque extrait gardé. La mer, l'espace et le ralenti ne sont plus montrés.
const MONTAGE = [[1.8, 0, 1.8], [0.9, 4.2, P.FUSEE], [1.3, P.FUSEE, 7.2], [0.9, 24.2, P.CHOC], [1, P.CHOC, 26.3], [99, P.SACRE, P.SACRE + 99]];
const extrait = (t) => { for (const [d, a, b] of MONTAGE) { if (t < d) return a + (b - a) * Math.max(0, t) / d; t -= d; } return P.SACRE; };
const HAUT = V(0, 1, 0);

export function finale({ D, E, A, cadre, entre, eclate, VIF, H, etat, t: temps }) {
  let rang = 0, avant = -1, ext = null, g = null, d0 = 0, x0 = 0; const film = { t: 0 }, rotation = new THREE.Quaternion(), tmp = V();
  const tour = (k) => { const a = -0.5 + k * TAU * 1.12, r = 14.5 + Math.sin(k * Math.PI) * 1.5; return V(Math.sin(a) * r, Math.sin(a * 1.0 + 0.6) * 5.2, Math.cos(a) * r).add(ESPACE); };
  const ruee = (a) => -d0 - 6 * a - 24 * a * a; // course dans la rue : place en z
  const spirale = (k) => { const w = -2.4 + k * TAU * 1.35; return V(Math.sin(w) * 9.5, mix(4, 34, k), Math.cos(w) * 9.5).add(MER); };
  const retour = (k) => V(mix(70, 0, k), mix(210, H + 1, k ** 1.15), mix(-330, 7, k)); // de l'espace vers le toit
  const lent = (a) => (a < P.LENT ? doux(P.RETOUR, P.LENT, a) * 0 + (a - P.RETOUR) / (P.LENT - P.RETOUR) * 0.86 : 0.86 + (a - P.LENT) / (P.CHOC - P.LENT) * 0.14);
  // Place du gagnant à l'instant a, et sens de sa course.
  function ou(a) {
    if (a < P.FUSEE) return V(x0, 0, -d0); if (a < P.MONTE) return V(x0 * (1 - doux(P.FUSEE, P.FUSEE + 1, a)), 1.6 + Math.sin(a * 5) * 0.4, ruee(a - P.FUSEE)); if (a < P.MER) { const u = a - P.MONTE; return V(Math.sin(u * 3) * 3, 3 + 14 * u + 13 * u * u, ruee(P.MONTE - P.FUSEE) - 6 - u * 8); }
    if (a < P.ESPACE) return spirale(borne((a - P.MER - 0.3) / 2.7)); if (a < P.RETOUR) return tour(borne((a - P.ESPACE) / (P.RETOUR - P.ESPACE))); if (a < P.CHOC) return retour(borne(lent(a))); return V(0, H, 7);
  }
  const cours = (a) => ou(a + 0.02).sub(ou(a - 0.02)).normalize();
  const piste = [
    [0.1, () => { musique(0.2); A.titre(g ? `${etat().nom(g.pid)} va le plus loin !` : 'Terminé !', `${Math.round(d0)} m`, true); sons.tada(); }], [2.2, () => { A.titre('Il en reste un peu ?', '', true); sons.pfft(); }], [P.GONFLE, () => { A.titre(); sons.grince(); }], [P.GONFLE + 1, () => { A.titre('Oh non…', '', true); sons.grince(); }],
    [P.FUSEE, () => { A.titre(); sons.boum(1.2); sons.cri(3); etat().monde.shake = 1.4; }], [P.FUSEE + 0.5, () => { sons.klaxon(); sons.jet(1, 1.2); }], [P.FUSEE + 1.5, () => sons.klaxon(0.8)], [P.MONTE, () => { sons.jet(1, 2.4); sons.cri(5); }], [P.MER, () => { A.titre('Bonjour, madame !', '', true); sons.jet(1, 3); }], [P.ESPACE, () => { A.titre('Tour du monde offert'); sons.choeur(5.5); }], [P.ESPACE + 2.4, () => A.titre()],
    [P.RETOUR, () => { sons.chute(2.4); }], [P.LENT, () => { A.titre('Attention à la tête…', '', true); sons.cri(1, 0.7); sons.cri(4, 0.7); }], [P.CHOC, () => { A.titre(); sons.boum(1.4); sons.jet(1, 2); etat().monde.shake = 2; }], [P.CHOC + 0.7, () => sons.plouf()], [P.SACRE + 0.5, () => { const { x, nom } = etat(); A.titre(x.w.length > 1 ? 'Égalité !' : `${nom(x.w[0])} gagne !`, `${Math.round(d0)} m`, true); sons.victoire(); sons.rire(); musique(1); }],
  ];
  // Sillage de mousse le long d'une trajectoire.
  const sillage = (voie, k, n, pas, s, gros = 1) => { for (let i = 0; i < n; i++) { const u = k - i * pas; if (u < 0) break; const p = voie(u), e = i / n; E.boule(p.x + (hasard(i) - 0.5) * s * (1 + e * 2), p.y + (hasard(i, 1) - 0.5) * s * (1 + e * 2), p.z + (hasard(i, 2) - 0.5) * s * (1 + e * 2), s * (0.5 + e * gros) * Math.min(1, (1 - e) * 5), MOUSSE[i % 3]); } };
  const tas = (X, y, z, r, n, k, graine = 0) => { for (let i = 0; i < n; i++) { const w = i * 2.4, l = Math.sqrt((i + 0.5) / n) * r, b = Math.sqrt(Math.max(0, 1 - (l / r) ** 2)); E.boule(X + Math.cos(w) * l, y + b * r * 0.26 * k + Math.sin(etat().T * 1.5 + i) * 0.04, z + Math.sin(w) * l, r * 0.2 * k * (0.8 + hasard(i + graine) * 0.6), MOUSSE[i % 3]); } };
  const confettis = (c, a, n = 150, r = 13) => { for (let i = 0; i < n; i++) { const u = (a * 0.16 * (0.8 + hasard(i, 5) * 0.5) + hasard(i, 1)) % 1; if (a * 0.4 < hasard(i, 1) * 0.3) continue; E.flamme(c.x + (hasard(i, 2) - 0.5) * r * 2 + Math.sin(a * 2 + i) * 0.5, c.y + 9 - u * 10, c.z + (hasard(i, 3) - 0.5) * r, 0.1, 0.5 + Math.abs(Math.sin(a * 6 + i)) * 1.3, VIF[i % 6]); } };
  const nuage = (i, X, y, z, s) => { const n = D.nuages[i]; n.visible = true; n.position.set(X, y, z); n.scale.setScalar(s); n.rotation.y = i; };

  Object.assign(film, {
    debut() { rang = 0; avant = -1; film.t = 0; D.vider(); const { x, qui } = etat(); g = qui(x.w[0]); const r = x.r.find((q) => q[0] === x.w[0]); d0 = r?.[1] ?? 100; x0 = r?.[2] ?? 0; },
    fin() { rang = 0; avant = -1; film.t = 0; if (ext) ext.visible = false; A.flash(0); },
    place(p, i, e, poser) {
      const { x, T } = etat(), a = extrait(temps()), n = x.j.length; if (!g) film.debut(); const pas = 1; e.g.scale.setScalar(1.05);
      if (p !== g) { // les autres attendent sur le toit, lèvent la tête, puis finissent dans la mousse
        const [X, z] = places(n)[i] ?? [0, 5], cote = Math.sign(X || (i % 2 ? 1 : -1)), px = cote * (3.1 + (i % 4) * 1.35), pz = 5.4 + Math.floor(i / 2) % 2 * 2.6, s = P.SACRE, ry = a > s ? 0 : Math.atan2(retourX(a) - px, -60), haut = a > P.LENT ? 1 : 0.6;
        if (a < P.RETOUR) return poser(p, px, H, pz, Math.PI, POSES.regarde(e.g, T, i, 0.6)); if (a < P.CHOC - 0.7) return poser(p, px, H, pz, ry, POSES.regarde(e.g, T, i, haut)); if (a < P.CHOC) return poser(p, px, H, pz, Math.PI, POSES.affole(e.g, T, i));
        const u = a - P.CHOC, saut = Math.max(0, 9 * u - 11 * u * u); return poser(p, px + cote * Math.min(1, u) * 1.2, H + saut, pz, u < 0.9 ? u * 14 : 0, u < 0.9 ? POSES.crepe(e.g, T, u) : POSES.gagne(e.g, T + i * 0.3));
      }
      const q = ou(a); if (a < P.GONFLE) { const tape = a > 1.8; return poser(p, q.x, 0, q.z, 0, tape ? POSES.porte(e.g, T, 0, 0.3) : POSES.gagne(e.g, T)); }
      if (a < P.FUSEE) { const k = doux(P.GONFLE, P.FUSEE - 0.2, a), s = 1.05 + k * 1.5 + Math.sin(T * 45) * 0.12 * k; poser(p, q.x + Math.sin(T * 50) * 0.05 * k, 0, q.z, 0, POSES.porte(e.g, T, 0, 0.4 + k * 0.6)); e.g.scale.set(s, s, s); return; }
      if (a < P.CHOC) { // couché sur son extincteur, dans le sens de la course
        const v = cours(a), o = p.h.root, s = a > P.ESPACE && a < P.RETOUR ? 1.7 : a > P.MER && a < P.ESPACE ? 2.4 : a > P.RETOUR && a < P.LENT ? 2.6 : a >= P.LENT ? mix(4, 1.6, doux(P.LENT, P.CHOC, a)) : 1.6; poser(p, q.x, q.y, q.z, 0, POSES.fusee(e.g, T), s); o.rotation.order = 'YXZ'; o.rotation.set(-Math.asin(borne(v.y, -1, 1)), Math.atan2(v.x, v.z), Math.sin(T * 6) * 0.15); e.g.scale.setScalar(1.35); return;
      }
      const u = a - P.SACRE; if (u < 0) { const o = p.h.root; poser(p, 0, H + 0.4, 7, 0, POSES.tete(e.g, T), 1.5, Math.PI); o.position.y = H + 2.9; return; }
      const k = Math.min(1, u * 1.6); poser(p, 0, H + 1.75 * k + Math.sin(k * Math.PI) * 1.4, 7, (1 - k) * 9, POSES.gagne(e.g, T), 1.6);
    },
    jouer(t, dt) {
      const a = extrait(t);
      const { x, T, monde } = etat(); film.t = a; if (!g) film.debut(); if (a < avant - 0.5) rang = 0; while (rang < piste.length && piste[rang][0] <= a) { const [q, f] = piste[rang++]; if (a - q < 0.7) f(); } avant = a;
      const q = ou(a), large = a > P.MONTE; D.toit.visible = a < P.MER || a > P.RETOUR; siffle(a > P.FUSEE && a < P.CHOC && !(a > P.ESPACE && a < P.RETOUR) ? 0.9 : 0); A.flash(0);
      if (a < P.MER) {
        D.tronconner(a < P.FUSEE ? -d0 + 12 : a < P.MONTE ? q.z + 26 : ruee(P.MONTE - P.FUSEE) + 90, large); D.circuler(x.g, -q.z, 6, dt, 150);
        for (const [id, m] of D.poses) if (a > P.FUSEE && !D.touches.has(id) && m.position.z > q.z - 1 && m.position.z < q.z + 14) { D.touches.set(id, { t: 0, vol: true, v: 46, vx: (m.position.x - q.x || 1) > 0 ? 13 : -13 }); if (m.userData.nom === 'hotdog') D.lancerSaucisses(m.position.x, 1, m.position.z); }
      }
      if (a < P.GONFLE) { const k = a / P.GONFLE; confettis(V(x0, 0, -d0), a + 2, 90, 7); return cadre(V(x0 + mix(-3.4, 2.4, k), mix(1.6, 2.4, k), -d0 + mix(7.6, 5.4, k)), V(x0, 1.7, -d0), 46); }
      if (a < P.FUSEE) { const k = doux(P.GONFLE, P.FUSEE, a); for (let i = 0; i < 26 * k; i++) { const u = (T * 1.6 + i / 26) % 1, w = i * 2.4; E.boule(x0 + Math.cos(w) * (0.5 + u * 1.8), 1.2 + u * 1.5, -d0 + 1 + Math.sin(w) * (0.4 + u), 0.2 * (1 - u) + 0.05, MOUSSE[i % 3]); } return cadre(V(x0 + 3 - k, 2.6, -d0 + mix(7, 5.6, k)), V(x0, 1.7, -d0), mix(46, 56, k), Math.sin(T * 40) * 0.012 * k); }
      if (a < P.MONTE) {
        const u = a - P.FUSEE; sillage((k) => V(q.x, 1.8, Math.min(-d0, ruee(u - k * 0.5))), 1, 1, 1, 1); for (let i = 0; i < 230; i++) { const b = u - (i / 230) * 1.0; if (b < 0) break; const z = ruee(b), e = (u - b), w = hasard(i) * TAU, r = (0.5 + e * 7) * Math.sqrt(hasard(i, 1)); E.boule(q.x + Math.cos(w) * r * 1.3, 1 + Math.abs(Math.sin(w)) * r * 0.9, z + 1.5, (0.35 + e * 1.7) * (0.7 + hasard(i, 2) * 0.6), MOUSSE[i % 3]); }
        const bas = doux(0.2, 1.2, u); return cadre(V(mix(7.5, -3.5, doux(0, 3, u)), mix(2.2, 4.4, bas), q.z - mix(9, 12, bas)), V(q.x, 2, q.z + 5), 62, Math.sin(u * 4) * 0.05);
      }
      if (a < P.MER) {
        const u = a - P.MONTE; for (let i = 0; i < 200; i++) { const b = u - (i / 200) * 1.5; if (b < 0) break; const p = ou(P.MONTE + b), e = u - b, w = hasard(i) * TAU, r = (0.4 + e * 3.4) * Math.sqrt(hasard(i, 1)); E.boule(p.x + Math.cos(w) * r, p.y - 1.5, p.z + Math.sin(w) * r, (0.6 + e * 1.6) * (0.7 + hasard(i, 2) * 0.6), MOUSSE[i % 3]); }
        for (let i = 0; i < 9; i++) nuage(i, (hasard(i, 7) - 0.5) * 110, 66 + hasard(i, 8) * 24, q.z + (hasard(i, 9) - 0.5) * 120, 3 + hasard(i) * 3); return cadre(V(q.x + 9 + u * 3, q.y + 11, q.z + 9 + u * 2), V(q.x, q.y - 5, q.z - 4), 62, 0.12);
      }
      if (a < P.ESPACE) {
        const k = borne((a - P.MER - 0.3) / 2.7); D.mer.visible = true; D.dame.rotation.y = doux(0.1, 1, k) * TAU * 1.0; D.dame.scale.set(1, 1 + Math.sin(a * 16) * 0.03 * k, 1); sillage(spirale, k, 210, 0.0042, 0.7, 1.7); for (let i = 0; i < 6; i++) nuage(i, MER.x + (i - 2.5) * 46, 58 + hasard(i) * 16, -130 - hasard(i, 2) * 40, 5);
        return cadre(V(MER.x - 17 + k * 8, mix(6, 21, k), 43), V(MER.x, mix(12, 21, k), 0), 50, -0.04);
      }
      if (a < P.RETOUR) {
        const k = (a - P.ESPACE) / (P.RETOUR - P.ESPACE), o = ESPACE; D.espace.visible = true; D.terre.rotation.set(0.25, 3.4 + a * 0.12, 0.1); D.lune.position.set(-27, 12, -16); D.lune.rotation.set(0, 0.75 + Math.sin(a) * 0.15, Math.sin(a * 2) * 0.1); D.lune.scale.setScalar(1.5); D.astro.position.set(17, 9.5 + Math.sin(a) * 0.6, 9); D.astro.rotation.set(0.2, 0.2 + (k > 0.3 ? (k - 0.3) * 24 : 0), Math.sin(a * 1.4) * 0.25); D.astro.scale.setScalar(2.1); D.sat.position.set(-18, -8.5, 7); D.sat.rotation.set(0.3, a * 0.8, 0.4); D.sat.scale.setScalar(1.6); for (const m of [D.astro, D.sat, D.lune, D.terre]) m.updateMatrixWorld(true);
        sillage(tour, k, 330, 0.0032, 0.42, 1.0); return cadre(V(o.x + mix(-7, 9, k), mix(4, 9, k), mix(33, 41, doux(0, 0.7, k))), V(o.x, 0.5, 0), 50, mix(-0.08, 0.08, k));
      }
      D.tronconner(0, true); D.circuler(x.g, 40, 2, dt);
      if (a < P.CHOC) {
        const k = lent(a); for (let i = 0; i < 90; i++) { const b = k - i * 0.0016 * (a > P.LENT ? 0.6 : 1); if (b < 0) break; const p = retour(b), e = i / 90, s = (a > P.LENT ? 1.1 : 0.9) * (1 - e * 0.5); if (i > 3 && i < 40) E.flamme(p.x + (hasard(i, Math.floor(T * 20)) - 0.5) * s, p.y + (hasard(i, 1) - 0.5) * s + s * 0.4, p.z + (hasard(i, 2) - 0.5) * s, s * (1 - i / 44), 1, FEUX[1 + Math.min(2, Math.floor(i / 9))]); E.boule(p.x + (hasard(i, 3) - 0.5) * s * 3 * e, p.y + s, p.z + (hasard(i, 4) - 0.5) * s * 3 * e, s * (0.4 + e), MOUSSE[i % 3]); }
        for (let i = 0; i < 10; i++) nuage(i, (hasard(i, 7) - 0.5) * 190, 92 + hasard(i, 8) * 30, -130 - hasard(i, 9) * 170, 4 + hasard(i) * 4);
        if (a < P.LENT) { const u = doux(P.RETOUR, P.LENT, a); return cadre(V(q.x + mix(-13, -11, u), q.y + mix(9, 5, u), q.z - mix(9, 9, u)), entre(q, V(0, H, 4), 0.12 + u * 0.1), 58, mix(0.2, -0.05, u)); }
        const u = (a - P.LENT) / (P.CHOC - P.LENT); return cadre(V(mix(5.5, 3.5, u), H + mix(1.6, 2.4, u), mix(15.5, 16.4, u)), entre(q, V(0, H + 3, 5), 0.45 + u * 0.4), 54, -0.03);
      }
      const u = a - P.CHOC; A.flash(Math.max(0, 0.9 - u * 3.2)); const r = 1 - Math.exp(-u * 2.6);
      if (a < P.SACRE) { // la mousse déborde du toit et coule sur l'immeuble
        for (let i = 0; i < 330; i++) { const w = i * 2.4, h = hasard(i, 1), l = (5 + 12 * Math.sqrt(hasard(i))) * r, y = H + Math.sin(h * Math.PI / 2) * 11 * r * (1 - l / 22) - Math.max(0, l - 11) * 1.6 * u; E.boule(Math.cos(w) * l, y, 7 + Math.sin(w) * l * 0.8, (1.2 + hasard(i, 2) * 1.6) * r, MOUSSE[i % 3]); } if (u < 1) E.onde(0, H + 2, 7, 6 + u * 60, 1 - u, '#ffffff');
        return cadre(V(mix(-5, -8, r), H + mix(8, 11, r), -32 - 8 * r), V(0, H - 1, 4), 54, 0.03);
      }
      const v = a - P.SACRE; tas(0, H, 7, 5.2, 90, 1); tas(-8.6, H, 6.6, 2.8, 36, 0.8, 60); tas(8.6, H, 6.6, 2.8, 36, 0.8, 90); for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1; E.boule((hasard(i) - 0.5) * 26, H + 0.9 + hasard(i, 3) * 0.3, s > 0 ? 0.2 : 16.8, 0.5 + hasard(i, 1) * 0.5, MOUSSE[i % 3]); }
      for (let i = 0; i < 12; i++) { const w = i / 12 * TAU, o = g.h.root.position; E.boule(o.x + Math.sin(w) * 0.5, o.y + 2.95 + (i % 2) * 0.16, o.z + Math.cos(w) * 0.5, 0.2, MOUSSE[i % 3]); } // couronne de mousse
      confettis(V(0, H, 5), v + 1, 190, 13); const w = Math.sin(v * 0.35) * 0.35; return cadre(V(Math.sin(w) * 11, H + mix(3.6, 4.6, doux(0, 4, v)), 7 + Math.cos(w) * 10.5), V(0, H + 3, 6.6), mix(42, 50, doux(0, 3, v)));
    },
  });
  const retourX = (a) => retour(borne(lent(a))).x;
  return film;
}
