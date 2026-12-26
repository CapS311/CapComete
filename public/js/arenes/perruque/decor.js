// Le plateau du concours de coiffure : scène, jury, cadres, accessoires géants et perruques (objets sculptés dans blender/perruque.py). Construit une seule fois.
import * as THREE from 'three';
import { PERRUQUE as K } from '/shared/perruque.js';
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
  pose('sol', 0, 0, 0, 0, 1, false); pose('scene', 0, 0, 0, 0, 1, false); pose('rideau', 0, 0, 0, 0, 1, false); pose('jury', 0, -0.05, -5.3); for (const s of [-1, 1]) { pose('cadre', s * 5.3, -0.1, -5.4, -s * 0.16); pose(s < 0 ? 'brosse' : 'rouge', s * 8.6, -0.3, -5.2, -s * 0.3); pose('ciseaux', s * 11.4, -0.3, -5.6, -s * 0.4); pose('tribune', s * 13.2, -0.3, -0.6, -s * 1.05); pose('camera', s * 9.9, -0.3, 5.0, -s * 2.35, 0.9); }
  const sechoirs = K.CASQUES.map(([x, z]) => pose('sechoir', x, 0, z, x < 0 ? 0.5 : -0.5));
  const poupees = Array.from({ length: 3 }, () => { const g = pose('mannequin'), t = new THREE.Group(); t.position.y = 1.72; t.scale.setScalar(1.25); g.add(t); g.userData.tete = t; return g; });
  const mamies = [0, 1, 2].map((k) => lot(`mamie${k}`, 10)), jury = [-1.9, 0, 1.9], places = []; for (const s of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const lx = (i - 1) * 1.9 + (r % 2) * 0.3, lz = -r * 1.4 - 0.05, a = -s * 1.05; places.push([s * 13.2 + lx * Math.cos(a) + lz * Math.sin(a), 1.0 + r * 0.9, -0.6 - lx * Math.sin(a) + lz * Math.cos(a), a, places.length]); }
  const notes = lot('note', 3), ampoules = lot('ampoule', 60, false), spots = lot('projecteur', 7, false), anneaux = lot('anneau', 40, false), bulles = lot('bulle', 520, false), fleches = lot('fleche', 2, false), peignes = lot('peigne', 24);
  for (let i = 0; i < 7; i++) met(spots, (i - 3) * 3, 7.4, -5.6, 0.5, 0, (i - 3) * 0.06, 0.9); montre(spots);
  // Une perruque de chaque sorte pour les joueurs, et une paire de modèles pour les cadres du jury
  const NOMS = ['choucroute', 'afro', 'crete', 'marquis', 'tresses', 'bol', 'criniere'], perruques = NOMS.map((n) => pose(n)), modeles = NOMS.map((n) => [-1, 1].map((s) => pose(n, s * 5.3, 2.0, -5.0, 0, 1.55))), poils = Array.from({ length: 8 }, () => pose('poils')), chauves = Array.from({ length: 8 }, () => pose('chauve')); for (const g of [...perruques, ...modeles.flat(), ...poils, ...chauves]) g.visible = false;
  const pancarte = () => { const c = document.createElement('canvas'); c.width = 420; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: c.getContext('2d'), t, cle: '', vie: 0 }; };
  const gains = Array.from({ length: 10 }, pancarte), ecris = (e, texte, fond, encre = '#ffffff') => { const cle = texte + fond + encre; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, 420, 160); c.font = '96px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = fond; c.strokeText(texte, 210, 84); c.fillStyle = encre; c.fillText(texte, 210, 84); e.t.needsUpdate = true; };
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, met, montre, sechoirs, poupees, perruques, poils, chauves, anneaux, bulles, fleches, peignes, gains, ecris,
    // t : temps qui passe ; cible : perruque réclamée ou -1 ; neuf : secondes depuis le choix ; joie : agitation du public ; vote : 0 à 1, les jurées lèvent leur pancarte
    anime(t, cible, neuf, joie, vote) {
      for (const m of [...mamies, notes, ampoules]) m.count = 0; for (const [x, y, z, a, i] of places) { const s = Math.max(0, Math.sin(t * (6 + alea(i, 9) * 3) + i * 2)) * joie; met(mamies[i % 3], x, y + s * 0.3, z, 0, a + Math.sin(t * 0.7 + i * 1.9) * 0.25, Math.sin(t * (1.6 + joie * 5) + i) * (0.05 + joie * 0.08), 1.05); }
      jury.forEach((x, i) => { met(mamies[i], x, 1.12 + Math.abs(Math.sin(t * 8 + i)) * 0.12 * joie, -5.75, 0.08, Math.sin(t * 0.9 + i * 2) * 0.3, Math.sin(t * 2 + i) * 0.04, 1.2); if (vote > 0.02) met(notes, x - 0.75, 1.1 + vote * 0.5, -5.0, -0.15, 0, Math.sin(t * 7 + i) * 0.12, vote); }); montre(...mamies, notes);
      for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2, on = (i + Math.floor(t * (joie > 0.3 ? 12 : 4))) % 3 === 0; met(ampoules, Math.sin(a) * 10.35, 0.08, Math.cos(a) * 5.78, 0, 0, 0, on ? 1.15 : 0.85, undefined, undefined, on ? '#fff27a' : ['#ff9fc8', '#8fe8e0', '#d3b0ff'][i % 3]); } montre(ampoules);
      modeles.forEach((l, i) => l.forEach((g) => { g.visible = i === cible; if (g.visible) { g.scale.setScalar(1.55 * (1 + Math.max(0, 0.35 - neuf) * 1.6 + Math.sin(t * 5) * 0.02)); g.rotation.set(0.12, Math.sin(t * 1.5) * 0.8, 0); } }));
    } };
}
