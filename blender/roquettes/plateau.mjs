// Prépare le plateau de Roquettes pour le site : cases, trajets avec leurs virages, direction de la caméra.
//   node plateau.mjs <ville brute .glb> <trajet_105.json> <cases_105.json>
// Produit shared/roquettes.js.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { K, RACINE, r3, lire, morceaux } from './ville.mjs';

const [, , VILLE, TRAJET, CASES] = process.argv, T = JSON.parse(readFileSync(TRAJET, 'utf8')), J = JSON.parse(readFileSync(CASES, 'utf8'));
const V = (x, y, z) => new THREE.Vector3(x, y, z), site = ([x, y, z]) => [x * K, z * K, -y * K].map(r3);

// ---------- Chemins ----------
const noms = J.cases.map((c) => c.nom), type = Object.fromEntries(J.cases.map((c) => [c.nom, c.type])), rang = Object.fromEntries(noms.map((n, i) => [n, i])), branche = {};
for (const c of J.cases) (branche[c.branche] ??= []).push(c.nom);
const LABEL = { boucle: 'Tour du village', raccourci_1: 'Raccourci du centre', raccourci_2: 'Raccourci des lotissements', raccourci_3: 'Petit raccourci', raccourci_4: 'Raccourci du stade', 'sentier (foot)': 'Sentier du foot' }, ID = { boucle: 'main', raccourci_1: 'centre', raccourci_2: 'lotissements', raccourci_3: 'petit', raccourci_4: 'stade', 'sentier (foot)': 'sentier' };
// Chaque branche dans l'ordre des liens « suivantes » (le raccourci 4 est numéroté à l'envers sur certains relevés : seuls les liens comptent).
const entrants = {}; for (const [a, l] of Object.entries(T.suivantes)) for (const b of l) (entrants[b] ??= []).push(a);
const place = {}, chemins = Object.entries(branche).map(([b, l]) => {
  const dans = new Set(l), debut = b === 'boucle' ? l[0] : l.find((n) => (entrants[n] || []).every((e) => !dans.has(e))), ordre = [debut];
  for (let n = debut; ;) { n = T.suivantes[n].find((k) => dans.has(k) && !ordre.includes(k)); if (!n) break; ordre.push(n); }
  if (ordre.length !== l.length) throw new Error(`${b} : ${ordre.length} cases reliées sur ${l.length}`); ordre.forEach((n, i) => { place[n] = b === 'boucle' ? i : `${ID[b]}:${i}`; }); return { b, ordre, dans };
}).map(({ b, ordre, dans }) => ({ id: ID[b], label: LABEL[b], ...(b === 'boucle' ? {} : { from: entrants[ordre[0]].find((e) => !dans.has(e)), to: T.suivantes[ordre.at(-1)].find((k) => !dans.has(k)) }), cases: ordre.map((n) => rang[n]), types: ordre.map((n) => type[n]).join('') }));
for (const c of chemins) if (c.from) { c.from = place[c.from]; c.to = place[c.to]; }
const trajets = {}; for (const l of T.liaisons) trajets[`${rang[l.de]}-${rang[l.vers]}`] = l.points.map(site);

// ---------- Ville, pour les rayons ----------
const doc = await lire(VILLE), tri = [], v = V(); let nbArbres = 0;
for (const o of morceaux(doc)) {
  const P = o.p.getAttribute('POSITION').getArray(), I = o.p.getIndices().getArray();
  for (const m of o.inst ?? [o.m4]) for (const i of I) { v.fromArray(P, i * 3).applyMatrix4(m); tri.push(v.x * K, v.y * K, v.z * K); } if (o.inst) nbArbres += o.inst.length;
}
const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tri), 3)); const bvh = new MeshBVH(g), ray = new THREE.Ray(); console.log(`${tri.length / 9} triangles pour les rayons`);
// Case posée comme dans le .blend : le dôme du site est à n.y + 0,03 ; son origine Blender est cases[].z.
const cases = noms.map((n) => { const c = T.cases[n]; return [c.x * K, c.z * K - 0.03, -c.y * K].map(r3); }), sol = (x, z, y) => { ray.origin.set(x, y + 1, z); ray.direction.set(0, -1, 0); return bvh.raycastFirst(ray, THREE.DoubleSide)?.point.y ?? null; };
const ec = noms.map((n, i) => { const [x, y, z] = cases[i], h = sol(x, z, y); return h === null ? null : h - y; }); let leve = 0; ec.forEach((e, i) => { if (e !== null && Math.abs(e) > 0.05) { cases[i][1] = r3(cases[i][1] + e - 0.02); leve++; } }); console.log(leve, 'cases remises à hauteur du sol'); console.log('sol sous les cases, par rapport à leur origine (unités du site) : min', Math.min(...ec), 'max', Math.max(...ec));

// ---------- Direction de la caméra (même méthode que Shibuya, mais le long des vrais virages) ----------
const HAUT = 10.4, RECUL = 13.4;
const libre = (a, b) => { const d = b.clone().sub(a), L = d.length(); ray.origin.copy(a); ray.direction.copy(d.normalize()); const t = bvh.raycastFirst(ray, THREE.DoubleSide); return !t || t.distance > L; };
const N = 24, ANGLES = Array.from({ length: N }, (_, i) => ((i > N / 2 ? i - N : i) * 2 * Math.PI) / N);
const gene = (p, a, d, h) => {
  const sx = Math.sin(a), cz = Math.cos(a), oeil = V(p.x + sx * d, p.y + h, p.z + cz * d); let n = 0;
  for (const [y, c, poids] of [[1.9, 0, 3], [1, 0, 3], [0.4, 0, 2], [1.2, 1.6, 1], [1.2, -1.6, 1], [1.2, 3.4, 0.4], [1.2, -3.4, 0.4]]) if (!libre(V(p.x + cz * c, p.y + y, p.z - sx * c), oeil)) n += poids;
  for (const [dx, dy] of [[1.2, 0], [-1.2, 0], [0, 0.8], [0, -0.8]]) if (!libre(oeil, oeil.clone().add(V(cz * dx, dy, -sx * dx)))) n += 2;
  return n;
};
const lelong = (pts, t) => { const P = pts.map((p) => V(...p)), L = P.slice(1).map((p, i) => p.distanceTo(P[i])), but = L.reduce((a, b) => a + b, 0) * t; let s = 0; for (let i = 0; i < L.length; i++) { if (s + L[i] >= but) return P[i].clone().lerp(P[i + 1], (but - s) / (L[i] || 1)); s += L[i]; } return P.at(-1); };
const P = cases.map((c) => V(...c)), liens = Object.keys(trajets).map((k) => k.split('-').map(Number)), ecart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))), voisins = cases.map(() => []);
for (const [a, b] of liens) { voisins[a].push((t) => lelong(trajets[`${a}-${b}`], t)); voisins[b].push((t) => lelong(trajets[`${a}-${b}`], 1 - t)); }
const cout = P.map((p, i) => ANGLES.map((a) => { let c = gene(p, a, RECUL, HAUT); for (const f of voisins[i]) for (const t of [0.12, 0.25, 0.4]) c += gene(f(t), a, RECUL, HAUT) / (3 * voisins[i].length); return c * 0.45 + ecart(a, 0) * 0.25; }));
let msg = liens.map(() => [new Float64Array(N), new Float64Array(N)]);
const somme = (i, sauf) => ANGLES.map((_, a) => { let c = cout[i][a]; liens.forEach(([x, y], e) => { if (e === sauf) return; if (y === i) c += msg[e][0][a]; if (x === i) c += msg[e][1][a]; }); return c; });
for (let k = 0; k < 60; k++) msg = liens.map(([x, y], e) => [x, y].map((i, sens) => { const c = somme(i, e), r = ANGLES.map((b) => Math.min(...ANGLES.map((a, ai) => c[ai] + ecart(a, b) ** 2 * 4))), m = Math.min(...r); return Float64Array.from(r, (z, j) => 0.5 * (z - m) + 0.5 * msg[e][sens][j]); }));
const azimut = cases.map((_, i) => { const c = somme(i, -1); return ANGLES[c.indexOf(Math.min(...c))]; });
const PLANS = { 5.2: [3.1, 0.5, 1.5, 0.55], 6.8: [2.9, -0.42, 1.7, 0.2], 9.5: [5.6, 0.45, 1, 0.2] }, plans = {};
for (const [d, [h, pref, de, vers]] of Object.entries(PLANS)) plans[d] = P.map((p, i) => {
  let bon = null, moins = 1e9; for (let t = 0; t < 12; t++) for (const a of [pref, -pref]) { const base = azimut[i] + ((t % 2 ? -1 : 1) * Math.ceil(t / 2) * Math.PI) / 6; let n = Math.ceil(t / 2) * 0.5; for (const f of [de, (de + vers) / 2, vers]) n += gene(p, base + a * f, +d, h); if (n < moins) { moins = n; bon = [r3(base), a]; } } return bon;
});

const ligne = (l) => `[\n${l.map((x) => `  ${JSON.stringify(x)},`).join('\n')}\n]`;
writeFileSync(path.join(RACINE, 'shared', 'roquettes.js'), `// Fichier fabriqué par blender/roquettes/plateau.mjs : ne pas modifier à la main.
// Échelle du décor, puis position x, y, z de chaque case.
export const ECHELLE = ${K};
export const POINTS = ${ligne(cases)};
// Chemins du plateau : « from » et « to » visent une case de la boucle, ou 'chemin:rang'.
export const CHEMINS = ${ligne(chemins)};
// Virages entre deux cases (numéros de POINTS), au niveau du sol.
export const TRAJETS = {\n${Object.entries(trajets).map(([k, l]) => `  '${k}': ${JSON.stringify(l)},`).join('\n')}\n};
// Direction de la caméra du plateau, en radians (0 : vers le nord), et des gros plans selon leur distance : [direction, écart].
export const AZIMUTS = ${JSON.stringify(azimut.map(r3))};
export const PLANS = ${JSON.stringify(plans)};
`);
const vus = P.map((p, i) => gene(p, azimut[i], RECUL, HAUT)); console.log(`${cases.length} cases, ${liens.length} liaisons, ${nbArbres / 2} arbres`); console.log('caméra gênée (décor à effacer) :', vus.filter((n) => n >= 3).length, 'cases | plus grand virage', Math.max(...liens.map(([a, b]) => ecart(azimut[a], azimut[b]))).toFixed(2));
