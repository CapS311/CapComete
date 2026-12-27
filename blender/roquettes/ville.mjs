// Lecture de la ville exportée de Blender (outils/exporter.py) et outils communs aux conversions.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO, Logger } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import * as THREE from 'three';

export const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const K = +(process.env.K_ROQUETTES ?? 0.8); // échelle choisie par Nathan le 26/12/2026 : personnage de 2,6 m dans la ville (avant : 0.40625, 5 m). Le .blend reste à 1 pour 1 m
export const r3 = (v) => Math.round(v * 1000) / 1000;
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
export { MeshoptEncoder, MeshoptDecoder };
export const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
export async function lire(f) { const doc = await io.read(f); doc.setLogger(new Logger(Logger.Verbosity.ERROR)); return doc; }

// Sol, trottoirs, bordures : ne s'effacent jamais devant le joueur.
export const SOL = /^(Sol|Terrain|Trottoirs|Bordures|Bord_(sol|trottoirs|bordure)|Piscines|Abords|Cim_|Jardins_)/;

// Chaque morceau : { n (noeud), p (primitive), nom, mat, m4 (monde), inst: null | [matrices] }
export function morceaux(doc) {
  const out = [];
  for (const n of doc.getRoot().listNodes()) {
    if (!n.getMesh()) continue; const m4 = new THREE.Matrix4().fromArray(n.getWorldMatrix()), g = n.getExtension('EXT_mesh_gpu_instancing'); let inst = null;
    if (g) { const [T, R, S] = ['TRANSLATION', 'ROTATION', 'SCALE'].map((k) => g.getAttribute(k).getArray()); inst = Array.from({ length: T.length / 3 }, (_, i) => new THREE.Matrix4().compose(new THREE.Vector3().fromArray(T, i * 3), new THREE.Quaternion().fromArray(R, i * 4), new THREE.Vector3().fromArray(S, i * 3)).premultiply(m4)); }
    for (const p of n.getMesh().listPrimitives()) out.push({ n, p, nom: n.getName(), mat: p.getMaterial(), m4, inst, g });
  }
  return out;
}

// ---------- Ce qui s'efface quand il cache le joueur ----------
// Rend, pour chaque morceau non instancié, un numéro par sommet (0 : ne s'efface jamais). Les maisons fusionnées par quartier dans Blender sont séparées par pièces d'un seul tenant, puis regroupées par bâtiment.
export function ensembles(liste) {
  const pieces = [], v = new THREE.Vector3();
  for (const o of liste) {
    if (o.inst || SOL.test(o.nom)) continue;
    const P = o.p.getAttribute('POSITION').getArray(), I = o.p.getIndices().getArray(), n = P.length / 3, W = new Float32Array(P.length), pere = new Uint32Array(n), chef = (i) => { while (pere[i] !== i) i = pere[i] = pere[pere[i]]; return i; };
    for (let i = 0; i < n; i++) { v.fromArray(P, i * 3).applyMatrix4(o.m4).toArray(W, i * 3); pere[i] = i; }
    const vus = new Map(); for (let i = 0; i < n; i++) { const c = `${Math.round(W[i * 3] * 50)},${Math.round(W[i * 3 + 1] * 50)},${Math.round(W[i * 3 + 2] * 50)}`, d = vus.get(c); if (d === undefined) vus.set(c, i); else pere[chef(i)] = chef(d); }
    for (let i = 0; i < I.length; i += 3) { const a = chef(I[i]); pere[chef(I[i + 1])] = a; pere[chef(I[i + 2])] = chef(a); }
    const parts = new Map(); for (let i = 0; i < n; i++) { const c = chef(i); if (!parts.has(c)) { const q = { o, boite: new THREE.Box3(), s: [], mat: o.mat.getName() }; parts.set(c, q); pieces.push(q); } const q = parts.get(c); q.s.push(i); q.boite.expandByPoint(v.fromArray(W, i * 3)); }
  }
  const T = (b) => b.getSize(new THREE.Vector3()), aire = (b) => (b.max.x - b.min.x) * (b.max.z - b.min.z), bati = /^(Maisons|Rue_|Chateau|Murs|Entree|Volets|Improvise)/;
  const corps = pieces.filter((q) => bati.test(q.o.nom) && aire(q.boite) > 5 && T(q.boite).y > 1.6 && aire(q.boite) < 5000); corps.forEach((c, i) => { c.i = i; });
  // grille pour trouver vite les voisins
  const G = 20, grille = new Map(), cases = (b, m, f) => { for (let x = Math.floor((b.min.x - m) / G); x <= Math.floor((b.max.x + m) / G); x++) for (let z = Math.floor((b.min.z - m) / G); z <= Math.floor((b.max.z + m) / G); z++) f(`${x},${z}`); };
  corps.forEach((c) => { c.lien = c; cases(c.boite, 0, (k) => { if (!grille.has(k)) grille.set(k, []); grille.get(k).push(c); }); }); const tete = (c) => { while (c.lien !== c) c = c.lien = c.lien.lien; return c; };
  for (const a of corps) { const vus = new Set(); cases(a.boite, 0, (k) => { for (const b of grille.get(k) || []) { if (b === a || vus.has(b)) continue; vus.add(b); const x = Math.min(a.boite.max.x, b.boite.max.x) - Math.max(a.boite.min.x, b.boite.min.x), z = Math.min(a.boite.max.z, b.boite.max.z) - Math.max(a.boite.min.z, b.boite.min.z); if (x > 0 && z > 0 && x * z > 0.5 * Math.min(aire(a.boite), aire(b.boite))) tete(a).lien = tete(b); } }); }
  const num = new Map(); let suivant = 1; const numero = (k) => { if (!num.has(k)) num.set(k, suivant++); return num.get(k); }, c = new THREE.Vector3();
  const S = new Map(); // morceau -> numéros
  // Pièces basses qui se touchent et montent ensemble (le grand cèdre de la rue 9012 est fait d'étages séparés) : un seul décor, qui s'efface en entier.
  const basses = pieces.filter((q) => q.i === undefined && T(q.boite).y < 2.5).map((q) => Object.assign(q, { large: q.boite.clone().expandByScalar(0.25) })), parObjet = new Map(), PAS = 6; for (const q of basses) { q.tas = q; const k = `${q.o.nom}|${q.mat}`; if (!parObjet.has(k)) parObjet.set(k, []); parObjet.get(k).push(q); }
  const base = (q) => { while (q.tas !== q) q = q.tas = q.tas.tas; return q; };
  for (const l of parObjet.values()) { const gr = new Map(); for (const q of l) for (let x = Math.floor(q.boite.min.x / PAS); x <= Math.floor(q.boite.max.x / PAS); x++) for (let z = Math.floor(q.boite.min.z / PAS); z <= Math.floor(q.boite.max.z / PAS); z++) { const k = `${x},${z}`; if (!gr.has(k)) gr.set(k, []); for (const b of gr.get(k)) if (base(b) !== base(q) && b.large.intersectsBox(q.large)) base(b).tas = base(q); gr.get(k).push(q); } }
  for (const q of basses) { const b = base(q); (b.tout ??= new THREE.Box3()).union(q.boite); }
  for (const q of pieces) {
    let id; const d = T(q.boite);
    if (q.i !== undefined) id = numero(tete(q));
    else { // petite pièce : va avec le bâtiment qui la touche ; sinon avec ses voisines (12 m), et rien si elle est trop basse pour cacher quelqu'un
      q.boite.getCenter(c); let mieux = null, s = 1.2; if (bati.test(q.o.nom)) cases(q.boite, 1.2, (k) => { for (const b of grille.get(k) || []) { const e = b.boite.distanceToPoint(c); if (e < s) { s = e; mieux = b; } } });
      const t = q.tas ? T(base(q).tout) : null, haut = t && t.y >= 2.5 && Math.max(t.x, t.z) <= 14;
      if (mieux) id = numero(tete(mieux)); else if (haut) id = numero(base(q)); else if (d.y < 1) id = 0; else if (Math.max(d.x, d.z) > 14 || aire(q.boite) > 30) id = numero(q); else id = numero(`${q.o.nom.replace(/[\d._]+$/, '')}|${Math.floor(c.x / 12)},${Math.floor(c.z / 12)}`);
    }
    if (!S.has(q.o)) S.set(q.o, new Uint16Array(q.o.p.getAttribute('POSITION').getCount())); const a = S.get(q.o); for (const i of q.s) a[i] = id;
  }
  // Feuilles en relief des haies : même numéro que la haie la plus proche, pour s'effacer avec elle.
  const haies = pieces.filter((q) => q.mat === 'Haie_feuillage_r11'), feuilles = pieces.filter((q) => /^Feuilles_/.test(q.o.nom)), gh = new Map(); if (feuilles.length) { for (const q of haies) for (let x = Math.floor(q.boite.min.x / 4); x <= Math.floor(q.boite.max.x / 4); x++) for (let z = Math.floor(q.boite.min.z / 4); z <= Math.floor(q.boite.max.z / 4); z++) { const k = `${x},${z}`; if (!gh.has(k)) gh.set(k, []); gh.get(k).push(q); }
    for (const q of feuilles) { q.boite.getCenter(c); let mieux = null, s = 4; for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) for (const h of gh.get(`${Math.floor(c.x / 4) + x},${Math.floor(c.z / 4) + z}`) ?? []) { const e = h.boite.distanceToPoint(c); if (e < s) { s = e; mieux = h; } } const id = mieux ? S.get(mieux.o)[mieux.s[0]] : 0, a = S.get(q.o); for (const i of q.s) a[i] = id; } }
  return { S, n: suivant - 1, corps: corps.length };
}
