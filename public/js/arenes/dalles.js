// Arène de Dalles fragiles : dalles à six côtés en plein ciel (blender/dalles.py), qui se fissurent, tombent en éclats puis repoussent.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { DALLES as D, hexes } from '/shared/arenes.js';
import { loadPack, packMaterials, packMeshes, bake, uN } from '../brume/paquet.js';
import { canvasTexture } from '../geo.js';
import { sfx } from '../audio.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c), E = 5, MAX = 169;
const ESTRADE = [-17.4, -6.4, -34], TONS = ['#ffefd0', '#cdb8ff', '#a6ecd6'].map(C), ROUGE = C('#ff4a26'), JAUNE = C('#ffa04a'), ORANGE = C('#ff7426'), BLANC = C('#ffffff');
let pack = null, decor = null;
export const loadDalles = async () => { pack ??= await loadPack('dalles'); };
export const dallesReady = () => !!pack;

// Construit une seule fois, puis réutilisé d'une manche à l'autre.
function build(renderer) {
  const root = new THREE.Group(), geo = (n) => pack.find((p) => p.name === n).geo, mat = (o = {}) => bake(new THREE.MeshStandardMaterial({ roughness: 0.46, ...o }));
  const copies = (g, m, n) => { const i = new THREE.InstancedMesh(g, m, n); i.frustumCulled = false; i.castShadow = i.receiveShadow = true; i.setColorAt(0, BLANC); root.add(i); return i; };
  const pate = mat(), whole = copies(geo('dalle'), pate, MAX), shards = Array.from({ length: E }, (_, i) => copies(geo(`eclat${i}`), pate, MAX));
  const mid = shards.map((s) => { s.geometry.computeBoundingBox(); return s.geometry.boundingBox.getCenter(V(0, 0, 0)); });
  // Le ciel : bleu profond sous nos pieds, clair à l'horizon.
  const dome = new THREE.Mesh(new THREE.SphereGeometry(280, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { bas: { value: C('#1f7fe0') }, mil: { value: C('#8fd4ff') }, haut: { value: C('#5db4ff') } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 bas, mil, haut; varying vec3 d; void main(){ float y = normalize(d).y; gl_FragColor = vec4(y < 0. ? mix(mil, bas, smoothstep(.05, .75, -y)) : mix(mil, haut, smoothstep(0., .6, y)), 1.); }' }));
  dome.frustumCulled = false; dome.renderOrder = -0.9; root.add(dome);
  // Mer de nuages, très loin en dessous : clairsemée sous le plateau, serrée vers l'horizon.
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, sky = [];
  for (let k = 0; k < 900 && sky.length < 30; k++) {
    const z = 10 - rnd() * 215, far = Math.min(1, Math.max(0, (-z - 30) / 130)), s = 4 + rnd() * 4 + far * 6, x = (rnd() - 0.5) * (150 + far * 190), y = -62 + rnd() * 12 + far * 10;
    if (sky.every((c) => Math.hypot(c.x - x, c.z - z) > (c.s + s) * (2.3 - far * 0.4))) sky.push({ x, y, z, s, a: (rnd() - 0.5) * 0.9, v: 0.35 + rnd() * 0.5, w: 75 + far * 95 });
  }
  const puff = mat({ roughness: 0.95, emissive: '#f0f5ff', emissiveIntensity: 0.24 }), clouds = [0, 1].map((k) => { const list = sky.filter((_, i) => i % 2 === k), m = copies(geo(`nuage${k}`), puff, list.length); m.castShadow = m.receiveShadow = false; return { m, list }; });
  // Un modèle du paquet, posé dans la vue de référence : x et y en fraction de l'image, d : distance à la caméra.
  const M = packMaterials(renderer), eye = V(0, 16.95, 24.2), axe = V(0, 0, 0.6).sub(eye).normalize(), droite = V(1, 0, 0), haut = V(0, 0, 0).crossVectors(droite, axe), H = Math.tan(Math.PI * 21 / 180);
  const vers = (x, y, d) => eye.clone().addScaledVector(axe, d).addScaledVector(droite, (x - 0.5) * 2 * H * d * 16 / 9).addScaledVector(haut, (0.5 - y) * 2 * H * d);
  const model = (n) => { const g = packMeshes(pack.filter((p) => p.name === n), M); g.traverse((o) => { o.castShadow = o.receiveShadow = false; }); return g; }, floats = [];
  const pose = (n, x, y, d, s, ry = 0, flot = 0.5) => { const g = model(n); g.position.copy(vers(x, y, d)); g.scale.setScalar(s); g.rotation.y = ry; root.add(g); floats.push({ g, y: g.position.y, x: g.position.x, flot, k: floats.length * 1.7 }); return g; };
  const stand = model('estrade'); stand.position.set(...ESTRADE); root.add(stand);
  const mill = pose('ile_moulin', 0.75, 0.275, 72, 0.76, -0.12), sails = model('ailes'); sails.position.set(-2.6 + Math.sin(0.25) * 2.89, 0.05 + 6.5 * 1.05, -2.2 + Math.cos(0.25) * 2.89); sails.rotation.y = 0.25; sails.scale.setScalar(1.05); mill.add(sails);
  const fall = pose('ile_cascade', 0.895, 0.36, 57, 1.05, -0.28);
  pose('ile_arbre', 0.1, 0.55, 47, 1.05, 0.3); pose('ile_mini', 0.075, 0.2, 88, 1.45, 0.2); pose('ile_mini', 0.965, 0.13, 118, 1.5, 2);
  pose('nuage_fanions', 0.175, 0.37, 64, 1.15, 0.15, 0.3); pose('nuage_fanions', 0.9, 0.9, 41, 1.3, -0.25, 0.25); pose('nuage_lanterne', 0.13, 0.82, 45, 1.25, 0.2, 0.3); pose('nuage_lanterne', 0.925, 0.62, 56, 1.35, -0.3, 0.3);
  pose('ballon_rouge', 0.85, 0.12, 78, 2.9, 0, 1.2); pose('ballon_bleu', 0.17, 0.12, 92, 2.4, 0.4, 1.2); pose('ballon_bleu', 0.96, 0.03, 120, 2.6, 0.2, 1);
  const ship = pose('dirigeable', 0.665, 0.07, 100, 1.35, -0.3, 1);
  // Cascade : une nappe d'eau qui quitte le bassin et se perd en brume.
  const wg = new THREE.PlaneGeometry(1, 1, 10, 26), wp = wg.attributes.position;
  for (let i = 0; i < wp.count; i++) { const u = wp.getX(i), t = 0.5 - wp.getY(i), a = Math.min(1, t / 0.14), b = Math.max(0, t - 0.14) / 0.86; wp.setXYZ(i, -0.5 + u * (1.85 + b * 0.5), 0.17 - (a < 1 ? (1 - Math.cos(a * 1.4)) * 0.5 : 0.42 + b * 8.6), 4.7 + Math.sin(a * 1.4) * 0.7 + b * 0.5 + (0.25 - u * u) * 0.35); }
  const water = new THREE.Mesh(wg, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float t; varying vec2 u; void main(){ float d = 1. - u.y, x = u.x * 9.; float s = .5 + .5 * sin(x * 3.1 + sin(d * 5. - t * 2.) * .7); s *= .5 + .5 * sin(d * 16. - t * 9. + sin(x * 1.7) * 2.2); float k = smoothstep(.25, .8, s) * .65 + smoothstep(.6, 1., d) * .5;
      vec3 c = mix(vec3(.10, .56, .90), vec3(.92, .98, 1.), clamp(k + smoothstep(.36, .5, abs(u.x - .5)) * .6, 0., 1.)); gl_FragColor = vec4(c, smoothstep(1., .62, d) * smoothstep(.5, .44, abs(u.x - .5)) * .94); }` })); fall.add(water);
  // Voiles de brume et rayons de soleil, très légers.
  const soft = canvasTexture(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const voile = (parent, p, w, h, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, transparent: true, opacity: o, depthWrite: false, fog: false })); m.position.copy(p); m.scale.set(w, h, 1); parent.add(m); return m; };
  for (const [x, y, z, w, h, o] of [[-0.9, -8.2, 6, 5, 3, 0.75], [0.4, -8.8, 6.3, 5.5, 3.2, 0.7], [-0.4, -7.2, 6.2, 3.4, 3, 0.5]]) voile(fall, V(x, y, z), w, h, o);
  const veils = [[0.02, 0.68, 95, 60, 26, 0.34], [0.3, 0.97, 80, 50, 20, 0.3], [0.7, 0.95, 85, 56, 22, 0.32], [0.98, 0.45, 110, 60, 30, 0.34], [0.5, 0.55, 130, 90, 26, 0.2], [0.24, 0.06, 170, 150, 44, 0.4], [0.8, 0.05, 175, 160, 44, 0.42]].map(([x, y, d, w, h, o]) => voile(root, vers(x, y, d), w, h, o));
  const beam = canvasTexture(64, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 256); c.globalCompositeOperation = 'destination-in'; const e = c.createLinearGradient(0, 0, 64, 0); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(0.5, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = e; c.fillRect(0, 0, 64, 256); });
  for (const [x, y, w, o] of [[0.12, 0.42, 9, 0.16], [0.22, 0.46, 14, 0.13], [0.33, 0.4, 7, 0.12]]) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: beam, transparent: true, opacity: o, depthWrite: false, fog: false, rotation: 0.5, color: '#fff6d8' })); m.position.copy(vers(x, y, 75)); m.scale.set(w, 62, 1); root.add(m); }
  // Oiseaux : deux ailes qui battent, en petits groupes.
  const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.2, 0, 0, 0.24, 0.62, 0.17, -0.12, 0.62, 0.17, 0.16, 1.35, 0.02, 0.12], 3)); wing.setIndex([0, 1, 3, 0, 3, 2, 2, 3, 4]);
  const birds = [[0.225, 0.68, 46, 3], [0.8, 0.64, 48, 4], [0.075, 0.33, 70, 3], [0.6, 0.17, 120, 4]].flatMap(([x, y, d, n], g) => Array.from({ length: n }, (_, i) => ({ c: vers(x, y, d), g, i, a: rnd() * 6, s: 0.62 + d / 210 })));
  const wings = new THREE.InstancedMesh(wing, new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide }), birds.length * 2), body = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 10, 8).scale(0.8, 0.75, 2.3), new THREE.MeshBasicMaterial({ color: '#eef4ff' }), birds.length); wings.frustumCulled = body.frustumCulled = false; root.add(wings, body);
  // Fumée de la cheminée.
  const smoke = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 })); mill.add(m); return m; });
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, whole, shards, mid, clouds, floats, sails, ship, water, veils, birds, wings, body, smoke };
}

export function buildDalles(renderer) {
  decor ??= build(renderer); const root = new THREE.Group(), { whole, shards, mid, clouds, floats, sails, ship, water, veils, birds, wings, body, smoke } = decor, m4 = new THREE.Matrix4(), back = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(0, 0, 0), size = V(1, 1, 1), tint = C('#fff'), shown = new Map(), waves = [];
  const roll = new THREE.Quaternion(), avant = V(0, 0, 1), zero = new THREE.Matrix4().makeScale(0, 0, 0); root.add(decor.root); let grid = null, tiles = [], time = 0, seats = 0, quiet = 0, before = 0;
  const waveGeo = new THREE.TorusGeometry(1, 0.1, 10, 40).rotateX(Math.PI / 2);
  const wave = (x, y, z, s) => { const m = new THREE.Mesh(waveGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); m.position.set(x, y, z); root.add(m); waves.push({ m, t: 0, s }); };
  const splash = (world, x) => { world.burst(V(x, ESTRADE[1] + 0.4, ESTRADE[2]), '#ffffff', 12, 0.55); wave(x, ESTRADE[1] + 0.15, ESTRADE[2], 1.1); };
  const put = (mesh, i, x, y, z, s, color) => { mesh.setMatrixAt(i, m4.compose(at.set(x, y, z), q.identity(), size.setScalar(s))); mesh.setColorAt(i, color); };
  // Éclat posé dans sa dalle, tourné autour de son propre centre.
  const chip = (k, i, x, y, z, a, b, color) => { const c = mid[k]; m4.compose(at.set(x + c.x, y + c.y, z + c.z), q.setFromEuler(e3.set(a, 0, b)), size.setScalar(1)).multiply(back.makeTranslation(-c.x, -c.y, -c.z)); shards[k].setMatrixAt(i, m4); shards[k].setColorAt(i, color); };
  const clear = (i) => { whole.setMatrixAt(i, zero); for (const s of shards) s.setMatrixAt(i, zero); };
  const start = (n) => { grid = hexes(n); for (let i = 0; i < MAX; i++) clear(i); tiles = grid.cells.map(([x, z, a, b], i) => ({ x, z, s: '0', t: 9, first: true, seed: (i * 0.618) % 1, ton: TONS[(((a - b) % 3) + 3) % 3], live: false })); };
  const arena = {
    id: 'dalles', root, modele: true, vide: true, mist: new THREE.Group(), cam: [0, 15, 21.4],
    mood: { sun: '#fff1d2', sunI: 2.9, sky: '#e8f4ff', ground: '#8fb4ff', hemi: 1.9, env: 0.24, fog: '#bfe6ff', near: 95, far: 380, top: '#5db4ff', low: '#cbe9ff' },
    reset() { grid = null; seats = 0; shown.clear(); for (const w of waves.splice(0)) { root.remove(w.m); w.m.material.dispose(); } },
    seat(p) { p.seat ??= seats++; const i = p.seat; return V(ESTRADE[0] + (i % 2 ? -1 : 1) * (0.65 + Math.floor(i / 2) * 1.3), ESTRADE[1], ESTRADE[2]); },
    splash,
    fx([kind, , , a], world) {
      if (kind === 'fin') { sfx('alerte'); return true; }
      if (kind !== 'perdu') return false;
      const v = world.people.get(a); if (v) world.note?.(`${v.name} tombe dans les nuages !`, COLORS[v.color]); return true;
    },
    update(x, dt, people, world) {
      // Temps réel : même si l’image saccade, une dalle tombée ne doit pas sembler encore là.
      const now = performance.now(), vrai = before ? Math.min(2, (now - before) / 1000) : dt; before = now; time += dt; quiet -= dt; uN.value = 0; if (!grid || grid.n !== x.n) start(x.n);
      let crack = false, fall = false;
      tiles.forEach((o, i) => {
        const s = x.g[i];
        if (s !== o.s) {
          if (s === '1') { o.life = x.d; for (const pid of world.mine || []) { const p = people.get(pid)?.h.root.position; if (p && Math.hypot(p.x - o.x, p.z - o.z) < 1.5) crack = true; } }
          if (o.s === '1' && s === '2') { fall = true; world.burst(V(o.x, 0.05, o.z), '#ffe3c0', 3, 0.35); }
          o.drop = s === '2' || s === '3' ? (o.s === '1' ? 0 : o.drop) : null; o.pop = s === '0' && o.s !== '1'; o.s = s; o.t = 0;
        }
        o.t += vrai; if (o.drop !== null && o.drop !== undefined) o.drop += vrai;
        if (s === '0') { // intacte ; elle rebondit quand elle vient de repousser
          const k = o.pop && o.t < 0.35 ? 1 + Math.sin(o.t / 0.35 * Math.PI) * 0.09 : 1;
          if (!o.live || o.pop) { put(whole, i, o.x, 0, o.z, k, o.ton); for (const g of shards) g.setMatrixAt(i, zero); o.live = true; if (o.t > 0.35) o.pop = false; }
          return;
        }
        o.live = false;
        if (s === '1') { // fissurée : les éclats s'écartent, tremblent et rougissent
          whole.setMatrixAt(i, zero); const h = Math.min(1, o.t / o.life), f = h * h; tint.copy(o.ton).lerp(JAUNE, Math.min(1, o.t * 7) * 0.8).lerp(ORANGE, h).lerp(ROUGE, f * (0.75 + 0.25 * Math.sin(o.t * 30)));
          for (let k = 0; k < E; k++) { const c = mid[k], j = 0.035 * f; chip(k, i, o.x + c.x * 0.05 * h + Math.sin(time * 51 + k * 2 + o.seed * 9) * j, -0.05 - h * 0.05 + Math.sin(time * 43 + k * 4) * j, o.z + c.z * 0.05 * h, 0, 0, tint); }
          return;
        }
        if (o.drop < 3.2) { // les éclats tombent vers les nuages
          const f = Math.max(0, o.drop);
          for (let k = 0; k < E; k++) { const c = mid[k], w = Math.max(0, f - ((o.seed * 7 + k * 0.37) % 1) * 0.1), g = 1.2 * w; chip(k, i, o.x + c.x * g, -0.1 - 1.5 * w - 8.5 * w * w, o.z + c.z * g, w * (1.4 + c.z * 3), -w * (1.4 + c.x * 3), tint.copy(ROUGE).lerp(o.ton, Math.min(0.75, w))); }
        } else if (o.drop < 90) { for (const g of shards) g.setMatrixAt(i, zero); o.drop = 99; }
        if (s === '3') { const k = Math.min(1, o.t / D.POUSSE), e = 1 - (1 - k) ** 3; put(whole, i, o.x, -0.7 * (1 - e), o.z, 0.1 + e * 0.72, tint.copy(o.ton).lerp(BLANC, 0.5)); } else whole.setMatrixAt(i, zero);
      });
      for (const g of [whole, ...shards]) { g.instanceMatrix.needsUpdate = true; g.instanceColor.needsUpdate = true; }
      if (crack) sfx('craque'); if (fall && quiet <= 0) { quiet = 0.12; sfx('croule'); }
      for (const { m, list } of clouds) { list.forEach((c, i) => { const w = c.w, px = ((c.x + time * c.v + w) % (2 * w)) - w; m.setMatrixAt(i, m4.compose(at.set(px, c.y, c.z), q.setFromEuler(e3.set(0, c.a, 0)), size.setScalar(c.s * Math.min(1, (w - Math.abs(px)) / 12)))); }); m.instanceMatrix.needsUpdate = true; }
      // Le décor vit doucement : îles et ballons flottent, le moulin tourne, l'eau coule, les oiseaux planent.
      for (const f of floats) f.g.position.y = f.y + Math.sin(time * 0.5 + f.k) * f.flot;
      ship.position.x = floats.find((f) => f.g === ship).x + Math.sin(time * 0.06) * 9; sails.rotation.z = -time * 0.55; water.material.uniforms.t.value = time; veils.forEach((v, i) => { v.position.x += Math.cos(time * 0.09 + i * 2) * dt * 0.6; });
      smoke.forEach((m, i) => { const k = (time * 0.16 + i / 5) % 1; m.position.set(5.6 + k * 1.6 + Math.sin(k * 7) * 0.2, 6.4 + k * 4.2, -1.8); m.scale.setScalar(0.5 + k * 1.3); m.material.opacity = 0.65 * Math.min(1, k * 6) * (1 - k); });
      birds.forEach((b, i) => { const t = time * 0.22 + b.g * 2, r = 3.4 + b.i * 0.5, a = t + b.i * 0.55, px = b.c.x + Math.cos(a) * r * 1.7, py = b.c.y + Math.sin(a * 1.3 + b.a) * 0.7 + b.i * 0.5, pz = b.c.z + Math.sin(a) * r, cap = Math.atan2(-Math.sin(a) * 1.7, Math.cos(a)), bat = Math.sin(time * 6.5 + b.a) * 0.42 * (0.55 + 0.45 * Math.sin(time * 0.7 + b.a));
        body.setMatrixAt(i, m4.compose(at.set(px, py, pz), q.setFromEuler(e3.set(0, cap, 0)), size.setScalar(b.s))); for (const s of [0, 1]) wings.setMatrixAt(i * 2 + s, back.compose(at, q.setFromEuler(e3.set(0, cap, 0)).multiply(roll.setFromAxisAngle(avant, s ? -bat : bat)), size.set(s ? -b.s : b.s, b.s, b.s))); });
      body.instanceMatrix.needsUpdate = wings.instanceMatrix.needsUpdate = true;
      const z = { 5: 0.97, 6: 1.04, 7: 1.13 }[x.n]; arena.cam = [Math.sin(time * 0.3) * 0.5, 15 * z + Math.sin(time * 0.24) * 0.25, 21.4 * z];
      for (const p of people.values()) { if (!p.goal) continue; const y = p.h.root.position.y, y0 = shown.get(p.pid) ?? 0; if (y0 > -0.9 && y <= -0.9 && p.seat === undefined) sfx('vide'); shown.set(p.pid, y); }
      for (const w of waves) { w.t += dt / 0.4; const e = 1 - (1 - Math.min(1, w.t)) ** 2; w.m.scale.set(0.3 + e * w.s, 1 - e * 0.5, 0.3 + e * w.s); w.m.material.opacity = Math.max(0, 1 - w.t); }
      for (let i = waves.length - 1; i >= 0; i--) if (waves[i].t >= 1) { root.remove(waves[i].m); waves[i].m.material.dispose(); waves.splice(i, 1); }
    },
  };
  return arena;
}
