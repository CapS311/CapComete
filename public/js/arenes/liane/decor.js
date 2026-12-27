// La jungle : grand arbre à la plateforme, branche de départ, forêt en plusieurs rangs, lumière dans les feuillages (objets sculptés dans blender/liane.py). Construite une seule fois.
import * as THREE from 'three';
import { LIANE as K } from '/shared/liane.js';
import { packMaterials, packMeshes } from '../../brume/paquet.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
export const BRANCHE = [-6.75, 10], NOEUD = [0, K.PIVOT, K.Z]; // où se tient celui qui va sauter ; où la liane est nouée
const PI = Math.PI, REPERES = [25, 50, 75, 100, 125, 150];

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), geo = (n) => pack.find((p) => p.name === n).geo;
  const pose = (n, x = 0, y = 0, z = 0, ry = 0, s = 1, ombre = true) => { const g = packMeshes(pack.filter((p) => p.name === n), M); if (!ombre) g.traverse((o) => { o.castShadow = false; }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); root.add(g); return g; };
  const lot = (n, k, ombre = true) => { const m = new THREE.InstancedMesh(geo(n), M.uni, k); m.frustumCulled = false; m.castShadow = m.receiveShadow = ombre; m.count = 0; m.setColorAt(0, new THREE.Color('#ffffff')); root.add(m); return m; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), ton = new THREE.Color(), blanc = new THREE.Color('#ffffff');
  const met = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => { if (m.count >= m.instanceMatrix.count) return; m.setMatrixAt(m.count, m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz))); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  const montre = (...l) => { for (const m of l) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
  const sol = pose('sol', 0, 0, 0, 0, 1, false); sol.traverse((o) => { o.receiveShadow = true; }); pose('grand'); pose('depart'); pose('noeud', ...NOEUD);

  // Forêt, du premier rang au lointain ; les teintes pâlissent avec la distance, comme dans la brume.
  const semer = (n, l, ombre) => { const m = lot(n, l.length, ombre); for (const [x, y, z, ry, s, c] of l) met(m, x, y, z, 0, ry, 0, s, s * (0.94 + alea(x, 3) * 0.14), s, c); montre(m); return m; };
  const vieux = [[], [], []], loin = [], palmiers = [], bananiers = [], haies = [[], [], []], fougeres = [], herbes = [], cailloux = [];
  for (let i = 0; i < 17; i++) { const x = -52 + i * 9.6 + alea(i, 1) * 3; if (Math.abs(x) < 5.5) continue; vieux[i % 3].push([x, 0, -10 - alea(i, 2) * 4, alea(i, 4) * 0.8 - 0.4 + (i % 2 ? PI : 0), 0.8 + alea(i, 5) * 0.2, null]); }
  for (let i = 0; i < 20; i++) vieux[(i + 1) % 3].push([-66 + i * 9.4 + alea(i, 11) * 4, 0, -23 - alea(i, 12) * 7, alea(i, 13) * 6, 0.84 + alea(i, 14) * 0.26, '#e6f2dc']);
  for (let i = 0; i < 38; i++) loin.push([-92 + i * 5.9 + alea(i, 21) * 3, 0, -38 - alea(i, 22) * 14, alea(i, 23) * 0.6, 0.9 + alea(i, 24) * 0.35, i % 2 ? '#ffffff' : '#e2f3dc']);
  for (let i = 0; i < 21; i++) palmiers.push([-46 + i * 7.4 + alea(i, 31) * 3.4, 0, -6.4 - alea(i, 32) * 7, alea(i, 33) * 6, 0.85 + alea(i, 34) * 0.45, null]);
  for (let i = 0; i < 24; i++) bananiers.push([-44 + i * 6.3 + alea(i, 41) * 3, 0.1, -4.6 - alea(i, 42) * 5, alea(i, 43) * 6, 0.75 + alea(i, 44) * 0.4, null]);
  for (let i = 0; i < 34; i++) haies[i % 3].push([-52 + i * 4.6 + alea(i, 51) * 1.4, 0, -4.4 - alea(i, 52) * 1.4, alea(i, 53) * 0.5 - 0.25, 0.85 + alea(i, 54) * 0.3, null]);
  for (let i = 0; i < 36; i++) haies[(i + 1) % 3].push([-74 + i * 5.6 + alea(i, 56) * 2, 0, -13 - alea(i, 57) * 8, alea(i, 58) * 0.6 - 0.3, 1.35 + alea(i, 59) * 0.5, '#e2f0d2']);
  const bande = (i, k) => { const x = -40 + alea(i, k) * 116, avant = alea(i, k + 1) < 0.45; return [x, avant ? 7.6 + alea(i, k + 2) * 9 : 1.6 - alea(i, k + 2) * 5.4]; }; // de part et d'autre du sentier
  for (let i = 0; i < 64; i++) { const [x, z] = bande(i, 60); if (Math.hypot(x, z) < 3.4) continue; fougeres.push([x, 0, z, alea(i, 63) * 6, 0.6 + alea(i, 64) * 0.6, null]); }
  for (let i = 0; i < 380; i++) { const [x, z] = bande(i, 70); herbes.push([x, 0, z, alea(i, 73) * 6, 0.8 + alea(i, 74) * 0.9, null]); }
  for (let i = 0; i < 26; i++) { const x = -34 + i * 3.7 + alea(i, 80) * 2; cailloux.push([x, 0, i % 2 ? 2.2 : 6.9, alea(i, 81) * 6, 0.6 + alea(i, 82) * 0.6, null]); }
  vieux.forEach((l, k) => semer(`vieux${k}`, l, false)); semer('lointain', loin, false); semer('palmier', palmiers, false); semer('bananier', bananiers, false); haies.forEach((l, k) => semer(`haie${k}`, l, false)); semer('fougere', fougeres, false); semer('herbe', herbes, false); semer('caillou', cailloux, true);

  // Rayons de soleil et brume claire entre les rangs.
  const degrade = (f, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const rai = degrade((c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,255,220,0)'); g.addColorStop(0.2, 'rgba(255,255,220,.9)'); g.addColorStop(1, 'rgba(255,255,220,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 128); const l = c.createLinearGradient(0, 0, 64, 0); l.addColorStop(0, 'rgba(0,0,0,1)'); l.addColorStop(0.5, 'rgba(0,0,0,0)'); l.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = l; c.fillRect(0, 0, 64, 128); }, 64, 128);
  const voile = degrade((c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,.9)'); c.fillStyle = g; c.fillRect(0, 0, 8, 128); }, 8, 128);
  const rais = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: rai, transparent: true, depthWrite: false, fog: false, opacity: 0.3 })); m.position.set(-34 + i * 9.5 + alea(i, 90) * 5, 9.5, -7.5 - (i % 3) * 5); m.rotation.z = -0.42; m.scale.set(3 + alea(i, 91) * 3.5, 27, 1); root.add(m); return m; });
  for (const [z, h, o] of [[-17, 15, 0.42], [-34, 20, 0.6]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(260, h), new THREE.MeshBasicMaterial({ map: voile, color: '#d6f0d8', transparent: true, depthWrite: false, fog: false, opacity: o })); m.position.set(20, h / 2 - 1, z); root.add(m); }
  const nuages = Array.from({ length: 7 }, (_, i) => pose('nuage', -70 + i * 26 + alea(i, 95) * 8, 31 + alea(i, 96) * 7, -72, 0, 1.7 + alea(i, 97), false));

  // Repères de distance le long du sentier, et panneau du record.
  const texte = (w = 256, h = 128) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c: c.getContext('2d'), t, w, h, cle: '' }; };
  const ecris = (e, mot, encre, bord = null, taille = 92) => { const cle = mot + encre + bord; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, e.w, e.h); c.font = `${taille}px "Lilita One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (bord) { c.lineWidth = 24; c.strokeStyle = bord; c.strokeText(mot, e.w / 2, e.h / 2 + 4); } c.fillStyle = encre; c.fillText(mot, e.w / 2, e.h / 2 + 4); e.t.needsUpdate = true; };
  const plaque = (parent, z) => { const e = texte(), m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshBasicMaterial({ map: e.t, transparent: true, depthWrite: false })); m.position.set(0, 1.6, z); m.rotation.z = 0.02; parent.add(m); return e; };
  for (const d of REPERES) ecris(plaque(pose('pancarte', d / K.METRE, 0, 1.9, 0, 1.15), 0.26), `${d}`, '#7a4a28');
  const record = pose('coupe', 0, 0, 2.5, 0, 1.5), mats = lot('mat', 9), fanions = lot('fanion', 9), etiquettes = Array.from({ length: 8 }, () => { const e = texte(320, 128), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: e.t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return Object.assign(e, { s }); });

  // Liane, joueurs, bêtes, confettis
  const brins = lot('brin', 40), anneaux = lot('anneau', 4, false), feuilles = lot('feuille', 220, false), bulles = lot('bulle', 220, false), aras = lot('ara', 4), ailes = lot('aile', 8), papillons = lot('papillon', 14, false);
  const perches = [[2.3, 5.05, -1.9, 0.5], [-13.2, 0, -2.6, 0.8], [21, 0, 1.2, -0.4], [31.5, 0, 1.0, -0.6]];
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, met, montre, ecris, record, mats, fanions, etiquettes, brins, anneaux, feuilles, bulles,
    fil(m, a, b, w) { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz) || 0.01; met(m, a.x, a.y, a.z, -Math.asin(dy / l), Math.atan2(dx, dz), 0, w, w, l); },
    // peur : 0 à 1, les perroquets s'envolent au passage d'un sauteur
    anime(t, peur) {
      for (const m of [aras, ailes, papillons]) m.count = 0;
      perches.forEach(([x, y, z, ry], i) => { const vol = i > 1 ? peur : 0, h = y + (y ? 0.55 : 1.05) + vol * 5, px = x + vol * 2, bat = vol > 0.05 ? Math.sin(t * 22 + i) * 0.9 : -1.15 + Math.max(0, Math.sin(t * 0.9 + i * 2) - 0.93) * 12; met(aras, px, h, z - vol * 3, 0.1 + vol * 0.7, ry + Math.sin(t * 0.6 + i) * 0.5 * (1 - vol), Math.sin(t * 2 + i) * 0.06, 1.15); for (const s of [-1, 1]) met(ailes, px + s * 0.17, h + 0.55, z - vol * 3 - 0.02, 0, s < 0 ? PI : 0, bat, 1.1); });
      for (let i = 0; i < 7; i++) { const a = t * (0.35 + alea(i, 101) * 0.3) + i * 2, x = -12 + i * 7 + Math.sin(a) * 3, y = 2.2 + Math.sin(a * 1.7) * 0.9 + alea(i, 102), z = 1.5 + Math.cos(a * 0.8) * 3, f = Math.sin(t * 13 + i * 2) * 0.9; for (const s of [-1, 1]) met(papillons, x, y, z, 0, a + (s < 0 ? PI : 0), 0.3 + f, 1.2, 1.2, 1.2, ['#ff8fb5', '#ffd23f', '#7fd0ff', '#ffffff'][i % 4]); }
      montre(aras, ailes, papillons); rais.forEach((m, i) => { m.material.opacity = 0.2 + 0.1 * Math.sin(t * 0.5 + i * 1.7); }); nuages.forEach((n) => { n.position.x += 0.006; if (n.position.x > 120) n.position.x = -80; });
    } };
}
