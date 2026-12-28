// La station de métro (blender/metro.py) : quai, affiches, plan et plaques dessinés ici, rame qui passe, public, faisceaux et instruments. Construite une seule fois.
import * as THREE from 'three';
import { packMaterials, packMeshes } from '../../brume/paquet.js';
import { COULEURS, place } from './places.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); };
const AFFICHES = [[-15.2, 'prout', 'Prout de Paris'], [-10.2, 'slip', 'En slip, la tournée'], [0, 'rot', 'Rot de Janeiro'], [10.2, 'moches', 'Souriez !'], [15.2, 'trone', 'Game of Trône']];
const HABITS = ['#ff5fa2', '#ffd23f', '#38b6ff', '#8be04e', '#ff7a3c', '#a678ff', '#f4f0ff', '#ff4a4a', '#2fd0b0'];
// Rame : PASSE secondes par passage ; elle arrive, s'arrête le temps que le public danse aux fenêtres, puis repart.
const PASSE = 21, ENTRE = 2.8, ARRET = 11.5, LOIN = 62;

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), ton = new THREE.Color(), blanc = new THREE.Color('#ffffff');
  const modele = (n, ombre = true) => { const g = packMeshes(pack.filter((p) => p.name === n), M); g.traverse((o) => { o.matrixAutoUpdate = true; if (!ombre) o.castShadow = false; }); return g; };
  const pose = (n, ombre) => { const g = modele(n, ombre); root.add(g); return g; };
  // Un modèle répété et teinté : une série par matière.
  const lot = (n, k, ombre = true) => pack.filter((p) => p.name === n).map((p) => { const m = new THREE.InstancedMesh(p.geo, M[p.mat], k); m.frustumCulled = false; m.castShadow = ombre && p.mat !== 'lumiere'; m.receiveShadow = p.mat !== 'lumiere'; m.count = 0; m.setColorAt(0, blanc); m.peau = /peau|poil|laque/.test(p.mat) && n.startsWith('fan'); root.add(m); return m; });
  const met = (l, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => { m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz)); metM(l, m4, c); };
  const metM = (l, mat, c = null) => { for (const m of l) { if (m.count >= m.instanceMatrix.count) return; m.setMatrixAt(m.count, mat); m.setColorAt(m.count++, c && !m.peau ? ton.set(c) : blanc); } };
  const vide = (...l) => { for (const s of l) for (const m of s) m.count = 0; }, montre = (...l) => { for (const s of l) for (const m of s) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
  const gare = pose('gare', false); // la station ne porte pas d'ombre en direct : la sienne est déjà cuite

  // ---------- Images dessinées ----------
  const toile = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; f(g, t); return t; };
  const feuille = (t, w, h, x, y, z, k = 0.86) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(k, k, k) })); m.position.set(x, y, z); root.add(m); return m; };
  const police = (g, n) => { g.font = `${n}px "Lilita One", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; };
  const redessine = []; document.fonts?.load?.('40px "Lilita One"').then(() => redessine.forEach((f) => f())).catch(() => {});
  const plaque = toile(1024, 156, (g, t) => { const f = () => { g.fillStyle = '#2256c9'; g.fillRect(0, 0, 1024, 156); police(g, 92); g.fillStyle = '#fff'; g.fillText('CHÂTELET-LES-BOULES', 512, 82, 960); t.needsUpdate = true; }; f(); redessine.push(f); }); for (const x of [-5.1, 5.1]) feuille(plaque, 4.9, 0.7, x, 2.0, -10.41);
  // Les affiches annoncent les autres mini-jeux du jeu.
  for (const [x, id, titre] of AFFICHES) feuille(toile(640, 374, (g, t) => {
    const im = new Image(), f = () => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 640, 374); if (im.width) { const k = Math.max(640 / im.width, 374 / im.height); g.drawImage(im, (640 - im.width * k) / 2, (374 - im.height * k) / 2, im.width * k, im.height * k); } g.fillStyle = 'rgba(28,16,44,.82)'; g.fillRect(0, 290, 640, 84); police(g, 54); g.fillStyle = '#ffe07a'; g.fillText(titre, 320, 334, 610); t.needsUpdate = true; };
    im.onload = f; im.src = `/mini/${id}.webp`; f(); redessine.push(f);
  }), 3.6, 2.1, x, 1.75, -10.49);
  const LIGNES = [['#ff4a4a', [[0.05, 0.7], [0.25, 0.7], [0.4, 0.45], [0.7, 0.45], [0.95, 0.2]]], ['#1f8fd6', [[0.05, 0.25], [0.35, 0.25], [0.5, 0.55], [0.95, 0.55]]], ['#ffb02e', [[0.2, 0.95], [0.2, 0.5], [0.45, 0.2], [0.8, 0.2], [0.8, 0.95]]], ['#22a87c', [[0.05, 0.5], [0.3, 0.85], [0.65, 0.85], [0.65, 0.1]]], ['#a678ff', [[0.38, 0.95], [0.38, 0.1]]]];
  feuille(toile(620, 370, (g, t) => { const f = () => {
    g.fillStyle = '#fffdf4'; g.fillRect(0, 0, 620, 370); g.lineJoin = g.lineCap = 'round';
    for (const [c, l] of LIGNES) { g.strokeStyle = c; g.lineWidth = 13; g.beginPath(); l.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * 620, 50 + y * 300)); g.stroke(); g.fillStyle = '#fff'; g.strokeStyle = '#232634'; g.lineWidth = 4; for (let i = 0; i < l.length; i++) for (const k of i + 1 < l.length ? [0, 0.5] : [0]) { const [a, b] = l[i], [u, v] = l[i + 1] ?? l[i]; g.beginPath(); g.arc((a + (u - a) * k) * 620, 50 + (b + (v - b) * k) * 300, k ? 6 : 9, 0, 7); g.fill(); g.stroke(); } }
    police(g, 32); g.fillStyle = '#1d6fb8'; g.fillText('PLAN DU RÉSEAU (à peu près)', 310, 27); t.needsUpdate = true; }; f(); redessine.push(f); }), 3.06, 1.82, 0, 2.25, -4.78);

  // ---------- Lumières ---------- un faisceau par musicien, dans la couleur de sa place
  const degrade = (f, w, h) => toile(w, h, (g) => f(g)), cone = degrade((g) => { const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(255,255,255,.95)'); v.addColorStop(0.5, 'rgba(255,255,255,.35)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 8, 256); }, 8, 256), rond = degrade((g) => { const v = g.createRadialGradient(64, 64, 6, 64, 64, 64); v.addColorStop(0, 'rgba(255,255,255,.95)'); v.addColorStop(0.55, 'rgba(255,255,255,.5)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); }, 128, 128);
  const eclat = (o) => ({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, ...o });
  const faisceaux = COULEURS.map((c, i) => {
    const [x, z] = place(i, 0), h = 7.4, g = new THREE.CylinderGeometry(0.22, 1.7, h, 40, 1, true); g.translate(0, -h / 2, 0); const m = new THREE.Mesh(g, new THREE.ShaderMaterial(eclat({ side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(c) }, f: { value: 0.4 }, t: { value: cone } }, // plus dense de face que sur les bords : un vrai rai de lumière
      vertexShader: 'varying vec2 vU; varying vec3 vN, vP; void main(){ vU = uv; vec4 p = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vP = p.xyz; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'uniform vec3 c; uniform float f; varying vec2 vU; varying vec3 vN, vP; void main(){ float a = pow(abs(dot(normalize(vN), normalize(vP))), 1.6); gl_FragColor = vec4(c * f * a * (.12 + .88 * vU.y * vU.y), 1.); }' })));
    m.position.set(x, h, z - 0.4); m.renderOrder = 3; root.add(m); const s = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial(eclat({ map: rond, color: c, opacity: 0.4 }))); s.rotation.x = -PI / 2; s.position.set(x, 0.03, z); s.renderOrder = 2; root.add(s); return { m, s };
  });

  // ---------- Rame et public ----------
  const rame = new THREE.Group(); for (let i = 0; i < 4; i++) { const g = modele('rame', false); g.position.set(-i * 11.45, 0, 0); rame.add(g); } const tete = modele('tete', false); tete.position.set(5.5, 0, 0); rame.add(tete); const queue = modele('tete', false); queue.position.set(-3 * 11.45 - 5.5, 0, -2.8); queue.rotation.y = PI; rame.add(queue); rame.position.set(-99, -0.2, -6.75); root.add(rame);
  const phares = [-0.6, -2.2].map((z) => { const s = new THREE.Sprite(new THREE.SpriteMaterial(eclat({ map: rond, color: '#fff0c0', opacity: 0.8 }))); s.scale.setScalar(2.2); s.position.set(7.1, 0.55, z); rame.add(s); return s; });
  const fans = [lot('fan0', 60, false), lot('fan1', 60, false)], VOYAGEURS = Array.from({ length: 44 }, (_, i) => ({ x: -(i / 44) * 45 + 5 + alea(i, 1) * 0.5, z: -0.75 - alea(i, 2) * 1.1, s: 1.12 + alea(i, 3) * 0.2, k: i % 2, c: HABITS[(i * 5) % 9], d: alea(i, 4) })), BALCON = Array.from({ length: 44 }, (_, i) => ({ x: -18.4 + i * 0.86 + alea(i, 5) * 0.4, z: -8.5 - alea(i, 6) * 1.1, s: 1.05 + alea(i, 7) * 0.22, k: (i * 3 + 1) % 2, c: HABITS[(i * 7 + 2) % 9], d: alea(i, 8) }));

  // ---------- Instruments ----------
  const NB = 8, jeu = { guitare: lot('guitare', NB), guitarec: lot('guitarec', NB), contrebasse: lot('contrebasse', NB), batterie: lot('batterie', NB), batteriec: lot('batteriec', NB), cymbale: lot('cymbale', NB * 3), baguette: lot('baguette', NB * 2), megaphone: lot('megaphone', NB), megaphonec: lot('megaphonec', NB), estrade: lot('estrade', 12, false), estradec: lot('estradec', 12, false) }, bulles = lot('bulle', 240, false), notes = lot('note', 70, false);
  // La grosse caisse porte le nom du groupe.
  { const t = toile(256, 256, (g, tx) => { const f = () => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#ff5fa2'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 108, 0, 7); g.stroke(); police(g, 58); g.fillStyle = '#47206b'; g.fillText('LES', 128, 72); g.fillText('SANS', 128, 126); g.fillText('TICKET', 128, 182, 176); tx.needsUpdate = true; }; f(); redessine.push(f); }); const m = new THREE.InstancedMesh(new THREE.CircleGeometry(0.56, 40), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), NB); m.frustumCulled = false; m.count = 0; m.setColorAt(0, blanc); root.add(m); jeu.logo = [m]; }
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  let passage = -1;
  return { root, met, metM, vide, montre, jeu, bulles, notes, gare,
    // t : temps ; pouls : 1 sur le temps, puis redescend vers 0 ; joie : 0 à 1, ambiance du public ; feux : force des quatre faisceaux ; force : place de la rame imposée (ouverture)
    anime(t, pouls, joie, feux, son, force = null) {
      const p = t % PASSE, n = Math.floor(t / PASSE), k = p < ENTRE ? 1 - doux(1 - (1 - p / ENTRE) ** 1.0) : 0, x = force ?? (p < ENTRE ? 17 - LOIN * (1 - p / ENTRE) ** 2.2 : p < ENTRE + ARRET ? 17 : 17 + LOIN * Math.min(1.2, ((p - ENTRE - ARRET) / 3.2) ** 2.2)); rame.position.x = x; rame.visible = x < 78 && x > -50;
      if (force === null) { const e = n * 2 + (p >= ENTRE + ARRET ? 1 : 0); if (e !== passage) { if (passage >= 0) son(e % 2 ? 'part' : 'rame'); passage = e; } }
      vide(...fans); const saute = (f, a) => Math.max(0, Math.sin((f.d * 0.35 + a) * PI)) * (0.1 + 0.3 * joie);
      if (rame.visible) for (const f of VOYAGEURS) { const px = x + f.x; if (Math.abs(px) < 22) met(fans[f.k], px, 0.1 + saute(f, 1 - pouls), rame.position.z + f.z, 0, Math.sin(t * 2 + f.d * 9) * 0.3, Math.sin(t * 5 + f.d * 20) * 0.1, f.s * 1.1, f.s * 1.1, f.s * 1.1, f.c); }
      for (const f of BALCON) met(fans[f.k], f.x, 4.62 + saute(f, 1 - pouls), f.z, 0, Math.sin(t * 1.6 + f.d * 9) * 0.4, Math.sin(t * 4 + f.d * 20) * 0.09, f.s, f.s, f.s, f.c); montre(...fans);
      faisceaux.forEach(({ m, s }, i) => { m.material.uniforms.f.value = (0.24 + 0.34 * feux[i]) * (0.75 + 0.35 * pouls); s.material.opacity = (0.16 + 0.22 * feux[i]) * (0.7 + 0.4 * pouls); m.rotation.z = Math.sin(t * 0.7 + i * 1.7) * 0.05; });
      return k;
    } };
}
