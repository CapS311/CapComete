// Matières réalistes communes aux décors sculptés : une image par matière (blender/textures_reelles.py), projetée sur les trois côtés, et la couleur donnée par le modèle.
import * as THREE from 'three';

// nom : [taille d'une image en unités du jeu, relief, contraste, rugosité, reflets, métal]
const SORTES = {
  bois: [2.4, 0.9, 1.15, 0.62, 0.6], peint: [2.2, 0.8, 1, 0.5, 0.7], pierre: [2.6, 0.9, 1, 0.8, 0.35], rocaille: [5, 1.1, 1.25, 0.88, 0.25], sable: [3.4, 0.8, 1, 0.95, 0.15], terre: [3, 1.1, 1.2, 0.95, 0.15],
  herbe: [1.9, 0.9, 1.25, 0.85, 0.25], gazon: [2.2, 0.9, 1.1, 0.85, 0.25], feuillage: [2.6, 1.1, 1.35, 0.6, 0.5], ecorce: [2.6, 1.1, 1.3, 0.9, 0.2], tissu: [0.95, 0.8, 0.9, 0.85, 0.3], bouclette: [1.1, 0.9, 1, 0.95, 0.2],
  metal: [2, 0.5, 1.1, 0.28, 1.3, 0.85], laque: [2.6, 0.4, 0.9, 0.24, 1.15, 0, 'lisse'], lisse: [2.2, 0.6, 1, 0.42, 0.8], email: [3, 0.5, 1, 0.12, 1.4], caoutchouc: [1.6, 0.8, 1.1, 0.6, 0.5, 0, 'lisse'], crepi: [2.2, 0.9, 1, 0.92, 0.2], beton: [3, 0.9, 1, 0.85, 0.3],
  neige: [3.2, 0.9, 1, 0.8, 0.45], glace: [6, 0.7, 1, 0.1, 1.5], papier: [2, 0.6, 1, 0.8, 0.3], toile: [1.5, 0.9, 1, 0.85, 0.25], biscuit: [1.9, 1, 1.15, 0.8, 0.3], mie: [1.7, 1.1, 1, 0.92, 0.2], creme: [2.6, 0.9, 1, 0.38, 0.65], glacage: [3, 0.8, 0.8, 0.14, 1.2, 0, 'creme'],
  sucre: [1.1, 1, 1, 0.5, 0.8], peau: [1.6, 0.8, 1, 0.5, 0.6], fruit: [2, 0.6, 1.1, 0.2, 1.1, 0, 'peau'], poil: [1.5, 0.9, 1.2, 0.85, 0.3], plume: [1.6, 0.8, 1.1, 0.7, 0.35], paille: [2, 1, 1.25, 0.85, 0.25],
};
const images = new Map(), L = new THREE.TextureLoader(), reflets = []; let env = null, demande = false;
export const image = (n) => { if (!images.has(n)) { const t = L.load(`/brume3d/r-${n}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; images.set(n, t); } return images.get(n); };
function reflete(m, renderer) { // le même ciel se reflète dans toutes les matières
  if (env) m.envMap = env; else reflets.push(m); if (demande) return m; demande = true;
  L.load('/brume3d/av-reflets.webp', (t) => { t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.PMREMGenerator(renderer); env = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose(); for (const q of reflets) { q.envMap = env; q.needsUpdate = true; } }); return m;
}
// Sens du fil (bois, écorce, poil…) : « x », « y » ou « z » ; par défaut, celui de l'image.
const AXE = { x: 'vPo.yxz; vec3 no = vNo.yxz', y: 'vPo.xyz; vec3 no = vNo.xyz', z: 'vPo.xzy; vec3 no = vNo.xzy' }, RETOUR = { x: 'g.yxz', y: 'g.xyz', z: 'g.xzy' };
const COUCHE = new Set(['bois', 'peint', 'metal']); // images dont le fil est à l'horizontale
// Ajoute le relief et le grain à une matière déjà prête. taille : largeur d'une image ; monde : grain posé sur le lieu et non sur l'objet.
export function grain(m, sorte, { axe = 'y', taille = 0, relief = 0, contraste = 0, monde = false } = {}) {
  const [t, r, c, , , , fichier] = SORTES[sorte], nom = fichier ?? sorte, avant = m.onBeforeCompile, cle = m.customProgramCacheKey(), couche = COUCHE.has(nom);
  const u = { tGrain: { value: image(nom) }, uGrain: { value: new THREE.Vector3(1 / (taille || t), relief || r, contraste || c) } }; m.userData.grain = u;
  m.onBeforeCompile = (s, q) => {
    avant?.call(m, s, q); Object.assign(s.uniforms, u);
    s.vertexShader = `varying vec3 vPo, vNo; varying mat3 vAxes;\n${s.vertexShader}`.replace('#include <project_vertex>', `#include <project_vertex>
      { mat3 a = mat3(1.);\n#ifdef USE_INSTANCING\n a = mat3(instanceMatrix); a[0] = normalize(a[0]); a[1] = normalize(a[1]); a[2] = normalize(a[2]);\n#endif
      ${monde ? 'vec4 pm = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\n pm = instanceMatrix * pm;\n#endif\n vPo = (modelMatrix * pm).xyz; vNo = normalize(mat3(modelMatrix) * a * normal); vAxes = mat3(viewMatrix);' : 'vPo = position; vNo = normal; vAxes = normalMatrix * a;'} }`);
    // Trois projections mélangées selon l'orientation ; g : pente du relief dans le repère de l'objet.
    const lu = (p) => `texture2D(tGrain, ${couche ? p.split('').reverse().map((k) => `po.${k}`).join(', ').replace(/^(.*)$/, 'vec2($1)') : `po.${p}`} * uGrain.x)`, pente = (v) => (couche ? `vec2(-${v}.y, -${v}.x)` : `${v}.xy`);
    s.fragmentShader = `uniform sampler2D tGrain; uniform vec3 uGrain; varying vec3 vPo, vNo; varying mat3 vAxes;\n${s.fragmentShader}`
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 po = ${AXE[axe]}; vec3 me = pow(abs(normalize(no)), vec3(5.)); me /= me.x + me.y + me.z; vec4 gX = ${lu('zy')}, gY = ${lu('xz')}, gZ = ${lu('xy')};
        gX.xy = gX.xy * 2. - 1.; gY.xy = gY.xy * 2. - 1.; gZ.xy = gZ.xy * 2. - 1.; vec2 pX = ${pente('gX')}, pY = ${pente('gY')}, pZ = ${pente('gZ')};
        vec3 g = me.x * vec3(0., -pX.y, pX.x) + me.y * vec3(pY.x, 0., -pY.y) + me.z * vec3(pZ.x, -pZ.y, 0.); g = ${RETOUR[axe]};
        float ton = (gX.b * me.x + gY.b * me.y + gZ.b * me.z - .5) * 2. * uGrain.z;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n diffuseColor.rgb = pow(max(diffuseColor.rgb, vec3(.002)), vec3(1. - ton * .45)) * clamp(1. + ton, .12, 2.); roughnessFactor = clamp(roughnessFactor - ton * .25, .05, 1.);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(normal + vAxes * g * uGrain.y);');
  };
  m.customProgramCacheKey = () => `grain-${axe}${couche ? 1 : 0}${monde ? 1 : 0}-${cle}`; return m;
}
export function reelle(cle, renderer, bake, vent = 0, o = {}) {
  if (cle === 'feuilles') { const t = L.load('/brume3d/pa-feuilles_couleur.webp'); t.colorSpace = THREE.SRGBColorSpace; return reflete(bake(new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, alphaTest: 0.35, side: THREE.DoubleSide, envMapIntensity: 0.3 }), vent), renderer); }
  if (cle === 'r-nuage') { // bords fondus et effilochés
    const m = bake(new THREE.MeshStandardMaterial({ roughness: 1, transparent: true, depthWrite: false, envMapIntensity: 0.4, ...o }), vent), avant = m.onBeforeCompile;
    m.onBeforeCompile = (s, q) => { avant.call(m, s, q); s.uniforms.tGrain = { value: image('crepi') }; s.vertexShader = `varying vec3 vPo;\n${s.vertexShader}`.replace('#include <project_vertex>', '#include <project_vertex>\n vPo = position;');
      s.fragmentShader = `uniform sampler2D tGrain; varying vec3 vPo;\n${s.fragmentShader}`.replace('#include <opaque_fragment>', `{ float f = abs(dot(normal, normalize(vViewPosition))), b = (texture2D(tGrain, vPo.xy * .11 + vPo.z * .05).b - .5) * 1.5 + (texture2D(tGrain, vPo.zy * .033 + vPo.x * .02).b - .5) * 2.4; diffuseColor.a *= smoothstep(.12, .95, f + b * .8) * .8; outgoingLight = mix(outgoingLight * 1.1, vec3(.9, .95, 1.02), .55); }\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => `nuage${vent}`; return m;
  }
  const [, sorte, axe] = cle.split('-'), d = SORTES[sorte]; if (!d) { console.error(`Matière inconnue : ${cle}`); return null; }
  return grain(reflete(bake(new THREE.MeshStandardMaterial({ roughness: d[3], metalness: d[5] ?? 0, envMapIntensity: d[4], ...o }), vent), renderer), sorte, { axe });
}
// Matière d'un objet fait en code (sol, tapis…), éclairée normalement.
export const simple = (renderer, sorte, o = {}, g = {}) => { const d = SORTES[sorte]; return grain(reflete(new THREE.MeshStandardMaterial({ roughness: d[3], metalness: d[5] ?? 0, envMapIntensity: d[4] * 0.5, ...o }), renderer), sorte, g); };
// Eau réaliste : vaguelettes en relief, reflet du ciel et éclats de soleil, posés sur la couleur « c » du lieu. w : point du monde, h : force des vagues.
export const EAU = `
  float eH(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
  float eV(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(eH(i), eH(i + vec2(1, 0)), f.x), mix(eH(i + vec2(0, 1)), eH(i + vec2(1, 1)), f.x), f.y); }
  float eW(vec2 q, float t){ mat2 m = mat2(.8, .6, -.6, .8); float a = 0.; vec2 p = q; a += eV(p * .32 + vec2(t * .22, t * .1)) * 1.; p = m * p; a += eV(p * .75 - vec2(t * .3, t * .16)) * .5; p = m * p; a += eV(p * 1.7 + vec2(-t * .4, t * .5)) * .22; p = m * p; a += (1. - abs(eV(p * 3.4 + vec2(t * .6, -t * .4)) * 2. - 1.)) * .09; return a; }
  vec3 eau(vec3 c, vec3 w, float t, float h, vec3 soleil, vec3 bas, vec3 haut){
    vec3 v = cameraPosition - w; float d = length(v), e = .05 + d * .0012, k = h / (1. + d * .012); v /= d; float a = eW(w.xz, t); vec3 n = normalize(vec3((a - eW(w.xz + vec2(e, 0.), t)) / e * k, 1., (a - eW(w.xz + vec2(0., e), t)) / e * k));
    vec3 r = reflect(-v, n); r.y = abs(r.y); float f = .03 + .97 * pow(1. - max(dot(n, v), 0.), 5.); c *= .72 + .5 * a * .62 + .35 * (n.x + n.z); c = mix(c, mix(bas, haut, pow(r.y, .55)), clamp(f * .85, 0., .8)); return c + vec3(1., .95, .82) * (pow(max(dot(r, normalize(soleil)), 0.), 420.) * 5. + pow(max(dot(r, normalize(soleil)), 0.), 40.) * .12); }\n`;
