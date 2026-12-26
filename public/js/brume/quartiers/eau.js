// Eaux vives : cascade, ruisseau et bassin, construits à partir des repères laissés par Blender.
import * as THREE from 'three';
import { uN } from '../paquet.js';

const V = (p) => new THREE.Vector3(...p), matiere = (uT, corps, extra = '') => new THREE.ShaderMaterial({ transparent: true, uniforms: { uT, uN, ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog) }, fog: true, vertexShader: 'varying vec2 v; varying vec3 p;\n#include <fog_pars_vertex>\nvoid main(){ v = uv; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader: `uniform float uT, uN; varying vec2 v; varying vec3 p;\n#include <fog_pars_fragment>\nfloat h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5); } float br(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }\nvoid main(){ vec3 fonce = mix(vec3(.05, .56, .80), vec3(.06, .16, .50), uN), clair = mix(vec3(.45, .90, 1.), vec3(.20, .36, .85), uN), blanc = mix(vec3(.95, 1., 1.), vec3(.55, .66, 1.), uN), c; float a = 1.; ${corps} gl_FragColor = vec4(c, a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}`, side: THREE.DoubleSide, ...extra });

// Ruban d'eau le long d'une courbe ; large(k) : demi-largeur de 0 à 1.
export function ruban(ctx, points, large, chute = false) {
  const c = new THREE.CatmullRomCurve3(points.map(V)), n = 60, m = 6, P = [], U = [], I = [], L = c.getLength(), haut = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= n; i++) { const k = i / n, q = c.getPointAt(k), t = c.getTangentAt(k), s = chute ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3().crossVectors(t, haut).normalize(), l = large(k); for (let j = 0; j <= m; j++) { const e = (j / m) * 2 - 1; P.push(q.x + s.x * e * l, q.y + (chute ? 0 : -0.05 * e * e), q.z + s.z * e * l + (chute ? (1 - e * e) * 0.22 : 0)); U.push(j / m, k * L); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j; I.push(a, a + m + 1, a + 1, a + 1, a + m + 1, a + m + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const corps = chute ? 'float f = br(vec2(v.x * 11., v.y * .8 - uT * 3.2)), g = br(vec2(v.x * 24., v.y * 1.6 - uT * 4.6)), e = abs(v.x * 2. - 1.); c = mix(fonce, clair, f); c = mix(c, blanc, smoothstep(.52, .72, f * .6 + g * .45 + e * .18 + v.y * .03)); a = smoothstep(1., .9, e + f * .12);'
    : 'float e = abs(v.x * 2. - 1.), f = br(vec2(v.x * 5., v.y * 1.1 - uT * 1.5)), g = br(vec2(v.x * 9. + 4., v.y * 2.1 - uT * 2.2)); c = mix(fonce, clair, f * .6 + e * .3); c = mix(c, blanc, smoothstep(.66, .78, f * .55 + g * .5) * .85 + smoothstep(.80, .92, e + g * .12) * .75);';
  const o = new THREE.Mesh(g, matiere(ctx.uT, corps)); o.renderOrder = chute ? 2 : 1; ctx.root.add(o); return o;
}
// Bassin rond, avec des ronds dans l'eau autour du point de chute.
export function bassin(ctx, [x, y, z, r], [cx, cz]) {
  const o = new THREE.Mesh(new THREE.CircleGeometry(r, 40).rotateX(-Math.PI / 2), matiere(ctx.uT, `vec2 q = p.xz - vec2(${cx.toFixed(2)}, ${cz.toFixed(2)}); float d = length(q), w = sin(d * 7. - uT * 6.) * exp(-d * .7), f = br(p.xz * 1.6 + uT * .3); c = mix(fonce, clair, f * .55); c = mix(c, blanc, smoothstep(.28, .5, w) * .7 + smoothstep(1.15, .5, d + f * .4));`)); o.position.set(x, y, z); ctx.root.add(o); return o;
}
