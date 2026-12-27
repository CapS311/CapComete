// Charge les décors sculptés dans Blender (table json + données binaires) avec leur lumière déjà calculée, de nuit et de jour.
import * as THREE from 'three';
import { communes } from '../geo.js';
import { reelle } from './matieres.js';

const DIR = '/brume3d/', TILED = ['paves', 'mur', 'tuiles', 'bois', 'platre', 'roche', 'herbe'];
export const uN = { value: 1 }; // 1 = nuit, 0 = jour
// Lueurs du plateau, ajoutées directement à l'image finie : elles s'effacent sur ce qui est déjà clair, comme une vraie lumière.
export const LUEUR = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor }, ETEINT = 'gl_FragColor.rgb *= .8;';
export const uVent = { value: new THREE.Vector2(0, 1) }; // vent du plateau : temps, force

// Colonnes sur 16 bits rangées par différence : on refait la somme, puis on remet à l'échelle.
function columns(d, at, n, size, [...box]) {
  const ext = box.pop() / 65535, out = new Float32Array(n * size), src = new Uint16Array(d, at, n * size);
  for (let c = 0; c < size; c++) for (let i = 0, v = 0; i < n; i++) { v = (v + src[c * n + i]) & 65535; out[i * size + c] = box[c] + v * ext; }
  return new THREE.BufferAttribute(out, size);
}
function bytes(d, at, n, T) { // trois colonnes d'octets, complétées à quatre pour la carte graphique
  const src = new T(d, at, n * 3), out = new T(n * 4); for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) out[i * 4 + c] = src[c * n + i]; return new THREE.BufferAttribute(out, 4, true);
}
// Mouvements du visage : pour chacun, seuls les points qui bougent sont rangés (rang, déplacement, normale).
function mouvements(g, d, n, liste) {
  g.morphTargetsRelative = true; g.morphAttributes.position = []; g.morphAttributes.normal = []; g.userData.mouv = liste.map((m) => m.nom);
  for (const { n: k, debut, e } of liste) {
    const T = n > 65535 ? Uint32Array : Uint16Array, o = T.BYTES_PER_ELEMENT, rang = new T(d, debut, k), P = new Int16Array(d, debut + k * o, k * 3), N = new Int8Array(d, debut + k * (o + 6), k * 3), p = new Float32Array(n * 3), q = new Float32Array(n * 3);
    for (let i = 0; i < k; i++) for (let c = 0; c < 3; c++) { p[rang[i] * 3 + c] = P[c * k + i] / 32767 * e; q[rang[i] * 3 + c] = N[c * k + i] / 127 * 2; }
    g.morphAttributes.position.push(new THREE.BufferAttribute(p, 3)); g.morphAttributes.normal.push(new THREE.BufferAttribute(q, 3));
  }
}
// Un même paquet, demandé par plusieurs décors, n'est lu qu'une fois.
const paquets = new Map();
export function loadPack(name) { if (!paquets.has(name)) { const p = lire(name); p.catch(() => paquets.delete(name)); paquets.set(name, p); } return paquets.get(name); }
async function lire(name) {
  const get = async (ext) => { const r = await fetch(`${DIR}${name}.${ext}`); if (!r.ok) throw new Error(`${name}.${ext} : ${r.status}`); return ext === 'json' ? r.json() : r.arrayBuffer(); }, [table, data] = await Promise.all([get('json'), get('bin')]);
  return Object.assign(table.objets.map((o) => {
    const n = o.sommets, m = o.indices + (o.loin ?? 0) + (o.ombre ?? 0), g = new THREE.BufferGeometry(); let at = o.debut;
    g.setAttribute('position', columns(data, at, n, 3, o.p)); at += n * 6; if (o.u) { g.setAttribute('uv', columns(data, at, n, 2, o.u)); at += n * 4; }
    const lo = new Uint16Array(data, at, m), hi = new Uint16Array(data, at + m * 2, m), idx = new (n > 65535 ? Uint32Array : Uint16Array)(m); at += m * 4;
    for (let i = 0, v = 0; i < m; i++) { const z = lo[i] + hi[i] * 65536; v += z & 1 ? -(z + 1) / 2 : z / 2; idx[i] = v; }
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.setAttribute('normal', bytes(data, at, n, Int8Array)); at += n * 3;
    for (const c of ['teinte', ...table.cuissons]) { g.setAttribute(c, bytes(data, at, n, Uint8Array)); at += n * 3; }
    if (o.loin !== undefined) { g.setDrawRange(0, o.indices); g.userData.formes = [o.indices, o.loin, o.ombre]; } if (o.mouv) mouvements(g, data, n, o.mouv); g.computeBoundingSphere(); return { name: o.nom, mat: o.matiere, geo: g };
  }), { table });
}

const VENT = (k) => ` { vec3 o = instanceMatrix[3].xyz; float h = max(position.y, 0.), g = sin(uVent.x * 1.1 - o.x * .16 - o.z * .07) * .5 + .5, a = (g * g * .75 + .25 * sin(uVent.x * 2.7 + o.x * 1.3 + o.z * 1.9 + h)) * uVent.y * ${k.toFixed(4)} * h * sqrt(h); transformed += transpose(mat3(instanceMatrix)) * vec3(a, -.25 * abs(a), a * .35) / dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz); }\n`;

// La lumière cuite remplace le ciel et les lampes ; le soleil ou la lune restent en temps réel, pour les ombres des joueurs.
// vent : le modèle, répété, ploie dans le vent (herbes, arbres, blé), d'autant plus que le point est haut.
export function bake(m, vent = 0) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uN = uN; if (vent) s.uniforms.uVent = uVent;
    s.vertexShader = `${vent ? 'uniform vec2 uVent;\n' : ''}attribute vec3 teinte, nuit, jour;\n#ifdef USE_INSTANCING\nattribute vec3 lueur;\n#endif\nvarying vec3 vT, vNuit, vJour;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vT = teinte * teinte * 2.; vNuit = nuit * nuit * 4.; vJour = jour * jour * 4.;\n#ifdef USE_INSTANCING\n vNuit += lueur;\n' + (vent ? VENT(vent) : '') + '#endif\n');
    const lights = THREE.ShaderChunk.lights_fragment_begin.replace(/NUM_POINT_LIGHTS/g, '0').replace(/NUM_HEMI_LIGHTS/g, '0');
    s.fragmentShader = `uniform float uN; varying vec3 vT, vNuit, vJour;\n${s.fragmentShader}`.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= vT;')
      .replace('#include <lights_fragment_begin>', `${lights}
        vec3 cuit = mix(vJour, vNuit, uN), haut = normalize((viewMatrix * vec4(.15, 1., .45, 0.)).xyz);
        irradiance += cuit * PI * clamp(1. + .75 * (dot(normal, haut) - dot(nonPerturbedNormal, haut)), .35, 1.7);`)
      .replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= .*?;/g, '').replace(/radiance \+= getIBLRadiance\((.*?)\);/g, 'radiance += getIBLRadiance($1) * (.25 + dot(cuit, vec3(.6)));'));
  };
  m.customProgramCacheKey = () => `cuit${vent}`; return m;
}
// Copie neuve de la matière « mat » du paquet, avec d'autres réglages (couleur, lueur…). Les anciennes matières donnent la pâte lisse d'avant.
export const neuve = (renderer, mat, o = {}) => (mat.startsWith('r-') ? reelle(mat, renderer, bake, 0, o) : bake(new THREE.MeshStandardMaterial({ roughness: 0.46, ...o })));
const PLOIE = { arbre: 0.03, herbe: 0.13, ble: 0.17 }; // souplesse au vent
// Une seule série de matières et de textures pour tous les décors : la carte graphique ne les garde qu'une fois. Un décor qui veut changer une matière la copie d'abord.
let matieres = null;
export const packMaterials = (renderer) => (matieres ??= creerMatieres(renderer));
function creerMatieres(renderer) {
  const L = new THREE.TextureLoader(), max = renderer.capabilities.getMaxAnisotropy(), tex = (k, s) => { const t = L.load(`${DIR}${k}_${s}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, max); if (s === 'couleur') t.colorSpace = THREE.SRGBColorSpace; return t; }, M = {};
  const force = { paves: 0.8, mur: 0.9, tuiles: 0.8, bois: 0.8, platre: 0.5, roche: 0.5, herbe: 0.5 };
  for (const k of TILED) { const creux = tex(k, 'creux'); M[k] = bake(new THREE.MeshStandardMaterial({ map: tex(k, 'couleur'), normalMap: tex(k, 'normale'), normalScale: new THREE.Vector2(force[k], force[k]), aoMap: creux, aoMapIntensity: 0.8, roughnessMap: creux, roughness: 1 })); }
  M.uni = bake(new THREE.MeshStandardMaterial({ roughness: 0.42 })); for (const [n, k] of Object.entries(PLOIE)) M[`uni-${n}`] = bake(new THREE.MeshStandardMaterial({ roughness: 0.42 }), k); M.metal = bake(new THREE.MeshStandardMaterial({ roughness: 0.34, metalness: 0.55 })); M.feuille = bake(new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide }));
  M.lumiere = new THREE.MeshBasicMaterial({ fog: false }); M.lumiere.onBeforeCompile = (s) => { s.uniforms.uN = uN; s.vertexShader = `attribute vec3 teinte; varying vec3 vT;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vT = teinte * teinte * 2.;'); s.fragmentShader = `uniform float uN; varying vec3 vT;\n${s.fragmentShader}`.replace('#include <map_fragment>', 'diffuseColor.rgb *= vT * mix(.8, 1.15, uN);'); };
  for (const m of Object.values(M)) communes.add(m);
  // Matières réalistes (« r-bois-x », « feuilles »…) : créées à la première demande, avec leur texture.
  return new Proxy(M, { get: (o, k) => { if (!(k in o) && typeof k === 'string' && (k.startsWith('r-') || k === 'feuilles')) { const [nom, vent] = k.split('~'); o[k] = reelle(nom, renderer, bake, PLOIE[vent] ?? 0); if (o[k]) communes.add(o[k]); } return o[k]; } });
}
// Chaque forme de la map est rangée en trois versions, à la suite (outils/ordre.mjs) : la vraie, une plus légère quand elle est loin (différence d'un point à l'écran), et une pour l'image des ombres.
const LOIN = 34, centre = new THREE.Vector3();
export function legere(m) {
  const f = m.geometry.userData.formes; if (!f) return m; const [plein, loin, ombre] = f;
  if (loin) m.onBeforeRender = (r, q, camera, g) => { const b = m.boundingSphere ?? g.boundingSphere, loinDici = centre.copy(b.center).applyMatrix4(m.matrixWorld).distanceTo(camera.position) - b.radius > LOIN; if (loinDici) g.setDrawRange(plein, loin); else g.setDrawRange(0, plein); };
  if (ombre) m.onBeforeShadow = (r, q, c, k, g) => g.setDrawRange(plein + loin, ombre); m.onAfterRender = m.onAfterShadow = (r, q, c, k, g) => (g?.isBufferGeometry ? g : m.geometry).setDrawRange(0, plein); return m;
}
export function packMeshes(pack, M) {
  const g = new THREE.Group(); for (const { name, mat, geo } of pack) { const m = new THREE.Mesh(geo, M[mat]); m.name = name; m.castShadow = mat !== 'lumiere' && mat !== 'herbe'; m.receiveShadow = mat !== 'lumiere'; m.matrixAutoUpdate = false; g.add(legere(m)); } return g;
}
// Un modèle répété : les copies sont groupées par quartier pour n'afficher que celles qui sont dans l'image.
export function instances({ mat, geo }, M, list, shadow, vent = null) { // chaque copie : [x, y, z, angle, taille, lumière des lampes proches r, v, b]
  const out = new THREE.Group(), cells = new Map(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (const c of list) { const k = `${Math.floor(c[0] / 30)},${Math.floor(c[2] / 30)}`; cells.has(k) ? cells.get(k).push(c) : cells.set(k, [c]); }
  for (const cell of cells.values()) {
    const g = new THREE.BufferGeometry(); g.setIndex(geo.index); g.drawRange = { ...geo.drawRange }; g.userData = geo.userData; for (const [k, a] of Object.entries(geo.attributes)) g.setAttribute(k, a); g.setAttribute('lueur', new THREE.InstancedBufferAttribute(new Float32Array(cell.flatMap((c) => c.slice(5, 8))), 3));
    const im = new THREE.InstancedMesh(g, M[vent && mat === 'uni' ? `uni-${vent}` : vent && (mat.startsWith('r-') || mat === 'feuilles') ? `${mat}~${vent}` : mat], cell.length); cell.forEach(([x, y, z, a, s], i) => im.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, a), new THREE.Vector3(s, s, s)))); im.castShadow = shadow && mat !== 'lumiere'; im.receiveShadow = mat !== 'lumiere'; im.computeBoundingSphere(); out.add(legere(im));
  }
  return out;
}
