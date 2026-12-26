// Petits outils de géométrie : fusionne des formes simples en un seul maillage coloré.
import * as THREE from 'three';
// Lumière ajoutée à l'image finie (plateau, dessiné directement à l'écran) : elle s'efface sur ce qui est déjà clair au lieu de brûler.
export const ECLAT = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor, onBeforeCompile(s) { s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', '#include <fog_fragment>\n gl_FragColor.rgb *= gl_FragColor.a;'); } };

export function part(geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] } = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)));
  const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
export function merge(parts) {
  const out = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'color']) {
    const arr = new Float32Array(parts.reduce((n, g) => n + g.attributes[k].array.length, 0));
    let o = 0;
    for (const g of parts) { arr.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }
    out.setAttribute(k, new THREE.BufferAttribute(arr, 3));
  }
  return out;
}
export const toon = (o = {}) => new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0, ...o });
export const solid = (parts, o = {}) => {
  const m = new THREE.Mesh(merge(parts), toon({ vertexColors: true, ...o }));
  m.castShadow = m.receiveShadow = true;
  return m;
};
export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
export const communes = new WeakSet(); // matières partagées par tous les décors (brume/paquet.js) : jamais détruites
export function dispose(root) {
  root.traverse((o) => {
    o.skeleton?.dispose(); // articulations, propres à chaque personnage
    if (o.userData.partage) return; // pièces communes à tous les personnages
    o.geometry?.dispose();
    for (const m of [].concat(o.material || [])) { if (communes.has(m)) continue; m.map?.dispose(); m.dispose(); }
    if (o.isInstancedMesh) o.dispose();
  });
  root.removeFromParent();
}
export function seeded(seed) {
  let s = [...String(seed)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
