// Emotes : petites scènes originales, écrites en poses clés. b : instant de la pose (deux par seconde).
// Chaque pose clé est rejointe avec un petit dépassement, comme un ressort ; bassin, buste, bras et tête arrivent l'un après l'autre.
// Pour en ajouter une : une entrée dans EMOTES. Les réglages absents reprennent le repos.
//  h : déplacement du corps [x, y, z]   r : corps penché   k : bassin   u : buste   t : tête   (rotations x, y, z)
//  L, R : bras [vers l'avant, torsion, vers le côté, coude, pli de côté]   l, d : pied gauche, droit [écart, avant, levé, pointe]
//  e : étirement   s : sourire   o : yeux ouverts   tour : rotation ajoutée   saut : hauteur du bond, duree en temps
const { PI, sin, cos, abs, max, min, exp } = Math;
const REPOS = { h: [0, 0, 0], r: [0, 0, 0], k: [0, 0, 0], u: [0, 0, 0], t: [0, 0, 0], L: [0, 0, 0.25, 0.4, 0], R: [0, 0, 0.25, 0.4, 0], l: [1.4, 0, 0, 0], d: [1.4, 0, 0, 0], e: [0], s: [1.2], o: [1] };
// Retard de chaque partie, en temps : le mouvement part du bassin et finit par la tête et les mains.
const RETARD = { h: 0, r: 0, k: 0, u: 0.05, L: 0.09, R: 0.09, t: 0.13, l: 0, d: 0, e: 0, s: 0, o: 0 }, AVANCE = 0.3;
const a = (b, p) => ({ ...p, b });
const ressort = (u) => (u <= 0 ? 0 : 1 - exp(-5.2 * u) * (cos(5.6 * u) + (5.2 / 5.6) * sin(5.6 * u))), pose = (u) => { u = max(0, min(1, u)); return u * u * (3 - 2 * u); };

export const EMOTES = {
  saluer: { nom: 'Saluer', temps: 7, bpm: 120, une: true, rebond: 0, poses: [
    a(0.3, { h: [0, -0.1, 0], u: [0.15, 0.2, 0], R: [0.3, 0, 0.3, 0.9, 0], e: [-0.06] }),
    a(1, { h: [-0.05, 0, 0], k: [0, 0, -0.1], u: [-0.06, 0, 0.16], t: [-0.1, 0, 0.2], L: [0.15, 0, 0.8, 1.35, -1], R: [-0.15, 0, 2.76, 0.06, 1], l: [1.4, 0, 0, 0], d: [1.5, 0, 0.03, 0.6], e: [0.06], s: [1.5], saut: 0.14, duree: 0.7 }),
    ...[1.7, 2.3, 2.9, 3.5, 4.1, 4.7].map((b, i) => a(b, { h: [-0.05, -0.02, 0], k: [0, 0, -0.1], u: [0, 0, i % 2 ? 0.18 : 0.08], t: [-0.08, 0, i % 2 ? 0.24 : 0.06], L: [0.15, 0, 0.8, 1.35, -1], R: [-0.15, 0, i % 2 ? 2.86 : 2.6, i % 2 ? 0.05 : 0.14, 1], d: [1.6, 0, 0.02, 0.5], s: [1.5] })), a(5.8, {})] },
  moquer: { nom: 'Se moquer', temps: 8, bpm: 120, une: true, rebond: 0, poses: [
    a(0.4, { h: [0, -0.06, -0.03], u: [-0.1, -0.35, 0], t: [0, -0.2, 0], L: [0.4, 0, 0.3, 1.5, 0], s: [1.3] }),
    a(1, { h: [0, -0.06, 0.05], r: [0.08, 0, 0], u: [0.14, -0.3, 0], t: [-0.05, 0.25, 0.12], R: [-0.3, 0, 0.5, 1.7, -0.8], L: [-1.5, 0, 0.05, 0.02, 0], l: [1.6, 0.1, 0, 0], d: [1.6, -0.08, 0, 0], s: [1.6], tour: -0.8 }),
    ...[1.6, 2, 2.4, 2.8].map((b, i) => a(b, { h: [0, i % 2 ? -0.1 : -0.03, 0.03], u: [i % 2 ? 0.22 : 0.02, -0.25, 0], t: [i % 2 ? 0 : -0.3, 0.2, 0.12], R: [-0.3, 0, 0.5, 1.7, -0.8], L: [i % 2 ? -1.35 : -1.55, 0, 0.05, 0.1, 0], l: [1.6, 0.1, 0, 0], d: [1.6, -0.08, 0, 0], s: [1.6], o: [0.3] })),
    ...[3.4, 3.9, 4.4, 4.9, 5.4, 5.9].map((b, i) => a(b, { h: [0, i % 2 ? -0.05 : -0.15, 0], r: [i % 2 ? -0.08 : 0.1, 0, 0], u: [i % 2 ? -0.2 : 0.5, 0, 0.06], t: [i % 2 ? -0.45 : 0.1, 0, i % 2 ? 0.12 : -0.1], R: [-0.3, 0, 0.5, 1.7, -0.8], L: i % 2 ? [-0.9, 0, 0.5, 1.5, 0] : [-0.75, 0, 0.05, 0.2, 0], l: [1.8, 0, 0, 0], d: [1.8, 0.05, 0, 0], e: [i % 2 ? 0.05 : -0.05], s: [1.7], o: [0.12], tour: i ? 0 : 0.8 })), a(7, {})] },
  bouder: { nom: 'Bouder', temps: 9, bpm: 120, une: true, rebond: 0, poses: [
    a(0.6, { h: [0, 0, 0], u: [-0.12, 0, 0], t: [-0.25, 0, 0], L: [0.1, 0, 0.5, 0.2, 0], R: [0.1, 0, 0.5, 0.2, 0], d: [1.4, 0.05, 0.2, -0.2], e: [0.05], s: [-0.7] }),
    a(1, { h: [0, -0.08, 0], u: [0.12, 0, 0], t: [0.2, 0, 0], L: [0.2, 0, 0.35, 0.1, 0], R: [0.2, 0, 0.35, 0.1, 0], e: [-0.08], s: [-1] }),
    ...[2, 3, 3.5, 4, 4.5, 5, 6, 7].map((b, i) => a(b, { h: [0, i === 7 ? -0.08 : -0.03, 0], u: [i === 6 ? -0.12 : i === 7 ? 0.24 : 0.04, 0, 0], t: i < 6 ? [-0.22, 0.55, 0.1] : i === 6 ? [-0.3, 0.5, 0.1] : [0.35, 0.1, 0], L: [-0.85, 0, 0.06, 1.7, -1], R: [-0.6, 0, 0.06, 1.7, -1], l: [1.3, 0, 0, 0], d: [1.5, 0.06, 0, i > 0 && i < 6 && i % 2 ? -0.5 : 0], tour: i === 0 ? -0.75 : 0, s: [-1], o: [i < 6 ? 0.3 : 0.6] })), a(8, { tour: 0.75 })] },
};

export const duree = (nom) => (EMOTES[nom] ? EMOTES[nom].temps * 60 / EMOTES[nom].bpm : 0); // en secondes
// Valeur de chaque réglage à l'instant t (secondes). Fini : null pour une petite scène terminée.
export function lire(nom, t) {
  const E = EMOTES[nom], b = t * E.bpm / 60, n = E.poses.length, out = {}; if (E.une && b > E.temps) return null;
  const cle = (i) => { const c = Math.floor(i / n), p = E.poses[((i % n) + n) % n]; return E.une && (i < 0 || i >= n) ? null : c < 0 ? null : [p, p.b + c * E.temps]; };
  let der = -1; while (true) { const c = cle(der + 1); if (!c || c[1] - AVANCE > b) break; der++; }
  const prem = max(0, der - n - 1), rang = (i) => (i < prem || i < 0 ? REPOS : cle(i)[0]);
  for (const c of Object.keys(REPOS)) out[c] = [...(prem > 0 ? cle(prem - 1)[0][c] ?? REPOS[c] : REPOS[c])];
  out.tour = 0; out.saut = 0; out.air = 0; out.b = b; out.leve = [0, 0];
  for (let i = prem; i <= der; i++) {
    const [p, quand] = cle(i), av = i === 0 ? REPOS : i === prem ? cle(prem - 1)[0] : rang(i - 1), suiv = cle(i + 1), pas = min(1, suiv ? suiv[1] - quand : 1, i > 0 ? quand - cle(i - 1)[1] : 1), vite = max(0.45, pas) * 0.95;
    for (const c of Object.keys(REPOS)) {
      const u = (b - quand + AVANCE * vite - RETARD[c]) / vite, w = c === 'l' || c === 'd' || c === 'o' ? pose(u / 0.6) : ressort(u * 1.35), x = p[c] ?? REPOS[c], y = av[c] ?? REPOS[c];
      for (let j = 0; j < x.length; j++) out[c][j] += (x[j] - y[j]) * w; if ((c === 'l' || c === 'd') && w < 1) out.leve[c === 'l' ? 0 : 1] += min(0.07, Math.hypot((x[0] - y[0]) * 0.12, x[1] - y[1]) * 0.6) * sin(w * PI);
    }
    const u = (b - quand + AVANCE * vite) / vite; if (p.tour) out.tour += p.tour * pose(u / (p.duree ? 1.25 : 1.1));
    if (p.saut) { const v = (b - quand + 0.12) / p.duree; if (v > 0 && v < 1) { out.saut = p.saut * 4 * v * (1 - v); out.air = sin(v * PI); } }
  }
  return out;
}

// Applique l'emote au personnage. c : outils de gestes.js.
// Poses de l'accueil et du salon : le joueur debout devant, les autres derrière, chacun la sienne.
const POSES = {
  heros(c, t) { const { bras, pied, o, ecart, buste, head } = c; pied(-1, -ecart * 1.25, 0, 0, 0, 0.25, 0); pied(1, ecart * 1.35, 0, 0.05, 0, 0.3, 0); bras(-1, 0.15, 0, 0.6, 1.2); o.axL = -1; bras(1, -0.15, 0, 2.7 + sin(t * 9) * 0.1, 0.12 - sin(t * 9) * 0.07); o.axR = 1; buste.rotation.z = 0.05; head.rotation.z = -0.08; },
  terre(c, t) { const { body, buste, head, bras, pied, ecart, H, leste } = c; body.position.y = 0.17 * leste - H; buste.rotation.x = -0.3; head.rotation.set(0.12, 0, 0.12 + sin(t) * 0.04); for (const l of [-1, 1]) { bras(l, 0.85, 0, 0.35, 0.05); pied(l, l * ecart * 2.1, 0.02, 0.42 * leste, -1.1, 0.25, 0); } },
  poirier(c, t) { const { body, bras, lL, lR, o, haut } = c; body.rotation.z = Math.PI + sin(t * 2) * 0.03; body.position.y = haut; for (const l of [-1, 1]) { bras(l, -0.35, 0, 2.05, 0.75); } o.axL = o.axR = 0.8; lL.rotation.set(-0.5, 0, -0.35); lR.rotation.set(0.35, 0, 0.4); o.gL = 0.9; o.gR = 0.5; },
  mannequin(c, t) { const { body, buste, head, bras, lL, lR, o } = c; body.rotation.z = Math.PI / 2; body.position.set(0.75, 0.3, 0); buste.rotation.z = -0.28; head.rotation.set(0, 0, -0.75); bras(-1, -0.4, 0, 1.9, 2.0); o.axL = 1; bras(1, 0.1, 0, 0.45, 1.3); o.axR = -1; lL.rotation.set(0, 0, 0.05); lR.rotation.set(-0.9, 0, 0.12); o.gR = 1.5; },
  muscles(c, t) { const { bras, pied, o, ecart, body, head } = c; body.position.y = -0.03; for (const l of [-1, 1]) { bras(l, 0, 0, 1.55, 1.75 + sin(t * 5) * 0.12); pied(l, l * ecart * 1.8, 0, 0, 0, 0.45, 0); } o.axL = o.axR = 1; head.rotation.set(-0.08, 0.35, 0.05); },
  flamant(c, t) { const { bras, pied, o, ecart, leste, body, buste } = c; body.rotation.z = 0.06; for (const l of [-1, 1]) bras(l, 0, 0, 2.5, 0.1); o.axL = o.axR = 0.9; buste.rotation.z = -0.1 + sin(t) * 0.03; pied(-1, -0.02, 0, 0, 0, 0.1, 0); pied(1, ecart * 0.9, 0.2 * leste, 0.17 * leste, 0.7, 0.4, 0); },
  grenouille(c, t) { const { bras, pied, ecart, leste, body, buste, head, o } = c; body.position.set(0, -0.21 * leste, -0.05); body.rotation.x = 0.25; buste.rotation.x = 0.1; head.rotation.x = -0.4; for (const l of [-1, 1]) { pied(l, l * ecart * 2.2, 0, 0, 0.15, 0.7, 0); bras(l, -0.55, 0, 0.12, 0.05); } },
  sieste(c, t) { const { body, bras, head, lL, lR, o } = c; body.rotation.x = -Math.PI / 2; body.position.set(0, 0.27, 0); for (const l of [-1, 1]) bras(l, -0.2, 0, 2.3, 1.9); o.axL = o.axR = 1; lL.rotation.x = -0.9; o.gL = 1.5; lR.rotation.x = -1.2; o.gR = 0.7; head.rotation.x = 0.15; },
};
function accueil(nom, t, c) { const { body } = c; body.scale.setScalar(1); body.position.set(0, 0, 0); body.rotation.set(0, 0, 0, 'XYZ'); POSES[nom.accueil]({ ...c, haut: nom.haut ?? 1.9 }, t); return { sourire: 1.35, oeil: nom.accueil === 'sieste' ? 0 : 1 }; }
export function jouer(nom, t, c) {
  if (nom.accueil) return accueil(nom, t, c);
  const p = lire(nom, t); if (!p) return false; const E = EMOTES[nom], { body, buste, bassin, head, bras, pied, o, ecart, leste, H } = c, b = p.b, creux = E.rebond * (0.5 + 0.5 * cos(b * 2 * PI)) * min(1, b), e = p.e[0];
  const g = 1 / Math.sqrt(1 + e); body.scale.set(g, 1 + e, g); body.rotation.set(p.r[0], p.tour, p.r[2], 'YXZ'); body.position.set(p.h[0] * leste * cos(p.tour), (p.h[1] - creux * (1 - p.air)) * leste * 0.25 + p.saut, -p.h[0] * leste * sin(p.tour) + p.h[2]);
  bassin.rotation.set(...p.k); buste.rotation.set(p.u[0], p.u[1], p.u[2]); head.rotation.set(p.t[0] + creux * 1.6, p.t[1], p.t[2]);
  bras(-1, p.L[0], p.L[1], p.L[2], max(0, p.L[3])); bras(1, p.R[0], p.R[1], p.R[2], max(0, p.R[3])); o.axL = max(-1, min(1, p.L[4])); o.axR = max(-1, min(1, p.R[4]));
  bassin.updateMatrix(); bassin.position.set(0, H, 0).sub(c.w.set(0, H, 0).applyQuaternion(bassin.quaternion));
  const co = cos(p.tour), si = sin(p.tour); [[-1, p.l, p.leve[0]], [1, p.d, p.leve[1]]].forEach(([l, f, lv]) => { const x = l * ecart * f[0], z = f[1] * leste, y = f[2] * leste + lv * leste + p.saut + p.air * 0.09 * leste + max(0, f[3]) * 0.05 * leste; pied(l, x * co + z * si, y, -x * si + z * co, f[3], 0.18, p.tour); });
  return { sourire: p.s[0], oeil: max(0.08, min(1, p.o[0])) };
}
