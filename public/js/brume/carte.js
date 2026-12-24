// Brumebourg en pâte à modeler : décor sculpté dans Blender (blender/carte.py), cases, et tout ce qui bouge.
import * as THREE from 'three';
import { SPACES } from '/shared/content.js';
import { canvasTexture, seeded, solid, part } from '../geo.js';
import { loadPack, packMaterials, packMeshes, instances, uN } from './paquet.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, TOP = 2.6;
let pack = null;
export const loadCarte = async () => { pack ??= await loadPack('carte'); };
export const carteReady = () => !!pack;
export const cartePack = () => pack;
// Hauteur des pieds selon la distance au centre de la case, qui est bombée.
export const lift = (r) => (r > 1.3 ? 0.12 : r > 0.5 ? 0.28 : 0.38);

export function tileTexture(color, glyph) {
  return canvasTexture(256, 256, (g) => {
    const c = new THREE.Color(color), hex = (k) => `#${k.getHexString()}`, dark = hex(c.clone().multiplyScalar(0.5)), r = g.createRadialGradient(104, 84, 10, 128, 128, 140);
    r.addColorStop(0, hex(c.clone().lerp(new THREE.Color('#fff'), 0.4))); r.addColorStop(0.6, color); r.addColorStop(1, hex(c.clone().multiplyScalar(0.66))); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    g.font = `${glyph.length > 1 ? 104 : 142}px "Lilita One", "Segoe UI Symbol", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = dark; g.strokeText(glyph, 128, 138); g.fillStyle = '#fff'; g.fillText(glyph, 128, 138);
  });
}

export function buildCarte(map, renderer) {
  const { nodes, theme } = map, { table } = pack, root = new THREE.Group(), M = packMaterials(renderer), rand = seeded('brumebourg'), anim = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), uT = { value: 0 }, uScale = { value: 800 };
  root.add(packMeshes(pack.filter((p) => !(p.name in table.copies) && p.name !== 'ailes'), M));
  for (const [name, list] of Object.entries(table.copies)) for (const p of pack) if (p.name === name) root.add(instances(p, M, list, name !== 'sapinLoin' && name !== 'nenuphar' && name !== 'touffe'));
  // Ailes du moulin
  { const [x, y, z, a, s] = table.moulin, hub = new THREE.Group(), wheel = packMeshes(pack.filter((p) => p.name === 'ailes'), M); hub.position.set(x, y, z); hub.rotation.y = a; hub.scale.setScalar(s); for (const m of wheel.children) m.matrixAutoUpdate = true; hub.add(wheel); root.add(hub); anim.push((t, dt) => { wheel.rotation.z -= dt * 0.35; }); }

  // ---------- Cases bombées et brillantes ----------
  const vs = new Map(), tiles = [], dome = new THREE.LatheGeometry([[1.19, 0.1], [1.17, 0.17], [1.11, 0.225], [0.95, 0.28], [0.6, 0.335], [0.3, 0.355], [0.001, 0.36]].map((p) => new THREE.Vector2(...p)), 40);
  { const P = dome.attributes.position; for (let i = 0; i < P.count; i++) dome.attributes.uv.setXY(i, 0.5 + P.getX(i) / 2.38, 0.5 - P.getZ(i) / 2.38); }
  const tile = (type) => { const { color, glyph } = SPACES[type], t = tileTexture(color, glyph), m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#fff', emissiveIntensity: 0.22, roughness: 0.18 }); tiles.push(m); return m; };
  for (const type of Object.keys(SPACES)) {
    const list = nodes.filter((n) => n.type === type); if (!list.length) continue; const mat = tile(type);
    if (type === 'V') { for (const n of list) { const pair = [mat, tile('B')].map((m) => { const t = new THREE.Mesh(dome, m); t.position.set(n.x, n.y + 0.03, n.z); t.receiveShadow = true; root.add(t); return t; }); pair[1].visible = false; vs.set(n.id, pair); } continue; }
    const im = new THREE.InstancedMesh(dome, mat, list.length); im.receiveShadow = true; list.forEach((n, k) => im.setMatrixAt(k, m4.makeTranslation(n.x, n.y + 0.03, n.z))); root.add(im);
  }
  // Flèches aux croisements
  const arrow = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, color: '#ff9a2e', map: canvasTexture(128, 128, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 22; g.lineJoin = g.lineCap = 'round'; for (const y of [30, 68]) { g.beginPath(); g.moveTo(26, y + 34); g.lineTo(64, y); g.lineTo(102, y + 34); g.stroke(); } }) }), arrowGeo = new THREE.PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2);
  for (const n of nodes) if (n.next.length > 1) for (const k of n.next) { const b = nodes[k], m = new THREE.Mesh(arrowGeo, arrow), k2 = b.door && !n.door ? 0.38 : 0.5; m.position.set(mix(n.x, b.x, k2), mix(n.y, b.y, k2) + 0.17, mix(n.z, b.z, k2)); // avant la grille s'il y en a une
    m.rotation.y = Math.atan2(n.x - b.x, n.z - b.z); root.add(m); }

  // ---------- Eau de l'étang ----------
  const [px, pz, rx, rz] = table.etang, water = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2fbfe6', roughness: 0.12 }));
  water.material.onBeforeCompile = (s) => { s.uniforms.uT = uT; s.vertexShader = `varying vec2 vP;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vP = (modelMatrix * vec4(position, 1.)).xz;'); s.fragmentShader = `uniform float uT; varying vec2 vP;\n${s.fragmentShader}`.replace('#include <map_fragment>', `float w = sin(vP.x * 1.1 + uT * .7 + sin(vP.y * .9) * 1.4) + sin(vP.y * 1.7 - uT * .5 + sin(vP.x * .6) * 1.8); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .93, 1.), smoothstep(1.55, 1.75, w) * .55);`); };
  water.scale.set(rx, 1, rz); water.position.set(px, -0.42, pz); water.receiveShadow = true; root.add(water);

  // ---------- Corbeaux et feux follets ----------
  const ball = (r, c, p, s) => part(new THREE.SphereGeometry(r, 16, 12), c, { p, s });
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(), wing = (s) => { const w = solid([ball(0.5, '#5a5aa6', [s * 0.45, 0, 0], [1, 0.16, 0.5])]); w.position.set(s * 0.15, 0.1, 0); g.add(w); return w; }, wings = [1, -1].map(wing), R = 7 + i * 1.8, sp = 0.3 + i * 0.03;
    g.add(solid([ball(0.32, '#4a4a8c', [0, 0, 0], [0.9, 0.85, 1.3]), ball(0.23, '#4a4a8c', [0, 0.2, 0.38]), part(new THREE.ConeGeometry(0.08, 0.26, 10), '#ffc234', { p: [0, 0.18, 0.66], r: [Math.PI / 2, 0, 0] }), ball(0.2, '#3a3a78', [0, 0, -0.5], [0.8, 0.3, 1.4])])); root.add(g);
    anim.push((t) => { const a = t * sp + i * 1.5, f = Math.sin(t * 7 + i) * 0.6 * (0.6 + 0.4 * Math.sin(t * 0.8 + i * 2)); g.position.set(14 + Math.cos(a) * R, 19 + Math.sin(t * 0.7 + i) * 1.2 + i * 0.4, -26 + Math.sin(a) * R * 0.7); g.rotation.y = -a; wings[0].rotation.z = f; wings[1].rotation.z = -f; });
  }
  const homes = [[-13, 0.8], [-9, 7.6], [-1.5, 7.4], [2.2, -0.2], [-6, -0.6], [-15.5, 3], [-35, 12], [-26, 18.6], [-36, 8.5], [8, 13.6]], drop = new THREE.LatheGeometry([[0.001, -0.3], [0.17, -0.25], [0.27, -0.08], [0.25, 0.1], [0.14, 0.34], [0.05, 0.56], [0.001, 0.64]].map((p) => new THREE.Vector2(...p)), 20), glow = new THREE.MeshBasicMaterial({ color: '#7ff5e0' }), wisps = new THREE.InstancedMesh(drop, glow, homes.length); wisps.frustumCulled = false; root.add(wisps);

  // ---------- Halos, lucioles, fumée ----------
  const points = (list, frag, extra = {}) => {
    const g = new THREE.BufferGeometry(), c = new THREE.Color(), attr = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s));
    attr('position', list.flatMap(([v]) => v.toArray()), 3); attr('size', list.map((l) => l[1]), 1); attr('tint', list.flatMap((l) => c.set(l[2]).toArray()), 3); attr('seed', list.map((_, i) => (i * 0.618) % 1), 1);
    const m = new THREE.ShaderMaterial({ uniforms: { uT, uN, uScale }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `uniform float uT, uScale; attribute float size, seed; attribute vec3 tint; varying vec3 c; varying float s, near; void main(){ c = tint; s = seed; vec3 p = position; ${extra.move || ''} vec4 v = modelViewMatrix * vec4(p, 1.); gl_PointSize = min(size * uScale / -v.z, 512.); near = min(1., 90. / gl_PointSize); gl_Position = projectionMatrix * v; }`, fragmentShader: `uniform float uT, uN; varying vec3 c; varying float s, near; void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; ${frag} }`, ...extra.mat });
    const o = new THREE.Points(g, m); o.frustumCulled = false; root.add(o); return o;
  };
  const glows = table.lampes.map(([x, y, z, w, c]) => [V(x, y, z), 1.3 + Math.sqrt(w) * 0.32, c]), h0 = glows.length; for (const [x, z] of homes) glows.push([V(x, 1.5, z), 2.4, '#38e0c4']);
  const hp = points(glows, 'float a = pow(1. - d, 2.4) * (.93 + .07 * sin(uT * 5. + s * 40.)); gl_FragColor = vec4(c * a * near * .34 * uN, 1.);').geometry.attributes.position;
  points(Array.from({ length: 130 }, () => { const x = (rand() - 0.5) * 84, z = -30 + rand() * 58; return [V(x, (z < -8 && x > 0 ? TOP : 0) + 0.7 + rand() * 3.4, z), 0.13 + rand() * 0.12, rand() < 0.6 ? '#ffd27a' : '#7ff5e0']; }), 'float a = pow(1. - d, 1.5) * (.5 + .5 * sin(uT * 2.2 + s * 60.)); gl_FragColor = vec4(c * a * 2.2 * uN, 1.);', { move: 'p += vec3(sin(uT * .31 + seed * 50.), sin(uT * .5 + seed * 90.) * .5, cos(uT * .27 + seed * 70.)) * 1.3;' });
  const smoke = [[-33.5, -13.5, 0.75, 1.08, 5.4, 2.6, 1], [-26.5, -20.8, 0.35, 1.12, 5, 3.1, -1], [-18.5, -22.6, -0.08, 1.05, 5.8, 2.6, 1], [-10.2, -21.2, -0.3, 1.05, 4.7, 2.9, -1]].map(([x, z, a, s, w, h, k]) => { const lx = k * w * 0.27 * s, lz = -0.9 * s; return V(x + Math.cos(a) * lx + Math.sin(a) * lz, (h + 4) * s, z - Math.sin(a) * lx + Math.cos(a) * lz); });
  points(smoke.flatMap((v) => Array.from({ length: 6 }, () => [v, 1.6, '#ffffff'])), 'float k = fract(uT * .09 + s); float a = smoothstep(1., .55, d) * .5 * smoothstep(0., .12, k) * (1. - k); gl_FragColor = vec4(mix(vec3(1.), vec3(.62,.6,.95), uN), a);', { move: 'float k = fract(uT * .09 + seed); p += vec3(k * k * 2.2 + sin(uT * .6 + seed * 9.) * .2 * k, k * 4.6, k * -.6);', mat: { blending: THREE.NormalBlending } });

  // Quelques vraies lumières pour éclairer les joueurs la nuit ; le décor a déjà la sienne.
  const lights = [['#ffab4d', 2, 4.2, 20.5, 50, 17], ['#ffb055', -21, 3.4, -15.5, 45, 16], ['#ffb055', 18, 6.2, -17, 45, 18], ['#ffc07a', -5.5, 4.2, 2.5, 32, 15], ['#ffa04d', 28, 3.4, -1.5, 40, 14]].map(([c, x, y, z, i, r]) => { const l = new THREE.PointLight(c, i, r, 1.7); l.position.set(x, y, z); root.add(l); return [l, i]; });
  const cometLight = new THREE.PointLight('#ffc860', 0, 12, 1.7); root.add(cometLight);

  return {
    map, nodes, root, theme, vs, gate: null, crater: undefined, brume: true, modele: true, lift, mist: new THREE.Group(),
    update(t, dt, night, comet, scale) {
      uT.value = t; uN.value = night; uScale.value = scale; for (const f of anim) f(t, dt);
      for (const [l, i] of lights) l.intensity = i * night; cometLight.intensity = comet ? 8 + night * 14 : 0; if (comet) cometLight.position.copy(comet).y -= 0.6;
      for (const m of tiles) m.emissiveIntensity = mix(0.12, 0.34, night); glow.color.set('#7ff5e0').multiplyScalar(mix(0.9, 1.25, night));
      homes.forEach(([x, z], i) => { const a = t * 0.35 + i * 2.1, p = V(x + Math.sin(a) * 1.4, 1.35 + Math.sin(t * 1.4 + i) * 0.3, z + Math.cos(a * 0.8) * 1.1), k = night; wisps.setMatrixAt(i, m4.compose(p, q.setFromAxisAngle(UP, a), V(k, k * (1 + Math.sin(t * 5 + i) * 0.07), k))); hp.setXYZ(h0 + i, p.x, p.y, p.z); }); wisps.visible = night > 0.02; wisps.instanceMatrix.needsUpdate = true; hp.needsUpdate = true;
    },
  };
}
