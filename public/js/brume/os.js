// Articulations des personnages : coudes, genoux, poignets, chevilles, taille, cheveux, yeux et bouche.
// Les modèles restent d'un seul morceau par membre ; chaque point suit un ou plusieurs os selon sa place, ce qui plie le membre sans couture.
// Les accessoires qu'un mini-jeu accroche à un membre (gants, patins, maillots...) sont articulés tout seuls, dès qu'ils apparaissent.
import * as THREE from 'three';

const FIXE = 0, MEMBRE = 1, BASSIN = 13, TAILLE = 14, BUSTE = 15, CHEVEUX = 16, YEUX = 17, BOUCHE = 18, NB = 19; // par membre : milieu du pli, avant-bras ou tibia, main ou pied
export const OS = { FIXE, BASSIN, TAILLE, BUSTE, CHEVEUX, YEUX, BOUCHE, pli: (i) => MEMBRE + i * 3 };
const lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const v = new THREE.Vector3(), m4 = new THREE.Matrix4(), t4 = new THREE.Matrix4(), un = new THREE.Matrix4(), derives = new WeakMap(), COIFFES = new Set(['court', 'afro', 'long', 'chignon', 'pics']);

// Part de chaque os pour un point, dans le repère du membre : [os, part, os, part...], quatre os au plus.
const POIDS = {
  membre: (i, mes) => (p) => { const e = mes.large, a = lisse(mes.pli + e, mes.pli, p.y), b = lisse(mes.pli, mes.pli - e, p.y), c = lisse(mes.bout + e * 0.5, mes.bout - e * 0.5, p.y), o = OS.pli(i); return [FIXE, 1 - a, o, a - b, o + 1, b * (1 - c), o + 2, b * c]; },
  torse: (mes) => (p) => { const a = lisse(mes.taille - 0.16, mes.taille, p.y), b = lisse(mes.taille, mes.taille + 0.24, p.y); return [BASSIN, 1 - a, TAILLE, a - b, BUSTE, b]; },
  cheveux: (coupe) => (p) => { const w = coupe === 'long' ? lisse(0.12, -0.42, p.y) : (coupe === 'court' ? 0.35 : 0.7) * lisse(0.12, 0.55, p.y); return [FIXE, 1 - w, CHEVEUX, w]; },
  visage: () => (p) => (p.y > -0.075 ? [YEUX, 1] : [BOUCHE, 1]),
};
function derive(geo, M, cle, poids) { // même modèle, avec les os de chaque point ; partagé entre tous les joueurs
  let l = derives.get(geo); if (!l) derives.set(geo, l = new Map()); const k = cle + M.elements.map((x) => x.toFixed(3)).join(); if (l.has(k)) return l.get(k);
  const g = new THREE.BufferGeometry(), P = geo.attributes.position, n = P.count, os = new Uint8Array(n * 4), part = new Float32Array(n * 4); g.setIndex(geo.index); for (const [a, x] of Object.entries(geo.attributes)) g.setAttribute(a, x); for (const s of geo.groups) g.addGroup(s.start, s.count, s.materialIndex);
  for (let i = 0; i < n; i++) { const w = poids(v.fromBufferAttribute(P, i).applyMatrix4(M)); for (let j = 0; j * 2 < w.length; j++) { os[i * 4 + j] = w[j * 2]; part[i * 4 + j] = w[j * 2 + 1]; } }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(os, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(part, 4)); if (!geo.boundingSphere) geo.computeBoundingSphere(); g.boundingSphere = geo.boundingSphere.clone(); g.boundingSphere.radius *= 1.7; l.set(k, g); return g;
}
export function squelette(membres, mes) {
  const os = Array.from({ length: NB }, () => ({ matrixWorld: new THREE.Matrix4() })), sk = new THREE.Skeleton(os, os.map(() => new THREE.Matrix4())), suivis = [];
  const vers = (o, racine, M) => { M.identity(); for (let n = o; n && n !== racine; n = n.parent) { if (n.matrixAutoUpdate) n.updateMatrix(); M.premultiply(n.matrix); } return M; };
  const articule = (o, racine, cle, poids, mobile) => { const M = vers(o, racine, new THREE.Matrix4()), geo = o.userData.brut ?? o.geometry; o.userData.brut = geo; o.geometry = derive(geo, M, cle, poids); o.isSkinnedMesh = true; o.bindMode = 'detached'; o.skeleton = sk; o.bindMatrix = M; o.bindMatrixInverse = M.clone().invert(); o.userData.os = racine; if (mobile) suivis.push([o, racine]); };
  const zones = [...['aL', 'aR', 'lL', 'lR'].map((k, i) => { const l = i < 2 ? mes.bras : mes.jambe; return [membres[k], (i < 2 ? 'b' : 'j') + i + l.pli, POIDS.membre(i, l)]; }), [membres.torse, `t${mes.taille}`, POIDS.torse(mes)]];
  const cherche = (mobile) => { for (const [g, cle, poids] of zones) g.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.userData.os !== g && o.geometry.attributes.position?.count) articule(o, g, cle, poids, mobile); }); };
  cherche(false); for (const o of membres.head.children[0]?.children ?? []) if (COIFFES.has(o.name)) articule(o, membres.head, o.name, POIDS.cheveux(o.name), false);
  for (const o of [...(membres.head.children[0]?.children ?? [])]) if (['fixe', 'iris'].includes(o.name) && o.geometry.attributes.position?.count) articule(o, membres.head, 'visage', POIDS.visage(), false);
  return {
    sk, os: os.map((o) => o.matrixWorld),
    // Un pli du membre i : angle autour de l'axe (ax, 0, az), puis rotation du bout (main ou pied).
    plie(i, angle, ax, az, bout) {
      const l = i < 2 ? mes.bras : mes.jambe, o = OS.pli(i); v.set(ax, 0, az).normalize();
      for (const [k, a] of [[0, angle / 2], [1, angle]]) this.os[o + k].makeRotationAxis(v, a).setPosition(0, l.pli, 0).multiply(t4.makeTranslation(0, -l.pli, 0));
      this.os[o + 2].makeRotationFromQuaternion(bout).setPosition(0, l.bout, 0).multiply(t4.makeTranslation(0, -l.bout, 0)).premultiply(this.os[o + 1]);
    },
    autour(k, x, y, z, q, sx = 1, sy = 1, sz = 1) { this.os[k].makeRotationFromQuaternion(q).scale(v.set(sx, sy, sz)).setPosition(x, y, z).multiply(t4.makeTranslation(-x, -y, -z)); },
    suit() { cherche(true); for (let i = suivis.length - 1; i >= 0; i--) { const [o, g] = suivis[i]; let n = o; while (n && n !== g) n = n.parent; if (!n) { suivis.splice(i, 1); o.isSkinnedMesh = false; o.geometry = o.userData.brut; o.userData.os = null; continue; } vers(o, g, o.bindMatrix); o.bindMatrixInverse.copy(o.bindMatrix).invert(); } },
  };
}
