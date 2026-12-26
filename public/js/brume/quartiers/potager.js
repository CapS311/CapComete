// Le Potager : l'éolienne pompe, les tourniquets arrosent, les corbeaux picorent, l'épouvantail les fait fuir, la taupe pointe son nez.
import * as THREE from 'three';
import { PI, TAU, sin, cos, min, max, abs, floor, V, mix, doux, bras, sansOmbre, hasard } from './outils.js';

export function potager(ctx) {
  const { mobiles: M, points, table: { ancres: A } } = ctx; if (!A.tourniquets) return null;
  const [roue] = M.roue_vent, [queue] = M.queue_vent, tour = M.tourniquet, [tete] = M.tete_epouvantail, corbeaux = M.corbeau_m, citrouilles = M.citrouille_m, taupes = M.taupe, [escargot] = M.escargot, [dame] = M.jardiniere_p, bD = bras(ctx, dame, 'bras_jaune', 1, 0.3); sansOmbre(...bD, ...tour);
  // ---------- Jets d'eau : deux par tourniquet, calculés dans le shader ----------
  points(A.tourniquets.flatMap(([x, y, z]) => Array.from({ length: 44 }, () => [V(x, y, z), 0.13, '#bfeaff'])), 'if (d > .85) discard; gl_FragColor = vec4(mix(vec3(.72, .92, 1.), vec3(1.), smoothstep(.6, .1, d)) * mix(1., .6, uN), .85);', { move: 'float k = fract(uT * 1.15 + seed * 7.), e = step(.5, fract(seed * 13.)) * 3.14159, a = (uT - k * .87) * 2.6 + e; p += vec3(cos(a) * k * 1.95, .12 + k * 1.5 - k * k * 2.15, -sin(a) * k * 1.95);', mat: { blending: THREE.NormalBlending } });
  // Papillons
  points(Array.from({ length: 14 }, (_, i) => [V(20.4 + (hasard(i) - 0.5) * 8, 1.3 + hasard(i + 20), 3 + (hasard(i + 40) - 0.5) * 7), 0.34, ['#ff8fb0', '#ffd24a', '#8fd0ff', '#ffffff'][i % 4]]), 'vec2 q = gl_PointCoord * 2. - 1.; float b = .35 + .65 * abs(sin(uT * 11. + s * 60.)); q.x /= b; q.x = abs(q.x); float w = min(length((q - vec2(.42, -.25)) * vec2(1.7, 1.6)), length((q - vec2(.36, .35)) * vec2(2.1, 2.2))); if (w > .62) discard; gl_FragColor = vec4(c * mix(1., .55, uN), 1.);', { move: 'p += vec3(sin(uT * .9 + seed * 60.) * 1.7, sin(uT * 2.3 + seed * 40.) * .4, cos(uT * .7 + seed * 80.) * 1.5);', mat: { blending: THREE.NormalBlending } });
  return {
    update(t) {
      const v = 1 + 0.4 * sin(t * 0.4); roue.rotation.z = -t * 1.5 - sin(t * 0.4) * 0.9; queue.rotation.y = sin(t * 0.5) * 0.05; tour.forEach((g) => { g.rotation.y = t * 2.6; });
      // épouvantail : tranquille, puis il secoue la tête ; les corbeaux sursautent
      const u = t % 11, peur = u > 7 && u < 8.6 ? 1 : 0; tete.rotation.set(sin(t * 1.2) * 0.05, tete.userData.a + (peur ? sin(u * 22) * 0.35 : sin(t * 0.5) * 0.4), sin(t * 0.9) * 0.06);
      corbeaux.forEach((g, i) => { const o = g.userData, k = peur ? abs(sin((u - 7) / 1.6 * PI)) : 0, z = sin(t * 1.7 + i * 2) > 0.2 ? max(0, sin(t * 10 + i)) : 0; g.position.set(o.x + sin(k * 3) * 0.3, o.y + k * (0.9 + i * 0.5), o.z); g.rotation.set(peur ? -0.3 : z * 0.55, o.a + (peur ? sin(u * 9) * 0.5 : floor(t * 0.3 + i * 0.4) * 1.3), peur ? sin(u * 30) * 0.25 : 0); });
      citrouilles.forEach((g, i) => { const s = g.userData.s, r = sin(t * 1.6 + i * 2) * 0.03, h = (t + i * 1.4) % 8 < 0.45 ? abs(sin(((t + i * 1.4) % 8) / 0.45 * PI)) : 0; g.scale.set(s * (1 - r - h * 0.08), s * (1 + r + h * 0.16), s * (1 - r - h * 0.08)); g.position.y = g.userData.y + h * 0.22; g.rotation.z = sin(t * 1.1 + i) * 0.03; });
      taupes.forEach((g, i) => { const n = floor((t + i * 2.9) / 6.5), q = (t + i * 2.9) % 6.5, k = doux(0.4, 0.8, q) - doux(4.2, 4.5, q); g.position.y = g.userData.y - 0.62 + k * 0.72; g.visible = k > 0.02; g.rotation.y = hasard(n + i) * 2 - 1 + sin(t * 1.6) * 0.7 * k; });
      { const k = (t * 0.02) % 1, x = k < 0.5 ? k * 2 : 2 - k * 2; escargot.position.x = escargot.userData.x + x * 1.6; escargot.rotation.y = k < 0.5 ? PI / 2 : -PI / 2; escargot.scale.z = 1.1 * (1 + sin(t * 2.4) * 0.09); }
      { const s = sin(t * 1.5); dame.rotation.y = dame.userData.a + sin(t * 0.45) * 0.35; dame.rotation.x = 0.13 + s * 0.06; bD[0].rotation.set(-1.0 + s * 0.2, 0, -0.1); bD[1].rotation.set(-1.0 - s * 0.2, 0, 0.1); }
    },
  };
}
