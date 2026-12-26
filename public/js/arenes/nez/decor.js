// La narine géante, ses poils souples, le doigt et le mouchoir (objets sculptés dans blender/nez.py). Construite une seule fois.
import * as THREE from 'three';
import { NEZ as K } from '/shared/nez.js';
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
  // Point de la paroi : x le long de la narine, z déroulé du plafond au plancher, h au-dessus de la paroi ; haut : direction qui s'en éloigne
  const point = (x, z, h = 0, o = V()) => { const f = -z / K.R, r = K.R - h; return o.set(x, r * Math.sin(f), -r * Math.cos(f)); }, normale = (z, o = V()) => { const f = -z / K.R; return o.set(0, -Math.sin(f), Math.cos(f)); }, versBas = (z, o = V()) => { const f = -z / K.R; return o.set(0, -Math.cos(f), -Math.sin(f)); };
  const narine = pose('narine', 0, 0, 0, 0, 1, false), tranche = pose('tranche', 0, 0, 0, 0, 1, false), souvenirs = pose('souvenirs'), doigt = pose('doigt'), mouchoir = pose('mouchoir', 12.6, 0.4, -6.6, 0, 1, false); doigt.visible = false; void tranche;
  const lots = { morves: lot('morve', 8), echarpes: lot('echarpe', 8), calottes: lot('calotte', 8), flaques: lot('flaque', 24, false), bulbes: lot('bulbe', 8), poussieres: lot('poussiere', 14, false), perles: lot('perle', 200, false), anneaux: lot('anneau', 24, false), bulles: lot('bulle', 520, false) };
  const base = new THREE.Matrix4(), X = V(), Y = V(), Z = V(), rot = new THREE.Matrix4();
  // Repère posé n'importe où : haut et avant donnés ; rend aussi la rotation
  const cadre = (haut, avant, o = new THREE.Quaternion()) => { Y.copy(haut).normalize(); Z.copy(avant).addScaledVector(Y, -avant.dot(Y)); if (Z.lengthSq() < 1e-5) Z.set(0, 0, 1).addScaledVector(Y, -Y.z); Z.normalize(); X.crossVectors(Y, Z); return o.setFromRotationMatrix(rot.makeBasis(X, Y, Z)); };
  const repere = (p, quat, s = 1) => base.compose(p, quat, un.setScalar(s));
  const met2 = (m, x, y, z, sx = 1, sy = sx, sz = sx, c = null, rx = 0, ry = 0, rz = 0) => { m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz)).premultiply(base); m.setMatrixAt(m.count, m4); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  // Les poils : des tubes souples recalculés à chaque image
  const N = 24, R = 12, T = 6, pos = new Float32Array(T * N * R * 3), nor = new Float32Array(T * N * R * 3), col = new Float32Array(T * N * R * 3), idx = []; for (let b = 0; b < T; b++) for (let i = 0; i < N - 1; i++) for (let j = 0; j < R; j++) { const o = b * N * R, a = o + i * R + j, c = o + i * R + (j + 1) % R; idx.push(a, a + R, c, c, a + R, c + R); }
  const g = new THREE.BufferGeometry(), tampon = (v) => { const a = new THREE.BufferAttribute(v, 3); a.setUsage(THREE.DynamicDrawUsage); return a; }; g.setAttribute('position', tampon(pos)); g.setAttribute('normal', tampon(nor)); g.setAttribute('color', tampon(col)); g.setIndex(idx);
  const brins = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, envMapIntensity: 0.3, side: THREE.DoubleSide })); brins.frustumCulled = false; brins.castShadow = true; root.add(brins);
  const BRUN = new THREE.Color('#5a1420'), CLAIR = new THREE.Color('#c2553a'), ROUGE = new THREE.Color('#ff3b2a'), t1 = new THREE.Color(), P = V(), D = V(), U = V(), W = V();
  // k : numéro du poil ; a : racine, m : milieu, b : bout ; use : 0 neuf, 1 arraché
  function poil(k, a, m, b, gros, use, t) {
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), v = 1 - u; P.set(0, 0, 0).addScaledVector(a, v * v).addScaledVector(m, 2 * u * v).addScaledVector(b, u * u); D.copy(m).sub(a).multiplyScalar(v).addScaledVector(b, u).addScaledVector(m, -u).normalize(); U.set(0.3, 0.2, 1).cross(D).normalize(); W.crossVectors(D, U); const vib = use > 0.3 ? Math.sin(t * 70 + u * 9) * 0.05 * use * u : 0, r = gros * (0.15 * v + 0.085) * Math.sqrt(1.0001 - Math.pow(u, 7)) * (1 - use * 0.25);
      t1.copy(BRUN).lerp(CLAIR, u * 0.8).lerp(ROUGE, Math.max(0, use - 0.2) * (0.6 + 0.4 * Math.sin(t * 24))); const o = (k * N + i) * R;
      for (let j = 0; j < R; j++) { const w = j / R * PI * 2, c = Math.cos(w), h = Math.sin(w), q = (o + j) * 3; for (let n = 0; n < 3; n++) { const e = n === 0 ? 'x' : n === 1 ? 'y' : 'z', d = U[e] * c + W[e] * h; nor[q + n] = d; pos[q + n] = P[e] + d * r + (n === 1 ? vib : 0); } col[q] = t1.r; col[q + 1] = t1.g; col[q + 2] = t1.b; }
    }
  }
  const sansPoil = (k) => { const o = k * N * R * 3; pos.fill(0, o, o + N * R * 3); }, finPoils = () => { for (const n of ['position', 'normal', 'color']) g.attributes[n].needsUpdate = true; };
  // Menace du doigt : une bande sur la paroi
  const bande = new THREE.Mesh(new THREE.PlaneGeometry(17, K.RD * 2.1), new THREE.MeshBasicMaterial({ color: '#7a1040', transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false })); bande.renderOrder = 1; bande.visible = false; root.add(bande);
  const qd = new THREE.Quaternion(), nd = V(), DROITE = V(0, 0, 1);
  const pancarte = () => { const c = document.createElement('canvas'); c.width = 420; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: c.getContext('2d'), t, cle: '', vie: 0 }; };
  const gains = Array.from({ length: 10 }, pancarte), ecris = (e, texte, fond, encre = '#ffffff') => { const cle = texte + fond + encre; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, 420, 160); c.font = '78px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = fond; c.strokeText(texte, 210, 84); c.fillStyle = encre; c.fillText(texte, 210, 84); e.t.needsUpdate = true; };
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, met, met2, montre, ...lots, lots: Object.values(lots), point, normale, versBas, cadre, repere, poil, sansPoil, finPoils, mouchoir, gains, ecris,
    // t : temps ; d : doigt [x, z, étape] ou 0 ; vent : -1 il inspire, 1 il éternue
    anime(t, d, vent) {
      const r = vent > 0 ? 1 + Math.sin(t * 55) * 0.006 : vent < 0 ? 1 - 0.012 * (0.5 + 0.5 * Math.sin(t * 9)) : 1 + Math.sin(t * 1.8) * 0.004; narine.scale.set(1, r, r); souvenirs.rotation.x = vent > 0 ? Math.sin(t * 40) * 0.01 : 0; mouchoir.rotation.set(Math.sin(t * 1.4) * 0.02, vent > 0 ? 0.12 + Math.sin(t * 22) * 0.05 : -0.1 + Math.sin(t * 1.1) * 0.03, Math.sin(t * 0.9) * 0.015);
      doigt.visible = !!d; bande.visible = !!d && d[2] < 3; if (d) { normale(d[1], nd); point(d[0] + (d[2] === 1 ? Math.sin(t * 9) * 0.25 - 2 : 0), d[1], 1.12, doigt.position); qd.setFromUnitVectors(DROITE, nd); doigt.quaternion.copy(qd); doigt.rotateX(-0.9); point(0.4, d[1], 0.09, bande.position); bande.quaternion.copy(qd); bande.material.opacity = 0.28 + 0.2 * Math.sin(t * 16); }
    } };
}
