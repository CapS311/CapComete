// Petits outils communs aux quartiers : courbes, bras, chemins de ronde, nuées instanciées, particules.
import * as THREE from 'three';
import { legere } from '../paquet.js';

export const { PI, sin, cos, min, max, abs, floor, atan2, hypot } = Math, TAU = PI * 2;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k;
export const doux = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const angle = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k;
export const hasard = (n) => { const x = sin(n * 127.1 + 11.7) * 43758.5; return x - floor(x); };
// Deux bras pour un habitant : [gauche, droit].
export const bras = (ctx, g, nom, s = 1, x = 0.36, h = 1.12) => [-1, 1].map((c) => ctx.poser(nom, c * x * s, h * s, 0, 0, s, g));
export const sansOmbre = (...L) => { for (const g of L) g.traverse((o) => { o.castShadow = false; }); };
// Chemin fermé : place(objet, tour) pose l'objet à la fraction demandée et le tourne dans le sens de la marche.
export function chemin(points, ferme = true) {
  const c = new THREE.CatmullRomCurve3(points.map((p) => V(...p)), ferme), p = V(), q = V();
  return { long: c.getLength(), place(o, u) { const k = ferme ? ((u % 1) + 1) % 1 : min(1, max(0, u)); c.getPointAt(k, p); c.getTangentAt(k, q); o.position.copy(p); o.rotation.y = atan2(q.x, q.z); return p; } };
}
// Beaucoup d'exemplaires d'une même pièce en un seul dessin : on bouge les groupes, puis maj() recopie leurs positions.
export function nuee(ctx, L) {
  if (!L?.length) return { maj() {} };
  const m4 = new THREE.Matrix4(), parts = L[0].children.map((c) => { const g = new THREE.BufferGeometry(); g.setIndex(c.geometry.index); g.drawRange = { ...c.geometry.drawRange }; g.userData = c.geometry.userData; for (const [k, a] of Object.entries(c.geometry.attributes)) g.setAttribute(k, a); g.setAttribute('lueur', new THREE.InstancedBufferAttribute(new Float32Array(L.length * 3), 3)); c.updateMatrix(); const im = new THREE.InstancedMesh(g, c.material, L.length); im.castShadow = c.castShadow; im.receiveShadow = c.receiveShadow; ctx.root.add(legere(im)); return { im, m: c.matrix.clone() }; });
  for (const g of L) ctx.root.remove(g);
  const maj = () => { L.forEach((g, i) => { g.updateMatrix(); for (const { im, m } of parts) { im.setMatrixAt(i, m4.multiplyMatrices(g.matrix, m)); } }); for (const { im } of parts) im.instanceMatrix.needsUpdate = true; };
  maj(); for (const { im } of parts) { im.computeBoundingSphere(); im.boundingSphere.radius += 1.5; } return { maj };
}
export const grain = (w, p, v, c, life = 0.8, g = 1, s = 0.7) => { if (w && w.parts.length < 330) w.parts.push({ p, v, life, c: new THREE.Color(c), g, s }); };
// Vrai si la vue du jeu est à moins de d du point : inutile d'animer finement ce qu'on ne voit pas.
export const proche = (ctx, x, z, d = 34) => { const r = ctx.monde?.look; return !r || hypot(r.x - x, r.z - z) < d; };
