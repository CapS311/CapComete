// Matières réalistes de l'avenue : brique, pierre, béton, bitume, vitres et carrosseries. Textures : blender/textures_avenue.py.
import * as THREE from 'three';
import { bake } from '../../brume/paquet.js';

const DIR = '/brume3d/av-';
// force du relief, rugosité (multipliée par la texture), force des reflets
const TEXTURES = { brique: [1, 1, 0.5], claire: [1, 1, 0.5], pierre: [0.9, 1, 0.5], beton: [0.7, 1, 0.5], bitume: [1.1, 1, 0.7], trottoir: [0.8, 1, 0.5], loin: [0, 1, 1.3], verre: [0, 1, 1.6] };
// Matières sans texture : rugosité, métal, force des reflets.
const UNIES = { uni: [0.62, 0, 0.7], metal: [0.42, 0.7, 1.4], laque: [0.24, 0.12, 1.5], cuir: [0.46, 0, 1], toile: [0.9, 0, 0.5], glace: [0.06, 0.35, 2], eau: [0.1, 0, 1.6] };
let tout = null;
export function matieres(renderer) {
  if (tout) return tout; const M = {}, L = new THREE.TextureLoader(), fin = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const tex = (n, f) => { const t = L.load(`${DIR}${n}_${f}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = fin; if (f === 'couleur') t.colorSpace = THREE.SRGBColorSpace; return t; };
  for (const [n, [relief, rugueux, reflet]] of Object.entries(TEXTURES)) {
    const creux = tex(n, 'creux'), o = { map: tex(n, 'couleur'), aoMap: creux, aoMapIntensity: 0.9, roughnessMap: creux, roughness: rugueux, envMapIntensity: reflet };
    if (relief) { o.normalMap = tex(n, 'normale'); o.normalScale = new THREE.Vector2(relief, relief); } M[n] = bake(new THREE.MeshStandardMaterial(o));
  }
  for (const [n, [roughness, metalness, envMapIntensity]] of Object.entries(UNIES)) M[n] = bake(new THREE.MeshStandardMaterial({ roughness, metalness, envMapIntensity }));
  M.toile.side = THREE.DoubleSide; M.feuille = bake(new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide, envMapIntensity: 0.4 }));
  M.vitrine = bake(new THREE.MeshStandardMaterial({ roughness: 0.04, metalness: 0, envMapIntensity: 2.2, transparent: true, opacity: 0.2, depthWrite: false }));
  M.fin = M.uni; M.mfin = M.metal; // petites pièces, laissées de côté au loin
  const clair = (k) => { const m = new THREE.MeshBasicMaterial(); m.onBeforeCompile = (s) => { s.vertexShader = `attribute vec3 teinte; varying vec3 vT;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vT = teinte * teinte * 2.;'); s.fragmentShader = `varying vec3 vT;\n${s.fragmentShader}`.replace('#include <map_fragment>', `diffuseColor.rgb *= vT * ${k.toFixed(2)};`); }; m.customProgramCacheKey = () => `clair${k}`; return m; };
  M.lumiere = clair(2.2); M.lueur = clair(0.9);
  // Reflets : une vraie place de grande ville sous un ciel bleu, au lieu du studio lumineux commun.
  L.load(`${DIR}reflets.webp`, (t) => { t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.PMREMGenerator(renderer), env = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose(); for (const m of Object.values(M)) if (m.isMeshStandardMaterial) { m.envMap = env; m.needsUpdate = true; } });
  return (tout = M);
}
