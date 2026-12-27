// Animations capturées de CapS : lecture de brume3d/animations.bin (fabriqué par outils/animations.mjs). La liste est dans shared/captures.js, l'application au personnage dans gestes.js (capte).
// Une image : onze rotations (corps, buste, tête, bras et main gauches puis droits, jambe et pied gauches puis droits), puis les nombres : bassin x, y, z, coude, sens et torsion de chaque bras, genoux, hauteur du pied le plus bas.
import * as THREE from 'three';
import { CAPTURES } from '/shared/captures.js';

const ROT = 11, NB = 12, ANGLES = new Set([4, 5, 7, 8]), TAU = Math.PI * 2; let fiche = null, data = null;
export async function loadCaptures() {
  try { const [j, b] = await Promise.all(['json', 'bin'].map(async (x) => { const r = await fetch(`/brume3d/animations.${x}`); if (!r.ok) throw new Error(`animations.${x} : ${r.status}`); return x === 'json' ? r.json() : r.arrayBuffer(); })); data = new Int16Array(b); fiche = j; }
  catch (e) { console.warn('Animations capturées indisponibles, mouvements calculés utilisés.', e); }
}
const longueur = (id) => (fiche.table[id].n - 1) / fiche.fps; // un passage, en secondes
export const dureeCapture = (id) => (fiche && CAPTURES[id]?.nom ? longueur(id) * (CAPTURES[id].boucles ?? 1) : 0);
const vide = () => ({ q: Array.from({ length: ROT }, () => new THREE.Quaternion()), n: new Array(NB).fill(0) }), A = vide(), B = vide(), q = new THREE.Quaternion();
const vers = (a, b, k, angle) => { let d = b - a; if (angle) d -= Math.round(d / TAU) * TAU; return a + d * k; };
function image(id, t, out) { // t en secondes, dans un passage
  const { debut, n } = fiche.table[id], x = Math.min(n - 1, Math.max(0, t * fiche.fps)), i = Math.min(n - 2, Math.floor(x)), f = x - i, a = (debut + i) * fiche.valeurs, b = a + fiche.valeurs;
  for (let k = 0; k < ROT; k++) out.q[k].fromArray(data, a + k * 4).normalize().slerp(q.fromArray(data, b + k * 4).normalize(), f);
  for (let k = 0; k < NB; k++) out.n[k] = vers(data[a + ROT * 4 + k] / 8191, data[b + ROT * 4 + k] / 8191, f, ANGLES.has(k)); return out;
}
// Image à l'instant t. Reprend au début à la fin d'un passage. L'objet rendu est réutilisé à l'appel suivant.
export const capture = (id, t) => (fiche ? image(id, t % longueur(id), A) : null);
// Marche et course mêlées selon c (0 : marche, 1 : course), au même moment du pas ; phase 0 : pied gauche posé devant.
export function captureALaPhase(phase, c, pas = 'marche') { // pas : animation de la marche
  if (!fiche) return null; const a = (id, out) => image(id, ((phase + fiche.table[id].contact) % 1) * longueur(id), out); if (c <= 0) return a(pas, A); if (c >= 1) return a('course', A); a(pas, A); a('course', B);
  for (let k = 0; k < ROT; k++) A.q[k].slerp(B.q[k], c); for (let k = 0; k < NB; k++) A.n[k] = vers(A.n[k], B.n[k], c, ANGLES.has(k)); return A;
}
// Distance parcourue en un cycle de deux pas, en hauteurs de hanche.
export const foulee = (c, pas = 'marche') => { if (!fiche) return 0; const l = (id) => fiche.table[id].vitesse * longueur(id); return l(pas) * (1 - c) + l('course') * c; };
// Instant dans un passage, pour un personnage qui lit lui-même les animations de son modèle (natif.js) : à t secondes, ou à une phase du pas.
export const instant = (id, t, phase = null) => (fiche ? (phase === null ? t % longueur(id) : ((phase + fiche.table[id].contact) % 1) * longueur(id)) : 0);
// Pose d'un mini-jeu que l'animation de CapS peut remplacer (repos, marche, course, danse) pour les personnages qui ont les leurs ; les autres gardent la pose.
export const avec = (nom, pose) => { if (nom) pose.anime = nom; return pose; };
// Numéro du passage, seulement quand la fin ne rejoint pas le début : le changement est alors fondu.
export const passage = (id, t) => (CAPTURES[id].raccord && fiche ? Math.floor(t / longueur(id)) : 0);
