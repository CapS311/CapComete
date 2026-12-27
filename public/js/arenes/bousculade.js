// Arène de Bousculade : décor sculpté dans Blender (blender/bousculade.py), anneaux qui rougissent puis tombent dans l'espace, chocs et chutes.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { BOUSCULADE as B } from '/shared/arenes.js';
import { loadPack, packMaterials, packMeshes, bake, uN, neuve } from '../brume/paquet.js';
import { sfx } from '../audio.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// Estrade des éliminés : loin derrière et plus bas, décalée pour rester visible à côté du chrono.
const ESTRADE = [-13.6, -6, -33], PONTON = [ESTRADE[1], ESTRADE[2] + 0.2];
let pack = null, decor = null;
// Le reflet du ciel ternit le rouge : on le coupe en même temps que la couleur d'origine.
const rougir = (r, k) => { for (const m of r.mats.values()) { m.color.setScalar(1 - k); m.emissiveIntensity = k * 1.25; } };
export const loadBousculade = async () => { pack ??= await loadPack('bousculade'); };
export const bousculadeReady = () => !!pack;

// Construit une seule fois, puis réutilisé d'une manche à l'autre.
function build(renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), uT = { value: 0 }, uPx = { value: 1 }, find = (n) => pack.find((p) => p.name === n);
  root.add(packMeshes(pack.filter((p) => ['decor', 'socle'].includes(p.name)), M));
  const estrades = root.children[0].children.filter((m) => m.name === 'decor'); for (const m of estrades) { m.position.set(ESTRADE[0], ESTRADE[1] + 1.5, ESTRADE[2] + 14.7); m.updateMatrix(); m.castShadow = false; }
  // Une seule planète, toute petite, pour mesurer la distance.
  const pl = find('planete'), planet = new THREE.Mesh(pl.geo, neuve(renderer, pl.mat, { fog: false, envMapIntensity: 0 })); planet.position.set(74, -46, -136); planet.scale.setScalar(3); planet.rotation.set(0.5, 0, 0.5); root.add(planet);
  // Chaque anneau a sa matière, pour rougir tout seul.
  const rings = B.N.map((_, k) => ({ mats: new Map(), parts: [] })), blocs = new Map();
  for (const p of pack) {
    const m = /^s(\d)_(\d+)$/.exec(p.name); if (!m) continue;
    const R = rings[m[1]]; if (!R.mats.has(p.mat)) R.mats.set(p.mat, neuve(renderer, p.mat, { emissive: '#ff2a1c', emissiveIntensity: 0 }));
    const piece = new THREE.Mesh(p.geo, R.mats.get(p.mat)); piece.castShadow = piece.receiveShadow = true; piece.matrixAutoUpdate = false; if (blocs.has(p.name)) { blocs.get(p.name).add(piece); continue; } // un segment : plusieurs matières, un seul mouvement
    const mesh = new THREE.Group(); mesh.add(piece); blocs.set(p.name, mesh); mesh.matrixAutoUpdate = false; p.geo.computeBoundingBox();
    const c = p.geo.boundingBox.getCenter(V(0, 0, 0)), a = Math.atan2(c.x, c.z); c.y = -0.4; root.add(mesh);
    rings[m[1]].parts.push({ mesh, c, back: new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z), axis: V(Math.cos(a), 0, -Math.sin(a)), seed: (m[2] * 0.618) % 1, y: 0, v: 0, tilt: 0 });
  }
  // Le vide : presque noir, une traînée d'étoiles à peine colorée, et rien d'autre.
  const dome = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: uT },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float t; varying vec3 d;
      float h(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float v(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
      const mat3 R = mat3(.00, .80, .60, -.80, .36, -.48, -.60, -.48, .64); // chaque couche est tournée, sinon on devine la grille
      float n(vec3 p){ float r = 0., a = .5; for (int i = 0; i < 4; i++) { r += v(p) * a; p = R * p * 2.05; a *= .5; } return r; }
      void main(){ vec3 e = normalize(d); float w = dot(e, vec3(.438, -.741, .511)) + (n(e * 3.) - .47) * .35, voie = exp(-w * w * 26.);
        vec3 c = mix(vec3(.0012, .0012, .0060), vec3(.0050, .0045, .0210), smoothstep(-1., -.1, e.y));
        c += voie * mix(vec3(.010, .012, .050), vec3(.040, .016, .066), smoothstep(.3, .6, n(e * 5. + 3.))) * smoothstep(.25, .7, n(e * 6. + 8.)) * 1.5;
        c += (h(vec3(gl_FragCoord.xy, 1.)) - .5) * .0012;
        gl_FragColor = vec4(c, 1.); }` }));
  dome.frustumCulled = false; dome.renderOrder = -0.9; root.add(dome);
  const N = 5200, axe = V(0.438, -0.741, 0.511).normalize(), dir = V(0, 0, 0), sp = new Float32Array(N * 3), sc = new Float32Array(N * 3), ss = new Float32Array(N * 2), tints = ['#ffffff', '#ffffff', '#dfe6ff', '#fff0cf', '#cfe2ff'].map((c) => new THREE.Color(c));
  for (let i = 0; i < N; i++) {
    dir.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1); if (dir.lengthSq() > 1 || dir.lengthSq() < 0.01) { i--; continue; } dir.normalize();
    if (i % 2) dir.addScaledVector(axe, -dir.dot(axe) * (0.75 + Math.random() * 0.25)).normalize(); // une étoile sur deux rejoint la traînée
    const r = Math.random(), grosse = r < 0.012, c = tints[i % 5], f = grosse ? 1 : 0.25 + Math.random() * 0.6;
    sp.set([dir.x * 170, dir.y * 170, dir.z * 170], i * 3); sc.set([c.r * f, c.g * f, c.b * f], i * 3); ss.set([grosse ? 4.5 + Math.random() * 2 : r < 0.12 ? 2.6 : 1.5 + Math.random() * 0.5, Math.random() * 6.28], i * 2);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('teinte', new THREE.BufferAttribute(sc, 3)); sg.setAttribute('s', new THREE.BufferAttribute(ss, 2));
  const stars = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { t: uT, px: uPx },
    vertexShader: 'attribute vec3 teinte; attribute vec2 s; uniform float t, px; varying vec3 c; varying float k; void main(){ c = teinte; k = .72 + .28 * sin(t * 1.6 + s.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = s.x * px * (.85 + .15 * k); }',
    fragmentShader: 'varying vec3 c; varying float k; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., .55, d) * k; if (a < .01) discard; gl_FragColor = vec4(c, a); }' }));
  stars.frustumCulled = false; stars.renderOrder = -0.8; root.add(stars);
  // Poussières qui montent lentement sous le plateau : elles donnent la profondeur du vide.
  const P = 260, pp = new Float32Array(P * 3); for (let i = 0; i < P; i++) pp.set([(Math.random() - 0.5) * 150, Math.random() * 90, 25 - Math.random() * 120], i * 3);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const dust = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { t: uT, px: uPx },
    vertexShader: 'uniform float t, px; varying float k; void main(){ vec3 p = position; float y = mod(p.y + t * .7, 90.); k = smoothstep(0., 20., y) * smoothstep(90., 72., y); p.y = y - 102.; vec4 m = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = clamp(150. / -m.z, 1.4, 5.) * px; }',
    fragmentShader: 'varying float k; void main(){ float a = smoothstep(1., .1, length(gl_PointCoord - .5) * 2.) * k * .5; if (a < .01) discard; gl_FragColor = vec4(.62, .66, 1., a); }' }));
  dust.frustumCulled = false; dust.renderOrder = -0.7; root.add(dust);
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, rings, uT, uPx, planet };
}

// Pastille de couleur sous chaque joueur ; l'arc montre la recharge de la charge.
const discGeo = new THREE.PlaneGeometry(2.1, 2.1).rotateX(-Math.PI / 2);
export function pastille(color) {
  return new THREE.Mesh(discGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { c: { value: new THREE.Color(color) }, full: { value: 1 }, mine: { value: 0 }, bord: { value: 0 }, pulse: { value: 0 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 c; uniform float full, mine, bord, pulse; varying vec2 u;
      void main(){ float d = length(u), a = atan(u.x, u.y) / 6.28318 + .5, px = fwidth(d) * 1.2;
        float inner = smoothstep(.62 + px, .62, d) * .5, band = smoothstep(.66 - px, .66, d) * smoothstep(.88 + px, .88, d), on = step(a, full), rim = max(mine, bord) * smoothstep(.9 - px, .9, d) * smoothstep(.985 + px, .985, d);
        vec3 k = mix(mix(c, vec3(1.), band * on * pulse), mix(vec3(.05, .035, .16), vec3(1.), mine), rim); float al = max(max(inner, band * mix(.28, .95, on)), rim); if (al < .01) discard;
        gl_FragColor = vec4(k, al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
}

export function buildBousculade(renderer) {
  decor ??= build(renderer); const root = new THREE.Group(), { rings, uT, uPx, planet } = decor, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), at = V(0, 0, 0), marks = new Map(), waves = [], shown = new Map();
  root.add(decor.root); let k = null, time = 0, seats = 0;
  // Onde ronde : choc sur le plateau, arrivée d'un éliminé sur la petite plateforme.
  const waveGeo = new THREE.TorusGeometry(1, 0.11, 10, 44).rotateX(Math.PI / 2);
  const wave = (x, y, z, color, size, life = 0.4) => { const m = new THREE.Mesh(waveGeo, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.position.set(x, y, z); root.add(m); waves.push({ m, t: 0, size, life }); };
  const splash = (world, x, z) => { world.burst(V(x, PONTON[0] + 0.4, PONTON[1]), '#ffd23f', 7, 0.55); world.burst(V(x, PONTON[0] + 0.4, PONTON[1]), '#d9c8ff', 7, 0.55); wave(x, PONTON[0] + 0.15, PONTON[1], '#ffffff', 1.1, 0.4); };
  const size = V(1, 1, 1), place = (p, y, tilt, sx = 0, sz = 0, k = 1) => { p.mesh.matrix.compose(at.set(p.c.x + sx, p.c.y + y, p.c.z + sz), q.setFromAxisAngle(p.axis, tilt), size.setScalar(k)).multiply(p.back); p.mesh.matrixWorldNeedsUpdate = true; };
  const arena = {
    id: 'bousculade', root, modele: true, vide: true, mood: { sky: '#d5d2ff', ground: '#2a1f78', hemi: 1.7, sunI: 3.4, env: 0.22, fog: '#03030d', near: 52, far: 120 }, mist: new THREE.Group(), cam: [0, 13.9, 20.9],
    // Remise à neuf avant chaque manche.
    reset() { k = null; seats = 0; shown.clear(); for (const w of waves.splice(0)) { root.remove(w.m); w.m.material.dispose(); } for (const r of rings) { rougir(r, 0); for (const p of r.parts) { Object.assign(p, { y: 0, v: 0, tilt: 0 }); p.mesh.visible = true; place(p, 0, 0); } } },
    // Place d'un joueur éliminé : debout sur la petite plateforme, pour regarder la fin.
    seat(p) { p.seat ??= seats++; const i = p.seat; return V(ESTRADE[0] + (i % 2 ? -1 : 1) * (0.65 + Math.floor(i / 2) * 1.3), PONTON[0], PONTON[1]); },
    splash,
    fx([kind, x, z, a, b, c], world) {
      const name = (pid) => world.people.get(pid)?.name ?? '';
      if (kind === 'charge') { const p = world.people.get(a); if (p) { p.rush = 0.3; world.burst(V(x, 0.15, z), '#fff6e6', 3, 0.4); } }
      else if (kind === 'choc') {
        const mine = world.mine?.has(b) || world.mine?.has(c); world.burst(V(x, 0.95, z), '#ffd23f', a ? 7 : 10, 0.75); world.burst(V(x, 0.95, z), '#ffffff', 4, 0.75); wave(x, 0.75, z, a ? '#ffffff' : '#ffe27a', 1.7, 0.3); world.shake = Math.max(world.shake, mine ? 0.42 : 0.12);
        if (a) { const v = world.people.get(c); if (v) v.squash = 0.35; }
      } else if (kind === 'chute') { world.shake = Math.max(world.shake, 0.5); }
      else if (kind === 'perdu') { const v = world.people.get(a), by = b && b !== a ? name(b) : ''; if (v) world.note?.(by ? `${by} pousse ${v.name} dans le vide !` : `${v.name} tombe dans le vide !`, COLORS[v.color]); }
      else return false;
      return true;
    },
    update(x, dt, people, world) {
      time += dt; uT.value = time; uN.value = 0; uPx.value = world.stage?.ratio || 1;
      planet.rotation.y += dt * 0.03;
      if (k === null) { k = x.k; rings.forEach((r, i) => { if (i >= k) for (const p of r.parts) p.mesh.visible = false; }); }
      while (k > x.k) { k--; for (const p of rings[k].parts) { p.v = -0.5; p.wait = p.seed * 0.16; } rougir(rings[k], 0.9); }
      rings.forEach((r, i) => {
        if (i < x.k) { // en place, ou sur le point de tomber
          const alert = i === x.k - 1 ? x.w : 0, blink = alert ? 0.5 + 0.5 * Math.sin(time * (9 + alert * 16)) : 0, mix = alert ? 0.74 + blink * 0.24 : 0;
          rougir(r, mix);
          for (const p of r.parts) alert ? place(p, -0.05 * blink * alert, 0, Math.sin(time * 47 + p.seed * 40) * 0.045 * alert, Math.cos(time * 41 + p.seed * 60) * 0.045 * alert) : p.dirty !== false && place(p, 0, 0), p.dirty = !!alert;
        } else for (const p of r.parts) if (p.mesh.visible) { // chute dans le vide : la part s'éloigne, tourne et disparaît
          if ((p.wait -= dt) > 0) continue;
          p.v -= 13 * dt; p.y += p.v * dt; p.tilt += dt * (0.7 + p.seed * 1.3); place(p, p.y, p.tilt, 0, 0);
          if (p.y < -125) p.mesh.visible = false;
        }
      });
      // La caméra se rapproche quand le plateau rétrécit.
      const goal = 0.7 + 0.3 * (B.R[x.k] / 9), s = arena.zoom = (arena.zoom ?? goal) + (goal - (arena.zoom ?? goal)) * Math.min(1, dt * 1.2); arena.cam = [Math.sin(time * 0.35) * 0.8, 13.9 * s + Math.sin(time * 0.27) * 0.35, 20.9 * s]; // très léger flottement
      for (const [pid, cool] of x.c) {
        const p = people.get(pid); if (!p) continue; let m = marks.get(pid);
        if (!m || m.color !== p.color) { if (m) { root.remove(m.o); m.o.material.dispose(); } m = { o: pastille(COLORS[p.color]), color: p.color, full: 1, pulse: 0 }; marks.set(pid, m); root.add(m.o); }
        const o = p.h.root.position, u = m.o.material.uniforms; m.o.visible = !!p.alive && p.goal?.y > -0.15; m.o.position.set(o.x, 0.035, o.z);
        const full = 1 - cool; if (full >= 1 && m.full < 1) m.pulse = 1; m.full = full; m.pulse = Math.max(0, m.pulse - dt * 4); u.full.value = full; u.pulse.value = m.pulse; u.mine.value = world.mine?.has(pid) ? 1 : 0;
        // Le sifflement de la chute part quand on quitte le plateau.
        const y0 = shown.get(pid) ?? 0; if (y0 > -0.9 && o.y <= -0.9 && p.seat === undefined) sfx('vide'); shown.set(pid, o.y);
      }
      for (const w of waves) { w.t += dt / w.life; const e = 1 - (1 - Math.min(1, w.t)) ** 2; w.m.scale.set(0.3 + e * w.size, 1 - e * 0.5, 0.3 + e * w.size); w.m.material.opacity = Math.max(0, 1 - w.t); }
      for (let i = waves.length - 1; i >= 0; i--) if (waves[i].t >= 1) { root.remove(waves[i].m); waves[i].m.material.dispose(); waves.splice(i, 1); }
    },
  };
  arena.reset(); return arena;
}
