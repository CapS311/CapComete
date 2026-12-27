// Arène de Gaz à tous les étages : le toit de la tour Eiffel au-dessus de Paris (blender/paris.py ; Poséidon et la bombe : blender/prout.py).
// Le serveur donne le moment et l'heure ; toutes les scènes en découlent : arrivée, repas, prouts un par un, kill cam, victoire.
import { avec } from '../brume/capture.js';
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { PROUT as K, REPAS, DIGESTION, PROUTS, KILLCAM, VICTOIRE, touche, poussee, souffle, palier } from '/shared/prout.js';
import { loadPack, packMaterials, packMeshes, uN } from '../brume/paquet.js';
import { effets, V, C, borne, doux, hasard, GAZ, ECUME } from './prout/effets.js';
import { matieresParis } from './prout/matieres.js';
import { ville, BAIN, SOLEIL } from './prout/ville.js';
import { ecran } from './prout/ecran.js';
import { sons, prout, musique, silence } from './prout/sons.js';
import { outils } from './prout/scene.js';
import { GAGS } from './prout/gags.js';
import { FINALS, UNIVERS } from './prout/finals.js';

const SOL = K.SOL, S = V(0, 0, -3.6), TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k, OEIL = [0, 6.5, 7.8], VISE = [0, 0.55, -6.2];
// Kill cam petite, grande, énorme ou de record : début de chaque plan, en secondes. POS : début de la fin tirée au sort ; la bombe est réservée aux deux plus grosses.
const PLANS = [{ GROS: 1.3, BOMBE: 3.4, CHAMPI: 3.4, CALME: 3.4, PROUT: 3.4, LARGE: 4.6, POS: 4.6, MORTS: 8.7 }, { GROS: 1.4, BOMBE: 4.2, CHAMPI: 4.2, CALME: 4.2, PROUT: 6, LARGE: 7.2, POS: 9.4, MORTS: 15.2 }, { GROS: 1.5, BOMBE: 4.7, CHAMPI: 7, CALME: 9.3, PROUT: 11.4, LARGE: 12.7, POS: 15.4, MORTS: 22.7 }, { GROS: 1.5, BOMBE: 4.7, CHAMPI: 7, CALME: 9.3, PROUT: 11.4, LARGE: 12.7, POS: 15.4, MORTS: 33.4 }];
const plans = ([k, v]) => { const q = PLANS[k]; return { ...q, taille: k, ...(k === 2 && v === 0 ? { POS2: 17.1, POS3: 18.4, ESPACE: 20.4 } : { POS2: q.POS, POS3: q.POS, ESPACE: q.MORTS }) }; }, RASE = [0, 125, 999, 999], ETIQUETTES = ['PETITE KILL CAM', 'GRANDE KILL CAM', 'ÉNORME KILL CAM', 'KILL CAM DU RECORD'];
const CHOC = { impact: [0.9, 0.2], ecroule: [0.6, 0], nucleaire: [1.4, 0.7], canon: [1, 0.5], tonnerre: [0.5, 0.35], tombe: [0.25, 0], piano: [0.6, 0], laser: [0.3, 0.12], quilles: [0.5, 0], pop: [0.12, 0] }; // secousse et éclair qui vont avec certains bruits
const NUKE = V(42, SOL, -122), PLACES = [[-3.3, -2.3], [3.4, -2.5], [-2.4, -0.7], [2.5, -0.6], [-5.1, -4.7], [5.1, -4.8], [0.1, -0.5]];
let pack = null, decor = null;
export const loadProut = async () => { if (pack) return; const [paris, ...reste] = await Promise.all(['paris', 'prout', 'gags'].map((n) => loadPack(n))), refaits = new Set(paris.map((p) => p.name)); pack = [...paris, ...reste.flat().filter((p) => !refaits.has(p.name))]; };
export const proutReady = () => !!pack;

// Ambiances : ciel, lumière et couleur de l'image.
const amb = (top, low, fog, sun, sunI, sky, ground, hemi, teinte, nuit) => ({ top: C(top), low: C(low), fog: C(fog), sun: C(sun), sunI, sky: C(sky), ground: C(ground), hemi, teinte: new THREE.Color(...teinte), nuit });
const AMB = {
  jour: amb('#1f7fe8', '#cfe8fa', '#c4def2', '#ffe8c4', 4.1, '#dbe9ff', '#b8a890', 1.9, [1, 1, 1], 0),
  pale: amb('#7fb3a0', '#e6eeb0', '#d9e6b8', '#fff2c0', 2.7, '#eef6d0', '#c0b070', 1.9, [1, 1, 0.94], 0.05),
  rouge: amb('#3a1440', '#ff7a4a', '#c4604c', '#ffb48a', 2.4, '#ffb0a0', '#803a50', 1.5, [1.03, 0.92, 0.9], 0.3),
  feu: amb('#6a2a3a', '#ffb45a', '#f0a060', '#ffd08a', 3.4, '#ffd0a0', '#a05a40', 1.9, [1.05, 0.97, 0.88], 0.1),
  vert: amb('#3d6a6a', '#dce88a', '#c0cc7c', '#fff6b4', 2.7, '#e0f0b0', '#7a7a3a', 1.8, [1, 1.02, 0.9], 0.2),
  orage: amb('#10203f', '#4f9a9a', '#4a8088', '#bfe8ff', 2.4, '#9fd4e4', '#3a5a5a', 1.6, [0.93, 1.02, 1.04], 0.35),
  vide: amb('#04030f', '#0a0820', '#05040f', '#fff4e0', 3.6, '#8a90d0', '#2a2050', 0.9, [1, 1, 1], 0),
  toxique: amb('#5a7a2a', '#f4d86a', '#d4d068', '#fff0a0', 2.7, '#eef0a0', '#7a8a3a', 1.9, [1, 1.02, 0.88], 0.08),
};

function build(renderer) { // tout ce qui se construit une seule fois
  const root = new THREE.Group(), M = { ...packMaterials(renderer), ...matieresParis(renderer) }, uT = { value: 0 };
  const model = (n, ombre = false) => { const g = packMeshes(pack.filter((p) => p.name === n), M); g.traverse((o) => { if (!o.isMesh) return; o.castShadow = ombre && o.castShadow; o.receiveShadow = ombre && o.receiveShadow; o.userData.partage = true; }); return g; };
  const tour = new THREE.Group(); tour.position.y = SOL; for (const n of ['tour', 'toit', 'mat']) { const g = model(n, n !== 'tour'); g.position.y = -SOL; if (n === 'mat') g.position.z = -6.4; tour.add(g); } root.add(tour);
  const paris = ville(root, pack, M, model, uT), E = effets(root, uT);
  const bombe = model('bombe'); root.add(bombe);
  // Poséidon : buste, tête et bras articulés.
  const pos = new THREE.Group(), tete = new THREE.Group(), yeux = model('pos_yeux'), croix = model('pos_croix'); tete.add(model('pos_tete'), yeux, croix); tete.position.set(0, 9.6, 0.2); pos.add(model('pos_torse'), tete);
  const bras = [1, -1].map((c) => { const g = new THREE.Group(), i = model('pos_bras'); i.scale.x = c; g.position.set(c * 4.7, 7.4, 0); g.add(i); pos.add(g); return g; }), trident = model('trident'); trident.position.set(0, -8.6, 0.3); trident.rotation.x = Math.PI / 2; bras[0].add(trident); pos.scale.setScalar(3.1); root.add(pos);
  const peau = pos.children.concat(tete.children, bras.flatMap((b) => b.children)).flatMap((g) => g.children || []).filter((o) => o.isMesh); // teint de Poséidon : matière à lui
  const mp = M.uni.clone(); mp.onBeforeCompile = M.uni.onBeforeCompile; mp.customProgramCacheKey = M.uni.customProgramCacheKey; for (const o of peau) if (o.material === M.uni) o.material = mp;
  // L'espace : la Terre et la Lune, inquiètes, loin du reste du décor.
  const espace = new THREE.Group(); espace.position.set(1500, 0, 0); root.add(espace); const terre = new THREE.Group(), lune = new THREE.Group(); espace.add(terre, lune);
  terre.add(new THREE.Mesh(new THREE.SphereGeometry(10, 64, 48), new THREE.ShaderMaterial({ fog: false, uniforms: { mer: { value: C('#2f8ff0') }, sol: { value: C('#6fd05a') }, sable: { value: C('#f0dc9a') } }, vertexShader: 'varying vec3 p, n; void main(){ p = position / 10.; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 mer, sol, sable; varying vec3 p, n; void main(){ float k = sin(p.x * 3.1 + 1.) + sin(p.y * 4.3 + p.x * 2.) + sin(p.z * 3.7 + 2.) + .5 * sin(p.x * 9. + p.y * 7.) + .4 * sin(p.z * 11. - p.y * 5.); vec3 c = mix(mer, sable, smoothstep(.62, .68, k)); c = mix(c, sol, smoothstep(.8, .86, k)); c = mix(c, vec3(1.), smoothstep(.86, .9, abs(p.y))); float w = sin(p.x * 7. + p.y * 13.) + sin(p.z * 9. - p.y * 11.) + sin(p.x * 4. + p.z * 5.); c = mix(c, vec3(1.), smoothstep(1.5, 1.7, w) * .9);
      float l = max(0., dot(n, normalize(vec3(.4, .6, .8)))); gl_FragColor = vec4(c * (.22 + l * .95) + vec3(.3, .6, 1.) * pow(1. - abs(n.z), 3.) * .5, 1.); }` })));
  lune.add(new THREE.Mesh(new THREE.SphereGeometry(2.6, 36, 24), new THREE.MeshStandardMaterial({ color: '#e8e2d4', roughness: 0.9, fog: false })));
  const blanc = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), noir = new THREE.MeshBasicMaterial({ color: '#2b2140', fog: false }), rond = new THREE.SphereGeometry(1, 20, 14);
  for (const [g, r, z] of [[terre, 1.5, 9.2], [lune, 0.52, 2.3]]) for (const s of [-1, 1]) { const o = new THREE.Mesh(rond, blanc), i = new THREE.Mesh(rond, noir); o.scale.set(r, r * 1.2, r * 0.5); o.position.set(s * r * 1.35, r * 1.1, z); i.scale.setScalar(r * 0.4); i.position.set(s * r * 1.25, r * 1.1, z + r * 0.35); g.add(o, i); }
  for (const [g, r, y, z] of [[terre, 0.95, -1.9, 9.6], [lune, 0.34, -0.5, 2.5]]) { const b = new THREE.Mesh(rond, noir); b.scale.set(r, r * 1.2, r * 0.4); b.position.set(0, y, z); g.add(b); }
  espace.add(new THREE.Mesh(new THREE.SphereGeometry(230, 24, 16), new THREE.MeshBasicMaterial({ color: '#0a0724', side: THREE.BackSide, fog: false }))); const pts = new Float32Array(900 * 3); for (let i = 0; i < 900; i++) { const u = hasard(i) * 2 - 1, a = hasard(i + 1000) * TAU, l = Math.sqrt(1 - u * u); pts.set([Math.cos(a) * l * 170, u * 170, Math.sin(a) * l * 170], i * 3); } const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(pts, 3)); espace.add(new THREE.Points(eg, new THREE.PointsMaterial({ color: '#fff8e0', size: 2.4, sizeAttenuation: false, fog: false })));
  const ames = Array.from({ length: 7 }, () => { const g = model('fantome'); root.add(g); return g; }), places = Array.from({ length: 8 }, () => { const g = new THREE.Group(), t = model('tabouret', true), n = model('table', true), p = model('pile', true); n.position.z = 1.12; n.scale.setScalar(0.8); p.position.set(0, 0.45, 1.12); p.scale.setScalar(0.36); g.add(t, n, p); root.add(g); return { g, p }; });
  const lot = (l) => l.map((n) => { const g = model(n); root.add(g); return g; }), debris = lot(Array.from({ length: 9 }, () => 'burger0')), epaves = lot(Array.from({ length: 14 }, (_, i) => `imm${i % 4}`));
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, uT, model, tour, paris, E, bombe, pos, tete, yeux, croix, bras, trident, mp, espace, terre, lune, ames, places, debris, epaves, G: outils({ E, model, root, S, SOL, epaves }) };
}

// ---------- Poses des personnages : m contient corps, tête, bras et jambes ----------
const POSES = {
  debout: () => {},
  assis: (T, k) => (m) => { // k : temps depuis la dernière bouchée
    const c = Math.max(0, 1 - k / 0.13), w = Math.sin(T * 3) * 0.02; m.body.position.y = 0.05; m.body.rotation.set(0.06 + c * 0.1, 0, 0); m.body.scale.set(1 + c * 0.05, 1 - c * 0.05, 1 + c * 0.05); m.lL.rotation.set(-1.45, 0, -0.14); m.lR.rotation.set(-1.45, 0, 0.14); m.aL.rotation.set(-1.92 - c * 0.2 + w, 0, 0.62); m.aR.rotation.set(-1.92 - c * 0.2 + w, 0, -0.62); m.head.rotation.set(c * 0.34 - 0.06, 0, Math.sin(T * 5) * 0.03);
  },
  hoquet: (T, k) => (m) => { m.lL.rotation.set(-1.45, 0, -0.14); m.lR.rotation.set(-1.45, 0, 0.14); m.body.position.y = 0.05 + Math.max(0, Math.sin(k * 16)) * 0.14; m.aL.rotation.set(-0.7, 0, -0.9); m.aR.rotation.set(-0.7, 0, 0.9); m.head.rotation.set(-0.4, 0, Math.sin(k * 30) * 0.12); },
  repu: (T, i) => (m) => { m.lL.rotation.set(-1.4, 0, -0.3); m.lR.rotation.set(-1.4, 0, 0.3); m.body.position.y = 0.05; m.body.rotation.set(-0.16, 0, Math.sin(T * 7 + i) * 0.05); m.aL.rotation.set(-0.75, 0, 0.5); m.aR.rotation.set(-0.75, 0, -0.5); m.head.rotation.set(0.25, 0, Math.sin(T * 9 + i) * 0.14); m.body.scale.setScalar(1 + Math.sin(T * 11 + i) * 0.02); },
  effort: (T, k) => (m) => { const v = Math.sin(T * 62) * 0.028 * k; m.body.position.set(v, -0.15 * k, 0); m.body.rotation.set(0.52 * k, 0, v); m.body.scale.set(1 + 0.07 * k, 1 - 0.08 * k, 1 + 0.07 * k); m.lL.rotation.set(-0.62 * k, 0, -0.32 * k); m.lR.rotation.set(-0.62 * k, 0, 0.32 * k); m.aL.rotation.set(-1.0 * k, 0, 0.75 * k); m.aR.rotation.set(-1.0 * k, 0, -0.75 * k); m.head.rotation.set(-0.5 * k, 0, v * 3); },
  vole: (T) => (m) => { m.body.rotation.set(0.75 + Math.sin(T * 40) * 0.06, 0, Math.sin(T * 23) * 0.12); m.aL.rotation.set(-2.6 + Math.sin(T * 26) * 0.4, 0, -0.5); m.aR.rotation.set(-2.6 - Math.sin(T * 29) * 0.4, 0, 0.5); m.lL.rotation.set(0.7 + Math.sin(T * 31) * 0.5, 0, -0.3); m.lR.rotation.set(0.7 - Math.sin(T * 31) * 0.5, 0, 0.3); m.head.rotation.set(-0.7, 0, 0); },
  soulage: (T) => (m) => { m.body.position.y = Math.abs(Math.sin(T * 5)) * 0.06; m.aL.rotation.set(0, 0, -2.5 + Math.sin(T * 10) * 0.15); m.aR.rotation.set(0, 0, 2.5 - Math.sin(T * 10) * 0.15); m.head.rotation.set(-0.16, 0, 0); },
  nez: (T, i, k = 1) => (m) => { m.body.rotation.set(-0.16 * k, 0, Math.sin(T * 3 + i) * 0.04); m.aR.rotation.set(-2.15, 0, -0.62); m.aL.rotation.set(-1.7, 0, -0.35 + Math.sin(T * 17 + i) * 0.55); m.head.rotation.set(-0.12, Math.sin(T * 4 + i) * 0.16, 0); },
  souffle: (T, i) => (m) => { m.body.rotation.set(-0.45, 0, Math.sin(T * 19 + i) * 0.08); m.aL.rotation.set(-1.2 + Math.sin(T * 27 + i) * 0.2, 0, -1.1); m.aR.rotation.set(-1.2 - Math.sin(T * 25 + i) * 0.2, 0, 1.1); m.lL.rotation.set(-0.5, 0, 0); m.lR.rotation.set(0.25, 0, 0); m.head.rotation.set(-0.3, 0, Math.sin(T * 31 + i) * 0.07); },
  peur: (T, i) => (m) => { const v = Math.sin(T * 47 + i) * 0.02; m.body.position.x = v; m.aL.rotation.set(-2.2, 0, 0.35 + v * 3); m.aR.rotation.set(-2.2, 0, -0.35 + v * 3); m.lL.rotation.z = 0.08; m.lR.rotation.z = -0.08; m.head.rotation.set(0.12, 0, v * 4); },
  honte: (T, k) => (m) => { m.body.rotation.set(0.2 * k, 0, 0); m.body.position.y = -0.04 * k; m.aL.rotation.set(-0.55 * k, 0, 0.42 * k); m.aR.rotation.set(-0.55 * k, 0, -0.42 * k); m.head.rotation.set(0.42 * k, Math.sin(T * 2.2) * 0.25 * k, 0); m.lR.rotation.set(Math.max(0, Math.sin(T * 5)) * -0.4 * k, 0, 0.1); },
  moque: (T, i) => (m) => { const h = Math.abs(Math.sin(T * 9 + i * 1.7)); m.body.position.y = h * 0.09; m.body.rotation.set(-0.12 + h * 0.3, 0, Math.sin(T * 2 + i) * 0.1); m.body.scale.set(1 + h * 0.03, 1 - h * 0.05, 1 + h * 0.03); m.aR.rotation.set(-1.55 + Math.sin(T * 13 + i) * 0.1, 0, 0.12); m.aL.rotation.set(-0.85, 0, 0.6); m.head.rotation.set(-0.3 + h * 0.3, 0, Math.sin(T * 3 + i) * 0.12); },
  roule: (T, i) => (m) => { m.lL.rotation.set(-0.9 + Math.sin(T * 17 + i) * 0.7, 0, -0.2); m.lR.rotation.set(-0.9 - Math.sin(T * 17 + i) * 0.7, 0, 0.2); m.aL.rotation.set(-0.95, 0, 0.6); m.aR.rotation.set(-0.95, 0, -0.6); m.body.rotation.set(0, Math.sin(T * 6 + i) * 0.55, 0); m.head.rotation.set(-0.15 + Math.abs(Math.sin(T * 9)) * 0.25, 0, 0); },
  regarde: (T, i, k = 1) => (m) => { m.head.rotation.set(-0.62 * k, 0, 0); m.body.rotation.x = -0.12 * k; m.aR.rotation.set(-2.5 * k, 0, 0.1); },
  fusee: (T) => (m) => { const v = Math.sin(T * 70) * 0.03; m.body.rotation.set(0, 0, v); m.aL.rotation.set(-3.05, 0, 0.12 + v); m.aR.rotation.set(-3.05, 0, -0.12 + v); m.lL.rotation.set(0.12, 0, -0.06); m.lR.rotation.set(0.12, 0, 0.06); m.head.rotation.set(-0.35, 0, 0); },
  tournis: (T) => (m) => { m.body.rotation.set(Math.sin(T * 5) * 0.16, 0, Math.cos(T * 5) * 0.2); m.head.rotation.set(Math.cos(T * 5) * 0.2, 0, Math.sin(T * 5) * 0.3); m.aL.rotation.set(-0.3, 0, -0.5); m.aR.rotation.set(-0.3, 0, 0.5); },
  danse: (T, i) => avec('danse', (m) => { const b = Math.sin(T * 9 + i * 0.4), h = Math.abs(b); m.body.position.set(b * 0.06, h * 0.08, 0); m.body.rotation.set(0, b * 0.35, b * 0.1); m.aR.rotation.set(-0.3, 0, b > 0 ? 2.5 : 0.7); m.aL.rotation.set(-0.3, 0, b > 0 ? -0.7 : -2.5); m.lL.rotation.set(b * 0.35, 0, -0.12); m.lR.rotation.set(-b * 0.35, 0, 0.12); m.head.rotation.set(0, 0, -b * 0.2); }),
  applaudit: (T, i) => (m) => { const c = Math.abs(Math.sin(T * 11 + i)); m.body.position.y = c * 0.04; m.aL.rotation.set(-1.5, 0, 0.15 + c * 0.45); m.aR.rotation.set(-1.5, 0, -0.15 - c * 0.45); m.head.rotation.set(-0.1, 0, Math.sin(T * 4 + i) * 0.1); },
  baisse: (T, i) => (m) => { m.body.position.y = -0.22; m.body.rotation.set(0.75, 0, Math.sin(T * 30 + i) * 0.02); m.lL.rotation.set(-1.0, 0, -0.2); m.lR.rotation.set(-1.0, 0, 0.2); m.aL.rotation.set(-2.7, 0, 0.35); m.aR.rotation.set(-2.7, 0, -0.35); m.head.rotation.set(0.3, 0, 0); },
  salue: (T, i) => (m) => { const c = 0.5 + 0.5 * Math.sin(T * 3.4 + i * 0.3); m.body.rotation.set(0.75 * c, 0, 0); m.aR.rotation.set(-0.9 * c, 0, -0.7 * c); m.aL.rotation.set(0.5 * c, 0, -0.4); m.head.rotation.set(0.2 * c, 0, 0); },
  penche: (T, i) => (m) => { m.body.rotation.set(0.55, 0, Math.sin(T * 2 + i) * 0.05); m.aL.rotation.set(-1.1, 0, -0.3); m.aR.rotation.set(-1.1, 0, 0.3); m.head.rotation.set(0.3, Math.sin(T * 3 + i) * 0.2, 0); },
  accroche: (T, i) => (m) => { const v = Math.sin(T * 8 + i); m.aL.rotation.set(-2.95, 0, 0.2); m.aR.rotation.set(-2.95, 0, -0.2); m.body.rotation.set(0.1 + v * 0.1, 0, v * 0.12); m.lL.rotation.set(0.3 + v * 0.3, 0, -0.1); m.lR.rotation.set(0.3 - v * 0.3, 0, 0.1); m.head.rotation.set(-0.3, 0, 0); },
  nageur: (T, i) => (m) => { const v = Math.sin(T * 3 + i); m.body.rotation.set(0.25 + v * 0.1, 0, v * 0.2); m.aL.rotation.set(-0.6 + v * 0.5, 0, -1.3); m.aR.rotation.set(-0.6 - v * 0.5, 0, 1.3); m.lL.rotation.set(v * 0.5, 0, -0.3); m.lR.rotation.set(-v * 0.5, 0, 0.3); m.head.rotation.set(-0.2, 0, -v * 0.2); },
  etoile: () => (m) => { m.aL.rotation.set(0, 0, -1.6); m.aR.rotation.set(0, 0, 1.6); m.lL.rotation.set(0, 0, -0.6); m.lR.rotation.set(0, 0, 0.6); m.head.rotation.set(-0.1, 0, 0); },
  boule: () => (m) => { m.body.rotation.set(0.5, 0, 0); m.lL.rotation.set(-2.0, 0, -0.1); m.lR.rotation.set(-2.0, 0, 0.1); m.aL.rotation.set(-1.5, 0, 0.5); m.aR.rotation.set(-1.5, 0, -0.5); m.head.rotation.set(0.45, 0, 0); },
  planche: (T) => (m) => { const v = Math.sin(T * 30) * 0.03; m.body.rotation.set(1.35, 0, v); m.aL.rotation.set(-3.0, 0, 0.1); m.aR.rotation.set(-3.0, 0, -0.1); m.lL.rotation.set(0.15 + v, 0, -0.08); m.lR.rotation.set(0.15 - v, 0, 0.08); m.head.rotation.set(-1.0, 0, 0); },
  court: (T) => avec('course', (m) => { const v = Math.sin(T * 17); m.body.position.y = Math.abs(v) * 0.08; m.body.rotation.set(0.25, 0, 0); m.lL.rotation.set(v * 1.1, 0, 0); m.lR.rotation.set(-v * 1.1, 0, 0); m.aL.rotation.set(-0.7 - v, 0, -0.3); m.aR.rotation.set(-0.7 + v, 0, 0.3); m.head.rotation.set(-0.15, 0, 0); }),
  marche: (T) => avec('marche', (m) => { const v = Math.sin(T * 7); m.body.rotation.set(0.12, 0, 0); m.lL.rotation.set(v * 0.6, 0, 0); m.lR.rotation.set(-v * 0.6, 0, 0); m.aL.rotation.set(-v * 0.5, 0, -0.1); m.aR.rotation.set(v * 0.5, 0, 0.1); m.head.rotation.set(0.15, 0, 0); }),
  surf: (T) => (m) => { const v = Math.sin(T * 6) * 0.12; m.body.position.y = -0.1; m.body.rotation.set(0.25, 0, v); m.lL.rotation.set(-0.5, 0, -0.35); m.lR.rotation.set(0.3, 0, 0.35); m.aL.rotation.set(-0.2, 0, -1.5 + v); m.aR.rotation.set(-0.2, 0, 1.5 + v); m.head.rotation.set(-0.15, 0, -v); },
  mort: (T, i) => (m) => { const s = Math.max(0, Math.sin(T * 1.7 + i * 2) - 0.93) * 6; m.body.rotation.set(0, 0, 0); m.body.position.y = 0; m.aL.rotation.set(-0.1, 0, -1.5 - hasard(i) * 0.8); m.aR.rotation.set(-0.1, 0, 1.5 + hasard(i + 9) * 0.8); m.lL.rotation.set(-0.15 - s * 0.4, 0, -0.35); m.lR.rotation.set(-0.7 * hasard(i + 3), 0, 0.3); m.head.rotation.set(0, 0, (hasard(i + 5) - 0.5) * 0.9); },
  rire: (T) => (m) => { const h = Math.abs(Math.sin(T * 9.5)), b = Math.sin(T * 0.9) * 0.12; m.body.rotation.set(-0.42 + h * 0.13, 0, b); m.body.position.y = h * 0.07; m.body.scale.set(1 + h * 0.04, 1 - h * 0.05, 1 + h * 0.04); m.lL.rotation.set(-1.5 + Math.sin(T * 13) * 0.35, 0, -0.25); m.lR.rotation.set(-1.5 - Math.sin(T * 13) * 0.35, 0, 0.25); m.aL.rotation.set(-0.95, 0, 0.55); m.aR.rotation.set(-0.95 - Math.max(0, Math.sin(T * 1.3)) * 1.2, 0, -0.5); m.head.rotation.set(-0.42 + h * 0.2, 0, b * 1.5); },
};

export function buildProut(renderer) {
  decor ??= build(renderer); const D = decor, { E, paris } = D, root = new THREE.Group(); root.add(D.root); const A = ecran();
  const ton = { ...AMB.jour, top: C('#fff'), low: C('#fff'), fog: C('#fff'), sun: C('#fff'), sky: C('#fff'), ground: C('#fff'), dir: SOLEIL, near: 165, far: 470, expo: 0.93, env: 0.28, bloom: 0.08 }, effet = { teinte: C('#fff'), bande: 0, eclat: 0, onde: 0 };
  const loc = new Map(), vue = { eye: V(...OEIL), look: V(...VISE), fov: 42, roulis: 0 }, tmp = V(), c1 = C('#fff');
  let monde = null, x = null, vu = null, horloge = 0, arrivee = -1, s = REPAS, t = 0, T = 0, cle = '', file = [], rang = 0, avant = 0, eclat = 0, essai = null, penche = 0, leve = 0, Q = plans([2, 0]), scene = 'jour', sceneVue = '';
  const eclair = (v = 1) => { eclat = Math.max(eclat, v); }, secoue = (v) => { if (monde) monde.shake = Math.max(monde.shake, v); };
  const joueurs = () => x?.p ?? [], place = (pid) => x?.j.findIndex((q) => q[0] === pid) ?? 0, ordre = () => x?.o ?? [], nom = (pid) => monde?.people.get(pid)?.name ?? '', couleur = (pid) => COLORS[monde?.people.get(pid)?.color ?? 0], gagnant = () => ordre().at(-1);
  const siege = (i, n) => { const e = Math.min(1.75, 11.6 / Math.max(1, n - 1)), X = (i - (n - 1) / 2) * e; return V(X, 0, -5.4 + (X / 6) ** 2 * 1.3); };
  const de = (i) => { const a = paris.plan()[i]?.a ?? 0; return V(Math.sin(a), 0, -Math.cos(a)); }; // direction du prout i : vers la ville
  const decibels = (f) => Math.round(12 + 178 * f);
  const gag = (i) => { const l = GAGS[palier(ordre()[i][2])]; return l[(ordre()[i][3] ?? 0) % l.length]; }, finale = () => { const [k, v] = x?.k ?? [2, 0]; return k === 3 ? UNIVERS : FINALS[k][v % FINALS[k].length]; }, record = () => x?.k?.[0] === 3;
  // Bruits et textes d'une animation, à partir de la seconde t0. « >texte » s'affiche en bas, « *titre|sous-titre » en grand.
  const bruits = (l, t0) => l.map(([d, n, ...a]) => [t0 + d, () => { if (n[0] === '>') return A.titre(n.slice(1), '', true); if (n[0] === '*') return A.titre(...n.slice(1).split('|')); if (n === '…') return A.titre('…'); if (n === 'silence') { A.titre(); return silence(); } sons[n](...a); const c = CHOC[n]; if (c) { secoue(c[0]); if (c[1]) eclair(c[1]); } }]);
  // Où se trouve le péteur du prout i, tau secondes après le départ du souffle.
  function envol(i, tau) {
    const F = ordre()[i][2], k = borne(tau / souffle(F)), d = de(i), g = gag(i), p = S.clone(); if (tau <= 0) return p;
    if (g.voie) { const [X, Y, Z] = g.voie(k, tau); return p.set(S.x - d.z * X - d.x * Z, Y, S.z + d.x * X - d.z * Z); }
    const pal = palier(F); if (pal === 0) return p.setY(0.05 * Math.sin(borne(tau / 0.2) * Math.PI)); return pal < 4 ? p : p.addScaledVector(d, -(0.35 + 0.9 * F) * k).setY(Math.sin(k * Math.PI) * (0.18 + 3.4 * F * F));
  }
  // Réaction du spectateur k, a secondes après le début ; L : durée du prout ; q : où est le péteur. Complète r (place, angles, pose, teint...).
  function reagir(nom, k, a, L, q, r) {
    const vers = () => { r.ry = Math.atan2(q.x - r.pos.x, q.z - r.pos.z); }, couche = (e) => { r.rx = -Math.PI / 2 * e; r.pos.y = 0.24 * e; r.mort = e > 0.5; r.pose = r.mort ? POSES.mort(T, k) : POSES.tournis(T); }, vole = (b) => { if (b <= 0) return vers(), (r.pose = POSES.peur(T, k)); const e = Math.min(1, b / 0.9); r.pos.x += Math.sign(r.pos.x || 1) * 1.1 * e; r.pos.y = Math.sin(e * Math.PI) * (2.4 + (k % 3)); r.rx = -Math.PI / 2 - (1 - e) * 9; r.pose = e < 1 ? POSES.vole(T) : POSES.mort(T, k); r.mort = e >= 1; if (e === 1) r.pos.y = 0.24; };
    switch (nom) {
      case 'rire': r.rigole = a > 0.85 + k * 0.06; r.pose = !r.rigole ? POSES.debout() : k % 3 === 1 ? POSES.roule(T, k) : POSES.moque(T, k); if (r.rigole && k % 3 === 1) { const e = doux(1.0, 1.35, a); r.rx = -Math.PI / 2 * e; r.pos.y = 0.26 * e; } break;
      case 'dort': if (a > 1.2) return reagir('rire', k, a, L, q, r); r.rx = -Math.PI / 2; r.pos.y = 0.24; r.pose = POSES.debout(); break;
      case 'moitie': if (a > 0.5 && k % 2 === 0) { r.rigole = true; r.pose = POSES.moque(T, k); } else r.pose = POSES.nez(T, k); break;
      case 'suit': if (a < L) { vers(); r.pose = POSES.regarde(T, k, 0.7); } else r.pose = POSES.nez(T, k); break;
      case 'regarde': r.pose = a < L ? POSES.regarde(T, k) : POSES.nez(T, k); break;
      case 'recule': r.pos.x += Math.sign(r.pos.x || 1) * 1.1 * doux(0, 0.6, a); r.pose = a < L ? POSES.souffle(T, k) : POSES.nez(T, k); break;
      case 'danse': r.pose = POSES.danse(T, k); break; case 'applaudit': r.pose = a < L * 0.4 ? POSES.regarde(T, k, 0.8) : POSES.applaudit(T, k); break; case 'salue': r.pose = POSES.salue(T, k); break;
      case 'saute': r.pos.y = Math.abs(Math.sin(T * 8 + k)) * 0.35 * (a < L + 0.3); r.pose = POSES.peur(T, k); break; case 'peur': vers(); r.pose = POSES.peur(T, k); break; case 'nez': r.pose = POSES.nez(T, k); break; case 'mains': r.pose = POSES.soulage(T + k); break;
      case 'baisse': r.pose = a < L ? POSES.baisse(T, k) : POSES.nez(T, k); break; case 'penche': vers(); r.pose = a < L ? POSES.penche(T, k) : POSES.nez(T, k); break; case 'accroche': r.pose = POSES.accroche(T, k); break;
      case 'quille': vole(a - L * 0.44); break; case 'quilleFin': vole(a - L + 0.1); break; case 'souffle2': vole(a - 1.75); break;
      case 'tourne': r.ry += Math.min(a, L) * 14; r.pose = POSES.tournis(T); break;
      case 'flotte': r.pos.y = (0.9 + Math.sin(T * 2 + k) * 0.35) * doux(0, 0.8, a) * (1 - doux(L + 0.4, L + 1, a)); r.rx = Math.sin(T + k) * 0.3; r.pose = POSES.nageur(T, k); break;
      case 'domino': couche(doux(0.55 + k * 0.28, 0.95 + k * 0.28, a)); break; case 'lent': couche(doux(0.2, 3.7, a)); if (!r.mort) r.pose = POSES.souffle(T * 0.25, k); break;
      case 'ballons': r.gros = 1.7 * doux(0.2, 1.6, a); r.pos.y = 2.4 * doux(1.2, 3.8, a) + Math.sin(T * 2 + k) * 0.12; r.pose = POSES.etoile(); break;
      case 'plat': if (a > 0.97) { r.ech = [1.6, 0.12 + 0.05 * Math.max(0, Math.sin((a - 1) * 18)) * Math.exp(-(a - 1) * 3), 1.6]; r.pose = POSES.etoile(); } else r.pose = POSES.regarde(T, k); break;
      case 'fuit': { const w = a * 2.1 + k * 0.9; r.pos.set(S.x + Math.cos(w) * 4.2, 0, S.z + 1.8 + Math.sin(w) * 3.4); r.ry = Math.atan2(-Math.sin(w) * 4.2, Math.cos(w) * 3.4); r.pose = POSES.court(T); break; }
      case 'saut': { const b = a - 0.5 - k * 0.16, c = Math.sign(r.pos.x || 1); r.pose = b < 0 ? POSES.peur(T, k) : POSES.accroche(T, k); if (b > 0) { r.pos.x += c * Math.min(7 + k * 0.5, b * 9); r.pos.y = b < 0.7 ? Math.sin(b / 0.7 * Math.PI) * 2.4 : -(b - 0.7) * 1.8; } break; }
      case 'statue': r.pose = POSES.peur(1, k); if (a > 0.7) { r.teint = '#b8b4c4'; r.tk = 0.95; } else r.pose = POSES.nez(T, k); break; case 'glace': r.pos.x += Math.sin(T * 60 + k) * 0.015; r.pose = POSES.peur(1, k); r.teint = '#7fd0ff'; r.tk = 0.85 * doux(0.2, 0.9, a); break;
      case 'momie': r.ry += a < 2.2 ? a * 9 : 0; r.teint = '#f6f1e8'; r.tk = 0.95 * doux(0.2, 1.8, a); r.pose = POSES.debout(); if (a > 2.3) couche(doux(2.3 + k * 0.1, 2.8 + k * 0.1, a)); break;
      case 'tourbillon': { const e = doux(0, 0.6, a), w = T * 5 + k * 1.1; r.pos.lerp(V(S.x + Math.cos(w) * 3.2, 1.6 + k * 0.7 + Math.sin(T * 3 + k) * 0.5, S.z + Math.sin(w) * 3.2), e); r.ry = -w; r.rx = Math.sin(T * 4 + k) * 1.2; r.pose = POSES.vole(T); break; }
      default: r.pose = a < L ? POSES.souffle(T, k) : POSES.nez(T, k);
    }
  }

  function equiper(p) {
    if (p.gaz) return p.gaz; const m = p.h.membres; if (!m) return (p.gaz = { b: [], tete: [] });
    const b = [0, 1, 2, 3].map((k) => { const g = D.model(`burger${k}`, true); g.position.set(0, 1.08, 0.62); g.scale.setScalar(0.52); g.visible = false; m.body.add(g); return g; });
    const tete = new THREE.Group(), noir = new THREE.MeshBasicMaterial({ color: '#2b2140' }), rose = new THREE.MeshStandardMaterial({ color: '#ff7f98', roughness: 0.6 }), barre = new THREE.BoxGeometry(0.17, 0.042, 0.03);
    for (const c of [-1, 1]) for (const r of [0.8, -0.8]) { const o = new THREE.Mesh(barre, noir); o.position.set(c * 0.115, 0.02, 0.375); o.rotation.z = r; tete.add(o); } const l = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), rose); l.scale.set(0.8, 1.5, 0.5); l.position.set(0.04, -0.2, 0.37); tete.add(l); tete.visible = false; m.head.add(tete);
    const rire = new THREE.Group(), bouche = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), noir), langue = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), rose); bouche.scale.set(1.15, 1, 0.45); bouche.position.set(0, -0.17, 0.33); langue.scale.set(1.1, 0.6, 0.5); langue.position.set(0, -0.225, 0.36); rire.add(bouche, langue); for (const c of [-1, 1]) for (const r of [0.45, -0.45]) { const o = new THREE.Mesh(barre, noir); o.scale.setScalar(0.62); o.position.set(c * 0.115 + r * 0.1, 0.03, 0.38); o.rotation.z = -r * 1.3; rire.add(o); } rire.visible = false; m.head.add(rire);
    const iris = m.head.children.find((o) => o.name === 'iris'); for (const g of [...b, tete, rire]) g.traverse((o) => { o.userData.partage = true; }); p.h.root.rotation.order = 'YXZ'; return (p.gaz = { b, tete, rire, iris });
  }
  // ---------- Où est chacun, et que fait-il ? ----------
  function jouer(p) {
    const o = p.h.root, i = Math.max(0, place(p.pid)), n = x?.j.length || 1, G = equiper(p), R = ordre().findIndex((q) => q[0] === p.pid), mien = ordre()[R], win = R >= 0 && R === ordre().length - 1, f = mien?.[2] ?? 0, mange = loc.get(p.pid);
    let pos = siege(i, n), ry = -pos.x * 0.05, rx = 0, rz = 0, centre = false, pose = null, gros = borne((mange?.n ?? 0) / K.BOUCHEES / 17, 0, 1.3), teint = null, tk = 0, mort = false, burger = -1, taille = 1, ech = null, rigole = false; const plein = borne((mien?.[1] ?? 0) / 17, 0, 1.3);
    const public_ = (k) => { const r = Math.floor(k / 2), d = de(s === PROUTS ? x.i : n - 1), a = Math.atan2(-d.x, -d.z) * 0.72, nul = s === PROUTS && palier(ordre()[x.i][2]) === 0, X = (k % 2 ? 1 : -1) * (nul ? 1.75 + r * 1.3 : 3 + r * 0.42), Z = nul ? -0.7 + r * 0.45 : -1.3 + r * 1.5; return V(borne(S.x + X * Math.cos(a) + Z * Math.sin(a), -6.4, 6.4), 0, borne(S.z - X * Math.sin(a) + Z * Math.cos(a), -6.4, 6)); }, malade = (k) => { teint = '#9ccf4a'; tk = borne(k); };
    if (arrivee >= 0) {
      const a = arrivee, sol = V(pos.x * 1.15, SOL, 27 + Math.abs(pos.x) * 0.15), e = doux(1.55 + i * 0.05, 2.15 + i * 0.05, a), r = a - 5.35 - i * 0.12; gros = 0;
      if (r < 0) { pos = sol.setY(SOL + Math.sin(Math.min(1, e * 1.1) * Math.PI / 2) * 9 * e); ry = a > 0.8 ? e * 14 : 0; ech = [1 - e, 1 + e * 3, 1 - e]; pose = a < 1.4 ? POSES.debout() : POSES.soulage(T); taille = e >= 1 ? 0 : 1; } else { pos.y = Math.max(0, 5 - 26 * r * r); taille = borne(r * 6, 0.01, 1); ry += Math.max(0, 1 - r * 2.2) * 9; pose = r < 0.44 ? POSES.vole(T) : POSES.assis(T, 9); burger = r > 0.55 ? 0 : -1; }
    } else if (s === REPAS) {
      const q = mange, k = q ? T - q.quand : 9, b = q && T < q.bloque; pose = b ? POSES.hoquet(T, q.bloque - T) : POSES.assis(T, k); burger = b ? -1 : (q?.n ?? 0) % K.BOUCHEES; if (gros > 0.8) { teint = '#ff9a7a'; tk = (gros - 0.8) * 0.9; }
    } else if (s === DIGESTION) { gros = plein * (1 + Math.sin(T * 13 + i) * 0.04); pose = POSES.repu(T, i); teint = '#b8d06a'; tk = 0.25; } else if (s === PROUTS) {
      const c = x.i, autres = ordre().map((q) => q[0]).filter((q) => q !== ordre()[c][0]), F = ordre()[c][2], pal = palier(F), tau = t - poussee(F), dir = de(c); gros = R < c ? plein * 0.08 : plein;
      if (R === c) {
        const L = souffle(F), v = tau >= 0 && tau < L, arr = doux(0, 0.45, t), av = siege(i, n); pos = V().lerpVectors(av, S, arr); pos.y = Math.sin(arr * Math.PI) * 1.6; const face = Math.atan2(-dir.x, -dir.z); ry = face;
        if (tau < 0) { pose = POSES.effort(T, doux(0.4, 0.8, t)); teint = '#ff5a4a'; tk = doux(0.5, poussee(F), t) * 0.55; gros = plein * (1 + doux(0.5, poussee(F), t) * 0.22 + Math.sin(T * 30) * 0.03); }
        else {
          const g = gag(c), k = borne(tau / L), h = doux(0.75, 1.3, tau); pos = envol(c, tau); gros = plein * (pal === 0 ? mix(1.2, 0.85, borne(tau * 3)) : 1.2 - 1.12 * k);
          const P = POSES[v || g.garde ? g.pose ?? (pal === 1 ? 'effort' : 'vole') : g.fin ?? 'soulage']; pose = P(T, 0.6);
          if (pal === 0) { pose = g.sol || tau < 0.75 ? POSES.debout() : POSES.honte(T, h); teint = '#ff4a4a'; tk = h * 0.6; taille = g.sol ? 1 : 1 - h * 0.12; } // tout ça pour ça
          if (g.tour && (v || g.sol)) { const [a, b, e = 0] = g.tour(k, T, tau); rx = a; ry = face + b; rz = e; centre = !g.sol; } if (g.sol && rx) pos.y += 0.24 * rx / (-Math.PI / 2); if (g.ech) ech = g.ech(k);
        }
      } else {
        const k = autres.indexOf(p.pid); pos = public_(k); ry = Math.atan2(S.x - pos.x, S.z + 1.4 - pos.z); const recul = tau > 0 ? F * borne(tau * 2.2) * 0.75 : 0; pos.x += Math.sign(pos.x) * recul; malade(c * 0.09 + (tau > 0.4 ? F * 0.35 * borne(tau) : 0));
        if (tau < 0) pose = t > 0.6 ? POSES.peur(T, k) : POSES.debout();
        else { const r = { pos, ry, rx: 0, pose: null, teint, tk, gros, ech: null, rigole: false, mort: false }; reagir(gag(c).pub ?? ['rire', 'moitie', 'suit', 'regarde', 'souffle', 'souffle'][pal], k, tau, souffle(F), envol(c, tau), r); ({ ry, rx, pose, teint, tk, gros, ech, rigole, mort } = r); }
      }
    } else if (s === KILLCAM) {
      const dir = de(ordre().length - 1), autres = ordre().slice(0, -1).map((q) => q[0]), k = autres.indexOf(p.pid), tau = t - Q.PROUT;
      if (win) {
        pos = S.clone(); ry = Math.atan2(-dir.x, -dir.z); gros = plein;
        if (t < Q.GROS) pose = POSES.vole(T); else if (t < Q.CHAMPI) { const e = doux(Q.GROS, Q.BOMBE, t); gros = Math.max(0.9, plein) * (1 + e * 0.4 + Math.max(0, Math.sin((t - Q.GROS) * TAU / 0.72)) * 0.14); pose = POSES.effort(T, 0.5 + e * 0.5); teint = '#ff5a4a'; tk = 0.2 + e * 0.5; }
        else if (t < Q.PROUT) { gros = 1.5; const e = doux(Q.CALME + 1.1, Q.PROUT, t); pose = e > 0 ? POSES.effort(T, e * 1.15) : POSES.debout(); teint = '#ff5a4a'; tk = e * 0.8; } else if (t >= Q.POS && Q.taille === 0 && t < Q.MORTS) { gros = 0.5; pose = POSES[finale().pose ?? 'soulage'](T, 0); } else if (t < Q.ESPACE) { gros = 1.4; pos.y = 1.2 + Math.sin(T * 9) * 0.25; pose = POSES.vole(T); teint = '#ff5a4a'; tk = 0.5; } else { pos = V(0, 1.15, -4.2); taille = 1.45; ry = 0; gros = 0.15; pose = POSES.rire(T); }
      } else {
        pos = public_(k); ry = Math.atan2(S.x - pos.x, S.z + 1.4 - pos.z);
        if (t < Q.CHAMPI) pose = POSES.peur(T, k); else if (t >= Q.POS && t < Q.ESPACE && (Q.taille < 1 || finale().pub)) { malade(0.55); const r = { pos, ry, rx: 0, pose: null, teint, tk, gros, ech: null, rigole: false, mort: false }; reagir(finale().pub ?? 'nez', k, t - Q.POS, Q.MORTS - Q.POS, S, r); ({ ry, rx, pose, teint, tk, gros, ech, rigole, mort } = r); } else if (t < Q.CALME) { ry = Math.atan2(NUKE.x - pos.x, NUKE.z - pos.z); pose = POSES.souffle(T, k); } else if (tau < 0) { pose = POSES.debout(); malade(0.3); } else if (t < Q.ESPACE) { pos.x += Math.sign(pos.x) * 0.9; pose = POSES.souffle(T, k); malade(0.5 + tau * 0.1); }
        else { const [X, Z] = PLACES[k], e = doux(Q.MORTS + 0.25 + k * 0.2, Q.MORTS + 0.65 + k * 0.2, t); pos = V(X, 0.24 * e, Z); ry = hasard(k * 7 + 1) * TAU * e; rx = -Math.PI / 2 * e; mort = e > 0.5; pose = mort ? POSES.mort(T, k) : POSES.nez(T, k, 2); malade(1); gros = 0.05; }
      }
    } else {
      const k = ordre().slice(0, -1).findIndex((q) => q[0] === p.pid);
      if (win) { pos = V(0, 1.15 + Math.sin(T * 1.7) * 0.06, -4.2); taille = 1.45; ry = Math.sin(T * 0.8) * 0.25; gros = 0.15; pose = POSES.rire(T); } else { const [X, Z] = PLACES[Math.max(0, k)]; pos = V(X, 0.24, Z); ry = hasard(k * 7 + 1) * TAU; rx = -Math.PI / 2; mort = true; pose = POSES.mort(T, k); malade(1); gros = 0.05; }
    }
    if (penche) { pos.applyAxisAngle(tmp.set(0, 0, 1), penche); pos.x += Math.sin(penche) * SOL; pos.y += (Math.cos(penche) - 1) * -SOL; }
    if (centre) { o.rotation.set(rx, ry, rz); pos.add(tmp.set(0, 0.85, 0)).sub(tmp.set(0, 0.85, 0).applyEuler(o.rotation)); } pos.y += leve; // les pirouettes tournent autour du ventre
    o.position.copy(pos); o.rotation.set(rx, ry, rz); if (ech) o.scale.set(Math.max(0.001, ech[0] * taille), Math.max(0.001, ech[1] * taille), Math.max(0.001, ech[2] * taille)); else o.scale.setScalar(Math.max(0.001, taille)); o.visible = taille > 0; p.pose = pose;
    p.h.gros?.(gros); if (p.h.teint && (tk > 0 || p.vert)) { p.h.teint(teint ?? '#9ccf4a', tk); p.vert = tk > 0; } G.b.forEach((g, k) => { g.visible = k === burger; }); if (G.iris) { G.tete.visible = mort; const h = rigole || (win && (s === VICTOIRE || (s === KILLCAM && t >= Q.ESPACE))); G.iris.visible = !mort && !h; G.rire.visible = h; if (h) G.rire.children[0].scale.y = 0.8 + Math.abs(Math.sin(T * 9.5)) * 0.45; }
  }

  // ---------- Pistes : sons, textes et secousses, à leur seconde ----------
  const piste = (k, l) => { if (cle === k) return; cle = k; file = l.sort((a, b) => a[0] - b[0]); rang = 0; };
  function suivre(tt) { while (rang < file.length && file[rang][0] <= tt) { const [a, fn] = file[rang++]; if (tt - a < 0.7) fn(); } }
  const nb = (b) => String(b).replace('.', ','), phraseBurgers = (b) => `${nb(b)} burger${b >= 2 ? 's' : ''}`;
  const pisteArrivee = () => [[0, () => { musique(0.25); sons.vent(2.4); sons.accordeon(); }], [0.3, () => A.titre('Paris', 'Tout le monde a faim ?')], [1.3, () => sons.teleport()], [2.35, () => { eclair(0.8); A.titre(); sons.vent(3, 0.35); }], [3.1, () => A.titre('Tour Eiffel', 'Dernier étage, terminus !', true)], [4.5, () => { const [b, qui] = x.r ?? [K.RECORD, '']; A.titre('Record à battre', `${nb(b)} burgers${qui ? ` par ${qui}` : ''}`, true); }], ...x.j.map((q, i) => [5.75 + i * 0.12, () => { sons.croc(); secoue(0.14); }]), [6, () => A.titre()], [6.7, () => musique(1)]];
  const pisteDigestion = () => [[0, () => { A.sansPistes(); sons.gong(); A.titre('Stop !', 'Plus une miette.'); musique(0.15); }], [0.7, () => sons.gargouille()], [1.3, () => { A.titre('Ça gargouille…'); sons.gargouille(1.3); }], [2.2, () => A.titre()]];
  function pisteProut(i) {
    const [pid, b, f, va = 0] = ordre()[i], n = ordre().length, P = poussee(f), L = souffle(f), d = paris.plan()[i], pal = palier(f), g = gag(i), bruyant = (v) => prout(v, L, { graine: i + 3 + va * 11 });
    const l = [d.n ? `${d.n} immeuble${d.n > 1 ? 's' : ''}` : '', d.lieux ? `${d.lieux} monument${d.lieux > 1 ? 's' : ''}` : ''].filter(Boolean).join(' et ');
    return [[0, () => { musique(0); A.mode({ cine: true }); A.titre(); sons.saut(); A.fiche({ nom: nom(pid), info: `${phraseBurgers(b)} · prout ${i + 1} sur ${n}`, couleur: couleur(pid) }); A.jauge(0, 'Concentration…'); }], [0.45, () => { if (pal === 0) { sons.roulement(P - 0.45); A.titre('Attention…', '', true); } else if (pal === 5) { sons.charge(P - 0.45); sons.gargouille(1.8); } else { sons.gargouille(0.5 + f); sons.tension(P - 0.4); } }],
      ...[
        () => [[P, () => A.titre()], [P + 0.42, () => A.titre('pouic.', '', true)], [P + 0.95, () => { sons.foule(n - 1); A.titre(g.q, '', true); }], [P + 2.75, () => sons.foule(3)]],
        () => [[P, () => { bruyant(0.17); secoue(0.1); }], [P + L, () => { if ((g.pub ?? 'moitie') === 'moitie') sons.foule(2); if (d.n) sons.ecroule(0.1); }]],
        () => [[P, () => { bruyant(0.32); secoue(0.3); }], [P + 0.7, () => { if (d.n) sons.ecroule(0.2); }]],
        () => [[P, () => { bruyant(0.6); eclair(0.3); secoue(0.9); }], [P + 0.8, () => sons.ecroule(0.5)]],
        () => [[P, () => { bruyant(0.8); eclair(0.5); secoue(1.1); }], ...[0.7, 1.4, 2.1].map((e) => [P + e, () => { sons.ecroule(0.8); secoue(0.6); }])],
        () => [...[1.1, 1.7, 2.2].map((e) => [e, () => { sons.tonnerre(0.7); eclair(0.35); secoue(0.5); }]), [P - 0.12, () => silence()], [P, () => { bruyant(1); eclair(0.9); secoue(1.5); }], ...[0.7, 1.4, 2.2].map((e) => [P + e, () => { sons.ecroule(1); secoue(0.8); }]), [P + L + 1.35, () => { A.titre('Attends…', record() ? 'Il se passe quelque chose de très grave.' : 'On va revoir ça au ralenti.'); sons.coeur(1); }]],
      ][pal](), ...bruits(g.son, P),
      [P + L + (pal === 0 ? 1.55 : 0.05), () => { if (pal) sons.verdict(f); A.titre(g.n, `${decibels(f)} décibels · ${l ? `${l} au tapis` : pal ? 'aucun dégât, c’est mignon' : 'moins fort qu’un moustique'}`); }]];
  }
  function pisteKill() {
    const [pid, b] = gagnant(), v = ordre().slice(0, -1), k = Q.taille, F = finale(), pos = F.poseidon, mort = (t0) => v.map(([q], i) => [t0 + i * 0.2, () => A.tue(nom(pid), nom(q), couleur(pid), couleur(q))]);
    return [[0, () => { musique(0); A.fiche(null); A.titre(); A.mode({ cine: true, kill: true }); A.cam(`Prout fatal de ${nom(pid)}`, ETIQUETTES[k]); sons.rembobine(); }], [Q.GROS, () => { sons.impact(); eclair(0.8); A.titre(nom(pid), `${phraseBurgers(b)} dans le ventre`, true); }], [Q.GROS + 0.3, () => sons.coeur(k ? 4 : 2)], [Q.GROS + 1, () => sons.gargouille(1.8)], [Q.GROS + (k ? 2.4 : 1.8), () => A.titre()],
      ...(k > 1 ? [[Q.BOMBE, () => { sons.sirene(2.3); sons.siffle(2.3); A.titre('Alerte nucléaire', '', true); }], [Q.CHAMPI, () => { sons.nucleaire(); eclair(1.6); secoue(1.6); A.titre(); }], [Q.CHAMPI + 1, () => secoue(0.8)], [Q.CALME, () => { silence(); sons.vent(2, 0.16); sons.sonne(1.6); }], [Q.CALME + 0.5, () => A.titre('Ça, c’était l’apéritif.', '', true)]] : k ? [[Q.CALME, () => { silence(); sons.vent(2, 0.16); }]] : []),
      ...(k ? [[Q.PROUT - 0.75, () => { A.titre('…', '', true); sons.goutte(); }], [Q.PROUT - 0.35, () => sons.goutte()]] : []),
      [Q.PROUT, () => { A.titre('PROUT !'); silence(); prout(k ? 1 : 0.7, [2.2, 3.4, 4.4, 4.4][k], { graine: 5 + (x.k?.[1] ?? 0) * 3, ralenti: 1.12, vol: [0.9, 1.15, 1.35, 1.35][k] }); eclair(1.2); secoue([0.9, 1.4, 1.8, 1.8][k]); if (k) sons.nucleaire(); }], ...[0.5, 1.1, 1.6, 2.1, 2.7, 3.3].slice(0, [1, 4, 6, 6][k]).map((d, i) => [Q.PROUT + d, () => { sons.tonnerre(0.9); eclair(0.45); secoue(k ? 1.1 : 0.4); if (i % 2) sons.ecroule(1); }]), [Q.PROUT + 1.1, () => A.titre()], ...mort(k ? Q.LARGE + 0.5 : Q.PROUT + 0.6), ...(k ? [[Q.LARGE + 1.9, () => A.tue(nom(pid), 'Paris', couleur(pid))]] : []),
      ...(!pos ? [[Q.POS, () => { A.titre(F.n, F.q, true); if (record()) A.cam(`${nom(pid)} contre l’univers`, ETIQUETTES[3]); }], ...(record() ? [] : [[Q.POS + (k ? 3 : 2.4), () => A.titre()]]), ...bruits(record() ? F.son(nb(b), nb(x.r?.[0] ?? K.RECORD)) : F.son, Q.POS), ...(record() ? ['La Terre', 'La Lune', 'Le Système solaire', 'Le Soleil', 'La Galaxie', 'L’univers'].map((q, i) => [Q.POS + [2.6, 3.5, 6.4, 9.2, 12.4, 13.5][i], () => A.tue(nom(pid), q, couleur(pid), '#cfe85a')]) : [])] : [
        [Q.POS, () => { sons.choeur(3); sons.vague(2.6); secoue(0.9); }], [Q.POS + 0.9, () => A.titre('Poséidon', 'Qui ose polluer mes eaux ?', true)], [Q.POS2, () => { sons.tonnerre(1.2); eclair(0.7); secoue(0.8); }], [Q.POS2 + 0.6, () => { sons.tonnerre(1); eclair(0.5); }], [Q.POS3, () => { A.titre(); sons.renifle(); }], [Q.POS3 + 0.75, () => { A.titre('Oh non.', '', true); sons.beurk(); }], [Q.POS3 + 1.25, () => { sons.vague(1.6); A.tue(nom(pid), 'Poséidon', couleur(pid), '#7fe0f0'); }],
        [Q.ESPACE, () => { A.titre(); silence(); sons.espace(); eclair(0.6); }], [Q.ESPACE + 0.55, () => { prout(0.95, 1.7, { graine: 11, vol: 0.7 }); secoue(0.7); }], [Q.ESPACE + 1.25, () => { sons.impact(); A.tue(nom(pid), 'La Lune', couleur(pid), '#e8e2d4'); }]]),
      [Q.MORTS, () => { A.titre(); eclair(0.9); sons.vent(2.4, 0.2); }], ...v.map((q, i) => [Q.MORTS + 0.5 + i * 0.2, () => { sons.tombe(); secoue(0.2); sons.ange(i); }]), [Q.MORTS + 1, () => sons.rire()]];
  }
  const pisteVictoire = () => { const [pid, b] = gagnant(); return [[0, () => { A.mode({ cine: false }); A.titre(`${nom(pid)} gagne !`, record() ? `Nouveau record : ${phraseBurgers(b)} !` : 'Victoire par K.-O. gazeux', true); sons.rire(); musique(0.35, 2); }], [3.4, () => sons.rire()], [3.9, () => { A.titre(); A.vide(); }], [6.6, () => sons.rire()]]; };

  // ---------- Caméra ----------
  const cadre = (eye, look, fov = 42, roulis = 0) => { vue.eye.copy(eye); vue.look.copy(look); vue.fov = fov; vue.roulis = roulis; }, lerp = (a, b, k) => V().lerpVectors(a, b, k);
  function camVille(i, tt) { const p = paris.plan()[i], d = de(i), l = Math.min(150, p.r * 0.9 + 25), c = V(-d.z, 0, d.x); cadre(V().addScaledVector(d, l + tt * 5).addScaledVector(c, 62 - tt * 6).setY(SOL + 38 + tt * 2), V().addScaledVector(d, l * 0.36).setY(SOL + 15), 48, Math.sin(tt * 2) * 0.03); }
  // Prises de vue des animations ; q : où est le péteur, u : avancement. Rend faux si la vue normale suffit.
  function camGag(c, i, tt, L, q) {
    const g = D.G, u = borne(tt / L), P = g.P, o = P(), rel = (X, Y, Z) => q.clone().add(P(X, Y, Z).sub(o));
    switch (c) {
      case 'ville': camVille(i, tt); return true; case 'cite': cadre(g.vil(-36 + u * 10, 36, 62), g.vil(62, 0, 16), 52, Math.sin(tt * 3) * 0.012); return true; case 'ciel': cadre(P(0, 1.5, 9.5), g.vil(66, 0, 58), 62); return true;
      case 'loin': cadre(g.vil(112, 44 - u * 14, 50), V(0, SOL + 27 + leve * 0.7, 0), 52); return true; case 'seine': cadre(g.vil(28, 24 - u * 8, 24), g.vil(78, 0, 9), 58); return true; case 'toit': cadre(P(9 - u * 3, 6.5, 17), P(0, 3.4, 0), 48); return true;
      case 'large': cadre(P(6, 9, 21), lerp(q, g.vil(66, 0, 14), 0.6), 54); return true; case 'horizon': cadre(P(2.6, 2.8, 8), lerp(P(0, 1.2, 0), q, 0.6), 52); return true; case 'chase': cadre(rel(4.2, 2.4, 7), rel(0, 1.2, 0), 54, Math.sin(tt * 4) * 0.05); return true;
      case 'bord': cadre(P(10.5, 3.5, 12), lerp(P(4, -1, 3), q, 0.6), 54); return true; case 'dessus': cadre(P(0, 13, 4.5), P(0, 0, 1.2), 50, u * 0.4); return true; case 'scene': cadre(P(Math.sin(u * 2 - 1) * 1.4, 3.3, 10.6), P(0, 1.2, 1), 46); return true;
      case 'suit': { const e = doux(0, 0.35, tt) * (1 - doux(L, L + 0.5, tt)); cadre(lerp(P(0, 2.7, 5.4), V(0, 4.2, 6.6), e), lerp(P(0, 1.15, 0), lerp(V(0, 1.6, -2.4), q, 0.8), e), 42); return true; }
      case 'fusee': if (tt > 0.3 && tt < L * 0.72) { const b = Math.atan2(-g.d.x, -g.d.z) + 0.7 + tt * 0.25; cadre(V(q.x + Math.sin(b) * 5.5, q.y + 4.6, q.z + Math.cos(b) * 5.5), V(q.x + g.d.x * 7, q.y - 6.5, q.z + g.d.z * 7), 56, Math.sin(tt * 6) * 0.05); } else { const e = doux(L, L + 0.4, tt); cadre(P(0, mix(1.3, 2.9, e), mix(10.4, 6.6, e)), V(S.x, 1.15 + q.y * 0.85, S.z), 52); } return true;
      case 'espace': cadre(V(1500 + mix(-3, 3, u), 3, 41), V(1501, 1, 0), 50, mix(-0.06, 0.06, u)); return true;
      default: return false;
    }
  }
  function camera() {
    if (arrivee >= 0) {
      const a = arrivee; if (a < 2.35) return cadre(lerp(V(0, SOL + 1.6, 36.5), V(0, SOL + 1.2, 38), a / 2.35), lerp(V(0, SOL + 3, 20), V(0, SOL + 17, 0), doux(0.4, 2, a)), 52);
      const k = doux(2.35, 5.2, a), an = mix(0.95, 0.12, k); if (a < 5.2) return cadre(V(Math.sin(an) * mix(52, 24, k), mix(SOL + 5, 9, k), Math.cos(an) * mix(52, 24, k)), V(0, mix(SOL + 14, 0.5, k), mix(0, -4, k)), mix(50, 44, k)); const e = doux(5.2, 6.9, a); return cadre(lerp(V(Math.sin(0.12) * 24, 9, Math.cos(0.12) * 24), V(...OEIL), e), lerp(V(0, 0.5, -4), V(...VISE), e), mix(44, 42, e));
    }
    if (s === REPAS) return cadre(V(OEIL[0] + Math.sin(T * 0.3) * 0.25, OEIL[1] + Math.sin(T * 0.24) * 0.12, OEIL[2]), V(...VISE)); if (s === DIGESTION) return cadre(lerp(V(...OEIL), V(0, 3.4, 3.6), doux(0, 2.4, t)), lerp(V(...VISE), V(0, 1, -6), doux(0, 2.4, t)));
    const n = ordre().length;
    if (s === PROUTS) {
      const i = x.i, f = ordre()[i][2], tau = t - poussee(f), d = de(i), a = Math.atan2(-d.x, -d.z) * 0.72, pal = palier(f), L = souffle(f), q = envol(i, tau), autour = (b, r, y) => V(S.x + Math.sin(b) * r, y, S.z + Math.cos(b) * r);
      const g = gag(i), va = (ordre()[i][3] ?? 0) % 3, sens = [0, 1, -1][va];
      if (pal === 0) { const u = borne(t / poussee(f)), w = doux(0.8, 1.15, tau), r = mix(mix(7.4, 2.5, u * u), 4.7, w), b = a + sens * (1 - u * u) * 1.5; return cadre(autour(b, r, mix(1.7 + (va === 2 ? (1 - u) * 4 : 0), 2.3, w)), V(S.x, mix(1.05, 0.7, w), S.z), mix(42, 50, w), w ? Math.sin(T * 9) * 0.012 : 0); } // gros suspense, puis on recule pour voir tout le monde rire
      if (tau > (pal > 3 ? 0.55 : 0) && tau < L + 0.45 && camGag(g.cam ?? (pal === 2 ? 'suit' : ''), i, pal > 3 ? tau - 0.55 : tau, L, q)) return;
      if (pal === 5 && tau < 0) { const u = doux(0.3, poussee(f), t); return cadre(autour(a + mix(-0.75, 0.12, u) * (sens || 1), mix(6.8, 3.7, u), mix(0.7 + va * 0.9, 1.5, u)), V(S.x, mix(1.5, 1.2, u), S.z), mix(46, 40, u), Math.sin(T * 31) * 0.012 * u); }
      if (tau < 0 && va) { const u = doux(0.2, poussee(f), t); return cadre(autour(a + sens * mix(0.9, 0.1, u), mix(6.9, 5, u), mix(va === 1 ? 0.8 : 4.4, 2.4, u)), V(S.x, 1.15, S.z), 42); }
      const r = (tau < 0 ? mix(6.9, 5.2, doux(0.3, poussee(f), t)) : 5.6 + f * 2.2 * doux(0, 0.35, tau)), H = tau > 0 && tau < souffle(f) ? 3.4 * f * f * 0.6 * Math.sin(borne(tau / souffle(f)) * Math.PI) : 0; return cadre(V(S.x + Math.sin(a) * r, 2.5 + f * 0.7, S.z + Math.cos(a) * r), V(S.x, 1.15 + H, S.z), 42 + (tau > 0 ? f * 9 * Math.exp(-tau * 1.5) : 0));
    }
    if (s === KILLCAM) {
      const d = de(n - 1), a = Math.atan2(-d.x, -d.z), k = (u, v) => borne((t - u) / (v - u));
      if (t < Q.GROS) return camVille(n - 1, (1 - t / Q.GROS) * 1.6);
      if (t < Q.BOMBE) { const u = k(Q.GROS, Q.BOMBE), b = a + mix(-1.15, 0.5, u), r = mix(3.4, 2.3, u); return cadre(V(S.x + Math.sin(b) * r, mix(0.55, 1.25, u), S.z + Math.cos(b) * r), V(S.x, mix(0.8, 1.15, u), S.z), 42, mix(0.12, -0.05, u)); }
      if (t < Q.CHAMPI) { const b = D.bombe.position, u = k(Q.BOMBE, Q.CHAMPI); return cadre(V(b.x - 7 + u * 5, b.y + mix(-7, 7, u), b.z + 13), b, 46, mix(-0.14, 0.16, u)); }
      if (t < Q.CALME) { const u = k(Q.CHAMPI, Q.CALME); return cadre(V(mix(-3, -1.5, u), 3.4, mix(9.5, 7, u)), V(17, mix(-3, 4, u), -50), 54); }
      if (t < Q.PROUT) { const u = k(Q.CALME, Q.PROUT), b = -0.24, r = mix(4.6, 2.1, u * u); return cadre(V(S.x + Math.sin(b) * r, 1.45, S.z + Math.cos(b) * r), V(S.x, mix(1.1, 1.3, u), S.z), mix(44, 34, u)); }
      if (t < Q.LARGE) { const u = 1 - (1 - k(Q.PROUT, Q.LARGE)) ** 3, b = a + 0.3, r = mix(2.1, 8.2, u); return cadre(V(S.x + Math.sin(b) * r, mix(1.3, 1.9, u), S.z + Math.cos(b) * r), V(S.x, mix(1.3, 2.6, u), S.z), mix(40, 62, u), Math.sin(t * 21) * 0.04); }
      if (t < Q.POS) { const u = k(Q.LARGE, Q.POS); return cadre(V(mix(84, 112, u), mix(8, 34, u), mix(56, 74, u)), V(-6, mix(-10, -14, u), -34), 50, Math.sin(t * 5) * 0.025); }
      if (t < Q.MORTS && !finale().poseidon) { const F = finale(), v = t - Q.POS; if (record()) { const [e, l, fov, ro] = F.cam(v); return cadre(V(1500 + e[0], e[1], e[2]), V(1500 + l[0], l[1], l[2]), fov, ro); } camGag(typeof F.cam === 'function' ? F.cam(v) : F.cam ?? (Q.taille ? 'cite' : 'scene'), n - 1, v, Q.MORTS - Q.POS, S); return; }
      if (t < Q.POS2) { const u = k(Q.POS, Q.POS2); return cadre(V(BAIN.x + 24, SOL + 6 + u * 3, BAIN.z + 66), V(BAIN.x + 5, mix(SOL + 10, SOL + 40, u), BAIN.z), 62, 0.05); } if (t < Q.POS3) { const u = k(Q.POS2, Q.POS3); return cadre(V(mix(8, 5, u), 4.2, mix(8, 5, u)), V(-13, -1, -60), 46, Math.sin(t * 6) * 0.015); }
      if (t < Q.ESPACE) { const u = k(Q.POS3, Q.ESPACE); return cadre(V(BAIN.x + 9, SOL + 45, BAIN.z + mix(43, 50, u)), V(BAIN.x, SOL + mix(41, 32, doux(0.55, 1, u)), BAIN.z), 46); }
      if (t < Q.MORTS) { const u = k(Q.ESPACE, Q.MORTS); return cadre(V(1500 + mix(-3, 3, u), 3, mix(31, 42, u)), V(1500 + 3, 1.5, 0), 50, mix(-0.08, 0.1, u)); }
    }
    const u = s === KILLCAM ? t - Q.MORTS : t + K.KILL[Q.taille] - Q.MORTS, b = Math.sin(u * 0.16) * 0.34; cadre(V(Math.sin(b) * 9, 4.4 - Math.min(1, u / 5) * 0.8, -3.4 + Math.cos(b) * 9), V(0, 1.15, -3.7), 42);
  }

  // ---------- Gaz, bombe, éclairs, Poséidon, espace ----------
  function spectacle() {
    const n = ordre().length; E.debut(vue.eye); if (s !== REPAS) A.sansPistes(); let tau = -1, cours = -1, faits = 0, fin = -1; penche = leve = 0; const G = D.G; G.debut(n ? de(s === PROUTS ? x.i : n - 1) : V(0, 0, -1)); G.T = T; G.regard = null; G.astres = D; D.terre.visible = D.lune.visible = true; D.lune.scale.setScalar(1); D.lune.rotation.set(0, 0, 0); let noir = 0; scene = 'jour'; effet.bande = 0; let nappe = 0; D.bombe.visible = D.pos.visible = D.espace.visible = false; D.tour.visible = true; for (const a of [...D.ames, ...D.debris, ...D.epaves]) a.visible = false;
    if (n && s === PROUTS) { cours = faits = x.i; tau = t - poussee(ordre()[cours][2]); scene = cours > n / 2 ? 'pale' : 'jour'; nappe = Math.min(0.5, cours * 0.07); } else if (s === KILLCAM) { cours = faits = n - 1; if (!Q.taille && t > Q.PROUT) faits = n; tau = t < Q.GROS ? (1 - t / Q.GROS) * 3.4 : -1; fin = t > Q.PROUT ? t - Q.PROUT - 0.15 : -1; } else if (s === VICTOIRE) { cours = -1; faits = n; fin = 99; }
    if (n) paris.maj(T, faits, cours, tau, fin, RASE[Q.taille]); else paris.maj(T, 0, -1, -1, -1);
    if (cours >= 0 && tau > 0 && (s === PROUTS || t < Q.GROS)) { // prout en direct
      const f = ordre()[cours][2], L = souffle(f), d = de(cours), pal = palier(f), h = envol(cours, tau).y, o = V(S.x, 0.62 + (pal > 3 ? h : 0), S.z).addScaledVector(d, 0.3), bas = d.clone().setY(-0.12 - 0.3 * f), g = gag(cours);
      const petit = pal === 1 ? 0.45 : g.jet ? 1 : 0.26; if (pal === 1 || pal > 3) E.jet(tau, o, bas, { n: Math.round((26 + 330 * f) * petit), duree: L * (petit < 1 ? 0.6 : 1), portee: 3 + 105 * f * f, vit: 5 + 62 * f, ecart: 0.2 + 0.16 * f, s0: 0.07 + 0.16 * f, s1: (0.35 + 8.5 * f * f) * petit, vie: 0.9 + 1.7 * f, montee: 1 + 3 * f }); if (pal) E.nappe(T, V(S.x, 0.1, S.z).addScaledVector(d, 0.6), 1 + 2.4 * f, { n: Math.round(8 + 26 * f), s: 0.16 + 0.32 * f, k: borne(tau * 3) * borne((L + 1.9 - tau) * 1.2) });
      const e = tau * (55 + 50 * f); if (pal > 1) E.onde(S.x + d.x * 2, 0.5, S.z + d.z * 2, 0.6 + tau * 16 * (0.3 + f), 0.8 - tau * 2); if (f > 0.4) for (const k of [0, 0.35]) { const r = e - k * 60; if (r > 0) E.onde(d.x * r * 0.5, SOL + 4, d.z * r * 0.5, r * 0.62, (0.75 - tau * 0.35) * f); } if (f > 0.85) for (let i = 0; i < 3; i++) if (hasard(Math.floor(T * 11) * 5 + i) > 0.55) { const a = paris.plan()[cours].a + (hasard(Math.floor(T * 11) + i) - 0.5), r = 60 + 90 * hasard(i + Math.floor(T * 11)); E.eclair(V(Math.sin(a) * r, 70, -Math.cos(a) * r), V(Math.sin(a) * r, SOL, -Math.cos(a) * r), Math.floor(T * 11) + i * 9, 0.6); }
      effet.onde = f > 0.45 ? Math.max(0, 0.9 - tau * 1.6) * f : 0; if (f > 0.6) scene = 'vert';
      if (g.ciel && tau < L + 0.9) scene = g.ciel; Object.assign(G, { t: tau, u: borne(tau / L), L, q: (a) => envol(cours, a) }); g.fx(G); penche = G.penche; leve = G.leve;
    } else effet.onde = 0;
    if (n && s === PROUTS && tau < 0) charge(palier(ordre()[cours][2]), poussee(ordre()[cours][2]));
    if (s === KILLCAM) {
      effet.bande = t < Q.GROS ? 1 : Math.max(0.14, 1 - (t - Q.GROS) * 3); scene = t < Q.GROS ? 'vert' : t < Q.CHAMPI ? 'rouge' : t < Q.PROUT ? 'feu' : t < Q.POS ? 'vert' : t < Q.ESPACE ? 'orage' : t < Q.MORTS ? 'vide' : 'toxique';
      if (t >= Q.GROS && t < Q.BOMBE) E.nappe(T, V(S.x, 0, S.z), 1.5, { n: 12, s: 0.14, k: doux(Q.GROS, Q.BOMBE, t) });
      if (Q.taille > 1 && t >= Q.BOMBE && t < Q.CHAMPI) { const u = (t - Q.BOMBE) / (Q.CHAMPI - Q.BOMBE); D.bombe.visible = true; D.bombe.scale.setScalar(2.1); D.bombe.position.set(mix(-16, 30, u), mix(52, SOL + 14, u * u * 0.55 + u * 0.45), mix(-20, -88, u)); D.bombe.rotation.set(0, T * 1.2, mix(1.0, 0.35, u)); for (let i = 0; i < 22; i++) { const b = D.bombe.position; E.boule(b.x - i * 0.35 * (1 - u * 0.4) + Math.sin(i * 3 + T * 9) * 0.3, b.y + 6 + i * 1.5, b.z + i * 0.2, 0.5 + i * 0.075, i < 5 ? GAZ[0] : ECUME[1]); } }
      if (Q.taille > 1 && t >= Q.CHAMPI && t < Q.PROUT) { const u = t - Q.CHAMPI; E.champignon(u * 1.15, NUKE, 78); E.dome(NUKE, 8 + u * 70, Math.max(0, 1.4 - u * 0.8), 1); E.onde(NUKE.x, SOL + 5, NUKE.z, u * 78, 1 - u * 0.35, '#ffe0a0'); effet.onde = Math.max(0, 1.1 - Math.abs(u - 0.9) * 1.6); }
      if (t >= Q.PROUT && t < Q.POS3) { // LE prout
        const v = t - Q.PROUT, w = v * 0.85, d = de(n - 1), o = V(S.x, 1.9, S.z).addScaledVector(d, 0.35), I = Math.floor(T * 13); if (t < Q.LARGE) E.jet(w, o, d.clone().setY(-0.05), { n: 460, duree: 1.6, portee: 34, vit: 34, ecart: 0.42, s0: 0.24, s1: 2.6, vie: 1.1, montee: 2 }); else if (t < Q.POS) { E.jet(w, o, d.clone().setY(-0.34), { n: 620, duree: 3.6, portee: 165, vit: 90, ecart: 0.3, s0: 1.3, s1: 15, vie: 2.8, montee: 16 });
          for (let i = 0; i < 230; i++) { const a = i / 230 * TAU + hasard(i) * 0.1, r = Math.max(1, w * 58 * (0.86 + 0.2 * hasard(i + 50))), h = hasard(i + 300) ** 2 * 26 * borne(w); E.boule(Math.cos(a) * r, SOL + 2 + h, Math.sin(a) * r, borne(w * 2) * (2.6 + 3.6 * hasard(i + 90)), GAZ[i % 5]); } E.dome(V(0, SOL + 6, 0), 6 + w * 58, 1.25 - w * 0.22); penche = Math.sin(v * 8) * 0.075 * Math.exp(-(t - Q.LARGE) * 0.35); }
        for (let i = 0; i < 6; i++) if (hasard(I * 7 + i) > 0.5) { const a = hasard(I + i * 11) * TAU, r = 35 + 110 * hasard(I * 3 + i); E.eclair(V(Math.cos(a) * r * 0.7, 85, Math.sin(a) * r * 0.7 - 20), V(Math.cos(a) * r, SOL, Math.sin(a) * r - 20), I + i * 13, t < Q.LARGE ? 0.3 : 0.75); } if (t < Q.POS) effet.onde = Math.max(0.12, 1 - v * 0.5);
      }
      if (t >= Q.POS && t < Q.MORTS && !finale().poseidon) {
        const F = finale(), v = t - Q.POS, L = Q.MORTS - Q.POS, la = record() || (typeof F.cam === 'function' ? F.cam(v) : F.cam) === 'espace'; Object.assign(G, { t: v, u: borne(v / L), L, q: () => S.clone() }); effet.onde = 0;
        if (la) { D.espace.visible = true; D.terre.visible = D.lune.visible = false; } scene = la ? 'vide' : F.ciel ?? 'vert'; F.fx(G); penche = G.penche; leve = G.leve; if (record()) noir = F.noir(v);
      } else if (t >= Q.POS && t < Q.ESPACE) poseidon(t - Q.POS);
      if (finale().poseidon && t >= Q.ESPACE && t < Q.MORTS) {
        const v = t - Q.ESPACE, b = v - 0.55, X = 1500; D.espace.visible = true; D.terre.position.set(b > 0 ? -Math.min(3.4, b * 3) : 0, 0, 0); D.terre.rotation.set(0.1, 0.14 + Math.sin(T * 40) * (b > 0 ? 0.012 : 0), b > 0 ? b * 0.18 : 0); D.terre.scale.set(1 + (b > 0 ? 0.05 * Math.sin(b * 24) * Math.exp(-b * 2) : v * 0.05), 1, 1); const l = b - 0.72, m = Math.max(0, l); D.lune.position.set(20 + m * 26, 9.5 + m * 11, -2 - m * 6); D.lune.rotation.set(m * 9, 0, -m * 12);
        if (b > 0) { E.jet(b, V(X + 7.4, 5.4, 3), V(1, 0.42, -0.06), { n: 440, duree: 1.5, portee: 30, vit: 26, ecart: 0.24, s0: 0.35, s1: 2.6, vie: 1.7 }); E.onde(X + 8, 5.8, 3, b * 13, 1 - b * 0.9)?.rotateZ(-1.1); effet.onde = Math.max(0, 0.6 - b); }
      }
      if (t >= Q.MORTS) nappe = 1;
    }
    if (s === VICTOIRE) { scene = 'toxique'; nappe = 1; }
    if (nappe) { E.nappe(T, V(0, 0, -3.6), 6.8, { n: Math.round(70 * nappe), s: 0.3, k: 0.6 + nappe * 0.4, trou: nappe === 1 ? 1.8 : 0, plat: 0.3 }); }
    if (nappe === 1) { // le trône de gaz, les âmes et les mouches
      E.nappe(T, V(0, 0.15, -4.9), 2.1, { n: 60, s: 0.62, graine: 300, plat: 0.9 }); for (let i = 0; i < 26; i++) { const u = (T * 0.22 + i / 26) % 1; E.boule(Math.sin(i * 2.3 + u * 3) * (1.1 + u), 1 + u * 4.5, -5.2 + Math.cos(i * 1.7) * 0.9, 0.32 * (1 - u) + 0.05, GAZ[i % 5]); }
      const base = s === KILLCAM ? t - Q.MORTS : t + K.KILL[Q.taille] - Q.MORTS; for (let i = 0; i < n - 1; i++) { const u = base - 1 - i * 0.2, a = D.ames[i]; if (u < 0) continue; const [X, Z] = PLACES[i], m = (u * 0.33) % 2.6; a.visible = true; a.position.set(X + Math.sin(T * 1.6 + i) * 0.25, 0.5 + m * 1.5, Z); a.rotation.y = Math.sin(T + i) * 0.6; a.scale.setScalar(0.85 * borne(m * 3) * borne((2.6 - m) * 2)); }
      if (s === VICTOIRE && finale().poseidon) poseidon(-1);
    }
    paris.feux(E, T, D.espace.visible ? 0 : 1); if (arrivee >= 0) teleport(); D.places.forEach(({ g, p }, i) => { const m = x?.j.length || 0, la = i < m && (arrivee >= 5.2 || (arrivee < 0 && s <= DIGESTION)); g.visible = la; if (la) { g.position.copy(siege(i, m)); g.rotation.y = -g.position.x * 0.05; const q = loc.get(x.j[i][0]), k = q ? T - q.neuf : 9; p.scale.setScalar(0.36 * (1 + borne(1 - k * 5) * 0.14)); p.rotation.y = (q?.n ?? 0) * 0.35; } }); D.tour.rotation.z = penche; D.tour.position.y = SOL + leve; A.noir(noir); E.fin();
  }
  // Montée en pression avant les plus gros : gaz qui fuit, puis pour le dernier aura, éclairs et burgers qui lévitent.
  function charge(pal, P) {
    if (pal < 3) return; const e = doux(0.4, P, t); E.nappe(T * 3, V(S.x, 0.05, S.z), 0.7 + e * (pal - 2) * 0.8, { n: 10 + pal * 5, s: 0.1 + 0.02 * pal, k: e }); if (pal === 4) { scene = 'pale'; E.onde(S.x, 0.12, S.z, 0.4 + ((T * 1.6) % 1) * 3 * e, e * (1 - (T * 1.6) % 1)); return; } if (pal < 5) return;
    if (t > 0.7) scene = 'rouge'; for (let j = 0; j < 90; j++) { const u = (T * (1.5 + hasard(j)) + hasard(j + 99)) % 1, w = j * 2.4 + T * 2, r = (0.75 + 0.35 * hasard(j + 7)) * (1 - u * 0.55) * (0.6 + e * 0.6); E.flamme(S.x + Math.cos(w) * r, 0.1 + u * (1.4 + 2.6 * e), S.z + Math.sin(w) * r, 0.1 * e * (1 - u), 2.8, C(['#f4ff7a', '#a8f03a', '#ffd23a'][j % 3], 1.5)); }
    for (let j = 0; j < 3; j++) { const u = (T * 1.5 + j / 3) % 1; E.onde(S.x, 0.15 + j * 0.02, S.z, 0.5 + (1 - u) * 5, u * e, '#eaff8a'); }
    D.debris.forEach((m, j) => { const w = j / D.debris.length * TAU + T * 1.3, y = doux(0.5 + j * 0.08, 1.8 + j * 0.08, t); m.visible = y > 0.01; m.position.set(S.x + Math.cos(w) * (2.1 - e * 0.5), 0.2 + y * (0.8 + 1.5 * hasard(j + 3)) + Math.sin(T * 3 + j) * 0.1, S.z + Math.sin(w) * (2.1 - e * 0.5)); m.rotation.set(T * 2 + j, T * 1.5, j); m.scale.setScalar(0.3); });
    const I = Math.floor(T * 12); if (t > 0.9) for (let j = 0; j < 2; j++) if (hasard(I * 3 + j) > 0.45) { const w = hasard(I + j * 17) * TAU, r = 2.6 + 3 * hasard(I + j); E.eclair(V(Math.cos(w) * r * 2, 34, S.z - 6 + Math.sin(w) * r), V(borne(S.x + Math.cos(w) * r, -6.5, 6.5), 0, borne(S.z + Math.sin(w) * r, -6.6, 5)), I + j * 7, 0.07); }
  }
  function teleport() { const a = arrivee; for (const [i] of (x?.j ?? []).entries()) { const p = siege(i, x.j.length), u = a - 1.45 - i * 0.05; if (u > 0 && u < 0.95) { const k = Math.sin(borne(u / 0.95) * Math.PI); E.flamme(p.x * 1.15, SOL + 11, 27 + Math.abs(p.x) * 0.15, 0.42 * k, 28, C('#fff3a0', 1.3)); for (let j = 0; j < 7; j++) { const w = T * 9 + j; E.flamme(p.x * 1.15 + Math.cos(w) * 0.8, SOL + 0.4 + j * 0.5 + u * 5, 27 + Math.sin(w) * 0.8, 0.1 * k, 1, C('#8fe8ff', 1.5)); } } const r = a - 5.35 - i * 0.12 - 0.44; if (r > 0 && r < 0.6) for (let j = 0; j < 7; j++) { const w = j / 7 * TAU; E.boule(p.x + Math.cos(w) * (0.4 + r * 1.5), 0.15 + r * 0.4, p.z + Math.sin(w) * (0.4 + r * 1.5), 0.2 * (1 - r / 0.6), ECUME[0]); } } }
  function poseidon(v) { // v : secondes depuis sa sortie de l'eau ; -1 : il flotte, vaincu, au fond de la scène de victoire
    D.pos.visible = true; const ko = v < 0 ? 1 : doux(Q.POS3 - Q.POS + 1.05, Q.POS3 - Q.POS + 2, v), beurk = v < 0 ? 1 : doux(Q.POS3 - Q.POS + 0.5, Q.POS3 - Q.POS + 0.95, v), h = v < 0 ? 1 : doux(0, 1.55, v), sent = v > Q.POS3 - Q.POS && beurk < 0.3 ? Math.sin(v * 22) * 0.06 : 0;
    D.pos.position.set(BAIN.x, SOL - 62 * (1 - h) + 3 - ko * (v < 0 ? 16 : 10), BAIN.z - ko * 8); D.pos.rotation.set(-ko * (v < 0 ? 0.8 : 1.0), 0.2, Math.sin(T * 1.3) * 0.02 + ko * 0.12); D.tete.rotation.set(-0.12 - sent - beurk * 0.25 + (v < 1.7 ? 0.2 : 0), Math.sin(T * 0.9) * 0.12 * (1 - beurk), beurk * 0.3); D.yeux.visible = beurk < 0.5; D.croix.visible = beurk >= 0.5; D.mp.color.set('#ffffff').lerp(c1.set('#b4d84a'), beurk * 0.75);
    const leve = doux(0.7, 1.6, v < 0 ? 9 : v); D.bras[0].rotation.set(-0.5 - leve * 1.95 + ko * 1.1, 0, 0.35 + ko * 0.5); D.bras[1].rotation.set(-0.7 - leve * 0.3 + beurk * -1.5, 0, -0.5 - ko * 0.6); D.trident.rotation.x = Math.PI / 2 + 0.9 - leve * 1.1; D.pos.updateMatrixWorld(true);
    const ec = v < 0 ? 0.25 : Math.max(0, 1 - Math.abs(v - 0.9) * 0.55) + (ko > 0.1 ? Math.max(0, 1 - Math.abs(ko - 0.7) * 0.7) * 1.2 : 0.25); for (let i = 0; i < 170; i++) { const a = i / 170 * TAU, u = (T * (0.7 + hasard(i) * 0.5) + hasard(i + 20)) % 1, r = 13 + hasard(i + 60) * 9 + u * 9 * ec; E.boule(BAIN.x + Math.cos(a) * r, SOL + 0.5 + Math.sin(u * Math.PI) * (6 + 24 * hasard(i + 90)) * ec, BAIN.z - ko * 5 + Math.sin(a) * r * 0.75, (0.9 + 1.9 * hasard(i + 120)) * Math.min(1, ec + 0.3) * (1 - u * 0.6), ECUME[i % 4]); }
    if (beurk > 0 && v >= 0) { const p = D.tete.localToWorld(V(0, 2, 4)); E.nappe(T * 3, p.setY(p.y - 3), 11, { n: 46, s: 1.5, k: beurk * 0.85, plat: 4, trou: 7 }); }
    if (v > 1.6 && beurk < 0.2) { const I = Math.floor(T * 14), p = D.trident.localToWorld(V(0, 15.5, 0)); for (let i = 0; i < 3; i++) if (hasard(I * 3 + i) > 0.3) E.eclair(V(p.x + (hasard(I + i) - 0.5) * 70, 95, p.z - 10), p, I + i * 7, 0.7); for (let i = 0; i < 3; i++) E.eclair(p, V(p.x + (hasard(I + i * 5) - 0.5) * 44, p.y - 8 - hasard(I + i) * 20, p.z + (hasard(I * 2 + i) - 0.5) * 30), I * 2 + i, 0.35, 0.3, 0); }
  }
  function lumiere(dt) {
    const a = AMB[scene], coupe = scene !== sceneVue && (s === KILLCAM || arrivee >= 0), k = coupe || !sceneVue ? 1 : 1 - Math.exp(-dt * 3.5); sceneVue = scene; for (const c of ['top', 'low', 'fog', 'sun', 'sky', 'ground']) ton[c].lerp(a[c], k); for (const c of ['sunI', 'hemi']) ton[c] = mix(ton[c], a[c], k); effet.teinte.lerp(a.teinte, k); uN.value = lumiere.n = mix(lumiere.n ?? 0, a.nuit, k);
    eclat = Math.max(0, eclat - dt * 2.6); effet.eclat = Math.min(1.1, eclat); ton.far = scene === 'vide' ? 3000 : 470; ton.near = scene === 'vide' ? 2000 : 165;
  }

  const arena = {
    id: 'prout', root, modele: true, sansAnneau: true, mist: new THREE.Group(), cam: OEIL, vise: VISE, ton, effet, mood: {}, get arrive() { return arrivee >= 0; },
    reset(msg) { silence(); A.vide(); s = REPAS; t = 0; essai = null; cle = ''; vu = null; x = null; eclat = 0; loc.clear(); horloge = 0; sceneVue = ''; musique(1); arrivee = msg?.lead ? 0 : -1; if (msg?.snap?.x) { x = msg.snap.x; } },
    quitte(world) { silence(); musique(1); A.fin(); uN.value = 0; for (const p of world.people.values()) { const o = p.h.root; o.rotation.set(0, 0, 0); o.scale.setScalar(1); p.pose = null; p.h.gros?.(0); p.h.teint?.('#fff', 0); if (p.gaz) { for (const g of [...p.gaz.b, p.gaz.tete, p.gaz.rire]) g?.removeFromParent?.(); if (p.gaz.iris) p.gaz.iris.visible = true; p.gaz = null; } } },
    tient(p) { if (x) jouer(p); },
    film: () => vue, D,
    // Touche appuyée par un joueur de cet écran : jugée tout de suite ici, puis confirmée par le serveur.
    touche(pid, d) {
      const q = loc.get(pid), j = x?.j.find((k) => k[0] === pid); if (!q || !j || s !== REPAS || arrivee >= 0 || !(x.T > 0) || T < q.bloque || T >= K.MANGER) return false;
      if (d !== touche(j[2], q.n)) { q.bloque = T + K.RATE; sons.hoquet(); return true; } q.n++; q.quand = T; q.appui = performance.now(); if (q.n % K.BOUCHEES) sons.croc(); else { q.neuf = T; sons.burger(); if (q.n % (K.BOUCHEES * 6) === 0) sons.rot(); } miettes(pid); return true;
    },
    essai(o) { essai = o; }, // réglage à la main d'un moment, pendant les essais
    update(nouveau, dt, people, world) {
      monde = world; x = nouveau; D.uT.value = (D.uT.value + dt) % 1000; const now = performance.now(), vrai = avant ? Math.min(1, (now - avant) / 1000) : dt; avant = now;
      if (arrivee >= 0) { arrivee += vrai; if (arrivee >= K.ARRIVEE || x.T > 0) { arrivee = -1; A.titre(); musique(1); } }
      horloge += arrivee >= 0 || !(x.T > 0) ? 0 : vrai; if (x !== vu) { const e = x.T - horloge; horloge += Math.abs(e) > 0.4 || !vu ? e : e * 0.08; vu = x; } // l'heure suit celle du serveur en douceur
      if (essai) { x = { ...x, ...essai.x }; s = x.s; t = essai.t += essai.fige ? 0 : dt; T = 20 + t; } else { s = x.s; t = Math.max(0, horloge - x.d); T = arrivee >= 0 ? arrivee : x.T > 0 ? horloge : D.uT.value % 9; } if (s === REPAS && !(x.T > 0) && arrivee < 0) T = 0.0001;
      for (const [pid, n] of x.j) { let q = loc.get(pid); if (!q) loc.set(pid, q = { n, quand: -9, neuf: -9, bloque: -9, appui: 0 }); if (n !== q.n && (!world.mine?.has(pid) || now - q.appui > 700)) { if (n > q.n) { q.quand = T; if (Math.floor(n / 4) > Math.floor(q.n / 4)) q.neuf = T; miettes(pid); } q.n = n; } }
      if (x.k) Q = plans(x.k); if (ordre().length) paris.prepare(ordre(), ordre().map((o, i) => gag(i).ville)); if (arrivee >= 0) { piste('a', cle === 'a' ? file : pisteArrivee()); suivre(arrivee); } else { const k = `${s}:${s === PROUTS ? x.i : 0}`; if (k !== cle) piste(k, s === DIGESTION ? pisteDigestion() : s === PROUTS ? pisteProut(x.i) : s === KILLCAM ? pisteKill() : s === VICTOIRE ? pisteVictoire() : []); suivre(t); }
      if (s === PROUTS) { const f = ordre()[x.i][2], tau = t - poussee(f), k = borne(tau / (souffle(f) * 0.8)); A.jauge(k * f, tau < 0 ? 'Concentration…' : `${Math.round(40 + (decibels(f) - 40) * k)} décibels`); } if (s === KILLCAM) A.temps(`Ralenti x0,${t < Q.PROUT ? 2 : 5} · ${t.toFixed(2).replace('.', ',')} s`);
      spectacle(); camera(); lumiere(dt); for (const p of people.values()) if (p.goal) p.alive = 1;
      if (s === REPAS && arrivee < 0) { const moi = x.j.filter(([pid]) => world.mine?.has(pid)); moi.forEach(([pid, , graine], k) => { const q = loc.get(pid); A.piste(pid, { n: q.n, graine, bloque: T < q.bloque, k, m: moi.length, couleur: couleur(pid) }); }); }
    },
  };
  function miettes(pid) { if (!monde || s !== REPAS) return; const p = siege(place(pid), x.j.length); monde.burst(V(p.x, 1.2, p.z + 0.6), ['#f0aa52', '#74cf4a', '#f0503c'][Math.floor(Math.random() * 3)], monde.mine?.has(pid) ? 4 : 2, 0.35); }
  return arena;
}
