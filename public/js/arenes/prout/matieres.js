// Matières du Paris réaliste : pierre de taille, zinc, teck, vitres, feuillage, Seine. Textures : blender/textures_paris.py et textures_avenue.py.
import * as THREE from 'three';
import { bake } from '../../brume/paquet.js';

const DIR = '/brume3d/';
// Côté de la carte d'ombres de la ville, en unités du jeu, et hauteurs couvertes par ses deux premières couleurs (immeubles ; tour et arbres, qui laissent passer du soleil).
export const CARTE = 480, HAUT = [26, 52];
export const uVille = { tOmbre: { value: null }, z: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, rk: { value: 0 }, t: { value: 0 } };
// Ombre de la ville et zones salies par les prouts, partagées par le sol, l'eau et tous les bâtiments.
export const GLSL = `uniform sampler2D tOmbre; uniform vec4 z[8]; uniform float rk, t;
  float hz(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
  float vz(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(hz(i), hz(i + vec2(1, 0)), f.x), mix(hz(i + vec2(0, 1)), hz(i + vec2(1, 1)), f.x), f.y); }
  float degats(vec2 p){ float r = length(p), a = atan(p.x, -p.y), b = vz(p * .16) * .6 + vz(p * .5) * .4, m = 0.; for (int i = 0; i < 8; i++) if (z[i].w > 0.) { float d = abs(atan(sin(a - z[i].x), cos(a - z[i].x))); m = max(m, z[i].w * smoothstep(z[i].y * 1.15, z[i].y * .6, d + (b - .5) * .25) * smoothstep(z[i].z, z[i].z * .75, r + b * 14.) * smoothstep(14., 26., r)); } return max(m, smoothstep(rk, rk * .85, r + b * 8.) * step(1., rk)); }
  float soleilVille(vec3 w){ vec2 s = texture2D(tOmbre, w.xz / ${CARTE.toFixed(1)} + .5).rg; float y = w.y + 40.; return 1. - max(smoothstep(.1, .75, s.r * ${HAUT[0].toFixed(1)} - y), .55 * smoothstep(.2, 1.2, s.g * ${HAUT[1].toFixed(1)} - y)); }\n`;
export function enVille(m) { // ajoute l'ombre portée de la ville à une matière
  const avant = m.onBeforeCompile, cle = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    avant?.call(m, s, r); for (const [k, u] of Object.entries(uVille)) s.uniforms[k] = u;
    s.vertexShader = `varying vec3 vMonde;\n${s.vertexShader}`.replace('#include <project_vertex>', '#include <project_vertex>\n { vec4 q = vec4(transformed, 1.); vec3 n0 = objectNormal;\n#ifdef USE_INSTANCING\n q = instanceMatrix * q; n0 = mat3(instanceMatrix) * n0;\n#endif\n vMonde = (modelMatrix * q).xyz + normalize(mat3(modelMatrix) * n0) * .35; }');
    s.fragmentShader = `varying vec3 vMonde;\n${GLSL}${s.fragmentShader}`.replace('#include <lights_fragment_maps>', 'float plein = vMonde.y > -12. ? 1. : soleilVille(vMonde); if (plein < 1.) plein = mix(plein, 1., degats(vMonde.xz)); reflectedLight.directDiffuse *= plein; reflectedLight.directSpecular *= plein;\n#include <lights_fragment_maps>');
  };
  m.customProgramCacheKey = () => `ville${cle}`; return m;
}
// Textures : [fichier, relief, reflets, cartes].
const TEXTURES = { pierre: ['pa-pierre', 0.8, 0.4], beton: ['av-beton', 0.6, 0.4], zinc: ['pa-zinc', 0.8, 0.45], parquet: ['pa-parquet', 0.7, 0.6], fenetre: ['pa-fenetre', 0, 1.5], facade: ['pa-facade', 0, 0.8] };
// Sans texture : rugosité, métal, reflets.
const UNIES = { mat: [0.85, 0, 0.35], fer: [0.5, 0.25, 0.7], laiton: [0.28, 0.75, 1.5], or: [0.24, 0.6, 1.8], laque: [0.25, 0.05, 1.2], toile: [0.8, 0, 0.4], vitre: [0.08, 0.35, 1.9], plat: [0.5, 0, 0.6] };
let tout = null;
export function matieresParis(renderer) {
  if (tout) return tout; const M = {}, L = new THREE.TextureLoader(), fin = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const tex = (n, f) => { const t = L.load(`${DIR}${n}_${f}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = fin; if (f === 'couleur') t.colorSpace = THREE.SRGBColorSpace; return t; };
  const cuite = (o) => enVille(bake(new THREE.MeshStandardMaterial(o)));
  for (const [n, [f, relief, envMapIntensity]] of Object.entries(TEXTURES)) { const creux = tex(f, 'creux'), o = { map: tex(f, 'couleur'), roughnessMap: creux, roughness: 1, envMapIntensity }; if (relief) Object.assign(o, { aoMap: creux, aoMapIntensity: 0.8, normalMap: tex(f, 'normale'), normalScale: new THREE.Vector2(relief, relief) }); M[n] = cuite(o); }
  for (const [n, [roughness, metalness, envMapIntensity]] of Object.entries(UNIES)) M[n] = cuite({ roughness, metalness, envMapIntensity });
  M.toile.side = THREE.DoubleSide; M.devanture = cuite({ map: tex('pa-devanture', 'couleur'), roughness: 0.4, envMapIntensity: 0.7 });
  M.garde = cuite({ map: tex('pa-garde', 'couleur'), roughness: 0.6, transparent: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 0.4 });
  M.feuilles = cuite({ map: tex('pa-feuilles', 'couleur'), roughness: 0.75, alphaTest: 0.35, side: THREE.DoubleSide, envMapIntensity: 0.3 });
  M.eclat = new THREE.MeshBasicMaterial({ fog: false }); M.eclat.onBeforeCompile = (s) => { s.vertexShader = `attribute vec3 teinte; varying vec3 vT;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vT = teinte * teinte * 2.;'); s.fragmentShader = `varying vec3 vT;\n${s.fragmentShader}`.replace('#include <map_fragment>', 'diffuseColor.rgb *= vT * 1.7;'); }; M.eclat.customProgramCacheKey = () => 'eclat';
  M.tex = tex; const reflets = Object.values(M).filter((m) => m.isMeshStandardMaterial);
  M.reflete = (m) => { reflets.push(m); if (M.env) m.envMap = M.env; return m; };
  L.load(`${DIR}av-reflets.webp`, (t) => { t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.PMREMGenerator(renderer), env = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose(); M.env = env; for (const m of reflets) { m.envMap = env; m.needsUpdate = true; } });
  return (tout = M);
}
