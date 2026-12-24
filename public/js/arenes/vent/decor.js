// La plage de Vent de face (blender/plage.py) : une langue de sable entre deux eaux, et tout ce qui bouge avec le vent. Construite une fois, réutilisée d'une manche à l'autre.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { packMaterials, packMeshes, bake } from '../../brume/paquet.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c), TAU = Math.PI * 2, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k, hasard = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const MER = -0.25;
export const relief = (x, z) => doux(-9, -15, z) * (1 - doux(-19, -27, z)) * (1 + 0.7 * Math.sin(x * 0.35 + 1) + 0.35 * Math.sin(x * 0.83)) - 1.7 * doux(4.8, 10.5, z) - 3.2 * doux(-21, -31, z) - 3.4 * doux(-25, -36, x) - 3.4 * doux(30, 42, x);

export function plage(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), uT = { value: 0 }, geo = (n) => pack.find((p) => p.name === n).geo;
  const model = (n) => packMeshes(pack.filter((p) => p.name === n), M), pose = (n, x, z, s = 1, ry = 0, y = relief(x, z)) => { const g = model(n); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = ry; root.add(g); return g; };
  const sol = model('plage'); sol.traverse((o) => { o.castShadow = false; }); root.add(sol);
  pose('cabine_a', -11.2, -10.6, 1.05, 0.2); pose('cabine_b', -7.4, -11.2, 1.05, 0.06); pose('cabine_c', -3.6, -11.4, 1.05, -0.04); pose('poste', 7.6, -9.8, 1.05, -0.3);
  const palmiers = [[-15.5, -8.5, 1.1, 0.4], [12.6, -11, 1.15, 2.1], [14.6, -5.5, 1, 3.4], [-0.2, -13.4, 1.1, 1.2], [-15.8, -1.8, 0.9, 5]].map(([x, z, s, a]) => pose('palmier', x, z, s, a));
  pose('parasol', -8.6, -3.4, 1.05, 0.3).rotation.z = 0.12; pose('parasol', 8.7, -3.1, 1.05, 1.2).rotation.z = -0.1; pose('parasol', 3.2, -7.4, 0.95, 2).rotation.z = 0.08;
  pose('glaciere', -8.0, -0.4, 0.95, 0.5); pose('radio', 7.9, -0.9, 0.95, -0.5); pose('chateau', -8.4, 3.3, 0.8, 0.4); pose('seau', -6.9, 4.4, 0.85, 0.8); pose('surf_a', 0.2, -8.2, 1.1, 0.15).rotation.z = 0.1; pose('surf_b', 1.3, -8.4, 1.1, -0.1).rotation.z = -0.08;
  const ballon = pose('ballon', 8.2, 3.1, 1.5), crabe = pose('crabe', 6, 5, 0.75), canard = pose('canard', 6.4, 9.3, 0.95, -0.7, MER);
  pose('ile', -34, -62, 1.9, 0.6, MER); pose('ile', 30, -78, 2.4, 2.2, MER); pose('ile', 74, -50, 1.8, 1, MER); const voiliers = [[-10, -46, 1.1, 0.5], [16, -58, 1.3, -0.4], [-58, -74, 1.5, 0.2]].map(([x, z, s, a]) => pose('voilier', x, z, s, a, MER));
  const nuages = [[-46, 26, -120, 7], [22, 32, -130, 8], [70, 22, -110, 6], [-90, 30, -100, 7], [0, 20, -140, 5]].map(([x, y, z, s]) => { const g = pose('nuage', x, z, s, x, y); g.traverse((o) => { o.castShadow = o.receiveShadow = false; }); return g; });
  // Manche à air rayée, en segments qui retombent quand le vent faiblit.
  const mat = pose('mat', -5.7, -6.2, 0.92), manche = new THREE.Group(); manche.position.set(0, 5.05, 0); mat.add(manche); const bouts = []; let porte = manche;
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(), r = 0.42 - i * 0.055, m = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.055, r, 0.5, 20, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.25), new THREE.MeshStandardMaterial({ color: i % 2 ? '#fff8ea' : '#ff5f4a', roughness: 0.6, side: THREE.DoubleSide })); m.castShadow = true; g.position.z = i ? 0.48 : 0.05; g.add(m); porte.add(g); bouts.push(g); porte = g; }
  const mouettes = [0, 1, 2, 3].map((i) => { const g = model('mouette'), a = [1, -1].map((s) => { const w = model('aile'); w.scale.x = s; g.add(w); return w; }); g.scale.setScalar(0.85); root.add(g); return { g, a, i }; });
  // L'eau : transparente au bord, turquoise puis bleue ; elle monte et descend sur le sable.
  const eau = new THREE.Mesh(new THREE.PlaneGeometry(700, 500, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { t: uT, fond: { value: C('#0f86d8') }, clair: { value: C('#2fd0dc') }, sable: { value: C('#a8f2dc') }, loin: { value: C('#7fd0ff') } },
    vertexShader: 'varying vec3 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float t; uniform vec3 fond, clair, sable, loin; varying vec3 p;
      vec2 h(vec2 q){ return fract(sin(vec2(dot(q, vec2(127.1, 311.7)), dot(q, vec2(269.5, 183.3)))) * 43758.5453); }
      float cell(vec2 q){ vec2 i = floor(q), f = fract(q); float a = 8., b = 8.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = h(i + g); o = .5 + .38 * sin(t * .55 + 6.283 * o); float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }
      void main(){
        float r = -1.7 * smoothstep(4.8, 10.5, p.z) - 3.2 * smoothstep(21., 31., -p.z) - 3.4 * smoothstep(25., 36., -p.x) - 3.4 * smoothstep(30., 42., p.x), d = p.y - r + sin(p.x * .8 + t * .5) * .02 + sin(p.x * 2.3 - t * .8) * .012;
        vec3 c = mix(sable, clair, smoothstep(.05, .9, d)); c = mix(c, fond, smoothstep(.8, 3.2, d) * .8 + .2 * smoothstep(14., 60., max(p.z, -p.z - 20.)));
        float m = 1. - smoothstep(.0, .15, cell(p.xz * .5 + vec2(t * .04, 0.) + .4 * vec2(sin(p.z * .9 + t * .4), sin(p.x * .8 - t * .35)))); c += m * .16 * smoothstep(90., 25., length(p.xz)) * smoothstep(.1, .5, d);
        float o = fract(d * 1.5 + t * .1); float e = smoothstep(.13, 0., abs(o - .5)) * smoothstep(1.4, .2, d) * .5; e = max(e, smoothstep(.12, .03, d)); c = mix(c, vec3(1.1), e);
        gl_FragColor = vec4(mix(c, loin, smoothstep(90., 230., -p.z)), clamp(max(e, .35 + d * .9), 0., 1.) * smoothstep(.0, .02, d)); }` })); eau.frustumCulled = false; root.add(eau);
  const inst = (g, m, n) => { const i = new THREE.InstancedMesh(g, m, n); i.frustumCulled = false; i.count = 0; i.setColorAt(0, C('#fff')); root.add(i); return i; }, simple = (o) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, ...o });
  const traits = inst(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), simple({ color: '#ffffff', opacity: 0.5, side: THREE.DoubleSide }), 90), boule = new THREE.SphereGeometry(1, 18, 14);
  const bave = new THREE.MeshStandardMaterial({ color: '#dff8ff', roughness: 0.06, metalness: 0, transparent: true, opacity: 0.86, emissive: '#9fe4f4', emissiveIntensity: 0.28 }), gouttes = inst(boule, bave, 160), ombres = inst(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), simple({ opacity: 0.55, polygonOffset: true, polygonOffsetFactor: -2 }), 40), flaques = inst(new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2), simple({ opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -1 }), 200), points = inst(boule, new THREE.MeshBasicMaterial({ color: '#ffffff' }), 260); gouttes.castShadow = true;
  const anneaux = Array.from({ length: 8 }, () => { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.56, 40).rotateX(-Math.PI / 2), simple({ depthTest: false })), b = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.66, 40).rotateX(-Math.PI / 2), simple({ color: '#ffffff', depthTest: false })), c = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20).rotateX(-Math.PI / 2), simple({ depthTest: false })); g.add(a, b, c); g.renderOrder = 5; a.renderOrder = b.renderOrder = c.renderOrder = 5; g.visible = false; root.add(g); return { g, a, c }; });
  const draps = COLORS.map((c) => { const m = bake(new THREE.MeshStandardMaterial({ color: C(c).lerp(C('#ffffff'), 0.12), roughness: 0.85 })), g = new THREE.Group(), s = new THREE.Mesh(geo('serviette'), m); s.receiveShadow = s.castShadow = true; g.add(s, model('raies')); g.scale.setScalar(1.15); g.visible = false; root.add(g); return g; });
  root.traverse((o) => { o.userData.partage = true; });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(0, 0, 0), sz = V(1, 1, 1), avant = V(0, 0, 1), dir = V(0, 0, 0), brins = Array.from({ length: 90 }, (_, i) => ({ x: hasard(i) * 28 - 14, y: 0.25 + hasard(i + 200) ** 1.6 * 4.4, z: hasard(i + 400) * 20 - 11, k: hasard(i + 600) })); let T = 0, cap = 0, fort = 0;
  const put = (m, x, y, z, sx, sy, sz_, c = null, rot = null) => { if (m.count >= m.instanceMatrix.count) return; if (c) m.setColorAt(m.count, c); m.setMatrixAt(m.count++, m4.compose(at.set(x, y, z), rot ?? q.identity(), sz.set(sx, sy, sz_))); };
  return {
    root, model, gouttes, ombres, flaques, points, anneaux, draps, bave, boule, put,
    versDir: (x, y, z) => q.setFromUnitVectors(avant, dir.set(x, y, z).normalize()),
    debut() { for (const m of [traits, gouttes, ombres, flaques, points]) m.count = 0; for (const a of anneaux) a.g.visible = false; },
    fin() { for (const m of [traits, gouttes, ombres, flaques, points]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } },
    vit(dt, vx, vz) { // tout ce que le vent fait bouger
      T += dt; uT.value = T; eau.position.y = MER + Math.sin(T * 0.75) * 0.07 + Math.sin(T * 0.31) * 0.03; const v = Math.hypot(vx, vz); fort = mix(fort, v, borne(dt * 4)); if (v > 0.5) { let d = (Math.atan2(vx, vz) - cap) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; cap += d * borne(dt * 5); }
      manche.rotation.y = cap - mat.rotation.y + Math.sin(T * 5) * 0.06; const mou = borne(1.25 - fort / 38, 0, 1.2); bouts.forEach((b, i) => { b.rotation.x = (i ? 0.16 : 0.55) * mou + Math.sin(T * (5 + fort * 0.12) - i * 0.9) * 0.05 * borne(fort / 25, 0.3, 1.2); b.rotation.y = Math.sin(T * (4 + fort * 0.1) - i) * 0.05; });
      const px = vz / 60, pz = -vx / 60; palmiers.forEach((p, i) => { const w = Math.sin(T * (1.4 + fort * 0.05) + i * 2) * (0.012 + fort * 0.0009); p.rotation.order = 'XZY'; p.rotation.x = px * 0.13 + w; p.rotation.z = pz * 0.13 + w; });
      const pas = v * 0.24 * dt, ux = v ? vx / v : 0, uz = v ? vz / v : 0, n = Math.round(borne(fort / 45, 0.2, 1) * 90), a = Math.atan2(ux, uz); q.setFromEuler(e3.set(0, a, 0)); const rot = q.clone();
      brins.forEach((b, i) => { b.x += ux * pas * (0.8 + b.k * 0.5); b.z += uz * pas * (0.8 + b.k * 0.5); if (b.x > 14) b.x -= 28; if (b.x < -14) b.x += 28; if (b.z > 9) b.z -= 20; if (b.z < -11) b.z += 20; if (i < n) { const l = 0.25 + fort * 0.034, k = Math.sin(((T * 0.5 + b.k * 7) % 1) * Math.PI); put(traits, b.x, b.y + Math.sin(T * 2 + i) * 0.06, b.z, 0.028 * k * (0.7 + fort * 0.012), 1, l, null, rot); } });
      ballon.position.x = 8.2 + Math.sin(T * 0.4) * 0.25; ballon.rotation.z = -Math.sin(T * 0.4) * 0.35; const c = (T * 0.09) % 2, s = c < 1 ? c : 2 - c; crabe.position.set(mix(-5.5, 6.5, s), relief(0, 5.1) + Math.abs(Math.sin(T * 9)) * 0.04, 5.1 + Math.sin(T * 0.7) * 0.12); crabe.rotation.z = Math.sin(T * 9) * 0.06;
      canard.position.y = eau.position.y + 0.1 + Math.sin(T * 1.3) * 0.05; canard.position.x = 6.4 + Math.sin(T * 0.17) * 0.8; canard.rotation.set(Math.sin(T * 1.1) * 0.06, -0.7 + Math.sin(T * 0.21) * 0.6, Math.sin(T * 1.4) * 0.07);
      voiliers.forEach((b, i) => { b.position.x += Math.cos(i * 2) * dt * 0.25; b.rotation.z = Math.sin(T * 0.8 + i) * 0.04; b.position.y = MER + Math.sin(T + i) * 0.08; }); nuages.forEach((g, i) => { g.position.x += dt * 0.35 * (i % 2 ? 1 : 0.6); if (g.position.x > 130) g.position.x = -130; });
      mouettes.forEach(({ g, a, i }) => { const w = T * (0.32 + i * 0.03) + i * 1.9, r = 6 + i * 2; g.position.set(Math.cos(w) * r * 1.5 + (i - 1.5) * 2 + ux * fort * 0.05, 5.4 + i * 0.8 + Math.sin(w * 1.7) * 0.6, -9 - i * 1.5 + Math.sin(w) * r * 0.5 + uz * fort * 0.05); g.rotation.set(0, Math.atan2(-Math.sin(w) * 1.5, Math.cos(w) * 0.5), -0.25 + Math.sin(T * 1.2 + i) * 0.1); const b = Math.sin(T * 7 + i * 2) * 0.5 * (0.4 + 0.6 * borne(Math.sin(T * 0.8 + i * 2) + 0.6)); a[0].rotation.z = b; a[1].rotation.z = -b; for (const o of a) for (const m of o.children) m.updateMatrix(); });
      return eau.position.y;
    },
  };
}
