// Le fût du hasard : mesures et mélange, utilisés à la fois par le serveur et l'affichage.
// N : nombre de tonneaux ; PAS : distance entre deux places ; Z : ligne où marche le joueur ; BORD : jusqu'où il va ; VIT : sa vitesse ;
// ARRIVEE : ouverture ; VOIR : secondes où les objets restent visibles ; CACHE : les tonneaux descendent, l'un après l'autre ;
// COUPS : nombre d'échanges, LENT et VITE : durée d'un échange au début et à la fin, PAUSE : temps entre deux échanges, au début et à la fin ;
// CHOIX : secondes pour choisir ; LEVE : suspense avant que le tonneau se lève ; AUTRES : moment où tous les autres se lèvent ; FIN : durée de la scène de fin.
export const FUT = { N: 6, PAS: 2.15, Z: 3.3, BORD: 6.1, VIT: 7.5, ARRIVEE: 4.4, VOIR: 2.8, CACHE: 1.5, COUPS: 26, LENT: 0.5, VITE: 0.19, PAUSE: [0.14, 0.015], CHOIX: 10, LEVE: 1.1, AUTRES: 3.4, FIN: 5.4 };
const { N, PAS } = FUT, TOUR = 1.62, SAUT = 2.35; // TOUR : écart de ceux qui passent devant ou derrière ; SAUT : hauteur de ceux qui passent au-dessus
export const xPlace = (i) => (i - (N - 1) / 2) * PAS;
export const placeDe = (x) => Math.max(0, Math.min(N - 1, Math.round(x / PAS + (N - 1) / 2)));
// Tirage reproductible : la même graine donne le même mélange au serveur et à l'écran.
const hasard = (g) => () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// Le mélange : { coups: [{ t, d, genre, ordre, l: [[tonneau, départ, arrivée, y, z]] }], fin, ordre }. ordre[place] = tonneau, avant le coup (ou à la fin du mélange).
export function melange(graine) {
  const r = hasard(graine), de = (n) => Math.floor(r() * n), signe = () => (r() < 0.5 ? -1 : 1), coups = []; let ordre = Array.from({ length: N }, (_, i) => i), t = FUT.VOIR + FUT.CACHE + 0.3, avant = '', feintes = [8 + de(5), 16 + de(7)];
  const echange = (a, b, saute) => { const s = signe(), loin = Math.abs(a - b) > 1; return saute ? [[a, b, SAUT + 0.12 * Math.abs(a - b), 0], [b, a, 0, loin ? s : 0]] : [[a, b, 0, s], [b, a, 0, -s]]; }; // l'un passe par-dessus l'autre, ou ils se tournent autour
  for (let i = 0; i < FUT.COUPS; i++) {
    const k = i / (FUT.COUPS - 1), d = FUT.LENT * (FUT.VITE / FUT.LENT) ** k; let genre, l, cle, long = 1;
    do {
      // Trois temps : des échanges simples, puis deux à la fois, puis presque tous les tonneaux bougent ensemble.
      const x = r(), choix = k < 0.25 ? [['tour', 0.55], ['saut', 1]] : k < 0.6 ? [['tour', 0.15], ['saut', 0.3], ['double', 0.68], ['ronde', 0.88], ['glisse', 1]] : [['saut', 0.1], ['double', 0.42], ['triple', 0.7], ['ronde', 0.85], ['glisse', 1]]; genre = feintes.includes(i) ? 'feinte' : choix.find(([, m]) => x < m)[0]; long = 1;
      if (genre === 'double') { const c = 2 + de(3), a = de(c - 1), b = a + 1 + de(c - a - 1), e = c + de(N - c - 1), f = e + 1 + de(N - e - 1); l = [...echange(a, b, r() < 0.4), ...echange(e, f, r() < 0.4)]; } // deux échanges en même temps, chacun de son côté
      else if (genre === 'triple') { l = [0, 2, 4].flatMap((a) => echange(a, a + 1, r() < 0.4)); long = 1.1; } // trois échanges côte à côte
      else if (genre === 'ronde') { const a = de(N - 2), s = signe(), [p, q, u] = s > 0 ? [a, a + 1, a + 2] : [a + 2, a + 1, a]; l = [[p, q, 0, 0], [q, u, 0, 0], [u, p, r() < 0.5 ? SAUT + 0.3 : 0, 0]]; if (!l[2][2]) l[2][3] = signe(); long = 1.1; }
      else if (genre === 'glisse') { const s = signe(); l = Array.from({ length: N }, (_, p) => { const v = p + s; return v < 0 || v >= N ? [p, s > 0 ? 0 : N - 1, SAUT + 0.75, 0] : [p, v, 0, 0]; }); long = 1.3; } // tout le monde se décale, le dernier saute par-dessus toute la file
      else if (genre === 'feinte') { const a = de(N - 1); l = [[a, a, 0.35, 0], [a + 1, a + 1, 0.35, 0]]; }
      else { const a = de(N); let b; do b = Math.max(0, Math.min(N - 1, a + signe() * (1 + de(3)))); while (b === a); l = echange(a, b, genre === 'saut'); long = 1 + 0.12 * (Math.abs(a - b) - 1); }
      cle = genre + l.map((q) => q[0]).sort().join();
    } while (cle.slice(genre.length) === avant); avant = cle.slice(genre.length);
    coups.push({ t, d: d * long, genre, ordre, l: l.map(([p, v, y, z]) => [ordre[p], p, v, y, z]) }); const suite = [...ordre]; for (const [p, v] of l) suite[v] = ordre[p]; ordre = suite;
    t += d * long + FUT.PAUSE[0] + (FUT.PAUSE[1] - FUT.PAUSE[0]) * k;
  }
  return { coups, fin: t, ordre };
}
const doux = (k) => k * k * (3 - 2 * k);
// Où est chaque tonneau pendant le mélange : poses[tonneau] = [x, y, z, élan de côté]. Hauteur comptée depuis le ponton.
export function poses(plan, t, sortie = []) {
  let c = null; for (const q of plan.coups) if (t >= q.t) c = q; else break;
  const fini = !c || t >= c.t + c.d, ordre = c ? c.ordre : plan.coups[0].ordre; for (let p = 0; p < N; p++) { const o = (sortie[ordre[p]] ??= [0, 0, 0, 0]); o[0] = xPlace(p); o[1] = o[2] = o[3] = 0; } if (!c) return sortie;
  const u = fini ? 1 : (t - c.t) / c.d, k = doux(u), s = fini ? 0 : Math.sin(u * Math.PI);
  for (const [b, de, a, y, z] of c.l) { const o = sortie[b]; o[0] = xPlace(de) + (xPlace(a) - xPlace(de)) * k; o[1] = y * s; o[2] = z * TOUR * s ** 0.62; o[3] = (a - de) * s * (1 - u); if (de === a) o[0] += (c.l[0][0] === b ? 1 : -1) * 0.32 * Math.sin(u * Math.PI * 2) ** 2; }
  return sortie;
}
