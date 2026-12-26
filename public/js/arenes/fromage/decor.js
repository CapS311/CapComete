// Le chalet : raclette géante, marmotte, neige dehors, et les fils de fromage qui s'étirent (objets sculptés dans blender/fromage.py). Construit une seule fois.
import * as THREE from 'three';
import { FROMAGE as K } from '/shared/fromage.js';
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
  const ZF = -K.SALLE[1] - 0.75; pose('chalet'); pose('dehors', 0, 0, 0, 0, 1, false); const meule = pose('meule'), marmotte = pose('marmotte', 0, 1.16, 0, 0, 1.12), coucou = pose('coucou', 5, 3.1, ZF + 0.5);
  [[-6.5, -13, 1.6], [-3.4, -17, 1.3], [3.2, -14.5, 1.5], [6.8, -13, 1.8], [-11, -16, 2], [11.5, -17, 2.1], [0.6, -24, 1.5], [-7, -25, 1.8], [7.5, -26, 1.9], [16, -20, 2.4], [-17, -21, 2.4], [-2.4, -9.6, 0.85], [0.9, -10.4, 1], [3.6, -9.8, 0.8], [-13.6, -4.5, 1.3], [-14.4, 1.5, 1.1], [13.8, -3.2, 1.2], [14.3, 2.6, 1.35], [-13.2, 6.5, 1], [13.4, 7.4, 0.9], [-19, -8, 2], [19, -9, 2.1]].forEach(([x, z, s]) => pose('sapin', x, z < -20 ? 0.4 : -1.1, z, x, s, false));
  const flocons = lot('bulle', 170, false), pains = lot('pain', 8), gouttes = lot('goutte', 60, false), splats = lot('splat', 8), cocons = lot('cocon', 8), perles = lot('perle', 170, false), anneaux = lot('anneau', 20, false), bulles = lot('bulle', 520, false), ventres = lot('ventre', 8);
  // Les fils : un gros et deux petits par joueur, dont la forme est recalculée à chaque image
  const N = 26, R = 9, BRINS = 3, T = 8 * BRINS, pos = new Float32Array(T * N * R * 3), nor = new Float32Array(T * N * R * 3), col = new Float32Array(T * N * R * 3), idx = []; for (let b = 0; b < T; b++) for (let i = 0; i < N - 1; i++) for (let j = 0; j < R; j++) { const o = b * N * R, a = o + i * R + j, c = o + i * R + (j + 1) % R; idx.push(a, a + R, c, c, a + R, c + R); }
  const g = new THREE.BufferGeometry(), tampon = (v) => { const a = new THREE.BufferAttribute(v, 3); a.setUsage(THREE.DynamicDrawUsage); return a; }; g.setAttribute('position', tampon(pos)); g.setAttribute('normal', tampon(nor)); g.setAttribute('color', tampon(col)); g.setIndex(idx);
  const fils = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, side: THREE.DoubleSide, emissive: '#7a4a00', emissiveIntensity: 0.35 })); fils.frustumCulled = false; fils.castShadow = true; root.add(fils);
  const JAUNE = new THREE.Color('#ffd23a'), CLAIR = new THREE.Color('#fff0a0'), ROUGE = new THREE.Color('#ff4a2a'), t1 = new THREE.Color();
  // k : place du fil (0 à 7) ; de a vers b ; tendu : 0 épais, 1 prêt à casser ; bas : creux au milieu
  function fil(k, a, b, tendu, bas, t) {
    const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 0.01, nx = -dz / L, nz = dx / L, vib = tendu > 0.62 ? (tendu - 0.62) * 0.3 : 0;
    for (let s = 0; s < BRINS; s++) for (let i = 0; i < N; i++) {
      const u = i / (N - 1), m = 4 * u * (1 - u), cote = s ? (s === 1 ? 1 : -1) * m * (0.16 - tendu * 0.1) + Math.sin(u * 9 + s * 2 + t) * 0.03 * m : 0, x = a.x + dx * u + nx * (cote + Math.sin(t * 60 + u * 14) * vib * m), z = a.z + dz * u + nz * (cote + Math.sin(t * 60 + u * 14) * vib * m), y = Math.max(0.09, a.y + (b.y - a.y) * u - bas * m * (s ? 1.25 : 1)), bout = Math.pow(Math.abs(2 * u - 1), 5), fin = s ? 0.035 + 0.05 * (1 - tendu) : 0.05 + 0.17 * (1 - tendu), r = fin + bout * (s ? 0.05 : 0.17) + (s ? 0 : Math.max(0, Math.sin(u * 23 - t * 3)) * 0.035 * (1 - tendu));
      t1.copy(s ? CLAIR : JAUNE).lerp(ROUGE, Math.max(0, tendu - 0.45) / 0.55 * (0.55 + 0.45 * Math.sin(t * 22)) * (0.35 + 0.65 * m)); const o = ((k * BRINS + s) * N + i) * R;
      for (let j = 0; j < R; j++) { const w = j / R * PI * 2, c = Math.cos(w), h = Math.sin(w), q = (o + j) * 3; pos[q] = x + nx * c * r; pos[q + 1] = y + h * r; pos[q + 2] = z + nz * c * r; nor[q] = nx * c; nor[q + 1] = h; nor[q + 2] = nz * c; col[q] = t1.r; col[q + 1] = t1.g; col[q + 2] = t1.b; }
    }
  }
  const sansFil = (k) => { const o = k * BRINS * N * R * 3; pos.fill(0, o, o + BRINS * N * R * 3); }, finFils = () => { for (const n of ['position', 'normal', 'color']) g.attributes[n].needsUpdate = true; };
  const pancarte = () => { const c = document.createElement('canvas'); c.width = 420; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: c.getContext('2d'), t, cle: '', vie: 0 }; };
  const gains = Array.from({ length: 10 }, pancarte), ecris = (e, texte, fond, encre = '#ffffff') => { const cle = texte + fond + encre; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, 420, 160); c.font = '96px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = fond; c.strokeText(texte, 210, 84); c.fillStyle = encre; c.fillText(texte, 210, 84); e.t.needsUpdate = true; };
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, met, montre, meule, marmotte, coucou, pains, gouttes, splats, cocons, perles, anneaux, bulles, ventres, gains, ecris, fil, sansFil, finFils, ZF,
    // t : temps qui passe ; fond : 0 à 1, à quel point le fromage coule ; chante : le coucou sort
    anime(t, fond, chante) {
      const w = Math.sin(t * 2.6); meule.scale.set(1 + w * 0.006, 1 - w * 0.012, 1 + w * 0.006); marmotte.position.y = 1.16 + Math.abs(Math.sin(t * 5)) * 0.05; marmotte.rotation.set(0, Math.sin(t * 0.9) * 0.9, Math.sin(t * 5) * 0.05);
      coucou.position.z = ZF + 0.5 + (chante ? 0.55 + Math.abs(Math.sin(t * 9)) * 0.25 : 0); coucou.visible = chante; flocons.count = 0; for (let i = 0; i < 170; i++) { const v = 0.8 + alea(i, 1), y = 9 - ((t * v + alea(i, 2) * 11) % 11); met(flocons, (alea(i, 3) - 0.5) * 40 + Math.sin(t * 0.7 + i) * 0.6, y, -8.5 - alea(i, 4) * 13, 0, 0, 0, 0.12 + alea(i, 5) * 0.12); } montre(flocons);
      gouttes.count = 0; for (let i = 0; i < 14; i++) { const a = i * 2.4, k = (t * (0.35 + fond * 0.6) + alea(i, 7)) % 1; met(gouttes, Math.sin(a) * 1.95, 0.75 - k * k * 0.7, Math.cos(a) * 1.95, 0, 0, 0, 0.26 * Math.min(1, k * 4), undefined, undefined, '#ffd23a'); }
    } };
}
