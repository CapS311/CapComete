// La cage d'ascenseur : cabine suspendue, câbles, grue, poids, jauges (objets sculptés dans blender/panne.py). Construite une seule fois.
import * as THREE from 'three';
import { PANNE as K, COINS } from '/shared/panne.js';
import { packMaterials, packMeshes } from '../../brume/paquet.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI, SEG = 14, TOUR = 8, BRINS = 9, POULIE = [5.5, 13.2, 3.5];
export const POTEAU = [5.05, 4.0, 3.12]; // haut des poteaux de la cabine, où s'accrochent les câbles

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), geo = (n) => pack.find((p) => p.name === n).geo;
  const pose = (n, x = 0, y = 0, z = 0, ombre = true, dans = root) => { const g = packMeshes(pack.filter((p) => p.name === n), M); if (!ombre) g.traverse((o) => { o.castShadow = false; }); g.position.set(x, y, z); dans.add(g); return g; };
  const lot = (n, k, ombre = true) => { const m = new THREE.InstancedMesh(geo(n), M.uni, k); m.frustumCulled = false; m.castShadow = m.receiveShadow = ombre; m.count = 0; m.setColorAt(0, new THREE.Color('#ffffff')); root.add(m); return m; };
  const m4 = new THREE.Matrix4(), base = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), ton = new THREE.Color(), blanc = new THREE.Color('#ffffff');
  const met = (m, x, y, z, rx = 0, ry = 0, rz = 0, s = 1, c = null, sy = s, sz = s) => { m.setMatrixAt(m.count, m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(s, sy, sz))); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  // Pareil, mais dans le repère de la cabine penchée
  const met2 = (m, x, y, z, rx = 0, ry = 0, rz = 0, s = 1, c = null, sy = s, sz = s) => { m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(s, sy, sz)).premultiply(base); m.setMatrixAt(m.count, m4); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  pose('cage', 0, 0, 0, false); pose('rail', 0, 0, 0, false);
  const cab = new THREE.Group(); root.add(cab); pose('cabine', 0, 0, 0, true, cab); pose('girobase', 0, 3.62, -3.12, false, cab);
  const barres = [[0, 0, -2.75, 'barre'], [0, 0, 2.75, 'barre'], [-4.7, 0, 0, 'barret'], [4.7, 0, 0, 'barret']].map(([x, y, z, n]) => { const g = pose(n, x, y, z, true, cab); return { g, x, z }; });
  const potence = pose('potence'), nacelle = pose('nacelle', 0, K.HAUT, 0), crochet = pose('crochet', 0, 20, 0), ciseaux = new THREE.Group(), lames = [-1, 1].map((s) => { const g = pose('ciseau', 0, 0, s * 0.06, true, ciseaux); return g; }); root.add(ciseaux);
  const aiguilles = [-1, 1].map((s) => { pose('cadran', s * 7.1, 3.3, -5.9, false).rotation.y = -s * 0.2; const a = pose('aiguille', s * 7.1 - s * 0.05, 3.3, -5.62, false); a.rotation.order = 'YXZ'; a.rotation.y = -s * 0.2; return a; });
  const lots = { domes: lot('girodome', 1, false), fleches: lot('fleche', 1, false), cibles: lot('cible', 16, false), anneaux: lot('anneau', 24, false), perles: lot('perle', 60, false), bulles: lot('bulle', 420, false), poids: [0, 1, 2].map((i) => lot(`poids${i}`, 10)) };
  const tous = Object.values(lots).flat(), montre = () => { for (const m of tous) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }, vide = () => { for (const m of tous) m.count = 0; };
  // Le faisceau de la grue, qui montre où le poids va tomber
  const phare = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 1.0, K.HAUT - 0.5, 36, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3a8', transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, fog: false })); phare.renderOrder = 3; root.add(phare);
  // Les câbles : deux brins par coin, l'un vient de la poulie, l'autre pend de la cabine
  const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g2 = c.getContext('2d'); g2.fillStyle = '#ffd23f'; g2.fillRect(0, 0, 4, 64); g2.fillStyle = '#3a3350'; g2.fillRect(0, 32, 4, 32); const raies = new THREE.CanvasTexture(c); raies.wrapT = THREE.RepeatWrapping; raies.colorSpace = THREE.SRGBColorSpace;
  const nb = BRINS * SEG * TOUR, pos = new Float32Array(nb * 3), nor = new Float32Array(nb * 3), uv = new Float32Array(nb * 2), idx = []; for (let b = 0; b < BRINS; b++) for (let i = 0; i < SEG - 1; i++) for (let j = 0; j < TOUR; j++) { const o = b * SEG * TOUR, a = o + i * TOUR + j, d = o + i * TOUR + (j + 1) % TOUR; idx.push(a, d, a + TOUR, d, d + TOUR, a + TOUR); }
  const gc = new THREE.BufferGeometry(); for (const [n, v, k] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) { const a = new THREE.BufferAttribute(v, k); a.setUsage(THREE.DynamicDrawUsage); gc.setAttribute(n, a); } gc.setIndex(idx);
  const cables = new THREE.Mesh(gc, new THREE.MeshStandardMaterial({ map: raies, roughness: 0.5, side: THREE.DoubleSide })); cables.frustumCulled = false; cables.castShadow = true; root.add(cables);
  const pts = Array.from({ length: SEG }, () => V()), T = V(), X = V(), Y = V(), AV = V(0, 0, 1);
  function tube(b, r = 0.1) { // pose le brin b le long de pts
    let L = 0; for (let i = 0; i < SEG; i++) {
      T.subVectors(pts[Math.min(SEG - 1, i + 1)], pts[Math.max(0, i - 1)]); if (T.lengthSq() < 1e-8) T.set(0, -1, 0); T.normalize(); X.crossVectors(AV, T).normalize(); Y.crossVectors(T, X); if (i) L += pts[i].distanceTo(pts[i - 1]);
      for (let j = 0; j < TOUR; j++) { const w = j / TOUR * PI * 2, u = Math.cos(w), v = Math.sin(w), n = (b * SEG + i) * TOUR + j; nor[n * 3] = X.x * u + Y.x * v; nor[n * 3 + 1] = X.y * u + Y.y * v; nor[n * 3 + 2] = X.z * u + Y.z * v; pos[n * 3] = pts[i].x + nor[n * 3] * r; pos[n * 3 + 1] = pts[i].y + nor[n * 3 + 1] * r; pos[n * 3 + 2] = pts[i].z + nor[n * 3 + 2] * r; uv[n * 2] = 0.5; uv[n * 2 + 1] = L / 0.9; }
    }
  }
  const haut = V(), bas = V();
  const pancarte = () => { const k = document.createElement('canvas'); k.width = 420; k.height = 160; const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: k.getContext('2d'), t, cle: '', vie: 0 }; };
  const gains = Array.from({ length: 10 }, pancarte), ecris = (e, texte, fond, encre = '#ffffff') => { const cle = texte + fond + encre; if (e.cle === cle) return; e.cle = cle; const k = e.c; k.clearRect(0, 0, 420, 160); k.font = '78px "Lilita One", sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round'; k.lineWidth = 26; k.strokeStyle = fond; k.strokeText(texte, 210, 84); k.fillStyle = encre; k.fillText(texte, 210, 84); e.t.needsUpdate = true; };
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, cab, barres, potence, nacelle, crochet, ciseaux, lames, aiguilles, phare, ...lots, met, met2, montre, vide, gains, ecris,
    cabine() { cab.updateMatrixWorld(true); base.copy(cab.matrixWorld); },
    // Coin k ; plein : 1 = câble entier, 0 = coupé ; depuis : temps depuis la coupe ; vib : tremblement avant la coupe
    cable(k, plein, depuis, vib, t) {
      const [sx, sz] = COINS[k]; haut.set(sx * POULIE[0], POULIE[1], sz * POULIE[2]); bas.set(sx * POTEAU[0], POTEAU[1], sz * POTEAU[2]).applyMatrix4(base);
      const balance = Math.sin(t * 2.6 + k * 1.7) * (0.5 + 2.2 * Math.exp(-depuis * 1.3)) * (1 - plein), part = 0.42 + 0.58 * plein;
      for (let i = 0; i < SEG; i++) { const u = i / (SEG - 1), v = u * part; pts[i].lerpVectors(haut, bas, v); pts[i].x += balance * u * u + Math.sin(t * 70 + i) * 0.07 * vib * Math.sin(u * PI); pts[i].z += Math.cos(t * 2.1 + k) * balance * 0.3 * u * u; } tube(k);
      const L = plein > 0.98 ? 0 : 2.6 * (1 - plein); for (let i = 0; i < SEG; i++) { const u = i / (SEG - 1); pts[i].set(bas.x + sx * Math.sin(u * 2.4) * 0.75 * (L / 2.6) + Math.sin(t * 5 + k + u * 2) * 0.12 * u, bas.y + (L ? Math.sin(u * PI) * 0.35 : 0) - u * u * L, bas.z + sz * 0.15 * u); } tube(4 + k, L ? 0.1 : 0.001);
    },
    corde(p) { for (let i = 0; i < SEG; i++) if (p) pts[i].set(p.x, p.y + 2.8 + (18 - p.y) * i / (SEG - 1), p.z); else pts[i].set(0, -40 - i, 0); tube(8, 0.09); },
    finCables() { for (const n of ['position', 'normal', 'uv']) gc.attributes[n].needsUpdate = true; },
  };
}
