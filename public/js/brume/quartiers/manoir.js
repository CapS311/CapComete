// Le Manoir : fontaine aux planètes, paon qui fait la roue, ombres aux fenêtres, majordome, jardinier et ses cisailles.
import * as THREE from 'three';
import { PI, TAU, sin, cos, min, max, abs, floor, V, mix, doux, angle, bras, chemin, sansOmbre, hasard } from './outils.js';

export function manoir(ctx) {
  const { mobiles: M, poser, points, table: { ancres: A } } = ctx; if (!A.fontaine) return null;
  const [soleil] = M.soleil, [a1] = M.armille1, [a2] = M.armille2, [paon] = M.paon, roue = poser('roue_paon', 0, 0.62, -0.28, 0, 1, paon), ronde = chemin(A.paon), [major] = M.majordome, bM = bras(ctx, major, 'bras_violet'), [taille] = M.jardinier_m, bT = bras(ctx, taille, 'bras_vert'), cisailles = poser('cisailles', 0, -0.55, 0.3, 0, 1, bT[1]), [girouette] = M.girouette_m, ombres = [...M.silhouetteA, ...M.silhouetteB], [fx, fy, fz] = A.fontaine[0];
  sansOmbre(...bM, ...bT, cisailles, ...ombres, girouette);
  // ---------- Fontaine : quatre jets du bord vers la vasque, une gerbe au centre, étoiles autour du soleil ----------
  const eau = { mat: { blending: THREE.NormalBlending } }, goutte = 'if (d > .85) discard; gl_FragColor = vec4(mix(vec3(.66, .9, 1.), vec3(1.), smoothstep(.7, .1, d)) * mix(1., .62, uN), .9);';
  points(Array.from({ length: 150 }, (_, i) => [V(fx, fy - 1.05, fz), 0.17, '#ffffff']), goutte, { move: 'float k = fract(uT * .85 + seed * 9.), a = (floor(fract(seed * 5.3) * 4.) + .5) * 1.5708 + (fract(seed * 91.) - .5) * .06, r = mix(2.35, .95, k); p += vec3(cos(a) * r, .35 + k * 3.7 - k * k * 3.0, sin(a) * r);', ...eau });
  points(Array.from({ length: 70 }, () => [V(fx, fy, fz), 0.14, '#ffffff']), goutte, { move: 'float k = fract(uT * .95 + seed * 5.), a = seed * 90.; p += vec3(cos(a) * k * .95, .1 + k * 1.5 - k * k * 2.6, sin(a) * k * .95);', ...eau });
  points(Array.from({ length: 24 }, (_, i) => [V(fx, fy + 1.6, fz), 0.3, i % 2 ? '#ffe48a' : '#bfa8ff']), 'float a = pow(1. - d, 1.7) * (.5 + .5 * sin(uT * 3. + s * 50.)); gl_FragColor = vec4(c * a * mix(.55, 1.5, uN), 1.);', { move: 'float a = uT * .5 + seed * 50., r = 1.7 + sin(seed * 33.) * .4; p += vec3(cos(a) * r, sin(uT * .8 + seed * 20.) * .9, sin(a) * r);' });
  let fier = 0;
  return {
    update(t, dt, nuit) {
      soleil.rotation.y = t * 0.4; soleil.scale.setScalar(1 + sin(t * 1.6) * 0.03); a1.rotation.set(0.45 + sin(t * 0.3) * 0.12, t * 0.6, 0.2); a2.rotation.set(-0.5, -t * 0.85, 0.35 + sin(t * 0.4) * 0.12);
      // paon : il marche, s'arrête, déploie sa roue et frémit
      { const T = 15, n = floor(t / T), u = t % T, k = n + doux(0, 7, u); ronde.place(paon, k * 0.31); const va = u < 7 ? sin(min(1, u / 7) * PI) : 0; paon.position.y += abs(sin(t * 6)) * 0.05 * va; if (u > 7) paon.rotation.y = angle(paon.rotation.y, 0.1, doux(7, 8, u)); else if (u < 0.8) paon.rotation.y = angle(0.1, paon.rotation.y, doux(0, 0.8, u)); fier = doux(8, 9.2, u) - doux(13.6, 14.6, u); roue.scale.set(mix(0.16, 1, fier), mix(0.85, 1, fier), 1); roue.rotation.x = mix(-1.75, -0.12, fier) + sin(t * 30) * 0.025 * fier; paon.rotation.z = sin(t * 6) * 0.04 * va; }
      // ombres aux fenêtres : elles passent, regardent, plongent
      ombres.forEach((g, i) => { const u = (t + i * 2.7) % (8 + i), k = doux(1, 1.35, u) - doux(4.6, 4.85, u); g.visible = k > 0.02; g.scale.set(1.05, 1.05 * max(0.02, k), 1.05); g.position.x = g.userData.x + sin(t * 1.3 + i * 2) * 0.16; g.rotation.z = sin(t * 2.1 + i) * 0.07; });
      { const u = t % 9, k = doux(3, 3.8, u) - doux(5.4, 6.2, u); major.rotation.x = k * 0.5; major.rotation.y = major.userData.a + sin(t * 0.4) * 0.12; bM[0].rotation.set(-0.3 - k * 0.2, 0, -0.15 + k * 0.1); bM[1].rotation.set(mix(-0.25, -1.3, k), 0, 0.15 - k * 0.9); }
      { const s = abs(sin(t * 5)) * doux(-0.2, 0.2, sin(t * 0.7)); taille.rotation.y = taille.userData.a + sin(t * 0.5) * 0.3; taille.position.y = taille.userData.y + s * 0.03; bT[0].rotation.set(-1.45, 0, 0.35 - s * 0.25); bT[1].rotation.set(-1.45, 0, -0.35 + s * 0.25); cisailles.rotation.set(1.45, 0, 0); cisailles.scale.x = 1 + s * 1.4; }
      girouette.rotation.y = sin(t * 0.31) * 1.3;
    },
  };
}
