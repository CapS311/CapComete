// Animations capturées (modèle Meshy avec squelette Mixamo) vers public/brume3d/animations.bin et .json, jouées par public/js/brume/capture.js.
// node outils/animations.mjs <modele.glb> [--bavard]
// Chaque image donne la rotation des parties du personnage du jeu, pas celle des os d'origine : elle convient donc à tous les skins, quelle que soit leur taille.
import fs from 'node:fs';
import * as THREE from 'three';
import { CAPTURES } from '../shared/captures.js';

const [fichier, bavard] = process.argv.slice(2), brut = fs.readFileSync(fichier), nJ = brut.readUInt32LE(12), J = JSON.parse(brut.subarray(20, 20 + nJ)), bin = brut.subarray(28 + nJ);
const TAILLES = { SCALAR: 1, VEC3: 3, VEC4: 4, MAT4: 16 }, FPS = 30, { V, Q, M } = { V: (...a) => new THREE.Vector3(...a), Q: () => new THREE.Quaternion(), M: () => new THREE.Matrix4() };
const lire = (i) => { const a = J.accessors[i], b = J.bufferViews[a.bufferView], n = TAILLES[a.type], o = (b.byteOffset ?? 0) + (a.byteOffset ?? 0); if (a.componentType !== 5126 || (b.byteStride && b.byteStride !== n * 4)) throw new Error('format inattendu'); return Float32Array.from({ length: a.count * n }, (_, k) => bin.readFloatLE(o + k * 4)); };
const parent = []; J.nodes.forEach((n, i) => n.children?.forEach((c) => { parent[c] = i; }));
const peau = J.skins[0], inverse = new Map(), lies = lire(peau.inverseBindMatrices); peau.joints.forEach((n, i) => inverse.set(n, M().fromArray(lies, i * 16)));
const num = Object.fromEntries(J.nodes.map((n, i) => [n.name?.replace('mixamorig:', ''), i])), repos = (nom) => V().setFromMatrixPosition(inverse.get(num[nom]).clone().invert());
const BAS = V(0, -1, 0), AVANT = V(0, 0, 1), HANCHE = repos('Hips').y, CHEVILLE = repos('LeftFoot').y;

function poseA(anim, pistes, t) { // place de chaque os à l'instant t, et rotation depuis la pose de repos
  const tr = new Map(), monde = new Map();
  for (const { node, path, T, X, n } of pistes) {
    let i = 0; while (i < T.length - 2 && T[i + 1] <= t) i++; const j = Math.min(i + 1, T.length - 1), f = j > i ? Math.min(1, Math.max(0, (t - T[i]) / (T[j] - T[i]))) : 0, a = X.subarray(i * n, i * n + n), b = X.subarray(j * n, j * n + n);
    if (!tr.has(node)) tr.set(node, {}); tr.get(node)[path] = n === 4 ? Q().fromArray(a).slerp(Q().fromArray(b), f) : V(...a).lerp(V(...b), f);
  }
  const place = (i) => { if (monde.has(i)) return monde.get(i); const n = J.nodes[i], p = tr.get(i) ?? {}, m = n.matrix ? M().fromArray(n.matrix) : M().compose(p.translation ?? V(...(n.translation ?? [0, 0, 0])), p.rotation ?? Q().fromArray(n.rotation ?? [0, 0, 0, 1]), p.scale ?? V(...(n.scale ?? [1, 1, 1]))); if (parent[i] !== undefined) m.premultiply(place(parent[i])); monde.set(i, m); return m; };
  return { ou: (nom) => V().setFromMatrixPosition(place(num[nom])), rot: (nom) => { const q = Q(); M().multiplyMatrices(place(num[nom]), inverse.get(num[nom])).decompose(V(), q, V()); return q.normalize(); } };
}
const base = (haut, devant) => { const y = haut.clone().negate(), z = devant.clone().addScaledVector(y, -devant.dot(y)).normalize(); return Q().setFromRotationMatrix(M().makeBasis(V().crossVectors(y, z), y, z)); };
const pliage = (a, b, repere) => { const perp = b.clone().addScaledVector(a, -a.dot(b)), n = perp.length(); perp.normalize(); const k = Math.min(1, Math.max(0, (n - 0.12) / 0.3)); return repere.clone().lerp(perp, k * k * (3 - 2 * k)); }; // membre presque droit : le sens du pli vient de l'os, pas du bruit de la capture

function image(p) {
  const corps = p.rot('Hips'), inv = corps.clone().invert(), buste = inv.clone().multiply(p.rot('Spine2')), dansBuste = p.rot('Spine2').invert(), tete = dansBuste.clone().multiply(p.rot('Head')), qs = [corps, buste, tete], ns = [], pieds = [];
  for (const c of ['Right', 'Left']) { // bras ; le côté gauche du jeu est x négatif, donc la droite du personnage capturé
    const dir = (a, b) => p.ou(b).sub(p.ou(a)).normalize(), haut = dir(`${c}Arm`, `${c}ForeArm`), bas = dir(`${c}ForeArm`, `${c}Hand`), sens = pliage(haut, bas, AVANT.clone().applyQuaternion(p.rot(`${c}Arm`)));
    const h = haut.clone().applyQuaternion(dansBuste), s = sens.applyQuaternion(dansBuste), bras = Q().setFromUnitVectors(BAS, h), sl = s.clone().applyQuaternion(bras.clone().invert()), tour = Math.atan2(sl.x, sl.z), coude = Math.acos(Math.min(1, Math.max(-1, haut.dot(bas))));
    const tenue = Q().setFromUnitVectors(BAS, repos(`${c}Hand`).sub(repos(`${c}ForeArm`)).normalize()), avantBras = bras.clone().multiply(Q().setFromAxisAngle(V(0, 1, 0), tour)).multiply(Q().setFromAxisAngle(V(1, 0, 0), -coude));
    const main = avantBras.invert().multiply(dansBuste).multiply(p.rot(`${c}Hand`)).multiply(tenue), vrille = 2 * Math.atan2(main.y, main.w), v = Math.atan2(Math.sin(vrille), Math.cos(vrille)); main.premultiply(Q().setFromAxisAngle(V(0, 1, 0), -v));
    qs.push(bras, main); ns.push(coude, tour, v);
  }
  for (const c of ['Right', 'Left']) { // jambes
    const dir = (a, b) => p.ou(b).sub(p.ou(a)).normalize(), haut = dir(`${c}UpLeg`, `${c}Leg`), bas = dir(`${c}Leg`, `${c}Foot`), devant = pliage(haut, bas, AVANT.clone().negate().applyQuaternion(p.rot(`${c}UpLeg`))).negate().applyQuaternion(inv), h = haut.clone().applyQuaternion(inv), genou = Math.acos(Math.min(1, Math.max(-1, haut.dot(bas))));
    const jambe = base(h, devant), pied = jambe.clone().multiply(Q().setFromAxisAngle(V(1, 0, 0), genou)).invert().multiply(inv).multiply(p.rot(`${c}Foot`)); qs.push(jambe, pied); ns.push(genou);
    pieds.push((p.ou(`${c}Foot`).y - CHEVILLE) / HANCHE, p.ou(`${c}Foot`).z / HANCHE);
  }
  const b = p.ou('Hips'), r = repos('Hips'); return { qs, ns: [(b.x - r.x) / HANCHE, b.y / HANCHE, (b.z - r.z) / HANCHE, ...ns], pieds };
}
const suite = [], table = {}; let total = 0;
for (const [id, { source, boucles }] of Object.entries(CAPTURES)) {
  const anim = J.animations.find((a) => a.name === source); if (!anim) throw new Error(`Animation absente : ${source}`);
  const pistes = anim.channels.map((c) => { const s = anim.samplers[c.sampler]; if (s.interpolation && s.interpolation !== 'LINEAR') throw new Error(s.interpolation); return { node: c.target.node, path: c.target.path, T: lire(s.input), X: lire(s.output), n: c.target.path === 'rotation' ? 4 : 3 }; });
  const debut = Math.min(...pistes.map((p) => p.T[0])), fin = Math.max(...pistes.map((p) => p.T.at(-1))), n = Math.round((fin - debut) * FPS) + 1, images = Array.from({ length: n }, (_, i) => image(poseA(anim, pistes, debut + i / FPS)));
  // Sur place : l'avancée régulière d'une marche est retirée. Le sol est remis à zéro sous le pied le plus bas.
  const file = images.at(-1).ns[2] - images[0].ns[2]; if (Math.abs(file) > 1) images.forEach((m, i) => { m.ns[2] -= file * i / (n - 1); m.pieds[1] -= file * i / (n - 1); m.pieds[3] -= file * i / (n - 1); });
  const sol = Math.min(...images.map((m) => Math.min(m.pieds[0], m.pieds[2]))); for (const m of images) { m.ns[1] -= sol; m.pieds[0] -= sol; m.pieds[2] -= sol; }
  // Jouée plusieurs fois de suite : la fin rejoint le début en un quart de seconde.
  if (boucles) for (let i = Math.max(1, n - 8); i < n; i++) { const k = (i - (n - 9)) / 8, m = images[i], d = images[0]; m.qs.forEach((q, j) => { if (q.dot(d.qs[j]) < 0) q.set(-q.x, -q.y, -q.z, -q.w); q.slerp(d.qs[j], k); }); m.ns = m.ns.map((x, j) => { let e = d.ns[j] - x; if ([4, 5, 7, 8].includes(j)) e = Math.atan2(Math.sin(e), Math.cos(e)); return x + e * k; }); m.pieds = m.pieds.map((x, j) => x + (d.pieds[j] - x) * k); }
  // Pas de la marche : instant où le pied gauche est le plus en avant, et vitesse des pieds au sol (en hauteurs de hanche par seconde).
  const av = images.map((m) => m.pieds[1] - m.ns[2]), contact = av.indexOf(Math.max(...av)) / (n - 1); let pas = [];
  for (let i = 1; i < n; i++) for (const k of [0, 2]) if (images[i].pieds[k] < 0.05 && images[i - 1].pieds[k] < 0.05) pas.push((images[i - 1].pieds[k + 1] - images[i].pieds[k + 1]) * FPS); pas.sort((a, b) => a - b);
  table[id] = { debut: total, n, contact: +contact.toFixed(3), vitesse: +(pas[pas.length >> 1] ?? 0).toFixed(3) };
  images.forEach((m, i) => { m.qs.forEach((q, k) => { if (i && q.dot(images[i - 1].qs[k]) < 0) q.set(-q.x, -q.y, -q.z, -q.w); suite.push(...q.toArray().map((x) => Math.round(x * 32767))); }); suite.push(...m.ns.map((x) => Math.round(Math.max(-4, Math.min(4, x)) * 8191)), Math.round(Math.min(m.pieds[0], m.pieds[2]) * 8191)); }); total += n;
  if (bavard) { const col = (f) => { const l = images.map(f); return `${Math.min(...l).toFixed(2)}..${Math.max(...l).toFixed(2)}`; }; console.log(id, n, JSON.stringify(table[id]), 'x', col((m) => m.ns[0]), 'y', col((m) => m.ns[1]), 'z', col((m) => m.ns[2]), 'coudes', col((m) => m.ns[3]), col((m) => m.ns[6]), 'tour', col((m) => m.ns[4]), col((m) => m.ns[7]), 'vrille', col((m) => m.ns[5]), col((m) => m.ns[8]), 'pied', col((m) => Math.min(m.pieds[0], m.pieds[2])), 'boucle', images[0].qs.map((q, k) => q.angleTo(images.at(-1).qs[k]).toFixed(2)).join(' ')); }
}
const dossier = new URL('../public/brume3d/', import.meta.url), s16 = Int16Array.from(suite); fs.writeFileSync(new URL('animations.bin', dossier), Buffer.from(s16.buffer)); fs.writeFileSync(new URL('animations.json', dossier), JSON.stringify({ fps: FPS, valeurs: s16.length / total, table }));
console.log(`${total} images, ${(s16.byteLength / 1024).toFixed(0)} Ko`);
