// Prépare la map Shibuya pour le site, à partir de la ville exportée de Blender (glTF binaire, ville entière, rien de fusionné).
//   cd blender/shibuya && npm install && node convertir.mjs chemin/vers/ville.glb
// Produit public/brume3d/shibuya.glb (décor allégé, rien d'enlevé à part les cases, que le site dessine)
// et shared/shibuya.js (cases, lampes, direction de la caméra pour chaque case).
import { writeFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO, Logger } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';

const ICI = path.dirname(fileURLToPath(import.meta.url)), RACINE = path.join(ICI, '..', '..'), K = 0.65, r3 = (v) => Math.round(v * 1000) / 1000;
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(process.argv[2]); doc.setLogger(new Logger(Logger.Verbosity.ERROR));
const m4 = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), cases = [], lampes = [], tri = [], objets = [];

for (const n of doc.getRoot().listNodes()) {
  const nom = n.getName(), lampe = n.getExtension('KHR_lights_punctual'); m4.fromArray(n.getWorldMatrix());
  if (nom.startsWith('Space_')) { m4.decompose(v, q, s); const haut = new THREE.Vector3(0, 1, 0).applyQuaternion(q); cases[+nom.slice(6)] = { p: [v.x * K, v.y * K - 0.17, v.z * K].map(r3), h: [r3(haut.x), r3(haut.z)], suite: String(n.getExtras().next).split(',').map(Number) }; }
  if (lampe) { v.setFromMatrixPosition(m4); lampes.push([...[v.x, v.y, v.z].map((x) => r3(x * K)), `#${new THREE.Color(...lampe.getColor()).getHexString()}`, Math.round(lampe.getIntensity() * K * K * 10) / 10, r3((lampe.getRange() ?? 28) * K)]); }
  if (/^(Space_|Case_|Icone_)/.test(nom) || lampe) { n.dispose(); continue; }
  if (nom.startsWith('Halo_') || !n.getMesh()) continue;
  const boite = new THREE.Box3(); objets.push({ n, nom, boite });
  for (const p of n.getMesh().listPrimitives()) {
    const P = p.getAttribute('POSITION').getArray(), I = p.getIndices().getArray();
    for (const i of I) { v.fromArray(P, i * 3).applyMatrix4(m4); boite.expandByPoint(v); tri.push(v.x * K, v.y * K, v.z * K); }
  }
}

const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tri), 3)); const bvh = new MeshBVH(g), ray = new THREE.Ray();
// ---------- Immeubles ----------
// Un immeuble qui cache le joueur devient presque transparent, avec tout ce qui est posé dessus : chaque objet reçoit le numéro (extras.b) de son immeuble.
// 0 : ne s'efface jamais (routes, trottoirs, petit mobilier).
const CORPS = /^(IMM_(?!T_|Fen_|Clim|Descente|Lampe|Jardiniere|Gaine|Balcon|Capsule|Auvent|Linge|Escalier)|Imm_|LIEU_)/, SOL = /^(VOI_|RUE_(?!arbre|lampadaire|vehicule|distributeur))/, taille = (b) => { const d = b.getSize(new THREE.Vector3()); return d.x * d.y * d.z; };
const corps = objets.filter((o) => CORPS.test(o.nom)); corps.forEach((o, i) => { o.b = i; }); const chef = (i) => (corps[i].b === i ? i : (corps[i].b = chef(corps[i].b)));
for (let i = 0; i < corps.length; i++) for (let j = 0; j < i; j++) { // un étage posé sur un autre : même immeuble
  const a = corps[i].boite, b = corps[j].boite, x = Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x), z = Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z); if (x <= 0 || z <= 0) continue;
  const aire = (c) => (c.max.x - c.min.x) * (c.max.z - c.min.z); if (x * z > 0.6 * Math.min(aire(a), aire(b)) && Math.max(aire(a), aire(b)) < 900) corps[chef(i)].b = chef(j);
}
const numero = new Map(); let suivant = 1; const num = (k) => { if (!numero.has(k)) numero.set(k, suivant++); return numero.get(k); };
for (const o of objets) {
  if (SOL.test(o.nom)) continue;
  if (CORPS.test(o.nom)) { o.n.setExtras({ b: num(chef(corps.indexOf(o))) }); continue; }
  const c = o.boite.getCenter(new THREE.Vector3()); let mieux = null, score = 1.6;
  if (!o.nom.startsWith('RUE_')) corps.forEach((k, i) => { const d = k.boite.distanceToPoint(c) + Math.min(0.5, taille(k.boite) / 40000); if (d < score) { score = d; mieux = i; } });
  o.n.setExtras({ b: num(mieux === null ? o.nom : chef(mieux)) });
}
console.log(`${corps.length} corps, ${suivant - 1} ensembles qui peuvent s'effacer`);

// ---------- Direction de la caméra ----------
// La caméra du site regarde vers le nord. En ville, un immeuble peut cacher le joueur : on la tourne un peu, le plus régulièrement possible d'une case à l'autre ; ce qui cache encore s'efface (voir Immeubles).
const libre = (a, b) => { const d = b.clone().sub(a), L = d.length(); ray.origin.copy(a); ray.direction.copy(d.normalize()); const t = bvh.raycastFirst(ray, THREE.DoubleSide); return !t || t.distance > L; };
const N = 24, ANGLES = Array.from({ length: N }, (_, i) => ((i > N / 2 ? i - N : i) * 2 * Math.PI) / N), V = (x, y, z) => new THREE.Vector3(x, y, z);
const gene = (p, a, d, h) => { // rayons coupés entre la caméra et le joueur, ses côtés et la case
  const sx = Math.sin(a), cz = Math.cos(a), oeil = V(p.x + sx * d, p.y + h, p.z + cz * d); let n = 0;
  for (const [y, c, poids] of [[1.9, 0, 3], [1, 0, 3], [0.4, 0, 2], [1.2, 1.6, 1], [1.2, -1.6, 1], [1.2, 3.4, 0.4], [1.2, -3.4, 0.4]]) if (!libre(V(p.x + cz * c, p.y + y, p.z - sx * c), oeil)) n += poids;
  for (const [dx, dy] of [[1.2, 0], [-1.2, 0], [0, 0.8], [0, -0.8]]) if (!libre(oeil, oeil.clone().add(V(cz * dx, dy, -sx * dx)))) n += 2; // trop près d'un mur
  return n;
};
const P = cases.map((c) => V(...c.p)), liens = cases.flatMap((c, i) => c.suite.map((k) => [i, k])), ecart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const voisins = cases.map(() => []); for (const [a, b] of liens) { voisins[a].push(b); voisins[b].push(a); }
const cout = P.map((p, i) => ANGLES.map((a) => { let c = gene(p, a, 13.4, 10.4); for (const k of voisins[i]) for (const t of [0.2, 0.4]) c += gene(p.clone().lerp(P[k], t), a, 13.4, 10.4) / (2 * voisins[i].length); return c * 0.45 + ecart(a, 0) * 1.3; }));
let msg = liens.map(() => [new Float64Array(N), new Float64Array(N)]); // propagation : chaque case tient compte de l'avis de ses voisines
const somme = (i, sauf) => ANGLES.map((_, a) => { let c = cout[i][a]; liens.forEach(([x, y], e) => { if (e === sauf) return; if (y === i) c += msg[e][0][a]; if (x === i) c += msg[e][1][a]; }); return c; });
for (let k = 0; k < 40; k++) msg = liens.map(([x, y], e) => [x, y].map((i, sens) => { const c = somme(i, e), r = ANGLES.map((b, bi) => Math.min(...ANGLES.map((a, ai) => c[ai] + ecart(a, b) ** 2 * 4))), m = Math.min(...r); return Float64Array.from(r, (z, j) => 0.5 * (z - m) + 0.5 * msg[e][sens][j]); }));
const azimut = cases.map((_, i) => { const c = somme(i, -1); return ANGLES[c.indexOf(Math.min(...c))]; });
// Gros plans des scènes (regie.js) : même recherche que Regie.angle, faite d'avance car la ville est trop lourde pour la refaire en jeu.
const PLANS = { 5.2: [3.1, 0.5, 1.5, 0.55], 6.8: [2.9, -0.42, 1.7, 0.2], 9.5: [5.6, 0.45, 1, 0.2] }, plans = {};
for (const [d, [h, pref, de, vers]] of Object.entries(PLANS)) plans[d] = P.map((p, i) => {
  let bon = null, moins = 1e9; for (let t = 0; t < 12; t++) for (const a of [pref, -pref]) { const base = azimut[i] + ((t % 2 ? -1 : 1) * Math.ceil(t / 2) * Math.PI) / 6; let n = Math.ceil(t / 2) * 0.5; for (const f of [de, (de + vers) / 2, vers]) n += gene(p, base + a * f, +d, h); if (n < moins) { moins = n; bon = [r3(base), a]; } } return bon;
});

await doc.transform(dedup(), prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 16 }));
const sortie = path.join(RACINE, 'public', 'brume3d', 'shibuya.glb'); await io.write(sortie, doc);
const ligne = (l) => `[\n${l.map((x) => `  ${JSON.stringify(x)},`).join('\n')}\n]`;
writeFileSync(path.join(RACINE, 'shared', 'shibuya.js'), `// Fichier fabriqué par blender/shibuya/convertir.mjs : ne pas modifier à la main.
// Échelle du décor, puis pour chaque case du décor Blender : position x, y, z et inclinaison de la route (x, z).
export const ECHELLE = ${K};
export const POINTS = ${ligne(cases.map((c) => [...c.p, ...c.h]))};
// Direction de la caméra du plateau, en radians (0 : vers le nord), et des gros plans selon leur distance : [direction, écart].
export const AZIMUTS = ${JSON.stringify(azimut.map(r3))};
export const PLANS = ${JSON.stringify(plans)};
// Lampes de rue : x, y, z, couleur, force, portée.
export const LAMPES = ${ligne(lampes)};
`);
const vus = P.map((p, i) => gene(p, azimut[i], 13.4, 10.4)); console.log(`${cases.length} cases, ${lampes.length} lampes, ${(statSync(sortie).size / 1e6).toFixed(1)} Mo`);
console.log('caméra gênée :', vus.map((n, i) => [i, n]).filter(([, n]) => n >= 3), '| tournée :', azimut.filter((a) => a).length, 'cases | plus grand virage', Math.max(...liens.map(([a, b]) => ecart(azimut[a], azimut[b]))).toFixed(2));
for (const d in PLANS) console.log('gros plan', d, 'gênés :', plans[d].filter(([b, a], i) => { const [h, , de, vers] = PLANS[d]; return [de, vers].some((f) => gene(P[i], b + a * f, +d, h) >= 3); }).length);
