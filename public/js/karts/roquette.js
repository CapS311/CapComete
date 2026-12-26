// La Roquette : fusée sur roues. Repère : z vers l'avant, y vers le haut, sol à y = 0 ; dessous à 0,42 pour passer au-dessus des cases.
import * as THREE from 'three';
import { part } from '../geo.js';

const V2 = (x, y) => new THREE.Vector2(x, y), PI = Math.PI;
// Profil de la fusée, de l'arrière vers la pointe : [rayon, z]
const PROFIL = [[0.34, -1.42], [0.5, -1.3], [0.62, -0.95], [0.68, -0.5], [0.69, 0], [0.67, 0.45], [0.58, 0.9], [0.42, 1.28], [0.22, 1.56], [0.001, 1.74]];
const AXE = 1.02; // hauteur de l'axe
const rayon = (z) => { for (let i = 1; i < PROFIL.length; i++) if (z <= PROFIL[i][1]) { const [a, b] = [PROFIL[i - 1], PROFIL[i]], k = (z - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * k; } return 0; };
const coque = (z0, z1, seg, ouvert = 0, dr = 0) => { const pts = [V2(rayon(z0) + dr, z0), ...PROFIL.filter(([, z]) => z > z0 && z < z1).map(([r, z]) => V2(Math.max(0.001, r + dr), z)), V2(Math.max(0.001, rayon(z1) + dr), z1)]; return new THREE.LatheGeometry(pts, seg, ouvert / 2, PI * 2 - ouvert); }; // ouvert : ouverture vers le haut
const couche = { p: [0, AXE, 0], r: [PI / 2, 0, 0] }; // l'axe du tour (y) devient z ; l'angle 0 (z) regarde vers le bas
const tube = (r, l, n = 10) => new THREE.CylinderGeometry(r, r, l, n), boite = (x, y, z) => new THREE.BoxGeometry(x, y, z), boule = (r, a = 12, b = 8) => new THREE.SphereGeometry(r, a, b);

export default {
  assise: [1.04, -0.2], // hauteur des hanches, recul du siège
  volant: [1.34, 0.42],
  roues: [[-0.8, 0.95, 0.4, 0.3], [0.8, 0.95, 0.4, 0.3], [-0.84, -0.92, 0.5, 0.38], [0.84, -0.92, 0.5, 0.38]], // x, z, rayon, largeur ; les deux premières tournent avec le volant
  tuyere: [0, AXE, -1.62],
  corps(couleur) {
    const c = new THREE.Color(couleur), fonce = c.clone().multiplyScalar(0.55), blanc = '#f6f1e6', rouge = '#e2382f', gris = '#5b6070', noir = '#23242c', L = [];
    const O = 1.9, haut = { ...couche, r: [PI / 2, 0, 0] };
    // Fuselage : arrière, poste de pilotage ouvert sur le dessus, avant, pointe
    const tour = (geo, col, o = haut) => { geo.rotateY(PI); L.push(part(geo, col, o)); };
    tour(coque(-1.42, -0.62, 18), c); tour(coque(-0.62, 0.42, 14, O), c); tour(coque(0.42, 0.98, 18), c); tour(coque(0.98, 1.12, 18, 0, 0.012), blanc); tour(coque(1.12, 1.74, 18), rouge);
    { const g = coque(-0.6, 0.4, 10, O, -0.06); const i = g.index; for (let k = 0; k < i.count; k += 3) { const a = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, a); } g.computeVertexNormals(); tour(g, noir); } // intérieur
    for (const [z, s] of [[-0.61, 1], [0.41, -1]]) L.push(part(new THREE.CircleGeometry(rayon(z) - 0.01, 20), z < 0 ? noir : fonce, { p: [0, AXE, z + s * 0.004], r: [0, s > 0 ? 0 : PI, 0] })); // cloisons
    for (const s of [-1, 1]) L.push(part(new THREE.CapsuleGeometry(0.055, 0.98, 2, 6), blanc, { p: [s * Math.sin(O / 2) * 0.68, AXE + Math.cos(O / 2) * 0.68, -0.1], r: [PI / 2, 0, 0] })); // rebords
    L.push(part(new THREE.TorusGeometry(0.665, 0.05, 4, 10, O), blanc, { p: [0, AXE, -0.62], r: [0, 0, PI / 2 - O / 2] }), part(new THREE.TorusGeometry(0.665, 0.05, 4, 10, O), blanc, { p: [0, AXE, 0.42], r: [0, 0, PI / 2 - O / 2] }));
    L.push(part(boite(0.66, 0.16, 0.56), '#8a4b34', { p: [0, 0.88, -0.22] }), part(boite(0.66, 0.62, 0.13), '#8a4b34', { p: [0, 1.14, -0.56], r: [-0.12, 0, 0] })); // siège
    // Pare-brise bas, volant
    L.push(part(new THREE.CylinderGeometry(0.52, 0.6, 0.26, 14, 1, true, -0.9, 1.8), '#bfe3f2', { p: [0, 1.72, 0.18], r: [-0.18, 0, 0] }));
    L.push(part(new THREE.TorusGeometry(0.19, 0.035, 4, 12), noir, { p: [0, 1.36, 0.3], r: [-0.65, 0, 0] }), part(tube(0.03, 0.34, 6), gris, { p: [0, 1.26, 0.42], r: [0.92, 0, 0] }));
    // Gros yeux en guise de phares, et sourire
    for (const s of [-1, 1]) L.push(part(boule(0.23), '#ffffff', { p: [s * 0.3, 1.52, 0.86] }), part(boule(0.115, 8, 6), noir, { p: [s * 0.27, 1.57, 1.03] }), part(boule(0.04, 5, 4), '#ffffff', { p: [s * 0.23, 1.63, 1.12] }), part(new THREE.TorusGeometry(0.225, 0.04, 4, 11), fonce, { p: [s * 0.3, 1.5, 0.84], r: [0.15, 0, 0] }));
    L.push(part(new THREE.TorusGeometry(0.3, 0.035, 4, 10, PI * 0.8), noir, { p: [0, 1.04, 1.4], r: [-0.25, 0, PI * 1.1] }));
    // Hublots, ailerons, tuyère
    for (const s of [-1, 1]) L.push(part(new THREE.TorusGeometry(0.15, 0.045, 4, 10), blanc, { p: [s * 0.665, 1.06, -0.9 + 0.02], r: [0, PI / 2, 0] }), part(new THREE.CircleGeometry(0.14, 12), '#8fd3ee', { p: [s * 0.672, 1.06, -0.88], r: [0, s * PI / 2, 0] }));
   const aile = () => new THREE.ExtrudeGeometry(new THREE.Shape([V2(-0.52, 0), V2(0.2, 0), V2(-0.42, 0.72), V2(-0.86, 0.78)]), { depth: 0.09, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }).translate(0, 0, -0.045);
    for (const a of [0, 1.95, -1.95]) { const g = aile().rotateY(-PI / 2).translate(0, 0.52, -0.88).rotateZ(a); L.push(part(g, a ? rouge : blanc, { p: [0, AXE, 0] })); }
    L.push(part(new THREE.CylinderGeometry(0.3, 0.44, 0.34, 12, 1, true), gris, { p: [0, AXE, -1.52], r: [PI / 2, 0, 0] }), part(new THREE.CylinderGeometry(0.42, 0.28, 0.33, 12, 1, true).scale(-1, 1, 1), noir, { p: [0, AXE, -1.52], r: [-PI / 2, 0, 0] }), part(new THREE.CircleGeometry(0.3, 14), '#ff9a3c', { p: [0, AXE, -1.4], r: [0, PI, 0] }));
    // Châssis et essieux
    L.push(part(boite(0.62, 0.12, 2.1), gris, { p: [0, 0.5, 0] }), part(tube(0.06, 1.62, 8), gris, { p: [0, 0.42, 0.95], r: [0, 0, PI / 2] }), part(tube(0.07, 1.7, 8), gris, { p: [0, 0.52, -0.92], r: [0, 0, PI / 2] }), part(boite(1.1, 0.14, 0.16), blanc, { p: [0, 0.56, 1.42] }));
    return L;
  },
};
