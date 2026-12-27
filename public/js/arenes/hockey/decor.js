// Décor de Palets givrés : la glace, les traces de patins, les cages, les gardiens et la tribune (objets sculptés dans blender/hockey.py).
import * as THREE from 'three';
import { TEAM_COLORS } from '/shared/content.js';
import { HOCKEY as K, PATINOIRES } from '/shared/hockey.js';
import { packMaterials, packMeshes, neuve } from '../../brume/paquet.js';
import { teinte } from './joueurs.js';

const C = (c) => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z), RANGS = 4, PLACES = 15, TRACES = 260;

function glace() { // lignes peintes sous une glace brillante, un peu rayée ; le demi-cercle devant chaque cage a la couleur de l'équipe qui la défend
  const u = { uR: { value: V(13, 7.4, 2) }, cA: { value: C(TEAM_COLORS[0]) }, cB: { value: C(TEAM_COLORS[1]) } }, m = new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.45, clearcoatRoughness: 0.14 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vG; uniform vec3 uR, cA, cB; float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float bru(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      float trait(float d, float l){ return smoothstep(l + .025, l - .025, abs(d)); }
      float etoile(vec2 p, float r){ float a = atan(p.x, p.y), k = 6.28318 / 5.; a = abs(mod(a + k * .5, k) - k * .5); vec2 q = length(p) * vec2(sin(a), cos(a)); vec2 A = vec2(0., r), B = r * .48 * vec2(sin(k * .5), cos(k * .5)); return dot(q - A, normalize(vec2(A.y - B.y, B.x - A.x))); }`)
      .replace('#include <map_fragment>', `vec2 p = vG, q = abs(p); vec2 e = q - (uR.xy - ${K.COIN.toFixed(1)}); float bord = length(max(e, 0.)) + min(max(e.x, e.y), 0.) - ${K.COIN.toFixed(1)}; if (bord > .25) discard;
        vec3 c = mix(vec3(.50, .82, 1.), vec3(.68, .92, 1.), bru(p * .35 + 4.)); c += .05 * smoothstep(.62, .75, bru(vec2(p.x * .5 + p.y * .9, p.y * 7. - p.x * 5.))) + .04 * smoothstep(.65, .8, bru(vec2(p.x * 6. + p.y * 5., p.x * .6 - p.y * .5) + 30.));
        vec3 rouge = vec3(.93, .22, .22), bleu = vec3(.16, .42, .92); float L = uR.x - ${K.CAGE.X.toFixed(1)}, coin = uR.x - 5.1, r0 = length(p), r1 = length(q - vec2(coin, uR.y * .52)), g = length(vec2(L - q.x, p.y));
        vec3 eq = p.x < 0. ? cA : cB; c = mix(c, mix(c, eq * eq * 1.1 + .06, .5), smoothstep(uR.z + .62, uR.z + .58, g) * step(q.x, L)); c = mix(c, rouge, trait(g - uR.z - .6, .05) * step(q.x, L));
        c = mix(c, bleu, trait(q.x - uR.x * .33, .13)); c = mix(c, rouge, trait(p.x, .1) * step(2.1, r0)); c = mix(c, bleu, trait(r0 - 2.1, .06)); c = mix(c, vec3(1., .72, .12), smoothstep(.03, -.03, etoile(p, 1.15)));
        c = mix(c, rouge, max(trait(q.x - L, .045), max(trait(r1 - 1.45, .045), smoothstep(.2, .16, r1)))); c = mix(c, vec3(.93, .97, 1.), smoothstep(-.55, .1, bord + .25 * bru(p * 2.)) * .8); diffuseColor.rgb = c;`);
  };
  const o = new THREE.Mesh(new THREE.PlaneGeometry(27, 16).rotateX(-Math.PI / 2), m); o.receiveShadow = true; return { o, u };
}
function traces() { // fines rayures blanches laissées par les patins ; elles s'effacent en quelques secondes
  const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); g.index = b.index; for (const k of ['position', 'uv', 'normal']) g.setAttribute(k, b.attributes[k]);
  const a = new THREE.InstancedBufferAttribute(new Float32Array(TRACES * 4), 4), n = new THREE.InstancedBufferAttribute(new Float32Array(TRACES * 3).fill(-99), 3); g.setAttribute('seg', a); g.setAttribute('ne', n); g.instanceCount = TRACES; const t = { value: 0 };
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t }, vertexShader: 'attribute vec4 seg; attribute vec3 ne; uniform float t; varying float k; varying vec2 w; void main(){ vec2 a = seg.xy, b = seg.zw, d = b - a; float l = length(d); d = l > .001 ? d / l : vec2(1., 0.); vec2 n = vec2(-d.y, d.x); vec2 p = mix(a, b, position.x + .5) + d * position.x * .06 + n * position.z * ne.y; k = clamp(1. - (t - ne.x) / 5., 0., 1.) * ne.z; w = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x, .012, p.y, 1.); }', fragmentShader: 'varying float k; varying vec2 w; void main(){ gl_FragColor = vec4(1., 1., 1., k * smoothstep(0., .35, w.y) * smoothstep(1., .65, w.y)); }' })); o.frustumCulled = false; o.renderOrder = 1; let i = 0;
  return { o, t, ajoute(x0, z0, x1, z1, large = 0.06, force = 0.7) { a.setXYZW(i, x0, z0, x1, z1); n.setXYZ(i, t.value, large, force); a.needsUpdate = n.needsUpdate = true; i = (i + 1) % TRACES; }, vide() { n.array.fill(-99); n.needsUpdate = true; } };
}

export function patinoire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), pieces = Object.fromEntries(pack.map((p) => [p.name, p.geo])), matieres = Object.fromEntries(pack.map((p) => [p.name, p.mat]));
  const mesh = (n, mat = M[matieres[n]]) => { const o = new THREE.Mesh(pieces[n], mat); o.castShadow = o.receiveShadow = true; return o; };
  const decor = packMeshes(pack.filter((p) => p.name === 'decor'), M); root.add(decor); const G = glace(), T = traces(); G.o.position.y = 0.001; root.add(G.o, T.o);
  const bandes = PATINOIRES.map((_, i) => { const o = mesh(`bande${i}`); root.add(o); return o; }), cages = [-1, 1].map((s) => { const g = new THREE.Group(); g.add(mesh('cage')); g.rotation.y = s < 0 ? Math.PI : 0; root.add(g); return g; });
  const gardiens = [0, 1].map((t) => { const g = new THREE.Group(), corps = new THREE.Group(); corps.add(mesh('gardien'), mesh('gardien_tenue', neuve(renderer, matieres.gardien_tenue, { color: C(TEAM_COLORS[t]) }))); const ailes = [-1, 1].map((s) => { const a = new THREE.Group(); a.add(mesh('aile'), mesh('gant', neuve(renderer, matieres.gant, { color: C(TEAM_COLORS[t]) }))); a.position.set(s * 0.44, 0.98, 0.04); corps.add(a); return a; }); g.add(corps); root.add(g); return { g, corps, ailes, x: 0, z: 0, etire: 0 }; });
  const N = RANGS * PLACES, copies = (n) => { const o = new THREE.InstancedMesh(pieces[n], M[matieres[n]], N); o.frustumCulled = false; o.castShadow = true; root.add(o); return o; }, public_ = copies('public'), tenues = copies('public_tenue');
  const gens = Array.from({ length: N }, (_, i) => { const r = Math.floor(i / PLACES), k = i % PLACES, x = (k - (PLACES - 1) / 2) * 1.33 + (r % 2 ? 0.3 : -0.3); return { x, y: 0.56 + r * 0.7, z: -10.05 - r * 1.3, t: x < 0 ? 0 : 1, f: Math.random() * 6.28, s: 0.82 + Math.random() * 0.2 }; }); gens.forEach((q, i) => tenues.setColorAt(i, C(TEAM_COLORS[q.t]).offsetHSL(0, 0, (Math.random() - 0.5) * 0.08)));
  const palet = mesh('palet'), coupe = mesh('coupe'); root.add(palet, coupe); coupe.visible = false;
  root.traverse((o) => { o.userData.partage = true; });
  return { root, pieces, uni: (n) => M[matieres[n]], glace: G, traces: T, bandes, cages, gardiens, public_, tenues, gens, palet, coupe,
    taille(i) { const [X, Z] = PATINOIRES[i], L = K.CAGE.L[i]; bandes.forEach((b, k) => { b.visible = k === i; }); G.u.uR.value.set(X, Z, L); cages.forEach((c, k) => { c.position.set((k ? 1 : -1) * (X - K.CAGE.X), 0, 0); c.scale.set(1, 1, L); }); } };
}
