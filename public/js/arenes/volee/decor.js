// Le stade de Pleine volée (blender/volee.py) : une île-terrain dans le ciel, le pélican, la pieuvre, le public et le filet. Construit une fois, réutilisé d'une manche à l'autre.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { VOLEE as K } from '/shared/volee.js';
import { packMaterials, packMeshes, neuve } from '../../brume/paquet.js';
import { simple as matiere } from '../../brume/matieres.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c), TAU = Math.PI * 2, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k, hasard = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const RAYON = 0.42; // du ballon
export const LIEUX = { tableau: V(20.5, 12.4, -31), baraque: V(-17, 0, -12.5), arbitre: V(-9.3, 0, -8.8), dirigeable: V(-15, 16.5, -44) };
const TRIBUNES = [[0, -24.4, 0], [-13.6, -21.4, 0.62], [13.6, -21.4, -0.62]], GENS = 32 * 3;

// Un ballon : sphère blanche et douze pastilles à cinq côtés, teintées à la couleur du joueur.
function pastilles() {
  const f = (1 + Math.sqrt(5)) / 2, pos = [], idx = [], S = [];
  for (const a of [-1, 1]) for (const b of [-f, f]) S.push(V(0, a, b), V(a, b, 0), V(b, 0, a));
  for (const s of S) {
    const n = s.clone().normalize(), v = S.filter((q) => q !== s).sort((p, q) => p.distanceTo(s) - q.distanceTo(s))[0].clone().normalize(), u = v.sub(n.clone().multiplyScalar(v.dot(n))).normalize(), w = n.clone().cross(u), o = pos.length / 3, R = 4, T = 20;
    pos.push(...n.toArray()); for (let r = 1; r <= R; r++) for (let i = 0; i < T; i++) { const a = i / T * TAU, m = Math.cos(Math.PI / 5) / Math.cos(((a + Math.PI / 5) % (TAU / 5)) - Math.PI / 5), d = 0.36 * (r / R) * mix(1, m, 0.85); pos.push(...n.clone().addScaledVector(u, Math.cos(a) * d).addScaledVector(w, Math.sin(a) * d).normalize().toArray()); }
    for (let i = 0; i < T; i++) { const j = (i + 1) % T; idx.push(o, o + 1 + i, o + 1 + j); for (let r = 0; r < R - 1; r++) { const a = o + 1 + r * T; idx.push(a + i, a + T + i, a + T + j, a + i, a + T + j, a + j); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos.map((p) => p * 1.018), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}

export function stade(pack, ciel, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), de = (P, n) => P.find((p) => p.name === n)?.geo, model = (n, P = pack) => packMeshes(P.filter((p) => p.name === n), M);
  const pose = (n, x, y, z, s = 1, ry = 0, P = pack) => { const g = model(n, P); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = ry; root.add(g); return g; }, loin = (g) => { g.traverse((o) => { o.castShadow = o.receiveShadow = false; }); return g; };
  pose('terrain', 0, 0, 0).traverse((o) => { o.castShadow = false; }); pose('but', 0, 0, K.BUT_Z); for (const [x, z, a] of TRIBUNES) pose('tribune', x, 0, z, 1, a);
  const tableau = pose('tableau', LIEUX.tableau.x, LIEUX.tableau.y - 2.6 * 1.25, LIEUX.tableau.z, 1.25, -0.4), baraque = pose('baraque', LIEUX.baraque.x, 0, LIEUX.baraque.z, 0.95, 0.85), arbitre = pose('arbitre', LIEUX.arbitre.x, 0, LIEUX.arbitre.z, 0.95, 0.75);
  const fanions = [[-11, -17.2], [11, -17.2], [-15.5, -0.5], [15.5, -0.5]].map(([x, z]) => pose('fanion', x, 0, z));

  // ---------- Le tableau : texte dessiné ----------
  const toile = document.createElement('canvas'); toile.width = 640; toile.height = 280; const g2 = toile.getContext('2d'), image = new THREE.CanvasTexture(toile); image.colorSpace = THREE.SRGBColorSpace;
  const ecran = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 3.24), new THREE.MeshBasicMaterial({ map: image, fog: false, toneMapped: false })); ecran.position.set(0, 2.6, 0.34); tableau.add(ecran); let ecrit = '';
  const afficher = (haut, bas, c = '#ffe07a') => { const k = haut + bas + c; if (k === ecrit) return; ecrit = k; g2.fillStyle = '#1f2145'; g2.fillRect(0, 0, 640, 280); g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = '#ffffff'; g2.font = '60px "Lilita One", sans-serif'; g2.fillText(haut, 320, 62); g2.fillStyle = c; let t = 132; do { g2.font = `${t}px "Lilita One", sans-serif`; t -= 6; } while (g2.measureText(bas).width > 590); g2.fillText(bas, 320, 182); image.needsUpdate = true; };

  // ---------- Le ciel, les îles et les nuages, repris de Dalles fragiles ----------
  const dome = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { bas: { value: C('#2f8fe8') }, mil: { value: C('#b4e4ff') }, haut: { value: C('#3f9ffa') } }, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 bas, mil, haut; varying vec3 d; void main(){ float y = normalize(d).y; gl_FragColor = vec4(y < 0. ? mix(mil, bas, smoothstep(.02, .6, -y)) : mix(mil, haut, smoothstep(0., .5, y)), 1.); }' })); dome.frustumCulled = false; dome.renderOrder = -0.9; root.add(dome);
  const flot = [['ile_moulin', -52, -3, -84, 1.1, 0.5], ['ile_cascade', 45, -5, -66, 1.25, -0.5], ['ile_arbre', 33, 3, -98, 1.7, 1], ['ile_mini', -33, 13, -108, 2, 0.2], ['ballon_rouge', -44, 20, -90, 3, 0], ['ballon_bleu', 37, 21, -84, 3.2, 0.4], ['ballon_rouge', 60, 12, -110, 3, 1]].map(([n, x, y, z, s, a], i) => ({ g: loin(pose(n, x, y, z, s, a, ciel)), y, k: i * 1.7 }));
  const ailes = loin(model('ailes', ciel)); ailes.position.set(-2.6 + Math.sin(0.25) * 2.89, 0.05 + 6.5 * 1.05, -2.2 + Math.cos(0.25) * 2.89); ailes.rotation.y = 0.25; ailes.scale.setScalar(1.05); flot[0].g.add(ailes);
  const dirigeable = loin(pose('dirigeable', LIEUX.dirigeable.x, LIEUX.dirigeable.y, LIEUX.dirigeable.z, 1.1, -0.25, ciel)); let cogne = 9;
  const inst = (g, m, n, o = {}) => { const i = new THREE.InstancedMesh(g, m, n); i.frustumCulled = false; i.count = 0; i.setColorAt(0, C('#fff')); Object.assign(i, o); root.add(i); return i; }, mat = (P, n, o = {}) => neuve(renderer, P.find((p) => p.name === n).mat, o), simple = (o) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, ...o });
  const nues = Array.from({ length: 26 }, (_, i) => ({ x: hasard(i) * 260 - 130, y: i < 14 ? -34 - hasard(i + 40) * 16 : 16 + hasard(i + 40) * 34, z: i < 14 ? -10 - hasard(i + 80) * 130 : -120 - hasard(i + 80) * 40, s: 5 + hasard(i + 120) * 7, v: 0.4 + hasard(i + 160) * 0.6 })), nuages = inst(de(ciel, 'nuage0'), mat(ciel, 'nuage0', { emissive: '#f0f5ff', emissiveIntensity: 0.1 }), 26);

  // ---------- Le public ----------
  const tons = [...COLORS, '#ffb35c', '#8fe0c8', '#ff9fc4', '#fff1d6'].map(C), sieges = []; for (const [x, z, a] of TRIBUNES) for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { const lx = (i - 3.5) * 1.4 + (r % 2 - 0.5) * 0.3, lz = -1.3 * r, k = sieges.length; sieges.push({ x: x + lx * Math.cos(a) + lz * Math.sin(a), y: 0.8 * (r + 1) + 0.12, z: z - lx * Math.sin(a) + lz * Math.cos(a), a, k, lx: x + lx, s: 0.95 + hasard(k) * 0.3, peur: 9 }); }
  const gens = inst(de(pack, 'gens'), mat(pack, 'gens'), GENS), yeux = inst(de(pack, 'yeux'), mat(pack, 'yeux'), GENS); sieges.forEach((s, i) => { gens.setColorAt(i, tons[Math.floor(hasard(i + 9) * tons.length)]); yeux.setColorAt(i, C('#fff')); }); gens.count = yeux.count = GENS;

  // ---------- Le pélican et la pieuvre ----------
  const pelican = new THREE.Group(), pc = model('pelican'), tete = new THREE.Group(), poche = model('pelican.poche'), ap = [1, -1].map((s) => { const g = new THREE.Group(), a = model('pelican.aile'); g.position.set(s * 1.02, 2.45, 0.05); a.scale.x = s; g.add(a); pc.add(g); return g; }); tete.position.set(0, 3.95, 0.85); tete.add(model('pelican.tete'), poche); pc.add(tete); pelican.add(pc); root.add(pelican);
  const pieuvre = new THREE.Group(), pb = model('pieuvre'), bras = [[1.05, 2.3, 0.25], [1.15, 1.65, -0.25], [-1.05, 2.3, 0.25], [-1.15, 1.65, -0.25]].map(([x, y, a]) => { const g = new THREE.Group(), t = model('tentacule'), s = Math.sign(x); g.position.set(x, y, 0.3); t.scale.x = s; g.add(t); pb.add(g); return { g, s, a }; }); pieuvre.add(pb); pieuvre.position.set(0, 0, K.BUT_Z - 0.9); root.add(pieuvre);

  // ---------- Le filet : une grille qui se creuse là où un ballon entre ----------
  const NX = 40, NY = 14, fond = -2.9, fg = new THREE.PlaneGeometry(1, 1, NX, NY), fp = fg.attributes.position, repos = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const u = i / NX * 2 - 1, v = 1 - j / NY; repos.push([u * K.BUT_L, 0.05 + v * (K.BUT_H - 0.1), mix(fond - 0.2, -1.4, v ** 1.6)]); }
  const maille = document.createElement('canvas'); maille.width = maille.height = 64; const mc = maille.getContext('2d'); mc.strokeStyle = '#ffffff'; mc.lineWidth = 9; mc.strokeRect(0, 0, 64, 64); const mt = new THREE.CanvasTexture(maille); mt.wrapS = mt.wrapT = THREE.RepeatWrapping; mt.anisotropy = 8;
  const toileM = (rx, ry) => { const t = mt.clone(); t.repeat.set(rx, ry); return new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false }); }, filet = new THREE.Mesh(fg, toileM(36, 13)); filet.position.z = K.BUT_Z; filet.frustumCulled = false; root.add(filet);
  for (const s of [-1, 1]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, K.BUT_H, 0, 0, K.BUT_H, -1.4, 0, 0, fond - 0.2], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0.45, 1, 1, 0], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new THREE.Mesh(g, toileM(7, 13)); m.position.set(s * K.BUT_L, 0, K.BUT_Z); root.add(m); }
  const toit = new THREE.Mesh(new THREE.PlaneGeometry(K.BUT_L * 2, 1.4).rotateX(-Math.PI / 2), toileM(36, 3.5)); toit.position.set(0, K.BUT_H, K.BUT_Z - 0.7); root.add(toit); const chocs = [];

  // ---------- Ballons, ombres, traînées, confettis, frites ----------
  const boule = new THREE.SphereGeometry(1, 28, 20), balles = inst(boule, matiere(renderer, 'caoutchouc'), 40, { castShadow: true }), pentas = inst(pastilles(), matiere(renderer, 'caoutchouc'), 40), ombres = inst(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), simple({ opacity: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }), 40), bulles = inst(boule, new THREE.MeshStandardMaterial({ roughness: 0.5, transparent: true, opacity: 0.95 }), 500), grains = inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.6 }), 420);
  const reperes = Array.from({ length: 2 }, () => { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), simple({ depthTest: false })), b = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.53, 40), simple({ color: '#ffffff', opacity: 0.85, depthTest: false })); g.add(a, b); a.renderOrder = b.renderOrder = 6; g.visible = false; root.add(g); return { g, a, b }; });
  const coupe = model('coupe'); coupe.visible = false; root.add(coupe);
  root.traverse((o) => { o.userData.partage = true; });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(0, 0, 0), sz = V(1, 1, 1); let T = 0;
  const put = (m, x, y, z, sx, sy, sz_, c = null, rot = null) => { if (m.count >= m.instanceMatrix.count) return; if (c) m.setColorAt(m.count, c); m.setMatrixAt(m.count++, m4.compose(at.set(x, y, z), rot ?? q.identity(), sz.set(sx, sy, sz_))); };
  const listes = [balles, pentas, ombres, bulles, grains];
  return {
    root, tableau, baraque, arbitre, dirigeable, pelican, pc, tete, poche, ap, pieuvre, pb, bras, coupe, reperes, bulles, grains, balles, pentas, ombres, sieges, put, afficher, q, e3,
    cogner() { cogne = 0; }, choc(x, y, f = 1) { chocs.push({ x: borne(x, -7, 7), y: borne(y, 0.3, 4.8), f, t: 0 }); if (chocs.length > 9) chocs.shift(); },
    debut() { for (const m of listes) m.count = 0; for (const r of reperes) r.g.visible = false; },
    fin() { for (const m of listes) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } },
    // joie : de 0 (calme) à 1 (tout le stade debout)
    vit(dt, joie) {
      T += dt; for (const f of flot) f.g.position.y = f.y + Math.sin(T * 0.5 + f.k) * 0.6; ailes.rotation.z = -T * 0.5; cogne += dt; const c = Math.max(0, 1 - cogne / 2.2); dirigeable.position.set(LIEUX.dirigeable.x + Math.sin(T * 0.12) * 3, LIEUX.dirigeable.y + Math.sin(T * 0.6) * 0.4 + Math.sin(cogne * 9) * c * 1.2, LIEUX.dirigeable.z - c * 2); dirigeable.rotation.set(Math.sin(cogne * 11) * 0.3 * c, -0.25 + doux(0, 2, cogne) * TAU, Math.sin(cogne * 8) * 0.35 * c);
      fanions.forEach((f, i) => { f.rotation.y = Math.sin(T * 2.2 + i) * 0.35; });
      nuages.count = 0; nues.forEach((n, i) => { n.x += n.v * dt; if (n.x > 135) n.x = -135; const s = n.s * borne((135 - Math.abs(n.x)) / 14); put(nuages, n.x, n.y, n.z, s, s, s, null, q.setFromEuler(e3.set(0, i, 0))); }); nuages.instanceMatrix.needsUpdate = true;
      sieges.forEach((s, i) => { // ola en saut, ou plongeon à l'abri quand un ballon arrive
        s.peur += dt; const p = s.peur < 0 ? 0 : borne(1 - (s.peur - 0.7) / 0.6) * borne(s.peur * 8), h = Math.abs(Math.sin(T * (4.5 + hasard(i) * 3) + i)) * (0.05 + joie * 0.6) * (1 - p), y = s.y + h - p * 0.55, e = 1 + Math.sin(T * 6 + i) * 0.03 + h * 0.12;
        at.set(s.x, y, s.z); m4.compose(at, q.setFromEuler(e3.set(p * 0.5, s.a, Math.sin(T * 3 + i * 2) * 0.1 * (0.4 + joie))), sz.set(s.s * (2 - e), s.s * e * (1 - p * 0.25), s.s)); gens.setMatrixAt(i, m4); yeux.setMatrixAt(i, m4); }); gens.instanceMatrix.needsUpdate = yeux.instanceMatrix.needsUpdate = true;
      for (const o of chocs) o.t += dt; while (chocs.length && chocs[0].t > 1.6) chocs.shift();
      repos.forEach(([x, y, z], i) => { let d = Math.sin(T * 1.5 + x + y * 0.7) * 0.03; for (const o of chocs) { const r = ((x - o.x) ** 2 + (y - o.y) ** 2) / 2.4; if (r < 6) d -= Math.exp(-r) * 1.5 * o.f * Math.exp(-o.t * 2.6) * Math.cos(o.t * 9 - 0.3) * borne(o.t * 22); } fp.setXYZ(i, x, y, z + d); }); fp.needsUpdate = true;
    },
  };
}
