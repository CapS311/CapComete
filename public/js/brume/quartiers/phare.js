// Le Phare et le départ : optique qui balaie la baie la nuit, gardien qui salue, fanions, pavillons, marchands.
import * as THREE from 'three';
import { LUEUR, ETEINT } from '../paquet.js';
import { PI, TAU, sin, cos, min, max, abs, V, mix, doux, angle, atan2, hypot, bras, nuee, sansOmbre } from './outils.js';

export function phare(ctx) {
  const { mobiles: M, table: { ancres: A }, root } = ctx; if (!A.phare) return null;
  const [px, py, pz] = A.phare[0], [optique] = M.optique, [gardien] = M.gardien, bG = bras(ctx, gardien, 'bras_bleu'), marchands = [M.marchand1[0], M.marchand2[0]], bM = marchands.map((g, i) => bras(ctx, g, i ? 'bras_orange' : 'bras_violet')), pavillons = [1, 2, 3].map((i) => M[`pavillon${i}`][0]);
  sansOmbre(...bG, ...bM.flat(), optique); const fanions = 'rjbv'.split('').map((c) => M[`fanion_${c}`] ?? []), L = fanions.flat(), nuees = fanions.map((l) => nuee(ctx, l));
  // ---------- Deux faisceaux opposés, plus larges et plus pâles vers le bout ----------
  const forme = new THREE.CylinderGeometry(2.6, 0.32, 30, 28, 1, true).translate(0, 15, 0).rotateX(PI / 2), mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, ...LUEUR, uniforms: { k: { value: 0 } }, vertexShader: 'varying float v; varying vec3 n, e; void main(){ v = position.z / 30.; vec4 m = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); e = normalize(-m.xyz); gl_Position = projectionMatrix * m; }', fragmentShader: 'uniform float k; varying float v; varying vec3 n, e; void main(){ float b = pow(abs(dot(normalize(n), normalize(e))), 1.6); gl_FragColor = vec4(vec3(1., .86, .5) * b * pow(1. - v, 1.7) * k, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n' + ETEINT + '}' });
  const tete = new THREE.Group(); tete.position.set(px, py, pz); root.add(tete); for (const a of [0, PI]) { const f = new THREE.Mesh(forme, mat); f.rotation.set(-0.02, a, 0, 'YXZ'); f.frustumCulled = false; f.renderOrder = 3; tete.add(f); }
  // ---------- La tour se replie comme une longue-vue quand elle passerait entre la caméra et ce qu'on regarde ----------
  const [fut] = M.phare_fut, [lanterne] = M.phare_tete, pied = fut.userData.y, haute = lanterne.userData.y - pied, foyer = py - lanterne.userData.y; let plie = 0;
  const gene = () => { const w = ctx.monde; if (!w || w.atelier?.on) return false; const { eye: a, look: b } = w, dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz; if (L > 700 || L < 1) return false; const k = ((px - a.x) * dx + (pz - a.z) * dz) / L; return k > -0.2 && k < 0.92 && hypot(a.x + dx * k - px, a.z + dz * k - pz) < 4.4 && mix(a.y, b.y, k) < 13; };
  let vu = 0;
  return {
    update(t, dt, nuit) {
      plie = mix(plie, gene() ? 1 : 0, min(1, dt * 5)); { const e = mix(1, 0.1, plie), g = mix(1, 0.5, plie), y = pied + haute * e; fut.scale.y = e; lanterne.position.y = y; lanterne.scale.setScalar(g); optique.position.y = tete.position.y = y + foyer * g; optique.scale.setScalar(g); }
      optique.rotation.y = tete.rotation.y = t * 0.55; mat.uniforms.k.value = 0.5 * nuit * (1 - plie); tete.visible = nuit > 0.03;
      // gardien : il se tourne vers ce qu'on regarde et salue
      { const r = ctx.monde?.look ?? ctx.map.nodes[0], g = gardien, d = hypot(r.x - g.position.x, r.z - g.position.z), la = d < 12; vu = mix(vu, la ? 1 : 0, min(1, dt * 3)); g.rotation.y = angle(g.rotation.y, la ? atan2(r.x - g.position.x, r.z - g.position.z + 2) : g.userData.a + sin(t * 0.4) * 0.5, min(1, dt * 3)); g.position.y = g.userData.y + abs(sin(t * 3.4)) * 0.07 * vu; bG[1].rotation.set(mix(-0.35, -2.8, vu), 0, 0.25 + sin(t * 8) * 0.35 * vu); bG[0].rotation.set(-0.35 + sin(t * 1.3) * 0.08, 0, -0.5); }
      L.forEach((g, i) => { g.rotation.x = 0.15 + sin(t * 3.1 + i * 0.8) * 0.32 + sin(t * 5.3 + i) * 0.1; }); for (const n of nuees) n.maj();
      pavillons.forEach((g, i) => { g.rotation.y = 0.25 + sin(t * 1.6 + i * 0.7) * 0.22; g.scale.x = 1 + sin(t * 4 + i) * 0.03; });
      marchands.forEach((g, i) => { const c = sin(t * 0.6 + i * 2), u = doux(0.2, 0.7, c); g.position.y = g.userData.y + abs(sin(t * 3.2)) * 0.07 * u; g.rotation.y = g.userData.a + sin(t * 0.8 + i) * 0.28; bM[i][1].rotation.set(mix(-0.9, -2.5, u) + sin(t * 7) * 0.2 * u, 0, 0.3); bM[i][0].rotation.set(-1.0 + sin(t * 2.2 + i) * 0.12, 0, -0.15); });
    },
  };
}
