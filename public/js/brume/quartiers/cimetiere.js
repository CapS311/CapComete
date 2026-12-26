// Le Cimetière des farceurs : Olga la Pie sur son perchoir, fantômes timides, squelette qui jongle, cloche de la chapelle, jardinier.
import * as THREE from 'three';
import { PI, TAU, sin, cos, min, max, abs, floor, V, mix, doux, angle, atan2, bras, sansOmbre, hasard } from './outils.js';

export function cimetiere(ctx) {
  const { mobiles: M, poser, points, table: { ancres: A } } = ctx; if (!A.fantomes) return null;
  const [olga] = M.olga, tete = poser('tete_olga', 0, 0.9, 0.06, 0, 1, olga), ailes = ['g', 'd'].map((c, i) => poser(`aile_olga_${c}`, (i ? 1 : -1) * 0.36, 0.72, 0, 0, 1, olga)), [os] = M.squelette, crane = poser('crane', 0, 0.86, 0, 0, 1, os), bO = [-1, 1].map((s) => poser('bras_os', s * 0.2, 0.74, 0, 0, 1, os)), [clochette] = M.clochette, jardinier = M.jardinier_c?.[0], bJ = jardinier ? bras(ctx, jardinier, 'bras_violet') : [];
  sansOmbre(tete, crane, ...ailes, ...bO, ...bJ, clochette);
  // ---------- Fantômes : trois, jamais là où on les attend ; plus nombreux et plus hauts la nuit ----------
  const lieux = A.fantomes, fantomes = lieux.length ? ['A', 'B', 'C'].map((c, i) => { const g = poser(`fantome${c}`, 0, 0, 0, 0, 1); sansOmbre(g); return { g, i, d: 7.5 + i * 1.7 }; }) : [];
  const balles = [0, 1, 2].map(() => poser('crane', 0, 0, 0, 0, 0.42)); sansOmbre(...balles);
  // Brume basse entre les tombes
  points(Array.from({ length: 46 }, (_, i) => { const [x, y, z] = lieux[i % max(1, lieux.length)] ?? [-32, 0, 14]; return [V(x + (hasard(i) - 0.5) * 6, y + 0.35, z + (hasard(i + 50) - 0.5) * 6), 3.2 + hasard(i + 9) * 2, '#cfd8ff']; }), 'float a = smoothstep(1., 0., d) * .17 * (.6 + .4 * sin(uT * .5 + s * 40.)) * mix(.45, 1., uN); gl_FragColor = vec4(mix(vec3(1.), vec3(.55, .62, 1.), uN), a);', { move: 'p += vec3(sin(uT * .16 + seed * 50.) * 1.8, sin(uT * .3 + seed * 20.) * .12, cos(uT * .13 + seed * 80.) * 1.2);', mat: { blending: THREE.NormalBlending } });
  const S = os.userData;
  return {
    update(t, dt, nuit) {
      // Olga : elle surveille le joueur, fait tinter sa caisse, bat des ailes
      { const r = ctx.monde?.look ?? ctx.map.nodes[0], u = t % 7.5, bat = u > 5.6 && u < 6.9 ? 1 : 0, vise = max(-1.1, min(1.1, atan2(r.x - olga.position.x, r.z - olga.position.z) - olga.userData.a)); olga.position.y = olga.userData.y + bat * abs(sin(u * 9)) * 0.22; tete.rotation.set(sin(t * 2.3) * 0.08 + (u < 0.5 ? sin(u * TAU * 2) * 0.3 : 0), angle(tete.rotation.y, vise + sin(floor(t / 1.9) * 4.1) * 0.3, min(1, dt * 8)), sin(floor(t / 2.6) * 7.3) * 0.22); ailes.forEach((g, i) => { g.rotation.z = (i ? 1 : -1) * (0.12 + bat * (1.1 + sin(t * 26) * 0.6)); }); olga.rotation.z = sin(t * 1.1) * 0.03; }
      for (const f of fantomes) { const n = floor((t + f.i * 2.3) / f.d), u = (t + f.i * 2.3) % f.d, L = lieux[floor(hasard(n * 3.7 + f.i * 11) * lieux.length)], k = doux(0.2, 1.1, u) - doux(f.d - 1.6, f.d - 0.5, u), coucou = u > 1.2 && u < 2 ? sin((u - 1.2) / 0.8 * PI) : 0; f.g.visible = k > 0.01; f.g.position.set(L[0] + sin(t * 0.8 + f.i) * 0.5 * k, L[1] - 1.7 + k * (1.95 + nuit * 0.5) + sin(t * 2 + f.i) * 0.12, L[2] - 0.75 + cos(t * 0.6 + f.i) * 0.25); f.g.rotation.set(-coucou * 0.2, sin(t * 0.9 + f.i * 2) * 0.55 + (u > f.d - 2 ? (u - f.d + 2) * 5 : 0), sin(t * 1.7 + f.i) * 0.09); const s = 1 + sin(t * 3 + f.i) * 0.03; f.g.scale.set((2 - s) * (1 + coucou * 0.12), s * (1 + coucou * 0.1), 2 - s); }
      // squelette : il jongle avec trois petits crânes en balançant les jambes
      { const c = cos(S.a), s = sin(S.a); balles.forEach((g, i) => { const u = (t * 0.75 + i / 3) % 1, x = mix(-0.5, 0.5, u < 0.7 ? u / 0.7 : 1 - (u - 0.7) / 0.3), y = u < 0.7 ? sin(u / 0.7 * PI) * 1.5 : 0, X = x, Z = 0.55; g.position.set(S.x + X * c + Z * s, S.y + 0.62 + y, S.z - X * s + Z * c); g.rotation.set(t * 5 + i, t * 3, 0); }); bO.forEach((b, i) => b.rotation.set(-1.25 + sin(t * 0.75 * TAU * 3 / 2 + i * PI) * 0.32, 0, (i ? 1 : -1) * 0.18)); crane.rotation.set(-0.22 + sin(t * 4.7) * 0.07, sin(t * 2.3) * 0.25, 0); os.rotation.z = sin(t * 2.3) * 0.04; }
      clochette.rotation.z = sin(t * 2.4) * 0.3 * doux(0.4, 0.9, sin(t * 0.21));
      if (jardinier) { const s = sin(t * 2.1); jardinier.rotation.x = 0.12 + s * 0.05; jardinier.rotation.y = jardinier.userData.a + sin(t * 0.35) * 0.4; bJ[0].rotation.set(-0.95 + s * 0.35, 0, -0.1); bJ[1].rotation.set(-0.75 + s * 0.35, 0, 0.15); }
    },
  };
}
