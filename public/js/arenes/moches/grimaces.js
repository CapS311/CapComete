// Grimaces : yeux exorbités, langues, dentiers, joues et groins posés sur la tête d'un personnage. k : taille de la grimace, 0 à 1.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { traits } from '../../brume/os.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), boule = new THREE.SphereGeometry(1, 26, 18), dent = new RoundedBoxGeometry(1, 1, 1, 3, 0.28), mat = (color, roughness = 0.35) => new THREE.MeshStandardMaterial({ color, roughness });
const langue = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, -0.1), V(0, 0.02, 0.16), V(0, -0.14, 0.34), V(0, -0.5, 0.4), V(0, -0.92, 0.36)]), 26, 0.13, 16), bout = new THREE.SphereGeometry(0.13, 16, 12);
const M = { blanc: mat('#ffffff', 0.25), noir: mat('#2b2140', 0.3), bouche: mat('#8a1f3f', 0.5), rose: mat('#ff6f8f', 0.35), fonce: mat('#e04f74', 0.4), joue: mat('#ff8f8f', 0.5), groin: mat('#ff9fb4', 0.45), veine: mat('#ff5a5a', 0.4), dent: mat('#fffbe8', 0.25) };
for (const m of [boule, dent, langue, bout]) m.userData.partage = true;
// oeil : [taille gauche, droite] ; sort : yeux qui jaillissent ; vue : regard [x gauche, x droite, y] ; bouche : [large, haute] ; dents : nombre en haut ; langue : [longueur, penche] ; bras : geste des bras
export const GRIMACES = [
  { oeil: [0.13, 0.13], sort: 0.1, vue: [0.5, -0.5, -0.2], bouche: [0.17, 0.1], dents: 2, langue: [1, 0], joues: 0.4, bras: 'oreilles' }, // langue pendante, yeux qui louchent
  { oeil: [0.17, 0.1], sort: 0.05, vue: [0, 0, 0.3], bouche: [0.27, 0.15], dents: 6, langue: [0, 0], joues: 0.6, bras: 'hanches' }, // dentier de cheval
  { oeil: [0.1, 0.1], sort: 0.03, vue: [0.5, -0.5, 0.4], bouche: [0.055, 0.06], dents: 0, langue: [0, 0], joues: 1.7, bras: 'joues' }, // joues de hamster
  { oeil: [0.15, 0.15], sort: 0.42, vue: [0, 0, 0], bouche: [0.18, 0.27], dents: 4, langue: [0.35, 0], joues: 0, bras: 'haut' }, // cri, les yeux qui jaillissent
  { oeil: [0.09, 0.15], sort: 0.05, vue: [-0.4, 0.4, 0.5], bouche: [0.15, 0.07], dents: 0, langue: [0.7, 0.75], joues: 0.7, groin: 1, bras: 'oreilles' }, // groin de cochon, langue de travers
  { oeil: [0.18, 0.18], sort: 0.12, vue: 'tourne', bouche: [0.22, 0.09], dents: 3, langue: [0.5, -0.6], joues: 0.3, bras: 'haut' }, // yeux qui tournent
];
export function grimace(p) {
  const tete = p.h.membres.head, g = new THREE.Group(), o = (geo, m, dans = g) => { const x = new THREE.Mesh(geo, m); x.castShadow = true; dans.add(x); return x; }; g.visible = false;
  const yeux = [-1, 1].map((c) => { const e = new THREE.Group(); g.add(e); return { c, e, tige: o(boule, M.rose), blanc: o(boule, M.blanc, e), noir: o(boule, M.noir, e), reflet: o(boule, M.blanc, e) }; }), bouche = o(boule, M.bouche), dents = Array.from({ length: 6 }, () => o(dent, M.dent)), bas = o(boule, M.rose), L = new THREE.Group(); g.add(L);
  const l1 = o(langue, M.rose, L), l2 = o(bout, M.rose, L); l2.position.set(0, -0.92, 0.36); l2.scale.set(1.05, 1.2, 1); const joues = [-1, 1].map(() => o(boule, M.joue)), nez = o(boule, M.groin), trous = [-1, 1].map(() => o(boule, M.fonce)); g.traverse((x) => { x.userData.partage = true; }); tete.add(g);
  const visage = traits(tete).filter((x) => ['fixe', 'iris', 'sourcils'].includes(x.name)); let montre = false;
  return {
    oublie() { g.removeFromParent(); for (const x of visage) x.visible = true; tete.scale.setScalar(1); },
    regle(type, k, t, rouge = 0) {
      const oui = k > 0.02; if (oui !== montre) { montre = oui; g.visible = oui; for (const x of visage) if (x.name !== 'sourcils') x.visible = !oui; } if (!oui) return;
      const G = GRIMACES[type], f = 0.45 + 0.55 * k, vib = Math.sin(t * 38) * (0.02 * k + rouge * 0.05);
      yeux.forEach(({ c, e, tige, blanc, noir, reflet }, i) => {
        const r = G.oeil[i] * (0.75 + 0.45 * k), s = G.sort * k * (1 + Math.sin(t * 9 + i) * 0.12), a = t * 11 + i * 2; e.position.set(c * (0.145 + G.oeil[i] * 0.18 + s * 0.25), 0.07 + vib * c + s * 0.12, 0.3 + s); e.rotation.y = c * s * 0.3; blanc.scale.set(r, r * 1.08, r * 0.8);
        const [vx, vy] = G.vue === 'tourne' ? [Math.cos(a) * 0.5, Math.sin(a) * 0.5] : [G.vue[i], G.vue[2]], q = r * 0.42; noir.scale.set(q, q, q * 0.5); noir.position.set(vx * r, vy * r, r * 0.8 * Math.sqrt(Math.max(0.1, 1 - (vx * vx + vy * vy) * 0.9))); reflet.scale.setScalar(q * 0.32); reflet.position.copy(noir.position); reflet.position.x += q * 0.35; reflet.position.y += q * 0.4; reflet.position.z += q * 0.42;
        tige.visible = s > 0.08; tige.scale.set(r * 0.34, r * 0.34, s * 0.6); tige.position.set(c * (0.145 + G.oeil[i] * 0.18 + s * 0.12), 0.07 + s * 0.06, 0.3 + s * 0.45);
      });
      const [bw, bh] = G.bouche, w = bw * f, h = bh * f * (1 + Math.sin(t * 13) * 0.08), y = -0.17 - bh * 0.25 * k; bouche.scale.set(w, h, 0.09); bouche.position.set(0, y, 0.315); bas.visible = G.langue[0] < 0.4 && bh > 0.14; bas.scale.set(w * 0.6, h * 0.35, 0.05); bas.position.set(0, y - h * 0.55, 0.37);
      dents.forEach((d, i) => { d.visible = i < G.dents; const n = G.dents, dw = w * 1.7 / n; d.scale.set(dw * 0.94, Math.min(0.2, h * (n > 4 ? 1.05 : 0.75)), 0.07); d.position.set((i - (n - 1) / 2) * dw, y + h * (n > 4 ? 0.15 : 0.55), 0.4 - Math.abs(i - (n - 1) / 2) * 0.018); });
      const [ll, lr] = G.langue; L.visible = ll > 0.4 || ll > 0; L.position.set(0, y - h * 0.15, 0.3); const e = ll * (0.35 + 0.75 * k); L.scale.set(0.9 * (0.6 + 0.4 * k), e, 0.75 + 0.35 * k); L.rotation.set(0, lr * 0.6, lr * 0.5 + Math.sin(t * 12) * 0.22 * k); l1.visible = l2.visible = true;
      joues.forEach((j, i) => { const c = i ? 1 : -1, r = 0.085 * f + G.joues * 0.085 * k; j.scale.set(r, r * 0.95, r * 0.75); j.position.set(c * (0.24 + r * 0.45), -0.13, 0.22 + r * 0.25); });
      nez.visible = !!G.groin; for (const [i, n] of trous.entries()) { n.visible = nez.visible; n.scale.set(0.022 + 0.014 * k, 0.034 + 0.02 * k, 0.02); n.position.set((i ? 1 : -1) * (0.038 + 0.02 * k), -0.03, 0.46 + 0.04 * k); } nez.scale.set(0.08 + 0.06 * k, 0.065 + 0.05 * k, 0.08); nez.position.set(0, -0.03, 0.39 + 0.03 * k);
    },
  };
}
