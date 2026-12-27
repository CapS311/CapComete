// Paris au pied de la tour (blender/paris.py). Chaque immeuble sait quel prout l'emporte ; sa position dépend seulement du temps écoulé.
import * as THREE from 'three';
import { PROUT as K } from '/shared/prout.js';
import { CARTE, HAUT, GLSL, uVille } from './matieres.js';
import { V, C, borne, hasard, CENDRE } from './effets.js';

const SOL = K.SOL, VIDE = new THREE.Matrix4().makeScale(0, 0, 0), TAU = Math.PI * 2, SECTEUR = TAU / 12, EAU = SOL - 1.3;
export const SOLEIL = [14, 26, 20]; // direction du soleil : même valeur que « dir » dans prout.js
export const seine = (x) => -78 - 16 * Math.sin(x * 0.022 + 0.4);
const pente = (x) => 16 * 0.022 * Math.cos(x * 0.022 + 0.4), berge = (x, z) => Math.abs(z - seine(x)) / Math.hypot(1, pente(x));
// Monuments : modèle, x, z, angle, taille, rayon laissé libre.
const LIEUX = [['arc', -46, -122, 0.35, 1.15, 13], ['sacre', 62, -168, -0.35, 1.25, 25], ['invalides', 44, -52, -0.6, 1, 12], ['notredame', 88, -112, -0.6, 1.05, 14], ['pyramide', -88, -104, 0.5, 1.2, 12], ['roue', 12, -118, 0.1, 1.3, 13], ['arc', 40, 118, Math.PI, 1, 12], ['invalides', -70, 60, 2.2, 1.1, 13]];
// Endroit d'où sort Poséidon : dans la Seine, un peu à gauche.
export const BAIN = V(-20, SOL, seine(-20));

const PONTS = [-62, 26, 120], LARG = 9.2, PIERRES = ['#ffffff', '#f6f2ee', '#fff0da', '#f4e2d8', '#eef0f4', '#fbe6c0', '#ffeee6'], STORES = ['#ff3a3a', '#2f7cff', '#28b060', '#ffc02e', '#ff7a2a', '#d23a8a', '#ffffff'], TOITS = ['#eef0f4', '#bccadf', '#93a5c0', '#ddd2c8', '#76879f', '#cfa995'], VERTS = ['#ffffff', '#e6f2b0', '#c4e08a', '#fff0a0', '#d8ffc0'];

// Carte des ombres : le soleil balaie une fois le plan des hauteurs. Rouge : hauteur de l'ombre des immeubles ; vert : celle de la tour et des arbres ; bleu : pénombre au pied des murs.
function carteOmbres(formes) {
  const N = 2048, k = N / CARTE, H = [new Float32Array(N * N), new Float32Array(N * N)], pied = new Uint8Array(N * N);
  for (const { x, z, ry = 0, w, d, h, legere = false } of formes) { // h : hauteur en un point du repère local, ou nombre
    const c = Math.cos(ry), s = Math.sin(ry), R = Math.hypot(w, d) / 2, l = H[+legere], f = typeof h === 'function' ? h : () => h;
    for (let j = Math.max(0, Math.floor((z - R) * k + N / 2)); j < Math.min(N, (z + R) * k + N / 2); j++) for (let i = Math.max(0, Math.floor((x - R) * k + N / 2)); i < Math.min(N, (x + R) * k + N / 2); i++) {
      const dx = (i + 0.5 - N / 2) / k - x, dz = (j + 0.5 - N / 2) / k - z, u = dx * c - dz * s, v = dx * s + dz * c; if (Math.abs(u) > w / 2 || Math.abs(v) > d / 2) continue; const e = f(u, v); if (e > l[j * N + i]) l[j * N + i] = e; if (!legere && e > 2) pied[j * N + i] = 255;
    }
  }
  const [sx, sy, sz] = SOLEIL, pas = sx / sz, baisse = sy / sz / k, S = H.map((h) => { // du côté du soleil vers le côté opposé
    const o = new Float32Array(N * N), lu = (t, j, q) => { const i = Math.floor(q), e = q - i; return i < 0 || i >= N - 1 ? 0 : t[j * N + i] * (1 - e) + t[j * N + i + 1] * e; };
    for (let j = N - 2; j >= 0; j--) for (let i = 0; i < N; i++) o[j * N + i] = Math.max(0, Math.max(lu(h, j + 1, i + pas), lu(o, j + 1, i + pas)) - baisse); return o;
  });
  let ao = Float32Array.from(pied); for (const r of [5, 5]) for (const [a, b] of [[1, N], [N, 1]]) { const o = new Float32Array(N * N); for (let j = 0; j < N; j++) { let t = 0; for (let i = -r; i < N; i++) { if (i + r < N) t += ao[(i + r) * a + j * b]; if (i - r > 0) t -= ao[(i - r - 1) * a + j * b]; if (i >= 0) o[i * a + j * b] = t / (2 * r + 1); } } ao = o; }
  const D = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { D[i * 4] = Math.min(255, S[0][i] / HAUT[0] * 255); D[i * 4 + 1] = Math.min(255, S[1][i] / HAUT[1] * 255); D[i * 4 + 2] = ao[i]; D[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(D, N, N); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

function terrain(root, M) {
  const eclaire = (m, avant) => { m.onBeforeCompile = (s) => { for (const [k, u] of Object.entries({ ...uVille, tBitume: { value: M.tex('av-bitume', 'couleur') }, tDalle: { value: M.tex('av-trottoir', 'couleur') } })) s.uniforms[k] = u; s.vertexShader = `varying vec3 vP;\n${s.vertexShader}`.replace('#include <project_vertex>', '#include <project_vertex>\n vP = (modelMatrix * vec4(transformed, 1.)).xyz;'); s.fragmentShader = `varying vec3 vP; uniform sampler2D tBitume, tDalle;\n${GLSL}${s.fragmentShader}`; avant(s); s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', 'float plein = mix(soleilVille(vP), 1., sale); reflectedLight.directDiffuse *= plein; reflectedLight.directSpecular *= plein;\n#include <lights_fragment_maps>'); }; m.customProgramCacheKey = () => m.name; return M.reflete(m); };
  const riviere = 'float zr = -78. - 16. * sin(vP.x * .022 + .4), s = abs(vP.z - zr) / sqrt(1. + pow(.352 * cos(vP.x * .022 + .4), 2.)), sale = degats(vP.xz);';
  const matSol = eclaire(new THREE.MeshStandardMaterial({ roughness: 0.92, envMapIntensity: 0.25, name: 'sol-paris' }), (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `
      ${riviere} if (s < 9.2) discard; vec2 p = vP.xz; float r = length(p), a = atan(p.x, -p.y), n1 = vz(p * .7), n2 = vz(p * .09), n3 = vz(p * 3.1), g = vz(p * 9.);
      vec3 bit = texture2D(tBitume, p / 5.).rgb * 1.05, dal = texture2D(tDalle, p / 3.4).rgb * vec3(1.12, 1.06, .95), her = mix(vec3(.10, .24, .035), vec3(.23, .40, .07), n1 * .5 + n3 * .3 + g * .2) * (.85 + .3 * n2), sable = vec3(.60, .44, .25) * (.86 + .16 * n1 + .12 * g);
      vec3 c = dal; float d = abs(fract((r - 27.) / 10. + .5) - .5) * 10., rues = step(22., r) * step(r, 236.);
      float av = abs(fract(a / ${SECTEUR.toFixed(5)} + .5) - .5) * ${SECTEUR.toFixed(5)} * r, mi = abs(fract(a / ${SECTEUR.toFixed(5)}) - .5) * ${SECTEUR.toFixed(5)} * r; mi = mix(99., mi, step(72., r));
      float chaussee = min(min(5. - d - 1.0, av - 2.3), mi - .8), quai = abs(s - 11.3) - .75; chaussee = min(chaussee, quai); float px = fwidth(r) + .02;
      c = mix(c, bit, smoothstep(px, -px, chaussee) * rues); c *= 1. - .45 * smoothstep(.12 + px, .0, abs(chaussee - .06)) * rues; // bordure du trottoir
      c = mix(c, vec3(.82), smoothstep(px, 0., av - .05) * step(.45, fract(r * .5)) * step(30., r) * rues * .8); c = mix(c, vec3(.82), step(abs(5. - d - 2.1), .32) * step(.5, fract((r - 27.) / 40.)) * step(av, 2.1) * step(.5, fract(av * 1.6)) * rues * .75); // axe et passages piétons
      float mars = smoothstep(9.2, 9., abs(p.x)) * step(17., abs(p.y)) * step(-64., p.y) * step(p.y, 98.); vec3 pre = mix(sable, her, step(1.7, abs(p.x)) * step(abs(p.x), 7.2)); pre = mix(pre, sable, step(abs(mod(p.y, 24.) - 12.), 1.2)); pre = mix(pre, her * vec3(.55, .7, .6), step(abs(abs(p.x) - 7.05), .18) * step(1.2, abs(mod(p.y, 24.) - 12.)));
      float fl = step(abs(abs(p.x) - 2.15), .3) * step(1.2, abs(mod(p.y, 24.) - 12.)); vec3 fleur = mix(vec3(.75, .03, .06), mix(vec3(.9, .55, .03), vec3(.85, .75, .8), step(.6, hz(floor(p * 5.)))), step(.45, hz(floor(p * 5.) + 7.))); pre = mix(pre, mix(her * .6, fleur, step(.35, g)), fl); c = mix(c, pre, mars);
      float rond_ = smoothstep(24., 23.8, r); vec3 parc = mix(sable, her, step(1.7, abs(p.x)) * step(1.7, abs(p.y)) * step(1., abs(r - 19.8))); c = mix(c, parc, rond_);
      float bois = smoothstep(228., 236., r + n2 * 6.); vec2 q = floor(p / 5.5); float hh = hz(q), par = step(.72, vz(p * .02)); vec2 f = abs(fract(p / 5.5) - .5); vec3 toits = mix(vec3(.23, .29, .36), mix(vec3(.42, .22, .13), vec3(.5, .44, .34), step(.5, fract(hh * 7.))), step(.55, hh)) * (.75 + .4 * step(f.x, f.y)); toits = mix(vec3(.3, .29, .27), toits, step(max(f.x, f.y), .39)); c = mix(c, mix(toits, her * .8, par), bois);
      c = mix(c, vec3(.62, .56, .46) * (.8 + .4 * n1), smoothstep(9.75, 9.65, s)); float ao = texture2D(tOmbre, vP.xz / ${CARTE.toFixed(1)} + .5).b; c *= 1. - .5 * ao * (1. - sale);
      vec3 boue = mix(vec3(.16, .17, .045), vec3(.055, .05, .03), smoothstep(.35, .7, n1)) * (.7 + .6 * g); c = mix(c, boue, sale * .85);
      diffuseColor.rgb = c;`); });
  const sol = new THREE.Mesh(new THREE.CircleGeometry(520, 96).rotateX(-Math.PI / 2), matSol); sol.position.y = SOL; sol.frustumCulled = false; root.add(sol);
  // La Seine, en contrebas des quais : vaguelettes, reflets du ciel, teinte verte dans les zones polluées.
  const matEau = eclaire(new THREE.MeshStandardMaterial({ roughness: 0.12, envMapIntensity: 1.5, name: 'eau-paris' }), (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `${riviere} vec2 p = vP.xz; float prof = smoothstep(9.2, 4., s); vec3 c = mix(vec3(.05, .27, .25), vec3(.012, .13, .17), prof) * (.8 + .4 * vz(p * .12 + t * .05)); diffuseColor.rgb = mix(c, vec3(.14, .24, .015), sale * .8);`)
    .replace('#include <normal_fragment_maps>', `{ vec2 q = vP.xz; float e = .12, loin_ = clamp(1. - length(vViewPosition) / 260., .15, 1.);
      #define VA(v) (vz((v) * .9 + vec2(t * .5, t * .3)) + .6 * vz((v) * 2.1 - vec2(t * .7, -t * .4)) + .35 * vz((v) * 4.7 + t * .9))
      float h0 = VA(q), hx = VA(q + vec2(e, 0.)), hy = VA(q + vec2(0., e)); normal = normalize((viewMatrix * vec4(normalize(vec3((h0 - hx) / e * .13 * loin_, 1., (h0 - hy) / e * .13 * loin_)), 0.)).xyz); }`); });
  const P = [], U = [], I = [], bord = (x, e) => { const g = pente(x), l = Math.hypot(1, g); return [x + g / l * e, seine(x) - e / l]; }; // point à la distance e de l'axe du fleuve (positif : rive droite)
  const nappe = (e0, y0, e1, y1) => { const o = P.length / 3; for (let i = 0; i <= 160; i++) { const x = -300 + i * 3.75, a = bord(x, e0), b = bord(x, e1); P.push(a[0], y0, a[1], b[0], y1, b[1]); U.push(x / 2.6, 0, x / 2.6, (Math.abs(e1 - e0) + Math.abs(y1 - y0)) / 2.6); if (i) I.push(o + i * 2 - 2, o + i * 2, o + i * 2 - 1, o + i * 2, o + i * 2 + 1, o + i * 2 - 1); } };
  const forme = () => { const g = new THREE.BufferGeometry(), n = P.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex([...I]); g.setAttribute('teinte', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(0.75), 3)); g.setAttribute('jour', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(0.46), 3)); g.computeVertexNormals(); P.length = U.length = I.length = 0; return g; };
  nappe(-9.6, EAU, 9.6, EAU); const eau = new THREE.Mesh(forme(), matEau); eau.frustumCulled = false; root.add(eau);
  const mur = new THREE.Group(); for (const [a, b, c, d] of [[9.2, EAU - 0.5, 9.2, SOL + 0.42], [9.2, SOL + 0.42, 9.5, SOL + 0.42], [9.5, SOL + 0.42, 9.5, SOL], [-9.2, SOL + 0.42, -9.2, EAU - 0.5], [-9.5, SOL + 0.42, -9.2, SOL + 0.42], [-9.5, SOL, -9.5, SOL + 0.42]]) { nappe(a, b, c, d); const m = new THREE.Mesh(forme(), M.pierre); m.frustumCulled = false; mur.add(m); } root.add(mur);
  return sol;
}

export function ville(root, pack, M, model, uT) {
  uVille.t = uT; const sol = terrain(root, M);
  // Îlots en couronnes autour de la tour, coupés par douze avenues, la Seine et le Champ-de-Mars. Les immeubles se touchent ; au bout de chaque rangée, un immeuble d'angle à rotonde.
  const L = { imm0: [], imm1: [], imm2: [], imm3: [], loin0: [], loin1: [] }, tous = [], arbres = []; let g = 0;
  const libre = (x, z) => berge(x, z) > 16.6 && !(Math.abs(x) < 15.5 && z > -70 && z < 104) && !LIEUX.some(([, lx, lz, , , lr]) => Math.hypot(x - lx, z - lz) < lr + 4);
  for (let k = 0; k < 21; k++) {
    const r = 27 + k * 10, parts = r > 72 ? 2 : 1;
    for (let q = 0; q < 12 * parts; q++) {
      const ang = SECTEUR / parts, marge = [3.9 / r, (parts > 1 ? 1.9 : 3.9) / r], a0 = q * ang + marge[parts > 1 ? q % 2 : 0], a1 = (q + 1) * ang - marge[parts > 1 ? 1 - q % 2 : 0], long = (a1 - a0) * r, n = Math.round(long / LARG); if (!n || long / n < 6) continue;
      const pl = Array.from({ length: n }, (_, i) => { const a = a0 + (i + 0.5) / n * (a1 - a0); return { a, x: Math.sin(a) * r, z: -Math.cos(a) * r }; }).map((p) => ({ ...p, ok: libre(p.x, p.z) }));
      pl.forEach(({ a, x, z, ok }, i) => { g++; if (!ok) return; const debut = !pl[i - 1]?.ok, fin = !pl[i + 1]?.ok, type = r > 72 ? `loin${g % 2}` : debut || fin ? 'imm3' : `imm${Math.floor(hasard(g * 3) * 2.99)}`, b = { x, z, r, a, ry: Math.PI - a + (fin && !debut ? Math.PI : 0), s: 1, sx: long / n / LARG * (r < 60 ? 1.03 : 1.01), h: 0.94 + hasard(g + 77) * 0.13, g, qui: -1, etat: -1 }; L[type].push(b); tous.push(b); });
    }
  }
  const arbre = (x, z, t = 1) => { if (PONTS.some((q) => Math.hypot(x - q, z - seine(q)) < 20 && Math.abs(x - q) < 6) || LIEUX.some(([, lx, lz, , , lr]) => Math.hypot(x - lx, z - lz) < lr)) return; const i = arbres.length, r = Math.hypot(x, z); arbres.push({ x, z, r, a: Math.atan2(x, -z), ry: i * 1.7, s: (0.82 + hasard(i + 31) * 0.4) * t, g: i + 5000, qui: -1, etat: -1 }); };
  for (let i = 0; i < 12; i++) for (let r = 30; r < 200; r += r < 75 ? 5 : 10) for (const s of [-1, 1]) { const a = i * SECTEUR, x = Math.sin(a) * r + Math.cos(a) * s * 3.1, z = -Math.cos(a) * r + Math.sin(a) * s * 3.1; if (berge(x, z) > 13.5 && !(Math.abs(x) < 14 && z > -70 && z < 104)) arbre(x, z, 0.85); }
  for (let z = -60; z < 100; z += 5.2) if (Math.abs(z) > 17) for (const x of [-12.4, -9.9, 9.9, 12.4]) if (berge(x, z) > 13.5) arbre(x, z + (Math.abs(x) > 11 ? 2.6 : 0));
  for (let x = -170; x < 170; x += 6.5) for (const e of [-12.9, 12.9]) { const p = pente(x), l = Math.hypot(1, p); arbre(x + p / l * e, seine(x) - e / l); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + 0.12; if (Math.abs(Math.sin(a)) > 0.16 && Math.abs(Math.cos(a)) > 0.16) arbre(Math.sin(a) * 21.8, Math.cos(a) * 21.8, 0.9); }
  // Un modèle répété : une série par matière, toutes posées au même endroit.
  const copies = (n, l, teintes = {}) => { const p = pack.filter((q) => q.name === n), s = p.map(({ geo, mat }) => { const i = new THREE.InstancedMesh(geo, M[mat], Math.max(1, l.length)); i.frustumCulled = false; i.count = l.length; if (teintes[mat]) l.forEach((b, k) => i.setColorAt(k, C(teintes[mat][Math.floor(hasard(b.g * 11 + mat.length) * teintes[mat].length)]))); root.add(i); return i; }); for (const i of s) i.instanceMatrix = s[0].instanceMatrix; return s[0]; };
  const teintes = { pierre: PIERRES, facade: PIERRES, toile: STORES, zinc: TOITS }, series = Object.entries(L).map(([n, l]) => ({ l, m: copies(n, l, teintes) })); series.push({ l: arbres, m: copies('arbre', arbres, { feuilles: VERTS }) });
  const ruines = copies('ruine', tous); tous.forEach((b, i) => { b.rang = i; ruines.setMatrixAt(i, VIDE); });
  const lieux = LIEUX.map(([n, x, z, ry, s], i) => { const m = model(n); m.position.set(x, SOL, z); m.rotation.y = ry; m.scale.setScalar(s); root.add(m); return { m, x, z, ry, s, r: Math.hypot(x, z), a: Math.atan2(x, -z), g: 9000 + i * 13, qui: -1, etat: -1, lourd: true }; });
  for (const x of PONTS) { const m = model('pont'); m.position.set(x, SOL - 0.9, seine(x)); m.rotation.y = Math.atan(pente(x)); root.add(m); }
  const bateaux = [-44, 70, 8].map((x, i) => { const m = model('bateau'); root.add(m); return { m, x, i }; });
  const ballons = [[-34, 8, -92, 1.5], [46, 14, -128, 1.8], [84, 3, -84, 1.3], [-92, 18, -140, 2]].map(([x, y, z, s], i) => { const m = model('montgolfiere'); m.scale.setScalar(s); root.add(m); return { m, x, y, z, i, r: Math.hypot(x, z), a: Math.atan2(x, -z), qui: -1 }; });
  const MASSES = { arc: [[0, 0, 12, 5.4, (u) => (Math.abs(u) < 2.4 ? 0 : 12)]], invalides: [[0, 0, 15, 7, 6.4], [0, 0.6, 5.6, 5.6, 14]], notredame: [[0, -3, 8, 15, (u) => 10 - Math.abs(u) * 1.5], [0, 5.1, 8.8, 3.4, (u) => (Math.abs(u) > 1.3 ? 13.4 : 8)]], pyramide: [[0, 0, 7.6, 7.6, (u, v) => 5.6 - 1.45 * Math.max(Math.abs(u), Math.abs(v))], [0, -8.4, 17, 3.6, 6.4]], sacre: [[0, 0, 32, 32, (u, v) => { const e = Math.hypot(u, v); return e > 16 ? 0 : 8.5 * borne((16.6 - e) / 7.5); }], [0, 0, 11, 8, 15], [0, 0, 5, 5, 24]] };
  uVille.tOmbre.value = carteOmbres([
    ...tous.map((b) => ({ x: b.x, z: b.z, ry: b.ry, w: LARG * b.sx, d: 6.5, h: (u, v) => (6.5 + 2 * borne(1 - Math.abs(v) / 3) ** 0.7) * b.h })), ...arbres.filter((b) => b.r < 215).map((b) => ({ x: b.x, z: b.z, w: 2.3 * b.s, d: 2.3 * b.s, legere: true, h: (u, v) => (Math.hypot(u, v) > 1.15 * b.s ? 0 : 3.4 * b.s) })),
    ...LIEUX.flatMap(([n, x, z, ry, s]) => (MASSES[n] ?? []).map(([dx, dz, w, d, h]) => ({ x: x + (dx * Math.cos(ry) + dz * Math.sin(ry)) * s, z: z + (dz * Math.cos(ry) - dx * Math.sin(ry)) * s, ry, w: w * s, d: d * s, h: (u, v) => (typeof h === 'function' ? h(u / s, v / s) : h) * s }))),
    { x: 0, z: 0, w: 28, d: 28, legere: true, h: (u, v) => { const e = Math.max(Math.abs(u), Math.abs(v)), c = Math.min(Math.abs(u), Math.abs(v)); if (e < 3.4) return 38; const y = 40 * (1 - ((e - 3.4) / 9.6) ** (1 / 2.1)); return e < 13 && (y > 10 || c > 4.5) ? Math.max(0, y) : 0; } },
  ]);

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), axe = V(), e = new THREE.Euler(), at = V(), ech = V(), brule = []; let plan = [], cle = '';
  let large = 1, haut = 1; // écrasement de l'immeuble en cours
  const pose = (b, tau, f, style = 'souffle') => { // tau : secondes depuis que le souffle a touché l'immeuble ; style : façon dont il disparaît
    large = haut = 1; at.set(b.x, SOL, b.z); q.setFromEuler(e.set(0, b.ry, 0)); if (tau < 0) return true; const z = hasard(b.g + 1);
    if (style === 'monte') { const y = 3 * tau + (5 + 6 * z) * tau * tau; at.y += y; at.x += Math.sin(tau * 2 + b.g) * 2; q.setFromEuler(e.set(tau * (z - 0.5) * 2, b.ry + tau, tau * (z - 0.4))); return y < 95; }
    if (style === 'enfonce') { at.y -= tau * tau * 9; q.setFromEuler(e.set((z - 0.5) * tau, b.ry, (z - 0.4) * tau)); return tau < 1.5; }
    if (style === 'tombe') { const a = Math.min(1, tau * 1.1) ** 2 * Math.PI / 2; at.y -= Math.max(0, tau - 1) * 6; q.premultiply(q2.setFromAxisAngle(axe.set(-Math.cos(b.a), 0, -Math.sin(b.a)), a)); return tau < 2.2; }
    if (style === 'aplati') { haut = 1 - 0.94 * borne(tau * 4); large = 1 + 0.35 * borne(tau * 4); return tau < 2; }
    if (style === 'danse') { const s = Math.abs(Math.sin(tau * 7 + b.g)); at.y += s * 6; haut = 0.8 + s * 0.45; large = 1.12 - s * 0.2; q.setFromEuler(e.set(0, b.ry + tau, Math.sin(tau * 7) * 0.15)); return tau < 3.2; }
    if (style === 'fusee') { const v = Math.max(0, tau - z * 0.7), y = 20 * v * v; at.y += y; at.x += Math.sin(tau * 40) * 0.15; return y < 115; }
    if (style === 'gonfle') { large = 1 + 0.9 * borne(tau * 1.2); haut = 1 + 0.5 * borne(tau * 1.2) + Math.sin(tau * 14) * 0.05; return tau < 1 + z * 0.6; }
    if (style === 'spirale') { const u = tau / (1.8 + z * 0.8), s = plan.at(-1), c = b.qui >= 0 ? plan[b.qui] : s, X = Math.sin(c.a) * 72, Z = -Math.cos(c.a) * 72, w = u * 5, r = 1 - u * u, dx = b.x - X, dz = b.z - Z; at.set(X + (dx * Math.cos(w) - dz * Math.sin(w)) * r, SOL + u * u * 44, Z + (dx * Math.sin(w) + dz * Math.cos(w)) * r); q.setFromEuler(e.set(tau * 3, b.ry, tau * 2)); large = haut = 1 - u * 0.5; return u < 1; }
    const p = 0.55 + 0.7 * f, h = z, vy = (9 + h * 20) * p, v = (10 + hasard(b.g + 2) * 22) * p, y = vy * tau - 11 * tau * tau; if (y < -9) return false;
    const w = (hasard(b.g + 3) - 0.5) * 9 * tau; at.set(b.x + Math.sin(b.a) * v * tau, SOL + y, b.z - Math.cos(b.a) * v * tau); q.setFromEuler(e.set(w, b.ry + w * 0.6, (hasard(b.g + 4) - 0.5) * 9 * tau)); return true;
  };
  return {
    sol, plan: () => plan,
    // Répartit les dégâts : à chaque prout son secteur de la ville, d'autant plus large et profond qu'il est puissant.
    prepare(ordre, styles = []) {
      const k = ordre.map((o) => o[2]).join() + styles.join() + ordre.length; if (k === cle) return; cle = k; const n = ordre.length;
      plan = ordre.map(([, , f], i) => ({ f, style: styles[i], a: i === n - 1 ? 0.12 : (n > 2 ? -1 + 2 * ((i * 0.618 + 0.18) % 1) : -0.7), l: 0.13 + 0.55 * f * f + 0.12 * f, r: 48 + 145 * f, p: 0.3 + 0.68 * f, n: 0, lieux: 0 }));
      for (const b of [...tous, ...arbres, ...lieux, ...ballons]) { b.qui = plan.findIndex((s, i) => s.f > 0.1 && Math.abs(Math.atan2(Math.sin(b.a - s.a), Math.cos(b.a - s.a))) < s.l && b.r < s.r && (b.lourd ? s.f > 0.5 : hasard(b.g + 7 * i || b.i) < s.p)); if (b.qui >= 0 && b.rang !== undefined) plan[b.qui].n++; if (b.qui >= 0 && b.lourd) plan[b.qui].lieux++; b.etat = -1; }
    },
    // faits : prouts déjà terminés ; cours et tau : celui qui souffle ; fin : secondes depuis le souffle de la kill cam, qui rase tout.
    // lim : jusqu'où va le souffle de la kill cam.
    maj(time, faits, cours, tau, fin, lim = 999) {
      brule.length = 0; const u = uVille.z.value;
      for (let i = 0; i < 8; i++) { const s = plan[i], w = !s || s.f < 0.1 ? 0 : i < faits ? 1 : i === cours && tau > 0 ? borne(tau / (s.r / (60 + 50 * s.f))) : 0; if (s) u[i].set(s.a, s.l, s.r, w * (0.45 + 0.55 * s.f)); else u[i].w = 0; } uVille.rk.value = fin > 0 ? Math.min(fin * 62, lim) : 0;
      const temps = (b) => (b.qui >= 0 && b.qui < faits ? 99 : b.qui >= 0 && b.qui === cours && fin <= 0 ? tau - b.r / (60 + 50 * plan[cours].f) : fin > 0 && b.r < lim ? fin - b.r / 62 : -1), fdt = (b) => (fin > 0 || b.qui !== cours ? 'souffle' : plan[cours]?.style), fdb = (b) => (b.qui >= 0 && b.qui <= cours ? plan[b.qui]?.f ?? 1 : 1);
      for (const { l, m } of series) {
        let change = false;
        for (let i = 0; i < l.length; i++) {
          const b = l[i], tb = temps(b), etat = tb < 0 ? 0 : tb > 8 ? 2 : 1; if (etat === b.etat && etat !== 1) { if (etat === 2 && b.rang !== undefined && b.g % 9 === 0) brule.push(b); continue; }
          change = true; b.etat = etat; const la = pose(b, tb, fdb(b), fdt(b)); m.setMatrixAt(i, la ? m4.compose(at, q, ech.set(b.s * (b.sx || 1) * large, b.s * (b.h || 1) * haut, b.s * large)) : VIDE);
          if (b.rang !== undefined) { ruines.setMatrixAt(b.rang, tb < 0 ? VIDE : m4.compose(at.set(b.x, SOL, b.z), q.setFromEuler(e.set(0, b.g, 0)), ech.setScalar(b.s * borne(tb * 3)))); ruines.instanceMatrix.needsUpdate = true; if (tb > 0.3 && b.g % 9 === 0) brule.push(b); }
        }
        if (change) m.instanceMatrix.needsUpdate = true;
      }
      for (const b of lieux) { const tb = temps(b), la = pose(b, tb, fdb(b) * 1.1, fdt(b)); b.m.visible = la; if (la) { b.m.position.copy(at); b.m.quaternion.copy(q); b.m.scale.set(b.s * large, b.s * haut, b.s * large); } }
      for (const b of ballons) { const tb = temps(b), la = tb < 5; b.m.visible = la; if (la) { const k = Math.max(0, tb); b.m.position.set(b.x + Math.sin(time * 0.13 + b.i) * 4 + Math.sin(b.a) * k * 45, b.y + Math.sin(time * 0.3 + b.i * 2) * 1.6 + k * 16, b.z - Math.cos(b.a) * k * 45); b.m.rotation.set(k * 5, time * 0.1 + b.i, k * 3); } }
      for (const b of bateaux) { const x = ((b.x + time * 1.6 + 130) % 260) - 130; b.m.position.set(x, EAU + 0.12 + Math.sin(time * 1.4 + b.i) * 0.12 + Math.max(0, fin - 1) * 30, seine(x)); b.m.rotation.set(Math.max(0, fin - 1) * 4, Math.atan(pente(x)), Math.sin(time + b.i) * 0.03); b.m.visible = fin < 4; }
    },
    // Feux et fumées des quartiers touchés.
    feux(E, time, force = 1) {
      const c = [C('#ffe07a', 1.5), C('#ff9a35', 1.5), C('#ff5a2b', 1.4)]; let k = 0;
      for (const b of brule) { if (k++ > 60) break; for (let i = 0; i < 3; i++) { const u = (time * (0.9 + hasard(b.g + i) * 0.5) + i / 3) % 1; E.flamme(b.x + Math.sin(b.g + i * 2) * 1.6, SOL + 0.6 + u * 4, b.z + Math.cos(b.g + i * 2) * 1.6, (1 - u) * 1.35 * force, 1.6, c[Math.min(2, Math.floor(u * 3))]); } if (k < 42) for (let i = 0; i < 5; i++) { const u = (time * 0.16 + i / 5 + hasard(b.g)) % 1; E.boule(b.x + u * 5 + Math.sin(u * 7 + b.g), SOL + 3 + u * 19, b.z + Math.cos(u * 5 + b.g), (0.8 + u * 2.4) * Math.min(1, (1 - u) * 3) * force, CENDRE[(b.g + i) % 4]); } }
    },
  };
}
