// Articulations des personnages : coudes, genoux, poignets, chevilles, taille, cheveux, yeux et bouche.
// Les modèles restent d'un seul morceau par membre ; chaque point suit un ou plusieurs os selon sa place, ce qui plie le membre sans couture.
// Les accessoires qu'un mini-jeu accroche à un membre (gants, patins, maillots...) sont articulés tout seuls, dès qu'ils apparaissent.
import * as THREE from 'three';

const PAS = 4, FIXE = 0, MEMBRE = 1, BASSIN = 21, TAILLE = 22, BUSTE = 23, CHEVEUX = 24, YEUX = 25, BOUCHE = 26, TORSION = 27, NB = 31; // par membre : quatre étapes du pli (la dernière est l'avant-bras ou le tibia), puis main ou pied ; TORSION : deux os par bras, qui tournent le haut du bras sur lui-même
export const OS = { FIXE, BASSIN, TAILLE, BUSTE, CHEVEUX, YEUX, BOUCHE, pli: (i) => MEMBRE + i * (PAS + 1), torsion: (i) => TORSION + i * 2 };
const lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const v = new THREE.Vector3(), m4 = new THREE.Matrix4(), t4 = new THREE.Matrix4(), un = new THREE.Matrix4(), derives = new WeakMap(), COIFFES = new Set(['court', 'afro', 'long', 'chignon', 'pics']);

// Part de chaque os pour un point, dans le repère du membre : [os, part, os, part...], quatre os au plus.
const POIDS = {
  // Le pli occupe « large » de chaque côté du coude ou du genou ; le haut du bras tourne peu à peu sur lui-même jusqu'au coude, sauf près de la couture de l'épaule, qui reste collée au tronc.
  membre: (i, mes) => (p, geo, n) => {
    const e = mes.large, o = OS.pli(i), r = OS.torsion(i), haut = mes.pli + e, w = [], g = i < 2 && geo.userData.couture ? lisse(0.75, 1, geo.attributes.teinte.getY(n)) : 1;
    if (p.y >= haut) { if (i > 1) w.push(FIXE, 1); else { const t = g * lisse(mes.pli * 0.28, mes.pli * 0.5, p.y), u = g * lisse(mes.pli * 0.5, haut, p.y); w.push(FIXE, 1 - t, r, t - u, r + 1, u); } }
    else { const s = Math.min(PAS, (haut - p.y) / (2 * e) * PAS), k = Math.min(PAS - 1, Math.floor(s)), f = s - k; if (s >= PAS) { const c = lisse(i < 2 ? mes.pli - e : mes.bout + 0.04, mes.bout - 0.04, p.y); w.push(o + PAS - 1, 1 - c, o + PAS, c); } else if (k) w.push(o + k - 1, 1 - f, o + k, f); else if (i > 1) w.push(FIXE, 1 - f, o, f); else w.push(FIXE, (1 - f) * (1 - g), r + 1, (1 - f) * g, o, f); }
    return w;
  },
  torse: (mes) => (p) => { const a = lisse(mes.taille - 0.16, mes.taille, p.y), b = lisse(mes.taille, mes.taille + 0.24, p.y); return [BASSIN, 1 - a, TAILLE, a - b, BUSTE, b]; },
  cheveux: (coupe) => (p) => { const w = coupe === 'long' ? lisse(0.12, -0.42, p.y) : (coupe === 'court' ? 0.35 : 0.7) * lisse(0.12, 0.55, p.y); return [FIXE, 1 - w, CHEVEUX, w]; },
  visage: () => (p) => (p.y > -0.075 ? [YEUX, 1] : [BOUCHE, 1]),
};
function derive(geo, M, cle, poids) { // même modèle, avec les os de chaque point ; partagé entre tous les joueurs
  let l = derives.get(geo); if (!l) derives.set(geo, l = new Map()); const k = cle + M.elements.map((x) => x.toFixed(3)).join(); if (l.has(k)) return l.get(k);
  const g = new THREE.BufferGeometry(), P = geo.attributes.position, n = P.count, os = new Uint8Array(n * 4), part = new Float32Array(n * 4); g.setIndex(geo.index); for (const [a, x] of Object.entries(geo.attributes)) g.setAttribute(a, x); for (const s of geo.groups) g.addGroup(s.start, s.count, s.materialIndex);
  for (let i = 0; i < n; i++) { const w = poids(v.fromBufferAttribute(P, i).applyMatrix4(M), geo, i); for (let j = 0; j * 2 < w.length; j++) { os[i * 4 + j] = w[j * 2]; part[i * 4 + j] = w[j * 2 + 1]; } }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(os, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(part, 4)); if (!geo.boundingSphere) geo.computeBoundingSphere(); g.boundingSphere = geo.boundingSphere.clone(); g.boundingSphere.radius *= 1.7; l.set(k, g); return g;
}
// Morceaux du visage : posés directement dans la tête (personnages classiques) ou un cran plus bas (amis).
export const traits = (head) => (head.children.some((o) => o.name === 'iris' && o.isMesh) ? head.children : head.children[0]?.children ?? []);
export function squelette(membres, mes) {
  const os = Array.from({ length: NB }, () => ({ matrixWorld: new THREE.Matrix4() })), sk = new THREE.Skeleton(os, os.map(() => new THREE.Matrix4())), suivis = [];
  const vers = (o, racine, M) => { M.identity(); for (let n = o; n && n !== racine; n = n.parent) { if (n.matrixAutoUpdate) n.updateMatrix(); M.premultiply(n.matrix); } return M; };
  const articule = (o, racine, cle, poids, mobile) => { const M = vers(o, racine, new THREE.Matrix4()), geo = o.userData.brut ?? o.geometry; o.userData.brut = geo; o.geometry = derive(geo, M, cle, poids); o.isSkinnedMesh = true; o.bindMode = 'detached'; o.skeleton = sk; o.bindMatrix = M; o.bindMatrixInverse = M.clone().invert(); o.userData.os = racine; if (mobile) suivis.push([o, racine]); };
  const zones = [...['aL', 'aR', 'lL', 'lR'].map((k, i) => { const l = i < 2 ? mes.bras : mes.jambe; return [membres[k], (i < 2 ? 'b' : 'j') + i + l.pli + l.large, POIDS.membre(i, l)]; }), [membres.torse, `t${mes.taille}`, POIDS.torse(mes)]];
  const cherche = (mobile) => { for (const [g, cle, poids] of zones) g.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.userData.os !== g && o.geometry.attributes.position?.count) articule(o, g, cle, poids, mobile); }); };
  cherche(false); for (const o of [...traits(membres.head)]) if (COIFFES.has(o.name)) articule(o, membres.head, o.name, POIDS.cheveux(o.name), false);
  for (const o of [...traits(membres.head)]) if (['fixe', 'iris'].includes(o.name) && o.geometry.attributes.position?.count) articule(o, membres.head, 'visage', POIDS.visage(), false);
  return {
    sk, os: os.map((o) => o.matrixWorld),
    // Coude ou genou. Le pli suit un arc de cercle, comme un vrai membre : l'intérieur se referme, l'extérieur s'arrondit, l'épaisseur reste la même.
    // sens : 1 plie vers l'avant (coude), -1 vers l'arrière (genou). tour : le bras tourne d'abord sur lui-même ; peau : rotation de la peau, jusqu'à la main (0 : la main garde son orientation, pour les objets tenus).
    plie(i, angle, sens, bout, tour = 0, peau = 0) {
      const l = i < 2 ? mes.bras : mes.jambe, o = OS.pli(i), e = l.large, a = Math.max(0.02, angle), rayon = e / Math.tan(a / 2) * sens, saillie = 0.09 * Math.sin(a / 2), haut = Math.max(-0.7, Math.min(0.7, peau * 0.55)); // l'épaule fait une part de la rotation, l'avant-bras le reste, jusqu'à la main : la manche ne s'essore pas
      if (i < 2) { const r = OS.torsion(i); this.os[r].makeRotationY(haut / 2); this.os[r + 1].makeRotationY(haut); }
      for (let k = 1; k <= PAS; k++) {
        const M = this.os[o + k - 1].makeRotationY(tour).multiply(t4.makeTranslation(0, l.pli + e, rayon)).multiply(t4.makeRotationX(-a * sens * k / PAS)), bosse = 1 + saillie * Math.sin(Math.PI * k / PAS);
        M.multiply(t4.makeTranslation(0, 0, -rayon)).multiply(t4.makeScale(1, 1, bosse)).multiply(t4.makeTranslation(0, 0, -sens * e * (bosse - 1) * 0.6)).multiply(t4.makeRotationY(haut - tour)).multiply(t4.makeTranslation(0, -(l.pli + e - 2 * e * k / PAS), 0));
      }
      this.os[o + PAS].makeRotationFromQuaternion(bout).premultiply(t4.makeRotationY(peau - haut)).setPosition(0, l.bout, 0).multiply(t4.makeTranslation(0, -l.bout, 0)).premultiply(this.os[o + PAS - 1]);
    },
    autour(k, x, y, z, q, sx = 1, sy = 1, sz = 1) { this.os[k].makeRotationFromQuaternion(q).scale(v.set(sx, sy, sz)).setPosition(x, y, z).multiply(t4.makeTranslation(-x, -y, -z)); },
    suit() { cherche(true); for (let i = suivis.length - 1; i >= 0; i--) { const [o, g] = suivis[i]; let n = o; while (n && n !== g) n = n.parent; if (!n) { suivis.splice(i, 1); o.isSkinnedMesh = false; o.geometry = o.userData.brut; o.userData.os = null; continue; } vers(o, g, o.bindMatrix); o.bindMatrixInverse.copy(o.bindMatrix).invert(); } },
  };
}
