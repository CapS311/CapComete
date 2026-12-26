// La rue en travaux de Laisse béton : boutiques, chantier, chiens et laisses (objets sculptés dans blender/beton.py ; dalle : dalle.js). Construite une seule fois.
import * as THREE from 'three';
import { BETON as K } from '/shared/beton.js';
import { dalle } from './dalle.js';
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
  pose('trottoir', 0, 0, 0, 0, 1, false); const sol = dalle(); root.add(sol.mesh);
  pose('fleuriste', -10.2, 0, -8.2, 0, 1.08); pose('boucherie', -5.0, 0, -8.3, 0, 1.08); pose('croquettes', 0.6, 0, -8.2, 0, 1.08); pose('coiffeur', 6.0, 0, -8.3, 0, 1.08); pose('fleuriste', 11.2, 0, -8.2, 0, 1.08); pose('boucherie', -15.6, 0, -8.4, 0, 1.08); pose('croquettes', 16.4, 0, -8.4, 0, 1.08);
  for (const [x, z, a] of [[-7.6, -4.6, 0], [7.6, -4.6, 0.3], [-10.6, 2.6, 0.2], [10.7, 3.4, 0.5], [-10.9, 5.4, 0], [11, 5.6, 0.4]]) pose('cone', x, 0, z, a); for (const [x, z, a] of [[-11.2, -1.4, 1.5], [11.3, 0.2, 1.65]]) pose('barriere', x, 0, z, a, 1.05); pose('bouche', 9.9, 0, -5.9, 0, 1.05); pose('lampadaire', -9.9, 0, -5.9); pose('lampadaire', 13.4, 0, -5.6); pose('sacs', -13.2, 0, -4.2, 0.4, 1.05); pose('brouette', 13.2, 0, -2.2, 0.9); pose('sacs', 13.6, 0, 2.6, 1.2);
  pose('betonniere', -13, 0, 1.6, 1.1, 1.25); const cuve = pose('cuve', -13, 1.8, 1.6, 0, 1.25); cuve.rotation.order = 'YXZ';
  const p2 = pose('panneau', 11.4, 0, -3.6, -0.3, 1.1), c2 = document.createElement('canvas'); c2.width = 380; c2.height = 230; const g2 = c2.getContext('2d'); g2.fillStyle = '#3a2430'; g2.textAlign = 'center'; g2.font = '92px "Lilita One", sans-serif'; g2.fillText('BÉTON', 190, 104); g2.fillText('FRAIS', 190, 196); const t2 = new THREE.CanvasTexture(c2); t2.colorSpace = THREE.SRGBColorSpace; const mot = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.05), new THREE.MeshStandardMaterial({ map: t2, transparent: true, roughness: 0.8 })); mot.position.set(0, 1.3, 0.175); mot.rotation.x = -0.12; p2.add(mot);
  const lots = { corps: lot('corps', 8), ventres: lot('ventre', 8), pattes: lot('pattec', 32), queues: lot('queue', 8), oreilles: lot('oreille', 16), museaux: lot('museau', 8), colliers: lot('collier', 8), casques: lot('casque', 1), truelles: lot('truelle', 2), oss: lot('os', 8), perles: lot('perle', 120, false), anneaux: lot('anneau', 24, false), bulles: lot('bulle', 520, false) };
  const base = new THREE.Matrix4(), repere = (x, y, z, rx, ry, rz, s = 1) => base.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.setScalar(s)), tete = (h) => { h.updateWorldMatrix(true, false); base.copy(h.matrixWorld); };
  const met2 = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => { m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz)).premultiply(base); m.setMatrixAt(m.count, m4); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  // Les laisses : des tubes souples recalculés à chaque image
  const N = 18, R = 7, T = 7, pos = new Float32Array(T * N * R * 3), nor = new Float32Array(T * N * R * 3), col = new Float32Array(T * N * R * 3), idx = []; for (let b = 0; b < T; b++) for (let i = 0; i < N - 1; i++) for (let j = 0; j < R; j++) { const o = b * N * R, a = o + i * R + j, c = o + i * R + (j + 1) % R; idx.push(a, a + R, c, c, a + R, c + R); }
  const g = new THREE.BufferGeometry(), tampon = (v) => { const a = new THREE.BufferAttribute(v, 3); a.setUsage(THREE.DynamicDrawUsage); return a; }; g.setAttribute('position', tampon(pos)); g.setAttribute('normal', tampon(nor)); g.setAttribute('color', tampon(col)); g.setIndex(idx);
  const cordes = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide })); cordes.frustumCulled = false; cordes.castShadow = true; root.add(cordes); const ROUGE = new THREE.Color('#ff2f2a'), t1 = new THREE.Color();
  // k : numéro ; de a vers b ; mou : creux au milieu ; tendu : 0 à 1
  function laisse(k, a, b, mou, tendu, c, t) {
    const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 0.01, nx = -dz / L, nz = dx / L; t1.set(c).lerp(ROUGE, tendu * 0.55); for (let i = 0; i < N; i++) { const u = i / (N - 1), m = 4 * u * (1 - u), vib = Math.sin(t * 60 + u * 12) * 0.05 * tendu * m + Math.sin(u * 7 + t * 2 + k) * 0.12 * m * mou, x = a.x + dx * u + nx * vib, z = a.z + dz * u + nz * vib, y = Math.max(0.1, a.y + (b.y - a.y) * u - mou * m), r = 0.055 - tendu * 0.012, o = (k * N + i) * R; for (let j = 0; j < R; j++) { const w = j / R * PI * 2, e = Math.cos(w), h = Math.sin(w), q = (o + j) * 3; pos[q] = x + nx * e * r; pos[q + 1] = y + h * r; pos[q + 2] = z + nz * e * r; nor[q] = nx * e; nor[q + 1] = h; nor[q + 2] = nz * e; col[q] = t1.r; col[q + 1] = t1.g; col[q + 2] = t1.b; } }
  }
  const sansLaisse = (k) => { const o = k * N * R * 3; pos.fill(0, o, o + N * R * 3); }, finLaisses = () => { for (const n of ['position', 'normal', 'color']) g.attributes[n].needsUpdate = true; };
  const pancarte = () => { const c = document.createElement('canvas'); c.width = 420; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: c.getContext('2d'), t, cle: '', vie: 0 }; };
  const gains = Array.from({ length: 10 }, pancarte), ecris = (e, texte, fond, encre = '#ffffff') => { const cle = texte + fond + encre; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, 420, 160); c.font = '78px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = fond; c.strokeText(texte, 210, 84); c.fillStyle = encre; c.fillText(texte, 210, 84); e.t.needsUpdate = true; };
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, met, met2, montre, repere, tete, ...lots, lots: Object.values(lots), sol, laisse, sansLaisse, finLaisses, gains, ecris,
    anime(t) { cuve.rotation.set(0.75, 1.1, 0); cuve.rotateY(t * 1.6); },
  };
}
