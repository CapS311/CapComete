// Le parking de l'Hyper Radin : voitures, arbres, magasin et tout ce qui bouge (objets sculptés dans blender/caddie.py). Construit une seule fois.
import * as THREE from 'three';
import { CADDIE as K, sol, xRayon } from '/shared/caddie.js';
import { packMaterials, packMeshes } from '../../brume/paquet.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI; export const MAG = K.L + 1.2; // façade du magasin, en mètres depuis le haut
export const pente = (d) => Math.atan((sol(d + 0.3) - sol(d - 0.3)) / 0.6);
export const PRODUITS = ['boite', 'pq', 'pasteque', 'lait', 'canard', 'cereale'];
const TEINTES = ['#ff6b6b', '#ffc93c', '#4fb8f0', '#7ed16a', '#b98cff', '#ff9f5a', '#ffffff', '#5fd6c8', '#ff94c2'];
const alea = (g) => () => { g = (g * 1664525 + 1013904223) >>> 0; return g / 4294967296; };

export function construire(pack, renderer, images) {
  const root = new THREE.Group(), M = packMaterials(renderer), geo = (n) => pack.find((p) => p.name === n).geo, r = alea(7);
  const pose = (n, x = 0, y = 0, z = 0, ry = 0, s = 1, ombre = true) => { const g = packMeshes(pack.filter((p) => p.name === n), M); if (!ombre) g.traverse((o) => { o.castShadow = false; }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); root.add(g); return g; };
  const lot = (n, k, ombre = true) => { const m = new THREE.InstancedMesh(geo(n), M.uni, k); m.frustumCulled = false; m.castShadow = m.receiveShadow = ombre; m.count = 0; m.setColorAt(0, new THREE.Color('#ffffff')); root.add(m); return m; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), ton = new THREE.Color(), blanc = new THREE.Color('#ffffff'), base = new THREE.Matrix4();
  const range = (m, c) => { if (m.count >= m.instanceMatrix.count) return; m.setMatrixAt(m.count, m4); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  const met = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => { m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'XYZ')), un.set(sx, sy, sz)); range(m, c); }; // XYZ : la pente est appliquée en dernier
  const repere = (p, quat, s = 1) => base.compose(p, quat, un.setScalar(s)), met2 = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => { m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz)).premultiply(base); range(m, c); };
  const montre = (l) => { for (const m of l) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
  // ---------- Décor fixe ----------
  pose('sol', 0, 0, 0, 0, 1, false); const bas = sol(MAG); pose('magasin', 0, bas, -MAG);
  const F = { autos: lot('auto', 90), autosf: lot('autof', 90), vans: lot('van', 24), vansf: lot('vanf', 24), arbres: lot('arbre', 40), haies: lot('haie', 36), lampes: lot('lampe', 12), nuages: lot('nuage', 12, false), maisons: lot('maison', 12), guirlandes: lot('guirlande', 4), abris: lot('abri', 2), chats: lot('chat', 5), souffleurs: lot('souffleur', 2), fixes: lot('caddie', 14), roues: lot('roue', 40) };
  const caddie = (x, y, z, ry, s = 1, rx = 0) => { q.setFromEuler(e3.set(rx, ry, 0, 'XYZ')); repere(V(x, y, z), q.clone(), s); met2(F.fixes, 0, 0, 0); for (const a of [-1, 1]) for (const b of [-0.62, 0.66]) met2(F.roues, a * 0.42, 0.27, b); };
  for (const s of [-1, 1]) for (let i = 0; i < 41; i++) {
    const d = -9 + i * 3, ry = -s * PI / 2, p = pente(d), y = sol(d); if (i > 2 && i < 6 && s > 0) continue; // l'abri à caddies
    if (r() < 0.14 && i > 6) continue; const c = TEINTES[Math.floor(r() * TEINTES.length)], x = s * (10.35 + r() * 0.35), tour = r() < 0.3 ? PI : 0;
    if (r() < 0.2) { met(F.vans, x, y, -d, p, ry + tour, 0, 0.98, undefined, undefined, c); met(F.vansf, x, y, -d, p, ry + tour, 0, 0.98); } else { met(F.autos, x, y, -d, p, ry + tour, 0, 1.03, undefined, undefined, c); met(F.autosf, x, y, -d, p, ry + tour, 0, 1.03); if (i % 9 === 4) met(F.chats, x - s * 0.1, y + 1.78, -d, p, -s * 0.6, 0, 0.85); }
  }
  met(F.abris, 10.9, sol(4.5), -4.5, 0, 0, 0, 1.1); for (let i = 0; i < 5; i++) caddie(10.9, sol(2 + i * 0.75), -(2 + i * 0.75), PI, 1);
  for (const [d, s] of [[14, -1], [14, 1], [44, -1], [44, 1], [74, -1], [74, 1], [102, -1], [102, 1]]) met(F.lampes, s * 14.6, sol(d) + 0.1, -d, 0, s > 0 ? -0.5 : 0.5, 0, 1.05); for (const d of [5.5, 40, 74]) met(F.guirlandes, 0, sol(d), -d);
  for (let i = 0; i < 36; i++) { const s = i % 2 ? 1 : -1, d = -8 + i * 3.9 + r() * 2, x = 17.5 + r() * 7; met(F.arbres, s * x, sol(d) + 0.2 + Math.max(0, x - 19) * 0.12, -d, 0, r() * 6, 0, 0.75 + r() * 0.45); } for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, d = -6 + i * 3.6; met(F.haies, s * 15.6, sol(d) + 0.05, -d, pente(d), PI / 2, 0, 0.9); }
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, d = 4 + i * 11; met(F.maisons, s * (29 + r() * 4), sol(d) + 1.2, -d, 0, -s * (PI / 2 - 0.3 + r() * 0.5), 0, 1.15, undefined, undefined, ['#ffe3c2', '#ffd0d8', '#d5e9ff', '#e3f5c9', '#eadcff'][i % 5]); } for (let i = 0; i < 12; i++) met(F.nuages, (r() - 0.5) * 120, 13 + r() * 16, -70 - r() * 130, 0, r() * 0.6 - 0.3, 0, 1.1 + r());
  caddie(10.8, bas + 8.35, -MAG - 2.6, 0.7, 2.3); caddie(-13.2, bas + 0.02, -MAG + 2, 2.4); caddie(13.4, bas + 0.02, -MAG + 1.6, -2); for (const s of [-1, 1]) met(F.souffleurs, s * 10.6, bas, -MAG + 3.6); montre(Object.values(F));
  // Enseigne et affiches écrites
  const affiche = (w, h, texte, fond, encre, bord, taille) => { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, fog: false })); const g = c.getContext('2d'), dessine = () => { g.clearRect(0, 0, c.width, c.height); if (fond) { g.fillStyle = fond; g.beginPath(); g.roundRect(6, 6, c.width - 12, c.height - 12, 60); g.fill(); } g.font = `${taille}px "Lilita One", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = taille * 0.2; g.strokeStyle = bord; g.strokeText(texte, 512, c.height / 2 + taille * 0.05); g.fillStyle = encre; g.fillText(texte, 512, c.height / 2 + taille * 0.05); t.needsUpdate = true; }; dessine(); document.fonts?.load(`${taille}px "Lilita One"`).then(dessine, () => {}); root.add(m); return m; };
  affiche(12.6, 1.8, 'HYPER RADIN', null, '#fff3a0', '#3a2f7a', 138).position.set(0, bas + 9.3, -MAG - 0.04); for (const s of [-1, 1]) { const a = affiche(5.4, 2.3, s < 0 ? 'Tout à −3 % !' : 'Promo louche', '#ff4f5e', '#ffffff', '#b92c3d', 150); a.position.set(s * 11.2, bas + 5.6, -MAG + 0.02); a.rotation.z = s * 0.04; }
  // Objets des rayons : une image par panneau
  const tex = (n) => images.get(n) ?? images.get('tonnerre'); for (const t of images.values()) renderer.initTexture?.(t);
  const panneaux = Array.from({ length: K.RAYONS }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 1.72), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, fog: false })); m.position.set(xRayon(i), bas + 5.3, -MAG + 0.37); root.add(m); return m; });
  const lotGagne = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, toneMapped: false, fog: false })); lotGagne.visible = false; lotGagne.renderOrder = 4; root.add(lotGagne);
  const rayon = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: 0.5, toneMapped: false, fog: false, depthWrite: false })); rayon.visible = false; rayon.renderOrder = 3; root.add(rayon);
  const pancarte = () => { const k = document.createElement('canvas'); k.width = 520; k.height = 160; const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: k.getContext('2d'), t, cle: '', vie: 0 }; };
  const gains = Array.from({ length: 6 }, pancarte), ecris = (e, texte, fond, encre = '#ffffff') => { const cle = texte + fond + encre; if (e.cle === cle) return; e.cle = cle; const k = e.c; k.clearRect(0, 0, 520, 160); k.font = '70px "Lilita One", sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round'; k.lineWidth = 26; k.strokeStyle = fond; k.strokeText(texte, 260, 84); k.fillStyle = encre; k.fillText(texte, 260, 84); e.t.needsUpdate = true; };
  // ---------- Ce qui bouge ----------
  const L = { caddies: lot('caddie', 1), roulettes: lot('roue', 4), mamies: [0, 1, 2].map((i) => lot(`mamie${i}`, 14)), chaussons: lot('chausson', 60), cabas: lot('cabas', 30), plots: lot('plot', 80), flaques: lot('flaque', 24, false), dos: lot('dos', 8), bidons: lot('bidon', 8), produits: PRODUITS.map((n) => lot(n, 20)), tonnerres: lot('tonnerre', 1), eclairs: lot('eclair', 6, false), pigeons: lot('pigeon', 24), boudins: lot('boudin', 60), anneaux: lot('anneau', 6, false), bulles: lot('bulle', 420, false) };
  const lots = Object.values(L).flat(); root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  // Bonhomme gonflable qui se tortille : une colonne d'anneaux, deux bras, une tête qui rit
  const gonflable = (x, y, z, t, c) => {
    let px = 0, py = 0.7, a = 0; const n = 11; for (let i = 0; i < n; i++) { a = Math.sin(t * 3.1 - i * 0.55) * 0.09 * i * (0.6 + 0.4 * Math.sin(t * 1.3)); const s = 1.05 - i * 0.03; met(L.boudins, x + px, y + py, z, 0, 0, -a, s, 0.95, s, i % 2 ? c : '#ffffff'); px += Math.sin(a) * 0.5; py += Math.cos(a) * 0.5; if (i === 7) for (const s2 of [-1, 1]) { let bx = px, by = py, w = 0; for (let k = 0; k < 5; k++) { w = s2 * (1.35 + Math.sin(t * 5 + s2 - k * 0.8) * 0.75); bx += Math.sin(w) * 0.3; by += Math.cos(w) * 0.3; met(L.boudins, x + bx, y + by, z, 0, 0, -w, 0.42, 0.5, 0.42, c); } } }
    const cx = Math.sin(a), cy = Math.cos(a); met(L.bulles, x + px, y + py, z, 0, 0, -a, 1.0, 0.8, 1.0, c); for (const s of [-1, 1]) { met(L.bulles, x + px + s * 0.2 * cy + cx * 0.05, y + py + 0.08 - s * 0.2 * cx, z + 0.42, 0, 0, 0, 0.26, 0.32, 0.16, '#ffffff'); met(L.bulles, x + px + s * 0.18 * cy + cx * 0.05, y + py + 0.08 - s * 0.18 * cx, z + 0.5, 0, 0, 0, 0.12, 0.15, 0.08, '#2b2140'); met(L.boudins, x + px + s * 0.22, y + py + 0.5, z, 0, 0, -a - s * (0.4 + Math.sin(t * 9 + s) * 0.3), 0.14, 0.7, 0.14, '#ffce3a'); } met(L.bulles, x + px - cx * 0.18, y + py - 0.18, z + 0.42, 0, 0, -a, 0.36, 0.14, 0.12, '#c2314f');
  };
  return { root, met, met2, repere, montre, lots, bas, gains, ecris, panneaux, tex, lotGagne, rayon, gonflable, ...L };
}
