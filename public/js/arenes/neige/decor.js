// La banquise : mer, ciel à aurores, plateau en morceaux, neige qui garde les traces, boules, manchots (objets sculptés dans blender/neige.py). Construit une seule fois.
import * as THREE from 'three';
import { NEIGE as K, MORCEAUX, TOUR, bord, milieu } from '/shared/neige.js';
import { COLORS } from '/shared/content.js';
import { packMaterials, packMeshes, instances } from '../../brume/paquet.js';
import { simple, EAU } from '../../brume/matieres.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), MER = -7, BANC = [-15.4, -2.1, -13], SOLEIL = [-16, 24, 15];
const PI = Math.PI, TAU = PI * 2, N = 512, COTE = 19; // neige : image de N × N hauteurs, sur COTE unités
const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const hasard = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p, q) => alea(p * 1.37 + q * 57.3, 3); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };

// ---------- Neige : une image des hauteurs, creusée par les boules et les pas ----------
function manteau(renderer) {
  const neuf = new Float32Array(N * N), grain = new Float32Array(N * N), H = new Float32Array(N * N), demi = new Uint16Array(N * N), T = new THREE.DataTexture(demi, N, N, THREE.RedFormat, THREE.HalfFloatType), demiNeuf = new Uint16Array(N * N), P = N / COTE, enDemi = THREE.DataUtils.toHalfFloat; T.minFilter = T.magFilter = THREE.LinearFilter;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / P, z = j / P, k = j * N + i; grain[k] = hasard(x * 5.5, z * 5.5) * 0.6 + hasard(x * 13, z * 13) * 0.4; neuf[k] = (hasard(x * 0.9, z * 0.9) - 0.5) * 0.09 + (hasard(x * 2.3 + 9, z * 2.3) - 0.5) * 0.045 + (grain[k] - 0.5) * 0.016; demiNeuf[k] = enDemi(neuf[k]); }
  const u = { tHaut: { value: T }, uCote: { value: COTE }, uTemps: { value: 0 } }, m = simple(renderer, 'neige', { color: '#fbfdff', roughness: 0.72 }, { monde: false, taille: 2.6, relief: 0.4, contraste: 0.3 }), avant = m.onBeforeCompile;
  m.onBeforeCompile = (s, q) => {
    avant.call(m, s, q); Object.assign(s.uniforms, u);
    s.vertexShader = `attribute float suit; uniform sampler2D tHaut; uniform float uCote; varying vec3 vN2;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec2 nu = position.xz / uCote + .5; transformed.y += texture2D(tHaut, nu).r * suit; vN2 = vec3(nu, suit);');
    s.fragmentShader = `uniform sampler2D tHaut; uniform float uCote, uTemps; varying vec3 vN2; float nHaut = 0.;\n${s.fragmentShader}`
      .replace('#include <map_fragment>', '#include <map_fragment>\n nHaut = texture2D(tHaut, vN2.xy).r * vN2.z; { float cr = smoothstep(-.02, -.24, nHaut); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.50, .74, .98), cr * .62); }')
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        { float e = 1.3 / ${N}.; vec2 d = vec2(texture2D(tHaut, vN2.xy + vec2(e, 0.)).r - texture2D(tHaut, vN2.xy - vec2(e, 0.)).r, texture2D(tHaut, vN2.xy + vec2(0., e)).r - texture2D(tHaut, vN2.xy - vec2(0., e)).r) / (2. * e * uCote); normal = normalize(normal - vAxes * vec3(d.x, 0., d.y) * vN2.z * 1.25); }`)
      .replace('#include <opaque_fragment>', `{ vec2 c = vPo.xz * 26., i = floor(c), f = fract(c) - .5; float h = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453), px = fwidth(c.x) + fwidth(c.y); outgoingLight += vec3(.8, .95, 1.) * step(.965, h) * smoothstep(.34, .0, length(f)) * pow(max(0., sin(h * 900. + uTemps * 1.7 + dot(normalize(vViewPosition), vec3(9., 7., 5.)) * 4.)), 6.) * smoothstep(1.6, .5, px) * 1.3; }\n#include <opaque_fragment>`);
  };
  const cle = m.customProgramCacheKey(); m.customProgramCacheKey = () => `manteau-${cle}`;
  let sale = true; const efface = () => { H.set(neuf); demi.set(demiNeuf); sale = true; };
  // Creuse un sillon d'un point à l'autre. w : demi-largeur ; f : fond ; b : hauteur du bourrelet.
  const creuse = (x0, z0, x1, z1, w, f, b) => {
    const W = w * 1.55, i0 = Math.max(0, Math.floor((Math.min(x0, x1) - W + COTE / 2) * P)), i1 = Math.min(N - 1, Math.ceil((Math.max(x0, x1) + W + COTE / 2) * P)), j0 = Math.max(0, Math.floor((Math.min(z0, z1) - W + COTE / 2) * P)), j1 = Math.min(N - 1, Math.ceil((Math.max(z0, z1) + W + COTE / 2) * P)), dx = x1 - x0, dz = z1 - z0, l = dx * dx + dz * dz || 1e-6;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = (i + 0.5) / P - COTE / 2, z = (j + 0.5) / P - COTE / 2, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / l)), k = j * N + i, d = Math.hypot(x - x0 - dx * t, z - z0 - dz * t) / (w * (0.93 + grain[k] * 0.14)); if (d > 1.5) continue;
      if (d < 1) { const y = -f * (1 - d ** 3.2) * (0.86 + grain[k] * 0.28); if (y < H[k]) { H[k] = y; demi[k] = enDemi(y); } } else if (b && H[k] > -0.05) { const y = b * Math.sin((d - 1) * TAU) * (0.45 + grain[k]); if (y > H[k]) { H[k] = y; demi[k] = enDemi(y); } }
    }
    sale = true;
  };
  const haut = (x, z) => { const i = Math.floor((x + COTE / 2) * P), j = Math.floor((z + COTE / 2) * P); return i < 0 || j < 0 || i >= N || j >= N ? 0 : H[j * N + i]; };
  efface(); return { m, u, efface, creuse, haut, envoie() { if (sale) { T.needsUpdate = true; sale = false; } } };
}
// Dessus enneigé d'un morceau (i : 0 au centre) : une grille fine et un bord qui retombe sur la glace.
function dessus(i) {
  const k = i === 0 ? 0 : i > K.PARTS[1] ? 2 : 1, n = K.PARTS[k] || 1, j = i - 1 - (k === 2 ? K.PARTS[1] : 0), a0 = k ? TOUR[k] + j / n * TAU : 0, a1 = a0 + TAU / n, pas = 0.115, nu = Math.ceil((a1 - a0) * K.RAYON[k] / pas), nv = Math.ceil((K.RAYON[k] - (k ? K.RAYON[k - 1] : 0)) / pas), P = [], S = [], R = [], I = [], C = k ? milieu(i) : [0, 0];
  const pt = (u, v) => { const a = a0 + (a1 - a0) * u, r0 = k ? bord(k - 1, a) : 0.001, r = r0 + (bord(k, a) - r0) * v; return [Math.sin(a) * r, Math.cos(a) * r]; };
  for (let q = 0; q <= nv; q++) for (let p = 0; p <= nu; p++) { const [x, z] = pt(p / nu, q / nv); P.push(x, 0, z); S.push(1); R.push(0, 1, 0); }
  const id = (p, q) => q * (nu + 1) + p; for (let q = 0; q < nv; q++) for (let p = 0; p < nu; p++) I.push(id(p, q), id(p, q + 1), id(p + 1, q), id(p + 1, q), id(p, q + 1), id(p + 1, q + 1));
  // Tranche : une bande par côté, bombée vers l'extérieur sur le bord du plateau
  const bande = (pts, nx, gros, sens) => { const deb = P.length / 3, L = gros ? [[0, 0, 1, 0.9], [0.06, -0.05, 0.75, 0.55], [0.1, -0.15, 0.35, 0.1], [0.085, -0.27, 0.1, -0.1], [0.02, -0.38, 0, -0.35], [-0.08, -0.45, 0, -0.6]] : [[0, 0, 1, 0.5], [0, -0.14, 0.5, 0], [0, -0.45, 0, 0]], m = pts.length; for (const [d, y, s, h] of L) pts.forEach(([x, z], p) => { const [ex, ez] = nx(x, z, p), g = gros ? 1 + Math.sin(p * 1.7) * 0.3 + Math.sin(p * 0.61 + i) * 0.35 : 1, l = Math.hypot(1, h); P.push(x + ex * d * g, y * (gros ? 0.8 + 0.3 * g : 1), z + ez * d * g); S.push(s); R.push(ex / l, h / l, ez / l); }); for (let q = 0; q < L.length - 1; q++) for (let p = 0; p < m - 1; p++) { const a = deb + q * m + p, b = a + m; sens ? I.push(a, b, a + 1, a + 1, b, b + 1) : I.push(a, a + 1, b, a + 1, b + 1, b); } };
  const ligne = (f, c) => Array.from({ length: c + 1 }, (_, p) => f(p / c)), rad = (s) => (x, z) => { const l = Math.hypot(x, z) || 1; return [x / l * s, z / l * s]; }, cote = (a, s) => () => [Math.cos(a) * s, -Math.sin(a) * s];
  bande(ligne((u) => pt(u, 1), nu), rad(1), true, true); if (k) { bande(ligne((u) => pt(u, 0), nu), rad(-1), false, false); bande(ligne((v) => pt(0, v), nv), cote(a0, -1), false, true); bande(ligne((v) => pt(1, v), nv), cote(a1, 1), false, false); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(R, 3)); g.setAttribute('suit', new THREE.Float32BufferAttribute(S, 1)); g.setIndex(I); g.computeBoundingSphere(); return { g, c: C };
}
// Boule de neige : une sphère un peu cabossée.
function boule(seg, creux = 0.045) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), p = g.attributes.position, v = V(), b = (x, y, z) => Math.sin(x * 3.1 + y * 2.3) * Math.sin(y * 3.7 - z * 2.1) * Math.sin(z * 2.9 + x * 1.7) + 0.5 * Math.sin(x * 7.3 + 1) * Math.sin(y * 6.1 + z * 5.3) * Math.sin(z * 7.7); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); v.multiplyScalar(1 + b(v.x, v.y, v.z) * creux); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const n = g.attributes.normal, w = seg + 1; for (let j = 0; j <= Math.round(seg * 0.7); j++) { const a = j * w, c = a + seg; v.set(n.getX(a) + n.getX(c), n.getY(a) + n.getY(c), n.getZ(a) + n.getZ(c)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(c, v.x, v.y, v.z); } return g;
}
const COUCHER = 'vec3(.98, .50, .62)';
function ciel(uT) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(330, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: uT }, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float t; varying vec3 d;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float v(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      vec3 voile(float a, float y, float k, float base, float haut, vec3 bas, vec3 cime){ float l = base +   .04 * sin(a * 2.3 + k + t * .11) + .05 * sin(a * 5.1 - t * .17 + k * 2.) * .7 + .03 * v(vec2(a * 6. + k, t * .2)); float q = (y - l) / haut; float r = .45 + .55 * v(vec2(a * 34. + sin(a * 9. + t * .3) * 2., t * .35 + k)) * (.6 + .8 * v(vec2(a * 9. - t * .12, k))); float i = smoothstep(-.10, .06, q) * exp(-max(q, 0.) * 2.6) * r * smoothstep(.15, .6, v(vec2(a * 1.6 + k * 3.1, t * .05)) + .25); return mix(bas, cime, smoothstep(.1, 1.05, q)) * i; }
      void main(){ vec3 e = normalize(d); float y = max(e.y, 0.), a = atan(e.x, -e.z); vec3 c = mix(${COUCHER}, vec3(.42, .22, .72), smoothstep(.0, .17, y)); c = mix(c, vec3(.075, .075, .38), smoothstep(.12, .48, y)); c = mix(c, vec3(.018, .024, .15), smoothstep(.4, 1., y));
        vec2 s = vec2(a * 70., e.y * 74.), i = floor(s); float g = h(i); float et = step(.955, g) * smoothstep(.32, .0, length(fract(s) - .5)) * (.55 + .45 * sin(t * 2. + g * 400.)); c += vec3(.9, .95, 1.) * et * smoothstep(.1, .4, y) * 1.1;
        c += voile(a, y, 0., .10, .22, vec3(.10, 1.15, .62), vec3(.50, .25, 1.)) * .95 + voile(a, y, 2.4, .22, .32, vec3(.12, .95, .85), vec3(.95, .25, .85)) * .7 + voile(a + .7, y, 4.7, .07, .16, vec3(.35, 1.1, .55), vec3(.3, .5, 1.)) * .5;
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.renderOrder = -0.9; return m;
}
function ocean(uT) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(640, 640).rotateX(-PI / 2), new THREE.ShaderMaterial({ fog: false, uniforms: { t: uT }, vertexShader: 'varying vec3 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float t; varying vec3 p; ${EAU}
      float bloc(vec2 q, vec3 c){ return smoothstep(c.z + 4.5, c.z - 1., length(q - c.xy)); }
      void main(){ float clair = max(max(bloc(p.xz, vec3(0., 0., 4.5)), bloc(p.xz, vec3(-29., -25., 13.)) ), max(bloc(p.xz, vec3(32., -27., 14.)), bloc(p.xz, vec3(-15.4, -13., 3.)))); vec3 c = mix(vec3(.012, .115, .30), vec3(.03, .50, .66), clair * .8);
        c = eau(c * 1.25, p, t * .8, .36, vec3(-16., 9., -34.), vec3(.80, .46, .82), vec3(.10, .34, .62)); float l = length(p.xz - cameraPosition.xz); c = mix(c, vec3(.62, .36, .72), smoothstep(60., 210., l) * .75);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); m.position.y = MER; m.frustumCulled = false; return m;
}

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), uT = { value: 0 }, uPx = { value: 1 }, des = (n) => pack.filter((p) => p.name === n), { table } = pack;
  root.add(ciel(uT), ocean(uT)); const fixe = packMeshes(des('decor'), M); fixe.traverse((o) => { o.castShadow = false; }); root.add(fixe);
  const banc = packMeshes(des('banc'), M); banc.position.set(...BANC); banc.traverse((o) => { o.castShadow = false; }); root.add(banc);
  for (const p of des('sapin')) root.add(instances(p, M, table.sapins.map((s) => [...s, 0, 0, 0]), false));
  // ---------- Plateau ----------
  const neige = manteau(renderer), blocs = [];
  for (let i = 0; i <= MORCEAUX; i++) { const { g, c } = dessus(i), grp = new THREE.Group(), bouge = new THREE.Group(), glace = packMeshes(des(`p${i}`), M), top = new THREE.Mesh(g, neige.m); glace.traverse((o) => { o.castShadow = false; o.receiveShadow = true; }); top.receiveShadow = true; for (const o of [glace, top]) { o.position.set(-c[0], 0, -c[1]); bouge.add(o); } grp.add(bouge); root.add(grp); blocs.push({ grp, c, a: Math.atan2(c[0], c[1]), y: 0, v: 0, t: 0, tombe: false, vu: 0 }); }
  // ---------- Boules ----------
  const forme = boule(40), matB = simple(renderer, 'neige', { color: '#f7fbff', roughness: 0.7 }, { taille: 2.1, relief: 0.9, contraste: 0.5 }), matG = simple(renderer, 'neige', { color: '#d6f1ff', roughness: 0.5, emissive: '#1f9dff', emissiveIntensity: 0.5 }, { taille: 2.1, relief: 0.9, contraste: 0.5 });
  const avantG = matG.onBeforeCompile, cleG = matG.customProgramCacheKey(); matG.onBeforeCompile = (s, q) => { avantG.call(matG, s, q); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '{ float b = 1. - abs(dot(normal, normalize(vViewPosition))); outgoingLight = mix(outgoingLight, vec3(.10, .62, 1.25), pow(b, 1.6) * .85); }\n#include <opaque_fragment>'); }; matG.customProgramCacheKey = () => `geante-${cleG}`;
  const boules = Array.from({ length: 28 }, () => { const m = new THREE.Mesh(forme, matB); m.castShadow = m.receiveShadow = true; m.visible = false; root.add(m); return m; });
  const halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: uT }, vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; vec4 c = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.); float s = length(instanceMatrix[0].xyz); c.xy += position.xy * s; c.z -= s * .2; gl_Position = projectionMatrix * c; }', fragmentShader: 'uniform float t; varying vec2 u; void main(){ float d = length(u), a = atan(u.y, u.x); float r = .75 + .25 * sin(a * 7. + t * 1.6) * sin(a * 3. - t); float e = max(0., 1. - abs(sin(a * 4. + t * .5)) * 3.5) * smoothstep(1., .5, d); gl_FragColor = vec4(mix(vec3(.12, .62, 1.), vec3(.75, .97, 1.), e), smoothstep(1., .42, d) * r * .4 + e * .4); }' }), 10); halo.frustumCulled = false; halo.count = 0; root.add(halo);
  // ---------- Éclats de neige, poudre et eau ----------
  const eclats = new THREE.InstancedMesh(boule(9, 0.42), simple(renderer, 'neige', { color: '#ffffff' }, { taille: 1.4 }), 420); eclats.frustumCulled = false; eclats.castShadow = true; eclats.count = 0; eclats.setColorAt(0, new THREE.Color('#fff')); root.add(eclats);
  const NP = 360, pp = new Float32Array(NP * 3), ps = new Float32Array(NP * 2), pc = new Float32Array(NP * 3), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('s', new THREE.BufferAttribute(ps, 2)); pg.setAttribute('teint', new THREE.BufferAttribute(pc, 3));
  const poudre = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { px: uPx }, vertexShader: 'attribute vec2 s; attribute vec3 teint; uniform float px; varying float a; varying vec3 c; void main(){ a = s.y; c = teint; vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = min(260., s.x * 900. / -m.z) * px; }', fragmentShader: 'varying float a; varying vec3 c; void main(){ vec2 q = gl_PointCoord - .5; float d = length(q) * 2.; float f = smoothstep(1., .0, d); if (a * f < .01) discard; gl_FragColor = vec4(c, a * f * f); }' })); poudre.frustumCulled = false; poudre.renderOrder = 3; root.add(poudre);
  // Flocons qui descendent doucement
  const NF = 420, fp = new Float32Array(NF * 3); for (let i = 0; i < NF; i++) fp.set([(alea(i, 1) - 0.5) * 44, alea(i, 2) * 24, 16 - alea(i, 3) * 44], i * 3); const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  const flocons = new THREE.Points(fg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: uT, px: uPx }, vertexShader: 'uniform float t, px; varying float a; void main(){ vec3 p = position; float n = p.x * 3.1; p.y = mod(p.y - t * (.7 + .3 * sin(n)), 24.) - 5.; p.x += sin(t * .6 + n) * .8; p.z += cos(t * .5 + n * 2.) * .6; vec4 m = modelViewMatrix * vec4(p, 1.); a = smoothstep(19., 14., p.y) * smoothstep(4., 9., -m.z); gl_Position = projectionMatrix * m; gl_PointSize = clamp(85. / -m.z, 1.5, 7.) * px; }', fragmentShader: 'varying float a; void main(){ float f = smoothstep(1., .2, length(gl_PointCoord - .5) * 2.) * a * .75; if (f < .01) discard; gl_FragColor = vec4(1., 1., 1., f); }' })); flocons.frustumCulled = false; flocons.renderOrder = 4; root.add(flocons);
  // ---------- Manchots, qui s'agitent quand ça chauffe ----------
  const lot = (n, k) => des(n).map((p) => { const m = new THREE.InstancedMesh(p.geo, M[p.mat], k); m.frustumCulled = false; m.castShadow = false; m.setColorAt(0, new THREE.Color('#fff')); root.add(m); return m; }), PL = [...table.manchots, [BANC[0] - 3.3, BANC[1], BANC[2] - 1.3, 0.9, 0.95], [BANC[0] + 3.0, BANC[1], BANC[2] - 1.7, 0.6, 0.8]], corps = lot('manchot', PL.length), echarpes = lot('echarpe', PL.length), ailes = lot('aile', PL.length * 2);
  const flammes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), 14); flammes.frustumCulled = false; root.add(flammes);
  const o3 = new THREE.Object3D(), bras = new THREE.Object3D(), ton = new THREE.Color(), blanc = new THREE.Color('#fff'), m4 = new THREE.Matrix4(); o3.rotation.order = bras.rotation.order = 'YXZ'; PL.forEach((_, i) => { for (const l of [corps, ailes]) for (const m of l) for (let q = 0; q < (l === ailes ? 2 : 1); q++) m.setColorAt(l === ailes ? i * 2 + q : i, blanc); for (const m of echarpes) m.setColorAt(i, ton.set(COLORS[i % 8])); });
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, blocs, neige, boules, matB, matG, halo, eclats, poudre: { g: pg, p: pp, s: ps, c: pc, n: NP }, uPx,
    anime(t, joie) {
      uT.value = neige.u.uTemps.value = t; matG.emissiveIntensity = 0.16 + 0.1 * Math.sin(t * 6);
      PL.forEach(([x, y, z, a, s], i) => {
        const e = Math.max(0, Math.sin(t * (7 + alea(i, 4) * 3) + i * 2)) * joie, w = Math.sin(t * (1.5 + joie * 6) + i * 1.7); o3.position.set(x, y + e * 0.34, z); o3.rotation.set(0.05 + joie * 0.05, a + Math.sin(t * 0.6 + i * 2.3) * 0.3, w * (0.05 + joie * 0.07)); o3.scale.setScalar(s * 1.05); o3.updateMatrix(); for (const m of corps) m.setMatrixAt(i, o3.matrix); for (const m of echarpes) m.setMatrixAt(i, o3.matrix);
        for (const c of [-1, 1]) { bras.position.set(c * 0.45, 1.0, 0.02); bras.rotation.set(0, 0, c * (0.28 + joie * (0.9 + 0.7 * Math.sin(t * 16 + i)))); bras.updateMatrix(); m4.multiplyMatrices(o3.matrix, bras.matrix); for (const m of ailes) m.setMatrixAt(i * 2 + (c > 0 ? 1 : 0), m4); }
      }); for (const m of [...corps, ...echarpes, ...ailes]) m.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < 14; i++) { const k = (t * 1.1 + i / 14) % 1, a = i * 2.4; o3.position.set(-21.5 + Math.sin(a + t) * 0.34 * (1 - k), -5.1 + k * 1.9, -20.5 + Math.cos(a) * 0.3 * (1 - k)); o3.rotation.set(0, 0, 0); o3.scale.set(0.34 * (1 - k) + 0.02, 0.5 * (1 - k) + 0.05, 0.34 * (1 - k) + 0.02); o3.updateMatrix(); flammes.setMatrixAt(i, o3.matrix); flammes.setColorAt(i, ton.setRGB(1, 0.5 - k * 0.3, 0.1)); } flammes.instanceMatrix.needsUpdate = flammes.instanceColor.needsUpdate = true;
    } };
}
