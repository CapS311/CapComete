// Le carnaval : avenue, collines, char des joueurs, tambour et danseurs (objets sculptés dans blender/rot.py). Construit une seule fois.
import * as THREE from 'three';
import { FILES, danseur, dore } from '/shared/rot.js';
import { packMaterials, packMeshes } from '../../brume/paquet.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
export const PLANCHER = 2.62, TAMBOUR = [0, 6.9, -9.55]; // hauteur du char ; centre du tambour
const PI = Math.PI, COULEURS = ['#ff5f95', '#ffd23f', '#29c4c9', '#ff8a3d', '#8f6df0', '#5fd06a'];

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), geo = (n) => pack.find((p) => p.name === n).geo;
  const pose = (n, x = 0, y = 0, z = 0, ry = 0, s = 1, ombre = true, dans = root) => { const g = packMeshes(pack.filter((p) => p.name === n), M); if (!ombre) g.traverse((o) => { o.castShadow = false; }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); dans.add(g); return g; };
  const lot = (n, k, ombre = true) => { const m = new THREE.InstancedMesh(geo(n), M.uni, k); m.frustumCulled = false; m.castShadow = m.receiveShadow = ombre; m.count = 0; m.setColorAt(0, new THREE.Color('#ffffff')); root.add(m); return m; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), ton = new THREE.Color(), blanc = new THREE.Color('#ffffff');
  const met = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => { m.setMatrixAt(m.count, m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz))); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  const montre = (...l) => { for (const m of l) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
  pose('sol', 0, 0, 0, 0, 1, false); pose('mer', 0, 0, 0, 0, 1, false); pose('char'); pose('colline0', -24, 0, -24, 0.35, 1.05); pose('colline1', 25, 0, -25, -0.35, 1.1); pose('piton', -7, -1, -62, 0, 1.25); pose('piton', 13, -1, -70, 1.4, 0.85);
  for (const [x, z, s, a] of [[-14.5, -11.5, 1.1, 2.6], [14.5, -11.5, 1.15, 0.5], [-20, -8, 1, 3], [20.5, -8.5, 1, 0.2], [-11, -15, 1.25, 2.9], [11.5, -15, 1.2, 0.1], [-16.5, 7.4, 0.95, 2], [16.8, 7.2, 0.95, 1]]) pose('palmier', x, 0, z, a, s); pose('toucan', -12.1, 0, -6.9, 0.1, 1.25); pose('toucan', 12.1, 0, -6.9, 0, 1.25).scale.x = -1.25;
  pose('tribune', -15.6, 0, -7.6, 0.25); pose('tribune', 15.6, 0, -7.6, -0.25);
  // Mamies dans les gradins
  const mamies = [0, 1, 2].map((k) => lot(`mamie${k}`, 7)), places = []; for (const s of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const lx = (i - 1) * 1.75 + (r % 2) * 0.3, lz = -r * 1.4 - 0.05, a = -s * 0.25; places.push([s * 15.6 + lx * Math.cos(a) + lz * Math.sin(a), 1.65 + r * 0.9, -7.6 - lx * Math.sin(a) + lz * Math.cos(a), a, places.length]); }
  // Lampions
  const fils = lot('fil', 60, false), lampions = lot('lampion', 48, false), pendus = [], A = V(), B = V(); for (const x of [-19.5, -12.8, 12.8, 19.5]) pose('mat', x, 0, -10.2);
  const fil = (m, a, b, w) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz) || 0.01; met(m, a.x, a.y, a.z, -Math.asin(dy / l), Math.atan2(dx, dz), 0, w, w, l); };
  for (const [x0, y0, x1, y1] of [[-19.5, 7.4, -12.8, 7.4], [12.8, 7.4, 19.5, 7.4], [-12.8, 7.4, -5.6, 8.6], [12.8, 7.4, 5.6, 8.6]]) for (let i = 0; i < 9; i++) { const P = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(PI * t) * 0.9, -10.2], a = P(i / 9), b = P((i + 1) / 9); fil(fils, A.set(...a), B.set(...b), 0.06); if (i) pendus.push([...a, COULEURS[i % 6], i]); } montre(fils);
  const pousse = FILES.map((F) => Array(F.n).fill(1)); // un chapeau neuf grandit d'un coup
  const nuages = Array.from({ length: 8 }, (_, i) => pose('nuage', -70 + i * 19 + alea(i, 60) * 6, 27 + alea(i, 61) * 12, -84 - alea(i, 62) * 12, 0, 1.8 + alea(i, 63), false));
  const tambour = pose('tambour', ...TAMBOUR), baguettes = [-1, 1].map((s) => pose('mailloche', s * 2.9, 5.6, -8.5)), corps = [0, 1, 2].map((k) => lot(`danseur${k}`, 12)), coiffes = ['coiffe0', 'coiffe1', 'coiffe2', 'coiffeor'].map((n) => lot(n, 120)), gobelets = lot('gobelet', 8), anneaux = lot('anneau', 32, false), bulles = lot('bulle', 620, false);
  const pancarte = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: c.getContext('2d'), t, cle: '', vie: 0 }; };
  const gains = Array.from({ length: 14 }, pancarte), ecris = (e, texte, fond, encre = '#ffffff') => { const cle = texte + fond + encre; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, 256, 128); c.font = '104px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = fond; c.strokeText(texte, 128, 70); c.fillStyle = encre; c.fillText(texte, 128, 70); e.t.needsUpdate = true; };
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, met, montre, tambour, corps, coiffes, gobelets, anneaux, bulles, gains, ecris,
    // t : temps qui passe ; jeu : temps de la partie, qui place les danseurs ; nus : chapeaux envolés ; depuis, avant : secondes après et avant un coup de tambour ; envol : 0, puis hauteur des chapeaux à la fin
    anime(t, jeu, nus, depuis, avant, joie, envol) {
      for (const m of [...mamies, lampions, ...corps, ...coiffes]) m.count = 0; const coup = Math.exp(-depuis * 7);
      for (const [x, y, z, a, i] of places) { const s = Math.max(0, Math.sin(t * (6 + alea(i, 9) * 3) + i * 2)) * joie; met(mamies[i % 3], x, y + s * 0.3 + coup * 0.08, z, 0, a + Math.sin(t * 0.7 + i * 1.9) * 0.25, Math.sin(t * (1.6 + joie * 5) + i) * (0.05 + joie * 0.08), 1.05); } montre(...mamies);
      for (const [x, y, z, c, i] of pendus) met(lampions, x, y, z, 0, 0, Math.sin(t * 1.6 + i) * 0.14, 1 + coup * 0.12, undefined, undefined, c); montre(lampions);
      tambour.scale.set(1 + coup * 0.1, 1 + coup * 0.1, 1 - coup * 0.12); baguettes.forEach((b, i) => { const s = i ? 1 : -1, leve = Math.min(1, avant / 0.55) * (1 - coup); b.rotation.set(0.35 * leve - 0.12, 0, s * (0.95 - leve * 0.75)); }); // elles se lèvent, puis tombent pile sur le coup
      FILES.forEach((F, f) => { for (let i = 0; i < F.n; i++) {
        const p = danseur(f, i, jeu), pas = t * 7 + i * 1.7 + f, y = Math.abs(Math.sin(pas)) * 0.14 + coup * 0.1, a = Math.sign(F.v) * 0.75 + Math.sin(pas * 0.5) * 0.35, r = Math.sin(pas) * 0.1, k = (i + f) % 3; met(corps[k], p.x, y, p.z, 0, a, r, 1);
        if (nus[f] >> i & 1) { pousse[f][i] = 0; continue; } const neuf = pousse[f][i] = nus[f] >> i & 1 ? 0 : Math.min(1, pousse[f][i] + 0.07); const e = envol * (0.7 + alea(i, f) * 0.6); met(coiffes[dore(f, i) ? 3 : f], p.x - Math.sin(r) * 1.98 + Math.sin(i * 5) * e * 0.3, y + 1.98 * Math.cos(r) + e, p.z, e * 0.8, a + e, r + e * 0.5, (dore(f, i) ? 1.25 : 1.05) * neuf);
      } }); montre(...corps);
      nuages.forEach((n) => { n.position.x += 0.004; if (n.position.x > 82) n.position.x = -82; });
    } };
}
