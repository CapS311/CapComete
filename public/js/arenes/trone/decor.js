// Le château : salle du trône ouverte sur le ciel, tours, collines et village (objets sculptés dans blender/trone.py). Construit une seule fois.
import * as THREE from 'three';
import { TRONE as K } from '/shared/trone.js';
import { packMaterials, packMeshes } from '../../brume/paquet.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
const PI = Math.PI, COULEURS = ['#ff5f95', '#ffd23f', '#29c4c9', '#ff8a3d', '#8f6df0', '#5fd06a'];

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), geo = (n) => pack.find((p) => p.name === n).geo;
  const pose = (n, x = 0, y = 0, z = 0, ry = 0, s = 1, ombre = true, dans = root) => { const g = packMeshes(pack.filter((p) => p.name === n), M); if (!ombre) g.traverse((o) => { o.castShadow = false; }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); dans.add(g); return g; };
  const lot = (n, k, ombre = true) => { const m = new THREE.InstancedMesh(geo(n), M.uni, k); m.frustumCulled = false; m.castShadow = m.receiveShadow = ombre; m.count = 0; m.setColorAt(0, new THREE.Color('#ffffff')); root.add(m); return m; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), ton = new THREE.Color(), blanc = new THREE.Color('#ffffff');
  const met = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => { m.setMatrixAt(m.count, m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz))); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  const montre = (...l) => { for (const m of l) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
  pose('terre', 0, 0, 0, 0, 1, false); pose('sol', 0, 0, 0, 0, 1, false); pose('murs'); const [LX, LZ] = K.SALLE; for (const s of [-1, 1]) { pose('tour', s * (LX + 1.5), 0, -LZ - 1.2, s * 0.5); pose('tour', s * (LX + 1.1), -1.6, LZ + 1.0, s, 0.62); }
  for (const [x, z] of K.PILIERS) pose('pilier', x, 0, z, x < 0 ? 0.5 : -0.4);
  const colline = (x, z) => { const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }; return -7 + 2.2 * ss(14, 40, Math.abs(x) + Math.max(0, -z) * 0.5) + 1.8 * Math.sin(x * 0.13) * Math.sin(z * 0.11) * ss(14, 30, Math.hypot(x, z)) + 5 * (1 - ss(-90, -40, z)); };
  pose('chateau', -30, colline(-30, -62) - 0.4, -62, 0.35, 1.3); pose('chateau', 38, colline(38, -70) - 0.4, -70, -0.4, 1.1);
  const maisons = lot('maison', 26), arbres = lot('arbre', 60); for (let i = 0; i < 26; i++) { const c = i % 2 ? 1 : -1, x = c * (23 + alea(i, 1) * 26), z = 4 - alea(i, 2) * 46; met(maisons, x, colline(x, z) - 0.1, z, 0, -c * 0.4 + alea(i, 3) - 0.5, 0, 1.1 + alea(i, 4) * 0.4, undefined, undefined, ['#ffffff', '#ffe3c2', '#ffd3e2', '#d9ecff'][i % 4]); }
  for (let i = 0; i < 60; i++) { const c = i % 2 ? 1 : -1, x = c * (20.5 + alea(i, 5) * 34), z = 12 - alea(i, 6) * 62; met(arbres, x, colline(x, z) - 0.1, z, 0, i, 0, 0.9 + alea(i, 7) * 0.7); } montre(maisons, arbres);
  const fanions = lot('fanion', 4), drapeaux = lot('drapeau', 4), torches = [-1.97, 1.97].map((x) => pose('torche', x, 2.5, -LZ - 0.1, 0, 0.9)); [-5.2, 5.2, -8.6, 8.6].forEach((x, i) => met(fanions, x, 3.75, -LZ + 0.02, 0, 0, 0, 0.72, 1, 1, ['#ff5f95', '#ffd23f', '#29c4c9', '#ff8a3d'][i])); montre(fanions);
  for (const [i, [x, z, a]] of [[-LX - 0.6, 3.1, PI / 2], [LX + 0.6, 3.1, -PI / 2], [-LX - 0.6, -2.1, PI / 2], [LX + 0.6, -2.1, -PI / 2]].entries()) pose(`chevalier${i % 2}`, x, 1.7, z, a, 0.95);
  // Reines mères penchées au-dessus du mur du fond
  const mamies = [0, 1, 2].map((k) => lot(`mamie${k}`, 4)), places = Array.from({ length: 10 }, (_, i) => [(i - 4.5) * 1.95, 4.65, -LZ - 1.0, 0, i]);
  const nuages = Array.from({ length: 8 }, (_, i) => pose('nuage', -70 + i * 19 + alea(i, 60) * 6, 20 + alea(i, 61) * 14, -84 - alea(i, 62) * 12, 0, 1.8 + alea(i, 63), false));
  const toilette = pose('toilette'), ventouses = lot('ventouse', 8), manches = lot('manche', 8), fils = lot('fil', 8, false), perles = lot('perle', 200, false), couronnes = lot('couronne', 8), rouleaux = lot('rouleau', 12), anneaux = lot('anneau', 40, false), bulles = lot('bulle', 640, false), A = V(), B = V();
  const fil = (m, a, b, w) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz) || 0.01; met(m, a.x, a.y, a.z, -Math.asin(dy / l), Math.atan2(dx, dz), 0, w, w, l); };
  const pancarte = () => { const c = document.createElement('canvas'); c.width = 420; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: c.getContext('2d'), t, cle: '', vie: 0 }; };
  const gains = Array.from({ length: 10 }, pancarte), ecris = (e, texte, fond, encre = '#ffffff') => { const cle = texte + fond + encre; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, 420, 160); c.font = '96px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = fond; c.strokeText(texte, 210, 84); c.fillStyle = encre; c.fillText(texte, 210, 84); e.t.needsUpdate = true; };
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, met, montre, fil, toilette, ventouses, manches, fils, perles, couronnes, rouleaux, anneaux, bulles, gains, ecris,
    // t : temps qui passe ; joie : agitation des reines mères
    anime(t, joie) {
      for (const m of [...mamies, drapeaux]) m.count = 0; for (const [x, y, z, a, i] of places) { const s = Math.max(0, Math.sin(t * (6 + alea(i, 9) * 3) + i * 2)) * joie; met(mamies[i % 3], x, y + s * 0.3, z, 0.12, a + Math.sin(t * 0.7 + i * 1.9) * 0.25, Math.sin(t * (1.6 + joie * 5) + i) * (0.05 + joie * 0.08), 1.0); } montre(...mamies);
      [[-LX - 1.5, 9.7, -LZ - 1.2, 1, '#ffd23f'], [LX + 1.5, 9.7, -LZ - 1.2, 1, '#29c4c9'], [-LX - 1.1, 4.35, LZ + 1, 0.62, '#ff5f95'], [LX + 1.1, 4.35, LZ + 1, 0.62, '#ff8a3d']].forEach(([x, y, z, s, c], i) => met(drapeaux, x, y, z, 0, Math.sin(t * 2.4 + i) * 0.35, Math.sin(t * 3.1 + i) * 0.04, s, s, s, c)); montre(drapeaux);
      torches.forEach((o, i) => o.scale.set(0.9, 0.9 + Math.sin(t * 13 + i * 2) * 0.05, 0.9)); nuages.forEach((n) => { n.position.x += 0.004; if (n.position.x > 82) n.position.x = -82; });
    } };
}
