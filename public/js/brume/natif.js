// Personnage importé tel quel : le modèle Meshy de CapS garde ses points, ses poids, son squelette et ses animations. Seule une échelle unique le met à la taille du jeu.
// Une animation du fichier est lue directement sur le squelette. Les autres mouvements (mini-jeux, sauts, accueil) n'existent pas dans le fichier : le même squelette suit alors la pose calculée par gestes.js.
// Le maillage est seulement rangé en six morceaux (tête, tronc, bras, jambes) qui partagent le squelette, pour que les mini-jeux puissent cacher une partie du corps ou y accrocher un accessoire.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { CAPTURES } from '/shared/captures.js';

const HAUT = 1.9, V = (...a) => new THREE.Vector3(...a), Q = () => new THREE.Quaternion(), M = () => new THREE.Matrix4(), BAS = V(0, -1, 0), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), nu = (n) => n.replace(/^mixamorig:?/, '');
// Le côté gauche du jeu est x négatif, donc la droite du personnage.
const COTES = [['aL', 'Right', 'brasG', 'jambeG'], ['aR', 'Left', 'brasD', 'jambeD']];
const partie = (n) => (/^(Head|Neck)/.test(n) ? 'tete' : /^Right(Arm|ForeArm|Hand)/.test(n) ? 'brasG' : /^Left(Arm|ForeArm|Hand)/.test(n) ? 'brasD' : /^Right(UpLeg|Leg|Foot|Toe)/.test(n) ? 'jambeG' : /^Left(UpLeg|Leg|Foot|Toe)/.test(n) ? 'jambeD' : 'corps');

export async function loadNatif(id) {
  const g = await new GLTFLoader().loadAsync(`/brume3d/perso_${id}.glb`), scene = g.scene; let mesh = null; scene.traverse((o) => { if (o.isSkinnedMesh) mesh = o; }); scene.updateMatrixWorld(true);
  const sk = mesh.skeleton, geo = mesh.geometry, P = geo.attributes.position, noms = sk.bones.map((b) => nu(b.name)), rang = Object.fromEntries(noms.map((n, i) => [n, i])), lies = sk.boneInverses.map((m) => m.clone().invert()), ou = (n) => V().setFromMatrixPosition(lies[rang[n]]);
  geo.computeBoundingBox(); const k = HAUT / geo.boundingBox.max.y, centre = (n, x = null) => { const p = ou(n); return [x === null ? p.x * k : x, p.y * k, 0]; };
  const pivots = { tete: centre('Head', 0), corps: [0, 0, 0], brasG: centre('RightArm'), brasD: centre('LeftArm'), jambeG: centre('RightUpLeg'), jambeD: centre('LeftUpLeg') };
  // Six morceaux : chaque triangle va à la partie qui le tient le plus.
  const J = geo.attributes.skinIndex, W = geo.attributes.skinWeight, idx = geo.index.array, tri = {}, S = (i, t) => { for (let c = 0; c < 4; c++) { const p = partie(noms[J.getComponent(i, c)]); t[p] = (t[p] ?? 0) + W.getComponent(i, c); } };
  for (let i = 0; i < idx.length; i += 3) { const t = {}; for (let c = 0; c < 3; c++) S(idx[i + c], t); (tri[Object.entries(t).sort((a, b) => b[1] - a[1])[0][0]] ??= []).push(idx[i], idx[i + 1], idx[i + 2]); }
  const morceaux = Object.entries(tri).map(([cle, l]) => {
    const ids = [...new Set(l)], de = new Map(ids.map((v, i) => [v, i])), o = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(geo.attributes)) { const s = a.itemSize, T = new a.array.constructor(ids.length * s); ids.forEach((v, i) => { for (let c = 0; c < s; c++) T[i * s + c] = a.array[(a.isInterleavedBufferAttribute ? NaN : v * s) + c]; }); o.setAttribute(n, new THREE.BufferAttribute(T, s, a.normalized)); }
    const [px, py, pz] = pivots[cle], p = o.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * k - px, p.getY(i) * k - py, p.getZ(i) * k - pz); o.setIndex(l.map((v) => de.get(v))); o.computeBoundingBox(); o.computeBoundingSphere(); o.boundingSphere.radius *= 2;
    return { cle, geo: o, lie: M().makeScale(1 / k, 1 / k, 1 / k).multiply(M().makeTranslation(px, py, pz)) };
  });
  let devant = 0; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i) * k) < 0.14 && Math.abs(P.getY(i) * k - 1.16) < 0.08) devant = Math.max(devant, P.getZ(i) * k);
  // Repos de chaque os, dans l'espace du modèle.
  const parent = sk.bones.map((b) => sk.bones.indexOf(b.parent)), Rm = lies.map((m) => { const q = Q(); m.decompose(V(), q, V()); return q; }), loc = lies.map((m, i) => { const l = parent[i] < 0 ? m.clone() : sk.boneInverses[parent[i]].clone().multiply(m), p = V(), q = Q(), s = V(); l.decompose(p, q, s); return { p, q, s }; });
  const vers = (a, b) => Q().setFromUnitVectors(BAS, ou(b).sub(ou(a)).normalize()).invert(), tenue = {}; for (const c of ['Left', 'Right']) { tenue[`${c}Arm`] = vers(`${c}Arm`, `${c}ForeArm`); tenue[`${c}ForeArm`] = vers(`${c}ForeArm`, `${c}Hand`); tenue[`${c}UpLeg`] = vers(`${c}UpLeg`, `${c}Leg`); tenue[`${c}Leg`] = vers(`${c}Leg`, `${c}Foot`); }
  // Pistes des animations, lues telles quelles.
  const clips = {}; for (const [nom, { source, sol = 0 }] of Object.entries(CAPTURES)) {
    const c = g.animations.find((a) => a.name === source); if (!c) { console.warn(`Animation absente du modèle : ${source}`); continue; }
    const pistes = c.tracks.map((t) => { const [b, prop] = t.name.split('.'), i = rang[nu(b)]; return i === undefined ? null : { i, prop, lit: t.createInterpolant() }; }).filter(Boolean), debut = Math.min(...c.tracks.map((t) => t.times[0])), fin = Math.max(...c.tracks.map((t) => t.times.at(-1)));
    const h = pistes.find((p) => p.i === rang.Hips && p.prop === 'position'), a = V().fromArray(h.lit.evaluate(debut)), avance = V().fromArray(h.lit.evaluate(fin)).sub(a); if (avance.length() * loc[rang.Hips].s.x < 0.5) avance.set(0, 0, 0); clips[nom] = { pistes, debut, long: fin - debut, avance, sol }; // avance : une marche qui traverse la scène est ramenée sur place
  }
  mesh.removeFromParent(); const v = (a, b) => ou(a).distanceTo(ou(b)) * k;
  return { scene, noms, rang, lies, inverses: sk.boneInverses, parent, Rm, loc, tenue, clips, morceaux, matiere: mesh.material, k, pivots, hanches: ou('Hips'), devant, mesures: { bras: { pli: -v('RightArm', 'RightForeArm'), bout: -v('RightArm', 'RightForeArm') - v('RightForeArm', 'RightHand') }, jambe: { pli: -v('RightUpLeg', 'RightLeg'), bout: -v('RightUpLeg', 'RightLeg') - v('RightLeg', 'RightFoot'), long: pivots.jambeG[1] } } };
}

// Un exemplaire du personnage. U : teint des mini-jeux (couleur et force), appliqué à la peau seulement.
// teinte : rapport rouge sur bleu où la peau commence, et où elle est sûre (un vêtement beige s'en approche) ; puis, au besoin, où elle finit (un vêtement rouge va au-delà).
const nb = (x) => x.toFixed(2);
export function creerNatif(N, U, teinte = [1.25, 1.6]) {
  const arm = clone(N.scene), os = []; arm.traverse((o) => { const i = o.isBone ? N.rang[nu(o.name)] : undefined; if (i !== undefined) os[i] = o; }); arm.name = 'squelette'; const sk = new THREE.Skeleton(os, N.inverses), mat = N.matiere.clone();
  mat.onBeforeCompile = (s) => { s.uniforms.uC = U.c; s.uniforms.uK = U.k; s.fragmentShader = `uniform vec3 uC; uniform float uK;\n${s.fragmentShader}`.replace('#include <map_fragment>', `#include <map_fragment>\n { vec3 tx = diffuseColor.rgb; float rb = tx.r / max(tx.b, .01), peau = smoothstep(${nb(teinte[0])}, ${nb(teinte[1])}, rb) * (1. - smoothstep(${nb(teinte[2] ?? 98)}, ${nb(teinte[3] ?? 99)}, rb)) * smoothstep(.12, .25, tx.r); diffuseColor.rgb = mix(tx, uC * clamp(dot(tx, vec3(.3, .59, .11)) * 2.2, .25, 1.15), uK * peau); }`); }; mat.customProgramCacheKey = () => `natif${teinte}`;
  const meshes = N.morceaux.map(({ cle, geo, lie }) => { const m = new THREE.SkinnedMesh(geo, mat); m.bind(sk, lie); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.userData.partage = true; return [cle, m]; });
  const cible = os.map((_, i) => ({ p: N.loc[i].p.clone(), q: N.loc[i].q.clone() })), fige = os.map(() => ({ p: V(), q: Q() })), monde = os.map(() => Q()), veut = new Array(os.length).fill(null), D = os.map(() => Q()), R = N.rang; let cle = null, fondu = 0;
  const qb = Q(), qh = Q(), q = Q(), q2 = Q(), a = V(), b = V(), m1 = M(), m2 = M(), haut = arm.children.length ? os[R.Hips].parent : arm;
  const met = (nom, rot) => { const i = R[nom]; D[i].copy(rot); veut[i] = D[i]; };
  function joue(liste) { // liste : [animation, instant, part]
    let somme = 0; for (const [nom, t, part] of liste) { const c = N.clips[nom]; somme += part; const f = part / somme; if (!part) continue;
      for (const { i, prop, lit } of c.pistes) { const x = lit.evaluate(c.debut + Math.min(c.long, Math.max(0, t))); if (prop === 'quaternion') { if (f === 1) cible[i].q.fromArray(x); else cible[i].q.slerp(q.fromArray(x), f); } else if (prop === 'position') { a.fromArray(x); if (i === R.Hips) { a.addScaledVector(c.avance, -t / c.long); a.add(b.set(0, c.sol, 0).applyQuaternion(q2.copy(solQ))); } if (f === 1) cible[i].p.copy(a); else cible[i].p.lerp(a, f); } } }
  }
  const solQ = Q(); { let o = haut; while (o && o !== arm) { solQ.premultiply(o.quaternion); o = o.parent; } solQ.premultiply(arm.quaternion).invert(); } const echelle0 = arm.scale.clone();
  function suit({ body, buste, bassin, membres, o }) { // squelette posé d'après les membres du jeu
    qh.copy(body.quaternion).multiply(bassin.quaternion); qb.copy(body.quaternion).multiply(buste.quaternion); veut.fill(null);
    met('Hips', qh); met('Spine', q.copy(qh).slerp(qb, 0.33)); met('Spine1', q.copy(qh).slerp(qb, 0.67)); met('Spine2', qb); met('Neck', q.copy(qb).multiply(q2.identity().slerp(membres.head.quaternion, 0.4))); met('Head', q.copy(qb).multiply(membres.head.quaternion));
    for (const [n, c] of COTES) {
      const g = membres[n], i = n === 'aL' ? 0 : 1, { tour, peau, main, coude } = o.bras[i], j = i ? membres.lR : membres.lL, genou = i ? o.gR : o.gL, pied = i ? o.pR : o.pL;
      q.copy(qb).multiply(g.quaternion); const leve = 0.5 * Math.min(1, Math.max(0, a.set(0, -1, 0).applyQuaternion(g.quaternion).y + 0.35)); met(`${c}Shoulder`, q2.setFromAxisAngle(Z, leve * (i ? 1 : -1)).premultiply(qb)); // la clavicule monte avec le bras
      const bras = q.multiply(q2.setFromAxisAngle(Y, tour)); met(`${c}Arm`, q2.copy(bras).multiply(N.tenue[`${c}Arm`])); bras.multiply(q2.setFromAxisAngle(X, -coude)); const reste = peau - tour;
      met(`${c}Hand`, q2.setFromAxisAngle(Y, reste).premultiply(bras).multiply(main).multiply(N.tenue[`${c}ForeArm`])); met(`${c}ForeArm`, q2.setFromAxisAngle(Y, Math.max(-1.4, Math.min(1.4, Math.atan2(Math.sin(reste), Math.cos(reste)))) * 0.5).premultiply(bras).multiply(N.tenue[`${c}ForeArm`]));
      q.copy(qh).multiply(j.quaternion); met(`${c}UpLeg`, q2.copy(q).multiply(N.tenue[`${c}UpLeg`])); q.multiply(q2.setFromAxisAngle(X, genou)); met(`${c}Leg`, q2.copy(q).multiply(N.tenue[`${c}Leg`])); met(`${c}Foot`, q.multiply(pied));
    }
    for (let i = 0; i < os.length; i++) { const p = N.parent[i]; cible[i].p.copy(N.loc[i].p); if (!veut[i]) { cible[i].q.copy(N.loc[i].q); monde[i].copy(p < 0 ? N.Rm[i] : monde[p]).multiply(p < 0 ? q.identity() : cible[i].q); continue; } monde[i].copy(veut[i]).multiply(N.Rm[i]); if (p < 0) cible[i].q.copy(solQ).multiply(monde[i]); else cible[i].q.copy(monde[p]).invert().multiply(monde[i]); }
    body.updateMatrix(); bassin.updateMatrix(); a.copy(N.hanches).multiplyScalar(N.k).applyMatrix4(bassin.matrix).applyMatrix4(body.matrix); haut.updateWorldMatrix(true, false); cible[R.Hips].p.copy(a.applyMatrix4(m1.multiplyMatrices(m2.copy(arm.parent.matrixWorld).invert(), haut.matrixWorld).invert()));
  }
  // Pas de côté ou en arrière : le bassin se tourne vers la marche, le buste reste face au jeu.
  const tourneBassin = (angle) => { if (Math.abs(angle) < 0.02) return; a.copy(Y).applyQuaternion(q2.copy(solQ)).normalize(); const H = cible[R.Hips].q, S = cible[R.Spine].q; H.premultiply(q.setFromAxisAngle(a, angle)); q.setFromAxisAngle(a, -angle * 0.75); S.premultiply(q2.copy(H).invert().multiply(q).multiply(H)); };
  // Les membres du jeu, qui portent les accessoires, se placent exactement sur les os.
  function cale({ body, buste, bassin, membres }) {
    const racine = arm.parent; racine.updateWorldMatrix(true, false); majArm(true); body.updateMatrix(); buste.updateMatrix(); bassin.updateMatrix(); m2.copy(racine.matrixWorld).invert();
    for (const [g, n, p, base] of [[membres.head, 'Head', 'tete', buste], [membres.aL, 'RightArm', 'brasG', buste], [membres.aR, 'LeftArm', 'brasD', buste], [membres.lL, 'RightUpLeg', 'jambeG', bassin], [membres.lR, 'LeftUpLeg', 'jambeD', bassin]]) { a.set(...N.pivots[p]).divideScalar(N.k).applyMatrix4(N.inverses[R[n]]).applyMatrix4(os[R[n]].matrixWorld).applyMatrix4(m2); g.position.copy(a.applyMatrix4(m1.multiplyMatrices(body.matrix, base.matrix).invert())); }
  }
  // Plusieurs mini-jeux posent les membres après la mise à jour du personnage : juste avant l'image, le squelette les rattrape.
  const majArm = arm.updateMatrixWorld.bind(arm), vus = () => { const { body, membres: m } = dernier; return [body, m.head, m.aL, m.aR, m.lL, m.lR]; }, photo = [0, 1, 2, 3, 4, 5].map(() => ({ p: V(), q: Q(), s: V() })); let dernier = null, tard = 0, pas = 0;
  const retient = () => vus().forEach((g, i) => { photo[i].p.copy(g.position); photo[i].q.copy(g.quaternion); photo[i].s.copy(g.scale); });
  const change = (g, f) => g.position.distanceToSquared(f.p) > 1e-8 || Math.abs(g.quaternion.dot(f.q)) < 0.9999995 || g.scale.distanceToSquared(f.s) > 1e-8;
  arm.updateMatrixWorld = (force) => {
    if (dernier && vus().some((g, i) => change(g, photo[i]))) {
      const { body, membres } = dernier; vus().forEach((g, i) => { if (i && g.position.distanceToSquared(photo[i].p) < 1e-8) g.position.set(...N.pivots[['', 'tete', 'brasG', 'brasD', 'jambeG', 'jambeD'][i]]); });
      const loin = ecarts(membres); arm.scale.copy(echelle0).multiplyScalar(N.k).multiply(body.scale); arm.updateMatrix(); suit(dernier); if (cle !== 'tard') { cle = 'tard'; tard = 0; } tard += pas; pose1(loin, tard > 0.25 ? 1 : 1 - Math.exp(-pas * 20), 0); pas = 0; cale(dernier); body.updateMatrixWorld(true); retient();
    }
    majArm(force);
  };
  const ecarts = (membres) => [[membres.head, 'Head', 'tete'], [membres.aL, 'RightArm', 'brasG'], [membres.aR, 'LeftArm', 'brasD']].map(([g, n, p]) => { a.copy(g.position).sub(b.set(...N.pivots[p])); return [n, a.lengthSq() > 1e-6 ? a.clone() : null, g]; }); // membre décalé exprès par un mini-jeu
  // Pose les os sur la cible, en fondu depuis la pose figée (f) ou depuis la pose affichée (part).
  function pose1(loin, part = 1, f = fondu) {
    os.forEach((o, i) => { if (part < 1) { o.position.lerp(cible[i].p, part); o.quaternion.slerp(cible[i].q, part); } else { o.position.copy(cible[i].p); o.quaternion.copy(cible[i].q); } o.scale.copy(N.loc[i].s); if (i === R.Hips) o.scale.setScalar(1); if (f) { o.position.lerp(fige[i].p, f); o.quaternion.slerp(fige[i].q, f); } });
    for (const [n, d, g] of loin) { const o = os[R[n]], i = R[n]; if (d) o.position.add(d.divideScalar(N.k).applyQuaternion(q.copy(qb)).applyQuaternion(q.copy(monde[N.parent[i]]).invert())); if (n === 'Head' || g.scale.x > 1.15 || g.scale.y > 1.15) o.scale.copy(g.scale); }
  }
  return { arm, meshes,
    debut(membres) { for (const [g, p] of [[membres.head, 'tete'], [membres.aL, 'brasG'], [membres.aR, 'brasD'], [membres.lL, 'jambeG'], [membres.lR, 'jambeD']]) g.position.set(...N.pivots[p]); },
    // direct : { cle, liste } pour une animation du fichier, sinon null.
    pose(dt, direct, etat, neuf) {
      const { body, buste, bassin, membres } = etat, k = direct?.cle ?? 'suit'; if (k !== cle) { if (!neuf && cle !== null) { os.forEach((o, i) => { fige[i].p.copy(o.position); fige[i].q.copy(o.quaternion); }); fondu = 1; } cle = k; }
      dernier = etat; pas += dt; arm.scale.copy(echelle0).multiplyScalar(N.k); if (!direct) arm.scale.multiply(body.scale); arm.updateMatrix(); const loin = direct ? [[membres.head, 'Head']].map(([g, n]) => [n, null, g]) : ecarts(membres);
      if (direct) { joue(direct.liste); tourneBassin(direct.tourne ?? 0); } else suit(etat); fondu *= Math.exp(-dt * 13); if (fondu < 0.01) fondu = 0;
      pose1(loin); cale(etat); retient();
    } };
}
