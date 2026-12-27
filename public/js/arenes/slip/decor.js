// La cour d'immeubles : façades, mamies, linge et cibles (objets sculptés dans blender/slip.py). Construite une seule fois.
import * as THREE from 'three';
import { packMaterials, packMeshes } from '../../brume/paquet.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
export const POTEAU = 1.2, ATTACHE = 1.95, FIL_FIN = { z: 1.5, y: 4.1 }; // écart et hauteur d'attache d'un lance-slip ; corde à linge des perdants
const PI = Math.PI, ETAGES = [3, 2, 4, 3], COULEURS = ['#ff7f9f', '#5fb8ff', '#ffd23f', '#7fd88a', '#b58cff', '#ffa05a', '#ffffff'];
// Immeubles : [modèle, x, z, orientation]
const RUE = [[0, -12.75, -26.7, 0], [2, -4.25, -26.7, 0], [1, 4.25, -26.7, 0], [3, 12.75, -26.7, 0], ...[[1, 3], [3, -5.5], [0, -14], [2, -22.5]].map(([k, z]) => [k, -17, z, PI / 2]), ...[[2, 3], [0, -5.5], [1, -14], [3, -22.5]].map(([k, z]) => [k, 17, z, -PI / 2])];
const CORDES = [{ z: -10, y: 11.6, n: 13 }, { z: -19, y: 12.6, n: 14 }]; // linge tendu d'une façade à l'autre, au-dessus des vols

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), geo = (n) => pack.find((p) => p.name === n).geo;
  const pose = (n, x, y, z, ry = 0, s = 1, ombre = true, dans = root) => { const g = packMeshes(pack.filter((p) => p.name === n), M); if (!ombre) g.traverse((o) => { o.castShadow = false; }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); dans.add(g); return g; };
  const lot = (n, k, ombre = true) => { const m = new THREE.InstancedMesh(geo(n), M[pack.find((p) => p.name === n).mat], k); m.frustumCulled = false; m.castShadow = m.receiveShadow = ombre; m.count = 0; m.setColorAt(0, new THREE.Color('#ffffff')); root.add(m); return m; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), ton = new THREE.Color(), blanc = new THREE.Color('#ffffff');
  const met = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => { m.setMatrixAt(m.count, m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz))); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  const montre = (...l) => { for (const m of l) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
  pose('sol', 0, 0, 0, 0, 1, false); for (const [k, x, z, ry] of RUE) pose(`immeuble${k}`, x, 0, z, ry);
  for (const [x, z, s] of [[-14, -23.4, 1.05], [14, -23.2, 1.15], [-14.3, -7, 0.85], [14.4, -9.6, 0.9]]) pose('arbre', x, 0, z, x, s); for (const [x, z, ry] of [[-9, -25, 0], [8.6, -25, 0], [-15.3, -14.5, PI / 2], [15.3, -17, -PI / 2], [-15.3, 1.5, PI / 2], [15.3, -2, -PI / 2]]) pose('massif', x, 0, z, ry); pose('banc', -14.6, 0, -2.6, PI / 2); pose('banc', 14.6, 0, -13.2, -PI / 2);
  // Mamies aux fenêtres, chats sur les rebords, pigeons sur la pelouse
  const places = []; RUE.forEach(([k, x, z, ry], r) => { for (let i = 0; i < ETAGES[k]; i++) for (let j = 0; j < 3; j++) if ((i + j + k) % 2 === 0) places.push({ x: x + Math.cos(ry) * (j - 1) * 2.6 + Math.sin(ry) * 0.3, y: 5.36 + i * 3.6, z: z - Math.sin(ry) * (j - 1) * 2.6 + Math.cos(ry) * 0.3, ry, h: alea(r * 13 + i * 5 + j, 2) + (i > 1 ? 0.6 : 0) }); });
  places.sort((a, b) => a.h - b.h); const vieilles = places.slice(0, 17), chats = places.slice(17, 21), mamies = [0, 1, 2].map((k) => lot(`mamie${k}`, 6)), pigeons = lot('pigeon', 7), chat = lot('chat', 4); for (const c of chats) met(chat, c.x + Math.sin(c.ry) * 0.1, c.y - 0.26, c.z + Math.cos(c.ry) * 0.1, 0, c.ry, 0, 0.95); montre(chat);
  const coins = Array.from({ length: 7 }, (_, i) => [(alea(i, 5) < 0.5 ? -1 : 1) * (10.2 + alea(i, 6) * 1.4), 4 - i * 4 + alea(i, 7) * 2, alea(i, 8) * 6]);
  // Linge des grandes cordes
  const fils = lot('sangle', 40, false), linges = [0, 1, 2, 3, 4].map((k) => lot(`linge${k}`, 8)), habits = [], creux = (c, x) => c.y - 1.1 * (1 - (x / 16) ** 2);
  CORDES.forEach((c, r) => { for (let i = 0; i < c.n; i++) { const x = (i - (c.n - 1) / 2) * 2.15; habits.push({ x, y: creux(c, x), z: c.z, k: Math.floor(alea(i, r + 20) * 5), c: COULEURS[Math.floor(alea(i, r + 30) * 7)], s: 1.15 + alea(i, r + 40) * 0.3, f: alea(i, r + 50) * 6 }); } });
  const nuages = Array.from({ length: 9 }, (_, i) => pose('nuage', -60 + i * 15 + alea(i, 60) * 6, 26 + alea(i, 61) * 12, -62 - alea(i, 62) * 20, 0, 1.6 + alea(i, 63), false));
  // Lance-slips, joueurs, cibles
  const poteaux = lot('poteau', 20), slips = lot('slip', 8), bords = lot('slipbord', 8), toiles = lot('parachute', 8), bordsToile = lot('toilebord', 8), sangles = lot('sangle', 40), anneaux = lot('anneau', 16, false), bulles = lot('bulle', 420, false), capes = lot('cape', 8), pinces = lot('pince', 16);
  const cibles = Array.from({ length: 8 }, () => ({ k: -1, g: null })), stock = [0, 1, 2, 3].map(() => []); // objets des cibles, réutilisés d'une manche à l'autre
  const prend = (k) => stock[k].pop() ?? (() => { if (k !== 1) return { g: pose(`cible${k}`, 0, 0, 0) }; const g = pose('corde', 0, 0, 0), d = pose('drap', 0, 2.9, 0, 0, 1, true, g); return { g, drap: d }; })();
  const pancarte = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: c.getContext('2d'), t, cle: '' }; };
  const panneaux = Array.from({ length: 8 }, pancarte), gains = Array.from({ length: 8 }, pancarte);
  const ecris = (e, texte, fond, encre = '#ffffff') => { const cle = texte + fond; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, 256, 128); c.font = '104px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = fond; c.strokeText(texte, 128, 70); c.fillStyle = encre; c.fillText(texte, 128, 70); e.t.needsUpdate = true; };
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  const D = { root, met, montre, poteaux, slips, bords, toiles, bordsToile, sangles, anneaux, bulles, capes, pinces, cibles, panneaux, gains, ecris,
    // Corde ou élastique tendu entre deux points.
    fil(m, a, b, w) { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz) || 0.01; met(m, a.x, a.y, a.z, -Math.asin(dy / l), Math.atan2(dx, dz), 0, w, w, l); },
    cible(i, k) { const c = cibles[i]; if (c.k === k) return c; if (c.k >= 0) { c.o.g.visible = false; stock[c.k].push(c.o); } c.k = k; c.o = null; if (k < 0) { panneaux[i].s.visible = false; return c; } c.o = prend(k); c.o.g.traverse((o) => { o.userData.partage = true; }); c.o.g.visible = true; return c; },
    // joie : 0 à 1, les mamies sautent ; vent : pousse le linge ; peur : 0 à 1, les pigeons s'envolent
    anime(t, joie, vent, peur) {
      for (const m of [...mamies, ...linges, pigeons]) m.count = 0;
      vieilles.forEach((p, i) => { const s = Math.max(0, Math.sin(t * (6 + alea(i, 9) * 3) + i * 2)) * joie; met(mamies[i % 3], p.x, p.y + s * 0.3, p.z, 0, p.ry + Math.sin(t * 0.7 + i * 1.9) * 0.3, Math.sin(t * (1.6 + joie * 5) + i) * (0.05 + joie * 0.08), 1.12); }); montre(...mamies);
      for (const h of habits) met(linges[h.k], h.x, h.y, h.z, Math.sin(t * 1.9 + h.f) * 0.16, 0, vent * 0.17 + Math.sin(t * 1.3 + h.f * 2) * 0.05 * (1 + Math.abs(vent)), h.s, h.s, h.s, h.c); montre(...linges);
      coins.forEach(([x, z, a], i) => { const h = peur * (3 + alea(i, 11) * 4), bec = Math.max(0, Math.sin(t * 5 + i * 2.4)) * (1 - peur); met(pigeons, x + Math.sign(x) * peur * 2, h + (peur > 0.05 ? Math.abs(Math.sin(t * 17 + i)) * 0.3 : 0), z - peur * 3, bec * 0.5, a + Math.sin(t * 0.5 + i) * 0.9, 0, 1.15); }); montre(pigeons);
      nuages.forEach((n, i) => { n.position.x += 0.004; if (n.position.x > 75) n.position.x = -75; });
    } };
  const A = V(), B = V(); for (const c of CORDES) for (let i = 0; i < 16; i++) { const x = -16 + i * 2; D.fil(fils, A.set(x, creux(c, x) + 0.02, c.z), B.set(x + 2, creux(c, x + 2) + 0.02, c.z), 0.07); } montre(fils);
  return D;
}
