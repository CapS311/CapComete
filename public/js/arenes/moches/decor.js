// Le mariage au château : décor, cachettes, mariés et photographe (objets sculptés dans blender/moches.py). Construit une seule fois.
import * as THREE from 'three';
import { packMaterials, packMeshes } from '../../brume/paquet.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
export const NOEUDS = [[0.42, 0.98], [0.3, 0.92], [0.5, 0.88], [0.38, 0.72], [0.62, 0.72], [0.42, 0.92], [0.16, 0.86], [0.2, 0.92]]; // hauteur et avancée du nœud à la couleur du joueur, pour chaque cachette
const PI = Math.PI, COULEURS = ['#ff7fae', '#ffd23f', '#7fd0ff', '#ffffff', '#b99aff', '#8fe08a'], MATS = [-19, -8.8, 8.8, 19];

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), geo = (n) => pack.find((p) => p.name === n).geo;
  const pose = (n, x = 0, y = 0, z = 0, ry = 0, s = 1, ombre = true, dans = root) => { const g = packMeshes(pack.filter((p) => p.name === n), M); if (!ombre) g.traverse((o) => { o.castShadow = false; }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); dans.add(g); return g; };
  const lot = (n, k, ombre = true) => { const m = new THREE.InstancedMesh(geo(n), M.uni, k); m.frustumCulled = false; m.castShadow = m.receiveShadow = ombre; m.count = 0; m.setColorAt(0, new THREE.Color('#ffffff')); root.add(m); return m; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), ton = new THREE.Color(), blanc = new THREE.Color('#ffffff');
  const met = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => { m.setMatrixAt(m.count, m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz))); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  const montre = (...l) => { for (const m of l) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
  pose('sol', 0, 0, 0, 0, 1, false); pose('chateau', 0, 0, -31); pose('fontaine', 0, 0, -14.5); pose('arche', 0, 0, -6.3, 0, 1.32); const estrade = pose('estrade', 0, 0, -4.3);
  for (const x of [-20.6, -14.1, -7.6, 7.6, 14.1, 20.6]) pose('haie', x, 0, -7.4); for (const [x, z] of [[-5.4, -6], [5.4, -6], [-5, -13], [5, -13], [-7, -20], [7, -20]]) pose('boule', x, 0, z, x); for (const [x, z, s] of [[-19, -17, 1.25], [19.5, -16, 1.3], [-27, -24, 1.7], [27, -25, 1.6], [-25, -9, 1.2], [25.5, -9.5, 1.15]]) pose('arbre', x, 0, z, x, s);
  for (const [x, z, a] of [[-15.6, -2.6, 0.4], [15, -2.4, 1.3], [-20.5, 0.6, 2], [20, 1, 0], [13.6, 3.4, 2.2]]) pose('table', x, 0, z, a); for (const x of MATS) pose('mat', x, 0, -5.4);
  // Guirlandes de fanions
  const fanions = lot('fanion', 40, false), brins = []; for (const [x0, x1, y1] of [[-19, -8.8, 5.3], [8.8, 19, 5.3], [-8.8, -3, 5.3], [8.8, 3, 5.3]]) { const k = Math.round(Math.abs(x1 - x0) / 0.82); for (let i = 1; i < k; i++) { const t = i / k; brins.push([x0 + (x1 - x0) * t, 5.3 + (y1 - 5.3) * t - Math.sin(PI * t) * 0.75, -5.3, COULEURS[i % 6], i]); } }
  const ballons = lot('ballon', 18, false), grappes = [...MATS.map((x) => [x, 6.4, -5.4]), [-4.1, 5.2, -6.2], [4.1, 5.2, -6.2]].flatMap(([x, y, z], g) => [0, 1, 2].map((i) => [x + (i - 1) * 0.6, y + (i === 1 ? 0.6 : 0), z + (i === 1 ? 0 : 0.2), COULEURS[(g + i) % 6], g * 3 + i]));
  // Invitées curieuses derrière les haies, colombes sur la pelouse
  const invites = [0, 1, 2].map((k) => lot(`mamie${k}`, 5)), places = [-21.5, -18.6, -15.4, -12.4, -9.6, 9.4, 12.2, 15.2, 18.4, 21.6].map((x, i) => [x, -8.7, i]), colombes = lot('pigeon', 6), oiseaux = [[-9.6, 3.6], [-10.6, 2.9], [9.8, 4.4], [10.8, 3.6], [-3.4, -10], [3.6, -10.5]];
  const nuages = Array.from({ length: 8 }, (_, i) => pose('nuage', -66 + i * 18 + alea(i, 60) * 6, 25 + alea(i, 61) * 13, -72 - alea(i, 62) * 15, 0, 1.7 + alea(i, 63), false));
  // Cachettes, mariés, photographe
  const caches = Array.from({ length: 8 }, (_, i) => { const g = pose(`cache${i}`); g.visible = false; return g; }), noeuds = lot('noeud', 8), anneaux = lot('anneau', 12, false), bouquets = lot('bouquet', 18), bulles = lot('bulle', 420, false);
  const marie = pose('marie', 0.62, 0, 0, -0.12), mariee = pose('mariee', -0.55, 0, 0.1, 0.12), photo = new THREE.Group(); root.add(photo); pose('photo', 0, 0, 0, 0, 1, true, photo); const bras = pose('bras', 0, 1.4, 0, 0, 1, true, photo), tetes = [0, 1].map((k) => pose(`tete${k}`, 0, 1.62, 0, 0, 1, true, photo));
  const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, 'rgba(255,246,200,.8)'); g.addColorStop(1, 'rgba(255,240,170,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); s.renderOrder = 4; s.visible = false; root.add(s); return s; })();
  const pancarte = (W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: c.getContext('2d'), t, W, H, cle: '' }; };
  const gains = Array.from({ length: 8 }, () => pancarte(320, 128)), bulle = pancarte(512, 200);
  const ecris = (e, texte, fond, taille = 104) => { const cle = texte + fond; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, e.W, e.H); c.font = `${taille}px "Lilita One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = taille / 4; c.strokeStyle = fond; c.strokeText(texte, e.W / 2, e.H / 2 + 4); c.fillStyle = '#ffffff'; c.fillText(texte, e.W / 2, e.H / 2 + 4); e.t.needsUpdate = true; };
  // Bulle de parole du photographe.
  const parle = (texte, fond, encre) => { const e = bulle, cle = texte + fond; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, 512, 200); c.fillStyle = fond; c.beginPath(); c.roundRect(12, 10, 488, 132, 62); c.fill(); c.beginPath(); c.moveTo(150, 130); c.lineTo(128, 194); c.lineTo(222, 134); c.fill(); let k = 84; do { c.font = `${k}px "Lilita One", sans-serif`; } while (c.measureText(texte).width > 430 && (k -= 4) > 30); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = encre; c.fillText(texte, 256, 80); e.t.needsUpdate = true; };
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, estrade, met, montre, caches, noeuds, anneaux, bouquets, bulles, marie, mariee, photo, bras, tetes, halo, gains, bulle, ecris, parle,
    // joie : 0 à 1, les invitées sautent ; choc : 0 à 1, les mariés sursautent
    anime(t, joie, choc) {
      for (const m of [...invites, fanions, ballons, colombes]) m.count = 0;
      for (const [x, z, i] of places) { const s = Math.max(0, Math.sin(t * (6 + alea(i, 9) * 3) + i * 2)) * joie; met(invites[i % 3], x, 1.05 + s * 0.3, z, 0, -x * 0.03 + Math.sin(t * 0.7 + i * 1.9) * 0.25, Math.sin(t * (1.6 + joie * 5) + i) * (0.05 + joie * 0.08), 1.1); }
      for (const [x, y, z, c, i] of brins) met(fanions, x, y, z, Math.sin(t * 2.1 + i) * 0.25, 0, Math.sin(t * 1.4 + i * 0.7) * 0.08, 1, 1, 1, c);
      for (const [x, y, z, c, i] of grappes) met(ballons, x + Math.sin(t * 0.9 + i) * 0.09, y + Math.sin(t * 1.3 + i * 2) * 0.07, z, 0, 0, Math.sin(t * 0.9 + i) * 0.08, 0.92, 0.92, 0.92, c);
      oiseaux.forEach(([x, z], i) => { const h = choc * (2 + alea(i, 11) * 2), bec = Math.max(0, Math.sin(t * 5 + i * 2.4)) * (1 - choc); met(colombes, x + Math.sign(x) * choc, h, z, bec * 0.5, i * 2 + Math.sin(t * 0.5 + i) * 0.9, 0, 1.05); });
      montre(...invites, fanions, ballons, colombes); nuages.forEach((n) => { n.position.x += 0.004; if (n.position.x > 78) n.position.x = -78; });
      const s = Math.sin(t * 1.6) * 0.035, h = Math.abs(Math.sin(choc * PI * 3)) * choc * 0.35; marie.rotation.z = s + 0.04; mariee.rotation.z = s - 0.04; marie.position.y = h; mariee.position.y = h * 0.8; marie.scale.set(1 + choc * 0.06, 1 - choc * 0.06, 1 + choc * 0.06);
    } };
}
