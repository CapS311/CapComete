// Petits outils de calcul de Pipi Picasso.
import * as THREE from 'three';

const R = new Float32Array(8192); { let a = 4242; for (let i = 0; i < R.length; i++) { a = (a * 16807) % 2147483647; R[i] = a / 2147483647; } }
export const hasard = (i) => R[((i % 8192) + 8192) & 8191]; // toujours le même résultat pour le même nombre
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const C = (c, k = 1) => new THREE.Color(c).multiplyScalar(k);
export const borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const doux = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };