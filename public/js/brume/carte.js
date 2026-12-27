// Brumebourg en pâte à modeler : décor sculpté dans Blender (blender/carte.py), cases, et tout ce qui bouge.
import * as THREE from 'three';
import { canvasTexture, seeded, solid, part } from '../geo.js';
import { etoile } from '../etoile.js';
import { loadPack, packMaterials, packMeshes, instances, uN, uVent, LUEUR, ETEINT } from './paquet.js';
import { QUARTIERS } from './quartiers/index.js';
import { creerMer } from './mer.js';
import { creerEnseignes } from './enseignes.js';
import { creerCases, loadCases } from './cases.js';

const SOUPLES = { arbre: 'arbre', arbreV: 'arbre', arbreR: 'arbre', sapinA: 'arbre', sapinB: 'arbre', pommier: 'arbre', buisson: 'arbre', touffe: 'herbe', roseau: 'herbe', saule: 'arbre', bouquetA: 'herbe', bouquetB: 'herbe', ble: 'ble' }, PLATS = new Set(['nenuphar', 'geant', 'touffe', 'ble', 'bouquetA', 'bouquetB']);
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, TOP = 2.6;
let pack = null;
// carte.json donne la liste des paquets (un par quartier), les copies, les pièces mobiles et les repères ; les .bin contiennent les formes.
export const loadCarte = async () => {
  if (pack) return; const table = await (await fetch('/brume3d/carte.json')).json(), [L] = await Promise.all([Promise.all(table.paquets.map((n) => loadPack(`carte-${n}`))), loadCases()]);
  pack = Object.assign(L.flatMap((l, i) => l.map((p) => ({ ...p, zone: table.paquets[i] }))), { table });
};
export const carteReady = () => !!pack;
export const cartePack = () => pack;
// Hauteur des pieds selon la distance au centre de la case, qui est bombée.
export const lift = (r) => (r > 1.3 ? 0.12 : r > 0.5 ? 0.28 : 0.38);

export function buildCarte(map, renderer) {
  const sol = (x, z) => { let S = 0, W = 0; for (const n of map.nodes) { const w = 1 / ((n.x - x) ** 2 + (n.z - z) ** 2 + 1) ** 2; S += w * n.y; W += w; } return S / W; }; // hauteur approchée : moyenne des cases proches
  const { nodes, theme } = map, { table } = pack, root = new THREE.Group(), M = packMaterials(renderer), rand = seeded('brumebourg'), anim = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), uT = { value: 0 }, uScale = { value: 800 };
  root.add(packMeshes(pack.filter((p) => p.zone !== 'modeles'), M)); const modeles = Map.groupBy(pack.filter((p) => p.zone === 'modeles'), (p) => p.name);
  for (const [name, list] of Object.entries(table.copies)) for (const p of modeles.get(name) ?? []) { const g = instances(p, M, list, !PLATS.has(name), SOUPLES[name]); g.name = name; root.add(g); }
  // Pièces mobiles : un groupe par exemplaire, que le quartier fait bouger. poser(nom, x, y, z, angle, taille) en ajoute une.
  const poser = (name, x = 0, y = 0, z = 0, a = 0, s = 1, parent = root) => { const g = packMeshes(modeles.get(name) ?? [], M); for (const m of g.children) m.matrixAutoUpdate = true; g.position.set(x, y, z); g.rotation.y = a; g.scale.setScalar(s); g.name = name; g.userData = { x, y, z, a, s }; parent.add(g); return g; };
  const mobiles = Object.fromEntries(Object.entries(table.mobiles).map(([name, l]) => [name, l.map(([x, y, z, a, s]) => poser(name, x, y, z, a, s))]));
  // ---------- Cases (cases.js) ----------
  const cases = creerCases(nodes.filter((n) => n.type !== 'D'), root), vs = cases.vs;
  // Flèches aux croisements
  const arrow = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, color: '#ff9a2e', map: canvasTexture(128, 128, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 22; g.lineJoin = g.lineCap = 'round'; for (const y of [30, 68]) { g.beginPath(); g.moveTo(26, y + 34); g.lineTo(64, y); g.lineTo(102, y + 34); g.stroke(); } }) }), arrowGeo = new THREE.PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2);
  for (const n of nodes) if (n.next.length > 1) for (const k of n.next) { const b = nodes[k], m = new THREE.Mesh(arrowGeo, arrow), k2 = b.door && !n.door ? 0.38 : 0.5; m.position.set(mix(n.x, b.x, k2), mix(n.y, b.y, k2) + 0.17, mix(n.z, b.z, k2)); // avant la grille s'il y en a une
    m.rotation.y = Math.atan2(n.x - b.x, n.z - b.z); root.add(m); }

  // ---------- Eau de l'étang ----------
  const [px, pz, rx, rz] = table.etang, water = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2fbfe6', roughness: 0.12 }));
  water.material.onBeforeCompile = (s) => { s.uniforms.uT = uT; s.vertexShader = `varying vec2 vP;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vP = (modelMatrix * vec4(position, 1.)).xz;'); s.fragmentShader = `uniform float uT; varying vec2 vP;\n${s.fragmentShader}`.replace('#include <map_fragment>', `float w = sin(vP.x * 1.1 + uT * .7 + sin(vP.y * .9) * 1.4) + sin(vP.y * 1.7 - uT * .5 + sin(vP.x * .6) * 1.8); vec2 e = (vP - vec2(${px.toFixed(2)}, ${pz.toFixed(2)})) / vec2(${rx.toFixed(2)}, ${rz.toFixed(2)}); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24, .80, .80), smoothstep(.6, 1.05, length(e)) * .75); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .93, 1.), smoothstep(1.55, 1.75, w) * .55);`); };
  water.scale.set(rx, 1, rz); water.position.set(px, -0.42, pz); water.receiveShadow = true; root.add(water); const mer = creerMer(table); root.add(mer.mesh);

  // ---------- Corbeaux et feux follets ----------
  const ball = (r, c, p, s) => part(new THREE.SphereGeometry(r, 16, 12), c, { p, s });
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(), wing = (s) => { const w = solid([ball(0.5, '#5a5aa6', [s * 0.45, 0, 0], [1, 0.16, 0.5])]); w.position.set(s * 0.15, 0.1, 0); g.add(w); return w; }, wings = [1, -1].map(wing), R = 7 + i * 1.8, sp = 0.3 + i * 0.03;
    g.add(solid([ball(0.32, '#4a4a8c', [0, 0, 0], [0.9, 0.85, 1.3]), ball(0.23, '#4a4a8c', [0, 0.2, 0.38]), part(new THREE.ConeGeometry(0.08, 0.26, 10), '#ffc234', { p: [0, 0.18, 0.66], r: [Math.PI / 2, 0, 0] }), ball(0.2, '#3a3a78', [0, 0, -0.5], [0.8, 0.3, 1.4])])); root.add(g);
    anim.push((t) => { const a = t * sp + i * 1.5, f = Math.sin(t * 7 + i) * 0.6 * (0.6 + 0.4 * Math.sin(t * 0.8 + i * 2)); g.position.set(14 + Math.cos(a) * R, 19 + Math.sin(t * 0.7 + i) * 1.2 + i * 0.4, -26 + Math.sin(a) * R * 0.7); g.rotation.y = -a; wings[0].rotation.z = f; wings[1].rotation.z = -f; });
  }
  const homes = [[-13, 1.2], [-9.5, 9.4], [1.5, 8.2], [3.2, 0.2], [-1.5, -1.6], [-14.5, 8.6], [-34, 13], [-27, 19.6], [-35, 6.5], [-24, -29], [-15, -27.5], [-33, -25]], drop = new THREE.LatheGeometry([[0.001, -0.3], [0.17, -0.25], [0.27, -0.08], [0.25, 0.1], [0.14, 0.34], [0.05, 0.56], [0.001, 0.64]].map((p) => new THREE.Vector2(...p)), 20), glow = new THREE.MeshBasicMaterial({ color: '#7ff5e0' }), wisps = new THREE.InstancedMesh(drop, glow, homes.length); wisps.frustumCulled = false; root.add(wisps);

  // ---------- Halos, lucioles, fumée ----------
  const points = (list, frag, extra = {}) => {
    const g = new THREE.BufferGeometry(), c = new THREE.Color(), attr = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s));
    attr('position', list.flatMap(([v]) => v.toArray()), 3); attr('size', list.map((l) => l[1]), 1); attr('tint', list.flatMap((l) => c.set(l[2]).toArray()), 3); attr('seed', list.map((_, i) => (i * 0.618) % 1), 1);
    const m = new THREE.ShaderMaterial({ uniforms: { uT, uN, uScale }, transparent: true, depthWrite: false, ...LUEUR, vertexShader: `uniform float uT, uScale; attribute float size, seed; attribute vec3 tint; varying vec3 c; varying float s, near; void main(){ c = tint; s = seed; vec3 p = position; ${extra.move || ''} vec4 v = modelViewMatrix * vec4(p, 1.); gl_PointSize = min(size * uScale / -v.z, 512.); near = min(1., 90. / gl_PointSize); gl_Position = projectionMatrix * v; }`, fragmentShader: `uniform float uT, uN; varying vec3 c; varying float s, near; void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; ${frag}\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n${extra.mat?.blending ? '' : ETEINT} }`, ...extra.mat });
    const o = new THREE.Points(g, m); o.frustumCulled = false; root.add(o); return o;
  };
  const glows = table.lampes.map(([x, y, z, w, c]) => [V(x, y, z), 1.3 + Math.sqrt(w) * 0.32, c]), h0 = glows.length; for (const [x, z] of homes) glows.push([V(x, 1.5, z), 2.4, '#38e0c4']);
  const hp = points(glows, 'float a = pow(1. - d, 2.4) * (.93 + .07 * sin(uT * 5. + s * 40.)); gl_FragColor = vec4(c * a * near * .5 * uN, 1.);').geometry.attributes.position;
  points(Array.from({ length: 170 }, () => { const x = -46 + rand() * 106, z = -44 + rand() * 80; return [V(x, sol(x, z) + 0.7 + rand() * 3.4, z), 0.13 + rand() * 0.12, rand() < 0.6 ? '#ffd27a' : '#7ff5e0']; }), 'float a = pow(1. - d, 1.5) * (.5 + .5 * sin(uT * 2.2 + s * 60.)); gl_FragColor = vec4(c * a * 2.2 * uN, 1.);', { move: 'p += vec3(sin(uT * .31 + seed * 50.), sin(uT * .5 + seed * 90.) * .5, cos(uT * .27 + seed * 70.)) * 1.3;' });
  const smoke = (table.ancres.fumee ?? []).map((p) => V(...p));
  if (smoke.length) points(smoke.flatMap((v) => Array.from({ length: 6 }, () => [v, 1.6, '#ffffff'])), 'float k = fract(uT * .09 + s); float a = smoothstep(1., .55, d) * .5 * smoothstep(0., .12, k) * (1. - k); gl_FragColor = vec4(mix(vec3(1.), vec3(.62,.6,.95), uN), a);', { move: 'float k = fract(uT * .09 + seed); p += vec3(k * k * 2.2 + sin(uT * .6 + seed * 9.) * .2 * k, k * 4.6, k * -.6);', mat: { blending: THREE.NormalBlending } });

  // Quatre vraies lumières pour éclairer les joueurs la nuit (le décor a déjà la sienne) : elles prennent la place des lampes les plus proches de ce qu'on regarde.
  { const e = etoile(); e.position.set(-44.9, 5.42, -20.4); e.rotation.y = -Math.PI / 4; e.scale.setScalar(0.82); root.add(e); } // au sommet de l'arche du départ
  const lights = Array.from({ length: 4 }, () => { const l = new THREE.PointLight('#ffb055', 0, 15, 1.7); root.add(l); return l; }), rangs = table.lampes.map((l) => ({ l, p: V(l[0], l[1], l[2]), c: new THREE.Color(l[4]), d: 0 })), regard = V(0, 0, 0);
  const cometLight = [0, 1].map(() => { const l = new THREE.PointLight('#ffc860', 0, 12, 1.7); root.add(l); return l; });
  const enseignes = creerEnseignes(map, table); root.add(enseignes.groupe);

  // ---------- Vie des quartiers ----------
  const ctx = { map, nodes, table, root, mobiles, poser, points, rand, uT, etat: { sac: 5, prix: 30 }, enseignes, sol }, vies = QUARTIERS.map((f) => f(ctx)).filter(Boolean);

  return {
    map, nodes, root, theme, vs, ctx, regard,
    // État du salon : sac du moulin, prix du télescope, chances du puits. Scène d'un lieu : le quartier qui la connaît la joue.
    etat(s) { if (s.lieux) Object.assign(ctx.etat, s.lieux); enseignes.maj(s); for (const v of vies) v.etat?.(s); },
    lieu(nom, m) { for (const v of vies) { const r = v.lieux?.[nom]?.(m); if (r) return r; } return null; }, avantVent: 1, gate: null, crater: undefined, brume: true, modele: true, direct: true, etalonne: true, lift, mist: new THREE.Group(),
    update(t, dt, night, comet, scale) {
      uT.value = t; uN.value = night; uScale.value = scale; const f0 = 1 + (this.souffle ?? 0) * 5; uVent.value.set(uVent.value.x + dt * (1 + (this.souffle ?? 0) * 1.5), f0); this.souffle = Math.max(0, (this.souffle ?? 0) - dt * 0.5);
      for (const f of anim) f(t, dt); for (const v of vies) v.update?.(t, dt, night); mer.update(t, night, theme); enseignes.update(t, regard);
      for (const r of rangs) r.d = r.p.distanceToSquared(regard); if (rangs.length > 4) { rangs.sort((a, b) => a.d - b.d); const d5 = Math.sqrt(rangs[4].d); lights.forEach((l, i) => { const r = rangs[i], k = Math.min(1, Math.max(0, (d5 - Math.sqrt(r.d)) / (d5 * 0.25 + 0.01))); l.position.copy(r.p); l.color.copy(r.c); l.intensity = Math.min(45, 14 + r.l[3] * 0.5) * k * night; }); }
      cometLight.forEach((l, i) => { const c = comet?.[i]; l.intensity = c ? 8 + night * 14 : 0; if (c) l.position.copy(c).y -= 0.6; });
      cases.update(t, dt, night, [...(ctx.monde?.people.values() ?? [])]); glow.color.set('#7ff5e0').multiplyScalar(mix(0.9, 1.25, night));
      homes.forEach(([x, z], i) => { const a = t * 0.35 + i * 2.1, p = V(x + Math.sin(a) * 1.4, 1.35 + Math.sin(t * 1.4 + i) * 0.3, z + Math.cos(a * 0.8) * 1.1), k = night; wisps.setMatrixAt(i, m4.compose(p, q.setFromAxisAngle(UP, a), V(k, k * (1 + Math.sin(t * 5 + i) * 0.07), k))); hp.setXYZ(h0 + i, p.x, p.y, p.z); }); wisps.visible = night > 0.02; wisps.instanceMatrix.needsUpdate = true; hp.needsUpdate = true;
    },
  };
}
