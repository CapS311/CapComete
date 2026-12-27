// Tenue de plage : torse nu, short à la couleur du joueur, pieds nus, lunettes, joues qui gonflent. On cache les vêtements habituels, et on les rend en partant.
import * as THREE from 'three';
import { borne, mix } from './decor.js';

const CACHES = new Set(['shirt', 'capuche', 'pants', 'shoe']);
export function habiller(p, G) {
  if (p.plage) return p.plage; const m = p.h.membres; if (!m) return (p.plage = { simple: true, sauve: [], ajouts: [] });
  p.h.teint('#ffffff', 0); // matière de peau propre à ce personnage
  const de = (g, n) => { let r = null; g.traverse((o) => { if (!r && o.isMesh && o.name === n) r = o.material; }); return r; }, peau = de(m.head, 'skin'), short = de(m.torse, 'shirt'), fixe = de(m.head, 'fixe'), sauve = [], ajouts = [];
  const cache = (g, tout = false) => g.traverse((o) => { if (o.isMesh && (tout || CACHES.has(o.name) || o.name === 'fixe' || o.name === 'skin')) { sauve.push([o, o.visible]); o.visible = false; } });
  const mets = (g, nom, mat) => { const o = new THREE.Mesh(G[nom], mat); o.castShadow = o.receiveShadow = true; o.userData.partage = true; g.add(o); ajouts.push(o); return o; };
  cache(m.torse); mets(m.torse, 'corps.skin', peau); mets(m.torse, 'corps.short', short); mets(m.torse, 'corps.fixe', fixe);
  for (const g of [m.aL, m.aR]) { cache(g.children[0]); mets(g.children[0], 'bras.skin', peau); }
  for (const g of [m.lL, m.lR]) { cache(g.children[0]); mets(g.children[0], 'jambe.short', short); mets(g.children[0], 'jambe.skin', peau); }
  const lunettes = mets(m.head, 'tete.lunettes', fixe), joues = [-1, 1].map((s) => { const j = mets(m.head, 'joue.skin', peau); j.position.set(s * 0.19, -0.135, 0.195); return j; }), bouche = mets(m.head, 'bouche.fixe', fixe); bouche.position.set(0, -0.145, 0.335);
  p.h.root.rotation.order = 'YXZ'; return (p.plage = { sauve, ajouts, lunettes, joues, bouche, taches: [], leve: 0, tape: -9, rit: -9, crache: -9 });
}
export function rendre(p) {
  const o = p.h.root, m = p.h.membres; o.rotation.order = 'XYZ'; o.rotation.set(0, 0, 0); o.scale.setScalar(1); p.pose = null; if (!p.plage) return;
  for (const [x, v] of p.plage.sauve) x.visible = v; for (const x of [...p.plage.ajouts, ...(p.plage.taches ?? []).map((t) => t.g)]) x.removeFromParent(); if (m) { m.head.position.set(0, m.head.userData.cou ?? 1.42, 0); m.body.position.set(0, 0, 0); m.body.scale.setScalar(1); p.h.gros?.(0); } p.plage = null;
}
// leve : lunettes de 0 (sur le nez) à 1 (relevées sur le front) ; charge : joues de 0 à 1.
export function visage(P, leve, charge, T) {
  P.lunettes.rotation.x = -0.95 * leve; P.lunettes.position.set(0, 0.075 * leve - 0.035 * (1 - leve), 0.03 * leve + 0.012); P.lunettes.scale.set(1.02 + 0.08 * leve, 1.22 - 0.12 * leve, 1.06); const g = charge < 0 ? 0 : borne(0.35 + charge * 0.85) * (1 + Math.sin(T * 40) * 0.03 * charge);
  for (const j of P.joues) { j.visible = g > 0; j.scale.setScalar(Math.max(0.01, 0.6 + g * 0.6)); } P.bouche.visible = charge >= 0 || charge === -2; P.bouche.scale.setScalar(charge === -2 ? 1.5 : 1);
}
// Poses, corps couché sur le dos. Avec root.rotation.x = -90° : x vers la droite, y vers la tête, z vers le ciel.
const base = (m, y = 0) => { m.body.position.set(0, y, 0); m.body.rotation.set(0, 0, 0); m.body.scale.setScalar(1); m.head.position.set(0, m.head.userData.cou ?? 1.42, 0.12); m.head.rotation.set(0, 0, 0); };
export const POSES = {
  bronze: (T, i) => (m) => { base(m); const r = Math.sin(T * 1.9 + i) * 0.5 + 0.5; m.torse.scale.set(1 + r * 0.02, 1, 1 + r * 0.07); m.head.rotation.set(0.05, Math.sin(T * 0.5 + i * 2) * 0.12, 0); m.aL.rotation.set(-0.15, 0, i % 3 === 1 ? -0.5 : -2.45); m.aR.rotation.set(-0.15, 0, i % 3 === 2 ? 0.5 : 2.45); m.lL.rotation.set(0.06, 0, -0.1); m.lR.rotation.set(i % 2 ? Math.max(0, Math.sin(T * 6)) * -0.12 : 0.06, 0, 0.1 + (i % 2 ? 0.05 : 0)); },
  vise: (T, i, a, k, tir, tape, rit) => (m) => { // a : direction visée ; k : charge ou -1 ; tir, tape, rit : secondes depuis chaque évènement
    base(m); const r = Math.sin(T * 1.9 + i) * 0.5 + 0.5, c = Math.max(0, k), j = tir < 0.28 ? Math.sin(tir / 0.28 * Math.PI) : 0, h = tape < 0.7 ? (1 - tape / 0.7) ** 2 : 0, l = rit < 1.1 ? Math.abs(Math.sin(rit * 17)) * (1 - rit / 1.1) : 0, w = Math.sin(T * 38) * h;
    m.torse.scale.set(1 + r * 0.015 + c * 0.05, 1, 1 + r * 0.05 + c * 0.22 - j * 0.1); m.head.rotation.set(Math.cos(a) * 0.3 - c * 0.12 + j * 0.3, Math.sin(a) * 0.42 + w * 0.35, w * 0.15); m.head.position.z = 0.12 + j * 0.09 + l * 0.05 + c * 0.02;
    m.aL.rotation.set(-0.1 - h * 1.5 - l * 0.5, 0, -0.33 - h * 0.2); m.aR.rotation.set(-0.1 - h * 1.5 - l * 0.5, 0, 0.33 + h * 0.2); m.lL.rotation.set(0.06 - Math.max(0, w) * 0.7 - l * 0.35, 0, -0.1); m.lR.rotation.set(0.06 - Math.max(0, -w) * 0.7 - l * 0.35, 0, 0.1); m.body.position.z = l * 0.05 + h * 0.03; m.body.rotation.y = w * 0.05;
  },
  sursaut: (T, i, k, d) => (m) => { base(m); const v = Math.sin(T * 5 + i) * 0.04; m.torse.scale.setScalar(1); m.head.position.z = 0.12 + 0.16 * k; m.head.rotation.set(0.5 * k, d * 0.7 * k + v, 0); m.aL.rotation.set(-0.7 * k, 0, mix(-2.4, -0.75, k)); m.aR.rotation.set(-0.7 * k, 0, mix(2.4, 0.75, k)); m.lL.rotation.set(-0.3 * k * Math.max(0, Math.sin(T * 11)), 0, -0.14); m.lR.rotation.set(-0.3 * k * Math.max(0, -Math.sin(T * 11)), 0, 0.14); },
  trempe: (T, i) => (m) => { base(m); m.torse.scale.setScalar(1); m.head.rotation.set(0, Math.sin(T * 9 + i) * 0.25, 0); m.aL.rotation.set(-0.6 + Math.sin(T * 12 + i) * 0.4, 0, -1.2); m.aR.rotation.set(-0.6 - Math.sin(T * 12 + i) * 0.4, 0, 1.2); m.lL.rotation.set(-0.35 + Math.sin(T * 14 + i) * 0.35, 0, -0.15); m.lR.rotation.set(-0.35 - Math.sin(T * 14 + i) * 0.35, 0, 0.15); },
  gagne: (T) => (m) => { base(m, Math.abs(Math.sin(T * 7)) * 0.24); m.head.position.z = 0; m.torse.scale.setScalar(1); m.head.rotation.set(-0.15, 0, Math.sin(T * 7) * 0.1); m.aL.rotation.set(0, 0, -2.6 + Math.sin(T * 14) * 0.25); m.aR.rotation.set(0, 0, 2.6 - Math.sin(T * 14) * 0.25); m.lL.rotation.set(0, 0, -0.12); m.lR.rotation.set(0, 0, 0.12); },
};
