// Personnages sculptés dans Blender. Mêmes pivots que people.js ; les mouvements sont dans gestes.js, les articulations dans os.js.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { allure } from '/shared/personnages.js';
import { loadPack } from './paquet.js';
import { connu, membresPerso } from './perso.js';
import { animer } from './gestes.js';

const LOOKS = [
  { skin: '#f0c09a', hair: '#6b3d24', cut: 'court', eye: '#3f78b5' }, { skin: '#8a5a3c', hair: '#1d1616', cut: 'afro', eye: '#7a4a2a' },
  { skin: '#f6d2b3', hair: '#d9a441', cut: 'long', eye: '#3f9a7a' }, { skin: '#c98d62', hair: '#2a1c18', cut: 'chignon', eye: '#7a4a2a' },
  { skin: '#5f3d2b', hair: '#120e0e', cut: 'court', eye: '#6a4326' }, { skin: '#f3c7a5', hair: '#b5482a', cut: 'long', eye: '#4c8f5a' },
  { skin: '#e0ac80', hair: '#20242e', cut: 'pics', eye: '#5a3a28' }, { skin: '#fadcc6', hair: '#6a4b8a', cut: 'chignon', eye: '#6f5bb8' },
];
// Hauteur des plis (coude, genou), des bouts (poignet, cheville) dans chaque membre, et de la taille.
const MESURES = { bras: { pli: -0.235, bout: -0.385, large: 0.09 }, jambe: { pli: -0.215, bout: -0.42, large: 0.09, long: 0.52 }, taille: 0.62 };
const HAIR = ['court', 'afro', 'long', 'chignon', 'pics'], cache = new Map(), vert = new THREE.Color(); let parts = null;
export const loadHumans = async () => { parts ??= Object.fromEntries((await loadPack('humain')).map((p) => [p.name, p.geo])); };
export const ready = () => !!parts;

const mat = (color, rough, rim = 0.3, seul = false) => {
  const key = color + rough; if (!seul && cache.has(key)) return cache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough }); m.onBeforeCompile = (s) => { // teinte peinte et liseré de lumière qui détache la silhouette
    s.vertexShader = `attribute vec3 teinte; varying vec3 vT;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vT = teinte * teinte * 2.;');
    s.fragmentShader = `varying vec3 vT;\n${s.fragmentShader}`.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= vT;').replace('#include <opaque_fragment>', `outgoingLight += diffuseColor.rgb * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.) * ${rim.toFixed(2)} * (.4 + .6 * normal.y) * vec3(.9, .95, 1.3) * 2.;\n#include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => `humain${rim}`; if (!seul) cache.set(key, m); return m;
};
export function makeHuman(color, perso = null) {
  const look = LOOKS[allure(perso, color)], shirt = COLORS[color % 8], pants = ['#2f3c6e', '#3a3350', '#2c4a5e', '#3b3768'][color % 4], root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const colorOf = { skin: [look.skin, 0.55, 0.35], shirt: [shirt, 0.78, 0.5], capuche: [shirt, 0.78, 0.5], poche: [shirt, 0.78, 0.5], pants: [pants, 0.85, 0.5], shoe: ['#e9e2d6', 0.6, 0.3], fixe: ['#ffffff', 0.32, 0.1], iris: [look.eye, 0.25, 0.1], sourcils: [look.hair, 0.6, 0.2] };
  const fill = (g, group) => { for (const [n, geo] of Object.entries(parts)) { const [a, k] = n.split('.'); if (a !== group || (HAIR.includes(k) && k !== look.cut)) continue; const m = new THREE.Mesh(geo, mat(...(colorOf[k] ?? [look.hair, 0.5, 0.45]))); m.name = k; m.castShadow = m.receiveShadow = true; m.userData.partage = true; g.add(m); } return g; };
  const limb = (group, x, y, flip) => { const g = new THREE.Group(), i = fill(new THREE.Group(), group); if (flip) i.scale.x = -1; g.position.set(x, y, 0); g.add(i); body.add(g); return g; };
  const ami = connu(perso) ? membresPerso(perso, color, body) : null, base = () => { const torse = fill(new THREE.Group(), 'corps'); body.add(torse); const head = fill(new THREE.Group(), 'tete'); head.position.y = 1.42; body.add(head); return { torse, head, aL: limb('bras', -0.3, 1, false), aR: limb('bras', 0.3, 1, true), lL: limb('jambe', -0.125, 0.52, true), lR: limb('jambe', 0.125, 0.52, false) }; };
  const { torse, head, aL, aR, lL, lR } = ami ?? base(), ecart = ami?.ecart ?? 0.3, [vt, vy] = ami?.ventre ?? [1, 0.72]; let ventre = null, peau = null, bras = 0;
  const membres = { body, torse, head, aL, aR, lL, lR }, vie = animer(root, membres, ami?.mesures ?? MESURES, ami, color % 8);
  return { root, membres, get demarche() { return !!ami?.mesures.demarche; }, // lue à chaque usage : elle peut changer en cours de route
    mimique: ami?.mimique ?? null, casque: ami?.casque ?? null,
    // Ventre plus ou moins rond, de 0 à 1 et au-delà.
    gros(k) {
      if (!ventre && k > 0) { const g = new THREE.SphereGeometry(0.3, 28, 20); g.setAttribute('teinte', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(Math.SQRT1_2), 3)); ventre = new THREE.Mesh(g, mat(ami?.maillot ?? shirt, 0.78, 0.5)); ventre.castShadow = ventre.receiveShadow = true; body.add(ventre); }
      torse.scale.set(1 + k * 0.4, 1 + k * 0.05, 1 + k * 0.4); torse.position.y = -k * 0.03; bras = k * 0.13; aL.position.x = -ecart - bras; aR.position.x = ecart + bras;
      if (ventre) { ventre.visible = k > 0.02; ventre.scale.set(0.75 + k * 1.1, 0.7 + k * 0.85, 0.7 + k * 1.15).multiplyScalar(vt); ventre.position.set(0, vy - k * 0.02, 0.03 + k * 0.12); }
    },
    // Teint changé (malade, rouge d'effort) : k de 0 à 1.
    teint(c, k) { if (ami) return ami.teint(c, k); peau ??= (() => { const m = mat(look.skin, 0.55, 0.35, true); root.traverse((o) => { if (o.isMesh && o.name === 'skin') o.material = m; }); return m; })(); peau.color.set(look.skin).lerp(vert.set(c), k); },
    regleDemarche: vie.regleDemarche, get marcheur() { return vie.marcheur; }, update: vie.update,
  };
}
