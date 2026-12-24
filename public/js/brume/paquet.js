// Charge les décors sculptés dans Blender (table json + données binaires) avec leur lumière déjà calculée, de nuit et de jour.
import * as THREE from 'three';

const DIR = '/brume3d/', TILED = ['paves', 'mur', 'tuiles', 'bois', 'platre', 'roche', 'herbe'];
export const uN = { value: 1 }; // 1 = nuit, 0 = jour

// Colonnes sur 16 bits rangées par différence : on refait la somme, puis on remet à l'échelle.
function columns(d, at, n, size, [...box]) {
  const ext = box.pop() / 65535, out = new Float32Array(n * size), src = new Uint16Array(d, at, n * size);
  for (let c = 0; c < size; c++) for (let i = 0, v = 0; i < n; i++) { v = (v + src[c * n + i]) & 65535; out[i * size + c] = box[c] + v * ext; }
  return new THREE.BufferAttribute(out, size);
}
function bytes(d, at, n, T) { // trois colonnes d'octets, complétées à quatre pour la carte graphique
  const src = new T(d, at, n * 3), out = new T(n * 4); for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) out[i * 4 + c] = src[c * n + i]; return new THREE.BufferAttribute(out, 4, true);
}
export async function loadPack(name) {
  const get = async (ext) => { const r = await fetch(`${DIR}${name}.${ext}`); if (!r.ok) throw new Error(`${name}.${ext} : ${r.status}`); return ext === 'json' ? r.json() : r.arrayBuffer(); }, [table, data] = await Promise.all([get('json'), get('bin')]);
  return Object.assign(table.objets.map((o) => {
    const n = o.sommets, m = o.indices, g = new THREE.BufferGeometry(); let at = o.debut;
    g.setAttribute('position', columns(data, at, n, 3, o.p)); at += n * 6; if (o.u) { g.setAttribute('uv', columns(data, at, n, 2, o.u)); at += n * 4; }
    const lo = new Uint16Array(data, at, m), hi = new Uint16Array(data, at + m * 2, m), idx = new (n > 65535 ? Uint32Array : Uint16Array)(m); at += m * 4;
    for (let i = 0, v = 0; i < m; i++) { const z = lo[i] + hi[i] * 65536; v += z & 1 ? -(z + 1) / 2 : z / 2; idx[i] = v; }
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.setAttribute('normal', bytes(data, at, n, Int8Array)); at += n * 3;
    for (const c of ['teinte', ...table.cuissons]) { g.setAttribute(c, bytes(data, at, n, Uint8Array)); at += n * 3; }
    g.computeBoundingSphere(); return { name: o.nom, mat: o.matiere, geo: g };
  }), { table });
}

// La lumière cuite remplace le ciel et les lampes ; le soleil ou la lune restent en temps réel, pour les ombres des joueurs.
export function bake(m) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uN = uN;
    s.vertexShader = `attribute vec3 teinte, nuit, jour;\n#ifdef USE_INSTANCING\nattribute vec3 lueur;\n#endif\nvarying vec3 vT, vNuit, vJour;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vT = teinte * teinte * 2.; vNuit = nuit * nuit * 4.; vJour = jour * jour * 4.;\n#ifdef USE_INSTANCING\n vNuit += lueur;\n#endif\n');
    const lights = THREE.ShaderChunk.lights_fragment_begin.replace(/NUM_POINT_LIGHTS/g, '0').replace(/NUM_HEMI_LIGHTS/g, '0');
    s.fragmentShader = `uniform float uN; varying vec3 vT, vNuit, vJour;\n${s.fragmentShader}`.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= vT;')
      .replace('#include <lights_fragment_begin>', `${lights}
        vec3 cuit = mix(vJour, vNuit, uN), haut = normalize((viewMatrix * vec4(.15, 1., .45, 0.)).xyz);
        irradiance += cuit * PI * clamp(1. + .75 * (dot(normal, haut) - dot(nonPerturbedNormal, haut)), .35, 1.7);`)
      .replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= .*?;/g, '').replace(/radiance \+= getIBLRadiance\((.*?)\);/g, 'radiance += getIBLRadiance($1) * (.25 + dot(cuit, vec3(.6)));'));
  };
  m.customProgramCacheKey = () => 'cuit'; return m;
}
export function packMaterials(renderer) {
  const L = new THREE.TextureLoader(), max = renderer.capabilities.getMaxAnisotropy(), tex = (k, s) => { const t = L.load(`${DIR}${k}_${s}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, max); if (s === 'couleur') t.colorSpace = THREE.SRGBColorSpace; return t; }, M = {};
  const force = { paves: 0.8, mur: 0.9, tuiles: 0.8, bois: 0.8, platre: 0.5, roche: 0.5, herbe: 0.5 };
  for (const k of TILED) { const creux = tex(k, 'creux'); M[k] = bake(new THREE.MeshStandardMaterial({ map: tex(k, 'couleur'), normalMap: tex(k, 'normale'), normalScale: new THREE.Vector2(force[k], force[k]), aoMap: creux, aoMapIntensity: 0.8, roughnessMap: creux, roughness: 1 })); }
  M.uni = bake(new THREE.MeshStandardMaterial({ roughness: 0.42 })); M.metal = bake(new THREE.MeshStandardMaterial({ roughness: 0.34, metalness: 0.55 })); M.feuille = bake(new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide }));
  M.lumiere = new THREE.MeshBasicMaterial({ fog: false }); M.lumiere.onBeforeCompile = (s) => { s.uniforms.uN = uN; s.vertexShader = `attribute vec3 teinte; varying vec3 vT;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vT = teinte * teinte * 2.;'); s.fragmentShader = `uniform float uN; varying vec3 vT;\n${s.fragmentShader}`.replace('#include <map_fragment>', 'diffuseColor.rgb *= vT * mix(.8, 1.15, uN);'); };
  return M;
}
export function packMeshes(pack, M) {
  const g = new THREE.Group(); for (const { name, mat, geo } of pack) { const m = new THREE.Mesh(geo, M[mat]); m.name = name; m.castShadow = mat !== 'lumiere' && mat !== 'herbe'; m.receiveShadow = mat !== 'lumiere'; m.matrixAutoUpdate = false; g.add(m); } return g;
}
// Un modèle répété : les copies sont groupées par quartier pour n'afficher que celles qui sont dans l'image.
export function instances({ mat, geo }, M, list, shadow) { // chaque copie : [x, y, z, angle, taille, lumière des lampes proches r, v, b]
  const out = new THREE.Group(), cells = new Map(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (const c of list) { const k = `${Math.floor(c[0] / 30)},${Math.floor(c[2] / 30)}`; cells.has(k) ? cells.get(k).push(c) : cells.set(k, [c]); }
  for (const cell of cells.values()) {
    const g = new THREE.BufferGeometry(); g.setIndex(geo.index); for (const [k, a] of Object.entries(geo.attributes)) g.setAttribute(k, a); g.setAttribute('lueur', new THREE.InstancedBufferAttribute(new Float32Array(cell.flatMap((c) => c.slice(5, 8))), 3));
    const im = new THREE.InstancedMesh(g, M[mat], cell.length); cell.forEach(([x, y, z, a, s], i) => im.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, a), new THREE.Vector3(s, s, s)))); im.castShadow = shadow && mat !== 'lumiere'; im.receiveShadow = mat !== 'lumiere'; im.computeBoundingSphere(); out.add(im);
  }
  return out;
}
