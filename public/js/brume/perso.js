// Personnages des amis : modèle texturé découpé en morceaux, posé sur les mêmes membres que les personnages classiques.
// Chaque membre contient une « prise » aux mesures du personnage classique : lunettes, casques, maillots et autres accessoires des mini-jeux s'y ajustent seuls.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { PERSOS } from '/shared/personnages.js';
import { loadPack } from './paquet.js';
import { OS } from './os.js';
import { loadCaptures } from './capture.js';
import { loadNatif, creerNatif } from './natif.js';

const SERRE = 0.35, packs = new Map(), vide = new THREE.BufferGeometry(); vide.setAttribute('position', new THREE.Float32BufferAttribute([], 3)); vide.boundingSphere = new THREE.Sphere();
const PRISES = { tete: [[0, 0.158, 0.03], [0.56, 0.54, 0.54]], corps: [[0, 0.29, 0.03], [0.62, 0.863, 0.72]], bras: [[0, 0, 0], [0.9, 1.12, 0.9]], jambe: [[0, 0, 0], [0.85, 1.34, 0.9]] };
const LIBRES = { ...PRISES, corps: [[0, 0.29, 0.03], [0.68, 0.863, 0.8]], jambe: [[0, -0.2, 0], [0.92, 0.95, 0.92]] }; // accessoires ajoutés par-dessus, comme les patins
export async function loadPersos() {
  await Promise.all([loadCaptures(), ...PERSOS.map(async ({ id }) => {
    try {
      if (PERSOS.find((p) => p.id === id).natif) { const N = await loadNatif(id); packs.set(id, { natif: N, map: N.matiere.map, pivots: N.pivots, chute: 0, geos: [], plis: { bras: 0.075, jambe: 0.09 } }); return; }
      const [pack, map] = await Promise.all([loadPack(`perso_${id}`), new THREE.TextureLoader().loadAsync(`/brume3d/perso_${id}.webp`)]); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
      if (PERSOS.find((p) => p.id === id).matieres) { const m = await new THREE.TextureLoader().loadAsync(`/brume3d/perso_${id}_m.webp`).catch(() => null); if (m) { m.anisotropy = 4; map.userData.matieres = m; } }
      if (PERSOS.find((p) => p.id === id).normales) { const m = await new THREE.TextureLoader().loadAsync(`/brume3d/perso_${id}_n.webp`).catch(() => null); if (m) { m.anisotropy = 4; map.userData.normales = m; } } // relief fin des modèles très détaillés // brillance, métal, relief : seulement pour les personnages qui en ont
      const profil = PERSOS.find((p) => p.id === id).bras; if (profil) for (const p of pack) if (p.name.startsWith('bras')) arrondir(p.geo, profil);
      const { pivots, chute } = pack.table, couture = PERSOS.find((p) => p.id === id).couture, M = new THREE.Matrix4(), v = new THREE.Vector3(); // part du bras de chaque point, la même des deux côtés de la couture
      for (const p of pack) { const cle = p.name.split('.')[0]; if (PERSOS.find((q) => q.id === id).poids) { if (cle.startsWith('bras') || cle === 'corps') p.geo.userData.couture = true; continue; } if (!cle.startsWith('bras') && cle !== 'corps') continue; const P = p.geo.attributes.position, T = p.geo.attributes.teinte; p.geo.userData.couture = true; M.identity(); if (cle !== 'corps') M.makeRotationZ(chute * (cle === 'brasD' ? 1 : -1)).setPosition(...pivots[cle]); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); T.setY(i, partBras(Math.abs(v.x), v.y, couture)); } }
      const fiche0 = PERSOS.find((p) => p.id === id); map.userData.epaule = fiche0.mesures?.epaule ?? null; const lots = pack.map((p) => [...p.name.split('.'), p.geo]), borne = (x, a, b) => Math.min(b, Math.max(a, x));
      packs.set(id, { plis: { bras: borne(demi(lots, ['brasG', 'brasD'], fiche0.mesures?.bras.pli ?? -0.29), 0.06, 0.1), jambe: borne(demi(lots, ['jambeG', 'jambeD'], fiche0.mesures?.jambe.pli ?? -0.31), 0.07, 0.115) }, map, pivots: pack.table.pivots, chute: pack.table.chute, geos: pack.map((p) => [...p.name.split('.'), p.geo]) });
    } catch (e) { console.warn(`Personnage ${id} indisponible, version classique utilisée.`, e); }
  })]);
}
// Épaisseur du membre à la hauteur du pli : un pli deux fois plus long que l'épaisseur se courbe sans s'écraser.
const demi = (geos, cles, y) => { const d = []; for (const [k, , g] of geos) if (cles.includes(k)) { const P = g.attributes.position; let a = 9, b = -9; for (let i = 0; i < P.count; i++) if (Math.abs(P.getY(i) - y) < 0.035) { a = Math.min(a, P.getZ(i)); b = Math.max(b, P.getZ(i)); } if (b > a) d.push((b - a) / 2); } return d.length ? Math.max(...d) : 0.07; };
// Avancée du torse à hauteur des avant-bras croisés, mesurée sur le modèle : chaque skin, présent ou futur, croise les bras devant son propre ventre.
const devant = (geos, [, py, pz]) => { let z = 0; for (const [k, , g] of geos) if (k === 'corps') { const P = g.attributes.position; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i)) < 0.14 && Math.abs(P.getY(i) + py - 0.98) < 0.07) z = Math.max(z, P.getZ(i) + pz); } return z || 0.16; };
export const connu = (id) => packs.has(id);

// Raccord entre le tronc et un membre : chaque point tourne d'une part de l'angle du membre autour de l'épaule ou de la hanche, ce qui garde la manche ronde ;
// au bord, il suit exactement le tronc (bassin, taille, buste), sans fente.
const SOUPLE = `uniform mat4 uTronc[3]; uniform mat4 uPose; uniform vec3 uEch; uniform vec4 uAxe; uniform float uTaille, uSerre;
vec3 tourne(vec3 p, float a) { float c = cos(a), s = sin(a); return p * c + cross(uAxe.xyz, p) * s + uAxe.xyz * dot(uAxe.xyz, p) * (1. - c); }
vec3 surTronc(vec3 p) { vec4 q = vec4(p, 1.); float y = (uPose * q).y, a = smoothstep(uTaille - .16, uTaille, y), b = smoothstep(uTaille, uTaille + .24, y); return ((uTronc[0] * (1. - a) + uTronc[1] * (a - b) + uTronc[2] * b) * q).xyz; }
`;
// Épaules : le tissu du tronc suit aussi une part du bras, des deux côtés de la couture ; l'épaule monte et se referme quand le bras se lève.
const EPAULE = `uniform mat4 uVers[2], uDepuis[2], uPoseInv[2]; uniform vec3 uEchs[2]; uniform vec4 uAxes[2]; uniform float uSerre;
vec3 autour(vec3 p, vec4 r, float a) { float c = cos(a), s = sin(a); return p * c + cross(r.xyz, p) * s + r.xyz * dot(r.xyz, p) * (1. - c); }
`;
const lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Part du bras pour un point du corps au repos ; d : distance à la couture, de l'aisselle au haut de l'épaule.
const partBras = (x, y, [ax, ay, hx, hy]) => { const l = Math.hypot(hx - ax, hy - ay), d = ((x - ax) * (hy - ay) + (y - ay) * (ax - hx)) / l, bas = lisse(ay - 0.08, ay + 0.1, y) * lisse(0.06, 0.13, x); return lisse(-0.06, 0.06, d) * (bas + (1 - bas) * lisse(0, 0.045, d)); };
// Bras trop fins et plats sur le modèle : la peau est ramenée vers une section ronde, au rayon voulu à chaque hauteur [hauteur, rayon] ; la main n'est pas touchée.
function arrondir(geo, profil) {
  const P = geo.attributes.position, T = geo.attributes.teinte, haut = profil[0][0], bas = profil.at(-1)[0], N = 24, bornes = Array.from({ length: N + 1 }, () => [9, -9, 9, -9]), rang = (y) => (haut - y) / (haut - bas) * N, dedans = (i) => T.getX(i) > 0.5 && P.getY(i) <= haut + 0.02 && P.getY(i) >= bas - 0.02;
  for (let i = 0; i < P.count; i++) if (dedans(i)) for (let k = Math.round(rang(P.getY(i))) - 1, f = k + 2; k <= f; k++) { const b = bornes[k]; if (b) { b[0] = Math.min(b[0], P.getX(i)); b[1] = Math.max(b[1], P.getX(i)); b[2] = Math.min(b[2], P.getZ(i)); b[3] = Math.max(b[3], P.getZ(i)); } }
  const brut = bornes.map((b) => (b[0] > 8 ? null : [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2])), axe = brut.map((_, k) => { const l = [-2, -1, 0, 1, 2].map((d) => brut[k + d]).filter(Boolean); return l.length ? [0, 1].map((c) => l.reduce((t, x) => t + x[c], 0) / l.length) : [0, 0]; });
  for (let i = 0; i < P.count; i++) if (dedans(i)) {
    const y = P.getY(i), u = Math.min(N - 0.001, Math.max(0, rang(y))), k = Math.floor(u), f = u - k, cx = axe[k][0] + (axe[k + 1][0] - axe[k][0]) * f, cz = axe[k][1] + (axe[k + 1][1] - axe[k][1]) * f, dx = P.getX(i) - cx, dz = P.getZ(i) - cz, d = Math.hypot(dx, dz) || 1; let j = 1; while (j < profil.length - 1 && y < profil[j][0]) j++;
    const [ya, ra, fa = 1] = profil[j - 1], [yb, rb, fb = 1] = profil[j], t = Math.min(1, Math.max(0, (ya - y) / (ya - yb))), rayon = ra + (rb - ra) * t, force = (fa + (fb - fa) * t) * 0.85, n = d + (rayon - d) * force; P.setX(i, cx + dx / d * n); P.setZ(i, cz + dz / d * n);
  }
}
function matiere(map, U, repos = null, tissu = null, epaules = null, clin = null, trous = false, lisseBouche = null) { // repos : place du membre s'il restait collé au tronc ; le tissu s'étire entre les deux selon « teinte.y »
  // texture du modèle, teint modifiable sur la peau seulement (attribut « teinte »), même liseré de lumière que les autres personnages
  const m = new THREE.MeshStandardMaterial({ roughness: 0.62, side: repos || trous ? THREE.DoubleSide : THREE.FrontSide }); m.onBeforeCompile = (s) => {
    s.uniforms.uMap = { value: map }; if (map.userData.matieres) s.uniforms.uMat = { value: map.userData.matieres }; if (map.userData.normales) s.uniforms.uNor = { value: map.userData.normales }; s.uniforms.uC = U.c; s.uniforms.uK = U.k; if (repos) { s.uniforms.uTronc = { value: repos.tronc }; s.uniforms.uEch = { value: repos.ech }; s.uniforms.uAxe = { value: repos.axe }; s.uniforms.uTaille = { value: repos.taille }; s.uniforms.uPose = { value: repos.pose }; s.uniforms.uSerre = { value: repos.serre }; }
    s.vertexShader = `attribute vec3 teinte; varying vec2 vU; varying float vP;\n${repos ? SOUPLE : ''}${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vU = uv; vP = teinte.x;');
    if (repos) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n float libre = teinte.y; objectNormal = tourne(objectNormal, uAxe.w * (1. - libre));')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n float serre = 1. - (uSerre > 0. ? mix(1.15, uSerre, smoothstep(1., 1.17, (uPose * vec4(position, 1.)).y)) : 0.) * (1. - cos(uAxe.w * .5)) * 4. * libre * (1. - libre); transformed = mix(uEch, vec3(1.), libre) * serre * tourne(position, uAxe.w * (1. - libre)) + (surTronc(position) - uEch * tourne(position, uAxe.w)) * (1. - libre);');
    if (epaules) { for (const k of ['uVers', 'uDepuis', 'uPoseInv', 'uEchs', 'uAxes', 'uSerre']) s.uniforms[k] = { value: epaules[k] };
      s.vertexShader = EPAULE + s.vertexShader.replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>\n int c = position.x < 0. ? 0 : 1; float libre = teinte.y; if (libre > 0.) objectNormal = mix(objectNormal, normalize(mat3(uVers[c]) * autour(mat3(uPoseInv[c]) * normal, uAxes[c], uAxes[c].w * (1. - libre))), smoothstep(0., .1, libre));')
        .replace('#include <skinning_vertex>', '#include <skinning_vertex>\n if (libre > 0.) { vec3 p = (uPoseInv[c] * vec4(position, 1.)).xyz, colle = (uDepuis[c] * vec4(transformed, 1.)).xyz; float serre = 1. - mix(1.15, uSerre, smoothstep(1., 1.17, position.y)) * (1. - cos(uAxes[c].w * .5)) * 4. * libre * (1. - libre); transformed = (uVers[c] * vec4(mix(uEchs[c], vec3(1.), libre) * serre * autour(p, uAxes[c], uAxes[c].w * (1. - libre)) + (colle - uEchs[c] * autour(p, uAxes[c], uAxes[c].w)) * (1. - libre), 1.)).xyz; }');
    }
    s.fragmentShader = `uniform sampler2D uMap; uniform vec3 uC; uniform float uK; varying vec2 vU; varying float vP;\n${s.fragmentShader}`.replace('#include <map_fragment>', `#include <map_fragment>\n vec3 tx = texture2D(uMap, vU${map.userData.normales ? ', -1.' : ''}).rgb;${trous ? ' if (texture2D(uMap, vU).a < .5) discard;' : ''}${tissu ? ` if (tx.b > tx.r + .03) tx = vec3(${new THREE.Color(tissu).toArray().map((v) => v.toFixed(3))});` : ''} diffuseColor.rgb = mix(tx, uC * clamp(dot(tx, vec3(.3, .59, .11)) * 2.2, .25, 1.15), uK * smoothstep(.3, .9, vP));`)
      .replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.) * .35 * (.4 + .6 * normal.y) * vec3(.9, .95, 1.3) * 2.;\n#include <opaque_fragment>');
    if (map.userData.matieres) s.fragmentShader = s.fragmentShader.replace('uniform sampler2D uMap;', 'uniform sampler2D uMap, uMat;').replace('#include <roughnessmap_fragment>', 'vec3 mt = texture2D(uMat, vU).rgb; float roughnessFactor = clamp(mt.r, .05, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mt.g * .35;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx); float de = dot(dx, r1); vec2 dh = vec2(texture2D(uMat, vU + dFdx(vU)).b - mt.b, texture2D(uMat, vU + dFdy(vU)).b - mt.b) * .0025; normal = normalize(abs(de) * normal - sign(de) * (dh.x * r1 + dh.y * r2));');
    if (map.userData.normales) s.fragmentShader = s.fragmentShader.replace('uniform sampler2D uMap', 'uniform sampler2D uNor; uniform sampler2D uMap').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n { vec3 nm = texture2D(uNor, vU).xyz * 2. - 1., e0 = dFdx(-vViewPosition), e1 = dFdy(-vViewPosition), q1 = cross(e1, normal), q0 = cross(normal, e0); vec2 u0 = dFdx(vU), u1 = dFdy(vU); vec3 tt = q1 * u0.x + q0 * u1.x, bb = q1 * u0.y + q0 * u1.y; float dt = max(dot(tt, tt), dot(bb, bb)), ec = dt == 0. ? 0. : inversesqrt(dt); normal = normalize(tt * (nm.x * ec) + bb * (nm.y * ec) + normal * nm.z); }');
    if (clin) { // paupière qui descend, peinte sur l'œil du modèle
      s.uniforms.uYeux = clin.yeux; s.uniforms.uClin = clin.k; s.uniforms.uPaup = clin.peau; s.vertexShader = `varying vec3 vO;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vO = position;');
      s.fragmentShader = `uniform vec4 uYeux; uniform float uClin; uniform vec3 uPaup; varying vec3 vO;\n${s.fragmentShader}`.replace('diffuseColor.rgb = mix(tx,', 'float ferme = 0.; if (uClin > .02 && texture2D(uMat, vU).r < .3 && distance(vec3(abs(vO.x), vO.yz), uYeux.xyz) < uYeux.w) { float bas = uYeux.y + mix(.014, -.018, uClin); ferme = step(bas, vO.y); tx = mix(tx, uPaup * mix(.3, 1., smoothstep(bas, bas + .004, vO.y)), ferme); } diffuseColor.rgb = mix(tx,').replace('clamp(mt.r, .05, 1.)', 'mix(clamp(mt.r, .05, 1.), .6, ferme)');
    }
    if (lisseBouche) { // sourire du modèle : les coins de la bouche redescendent et se rapprochent
      s.uniforms.uBouche = lisseBouche.place; s.uniforms.uNeutre = lisseBouche.k; s.vertexShader = `uniform vec3 uBouche; uniform float uNeutre;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n if (uNeutre > 0. && position.z > 0.) { float bx = abs(position.x) / uBouche.y; float bk = uNeutre * (1. - smoothstep(1.05, 1.7, bx)) * (1. - smoothstep(.03, .075, abs(position.y - uBouche.x - uBouche.z * .5))); transformed.y -= bk * uBouche.z * min(bx * bx, 1.); transformed.x *= 1. - bk * .22; }');
    }
    if (map.userData.epaule) s.vertexShader = s.vertexShader.replaceAll('smoothstep(1., 1.17,', `smoothstep(${map.userData.epaule.map((v) => v.toFixed(3)).join(', ')},`);
  }; m.customProgramCacheKey = () => (map.userData.epaule ? `epaule${map.userData.epaule}-` : '') + (clin ? 'clin-' : '') + (lisseBouche ? 'bouche-' : '') + (trous ? 'trous-' : '') + (map.userData.matieres ? 'matieres-' : '') + (map.userData.normales ? 'normales-' : '') + (repos ? `perso-manche${tissu ?? ''}` : epaules ? 'perso-epaules' : 'perso'); return m;
}
// Mimiques : chaque état du personnage donne une expression ; on glisse de l'une à l'autre, et la parole s'ajoute par-dessus.
const NEUTRE = { sourire: 0.12 };
const MIMES = {
  rire: (T) => ({ sourire: 1, plisse: 0.75, surprise: 0.25, ouvre: 0.42 + 0.28 * Math.sin(T * 17) * Math.max(0, Math.sin(T * 2.3) + 0.4) }), sourire: () => ({ sourire: 0.95, plisse: 0.35, dents: 0.22 }), triste: () => ({ triste: 1, peine: 1, clos: 0.15 }),
  peur: (T) => ({ ouvre: 0.8 + 0.08 * Math.sin(T * 30), surprise: 1, grand: 1, rond: 0.25 }), colere: () => ({ colere: 1, dents: 0.85, plisse: 0.35 }), mal: () => ({ clos: 0.9, dents: 1, colere: 0.8, plisse: 0.6 }), sonne: (T) => ({ peine: 0.8, ouvre: 0.22, triste: 0.4, clos: 0.35 + 0.15 * Math.sin(T * 3), regardX: Math.sin(T * 6), regardY: Math.cos(T * 6) }), effort: () => ({ colere: 0.45, dents: 0.3, ouvre: 0.12 }), surprise: () => ({ surprise: 0.9, grand: 0.9, ouvre: 0.4, rond: 0.7 }),
};
function creerMimique(face, clos) {
  const noms = face.geometry.userData.mouv, val = Object.fromEntries(noms.map((n) => [n, 0])), inf = face.morphTargetInfluences; let voix = 0, forcee = null;
  const choisit = ({ sourire: s, etat, vy, T, neutre }) => { if (neutre) return () => ({}); if (forcee) return MIMES[forcee] ?? (() => NEUTRE); if (etat === 'sonne') return MIMES.sonne; if (etat === 'ecrase') return MIMES.mal; if (etat === 'charge') return MIMES.colere; if (etat === 'air' && vy < -1.5) return MIMES.peur; if (etat === 'saut') return MIMES.effort; if (s >= 1.38) return MIMES.rire; if (s > 1.05) return MIMES.sourire; if (s === 0.6) return MIMES.colere; if (s < 0) return MIMES.triste; return () => NEUTRE; };
  const f = (dt, e) => {
    const but = choisit(e)(e.T), k = 1 - Math.exp(-dt * 13); for (const n of noms) val[n] += ((but[n] ?? 0) - val[n]) * k;
    const syl = voix * (0.45 + 0.55 * Math.abs(Math.sin(e.T * 11) * Math.sin(e.T * 6.3 + 1))), r = voix * Math.max(0, Math.sin(e.T * 4.7)) * 0.6;
    noms.forEach((n, i) => { inf[i] = val[n]; }); const met = (n, v) => { const i = noms.indexOf(n); if (i >= 0) inf[i] = v(inf[i]); };
    met('ouvre', (v) => Math.min(1.05, v + syl * 0.5)); met('rond', (v) => Math.min(1, v + r)); met('clos', (v) => (clos() ? 1 : Math.max(v, e.clin))); met('regardX', (v) => v + Math.max(-1, Math.min(1, e.regard[0] * 1.6))); met('regardY', (v) => v + Math.max(-1, Math.min(1, e.regard[1] * 1.6)));
    if (inf[noms.indexOf('clos')] > 0.5) met('grand', () => 0);
  };
  f.face = face; f.parle = (v) => { voix = v; }; f.force = (n) => { forcee = n; }; return f; // parle : volume de la voix, 0 à 1 ; force : expression imposée, null pour revenir au jeu
}
export function membresPerso(id, color, body) {
  const { map, pivots, chute, geos, plis, natif: N } = packs.get(id), fiche = PERSOS.find((p) => p.id === id), U = { c: { value: new THREE.Color() }, k: { value: 0 } }, peau0 = new THREE.Color(fiche.peau), uni = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), clin = fiche.yeux && map.userData.matieres && !fiche.visage ? { yeux: { value: new THREE.Vector4(fiche.yeux[0], fiche.yeux[1] - pivots.tete[1], fiche.yeux[2], fiche.yeux[3]) }, k: { value: 0 }, peau: { value: new THREE.Color(fiche.peau).multiply(new THREE.Color(0.68, 0.58, 0.5)) } } : null, droite = fiche.sourire ? { place: { value: new THREE.Vector3(fiche.sourire[0] - pivots.tete[1], fiche.sourire[1], fiche.sourire[2]) }, k: { value: 0 } } : null, mat = matiere(map, U, null, null, null, clin, false, droite), matMeches = fiche.visage ? matiere(map, U, null, null, null, null, true) : mat, epaules = { uVers: [new THREE.Matrix4(), new THREE.Matrix4()], uDepuis: [new THREE.Matrix4(), new THREE.Matrix4()], uPoseInv: [new THREE.Matrix4(), new THREE.Matrix4()], uEchs: [], uAxes: [], uSerre: SERRE }, matTronc = matiere(map, U, null, null, epaules), inv = new THREE.Matrix4(), peau = uni(fiche.peau, 0.55);
  const repere = (nom, m) => { const o = new THREE.Mesh(vide, m); o.name = nom; o.userData.partage = true; o.frustumCulled = false; return o; }; // porte une matière que les mini-jeux viennent chercher
  const membre = (cle, genre, flip = 1) => {
    const g = new THREE.Group(), [p, s] = PRISES[genre], [pl, sl] = LIBRES[genre], dedans = new THREE.Group(), libre = new THREE.Group(); g.position.set(...pivots[cle]); dedans.scale.set(s[0] * flip, s[1], s[2]); dedans.position.set(...p); g.add(dedans, libre); libre.scale.set(...(fiche.accessoires?.[genre] ?? sl)); libre.position.set(...(fiche.places?.[genre] ?? pl)); if (genre === 'tete') libre.position.y += fiche.monte ?? 0;
    const souple = genre === 'bras' || genre === 'jambe', repos = souple ? { tronc: [0, 1, 2].map(() => new THREE.Matrix4()), ech: new THREE.Vector3(1, 1, 1), serre: genre === 'bras' ? SERRE : 0, pose: new THREE.Matrix4(), axe: new THREE.Vector4(1, 0, 0, 0), taille: TAILLE } : null, pose = souple && repos.pose.makeRotationZ(genre === 'bras' ? chute * (cle === 'brasD' ? 1 : -1) : 0).setPosition(...pivots[cle]), M = souple ? matiere(map, U, repos, genre === 'bras' ? fiche.manches : null) : genre === 'corps' ? matTronc : mat;
    if (genre === 'bras') { const i = cle === 'brasG' ? 0 : 1; epaules.uPoseInv[i].copy(pose).invert(); epaules.uEchs[i] = repos.ech; epaules.uAxes[i] = repos.axe; bras[i] = [g, repos]; }
    for (const [k, nom, geo] of geos) if (k === cle) { const m = new THREE.Mesh(geo, nom === 'meches' ? matMeches : M); if (geo.userData.mouv) face = m; if (souple) m.onBeforeRender = () => { suit(g, repos, genre); m.material.uniformsNeedUpdate = true; }; else if (genre === 'corps') m.onBeforeRender = () => { bras.forEach(([b, rep], i) => { suit(b, rep, 'bras'); epaules.uDepuis[i].copy(inv).multiply(torse.matrix); epaules.uVers[i].copy(epaules.uDepuis[i]).invert(); }); m.material.uniformsNeedUpdate = true; }; m.name = nom; m.castShadow = m.receiveShadow = true; m.userData.partage = true; m.scale.set(flip / s[0], 1 / s[1], 1 / s[2]); m.position.set(-p[0] / s[0] * flip, -p[1] / s[1], -p[2] / s[2]); dedans.add(m); }
    g.add = (...l) => { libre.add(...l); return g; }; body.add(g); return g;
  };
  if (fiche.visage) mat.side = THREE.DoubleSide; let face = null; const TAILLE = fiche.mesures?.taille ?? 0.86, q = new THREE.Quaternion(), rien = new THREE.Vector3(), t = new THREE.Vector3(), m = new THREE.Matrix4(), ech = new THREE.Matrix4(), bras = [], v0 = new THREE.Vector3(); let ossature = null;
  const suit = (g, repos, genre) => { // place du tronc vue depuis le membre, et rotation qui les sépare
    ossature ??= torse.children[0].children.find((o) => o.skeleton)?.skeleton; inv.multiplyMatrices(g.parent.matrix, g.matrix).invert(); if (g.parent === body) inv.copy(g.matrix).invert();
    [OS.BASSIN, OS.TAILLE, OS.BUSTE].forEach((k, i) => { const M = repos.tronc[i].copy(inv).multiply(torse.matrix); if (ossature) M.multiply(ossature.bones[k].matrixWorld); M.multiply(repos.pose); });
    repos.ech.set(1 / g.scale.x, 1 / g.scale.y, 1 / g.scale.z); m.copy(repos.tronc[genre === 'bras' ? 2 : 0]).premultiply(ech.makeScale(g.scale.x, g.scale.y, g.scale.z)).decompose(t, q, rien); if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); const s = Math.hypot(q.x, q.y, q.z); if (s > 1e-5) repos.axe.set(q.x / s, q.y / s, q.z / s, 2 * Math.atan2(s, q.w)); else repos.axe.w = 0;
  };
  const torse = membre('corps', 'corps'), head = membre('tete', 'tete'), aL = membre('brasG', 'bras'), aR = membre('brasD', 'bras', -1), lL = membre('jambeG', 'jambe', -1), lR = membre('jambeD', 'jambe');
  torse.children[0].add(repere('fixe', uni('#ffffff', 0.32))); const short = repere('shirt', uni(COLORS[color % 8], 0.78)); torse.children[0].children.unshift(short); short.parent = torse.children[0];
  head.add(repere('skin', peau), repere('fixe', uni('#ffffff', 0.32)));
  // Yeux fermés quand un mini-jeu cache les iris (il pose alors ses propres yeux).
  const paupieres = [-1, 1].map((c) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 12), peau); o.scale.set(1, 0.95, 0.4); o.position.set(c * 0.127, 0.03, 0.245); o.visible = false; o.name = 'paupiere'; head.add(o); return o; }), iris = repere('iris', peau);
  let clos = false; const cligne = (k) => { if (fiche.visage || fiche.natif) return; if (clin) { clin.k.value = clos ? 1 : k; return; } for (const o of paupieres) { o.visible = clos || k > 0.15; o.scale.y = clos ? 0.95 : 0.95 * Math.max(0.3, k); } };
  Object.defineProperty(iris, 'visible', { get: () => true, set: (v) => { clos = !v; cligne(0); } }); THREE.Group.prototype.add.call(head, iris);
  const natif = N ? creerNatif(N, U, fiche.teinte) : null; if (natif) { const la = { tete: head, corps: torse, brasG: aL, brasD: aR, jambeG: lL, jambeD: lR }, nom = { tete: 'crane', corps: 'shirt', brasG: 'skin', brasD: 'skin', jambeG: 'pants', jambeD: 'pants' }; for (const [cle, m] of natif.meshes) { const g = la[cle], d = g.children[0], s = d.scale, p = d.position; m.name = nom[cle]; m.userData.os = g; m.scale.set(1 / s.x, 1 / s.y, 1 / s.z); m.position.set(-p.x / s.x, -p.y / s.y, -p.z / s.z); d.add(m); } body.parent.add(natif.arm); }
  const mimique = fiche.visage && face ? creerMimique(face, () => clos) : null;
  return { natif, mimique, parle: mimique?.parle, torse, head, aL, aR, lL, lR, ecart: Math.abs(pivots.brasG[0]), maillot: fiche.maillot, ventre: fiche.ventre ?? [0.62, 0.93], casque: [1.2, 0.1], cligne, neutre: droite && ((oui, k) => { droite.k.value += ((oui ? 1 : 0) - droite.k.value) * k; }),
    epaules: natif ? null : () => { for (const [g] of bras) g.position.y = pivots.brasG[1] + 0.015 + 0.04 * (1 - v0.set(0, 1, 0).applyQuaternion(g.quaternion).y); }, // l'épaule monte avec le bras
    mesures: { bras: { pli: -0.29, bout: -0.5, ...(N?.mesures ?? fiche.mesures)?.bras, large: plis.bras }, jambe: { pli: -0.31, bout: -0.6, long: 0.7, ...(N?.mesures ?? fiche.mesures)?.jambe, large: plis.jambe }, taille: TAILLE, demarche: !!fiche.demarche, devant: N ? N.devant : devant(geos, pivots.corps) }, teint(c, k) { U.c.value.set(c); U.k.value = k; peau.color.copy(peau0).lerp(U.c.value, k); } };
}
