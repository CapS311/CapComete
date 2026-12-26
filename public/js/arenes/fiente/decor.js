// La place du village : mairie, foule, socle de la statue, et le fil électrique qui ondule comme une corde (objets sculptés dans blender/fiente.py). Construit une seule fois.
import * as THREE from 'three';
import { FIENTE as K } from '/shared/fiente.js';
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
  const L = 9.7, ZR = -7.4; pose('place'); pose('mairie', 0, 0, ZR); [[-9.2, 1], [9.2, 0], [-18.2, 2], [18.2, 1]].forEach(([x, k], i) => pose(`immeuble${k}`, x, 0, ZR + (i > 1 ? 0.6 : 0), i > 1 ? -Math.sign(x) * 0.12 : 0)); const socle = pose('socle', 0, 0, -4.4), mamie = pose('mamie', 0, 4.55, ZR + 0.35), poteaux = [-1, 1].map((s) => pose('poteau', s * L, 0, 0)), nuages = [[-16, 15, -30], [4, 17, -34], [20, 14, -31]].map(([x, y, z]) => pose('nuage', x, y, z, 0, 1.3, false));
  const fanions = lot('fanion', 8); [[-9, 7.9, -5.6], [-3, 8.1, -5.6], [3, 8.1, -5.6], [9, 7.9, -5.6], [-15, 7.7, -5.4], [15, 7.7, -5.4]].forEach(([x, y, z]) => met(fanions, x, y, z)); montre(fanions);
  const noms = ['musicien', 'tambour', 'mariee', 'maire', 'parapluie'], gens = noms.map((n) => lot(n, 16)), foule = lot('badaud', 26), tetes = lot('tetebad', 26), taches = lot('tache', 90, false), fientes = lot('fiente', 24), miettes = lot('miette', 20), corps = lot('pigeon', 8), colliers = lot('collier', 8), pattes = lot('pattes', 8), ailes = lot('aile', 16), lauriers = lot('laurier', 8), anneaux = lot('anneau', 12, false), bulles = lot('bulle', 520, false);
  // Le fil : une corde de N points, tirée vers le bas par les pigeons et fouettée quand l'un d'eux se lâche
  const N = 73, R = 8, W = L - 0.05, dx = 2 * W / (N - 1), haut = new Float32Array(N), vit = new Float32Array(N), force = new Float32Array(N), pos = new Float32Array(N * R * 3), nor = new Float32Array(N * R * 3), idx = []; for (let i = 0; i < N - 1; i++) for (let j = 0; j < R; j++) { const a = i * R + j, c = i * R + (j + 1) % R; idx.push(a, a + R, c, c, a + R, c + R); }
  const g = new THREE.BufferGeometry(), tampon = (v) => { const a = new THREE.BufferAttribute(v, 3); a.setUsage(THREE.DynamicDrawUsage); return a; }; g.setAttribute('position', tampon(pos)); g.setAttribute('normal', tampon(nor)); g.setIndex(idx); const cable = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#4a3a78', roughness: 0.5, side: THREE.DoubleSide })); cable.frustumCulled = false; cable.castShadow = true; root.add(cable);
  const lit = (x) => { const u = Math.max(0, Math.min(N - 1.001, (x + W) / dx)), i = Math.floor(u); return haut[i] + (haut[i + 1] - haut[i]) * (u - i); }, creux = (x) => -0.3 * (1 - (x / W) ** 2), bosse = (x, f) => { for (let i = 1; i < N - 1; i++) { const d = (-W + i * dx - x) / 0.55; force[i] += f * Math.exp(-d * d); } };
  const corde = {
    calme() { haut.fill(0); vit.fill(0); }, pese(x, k) { bosse(x, -k); }, fouette(x, k) { for (let i = 1; i < N - 1; i++) { const d = (-W + i * dx - x) / 1.1; vit[i] += k * Math.exp(-d * d); } }, y: (x) => K.HAUT + 0.3 + creux(x) + lit(x),
    avance(dt, vent) { const h = Math.min(dt, 0.05) / 3; for (let s = 0; s < 3; s++) { for (let i = 1; i < N - 1; i++) vit[i] += (900 * (haut[i - 1] + haut[i + 1] - 2 * haut[i]) - 14 * haut[i] - 2.6 * vit[i] + force[i]) * h; for (let i = 1; i < N - 1; i++) haut[i] += vit[i] * h; } force.fill(0);
      for (let i = 0; i < N; i++) { const x = -W + i * dx, y = K.HAUT + 0.3 + creux(x) + haut[i], z = vent * 0.16 * (1 - (x / W) ** 2), p = haut[Math.max(0, i - 1)], n = haut[Math.min(N - 1, i + 1)], t = Math.atan2(n - p, 2 * dx), nx = -Math.sin(t), ny = Math.cos(t); for (let j = 0; j < R; j++) { const w = j / R * PI * 2, c = Math.cos(w), q = (i * R + j) * 3, s = Math.sin(w); pos[q] = x + nx * c * 0.075; pos[q + 1] = y + ny * c * 0.075 - 0.07; pos[q + 2] = z + s * 0.075; nor[q] = nx * c; nor[q + 1] = ny * c; nor[q + 2] = s; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; },
  };
  const pancarte = () => { const c = document.createElement('canvas'); c.width = 420; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: c.getContext('2d'), t, cle: '', vie: 0 }; };
  const gains = Array.from({ length: 10 }, pancarte), ecris = (e, texte, fond, encre = '#ffffff') => { const cle = texte + fond + encre; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, 420, 160); c.font = '96px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = fond; c.strokeText(texte, 210, 84); c.fillStyle = encre; c.fillText(texte, 210, 84); e.t.needsUpdate = true; };
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, met, montre, geo, M, corde, cable, poteaux, socle, mamie, gens, taches, fientes, miettes, corps, colliers, pattes, ailes, lauriers, anneaux, bulles, gains, ecris, FENETRE: V(0, 5.6, ZR + 1),
    // t : temps qui passe ; joie : la foule saute ; lance : 0 à 1, mamie jette une miette
    anime(t, joie, lance) {
      mamie.rotation.set(lance * 0.35, Math.sin(t * 0.8) * 0.2, 0); mamie.position.y = 4.55 + lance * 0.15; nuages.forEach((n, i) => { n.position.x += 0.004 * (i + 1); if (n.position.x > 30) n.position.x = -30; }); foule.count = tetes.count = 0;
      for (let i = 0; i < 26; i++) { const x = -15.6 + i * 1.25 + alea(i, 1) * 0.4, z = -3.1 - alea(i, 2) * 0.8; if (Math.abs(x) < 1.9) continue; const y = Math.abs(Math.sin(t * (4 + alea(i, 3) * 3) + i)) * (0.1 + joie * 0.35), w = Math.sin(t * 5 + i) * 0.1, s = 0.95 + alea(i, 4) * 0.2; met(foule, x, y, z, 0, 0, w, s, s, s, COULEURS[(i * 5) % 6]); met(tetes, x, y, z, 0, 0, w, s); } montre(foule, tetes);
    } };
}
