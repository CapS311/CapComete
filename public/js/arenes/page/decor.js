// Décor de Monte ou crève (blender/page.py) : canyon au-dessus de la mer, îles volantes (blender/dalles.py), ciel et eau. Fabriqué une seule fois.
// Le décor défile et la caméra ne bouge pas : hauteur affichée = hauteur du jeu - bas, avec bas = bas de l'écran + H / 2.
import * as THREE from 'three';
import { PAGE as P, SORTES as S } from '/shared/page.js';
import { loadPack, packMaterials, packMeshes, neuve } from '../../brume/paquet.js';
import { simple, EAU } from '../../brume/matieres.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c), PI = Math.PI, DIST = P.H / 2 / Math.tan(PI * 21 / 180), FALAISE = 16, MER = -P.H / 2 + 0.25;
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
let pack = null, iles = null, decor = null;
export const loadPage = async () => { const [a, b] = await Promise.all([loadPack('page'), loadPack('dalles')]); pack ??= a; iles ??= b; };
export const pageReady = () => !!pack && !!iles;

// Matière qui s'effrite : uVie va de 1 (intact) à 0 (presque disparu), avec un bord de terre claire autour des trous.
function effritable(renderer, nom) {
  const m = neuve(renderer, nom), avant = m.onBeforeCompile, cle = m.customProgramCacheKey(), u = m.userData.vie = { value: 1 };
  m.onBeforeCompile = (s, q) => {
    avant.call(m, s, q); s.uniforms.uVie = u; s.vertexShader = `varying vec3 vO;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position;');
    s.fragmentShader = `varying vec3 vO; uniform float uVie;
      float ha(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float br(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(ha(i), ha(i + vec3(1,0,0)), f.x), mix(ha(i + vec3(0,1,0)), ha(i + vec3(1,1,0)), f.x), f.y), mix(mix(ha(i + vec3(0,0,1)), ha(i + vec3(1,0,1)), f.x), mix(ha(i + vec3(0,1,1)), ha(i + vec3(1,1,1)), f.x), f.y), f.z); }
      ${s.fragmentShader}`.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      if (uVie < .995) { float n = br(vO * 3.2) * .7 + br(vO * 8.) * .3, k = (1. - uVie) * .62; if (n < k) discard; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95, .6, .28), smoothstep(k + .1, k + .02, n) * .8); }`);
  };
  m.customProgramCacheKey = () => `vie-${cle}`; return m;
}
// Une plateforme garde les matières communes tant qu'elle est intacte ; elle en emprunte à la réserve quand elle s'effrite.
function plateformes(renderer) {
  const modeles = { [S.SIMPLE]: ['simple', 2.6], [S.TROMBONE]: ['ressort', 1.9], [S.POSTIT]: ['glisse', 2.1], [S.DECHIRE]: ['casse', 2.6], [S.REGLE]: ['ponton', 0] }, communes = new Map(), reserve = new Map();
  const commune = (n) => { if (!communes.has(n)) communes.set(n, n === 'lumiere' ? packMaterials(renderer).lumiere : effritable(renderer, n)); return communes.get(n); };
  const poser = (nom) => { const g = new THREE.Group(); for (const { name, mat, geo } of pack) if (name === nom) { const m = new THREE.Mesh(geo, commune(mat)); m.userData = { partage: true, mat }; m.castShadow = m.receiveShadow = mat !== 'lumiere'; g.add(m); } return g; };
  const rendre = (g) => { for (const m of g.children) if (m.userData.pris) { reserve.get(m.userData.mat).push(m.userData.pris); m.userData.pris = null; m.material = commune(m.userData.mat); } };
  for (const n of ['socle', 'moitie0', 'moitie1', ...Object.values(modeles).map((m) => m[0])]) poser(n); // images demandées dès le début
  return {
    poser, rendre, creer: (k, l, sens) => { const [nom, L] = modeles[k], g = poser(nom); g.scale.set((L ? l / L : 1) * (k === S.POSTIT ? sens : 1), 1, 1); return g; },
    vie(g, v) {
      if (v >= 0.995) return rendre(g); const ombre = v > 0.35;
      for (const m of g.children) { const n = m.userData.mat; if (n === 'lumiere') continue; if (!m.userData.pris) { if (!reserve.has(n)) reserve.set(n, []); m.material = m.userData.pris = reserve.get(n).pop() ?? effritable(renderer, n); } m.userData.pris.userData.vie.value = v; m.castShadow = ombre; }
    },
  };
}
// Pastille émaillée à la couleur du joueur, cerclée de métal ; bord dentelé pour les joueurs de cet écran.
function pastilles(renderer) {
  const rond = (r) => new THREE.Shape().absarc(0, 0, r, 0, PI * 2), dents = new THREE.Shape(Array.from({ length: 40 }, (_, i) => { const a = i * PI / 20, r = i % 2 ? 1.1 : 1.24; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); }));
  const taille = (s, d, b) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, bevelOffset: -b, curveSegments: 40 }), bord = [taille(rond(1), 0.04, 0.03), taille(dents, 0.04, 0.03)], coeur = taille(rond(0.86), 0.03, 0.04), acier = simple(renderer, 'lisse', { color: '#f4f6fa' }), emaux = new Map();
  return (couleur, moi) => {
    if (!emaux.has(couleur)) emaux.set(couleur, simple(renderer, 'laque', { color: couleur })); const g = new THREE.Group(); g.add(new THREE.Mesh(bord[moi ? 1 : 0], acier), new THREE.Mesh(coeur, emaux.get(couleur))); g.children[1].position.z = 0.06; for (const m of g.children) { m.userData.partage = true; m.receiveShadow = true; } return g;
  };
}

const BRUIT = `float h2(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
  float b2(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
  float fb(vec2 q){ float a = 0., k = .5; for (int i = 0; i < 5; i++) { a += b2(q) * k; q = mat2(1.6, 1.2, -1.2, 1.6) * q; k *= .5; } return a; }\n`;
function construire(renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), uT = { value: 0 }, uBas = { value: 0 }, uX = { value: 11 };
  const modele = (n, de = pack, ombre = false) => { const g = packMeshes(de.filter((p) => p.name === n), M); g.traverse((o) => { if (o.isMesh) { o.castShadow = ombre; o.receiveShadow = ombre; } }); return g; };
  // Ciel : clair et doré près de l'eau, de plus en plus bleu en montant, avec des nuages lointains éclairés par le soleil.
  const ciel = new THREE.Mesh(new THREE.PlaneGeometry(420, 240), new THREE.ShaderMaterial({ depthWrite: false, fog: false, uniforms: { t: uT, bas: uBas }, vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `${BRUIT} uniform float t, bas; varying vec2 p; void main(){ float h = p.y / 60. + min(bas, 260.) * .006; vec3 c = mix(vec3(.72, .90, 1.), vec3(.20, .60, 1.), smoothstep(-.7, .55, h)); c = mix(c, vec3(.10, .42, .94), smoothstep(.4, 2.1, h)); c = mix(c, vec3(1., .90, .74), smoothstep(-.25, -.95, h) * .7);
      vec2 q = vec2(p.x * .021 + t * .006, (p.y + bas * .55) * .036); q += vec2(b2(q * 2.), b2(q * 2. + 7.)) * .35; float n = fb(q), l = fb(q + vec2(-.06, .09)); float d = smoothstep(.50, .72, n); vec3 nu = mix(vec3(.70, .80, .95), vec3(1., .985, .95), clamp(.62 + (n - l) * 4.5, 0., 1.)); c = mix(c, nu, d * .92); gl_FragColor = vec4(c, 1.); }` }));
  ciel.position.z = -90; ciel.renderOrder = -0.9; ciel.frustumCulled = false; root.add(ciel);
  // Falaises : seize unités de haut, répétées sans fin de chaque côté.
  const falaises = []; for (const s of [1, -1]) for (let j = 0; j < 4; j++) { const g = modele('falaise', pack, true); g.scale.x = s; g.userData = { s, j }; root.add(g); falaises.push(g); }
  // Cascades le long de la roche.
  const chute = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { t: uT, bas: uBas }, vertexShader: 'varying vec2 p; void main(){ p = position.xy; vec3 q = position; q.x *= 1. - .25 * smoothstep(-10., 14., q.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }',
    fragmentShader: `${BRUIT} uniform float t, bas; varying vec2 p; void main(){ float y = p.y + bas, x = p.x + (b2(vec2(y * .35, 3.)) - .5) * .5; float v = b2(vec2(x * 7., y * .55 + t * 5.5)) * .6 + b2(vec2(x * 17., y * 1.1 + t * 8.)) * .4, a = smoothstep(.95, .45, abs(x) + (b2(vec2(y * 1.3 + t * 5., 9.)) - .5) * .4); a *= .35 + .65 * smoothstep(.25, .7, v); a = max(a, smoothstep(2.4, 0., p.y + ${(-MER).toFixed(2)}) * smoothstep(1.15, .3, abs(p.x)) * (.45 + .5 * v)); gl_FragColor = vec4(mix(vec3(.62, .85, .97), vec3(1.), smoothstep(.35, .75, v)), a * .92); }` });
  const cascades = [1, -1].map((s) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 44, 1, 20), chute); m.userData = { s, dx: s > 0 ? 3.7 : 5.6 }; m.position.y = 11; m.renderOrder = 3; root.add(m); return m; });
  // Mer : elle monte avec l'écran et avale les plateformes. Le fond se perd dans la brume.
  const mer = new THREE.Mesh(new THREE.PlaneGeometry(120, 40, 150, 50).rotateX(-PI / 2).translate(0, 0, -2), new THREE.ShaderMaterial({ transparent: true, fog: false, uniforms: { t: uT, X: uX }, vertexShader: `varying vec3 p; uniform float t; void main(){ vec3 q = position; q.y += sin(q.x * .55 + t * 1.3 + q.z * .3) * .13 + sin(q.x * .23 - t * .9 + q.z * .5) * .16 + sin(q.z * .9 + t * 1.7) * .06; vec4 w = modelMatrix * vec4(q, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `${EAU} uniform float t, X; varying vec3 p; void main(){ float a = abs(p.x) - X - clamp(-p.z - .5, 0., 6.) * .3, d = a > 0. ? (p.z > -1. ? p.z - 1.9 : p.z < -6.5 ? -6.5 - p.z : 0.) : p.z > 1.9 ? length(vec2(a, p.z - 1.9)) : p.z < -6.5 ? length(vec2(a, p.z + 6.5)) : -a; if (a > 14.) d = 4.; float n = eV(p.xz * 1.6 + vec2(t * .5, -t * .3)) * .6 + eV(p.xz * 4.2 - vec2(t * .4, t * .7)) * .4;
      vec3 c = mix(vec3(.02, .30, .52), vec3(.04, .62, .72), smoothstep(5., 0., d) * .7 + .3 * n); c = eau(c * 1.15, p, t * 1.1, .42, vec3(-.35, .42, -1.), vec3(.72, .90, .98), vec3(.22, .55, .95));
      float mousse = smoothstep(1.1, .1, d + (n - .5) * 1.5) + smoothstep(.71, .86, eW(p.xz * .9, t * .8) * .56) * .55 * n; c = mix(c, vec3(.95, .99, 1.), clamp(mousse, 0., .92)); gl_FragColor = vec4(c, smoothstep(-21.5, -11., p.z)); }` })); mer.position.y = MER; mer.renderOrder = 2; mer.frustumCulled = false; root.add(mer);
  // Rive du départ, posée sur l'eau : elle reste en bas quand on monte.
  const rive = modele('rive'); rive.position.z = -11; root.add(rive);
  // Nuages vaporeux et brume au ras de l'eau.
  const vapeur = neuve(renderer, 'r-nuage', { emissive: '#f0f5ff', emissiveIntensity: 0.12 }), nuages = [0, 1].map((k) => { const m = new THREE.InstancedMesh(iles.find((p) => p.name === `nuage${k}`).geo, vapeur, 8); m.frustumCulled = false; m.renderOrder = 1; root.add(m); return m; });
  // Îles volantes et montgolfières : chacune revient plus haut, à une autre place.
  const vols = [['ile_arbre', -17, 0.95], ['ballon_rouge', -13, 1.35], ['ile_mini', -14, 1], ['ile_moulin', -36, 0.95], ['ballon_bleu', -19, 1.6], ['ile_cascade', -25, 0.95]].map(([n, z, taille]) => {
    const g = modele(n, iles); g.scale.setScalar(taille); g.position.z = z; g.userData.ballon = n.startsWith('ballon'); if (n === 'ile_moulin') { const a = modele('ailes', iles); a.position.set(-2.6 + Math.sin(0.25) * 2.89, 0.05 + 6.5 * 1.05, -2.2 + Math.cos(0.25) * 2.89); a.rotation.y = 0.25; a.scale.setScalar(1.05); g.add(a); g.userData.ailes = a; } root.add(g); return g;
  });
  const mouettes = Array.from({ length: 5 }, (_, i) => { const g = new THREE.Group(); g.add(modele('mouette')); g.userData.ailes = [1, -1].map((s) => { const a = new THREE.Group(), m = modele('aile'); m.scale.x = s; a.add(m); a.position.set(s * 0.1, 0.04, 0.1); g.add(a); return a; }); g.scale.setScalar(0.85); root.add(g); return g; });
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), at = V(), sz = V(), devant = (z) => (DIST - z) / DIST, tour = (a, n) => ((a % n) + n) % n;
  return {
    root, plats: plateformes(renderer), pastille: pastilles(renderer),
    defile(bas, t, X, recul) {
      uT.value = t; uBas.value = bas; uX.value = X + 0.15;
      for (const g of falaises) { const { s, j } = g.userData; g.position.set(s * (X + 0.15) * devant(1.2), (j - 1.5) * FALAISE - tour(bas + (s > 0 ? 0 : 7), FALAISE), 1.2); }
      for (const m of cascades) { const { s, dx } = m.userData; m.position.set(s * (X + dx) * devant(2.7), 11, 2.7); }
      rive.visible = bas < 60; rive.position.y = MER + P.H / 2 - bas;
      vols.forEach((g, i) => { const n = vols.length * 9, b = bas * 0.8 - i * 9 - 9, k = Math.floor((b + n / 2) / n) + 1, y = k * n - b - n / 2 - (g.userData.ballon ? 0 : 3), c = (i + k) % 2 ? 1 : -1, l = X * recul * (0.25 + 0.35 * alea(i, k)); g.visible = Math.abs(y) < 32 && (k > 0 || y > -4); g.position.x = c * l * (1 - g.position.z * 0.012) + Math.sin(t * 0.13 + i) * (g.userData.ballon ? 1.6 : 0.3); g.position.y = y + Math.sin(t * 0.5 + i * 2) * 0.35; g.rotation.y = Math.sin(t * 0.09 + i * 1.7) * 0.25 + i; if (g.userData.ailes) { g.rotation.y = 0.1; g.userData.ailes.rotation.z = -t * 0.5; } });
      nuages.forEach((m, k) => { for (let i = 0; i < 8; i++) { const j = i * 2 + k, bord = i < 2, z = bord ? -13 - k * 3 : -12 - alea(j, 1) * 34, H = 64, y = bord ? MER + 0.4 : tour(alea(j, 2) * H - bas * 0.75, H) - H / 2, s = bord ? 4.2 : 2.2 + alea(j, 3) * 2.6; at.set(bord ? (i - 0.5) * 22 + (k - 0.5) * 11 + Math.sin(t * 0.1 + j) * 2 : tour(alea(j, 4) * 70 + t * (0.25 + alea(j, 5) * 0.3), 70) - 35, y, z); m.setMatrixAt(i, m4.compose(at, q0, sz.set(s * 1.3, bord ? s * 0.45 : s * 0.8, s))); } m.instanceMatrix.needsUpdate = true; });
      mouettes.forEach((g, i) => { const w = 0.35 + alea(i, 6) * 0.2, a = t * w + i * 1.9, r = 5 + i * 1.3, y = tour(i * 9 + 4 - bas * 0.85, 44) - 22; g.position.set(Math.cos(a) * r, y + Math.sin(a * 1.7) * 0.8, -7 - i * 1.5 + Math.sin(a) * 2); g.rotation.set(0, -a, -0.35); const b = Math.sin(t * 7 + i * 2) * (Math.sin(t * 0.8 + i) > -0.2 ? 0.55 : 0.08) + 0.1; g.userData.ailes[0].rotation.z = b; g.userData.ailes[1].rotation.z = -b; });
    },
  };
}
export const decorPage = (renderer) => (decor ??= construire(renderer));
