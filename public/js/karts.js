// Karts du plateau (Roquettes) : modèle, roues, flamme, conducteur assis et caméra derrière. Les mini-jeux restent à pied.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { KARTS, MAPS_KART, kartJoueur } from '/shared/karts.js';
import { part, merge, toon } from './geo.js';

const { PI, sin, cos, abs, min, max, exp, hypot, atan2 } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), damp = (k, dt) => 1 - exp(-k * dt), borne = (x, a, b) => max(a, min(b, x)), tour = (a) => atan2(sin(a), cos(a));
const FICHES = Object.fromEntries((await Promise.all(KARTS.map(({ id }) => import(`./karts/${id}.js`).then((m) => [id, m.default])))));
export const enKart = (map) => MAPS_KART.has(map);

// Une seule matière pour tous les karts ; formes gardées par modèle et par couleur.
const matiere = toon({ vertexColors: true, roughness: 0.42, side: THREE.DoubleSide }), feu = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), formes = new Map();
const garde = (cle, f) => { if (!formes.has(cle)) formes.set(cle, f()); return formes.get(cle); };
function roue(r, l) {
  const L = [part(new THREE.TorusGeometry(r * 0.72, r * 0.3, 6, 14).scale(1, 1, l / (r * 0.6)), '#26272e', { r: [0, PI / 2, 0] }), part(new THREE.CylinderGeometry(r * 0.52, r * 0.52, l * 0.72, 10), '#f3eee2', { r: [0, 0, PI / 2] }), part(new THREE.CylinderGeometry(r * 0.16, r * 0.16, l * 0.95, 6), '#e2382f', { r: [0, 0, PI / 2] })];
  for (let i = 0; i < 5; i++) L.push(part(new THREE.BoxGeometry(l * 0.8, r * 0.2, r * 0.1), '#8d92a3', { p: [0, cos(i * PI * 0.4) * r * 0.33, sin(i * PI * 0.4) * r * 0.33], r: [i * PI * 0.4, 0, 0] })); return merge(L);
}
const flamme = () => merge([part(new THREE.ConeGeometry(0.3, 1.1, 12, 1, true).translate(0, 0.55, 0), '#ff6a1a', { r: [-PI / 2, 0, 0] }), part(new THREE.ConeGeometry(0.18, 0.75, 10, 1, true).translate(0, 0.37, 0), '#ffe08a', { r: [-PI / 2, 0, 0] })]);

// Pose du conducteur. membres : ceux du personnage ; k : état du kart.
function assis(F, k) {
  return ({ body, head, aL, aR, lL, lR }) => {
    const [h, z] = F.assise, v = k.volant * 0.35, s = sin(k.t * 7), j = k.humeur; body.position.set(0, h - lL.position.y, z); body.rotation.set(-0.1 + k.elan * 0.5, 0, -k.volant * 0.12);
    lL.rotation.set(-1.42, 0, -0.1); lR.rotation.set(-1.42, 0, 0.1);
    if (j === 'joie') { aL.rotation.set(-0.3, 0, -2.55 + s * 0.25); aR.rotation.set(-0.3, 0, 2.55 + s * 0.25); body.position.y += abs(sin(k.t * 6)) * 0.07; head.rotation.set(-0.2, 0, s * 0.12); }
    else if (j === 'mal') { aL.rotation.set(-0.7, 0, 0.1); aR.rotation.set(-0.7, 0, -0.1); body.rotation.x += 0.28; head.rotation.set(0.42, s * 0.08, 0); }
    else { aL.rotation.set(-1.08 - v, 0, 0.22); aR.rotation.set(-1.08 + v, 0, -0.22); head.rotation.set(0.06 - k.elan * 0.3, k.volant * 0.45, 0); }
  };
}

export function creerKart(id, couleur) {
  id = kartJoueur(id); const F = FICHES[id], g = new THREE.Group(), caisse = new THREE.Group(); g.name = 'kart'; g.add(caisse);
  const mesh = (geo, m = matiere, ombre = true) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = ombre; o.userData.partage = true; return o; };
  caisse.add(mesh(garde(`${id}:${couleur}`, () => merge(F.corps(COLORS[couleur % 8])))));
  const roues = F.roues.map(([x, z, r, l], i) => { const pivot = new THREE.Group(), o = mesh(garde(`roue:${r}:${l}`, () => roue(r, l))); pivot.position.set(x, r, z); pivot.add(o); g.add(pivot); return { pivot, o, r, dir: i < 2 }; });
  const f = mesh(garde('flamme', flamme), feu, false); f.position.set(...F.tuyere); f.rotation.y = 0; f.visible = false; caisse.add(f);
  const k = { id, g, F, t: Math.random() * 9, vite: 0, elan: 0, volant: 0, pente: 0, cap: null, humeur: null, pose: null, haut: F.haut ?? 0.75 }; k.pose = assis(F, k);
  // vite : unités par seconde ; pente : inclinaison du sol ; vire : vitesse de rotation
  k.avance = (dt, vite, vire, pente, air) => {
    k.t += dt; const acc = borne((vite - k.vite) / max(dt, 0.004) * 0.0011, -0.16, 0.16); k.vite += (vite - k.vite) * damp(10, dt); k.elan += (-acc - k.elan) * damp(8, dt); k.volant += (borne(-vire * 0.22, -1, 1) - k.volant) * damp(9, dt); k.pente += (pente - k.pente) * damp(9, dt);
    const roule = borne(k.vite / 20, 0, 1), tremble = sin(k.t * 38) * (0.008 + roule * 0.014); g.rotation.x = -k.pente; caisse.position.y = tremble; caisse.rotation.set(k.elan, 0, borne(-k.volant * roule * 0.13, -0.13, 0.13));
    for (const r of roues) { r.o.rotation.x += k.vite * dt / r.r; if (r.dir) r.pivot.rotation.y = -k.volant * 0.5; }
    f.visible = roule > 0.08; if (f.visible) f.scale.set(0.7 + roule * 0.35, 0.7 + roule * 0.35, roule * (1 + sin(k.t * 47) * 0.18 + sin(k.t * 31) * 0.12)); void air;
  };
  return k;
}
// Places de plusieurs karts sur une même case : le premier dessus, les autres à côté puis derrière. cap : sens de la route.
const PLACES = [[0, 0], [1.95, -0.4], [-1.95, -0.4], [0, -3.7], [1.95, -4.1], [-1.95, -4.1], [0, -7.4], [1.95, -7.8]];
export function place(n, rang, cap) { const [x, z] = PLACES[rang % 8]; return V(n.x + cos(cap) * x + sin(cap) * z, n.y + 0.03, n.z - sin(cap) * x + cos(cap) * z); }
// Sens de la route au départ d'une case.
export function capCase(nodes, n) {
  if (n.cap !== undefined) return n.cap; const t = n.trajets?.[n.next?.[0]]; if (!t) return n.cap = 0; let j = 1; while (j < t.length - 1 && hypot(t[j][0] - t[0][0], t[j][2] - t[0][2]) < 4) j++; return n.cap = atan2(t[j][0] - t[0][0], t[j][2] - t[0][2]);
}
// Point du trajet à la distance d : { p, i }.
export function surTrajet(pts, cumul, d, out = V()) { d = borne(d, 0, cumul.at(-1)); let i = 1; while (i < pts.length - 1 && cumul[i] < d) i++; return out.lerpVectors(pts[i - 1], pts[i], (d - cumul[i - 1]) / (cumul[i] - cumul[i - 1] || 1)); }
export { tour };
