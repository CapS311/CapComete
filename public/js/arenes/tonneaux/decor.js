// Le port du Fût du hasard : ponton, eau, maisons, bateaux, et tout ce qui bouge (objets sculptés dans blender/tonneaux.py). Construit une seule fois.
import * as THREE from 'three';
import { packMaterials, packMeshes } from '../../brume/paquet.js';
import { PLIER } from '../../brume/cases.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), EAU = -1.2, BRAS = 8; // BRAS : un par tonneau, plus deux libres
const PI = Math.PI, R = 20, S = 12; // anneaux et côtés d'un tentacule
const alea = (g) => () => { g = (g * 1664525 + 1013904223) >>> 0; return g / 4294967296; };

// Le doigt d'honneur de CapS (la main de la case DTC), debout face à la caméra. Un dos en miroir la ferme. leve : 0 plié, 1 tendu.
function creerMain([poing, majeur]) {
  const leve = { value: 1 }, mat = (plie) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }); m.customProgramCacheKey = () => `fut${plie}`; m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * .22;');
    if (plie) { s.uniforms.leve = leve; s.vertexShader = `uniform float leve;\n${s.vertexShader}`.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${PLIER} { float c = cos(th), n = sin(th); objectNormal = vec3(objectNormal.x, objectNormal.y * c + objectNormal.z * n, objectNormal.z * c - objectNormal.y * n); }`).replace('#include <begin_vertex>', 'vec3 transformed = vec3(position.x, .193 + (z + r * cos(th)) * .6, -(y + r * sin(th)));'); }
  }; return m; }, A = mat(0), B = mat(1);
  const g = new THREE.Group(), bascule = new THREE.Group(); g.add(bascule); bascule.rotation.x = PI / 2; bascule.position.y = 0.98; // le poignet part du sol
  for (const s of [1.7, -1.3]) for (const [geo, m] of [[poing, A], [majeur, B]]) { const o = new THREE.Mesh(geo, m); o.scale.y = s; o.position.y = -0.193 * s; o.castShadow = s > 0 && m === A; o.receiveShadow = false; o.frustumCulled = false; if (s < 0 && m === B) continue; bascule.add(o); }
  g.leve = leve; g.visible = false; return g;
}

export function construire(pack, renderer, images, doigt) {
  const root = new THREE.Group(), M = packMaterials(renderer), geo = (n) => pack.find((p) => p.name === n && p.mat === 'uni').geo, r = alea(11);
  const pose = (n, x = 0, y = 0, z = 0, ry = 0, s = 1, ombre = true, dans = root) => { const g = packMeshes(pack.filter((p) => p.name === n), M); if (!ombre) g.traverse((o) => { o.castShadow = false; }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); dans.add(g); return g; };
  const lot = (n, k, ombre = true) => { const m = new THREE.InstancedMesh(geo(n), M.uni, k); m.frustumCulled = false; m.castShadow = m.receiveShadow = ombre; m.count = 0; m.setColorAt(0, new THREE.Color('#ffffff')); root.add(m); return m; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), ton = new THREE.Color(), blanc = new THREE.Color('#ffffff');
  const range = (m, c) => { if (m.count >= m.instanceMatrix.count) return; m.setMatrixAt(m.count, m4); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  const met = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => { m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz)); range(m, c); };
  const montre = (l) => { for (const m of l) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
  // ---------- Décor fixe ----------
  pose('ponton'); pose('guirlande', 0, 0, 0, 0, 1, false); pose('quai', 0, EAU, -37, 0, 1, false); const phare = pose('phare', 23, EAU, -29, 0.3, 1.25, false); phare.matrixAutoUpdate = true;
  pose('bazar', -8.1, 0, 0.1, 0.35, 0.95); pose('bazar', 8.2, 0, -0.3, -1.2, 0.9); pose('cordage', 8.0, 0, 3.2, 0.4, 0.9); pose('chat', -7.95, 2.12, -0.05, 0.7, 0.8); pose('cordage', -8.2, 0, 4.6, 2.2, 0.75);
  for (let i = 0; i < 15; i++) pose(`maison${[0, 3, 2, 1, 4][i % 5]}`, -38 + i * 5.45, EAU + 1.3, -39.5 - (i % 3) * 0.8, (r() - 0.5) * 0.1, 1.05, false);
  const nuages = lot('nuage', 9, false); for (let i = 0; i < 9; i++) met(nuages, -62 + i * 16 + r() * 6, 15 + r() * 9, -70 - r() * 26, 0, r() * 0.5 - 0.2, 0, 1.2 + r()); montre([nuages]);
  // Ciel et eau : dessinés par la carte graphique
  const C = (c) => new THREE.Color(c), uT = { value: 0 };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(230, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { bas: { value: C('#c9f1ff') }, haut: { value: C('#3f9ffa') } }, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 bas, haut; varying vec3 d; void main(){ gl_FragColor = vec4(mix(bas, haut, smoothstep(0., .42, normalize(d).y)), 1.); }' })); dome.frustumCulled = false; dome.renderOrder = -0.9; root.add(dome);
  const eau = new THREE.Mesh(new THREE.PlaneGeometry(260, 130), new THREE.ShaderMaterial({ fog: false, uniforms: { t: uT, creux: { value: C('#0fa3cf') }, clair: { value: C('#3fd3e0') }, ecume: { value: C('#d8fbff') } }, vertexShader: 'varying vec2 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float t; uniform vec3 creux, clair, ecume; varying vec2 p;
      vec2 h(vec2 c){ return fract(sin(vec2(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)))) * 43758.5453); }
      float mailles(vec2 u){ vec2 g = floor(u), f = fract(u); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(x, y), c = o + .5 + .38 * sin(t * .7 + 6.28 * h(g + o)) - f; float d = dot(c, c); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return sqrt(b) - sqrt(a); }
      void main(){ float loin = smoothstep(10., 45., -p.y), m = mailles(p * vec2(.42, .6) + vec2(t * .12, 0.)); vec3 c = mix(creux, clair, .35 + .3 * sin(p.x * .13 + t * .3) * sin(p.y * .2 - t * .2) + .35 * loin); c = mix(c, ecume, (1. - smoothstep(.02, .1, m)) * .55 * (1. - .75 * loin));
        vec2 q = vec2(p.x, p.y + 4.6); float d = length(q * vec2(1., 1.15)); float o = abs(d - 2.35 - .5 * fract(t * .35)); c = mix(c, ecume, (1. - smoothstep(.04, .12, o)) * (1. - fract(t * .35)) * .9 + (1. - smoothstep(1.7, 2.05, d)) * .5); gl_FragColor = vec4(c, 1.); }` })); eau.rotation.x = -PI / 2; eau.position.set(0, EAU, -20); root.add(eau);
  // ---------- Filou, le poulpe ----------
  const filou = new THREE.Group(), corps = new THREE.Group(); filou.position.set(0, EAU, -4.7); filou.add(corps); root.add(filou); const morceau = (n, dans = corps, ombre = true) => { const m = new THREE.Mesh(geo(n), M.uni); m.castShadow = m.receiveShadow = ombre; dans.add(m); return m; };
  morceau('filou'); const yeux = [-1, 1].map((s) => { const o = new THREE.Group(); o.position.set(s * 0.56, 3.05, 1.5); corps.add(o); const p = morceau('pupille', o, false), l = morceau('paupiere', o, false); return { s, o, p, l }; });
  const bouches = Object.fromEntries(['sourire', 'rire', 'moue'].map((n) => { const m = morceau(n, corps, false); m.position.set(0, n === 'rire' ? 1.93 : 1.88, 1.52); return [n, m]; })), moustache = morceau('moustache'), chapeau = morceau('canotier'); moustache.position.set(0, 2.36, 1.72); moustache.scale.setScalar(0.92);
  // Tentacules : tubes refaits à chaque image dans les mêmes tableaux ; leur lumière cuite est celle, moyenne, du bout de tentacule.
  const G = geo('pointe'), moyenne = (n) => { const a = G.attributes[n], o = [0, 0, 0]; for (let i = 0; i < a.count; i++) { o[0] += a.getX(i); o[1] += a.getY(i); o[2] += a.getZ(i); } return o.map((v) => v / a.count); }, jour = moyenne('jour'), teinte = moyenne('teinte'), dessous = ['r', 'g', 'b'].map((k) => Math.sqrt(C('#ffc2cc')[k] / 2));
  const bras = Array.from({ length: BRAS }, () => {
    const n = R * S, g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), N = new Float32Array(n * 3), T = new Float32Array(n * 3), J = new Float32Array(n * 3), I = [];
    for (let i = 0; i < n; i++) { const a = (i % S) / S * PI * 2, k = Math.max(0, Math.min(1, (-Math.cos(a) - 0.35) * 2.2)); for (let c = 0; c < 3; c++) { T[i * 3 + c] = teinte[c] + (dessous[c] - teinte[c]) * k; J[i * 3 + c] = jour[c]; } } // angle 0 : dessus ; demi-tour : dessous, plus clair
    for (let j = 0; j < R - 1; j++) for (let i = 0; i < S; i++) { const a = j * S + i, b = j * S + (i + 1) % S; I.push(a, a + S, b, b, a + S, b + S); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('teinte', new THREE.BufferAttribute(T, 3)); g.setAttribute('jour', new THREE.BufferAttribute(J, 3)); g.setAttribute('nuit', g.attributes.jour); g.setIndex(I);
    const m = new THREE.Mesh(g, M.uni); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; root.add(m); return { g, P, N, bout: V() };
  });
  const c = V(), t = V(), n = V(), b = V(), haut = V(), o = V(), base = new THREE.Matrix4(), Y = V(0, 1, 0);
  // Courbe de Bézier p0..p3, épaisse au départ, fine au bout ; les ventouses se posent dessous.
  function tentacule(i, p0, p1, p2, p3, gros = 1) {
    const B = bras[i], { P, N } = B;
    for (let j = 0; j < R; j++) {
      const u = j / (R - 1), v = 1 - u, a = v * v * v, d = 3 * v * v * u, e = 3 * v * u * u, f = u * u * u, w = (0.44 * (1 - u) ** 1.25 + 0.15) * gros * (j === R - 1 ? 0.75 : 1);
      c.set(0, 0, 0).addScaledVector(p0, a).addScaledVector(p1, d).addScaledVector(p2, e).addScaledVector(p3, f);
      t.set(0, 0, 0).addScaledVector(p0, -v * v).addScaledVector(p1, v * v - 2 * v * u).addScaledVector(p2, 2 * v * u - u * u).addScaledVector(p3, u * u).normalize();
      if (!j) haut.set(0, 0.3, 1); b.crossVectors(t, haut).normalize(); n.crossVectors(b, t).normalize(); haut.copy(n); // n : le dessus de la courbe
      for (let k = 0; k < S; k++) { const h = k / S * PI * 2, x = Math.cos(h), y = Math.sin(h), z = (j * S + k) * 3; o.set(n.x * x + b.x * y, n.y * x + b.y * y, n.z * x + b.z * y); N[z] = o.x; N[z + 1] = o.y; N[z + 2] = o.z; P[z] = c.x + o.x * w; P[z + 1] = c.y + o.y * w; P[z + 2] = c.z + o.z * w; }
      if (j > 5 && j % 2 && j < R - 1) { q.setFromUnitVectors(Y, o.copy(n).negate()); m4.compose(at.copy(c).addScaledVector(n, -w * 0.96), q, un.setScalar(0.62 + w * 1.5)); range(L.ventouses, null); }
    }
    B.g.attributes.position.needsUpdate = B.g.attributes.normal.needsUpdate = true; B.bout.copy(c); met(L.pointes, c.x, c.y, c.z, 0, 0, 0, 0.3 * gros);
  }
  // ---------- Lots cachés : une image par objet, et la main ----------
  const tex = (k) => images.get(k) ?? images.get('tonnerre'); for (const x of images.values()) renderer.initTexture?.(x);
  const image = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, toneMapped: false, fog: false })); s.visible = false; root.add(s); return s; }, objets = Array.from({ length: 6 }, image), main = creerMain(doigt); root.add(main);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: 0.55, toneMapped: false, fog: false, depthWrite: false })); halo.visible = false; halo.renderOrder = 1; root.add(halo);
  const pancarte = () => { const k = document.createElement('canvas'); k.width = 640; k.height = 160; const x = new THREE.CanvasTexture(k); x.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: x, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: k.getContext('2d'), t: x, cle: '', vie: 0, x: 0, y: 0, z: 0 }; };
  const bulle = pancarte(), ecris = (texte, fond, encre = '#ffffff') => { const cle = texte + fond + encre; if (bulle.cle === cle) return; bulle.cle = cle; const k = bulle.c; k.clearRect(0, 0, 640, 160); k.font = '70px "Lilita One", sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round'; k.lineWidth = 26; k.strokeStyle = fond; k.strokeText(texte, 320, 84); k.fillStyle = encre; k.fillText(texte, 320, 84); bulle.t.needsUpdate = true; };
  // ---------- Ce qui bouge ----------
  const L = { tonneaux: lot('tonneau', 6), ventouses: lot('ventouse', BRAS * 7, false), pointes: lot('pointe', BRAS), bateaux: lot('bateau', 6, false), bateauxf: lot('bateauf', 6, false), voiliers: lot('voilier', 5, false), balises: lot('balise', 3, false), mouettes: lot('mouette', 12, false), ailes: lot('aile', 24, false), vagues: lot('vague', 26, false), anneaux: lot('anneau', 2, false), bulles: lot('bulle', 420, false) };
  const lots = Object.values(L), houle = Array.from({ length: 26 }, () => [(r() - 0.5) * 60, -7 - r() * 24, r() * 6, 0.7 + r() * 0.7]), BARQUES = [[-13, -13, 0.9, '#ff6b6b'], [14.5, -11.5, -0.7, '#4fb8f0'], [-22, -24, 1.9, '#ffc93c'], [5.5, -27, -1.4, '#7ed16a'], [-6.5, -29, 1.5, '#b98cff'], [17, -31, 1.2, '#ff9f5a']], VOILES = [[-16, -20, 0.5], [11, -20, -0.6], [-30, -30, 0.8]];
  function port(T) { // bateaux qui tanguent, vagues, mouettes
    uT.value = T; BARQUES.forEach(([x, z, a, k], i) => { const y = EAU + 0.05 + Math.sin(T * 1.1 + i * 1.7) * 0.12, rx = Math.sin(T * 0.9 + i) * 0.05, rz = Math.sin(T * 1.3 + i * 2) * 0.07; met(L.bateaux, x, y, z, rx, a, rz, 1, 1, 1, k); met(L.bateauxf, x, y, z, rx, a, rz); });
    VOILES.forEach(([x, z, a], i) => met(L.voiliers, x + Math.sin(T * 0.12 + i) * 2, EAU + 0.1 + Math.sin(T + i * 2) * 0.1, z, 0, a, Math.sin(T * 0.8 + i) * 0.09, 1.15)); [[-11.5, -7], [12.5, -6], [2, -17]].forEach(([x, z], i) => met(L.balises, x, EAU + 0.1 + Math.sin(T * 1.6 + i * 2) * 0.13, z, Math.sin(T * 1.2 + i) * 0.14, 0, Math.cos(T * 1.4 + i) * 0.14));
    for (const [x, z, p, s] of houle) { const k = Math.sin(T * 0.8 + p) * 0.5 + 0.5; if (k > 0.05) met(L.vagues, x + Math.sin(T * 0.2 + p), EAU + 0.05, z, 0, 0, 0, s * (0.6 + k * 0.4), s * k, s); }
    const vole = (x, y, z, a, s, bat) => { met(L.mouettes, x, y, z, 0, a, 0, s); const ca = Math.cos(a), sa = Math.sin(a); for (const e of [-1, 1]) { m4.compose(at.set(x + e * 0.16 * s * ca, y + 0.36 * s, z - e * 0.16 * s * sa), q.setFromEuler(e3.set(0, a + (e < 0 ? PI : 0), bat, 'YXZ')), un.setScalar(s)); range(L.ailes, null); } };
    for (let i = 0; i < 6; i++) { const a = T * (0.22 + i * 0.02) + i * 1.9, d = 9 + i * 2.6; vole(Math.cos(a) * d, 6.2 + i * 0.8 + Math.sin(T + i) * 0.4, -19 + Math.sin(a) * d * 0.5, -a, 1.3, Math.sin(T * 9 + i * 2) * 0.55); } for (const [x, z, a] of [[-9.6, 7, 0.6], [9.6, 2.2, -0.9], [9.6, -2.7, 0.2]]) vole(x, 1.05, z, a + Math.sin(T * 0.7 + x) * 0.5, 0.95, -1.25);
  }
  root.traverse((x) => { x.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, met, montre, lots, port, tentacule, bras, filou, corps, yeux, bouches, moustache, chapeau, objets, main, halo, tex, bulle, ecris, ...L };
}
