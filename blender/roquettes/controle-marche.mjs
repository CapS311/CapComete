// Contrôle par rayons d'une marche notée par outils/marche.mjs :  node controle-marche.mjs <ville brute .glb> <marche.json>
import { readFileSync } from 'node:fs'; import * as THREE from 'three'; import { MeshBVH } from 'three-mesh-bvh'; import { K, lire, morceaux } from './ville.mjs';
const doc = await lire(process.argv[2]), R = JSON.parse(readFileSync(process.argv[3])), tri = [], nom = [], v = new THREE.Vector3();
for (const o of morceaux(doc)) { const P = o.p.getAttribute('POSITION').getArray(), I = o.p.getIndices().getArray(); for (const m of o.inst ?? [o.m4]) for (let i = 0; i < I.length; i++) { v.fromArray(P, I[i] * 3).applyMatrix4(m); tri.push(v.x * K, v.y * K, v.z * K); if (i % 3 === 0) nom.push(o.nom); } }
const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tri), 3)); const bvh = new MeshBVH(g, { indirect: true }), ray = new THREE.Ray(), cible = {}; const V = (a, b, c) => new THREE.Vector3(a, b, c);
const tir = (o, d, L) => { ray.origin.copy(o); ray.direction.copy(d); const h = bvh.raycastFirst(ray, THREE.DoubleSide); return h && h.distance < L ? h : null; }, S = /^(Sol|Terrain|Trottoirs|Bordures|Bord_|Abords|Cim_|Piscines)/, qui = (h) => nom[h.faceIndex];
const bilan = [];
for (const [k, l] of Object.entries(R)) {
  let sous = 0, sur = 0, mur = {}, cam = 1e9, camQui = '', cache = 0, saut = 0, avS = null, sousSol = {}, camDedans = 0;
  l.forEach((s, i) => { const p = V(s[0], s[1], s[2]), o = V(s[3], s[4], s[5]);
    const h = tir(V(p.x, p.y + 1.2, p.z), V(0, -1, 0), 20); if (h) { const e = p.y - h.point.y; if (e < sous) { sous = e; } if (e > sur) sur = e; const q = qui(h); if (!S.test(q)) sousSol[q] = (sousSol[q] || 0) + 1; } else sousSol['rien'] = (sousSol['rien'] || 0) + 1;
    const d = i ? V(s[0] - l[i - 1][0], 0, s[2] - l[i - 1][2]) : V(0, 0, 0), L = d.length(); if (L > 1e-3) for (const y of [0.5, 1.2]) { const m = tir(V(l[i - 1][0], s[1] + y, l[i - 1][2]), d.divideScalar(L), L + 0.25); if (m && !S.test(qui(m))) mur[qui(m)] = (mur[qui(m)] || 0) + 1; d.multiplyScalar(L); }
    bvh.closestPointToPoint(o, cible); if (cible.distance < cam) { cam = cible.distance; camQui = nom[cible.faceIndex]; } if (cible.distance < 0.5) camDedans++;
    const t = V(p.x, p.y + 1.2, p.z), u = t.clone().sub(o), D = u.length(); const w = tir(o, u.divideScalar(D), D - 0.2); if (w) cache++;
    if (i > 1) { const v1 = V(s[3] - l[i - 1][3], s[4] - l[i - 1][4], s[5] - l[i - 1][5]).length(), v0 = V(l[i - 1][3] - l[i - 2][3], l[i - 1][4] - l[i - 2][4], l[i - 1][5] - l[i - 2][5]).length(); saut = Math.max(saut, Math.abs(v1 - v0)); } });
  bilan.push({ k, n: l.length, sous: +sous.toFixed(2), sur: +sur.toFixed(2), sousSol, mur, cam: +cam.toFixed(2), camQui, camDedans, cache: Math.round((100 * cache) / l.length), saut: +saut.toFixed(3), marcheFinie: l.at(-1)[9] === 0 });
}
const dit = (t, l, f) => { console.log(`\n${t} : ${l.length}`); for (const b of l.slice(0, 40)) console.log('  ', b.k, f(b)); };
dit('pieds sous le sol (plus de 0,12)', bilan.filter((b) => b.sous < -0.12), (b) => b.sous); dit('trop haut (plus de 1,4)', bilan.filter((b) => b.sur > 1.4), (b) => b.sur); dit('pieds sur autre chose que le sol', bilan.filter((b) => Object.keys(b.sousSol).length), (b) => JSON.stringify(b.sousSol)); dit('traverse un décor', bilan.filter((b) => Object.keys(b.mur).length), (b) => JSON.stringify(b.mur));
dit('caméra à moins de 0,5 d’un décor', bilan.filter((b) => b.cam < 0.5).sort((a, b) => a.cam - b.cam), (b) => `${b.cam} ${b.camQui} (${b.camDedans} images sur ${b.n})`); dit('joueur masqué plus de 25 % du temps', bilan.filter((b) => b.cache > 25).sort((a, b) => b.cache - a.cache), (b) => `${b.cache} %`); dit('marche pas finie', bilan.filter((b) => !b.marcheFinie), () => ''); console.log('\nplus gros à-coup de caméra (unités par image)', Math.max(...bilan.map((b) => b.saut)));
