// Arène de Pipi Picasso : un village sous la neige, une toile par joueur, puis le musée (blender/pipi.py).
// Le serveur donne le moment et l'heure ; toutes les scènes en découlent : arrivée, dessin, musée, victoire. Les personnages restent habillés et de dos.
import { avec } from '../brume/capture.js';
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { PIPI as K, DESSIN, MUSEE, VICTOIRE, DESSINS, REVELE } from '/shared/pipi.js';
import { loadPack, packMaterials, packMeshes, uN } from '../brume/paquet.js';
import { V, C, borne, doux, hasard } from './pipi/outils.js';
import { ecran } from './pipi/ecran.js';
import { sons, musique, jet as sonJet, couper } from './pipi/sons.js';
import { toile, pancarte } from './pipi/toile.js';

const TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k, ESPACE = 7.1, PENTE = 25 * Math.PI / 180, SIN = Math.sin(PENTE), COS = Math.cos(PENTE), ETAGE = [5.6, -5.7], MX = 500, TAN = Math.tan(21 * Math.PI / 180);
const CENTRE = V(0, 0.95 + K.H / 2 * COS, -1.8 - K.H / 2 * SIN), sur = (x, y, z = 0) => V(CENTRE.x + x, CENTRE.y + y * COS + z * SIN, CENTRE.z - y * SIN + z * COS); // point de la toile, repère du joueur
const RANG = 4.6, DEPART = 6.35; // arrivée : tous en ligne devant, puis chacun file à sa toile
let pack = null, decor = null;
export const loadPipi = async () => { pack ??= await loadPack('pipi'); };
const hauteur = (x, z) => doux(10, 38, -z) * (5.4 + 1.5 * Math.sin(x * 0.12 + 1) + 1.1 * Math.sin(x * 0.21 - z * 0.1)) + doux(30, 44, Math.abs(x)) * 3 + doux(9, 14, -z) * 0.16 * Math.sin(x * 0.9) * Math.sin(z * 0.8); // même relief que blender/pipi.py
const DEHORS = { sun: '#fff0d0', sunI: 2.4, sky: '#e6f0ff', ground: '#b9c8f0', hemi: 1.5, fog: '#d3e6ff', near: 60, far: 190, expo: 0.74, env: 0.22, bloom: 0, top: '#3f9bff', low: '#dcefff', dir: [14, 28, 20] };
const DEDANS = { ...DEHORS, sun: '#ffe6bd', sunI: 2.1, sky: '#fff0dc', ground: '#d8b090', hemi: 1.35, fog: '#ffe6c4', top: '#ffd9a8', low: '#fff0dc', dir: [8, 22, 26] };

function build(renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), model = (n, ombre = true) => { const g = packMeshes(pack.filter((p) => p.name === n), M); g.traverse((o) => { if (o.isMesh) o.castShadow = ombre && o.castShadow; }); return g; };
  const poser = (n, x, z, ry = 0, s = 1, dy = 0, dans = root) => { const g = model(n, z > -20); g.position.set(x, hauteur(x, z) + dy, z); g.rotation.y = ry; g.scale.setScalar(s); dans.add(g); return g; };
  const dehors = new THREE.Group(), musee = new THREE.Group(); root.add(dehors, musee); musee.position.x = MX; const sol = model('sol', false); dehors.add(sol);
  const loin = new THREE.Mesh(new THREE.CircleGeometry(260, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#eef4ff', roughness: 1 })); loin.position.y = -0.6; dehors.add(loin);
  poser('chalet', -10.5, -19, 0.35, 1.05, -0.3, dehors); poser('chalet', 13, -22, -0.4, 1.15, -0.3, dehors); poser('chalet', 1.8, -29, 0.05, 1.2, -0.3, dehors); poser('chalet', -28, -24, 0.7, 1.1, -0.3, dehors); poser('chalet', 31, -19, -0.8, 1, -0.3, dehors);
  poser('igloo', 5.6, -14.5, -0.35, 0.95, -0.1, dehors); poser('igloo', -20, -14.5, 0.5, 1, -0.1, dehors); for (const [x, z, r, s] of [[-3.7, -13.4, 0.35, 1.15], [22, -13.5, -0.4, 1.2]]) poser('bonhomme', x, z, r, s, 0, dehors);
  for (let i = 0; i < 46; i++) { const a = hasard(i * 3), x = mix(-42, 42, (i + a) / 46), z = -13 - 26 * hasard(i * 3 + 1); if ([[-10.5, -19], [13, -22], [1.8, -29], [-28, -24], [31, -19], [5.6, -14.5], [-20, -14.5], [-3.7, -13.4], [22, -13.5]].some(([u, v]) => Math.hypot(u - x, v - z) < 5.4)) continue; poser(i % 3 ? 'sapin' : 'sapin2', x, z, a * 6, 0.9 + 0.75 * hasard(i * 3 + 2), -0.1, dehors); }
  for (const [x, z] of [[-7.4, -11.5], [8.9, -11.8], [-16, -12], [17, -12]]) poser('lampadaire', x, z, 0, 1.1, 0, dehors); for (const [n, x, z, s, r] of [['mont0', -46, -92, 1.7, 0], ['mont1', 8, -104, 2, 2], ['mont2', 58, -98, 1.7, 1], ['mont1', -92, -80, 1.6, 4], ['mont0', 104, -78, 1.6, 3]]) { const g = model(n, false); g.position.set(x, -3, z); g.rotation.y = r; g.scale.setScalar(s); dehors.add(g); }
  const nuages = Array.from({ length: 11 }, (_, i) => { const g = model('nuage', false); g.position.set(-70 + i * 14, 20 + 9 * hasard(i + 40), -52 - 22 * hasard(i + 60)); g.scale.setScalar(2.6 + 2.6 * hasard(i + 80)); dehors.add(g); return g; });
  const terrasse = model('terrasse'); terrasse.position.z = -4.6; dehors.add(terrasse); const butte = model('butte'); dehors.add(butte);
  const vides = [-1, 1].map((s) => { const g = model('vides'); g.position.set(s * 4, 0, RANG + 0.6); g.rotation.y = s; dehors.add(g); return g; });
  const verre = new THREE.MeshBasicMaterial({ color: '#cfeaff', transparent: true, opacity: 0.12, depthWrite: false }), capuchon = new THREE.MeshStandardMaterial({ color: '#ffc23a', roughness: 0.4 }), cyl = new THREE.CylinderGeometry(1, 1, 1, 22).translate(0, 0.5, 0), bille = new THREE.SphereGeometry(1, 20, 14), anneau = new THREE.TorusGeometry(1, 0.17, 10, 36);
  const mur = model('musee'); musee.add(mur); for (const x of [-9, -3, 3, 9]) { const g = model('cordon'); g.position.set(x, 0, 2.1); g.scale.setScalar(0.8); musee.add(g); }
  // Une place par joueur : chevalet, toile, réservoir, viseur, jet, et son cadre au musée.
  const places = Array.from({ length: 8 }, () => {
    const g = new THREE.Group(), T = toile(), snow = new THREE.Mesh(T.geo, T.mat), incline = new THREE.Group(); g.add(model('chevalet')); incline.position.copy(CENTRE); incline.rotation.x = -PENTE; g.add(incline); incline.add(snow);
    const jaune = new THREE.MeshBasicMaterial({ color: '#ffb400' }), tube = new THREE.Mesh(cyl, verre), plein = new THREE.Mesh(cyl, jaune), res = new THREE.Group(); tube.scale.set(0.2, 3.5, 0.2); plein.scale.set(0.15, 3.5, 0.15); tube.renderOrder = 2; for (const y of [0, 3.5]) { const b = new THREE.Mesh(bille, capuchon); b.scale.set(0.27, 0.13, 0.27); b.position.y = y; res.add(b); } res.add(tube, plein); res.position.set(K.L / 2 + 0.68, -1.75, 0.12); incline.add(res);
    const couleur = new THREE.MeshBasicMaterial({ color: '#fff' }), viseur = new THREE.Group(), v1 = new THREE.Mesh(anneau, new THREE.MeshBasicMaterial({ color: '#fff' })), v2 = new THREE.Mesh(anneau, couleur), v3 = new THREE.Mesh(bille, couleur); v1.scale.set(0.2, 0.2, 0.1); v2.scale.set(0.155, 0.155, 0.16); v3.scale.setScalar(0.04); viseur.add(v1, v2, v3); incline.add(viseur);
    const panneau = pancarte(2.3, 0.72, 448); panneau.position.set(-1.55, -K.H / 2 - 0.5, 0.5); incline.add(panneau); dehors.add(g);
    const cadre = new THREE.Group(), image = new THREE.Mesh(T.geo, T.mat), plaque = pancarte(4.3, 1.34, 640); cadre.add(model('cadre'), image, plaque); plaque.position.set(0, -K.H / 2 - 1.5, 0.24); musee.add(cadre);
    return { g, T, incline, res, plein, jaune, viseur, couleur, panneau, cadre, plaque, jet: fil(dehors) };
  });
  const gouttes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25, emissive: '#6a4800', emissiveIntensity: 0.35 }), 900); gouttes.frustumCulled = false; gouttes.setColorAt(0, C('#fff')); root.add(gouttes);
  const flaques = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#ffd84a', roughness: 0.3, transparent: true, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -2 })); m.visible = false; dehors.add(m); return m; });
  const neige = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: C('#ffffff', 1.4) }), 420); neige.frustumCulled = false; dehors.add(neige);
  const bouteilles = Array.from({ length: 8 }, () => { const g = model('bonbonne'); g.visible = false; root.add(g); return g; });
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, dehors, musee, places, gouttes, flaques, neige, bouteilles, nuages, terrasse, butte, vides };
}

// Le jet : un tube souple recalculé à chaque image le long d'une courbe, avec des renflements qui avancent.
function fil(root) {
  const N = 30, R = 9, pos = new Float32Array((N + 1) * R * 3), nor = new Float32Array((N + 1) * R * 3), idx = []; for (let j = 0; j < N; j++) for (let i = 0; i < R; i++) { const a = j * R + i, b = j * R + (i + 1) % R; idx.push(a, b, a + R, b, b + R, a + R); }
  const g = new THREE.BufferGeometry(), at = (l) => new THREE.BufferAttribute(l, 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', at(pos)); g.setAttribute('normal', at(nor)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#ffd21c', roughness: 0.18, emissive: '#a86f00', emissiveIntensity: 0.45 })); m.frustumCulled = false; m.castShadow = true; m.visible = false; root.add(m); const p = V(), q = V(), d = V(), X = V(), Y = V(), c = V(), haut = V(1, 0, 0);
  m.trace = (a, b, T, r = 0.06, arc = 1.1, tremble = 0) => {
    c.addVectors(a, b).multiplyScalar(0.5); c.y = Math.max(a.y, b.y) + arc; const pt = (u, o) => o.set(0, 0, 0).addScaledVector(a, (1 - u) ** 2).addScaledVector(c, 2 * u * (1 - u)).addScaledVector(b, u * u);
    for (let j = 0; j <= N; j++) {
      const u = j / N; pt(u, p); pt(Math.min(1, u + 0.02), q); if (u > 0.98) { pt(0.96, d); d.subVectors(p, d); } else d.subVectors(q, p); d.normalize(); X.crossVectors(d, haut).normalize(); Y.crossVectors(d, X); const w = Math.sin(u * Math.PI) * (0.02 + tremble * 0.07); p.x += Math.sin(u * 13 - T * 26) * w; p.y += Math.sin(u * 17 - T * 31) * w * 0.6;
      const ray = r * (0.8 + 0.3 * u) * (1 + 0.2 * Math.sin(u * 34 - T * 40) + 0.1 * Math.sin(u * 61 - T * 52)); for (let i = 0; i < R; i++) { const e = i / R * TAU, k = (j * R + i) * 3, nx = X.x * Math.cos(e) + Y.x * Math.sin(e), ny = X.y * Math.cos(e) + Y.y * Math.sin(e), nz = X.z * Math.cos(e) + Y.z * Math.sin(e); nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz; pos[k] = p.x + nx * ray; pos[k + 1] = p.y + ny * ray; pos[k + 2] = p.z + nz * ray; }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; m.visible = true;
  };
  return m;
}

// ---------- Poses : m contient corps, tête, bras et jambes ----------
const POSES = {
  debout: () => {},
  boire: (T, i) => (m) => { const g = Math.sin(T * 17 + i); m.body.rotation.set(-0.14, 0, Math.sin(T * 3 + i) * 0.03); m.body.scale.set(1 + g * 0.012, 1 - g * 0.012, 1 + g * 0.012); m.aL.rotation.set(-2.25, 0, 0.12); m.aR.rotation.set(-2.25, 0, -0.12); m.head.rotation.set(-0.52 + g * 0.03, 0, 0); m.lL.rotation.set(0, 0, -0.1); m.lR.rotation.set(0, 0, 0.1); },
  rot: (T, k) => (m) => { m.body.rotation.set(0.16 * k, 0, 0); m.head.rotation.set(-0.3 * k, 0, Math.sin(T * 40) * 0.05 * k); m.aL.rotation.set(-0.75, 0, 0.42); m.aR.rotation.set(-0.75, 0, -0.42); },
  envie: (T, i) => (m) => { const s = Math.sin(T * 12 + i * 1.3); m.body.position.set(s * 0.06, Math.abs(s) * 0.07, 0); m.body.rotation.set(0.24, s * 0.18, s * 0.08); m.lL.rotation.set(-0.28 + s * 0.3, 0, 0.2); m.lR.rotation.set(-0.28 - s * 0.3, 0, -0.2); m.aL.rotation.set(-0.72, 0, 0.62); m.aR.rotation.set(-0.72, 0, -0.62); m.head.rotation.set(-0.3, s * 0.25, -s * 0.1); },
  court: (T) => (m) => { const s = Math.sin(T * 24); m.lL.rotation.set(s * 1.0, 0, 0); m.lR.rotation.set(-s * 1.0, 0, 0); m.aL.rotation.set(-0.7, 0, 0.6); m.aR.rotation.set(-0.7, 0, -0.6); m.body.rotation.set(0.25, 0, s * 0.05); m.body.position.y = Math.abs(s) * 0.09; },
  peint: (T, tr) => (m) => { const v = Math.sin(T * 47) * 0.02 * tr; m.body.position.set(v, 0, 0); m.body.rotation.set(-0.11, 0, v * 2); m.lL.rotation.set(0, 0, -0.2); m.lR.rotation.set(0, 0, 0.2); m.aL.rotation.set(-0.62, 0, 0.36); m.aR.rotation.set(-0.62, 0, -0.36); m.head.rotation.set(0.05, 0, Math.sin(T * 1.7) * 0.05 + v * 3); },
  soulage: (T, i) => (m) => { m.body.position.y = Math.abs(Math.sin(T * 5 + i)) * 0.06; m.aL.rotation.set(0, 0, -2.5 + Math.sin(T * 10) * 0.15); m.aR.rotation.set(0, 0, 2.5 - Math.sin(T * 10) * 0.15); m.head.rotation.set(-0.16, 0, 0); },
  regarde: (T, i) => avec('repos', (m) => { m.head.rotation.set(-0.45, Math.sin(T * 0.9 + i * 2) * 0.35, Math.sin(T * 1.3 + i) * 0.08); m.aL.rotation.set(0.35, 0, 0.18); m.aR.rotation.set(0.35, 0, -0.18); }),
  honte: (T) => (m) => { m.body.rotation.set(0.2, 0, 0); m.body.position.y = -0.04; m.aL.rotation.set(-2.1, 0, 0.32); m.aR.rotation.set(-2.1, 0, -0.32); m.head.rotation.set(0.3, Math.sin(T * 5) * 0.2, 0); },
  joie: (T, i) => avec('danse', (m) => { const h = Math.abs(Math.sin(T * 7 + i)); m.body.position.y = h * 0.24; m.aL.rotation.set(0, 0, -2.6 + h * 0.3); m.aR.rotation.set(0, 0, 2.6 - h * 0.3); m.head.rotation.set(-0.15, 0, Math.sin(T * 7) * 0.1); }),
  arrose: (T, i, k) => (m) => { const s = Math.sin(T * 21 + i * 2); m.body.rotation.set(-0.2 * k, s * 0.3, s * 0.12 * k); m.body.position.y = Math.abs(s) * 0.1; m.aL.rotation.set(-2.3 + s * 0.3, 0, 0.35); m.aR.rotation.set(-2.3 - s * 0.3, 0, -0.35); m.lL.rotation.set(s * 0.7, 0, -0.1); m.lR.rotation.set(-s * 0.7, 0, 0.1); m.head.rotation.set(0.25, s * 0.35, 0); },
  peur: (T, i) => (m) => { const v = Math.sin(T * 47 + i) * 0.02; m.body.position.x = v; m.aL.rotation.set(-2.2, 0, 0.35 + v * 3); m.aR.rotation.set(-2.2, 0, -0.35 + v * 3); m.lL.rotation.z = 0.08; m.lR.rotation.z = -0.08; m.head.rotation.set(-0.12, 0, v * 4); },
  hilare: (T) => (m) => { const h = Math.abs(Math.sin(T * 9.5)); m.body.rotation.set(-0.2 + h * 0.08, 0, Math.sin(T * 2.4) * 0.08); m.body.scale.set(1 + h * 0.03, 1 - h * 0.04, 1 + h * 0.03); m.lL.rotation.set(0, 0, -0.26); m.lR.rotation.set(0, 0, 0.26); m.aL.rotation.set(-0.62, 0, 0.36); m.aR.rotation.set(-0.3, 0, 2.5 + Math.sin(T * 11) * 0.3); m.head.rotation.set(-0.3 + h * 0.16, 0, Math.sin(T * 3) * 0.1); },
};

export function buildPipi(renderer) {
  decor ??= build(renderer); const D = decor, root = new THREE.Group(); root.add(D.root); const A = ecran(), ton = { ...DEHORS }, vue = { eye: V(0, 5.2, 7), look: V(0, 2.5, -2), fov: 42, roulis: 0 }, m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), ech = V(), tmp = V(), NOIR = C('#fff');
  const loc = new Map(), JAUNES = ['#ffd21c', '#ffe25a', '#ffc200'].map((c) => C(c)), BLEUS = ['#8fd8ff', '#c8efff', '#5fbcf5'].map((c) => C(c)), BLANC = C('#ffffff');
  let monde = null, x = null, vu = null, horloge = 0, arrivee = -1, s = DESSIN, t = 0, T = 0, avant = 0, cle = '', file = [], rang = 0, image = 0, plan = null, planCle = '', nG = 0, entraine = false, secoue = 0;
  const joueurs = () => x?.j ?? [], ordre = () => x?.o ?? [], nom = (pid) => monde?.people.get(pid)?.name ?? '', couleur = (pid) => COLORS[(monde?.people.get(pid)?.color ?? 0) % COLORS.length], gagnant = () => ordre().at(-1)?.[0], pct = (v) => `${String(v).replace('.', ',')} %`, aspect = () => innerWidth / innerHeight;
  const infos = (pid) => { let q = loc.get(pid); if (!q) loc.set(pid, q = { x: 0, y: 0, coule: 0, reste: 1, gros: 0, jaune: 0, essai: -1, vide: false }); return q; };
  // Les joueurs de cet écran au milieu, les autres sur les côtés. À partir de quatre sur le même écran, deux rangs superposés.
  function places() {
    const L = joueurs().map((j) => j[0]), mine = monde?.mine, k = `${L}|${[...(mine ?? [])]}`; if (k === planCle) return plan; planCle = k; const moi = L.filter((p) => mine?.has(p)), autres = L.filter((p) => !mine?.has(p)); if (!moi.length) moi.push(...autres.splice(0)); // spectateur : tout le monde
    const deux = moi.length >= 4, bas = deux ? moi.slice(Math.floor(moi.length / 2)) : moi, haut = deux ? moi.slice(0, Math.floor(moi.length / 2)) : [], m = new Map(), n = Math.max(bas.length, haut.length); bas.forEach((p, i) => m.set(p, V((i - (bas.length - 1) / 2) * ESPACE, 0, 0))); haut.forEach((p, i) => m.set(p, V((i - (haut.length - 1) / 2) * ESPACE, ETAGE[0], ETAGE[1])));
    autres.forEach((p, i) => m.set(p, V((i % 2 ? -1 : 1) * ((bas.length + 1) / 2 + Math.floor(i / 2)) * ESPACE, 0, 0))); return (plan = { m, deux, n, ordre: L });
  }
  const placeDe = (pid) => places().m.get(pid) ?? V(), indice = (pid) => Math.max(0, joueurs().findIndex((j) => j[0] === pid));
  const goutte = (p, r, c) => { if (nG >= 900 || r < 0.004) return; D.gouttes.setMatrixAt(nG, m4.compose(p, q0, ech.setScalar(r))); D.gouttes.setColorAt(nG++, c); };
  const eclabousse = (o, n, graine, force = 1, dir = null, cols = JAUNES) => { for (let i = 0; i < n; i++) { const u = (T * 2.6 + hasard(graine * 31 + i)) % 1, k = Math.floor(T * 2.6 + hasard(graine * 31 + i)), a = hasard(graine * 7 + i * 3 + k) * TAU, e = (0.3 + 0.7 * hasard(i * 5 + k + graine)) * force; goutte(tmp.set(o.x + Math.cos(a) * e * u * 0.9 + (dir?.x ?? 0) * u * force, o.y + (1.3 * u - 2.2 * u * u) * e + (dir?.y ?? 0) * u * force, o.z + Math.sin(a) * e * u * 0.5 + (dir?.z ?? 0) * u * force), 0.05 * (1 - u) * (0.6 + force * 0.4), cols[i % 3]); } };
  // Musée : cadres sur une ou deux rangées.
  function accroche(i, n) { const cols = n <= 4 ? n : Math.ceil(n / 2), r = Math.floor(i / cols), dans = r === 0 ? Math.min(cols, n) : n - cols; return V((i - r * cols - (dans - 1) / 2) * 6.7, n <= 4 ? 5.55 : r === 0 ? 11.75 : 5.35, 0.5); }

  // ---------- Où est chacun, et que fait-il ? ----------
  function jouer(p) {
    const o = p.h.root, i = indice(p.pid), n = joueurs().length || 1, q = infos(p.pid), st = placeDe(p.pid), B = D.bouteilles[i % 8]; let pos = st.clone(), ry = Math.PI, gros = q.reste * 0.95, pose = null, tk = 0, teint = '#ffd84a'; o.rotation.order = 'YXZ'; B.visible = false;
    if (arrivee >= 0) {
      const a = arrivee - i * 0.05, X = (i - (n - 1) / 2) * 1.95, fin = doux(DEPART, DEPART + 1.05, a), ligne = V(X, 0, RANG); gros = 1.25 * doux(0.5, 4.0, a) * (1 + Math.max(0, Math.sin(a * 17)) * 0.03 * (a < 4 ? 1 : 0)); ry = 0;
      if (a < 4.0) { // trois bonbonnes vidées cul sec
        const k = Math.max(0, a) % 1.32, vol = doux(1.1, 1.32, k), la = doux(0, 0.2, k); pose = POSES.boire(T, i); B.visible = a > 0; if (vol > 0) B.position.set(X + vol * (i % 2 ? 1 : -1) * 1.8, 1.98 + vol * 2.2 - vol * vol * 1.2, RANG + 0.67 - vol * 3); else B.position.set(X, mix(1.0, 1.98, la), RANG + 0.69); B.rotation.set(-2.61 - vol * 6, 0, vol * 5); B.scale.setScalar(0.78);
        if (k > 0.2 && k < 1.1) eclabousse(V(X, 1.45, RANG + 0.45), 4, i, 0.42, V(0, -0.5, 0.4), BLEUS);
      } else if (a < 4.75) pose = POSES.rot(T, Math.sin(borne((a - 4) / 0.75) * Math.PI)); else if (a < DEPART) { pose = POSES.envie(T, i); teint = '#ff5a4a'; tk = 0.35 * doux(4.8, 6, a); } else if (fin < 1) { pose = POSES.court(T); pos.lerpVectors(ligne, st, fin); pos.y += Math.sin(fin * Math.PI) * (st.y ? 2.5 : 0.25); ry = Math.atan2(st.x - X, st.z - RANG); if (fin > 0.75) ry = mix(ry < 0 ? ry + TAU : ry, Math.PI, (fin - 0.75) * 4); } else pose = POSES.envie(T, i);
      if (a < DEPART) pos = ligne; q.gros = gros;
    } else if (s === DESSIN) {
      const dir = Math.atan2(q.x * 0.55, -2.8); ry = dir < 0 ? dir + TAU : dir; const tr = borne(1 - q.reste / K.ENVIE); pose = q.coule ? POSES.peint(T, tr) : q.vide ? POSES.soulage(T, i) : POSES.envie(T * 0.8, i); if (tr && q.coule) { teint = '#ff8a5a'; tk = tr * 0.25; }
    } else if (s === MUSEE) {
      const r = ordre().findIndex((e) => e[0] === p.pid), quand = 1.6 + r * REVELE + 0.45, su = t > quand, win = r === ordre().length - 1, haut = n > 4 ? 2.05 : 2.2; pos = V(MX + (i - (n - 1) / 2) * haut, 0, 4.1); gros = 0.1; ry = Math.PI; if (su) { const k = doux(quand, quand + 0.25, t); ry = Math.PI * (1 - k); pose = win || ordre()[r][1] >= 70 ? POSES.joie(T, i) : ordre()[r][1] < 45 ? POSES.honte(T) : POSES.debout(); } else pose = POSES.regarde(T, i);
    } else {
      const L = ordre().slice(0, -1).map((e) => e[0]); if (p.pid === gagnant()) { pos = V(0, 2.42, 0); const [c] = cible(); ry = Math.atan2(c.x, c.z - 0.2); if (ry < 0) ry += TAU; pose = t < 1.2 ? POSES.envie(T, i) : POSES.hilare(T); gros = 1.2 * (1 - doux(1.2, K.FIN, t) * 0.8); }
      else {
        const k = L.indexOf(p.pid); pos = victime(k, L.length); ry = Math.atan2(-pos.x, -pos.z); gros = 0.05; const [c, debit] = cible(), d = Math.hypot(c.x - pos.x, c.z - pos.z), touche = debit && d < 1.15; if (touche) { if (T - (q.touche ?? -9) > 0.8) { q.touche = T; sons.touche(); } q.jaune = Math.min(0.85, q.jaune + 0.035); eclabousse(V(pos.x, 1.75, pos.z), 12, k, 1.15); }
        if (T - (q.touche ?? -9) < 0.9) { const u = T - q.touche; pos.addScaledVector(V(pos.x, 0, pos.z).normalize(), Math.sin(borne(u / 0.9) * Math.PI) * 0.5); pose = POSES.arrose(T, k, 1); } else pose = q.jaune ? POSES.honte(T) : t > 0.6 ? POSES.peur(T, k) : POSES.debout(); tk = q.jaune; if (q.jaune > 0.2) for (let e = 0; e < 4; e++) { const u = (T * 1.3 + hasard(k * 9 + e)) % 1; goutte(tmp.set(pos.x + Math.cos(e * 2 + k) * 0.36, 1.2 - u * 1.1, pos.z + Math.sin(e * 2 + k) * 0.3), 0.045 * (1 - u * 0.5), JAUNES[e % 3]); }
      }
    }
    o.position.copy(pos); o.rotation.set(0, ry, 0); o.visible = true; p.pose = pose; p.h.gros?.(gros); if (p.h.teint && (tk > 0 || p.teinte)) { p.h.teint(teint, tk); p.teinte = tk > 0; }
  }
  // Victoire : le jet balaie toute la bande, d'un bout à l'autre.
  const victime = (k, n) => { const a = n > 1 ? (k / (n - 1) - 0.5) * Math.min(2, 0.42 * (n - 1)) : 0, r = 6.5 + (k % 2) * 0.9; return V(Math.sin(a) * r, 0, -Math.cos(a) * r); };
  function cible() { const n = Math.max(1, ordre().length - 1), l = n > 1 ? Math.min(2, 0.42 * (n - 1)) / 2 + 0.06 : 0.2, a = -Math.cos((t - 1.2) * 1.75) * l, r = 6.9 + Math.sin(t * 5) * 0.35, debit = t > 1.2 && t < K.FIN - 0.4; return [V(Math.sin(a) * r, 1.45, -Math.cos(a) * r), debit]; }

  // ---------- Sons et textes, à leur seconde ----------
  const piste = (k, l) => { if (cle === k) return; cle = k; file = l.sort((a, b) => a[0] - b[0]); rang = 0; };
  function suivre(tt) { while (rang < file.length && file[rang][0] <= tt) { const [a, fn] = file[rang++]; if (tt - a < 0.7) fn(); } }
  const pisteArrivee = () => [[0, () => { musique(0.35); A.titre('Grosse soif !', 'Tout le monde vide sa bonbonne'); }], ...Array.from({ length: 20 }, (_, i) => [0.25 + i * 0.185, () => sons.glou(i)]), ...[1.15, 2.47, 3.79].map((d) => [d, () => sons.jette()]), [3.7, () => A.titre()], [4.05, () => { sons.rot(); secoue = 0.2; }], [4.8, () => { A.titre('Oh oh…', 'Ça presse !'); sons.gargouille(1.2); }], [DEPART, () => { A.titre(); sons.saut(); }], [7.35, () => { A.titre('Recopie le dessin !', `${DESSINS[x.m].nom}, sans dépasser`); sons.dessin(); musique(1); }]];
  const pisteMusee = () => [[0, () => { couper(); sons.fin(); musique(0.4); A.titre('Le vernissage', 'Qui est le vrai Picasso ?'); }], [1.5, () => A.titre()], ...ordre().map((e, k) => [1.6 + k * REVELE, () => { sons.compte(k); if (k === ordre().length - 1) { sons.roulement(0.4); } }]), [1.6 + (ordre().length - 1) * REVELE + 0.5, () => { const [pid] = ordre().at(-1), c = accroche(indice(pid), ordre().length); sons.fanfare(); secoue = 0.25; for (const k of ['#ffce3a', '#ff6f61', '#5cc9ff', '#7be07b']) monde.burst(V(MX + c.x, c.y, 1.4), k, 16, 1.1); A.titre('Chef-d’œuvre !', ''); }]];
  const pisteVictoire = () => [[0, () => { musique(0.55); const [pid, v] = ordre().at(-1); A.titre(`${nom(pid)} gagne !`, `Dessin réussi à ${pct(v)}`); sons.gargouille(1); }], [1.2, () => sons.rire()], [2.8, () => A.titre('Et il en restait…', '')], [4.6, () => { A.titre(); sons.rire(); }], [K.FIN - 0.4, () => { couper(); sons.vide(); musique(1); }]];

  // ---------- Caméra ----------
  const cadre = (eye, look, fov = 42) => { vue.eye.copy(eye); vue.look.copy(look); vue.fov = fov; };
  function camJeu() { const P = places(), larg = (P.n - 1) * ESPACE + 7.6, haut = P.deux ? 14 : 7, d = Math.max(haut, larg / aspect()) / (2 * TAN), look = P.deux ? V(0, 5, -5) : V(0.2, 2.55, -2.2); return [look.clone().add(V(0, 0.32, 0.947).multiplyScalar(d)), look]; }
  function camera() {
    if (arrivee >= 0) { const n = joueurs().length, a = arrivee, d = Math.max(4.6, (n * 1.95 + 1.2) / aspect()) / (2 * TAN), e = doux(DEPART - 0.1, 7.7, a), [E2, L2] = camJeu(), z = d * mix(1.06, 0.94, borne(a / 5)), E1 = V(Math.sin(a * 0.35) * 0.9, 2.1, RANG + z), L1 = V(0, 1.95, RANG); return cadre(E1.lerp(E2, e).add(V(0, Math.sin(e * Math.PI) * 2.2, 0)), L1.lerp(L2, e)); }
    if (s === DESSIN) return cadre(...camJeu()); const n = ordre().length;
    if (s === MUSEE) { const cols = n <= 4 ? n : Math.ceil(n / 2), h = n <= 4 ? 9.6 : 15.6, y = n <= 4 ? 4.4 : 7.3, d = Math.max(h, (Math.max(2, cols) * 6.7 + 0.6) / aspect()) / (2 * TAN), k = doux(1.6 + (n - 1) * REVELE + 0.5, 1.6 + n * REVELE + 1.6, t), c = accroche(indice(gagnant()), n), dep = 1.1 - 0.1 * doux(0, 1.5, t); return cadre(V(MX, y + 0.4, d * dep).lerp(V(MX + c.x * 0.94, c.y - 0.2, 11), k), V(MX, y, 0).lerp(V(MX + c.x, c.y - 1.75, 0), k)); }
    const a = Math.sin(t * 0.45) * 0.42, d = Math.max(1, 1.45 / aspect()); cadre(V(Math.sin(a) * 6.6 * d, 4.7 + d * 0.5, Math.cos(a) * 6.6 * d), V(0, 2.5, -4.2), 44); // toujours dans le dos du vainqueur
  }

  function decorer(dt) {
    const P = places(), n = joueurs().length, dehors = s !== MUSEE || arrivee >= 0, fete = s === VICTOIRE && arrivee < 0; D.dehors.visible = dehors; D.musee.visible = !dehors; Object.assign(ton, dehors ? DEHORS : DEDANS); D.terrasse.visible = P.deux && !fete; D.butte.visible = fete; image++; let bruitJet = 0, aigu = 0;
    for (const v of D.vides) v.visible = arrivee >= 0 && arrivee < 7.6; for (const g of D.nuages) { g.position.x += dt * 0.35; if (g.position.x > 82) g.position.x = -82; }
    D.places.forEach((S, i) => {
      const j = joueurs()[i], la = !!j; S.g.visible = la && !fete; S.cadre.visible = la; S.jet.visible = false; if (!la) return; const [pid] = j, q = infos(pid), st = placeDe(pid), mien = monde.mine?.has(pid); S.g.position.copy(st); S.couleur.color.set(couleur(pid)); S.plein.scale.y = Math.max(0.001, 3.5 * q.reste); S.plein.visible = q.reste > 0.005; const alerte = q.reste < 0.25 && q.reste > 0 && s === DESSIN && arrivee < 0 ? 0.5 + 0.5 * Math.sin(T * 14) : 0; S.jaune.color.set('#ffb400').lerp(tmpC.set('#ff4a2a'), alerte);
      S.viseur.visible = !!mien && s === DESSIN && arrivee < 0 && !q.vide; S.viseur.position.set(q.x, q.y, 0.06); const rate = mien && q.coule === 2 && s === DESSIN && arrivee < 0; S.viseur.scale.setScalar((q.coule ? 0.82 : 1.05 + Math.sin(T * 6) * 0.08) * (P.n > 2 ? 1.25 : 1)); // Chacun voit son pourcentage bouger en direct ; ceux des autres restent secrets jusqu'au musée.
      if (mien && s === DESSIN && arrivee < 0) { S.panneau.ecrit(`${q.essai} %`, rate ? 'À côté !' : '', rate ? '#ffffff' : couleur(pid), rate ? '#e3122f' : '#ffffff'); S.panneau.scale.setScalar(rate ? 1.22 + Math.sin(T * 26) * 0.05 : 1); if (rate && T - (q.bip ?? -9) > 0.28) { q.bip = T; sons.perd(); } } else { S.panneau.ecrit(DESSINS[x.m].nom, '', couleur(pid), '#ffffff'); S.panneau.scale.setScalar(1); }
      if (dehors && !fete && (mien || image % 3 === i % 3)) S.T.envoie(); else if (!dehors) S.T.envoie();
      if (s === DESSIN && arrivee < 0 && q.coule) {
        const face = Math.atan2(q.x * 0.55, -2.8), o = V(Math.sin(face) * 0.3, 0.66, Math.cos(face) * 0.3).add(st), b = sur(q.x, q.y, 0.03).add(st), tr = borne(1 - q.reste / K.ENVIE); S.jet.trace(o, b, T + i, 0.062 * (1 - tr * 0.28), 0.55 + Math.max(0, 1.6 - q.y) * 0.22, tr); eclabousse(b, 9, i, 0.5, V(0, 0.15, 0.55)); bruitJet += mien ? 0.13 : 0.012; aigu = Math.max(aigu, mien ? tr : 0);
      }
      if (!dehors) { const r = ordre().findIndex((e) => e[0] === pid), quand = 1.6 + r * REVELE, k = borne((t - quand) / 0.45), c = accroche(i, n), win = r === n - 1, fini = k >= 1, pop = fini ? Math.exp(-(t - quand - 0.45) * 5) * 0.09 : 0; S.cadre.position.set(c.x, c.y, c.z); S.cadre.scale.setScalar(0.86 * (1 + pop + (win && fini ? 0.05 + Math.sin(T * 5) * 0.012 : 0))); S.cadre.rotation.z = Math.sin(i * 2.4) * 0.012 + pop * Math.sin(T * 40) * 0.4; S.plaque.ecrit(k <= 0 ? '?' : pct(fini ? ordre()[r][1] : Math.round(ordre()[r][1] * k)), nom(pid), win && fini ? '#ffe07a' : '#fff6e6', couleur(pid) === '#ffffff' ? '#3b2f7a' : '#3b2f7a'); }
    });
    if (fete) { const [c, debit] = cible(), S = D.places[0]; if (debit) { const f = Math.atan2(c.x, c.z); S.jet.trace(V(Math.sin(f) * 0.32, 3.1, Math.cos(f) * 0.32), c, T, 0.1, 1.5, 0.3); eclabousse(c, 34, 3, 1.5); bruitJet = 0.2; aigu = 0.3; } D.flaques.forEach((m, i) => { const u = t - 1.4 - i * 0.24, n1 = Math.max(1, n - 1), l = n1 > 1 ? Math.min(2, 0.42 * (n1 - 1)) / 2 + 0.06 : 0.2, a = -Math.cos((i * 0.24 + 0.2) * 1.75) * l, r = 6.5 + 1.1 * hasard(i + 5); m.visible = u > 0; m.position.set(Math.sin(a) * r, 0.03 + i * 0.002, -Math.cos(a) * r); m.scale.setScalar(Math.max(0.001, doux(0, 0.8, u) * (0.45 + 0.5 * hasard(i + 60)))); }); } else for (const m of D.flaques) m.visible = false;
    sonJet(Math.min(0.24, bruitJet), aigu);
    if (dehors) { const e = vue.eye; for (let i = 0; i < 420; i++) { const u = (hasard(i) + T0() * (0.045 + 0.03 * hasard(i + 500))) % 1; D.neige.setMatrixAt(i, m4.compose(tmp.set(e.x + (hasard(i + 1000) - 0.5) * 46 + Math.sin(T0() * 0.8 + i) * 0.6, 17 - u * 18, e.z - 6 - 34 * hasard(i + 1500)), q0, ech.setScalar(0.03 + 0.03 * hasard(i + 2000)))); } D.neige.instanceMatrix.needsUpdate = true; }
  }
  const tmpC = C('#fff'); let temps0 = 0; const T0 = () => temps0;

  // Ajoute les nouveaux points aux toiles. Appelé à chaque message du serveur : même si l'image rame, aucun morceau de trace ne manque.
  function lire(y) {
    vu = y; y.j.forEach(([, , , , , , n, plat], i) => D.places[i]?.T.recoit(y.m, n - plat.length / 3, plat, n));
    const r = y.j.findIndex((j) => j[0] === y.r[0]); if (r >= 0) D.places[r]?.T.recoit(y.m, y.r[1], y.r[2], y.j[r][6]);
  }
  return {
    id: 'pipi', root, modele: true, sansAnneau: true, mist: new THREE.Group(), cam: [0, 5.2, 7], vise: [0, 2.5, -2], ton, mood: {}, recul: 1.22, get arrive() { return arrivee >= 0; },
    lit: (y) => { if (y !== vu) lire(y); },
    reset(msg) { couper(); A.titre(); s = DESSIN; t = 0; cle = ''; vu = null; x = msg?.snap?.x ?? null; horloge = 0; planCle = ''; loc.clear(); uN.value = 0; musique(1); arrivee = msg?.lead ? 0 : -1; avant = 0; if (x) for (const S of D.places) S.T.vide(x.m); },
    quitte(world) { couper(); musique(1); A.fin(); for (const b of D.bouteilles) b.visible = false; for (const p of world.people.values()) { p.h.root.rotation.set(0, 0, 0); p.pose = null; p.h.gros?.(0); p.h.teint?.('#fff', 0); p.teinte = false; } },
    tient(p) { if (x) { jouer(p); } else p.h.root.visible = false; },
    film: () => vue,
    info: () => (s === DESSIN && x ? `Modèle : ${DESSINS[x.m].nom}` : ''),
    update(nouveau, dt, people, world) {
      monde = world; x = nouveau; temps0 += dt; const now = performance.now(), vrai = avant ? Math.min(1, (now - avant) / 1000) : dt; avant = now;
      if (arrivee >= 0) { arrivee += vrai; if (arrivee >= K.ARRIVEE || x.T > 0) { arrivee = -1; A.titre(); musique(1); } }
      horloge += arrivee >= 0 || !(x.T > 0) ? 0 : vrai; if (x !== vu) { const e = x.T - horloge; horloge += Math.abs(e) > 0.4 || !vu ? e : e * 0.08; }
      if (x.s !== s) { s = x.s; if (s === VICTOIRE) for (const q of loc.values()) { q.jaune = 0; q.touche = -9; } } t = Math.max(0, horloge - x.d); T = arrivee >= 0 ? arrivee : x.T > 0 ? horloge : temps0;
      if (x !== vu) lire(x);
      for (const [pid, ax, ay, coule, reste, essai] of x.j) { const q = infos(pid), k = 1 - Math.exp(-dt * 38); q.x += (ax - q.x) * k; q.y += (ay - q.y) * k; q.coule = coule; q.reste += (reste - q.reste) * (1 - Math.exp(-dt * 12)); q.essai = essai; if (reste <= 0 && !q.vide) { q.vide = true; if (world.mine?.has(pid) && arrivee < 0) sons.vide(); } else if (reste > 0.02) q.vide = false; }
      if (arrivee >= 0) { piste('a', cle === 'a' ? file : pisteArrivee()); suivre(arrivee); } else { const k = `s${s}`; if (k !== cle) piste(k, s === MUSEE ? pisteMusee() : s === VICTOIRE ? pisteVictoire() : []); suivre(t); }
      if (secoue) { world.shake = Math.max(world.shake, secoue); secoue = 0; } camera(); decorer(dt); D.gouttes.count = nG; D.gouttes.instanceMatrix.needsUpdate = true; D.gouttes.instanceColor.needsUpdate = true; nG = 0; for (const p of people.values()) if (p.goal) p.alive = 1; if (arrivee < 0) for (const b of D.bouteilles) b.visible = false;
    },
  };
}
