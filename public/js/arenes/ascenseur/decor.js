// L'ascenseur d'un vieux palace : cabine, portes, gaine qui défile, papy, liftier et étages (objets sculptés dans blender/ascenseur.py). Construit une seule fois.
import * as THREE from 'three';
import { ASCENSEUR as K } from '/shared/ascenseur.js';
import { packMaterials, packMeshes } from '../../brume/paquet.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
const PI = Math.PI, COULEURS = ['#ff5f95', '#ffd23f', '#29c4c9', '#ff8a3d', '#8f6df0', '#5fd06a'];

// La cabine est agrandie : le sol et les côtés s'étirent, les portes, les poteaux et les boutons gardent leur forme.
function agrandir(g) {
  const p = g.getAttribute('position'), [X, Z] = K.MODELE, [X2, Z2] = K.CABINE, bx = X - 0.25, bz = Z - 0.25, etire = (v, a, b, a2) => { const m = Math.abs(v), s = Math.sign(v); return m <= a ? v : m >= b ? v + s * (a2 - b) : s * (a + (m - a) / (b - a) * (a2 - a)); };
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), mur = z < -Z + 0.25 && y > 0.06, bouton = mur && x > 2.95 && x < 3.95 && y > 1.2 && y < 2.85; p.setXYZ(i, bouton ? x + 1.3 : etire(x, mur ? 2.05 : 0, bx, X2 - 0.25), y, etire(z, 0, bz, Z2 - 0.25)); }
  p.needsUpdate = true; g.computeBoundingSphere();
}

export function construire(pack, renderer) {
  agrandir(pack.find((p) => p.name === 'cabine').geo);
  const root = new THREE.Group(), M = packMaterials(renderer), geo = (n) => pack.find((p) => p.name === n).geo;
  const pose = (n, x = 0, y = 0, z = 0, ry = 0, s = 1, ombre = true, dans = root) => { const g = packMeshes(pack.filter((p) => p.name === n), M); if (!ombre) g.traverse((o) => { o.castShadow = false; }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); dans.add(g); return g; };
  const lot = (n, k, ombre = true) => { const m = new THREE.InstancedMesh(geo(n), M.uni, k); m.frustumCulled = false; m.castShadow = m.receiveShadow = ombre; m.count = 0; m.setColorAt(0, new THREE.Color('#ffffff')); root.add(m); return m; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), ton = new THREE.Color(), blanc = new THREE.Color('#ffffff');
  const met = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => { m.setMatrixAt(m.count, m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz))); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  const montre = (...l) => { for (const m of l) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
  const Z0 = -K.CABINE[1] - 0.22; pose('cabine'); const portes = [-1, 1].map((s) => pose('porte', s * 0.82, 0, Z0)), aiguille = pose('aiguille', 0, 4.05, Z0 + 0.45), etages = [0, 1, 2, 3, 4, 5].map((k) => pose(`etage${k}`, 0, 0, Z0 - 0.5)), toit = pose('toit', 0, 0, Z0 - 0.5), ville = pose('ville', 0, 0, 0, 0, 1, false), papy = pose('papy'), plat = pose('cassoulet'), groom = pose('groom', -2.75, 1.25, Z0 + 0.75, 0.35, 0.95), botte = pose('botte');
  const nuages = Array.from({ length: 6 }, (_, i) => pose('nuage', -40 + i * 17, 10 + alea(i, 3) * 9, -58 - alea(i, 4) * 10, 0, 1.4 + alea(i, 5) * 0.6, false)), dehors = [toit, ville, ...nuages]; for (const g of [...etages, ...dehors, botte, plat]) g.visible = false;
  const gaines = lot('gaine', 40, false), eventails = lot('eventail', 8), mouches = lot('mouche', 40, false), perles = lot('perle', 150, false), anneaux = lot('anneau', 40, false), bulles = lot('bulle', 560, false), fleches = lot('fleche', 3, false);
  // Les nuages de gaz : des boules à demi transparentes
  const gaz = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 22, 16), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, transparent: true, opacity: 0.74, emissive: '#5c8a10', emissiveIntensity: 0.35 }), 320); gaz.frustumCulled = false; gaz.count = 0; gaz.setColorAt(0, new THREE.Color('#ffffff')); gaz.renderOrder = 2; root.add(gaz);
  const pancarte = () => { const c = document.createElement('canvas'); c.width = 420; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: c.getContext('2d'), t, cle: '', vie: 0 }; };
  const gains = Array.from({ length: 10 }, pancarte), ecris = (e, texte, fond, encre = '#ffffff') => { const cle = texte + fond + encre; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, 420, 160); c.font = '96px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = fond; c.strokeText(texte, 210, 84); c.fillStyle = encre; c.fillText(texte, 210, 84); e.t.needsUpdate = true; };
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, met, montre, etages, toit, dehors, papy, plat, groom, botte, eventails, mouches, perles, anneaux, bulles, fleches, gaz, gains, ecris, Z0,
    // t : temps qui passe ; haut : mètres montés ; ouvre : 0 fermé, 1 ouvert ; part : 0 à 1, avancée vers l'étage suivant ; jour : le toit, sans gaine
    anime(t, haut, ouvre, part, jour) {
      portes.forEach((g, i) => { g.position.x = (i ? 1 : -1) * (0.82 + ouvre * 1.5); g.visible = ouvre < 0.98; }); aiguille.rotation.z = 1.35 - part * 2.7 + Math.sin(t * 9) * 0.03;
      gaines.count = 0; if (!jour) { const d = ((haut % 3) + 3) % 3; for (let i = 0; i < 9; i++) { const y = -9 + i * 3 - d; if (y > 3.2) met(gaines, 0, y, Z0 - 0.75); met(gaines, -13, y, 5, 0, PI / 2); met(gaines, 13, y, 5, 0, -PI / 2); } } montre(gaines);
      if (jour) nuages.forEach((n) => { n.position.x += 0.012; if (n.position.x > 60) n.position.x = -60; });
    } };
}
