// La jungle : grand arbre à la plateforme, forêt en plusieurs rangs, lumière dans les feuillages (objets sculptés dans blender/liane.py). Construite une seule fois.
import * as THREE from 'three';
import { LIANE as K } from '/shared/liane.js';
import { packMaterials, packMeshes } from '../../brume/paquet.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
export const NOEUD = [0, K.PIVOT, K.Z]; // où la liane est nouée
const PI = Math.PI, REPERES = [25, 50, 75, 100, 125, 150, 175, 200, 225, 250, 275, 300, 350, 400, 450, 500, 550, 600], TRANCHE = 26;

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), geo = (n) => pack.find((p) => p.name === n).geo;
  const pose = (n, x = 0, y = 0, z = 0, ry = 0, s = 1, ombre = true) => { const g = packMeshes(pack.filter((p) => p.name === n), M); if (!ombre) g.traverse((o) => { o.castShadow = false; }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); root.add(g); return g; };
  const lot = (n, k, ombre = true, p = pack.find((q) => q.name === n)) => { const m = new THREE.InstancedMesh(p.geo, M[p.mat], k); m.frustumCulled = false; m.castShadow = m.receiveShadow = ombre; m.count = 0; m.setColorAt(0, new THREE.Color('#ffffff')); root.add(m); return m; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), ton = new THREE.Color(), blanc = new THREE.Color('#ffffff');
  const met = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => { if (m.count >= m.instanceMatrix.count) return; m.setMatrixAt(m.count, m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz))); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  const montre = (...l) => { for (const m of l) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
  const sol = pose('sol', 0, 0, 0, 0, 1, false); for (const [x, r] of [[670, -1], [890, 1]]) { const m = pose('sol', x, 0, 0, 0, 1, false); m.scale.x = r; m.traverse((o) => { o.receiveShadow = true; }); } sol.traverse((o) => { o.receiveShadow = true; }); // le sol va de -110 à 335 : ses copies, la première en miroir, le prolongent sans raccord
  pose('grand'); pose('noeud', ...NOEUD);

  // Forêt, du premier rang au lointain ; les teintes pâlissent avec la distance, comme dans la brume.
  // Chaque espèce est rangée par tranches de terrain : la carte graphique ne dessine que celles qu'on voit, même sur 300 mètres de forêt.
  const semer = (n, l, ombre) => { const tr = new Map(); for (const e of l) { const k = Math.floor(e[0] / TRANCHE); if (!tr.has(k)) tr.set(k, []); tr.get(k).push(e); } for (const e of tr.values()) for (const p of pack) if (p.name === n) { const m = lot(n, e.length, ombre, p); for (const [x, y, z, ry, s, c] of e) met(m, x, y, z, 0, ry, 0, s, s * (0.94 + alea(x, 3) * 0.14), s, c); montre(m); m.computeBoundingSphere(); m.frustumCulled = true; } };
  const vieux = [[], [], []], loin = [], palmiers = [], bananiers = [], haies = [[], [], []], fougeres = [], herbes = [], cailloux = [];
  for (let i = 0; i < 86; i++) { const x = -62 + i * 9.6 + alea(i, 1) * 3; if (Math.abs(x) < 5.5) continue; vieux[i % 3].push([x, 0, -10 - alea(i, 2) * 4, alea(i, 4) * 0.8 - 0.4 + (i % 2 ? PI : 0), 0.8 + alea(i, 5) * 0.2, null]); }
  for (let i = 0; i < 90; i++) vieux[(i + 1) % 3].push([-80 + i * 9.4 + alea(i, 11) * 4, 0, -23 - alea(i, 12) * 7, alea(i, 13) * 6, 0.84 + alea(i, 14) * 0.26, '#e6f2dc']);
  for (let i = 0; i < 150; i++) loin.push([-100 + i * 5.9 + alea(i, 21) * 3, 0, -38 - alea(i, 22) * 14, alea(i, 23) * 0.6, 0.9 + alea(i, 24) * 0.35, i % 2 ? '#ffffff' : '#e2f3dc']);
  for (let i = 0; i < 108; i++) palmiers.push([-54 + i * 7.4 + alea(i, 31) * 3.4, 0, -6.4 - alea(i, 32) * 7, alea(i, 33) * 6, 0.85 + alea(i, 34) * 0.45, null]);
  for (let i = 0; i < 126; i++) bananiers.push([-52 + i * 6.3 + alea(i, 41) * 3, 0.1, -4.6 - alea(i, 42) * 5, alea(i, 43) * 6, 0.75 + alea(i, 44) * 0.4, null]);
  for (let i = 0; i < 172; i++) haies[i % 3].push([-62 + i * 4.6 + alea(i, 51) * 1.4, 0, -4.4 - alea(i, 52) * 1.4, alea(i, 53) * 0.5 - 0.25, 0.85 + alea(i, 54) * 0.3, null]);
  for (let i = 0; i < 146; i++) haies[(i + 1) % 3].push([-84 + i * 5.6 + alea(i, 56) * 2, 0, -13 - alea(i, 57) * 8, alea(i, 58) * 0.6 - 0.3, 1.35 + alea(i, 59) * 0.5, '#e2f0d2']);
  const bande = (i, k) => { const x = -50 + alea(i, k) * 760, avant = alea(i, k + 1) < 0.45; return [x, avant ? 7.6 + alea(i, k + 2) * 9 : 1.6 - alea(i, k + 2) * 5.4]; }; // de part et d'autre du sentier
  for (let i = 0; i < 350; i++) { const [x, z] = bande(i, 60); if (Math.hypot(x, z) < 3.4) continue; fougeres.push([x, 0, z, alea(i, 63) * 6, 0.6 + alea(i, 64) * 0.6, null]); }
  for (let i = 0; i < 1980; i++) { const [x, z] = bande(i, 70); herbes.push([x, 0, z, alea(i, 73) * 6, 0.8 + alea(i, 74) * 0.9, null]); }
  for (let i = 0; i < 200; i++) { const x = -44 + i * 3.7 + alea(i, 80) * 2; cailloux.push([x, 0, i % 2 ? 2.2 : 6.9, alea(i, 81) * 6, 0.6 + alea(i, 82) * 0.6, null]); }
  // Au loin, une mer d'arbres jusqu'à l'horizon : c'est elle qu'on survole.
  for (let i = 0; i < 280; i++) loin.push([-150 + (i % 56) * 17.5 + alea(i, 26) * 11, -5 - Math.floor(i / 56) * 1.2, -60 - Math.floor(i / 56) * 21 - alea(i, 27) * 12, alea(i, 28) * 6, 1.05 + alea(i, 29) * 0.4, '#d8efd0']);
  const mer = new THREE.Mesh(new THREE.PlaneGeometry(2000, 420), new THREE.MeshBasicMaterial({ color: '#8fbf86' })); mer.rotation.x = -PI / 2; mer.position.set(330, 5, -262); root.add(mer);
  // Passé les cent mètres, les haies sont en fleurs.
  const fleurs = haies.map((l) => l.filter((e) => e[0] > 100 / K.METRE - 3 && e[2] > -8));
  fleurs.forEach((l, k) => semer(`fleurs${k}`, l, false)); vieux.forEach((l, k) => semer(`vieux${k}`, l, false)); semer('lointain', loin, false); semer('palmier', palmiers, false); semer('bananier', bananiers, false); haies.forEach((l, k) => semer(`haie${k}`, l, false)); semer('fougere', fougeres, false); semer('herbe', herbes, false); semer('caillou', cailloux, true);

  // Rayons de soleil et brume claire entre les rangs.
  const degrade = (f, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const rai = degrade((c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,255,220,0)'); g.addColorStop(0.2, 'rgba(255,255,220,.9)'); g.addColorStop(1, 'rgba(255,255,220,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 128); const l = c.createLinearGradient(0, 0, 64, 0); l.addColorStop(0, 'rgba(0,0,0,1)'); l.addColorStop(0.5, 'rgba(0,0,0,0)'); l.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = l; c.fillRect(0, 0, 64, 128); }, 64, 128);
  const voile = degrade((c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,.9)'); c.fillStyle = g; c.fillRect(0, 0, 8, 128); }, 8, 128);
  const rais = Array.from({ length: 74 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: rai, transparent: true, depthWrite: false, fog: false, opacity: 0.3 })); m.position.set(-34 + i * 9.5 + alea(i, 90) * 5, 9.5, -7.5 - (i % 3) * 5); m.rotation.z = -0.42; m.scale.set(3 + alea(i, 91) * 3.5, 27, 1); root.add(m); return m; });
  for (const [z, h, o] of [[-17, 15, 0.42], [-34, 20, 0.6]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1100, h), new THREE.MeshBasicMaterial({ map: voile, color: '#d6f0d8', transparent: true, depthWrite: false, fog: false, opacity: o })); m.position.set(380, h / 2 - 1, z); root.add(m); }
  // Le ciel des grands sauts : nuages en étages, montgolfière, soucoupe, planète et étoiles.
  const nuages = lot('nuage', 140, false), ciel = Array.from({ length: 130 }, (_, i) => ({ x: -70 + i * 5.9 + alea(i, 95) * 7, y: i % 3 ? 25 + alea(i, 96) * 17 : 31 + alea(i, 96) * 7, z: i % 3 === 0 ? -66 - alea(i, 97) * 14 : i % 3 === 1 ? -16 - alea(i, 97) * 16 : 10 + alea(i, 97) * 3, s: i % 3 === 0 ? 1.7 + alea(i, 98) : i % 3 === 1 ? 0.9 + alea(i, 98) * 0.9 : 0.55 + alea(i, 98) * 0.4 }));
  const ballons = [[62, 33, -13, 0.95], [128, 46, -19, 1.15]].map(([x, y, z, s]) => ({ g: pose('ballon', x, y, z, x, s, false), y })), soucoupe = pose('soucoupe', 100, 64, -8, 0, 1.25, false), planete = pose('planete', 118, 74, -48, 0.4, 1.5, false);
  const pts = new Float32Array(1500); for (let i = 0; i < 500; i++) { pts[i * 3] = (alea(i, 201) - 0.5) * 230; pts[i * 3 + 1] = (alea(i, 202) - 0.5) * 120; } const etoiles = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: '#fff6dc', size: 2.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false })); etoiles.geometry.setAttribute('position', new THREE.BufferAttribute(pts, 3));  etoiles.frustumCulled = false; root.add(etoiles);
  // Derrière tout : le bleu nuit de l'espace, et la fine lueur de l'horizon au-dessus de la forêt.
  const fond = degrade((c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#1d1a6b'); g.addColorStop(0.5, '#2f34a0'); g.addColorStop(0.8, '#5a68d8'); g.addColorStop(1, '#a9b8f2'); c.fillStyle = g; c.fillRect(0, 0, 8, 128); }, 8, 128), espace = new THREE.Mesh(new THREE.PlaneGeometry(1500, 330), new THREE.MeshBasicMaterial({ map: fond, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })), lueur = new THREE.Mesh(new THREE.PlaneGeometry(1500, 46), new THREE.MeshBasicMaterial({ map: voile, color: '#d2f0dc', transparent: true, depthWrite: false, fog: false })); espace.renderOrder = -3; lueur.renderOrder = -2; etoiles.renderOrder = -1; root.add(espace, lueur);
  const rond = degrade((c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,250,225,.95)'); g.addColorStop(0.35, 'rgba(255,236,170,.5)'); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }, 128, 128), halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: rond, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending })); halo.visible = false; root.add(halo); // une lumière suit le sauteur dans l'espace, même habillé en noir

  // Repères de distance le long du sentier, et panneau du record.
  const texte = (w = 256, h = 128) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c: c.getContext('2d'), t, w, h, cle: '' }; };
  const ecris = (e, mot, encre, bord = null, taille = 92) => { const cle = mot + encre + bord; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, e.w, e.h); c.font = `${taille}px "Lilita One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (bord) { c.lineWidth = 24; c.strokeStyle = bord; c.strokeText(mot, e.w / 2, e.h / 2 + 4); } c.fillStyle = encre; c.fillText(mot, e.w / 2, e.h / 2 + 4); e.t.needsUpdate = true; };
  const plaque = (parent, z) => { const e = texte(), m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshBasicMaterial({ map: e.t, transparent: true, depthWrite: false })); m.position.set(0, 1.6, z); m.rotation.z = 0.02; parent.add(m); return e; };
  for (const d of REPERES) ecris(plaque(pose('pancarte', d / K.METRE, 0, 1.9, 0, 1.15), 0.26), `${d}`, '#7a4a28');
  const record = pose('coupe', 0, 0, 2.5, 0, 1.5), mats = lot('mat', 9), fanions = lot('fanion', 9), etiquettes = Array.from({ length: 8 }, () => { const e = texte(320, 128), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: e.t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return Object.assign(e, { s }); });

  // Liane, joueurs, bêtes, confettis
  const anneaux = lot('anneau', 4, false), feuilles = lot('feuille', 220, false), bulles = lot('bulle', 220, false), aras = lot('ara', 4), ailes = lot('aile', 8), papillons = lot('papillon', 14, false);
  const perches = [[2.3, 5.05, -1.9, 0.5], [-13.2, 0, -2.6, 0.8], [21, 0, 1.2, -0.4], [31.5, 0, 1.0, -0.6]];
  // La liane est un seul tube continu, redessiné à chaque image le long de ses points.
  const RONDS = 72, COTES = 9, tube = new THREE.BufferGeometry(), nb = (RONDS + 1) * COTES, brin = geo('brin'), P3 = new THREE.BufferAttribute(new Float32Array(nb * 3), 3), N3 = new THREE.BufferAttribute(new Float32Array(nb * 3), 3), idx = [];
  for (let i = 0; i < RONDS; i++) for (let j = 0; j < COTES; j++) { const a0 = i * COTES + j, a1 = i * COTES + (j + 1) % COTES; idx.push(a0, a1, a0 + COTES, a1, a1 + COTES, a0 + COTES); } tube.setIndex(idx); tube.setAttribute('position', P3); tube.setAttribute('normal', N3);
  for (const n of ['teinte', 'jour']) { const s = brin.getAttribute(n), m = [0, 0, 0]; for (let i = 0; i < s.count; i++) { m[0] += s.getX(i) / s.count; m[1] += s.getY(i) / s.count; m[2] += s.getZ(i) / s.count; } const t = new Float32Array(nb * 3); for (let i = 0; i < nb; i++) { const k = 0.94 + 0.06 * Math.sin((i / COTES | 0) * 1.1 + (i % COTES) * 0.7); for (let c = 0; c < 3; c++) t[i * 3 + c] = m[c] * k; } tube.setAttribute(n, new THREE.BufferAttribute(t, 3)); }
  const corde = new THREE.Mesh(tube, M['r-paille']); corde.castShadow = true; corde.frustumCulled = false; root.add(corde); const courbe = new THREE.CatmullRomCurve3([], false, 'centripetal'), at2 = V(), av = V();
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, met, montre, ecris, record, mats, fanions, etiquettes, anneaux, feuilles, bulles,
    // Points de la liane, du nœud jusqu'au petit bout qui dépasse des mains.
    liane(points) {
      courbe.points = points; for (let i = 0; i <= RONDS; i++) {
        const k = i / RONDS; courbe.getPoint(k, at2); courbe.getPoint(Math.min(1, k + 0.004), av); if (i === RONDS) { courbe.getPoint(0.996, av); av.set(2 * at2.x - av.x, 2 * at2.y - av.y, 0); } let tx = av.x - at2.x, ty = av.y - at2.y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; const r = 0.088 * (k > 0.95 ? 1 - (k - 0.95) * 11 : 1);
        for (let j = 0; j < COTES; j++) { const a = j / COTES * PI * 2, c = Math.cos(a), s = Math.sin(a), n = i * COTES + j; P3.setXYZ(n, at2.x - ty * c * r, at2.y + tx * c * r, at2.z + s * r); N3.setXYZ(n, -ty * c, tx * c, s); }
      } P3.needsUpdate = N3.needsUpdate = true;
    },
    // h : hauteur de la caméra ; cx : son centre. Les étoiles s'allument en quittant les nuages.
    hauteur(h, cx, t, qui = null) { const k = Math.max(0, Math.min(1, (h - 34) / 26)); etoiles.material.opacity = k * 0.95; etoiles.visible = k > 0.01; etoiles.position.set(cx * 0.94, h + 22, -75); const e = Math.max(0, Math.min(1, (h - 26) / 26)); halo.visible = e > 0.02 && !!qui; if (qui) { halo.position.set(qui.x, qui.y, qui.z - 2.5); halo.scale.setScalar(8.5 + Math.sin(t * 5) * 0.4); halo.material.opacity = e * 0.5; } espace.material.opacity = e * e * (3 - 2 * e); espace.visible = e > 0; espace.position.set(cx, h + 45, -322); lueur.position.set(cx, 24, -316); planete.visible = soucoupe.visible = h > 24; planete.rotation.y = t * 0.05; soucoupe.position.set(100 + Math.sin(t * 0.7) * 5, 64 + Math.sin(t * 1.9) * 0.8, -8); soucoupe.rotation.set(0.12, Math.sin(t * 0.7) * 0.3, Math.cos(t * 0.7) * 0.14); ballons.forEach((b, i) => { b.g.position.y = b.y + Math.sin(t * 0.5 + i * 2) * 0.7; b.g.rotation.y = t * 0.12 + i; }); },
    // peur : 0 à 1, les perroquets s'envolent au passage d'un sauteur
    anime(t, peur) {
      for (const m of [aras, ailes, papillons]) m.count = 0;
      perches.forEach(([x, y, z, ry], i) => { const vol = i > 1 ? peur : 0, h = y + (y ? 0.55 : 1.05) + vol * 5, px = x + vol * 2, bat = vol > 0.05 ? Math.sin(t * 22 + i) * 0.9 : -1.15 + Math.max(0, Math.sin(t * 0.9 + i * 2) - 0.93) * 12; met(aras, px, h, z - vol * 3, 0.1 + vol * 0.7, ry + Math.sin(t * 0.6 + i) * 0.5 * (1 - vol), Math.sin(t * 2 + i) * 0.06, 1.15); for (const s of [-1, 1]) met(ailes, px + s * 0.17, h + 0.55, z - vol * 3 - 0.02, 0, s < 0 ? PI : 0, bat, 1.1); });
      for (let i = 0; i < 7; i++) { const a = t * (0.35 + alea(i, 101) * 0.3) + i * 2, x = -12 + i * 7 + Math.sin(a) * 3, y = 2.2 + Math.sin(a * 1.7) * 0.9 + alea(i, 102), z = 1.5 + Math.cos(a * 0.8) * 3, f = Math.sin(t * 13 + i * 2) * 0.9; for (const s of [-1, 1]) met(papillons, x, y, z, 0, a + (s < 0 ? PI : 0), 0.3 + f, 1.2, 1.2, 1.2, ['#ff8fb5', '#ffd23f', '#7fd0ff', '#ffffff'][i % 4]); }
      montre(aras, ailes, papillons); rais.forEach((m, i) => { m.material.opacity = 0.2 + 0.1 * Math.sin(t * 0.5 + i * 1.7); }); nuages.count = 0; for (const n of ciel) met(nuages, n.x + Math.sin(t * 0.05 + n.y) * 3, n.y, n.z, 0, 0, 0, n.s); montre(nuages);
    } };
}
