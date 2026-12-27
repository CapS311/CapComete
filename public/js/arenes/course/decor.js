// La table du goûter géant : piste, grille-pain, gâteau, gourmandises, spectateurs en guimauve et jardin (objets sculptés dans blender/course.py). Construite une seule fois.
import * as THREE from 'three';
import { COURSE as C, couloirs, zDe } from '/shared/course.js';
import { simple } from '../../brume/matieres.js';
import { instances, packMaterials, packMeshes } from '../../brume/paquet.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
export const GRILLE = -4.6, GATEAU = C.L + 14.3, NAPPE = -0.5, LARGE = 4 * C.PAS; // demi-largeur de la piste à huit couloirs
const TEINTES = ['#ffb3cf', '#ffe48a', '#a9ecd4', '#a8d8ff', '#cdb8ff', '#ffffff', '#ffc79a'], FONDS = ['theiere', 'macarons', 'cupcakes', 'sucettes', 'donuts', 'lait', 'fruits', 'glace', 'crepes'];
const toile = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), fond = new THREE.Group(), devant = new THREE.Group(); root.add(fond, devant);
  const model = (n, ombre = true) => { const g = packMeshes(pack.filter((p) => p.name === n), M); g.traverse((o) => { if (!ombre) o.castShadow = false; }); return g; };
  const pose = (n, x, y, z, ry = 0, s = 1, dans = root, ombre = true) => { const g = model(n, ombre); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); dans.add(g); return g; };
  const copies = (n, l, dans, ombre = false) => { for (const p of pack.filter((q) => q.name === n)) dans.add(instances(p, M, l, ombre)); };
  // Nappe à carreaux, puis le jardin derrière la table.
  const vichy = toile(256, 256, (g) => { g.fillStyle = '#fffaf2'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(92,196,222,.42)'; g.fillRect(0, 0, 128, 256); g.fillRect(0, 0, 256, 128); }); vichy.wrapS = vichy.wrapT = THREE.RepeatWrapping; vichy.repeat.set(64, 24);
  const nappe = new THREE.Mesh(new THREE.PlaneGeometry(256, 96).rotateX(-Math.PI / 2), simple(renderer, 'tissu', { map: vichy }, { monde: true, taille: 1.1, contraste: 0.55 })); nappe.position.set(C.L / 2, NAPPE, 16); nappe.receiveShadow = true; root.add(nappe);
  const pre = new THREE.Mesh(new THREE.PlaneGeometry(700, 300).rotateX(-Math.PI / 2), simple(renderer, 'herbe', { color: '#6fb83c' }, { monde: true, taille: 9 })); pre.position.set(C.L / 2, -9, -182); root.add(pre);
  for (let i = 0; i < 6; i++) pose('haie', -34 + i * 40, -7, -52 - (i % 2) * 7, 0, 1.75, root, false); for (let i = 0; i < 7; i++) pose('arbre', -46 + i * 35, -9, -74 - alea(i) * 14, i, 1.5 + alea(i, 1) * 0.5, root, false);
  for (let i = 0; i < 9; i++) pose('tournesol', -30 + i * 22 + alea(i, 2) * 8, -7, -41 - alea(i, 3) * 4, 0.1, 1.15 + alea(i, 4) * 0.35, root, false);
  const nuages = Array.from({ length: 8 }, (_, i) => pose('nuage', -60 + i * 33, 24 + alea(i, 5) * 13, -125 - alea(i, 6) * 25, 0, 1.6 + alea(i, 7), root, false));
  // Gourmandises derrière la piste, dans un ordre qui ne se répète pas trop vite.
  FONDS.concat(['macarons', 'donuts', 'sucettes', 'cupcakes', 'theiere', 'glace']).forEach((n, i) => { pose(`fond_${n}`, 1 + i * 10.2, NAPPE, -LARGE - 7.2 - alea(i, 8) * 1.6 - (i > 11 ? 4 : 0), (alea(i, 9) - 0.5) * 0.3, 0.95 + alea(i, 10) * 0.18, fond); });
  for (let i = 0; i < 13; i++) pose(`fond_${FONDS[(i * 4 + 2) % 9]}`, -12 + i * 14.5, NAPPE, -LARGE - 17.5, (alea(i, 11) - 0.5) * 0.5, 1.45, fond, false);
  const gelees = [6, 47, 88].map((x, i) => pose('gelee', x + 0.6, NAPPE + 0.25, -LARGE - 3.9, i, 0.62, fond));
  for (let i = 0; i < 17; i++) if (i !== 4 && i !== 11) pose(`devant${i % 3}`, -2 + i * 7.6, NAPPE, 2.1 + alea(i, 12) * 0.9, 0, 0.9, devant); pose('cuillere', 28.6, NAPPE, 2.6, 0.06, 1, devant); pose('cuillere', 82, NAPPE, 2.6, Math.PI - 0.08, 1, devant);
  // Piste : une version par nombre de couloirs, construite à la demande.
  const pistes = new Map(), taches = [];
  const piste = (n) => {
    const N = couloirs(n); let g = pistes.get(N); if (!g) {
      pistes.set(N, g = new THREE.Group()); const W = N * C.PAS / 2, parts = [[], []], un = (l) => l.map(([x, y, z, a = 0]) => [x, y, z, a, 1, 0, 0, 0]), z = Array.from({ length: N }, (_, i) => zDe(i, N)), K = 12;
      for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) parts[i % 2].push([-1.7 + k * 10, 0, z[i]]); copies('couloir0', un(parts[0]), g); copies('couloir1', un(parts[1]), g); copies('bord', un([-1, 1].flatMap((s) => Array.from({ length: K }, (_, k) => [-1.7 + k * 10, 0, s * (W + 0.26)]))), g);
      copies('zone', un(z.map((v) => [C.L - C.ZONE / 2 - 0.4, 0.005, v])), g); copies('ligne', un(z.map((v) => [C.L + 0.4, 0, v])), g); copies('ligne', un(z.map((v) => [0.75, -0.02, v])), g);
      copies('napperon', un(z.map((v) => [GRILLE, 0, v])), g); copies('grille', un(z.map((v) => [GRILLE, 0, v])), g, true); copies('chaud', un(z.map((v) => [GRILLE, 0, v])), g); copies('joue', un([[GRILLE, 0, W - 0.12], [GRILLE, 0, -W + 0.12, Math.PI]]), g, true); root.add(g); g.traverse((o) => { o.userData.partage = true; });
    }
    for (const [k, o] of pistes) o.visible = k === N; const W = N * C.PAS / 2; fond.position.z = LARGE - W; devant.position.z = W + 0.6; levier.position.z = W + 0.75; panneau.position.z = -W - 2.6; return g;
  };
  const levier = pose('levier', GRILLE, 1.7, 0), panneau = new THREE.Group(); root.add(panneau); panneau.position.x = C.L;
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 1.9), new THREE.MeshBasicMaterial({ transparent: true, map: toile(1024, 263, (g) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(8, 8, 1008, 247, 70); g.fill(); g.fillStyle = '#ff5470'; g.beginPath(); g.roundRect(28, 28, 968, 207, 54); g.fill(); g.font = '165px "Lilita One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fffaf0'; g.fillText('ARRIVÉE', 512, 142); }) })); pl.position.y = 4.4; panneau.add(pl);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 4.6, 16), new THREE.MeshStandardMaterial({ color: '#fff0dc', roughness: 0.5 })); m.position.set(s * 2.6, 1.7, -0.2); m.castShadow = true; panneau.add(m); }
  pose('gateau', GATEAU, 0, 0); const bougie = pose('bougie', GATEAU, 8.3, -1.5, 0, 1.25), flamme = pose('flamme', GATEAU, 8.3 + 2.4, -1.5, 0, 1.25, root, false);
  const tartines = Array.from({ length: 8 }, () => { const g = pose('tartine', 0, 0, 0); g.visible = false; return g; });
  for (let i = 0; i < 8; i++) { const g = pose('tache', 0, 0, 0, 0, 0.9, root, false); g.visible = false; taches.push(g); }
  // Objets de la piste et foule : copies d'un même modèle.
  const geo = (n) => pack.find((p) => p.name === n).geo, matiere = (n) => M[pack.find((p) => p.name === n).mat], lot = (n, k, ombre) => { const m = new THREE.InstancedMesh(geo(n), matiere(n), k); m.frustumCulled = false; m.castShadow = ombre; m.receiveShadow = true; m.count = 0; root.add(m); return m; };
  const caramels = lot('caramel', 60, false), bonbons = lot('bonbon', 40, true), miettes = lot('miette', 300, false), foule = lot('guimauve', 74, true); miettes.setColorAt(0, new THREE.Color()); foule.count = 74; for (let i = 0; i < 74; i++) foule.setColorAt(i, new THREE.Color(TEINTES[Math.floor(alea(i, 13) * 7)]));
  const abeilles = Array.from({ length: 4 }, () => { const g = pose('abeille', 0, 0, 0, 0, 0.8), ailes = [-1, 1].map((s) => { const a = new THREE.Mesh(new THREE.CircleGeometry(0.42, 18).scale(0.62, 1, 1).translate(0, 0.4, 0), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false })); a.position.set(0, 0.32, s * 0.1); a.userData.s = s; g.add(a); return a; }); return { g, ailes }; });
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), haut = V(0, 1, 0), at = V(), un = V(1, 1, 1); let vue = 0;
  return { root, M, model, geo, matiere, piste, levier, bougie, flamme, tartines, taches, caramels, bonbons, miettes,
    // cx : centre de l'image ; joie : 0 à 1, la foule saute plus haut
    anime(t, dt, cx, joie) {
      vue = cx; nuages.forEach((g, i) => { g.position.x += dt * (0.5 + alea(i, 14) * 0.5); if (g.position.x > 215) g.position.x = -65; }); flamme.scale.set(1.25 + Math.sin(t * 17) * 0.08, 1.25 + Math.sin(t * 13) * 0.16, 1.25);
      gelees.forEach((g, i) => { const k = Math.sin(t * 7 + i * 2) * 0.035 * (1 + joie); g.scale.set(0.62 * (1 + k), 0.62 * (1 - k), 0.62 * (1 + k)); g.rotation.z = Math.sin(t * 5 + i) * 0.03; });
      for (let i = 0; i < 74; i++) { const x = -3 + i * 1.62 + alea(i, 15) * 0.5, saut = Math.abs(Math.sin(t * (3.4 + alea(i, 16) * 1.6) + i * 1.9)), h = saut * (0.16 + joie * 0.75) * (Math.abs(x - vue) < 26 ? 1 : 0.3), k = 1 + (0.5 - saut) * 0.1, s = 0.9 + alea(i, 17) * 0.35; foule.setMatrixAt(i, m4.compose(at.set(x, NAPPE + h, fond.position.z - LARGE - 1.5 - alea(i, 18) * 0.7), q.setFromAxisAngle(haut, (alea(i, 19) - 0.5) * 0.5), un.set(s / k, s * k, s / k))); } foule.instanceMatrix.needsUpdate = true;
      abeilles.forEach(({ g, ailes }, i) => { const a = t * (0.35 + i * 0.06) + i * 1.7; g.position.set(vue + Math.sin(a) * (8 + i * 2), 4 + Math.sin(t * 1.7 + i * 2) * 0.7 + i * 0.5, fond.position.z - LARGE - 3 + Math.sin(a * 2) * 1.6); g.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI; for (const l of ailes) l.rotation.x = l.userData.s * (0.5 + Math.sin(t * 55 + i) * 0.55); });
    } };
}
