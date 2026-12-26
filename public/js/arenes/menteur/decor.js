// La salle des coffres : murs de casiers, estrade, quatre coffres articulés, portes blindées et tirelires (objets sculptés dans blender/menteur.py). Construit une seule fois.
import * as THREE from 'three';
import { MENTEUR as K, TAPIS } from '/shared/menteur.js';
import { packMaterials, packMeshes } from '../../brume/paquet.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
const PI = Math.PI;

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), geo = (n) => pack.find((p) => p.name === n).geo;
  const pose = (n, x = 0, y = 0, z = 0, ry = 0, s = 1, ombre = true, dans = root) => { const g = packMeshes(pack.filter((p) => p.name === n), M); if (!ombre) g.traverse((o) => { o.castShadow = false; }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); dans.add(g); return g; };
  const lot = (n, k, ombre = true) => { const m = new THREE.InstancedMesh(geo(n), M.uni, k); m.frustumCulled = false; m.castShadow = m.receiveShadow = ombre; m.count = 0; m.setColorAt(0, new THREE.Color('#ffffff')); root.add(m); return m; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), ton = new THREE.Color(), blanc = new THREE.Color('#ffffff');
  const met = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => { m.setMatrixAt(m.count, m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz))); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  const montre = (...l) => { for (const m of l) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
  pose('sol', 0, 0, 0, 0, 1, false); pose('murs'); const estrade = pose('estrade', K.ESTRADE[0], 0, K.ESTRADE[1]), cordon = pose('cordon', 0, 0, K.CORDE), porteG = pose('porteg', 0, 0, 0, 0, 1, false), porteD = pose('ported', 0, 0, 0, 0, 1, false), plafond = pose('plafond', 0, 0, 0, 0, 1, false);
  // Un coffre : la base, le couvercle sur sa charnière et le trésor, qui n'apparaît qu'à l'ouverture
  const articule = (base, haut) => { const g = new THREE.Group(); root.add(g); pose(base, 0, 0, 0, 0, 1, true, g); const c = pose(haut, 0, 1.02, -0.78, 0, 1, true, g), t = pose('tresor', 0, 1.0, 0, 0, 1, false, g); t.visible = false; return { g, c, t, k: 0 }; };
  const coffres = K.COFFRES.map(([x, z, a]) => { const o = articule('coffre', 'couvercle'); o.g.position.set(x, 0, z); o.g.rotation.y = a; return o; }), or = articule('coffreor', 'couvercleor'); or.g.visible = false;
  const tapis = lot('tapis', 4), bombe = pose('bombe'), meche = pose('meche', 0, 0, 0, 0, 1, false), panneau = pose('panneau'), ampoules = lot('ampoule', 24, false), pieces = lot('piece', 260, false), couronnes = lot('couronne', 8), anneaux = lot('anneau', 40, false), bulles = lot('bulle', 640, false);
  { const c = document.createElement('canvas'); c.width = 512; c.height = 208; const k = c.getContext('2d'); k.font = '190px "Lilita One", sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillStyle = '#d3203f'; k.fillText('ICI !', 256, 112); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 0.83), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); m.position.set(0, 3.4, 0.4); panneau.add(m); }
  // Rayon du projecteur, du plafond jusqu'au coffre désigné ou au Maître
  const rayon = (c, o) => { const g = new THREE.CylinderGeometry(0.35, 1.75, 9, 40, 1, true); g.translate(0, 4.5, 0); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(c) }, o: { value: o } }, vertexShader: 'varying float h; void main() { h = position.y / 9.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 c; uniform float o; varying float h; void main() { gl_FragColor = vec4(c, o * (1. - h) * smoothstep(0., .06, h)); }' })); m.frustumCulled = false; m.renderOrder = 4; root.add(m); return m; };
  const spot = rayon('#fff2b0', 0.2), spotMaitre = rayon('#ffffff', 0.18);
  const cochons = [0, 1, 2].map((k) => lot(`cochon${k}`, 8)), places = []; for (const s of [-1, 1]) { for (const z of [-1.5, -0.3, 2.9, 4.2]) places.push([s * 9.75, 0, z, -s * 0.9]); for (let i = 0; i < 6; i++) places.push([s * 11.7, 6.02, -7 + i * 2.1, -s * 0.9]); }
  const pancarte = () => { const c = document.createElement('canvas'); c.width = 420; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: c.getContext('2d'), t, cle: '', vie: 0 }; };
  const gains = Array.from({ length: 10 }, pancarte), ecris = (e, texte, fond, encre = '#ffffff') => { const cle = texte + fond + encre; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, 420, 160); c.font = '96px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = fond; c.strokeText(texte, 210, 84); c.fillStyle = encre; c.fillText(texte, 210, 84); e.t.needsUpdate = true; };
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, met, montre, estrade, cordon, porteG, porteD, plafond, coffres, or, tapis, bombe, meche, panneau, ampoules, pieces, couronnes, anneaux, bulles, spot, spotMaitre, gains, ecris,
    // t : temps qui passe ; joie : agitation des tirelires
    anime(t, joie) { for (const m of cochons) m.count = 0; places.forEach(([x, y, z, a], i) => { const s = Math.max(0, Math.sin(t * (7 + alea(i, 9) * 3) + i * 2)) * joie, e = 0.95 + alea(i, 3) * 0.25; met(cochons[i % 3], x, y + s * 0.45, z, 0, a + Math.sin(t * 0.8 + i * 1.7) * 0.2, Math.sin(t * (1.4 + joie * 8) + i) * (0.03 + joie * 0.09), e, e * (1 + s * 0.08), e); }); montre(...cochons); } };
}
