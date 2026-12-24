// Personnages des amis : modèle texturé découpé en morceaux, posé sur les mêmes membres que les personnages classiques.
// Chaque membre contient une « prise » aux mesures du personnage classique : lunettes, casques, maillots et autres accessoires des mini-jeux s'y ajustent seuls.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { PERSOS } from '/shared/personnages.js';
import { loadPack } from './paquet.js';

const packs = new Map(), vide = new THREE.BufferGeometry(); vide.setAttribute('position', new THREE.Float32BufferAttribute([], 3)); vide.boundingSphere = new THREE.Sphere();
const PRISES = { tete: [[0, 0.158, 0.03], [0.56, 0.54, 0.54]], corps: [[0, 0.29, 0.03], [0.62, 0.863, 0.72]], bras: [[0, 0, 0], [0.9, 1.12, 0.9]], jambe: [[0, 0, 0], [0.85, 1.34, 0.9]] };
const LIBRES = { ...PRISES, corps: [[0, 0.29, 0.03], [0.68, 0.863, 0.8]], jambe: [[0, -0.2, 0], [0.92, 0.95, 0.92]] }; // accessoires ajoutés par-dessus, comme les patins
export async function loadPersos() {
  await Promise.all(PERSOS.map(async ({ id }) => {
    try {
      const [pack, map] = await Promise.all([loadPack(`perso_${id}`), new THREE.TextureLoader().loadAsync(`/brume3d/perso_${id}.webp`)]); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
      packs.set(id, { map, pivots: pack.table.pivots, chute: pack.table.chute, geos: pack.map((p) => [...p.name.split('.'), p.geo]) });
    } catch (e) { console.warn(`Personnage ${id} indisponible, version classique utilisée.`, e); }
  }));
}
export const connu = (id) => packs.has(id);

function matiere(map, U, repos = null, tissu = null) { // repos : place du membre s'il restait collé au tronc ; le tissu s'étire entre les deux selon « teinte.y »
  // texture du modèle, teint modifiable sur la peau seulement (attribut « teinte »), même liseré de lumière que les autres personnages
  const m = new THREE.MeshStandardMaterial({ roughness: 0.62, side: repos ? THREE.DoubleSide : THREE.FrontSide }); m.onBeforeCompile = (s) => {
    s.uniforms.uMap = { value: map }; s.uniforms.uC = U.c; s.uniforms.uK = U.k; if (repos) s.uniforms.uR = { value: repos };
    s.vertexShader = `attribute vec3 teinte; varying vec2 vU; varying float vP;\n${repos ? 'uniform mat4 uR;\n' : ''}${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vU = uv; vP = teinte.x;');
    if (repos) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n objectNormal = normalize(mix(normalize(mat3(uR) * objectNormal), objectNormal, teinte.y));').replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed = mix((uR * vec4(position, 1.)).xyz, position, teinte.y);');
    s.fragmentShader = `uniform sampler2D uMap; uniform vec3 uC; uniform float uK; varying vec2 vU; varying float vP;\n${s.fragmentShader}`.replace('#include <map_fragment>', `#include <map_fragment>\n vec3 tx = texture2D(uMap, vU).rgb;${tissu ? ` if (tx.b > tx.r + .03) tx = vec3(${new THREE.Color(tissu).toArray().map((v) => v.toFixed(3))});` : ''} diffuseColor.rgb = mix(tx, uC * clamp(dot(tx, vec3(.3, .59, .11)) * 2.2, .25, 1.15), uK * smoothstep(.3, .9, vP));`)
      .replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.) * .35 * (.4 + .6 * normal.y) * vec3(.9, .95, 1.3) * 2.;\n#include <opaque_fragment>');
  }; m.customProgramCacheKey = () => (repos ? `perso-souple${tissu ?? ''}` : 'perso'); return m;
}
export function membresPerso(id, color, body) {
  const { map, pivots, chute, geos } = packs.get(id), fiche = PERSOS.find((p) => p.id === id), U = { c: { value: new THREE.Color() }, k: { value: 0 } }, peau0 = new THREE.Color(fiche.peau), uni = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), mat = matiere(map, U), inv = new THREE.Matrix4(), peau = uni(fiche.peau, 0.55);
  const repere = (nom, m) => { const o = new THREE.Mesh(vide, m); o.name = nom; o.userData.partage = true; o.frustumCulled = false; return o; }; // porte une matière que les mini-jeux viennent chercher
  const membre = (cle, genre, flip = 1) => {
    const g = new THREE.Group(), [p, s] = PRISES[genre], [pl, sl] = LIBRES[genre], dedans = new THREE.Group(), libre = new THREE.Group(); g.position.set(...pivots[cle]); dedans.scale.set(s[0] * flip, s[1], s[2]); dedans.position.set(...p); g.add(dedans, libre); libre.scale.set(...sl); libre.position.set(...pl);
    const souple = genre === 'bras' || genre === 'jambe', repos = souple ? new THREE.Matrix4() : null, pose = souple && new THREE.Matrix4().makeRotationZ(genre === 'bras' ? chute * (cle === 'brasD' ? 1 : -1) : 0).setPosition(...pivots[cle]), M = souple ? matiere(map, U, repos, genre === 'bras' ? fiche.manches : null) : mat;
    for (const [k, nom, geo] of geos) if (k === cle) { const m = new THREE.Mesh(geo, M); if (souple) m.onBeforeRender = () => { repos.multiplyMatrices(torse.matrix, pose).premultiply(inv.copy(g.matrix).invert()); m.material.uniformsNeedUpdate = true; }; m.name = nom; m.castShadow = m.receiveShadow = true; m.userData.partage = true; m.scale.set(flip / s[0], 1 / s[1], 1 / s[2]); m.position.set(-p[0] / s[0] * flip, -p[1] / s[1], -p[2] / s[2]); dedans.add(m); }
    g.add = (...l) => { libre.add(...l); return g; }; body.add(g); return g;
  };
  const torse = membre('corps', 'corps'), head = membre('tete', 'tete'), aL = membre('brasG', 'bras'), aR = membre('brasD', 'bras', -1), lL = membre('jambeG', 'jambe', -1), lR = membre('jambeD', 'jambe');
  torse.children[0].add(repere('fixe', uni('#ffffff', 0.32))); const short = repere('shirt', uni(COLORS[color % 8], 0.78)); torse.children[0].children.unshift(short); short.parent = torse.children[0];
  head.add(repere('skin', peau), repere('fixe', uni('#ffffff', 0.32)));
  // Yeux fermés quand un mini-jeu cache les iris (il pose alors ses propres yeux).
  const paupieres = [-1, 1].map((c) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 12), peau); o.scale.set(1, 0.95, 0.4); o.position.set(c * 0.127, 0.03, 0.245); o.visible = false; o.name = 'paupiere'; head.add(o); return o; }), iris = repere('iris', peau);
  let clos = false; const cligne = (k) => { for (const o of paupieres) { o.visible = clos || k > 0.15; o.scale.y = clos ? 0.95 : 0.95 * Math.max(0.3, k); } };
  Object.defineProperty(iris, 'visible', { get: () => true, set: (v) => { clos = !v; cligne(0); } }); THREE.Group.prototype.add.call(head, iris);
  return { torse, head, aL, aR, lL, lR, ecart: Math.abs(pivots.brasG[0]), maillot: fiche.maillot, ventre: [0.62, 0.93], casque: [1.2, 0.1], cligne, mesures: { bras: { pli: -0.29, bout: -0.5, large: 0.09 }, jambe: { pli: -0.31, bout: -0.6, large: 0.1, long: 0.7 }, taille: 0.86 }, teint(c, k) { U.c.value.set(c); U.k.value = k; peau.color.copy(peau0).lerp(U.c.value, k); } };
}
