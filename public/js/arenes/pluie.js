// Arène d'Averse de pièces : place ronde en haut d'une île, au milieu d'un lagon au trésor (blender/pluie.py). Pièces, sacs et bombes tombent du ciel.
import * as THREE from 'three';
import { AVERSE as A } from '/shared/arenes.js';
import { loadPack, packMaterials, packMeshes, bake, uN } from '../brume/paquet.js';
import { sfx } from '../audio.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c), MER = -9, MAX = 140, BOMBES = 24;
let pack = null, decor = null;
export const loadPluie = async () => { pack ??= await loadPack('pluie'); };
export const pluieReady = () => !!pack;

export function etoile() { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.09 : 0.2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }); }

// Construit une seule fois, puis réutilisé d'une manche à l'autre.
function build(renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), geo = (n) => pack.find((p) => p.name === n && p.mat === 'uni').geo, mat = (o = {}) => bake(new THREE.MeshStandardMaterial({ roughness: 0.42, ...o }));
  const copies = (g, m, n, ombre = false) => { const i = new THREE.InstancedMesh(g, m, n); i.frustumCulled = false; i.castShadow = ombre; i.count = 0; root.add(i); return i; };
  const model = (n, ombre = false) => { const g = packMeshes(pack.filter((p) => p.name === n), M); g.traverse((o) => { o.castShadow = ombre && o.castShadow; o.receiveShadow = ombre; }); return g; };
  const ile = new THREE.Group(); const palmes = model('ilot_palmiers', true); palmes.traverse((o) => { o.receiveShadow = false; }); ile.add(model('place', true), model('ilot', true), palmes); root.add(ile);
  // Le décor est placé dans la vue de référence : x et y en fraction de l'image, posé sur l'eau.
  const eye = V(0, 13.6, 18.9), axe = V(0, 0, 0.6).sub(eye).normalize(), droite = V(1, 0, 0), haut = V(0, 0, 0).crossVectors(droite, axe), H = Math.tan(Math.PI * 21 / 180);
  const surMer = (x, y, h = 0) => { const r = axe.clone().addScaledVector(droite, (x - 0.5) * 2 * H * 16 / 9).addScaledVector(haut, (0.5 - y) * 2 * H); return eye.clone().addScaledVector(r, (MER + h - eye.y) / r.y); };
  const rives = [[0, 0, 13.4]], flots = [];
  const pose = (n, x, y, s, ry = 0, rive = 0, flot = 0) => { const g = model(n), p = surMer(x, y); g.position.copy(p); g.scale.setScalar(s); g.rotation.y = ry; root.add(g); if (rive) rives.push([p.x, p.z, rive * s]); if (flot) flots.push({ g, y: p.y, flot, k: flots.length * 1.9, ry }); return g; };
  pose('galion', 0.13, 0.315, 1.35, -0.42, 0, 1);
  const chute = pose('ile_cascade', 0.83, 0.2, 1.75, -0.22, 8.6);
  pose('ile_phare', 0.075, 0.7, 0.8, 0.2, 5.6); pose('ile_palmiers', 0.345, 0.12, 1.6, 0.2, 3); pose('ile_paillote', 0.945, 0.5, 1.15, -0.5, 6.1); pose('ile_palmiers', 0.62, 0.075, 1.5, 1.2, 3); pose('ile_palmiers', 0.03, 0.1, 1.9, 2.2, 3);
  pose('rochers', 0.225, 0.47, 1, 0.5, 1.7); pose('rochers', 0.985, 0.33, 1.4, 1.6, 1.7); pose('rochers', 0.17, 0.9, 1, 2.2, 1.7); pose('rochers', 0.5, 0.06, 1.6, 1, 1.7);
  pose('barque', 0.8, 0.42, 1.25, 0.9, 0, 0.9); pose('barque', 0.955, 0.83, 1.1, -0.6, 0, 0.9); pose('barque', 0.47, 0.13, 1.5, 1.9, 0, 0.9); pose('bouee', 0.205, 0.62, 1, 0, 0, 1.3); pose('bouee', 0.72, 0.13, 1.4, 0, 0, 1.3); pose('bouee', 0.9, 0.69, 0.9, 0, 0, 1.3);
  const dauphins = [[0.1, 0.47, 0], [0.13, 0.485, 0.35], [0.86, 0.34, 4.2]].map(([x, y, t]) => { const g = model('dauphin'); root.add(g); g.scale.setScalar(1.15); return { g, p: surMer(x, y), t }; });
  while (rives.length < 14) rives.push([0, 0, 0]);
  // L'eau : turquoise clair près des rives, bleu franc au large, petites vagues rondes et écume.
  const eau = new THREE.Mesh(new THREE.PlaneGeometry(700, 500).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ fog: false, uniforms: { t: { value: 0 }, r: { value: rives.map((q) => V(...q)) }, fond: { value: C('#0f7fd6') }, clair: { value: C('#2fd0dc') }, sable: { value: C('#9df0dc') }, loin: { value: C('#7fd0ff') } },
    vertexShader: 'varying vec2 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float t; uniform vec3 r[14], fond, clair, sable, loin; varying vec2 p;
      vec2 h(vec2 q){ return fract(sin(vec2(dot(q, vec2(127.1, 311.7)), dot(q, vec2(269.5, 183.3)))) * 43758.5453); }
      float cell(vec2 q){ vec2 i = floor(q), f = fract(q); float a = 8., b = 8.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = h(i + g); o = .5 + .38 * sin(t * .55 + 6.283 * o); float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }
      void main(){
        float d = 60.; for (int i = 0; i < 14; i++) if (r[i].z > 0.) { vec2 e = p - r[i].xy; float a = atan(e.y, e.x); d = min(d, length(e) - r[i].z * (1. + .04 * sin(a * 5. + float(i)))); }
        float v = d + sin(p.x * .35 + t * .5) * .3 + sin(p.y * .45 - t * .4) * .3;
        vec3 c = mix(sable, clair, smoothstep(.2, 4.5, v)); c = mix(c, fond, smoothstep(3.5, 17., v));
        float m = 1. - smoothstep(.0, .16, cell(p * .3 + vec2(t * .03, 0.) + .45 * vec2(sin(p.y * .5 + t * .4) + sin(p.y * 1.1), sin(p.x * .55 - t * .35) + sin(p.x * .9)) * .6)); c += m * mix(.2, .08, smoothstep(2., 20., v)) * smoothstep(120., 45., length(p - vec2(0., 21.)));
        float o = fract(v * .34 - t * .16); c = mix(c, vec3(1.), smoothstep(.12, 0., abs(o - .5)) * smoothstep(4.6, .8, v) * .55); c = mix(c, vec3(1.12), smoothstep(.75, .35, v) * .9);
        gl_FragColor = vec4(mix(c, loin, smoothstep(80., 190., -p.y)), 1.); }` })); eau.position.y = MER; eau.frustumCulled = false; root.add(eau);
  // La cascade.
  const wg = new THREE.PlaneGeometry(1, 1, 8, 30), wp = wg.attributes.position;
  for (let i = 0; i < wp.count; i++) { const u = wp.getX(i), t = 0.5 - wp.getY(i), a = Math.min(1, t / 0.16), b = Math.max(0, t - 0.16) / 0.84; wp.setXYZ(i, u * (2.1 + b * 0.9), 8.15 - (a < 1 ? (1 - Math.cos(a * 1.4)) * 0.6 : 0.5 + b * 7.6), -1.3 + Math.sin(a * 1.4) * 1.1 + b * 1.7 + (0.25 - u * u) * 0.5); }
  const cascade = new THREE.Mesh(wg, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: { t: eau.material.uniforms.t }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float t; varying vec2 u; void main(){ float d = 1. - u.y, x = u.x * 9.; float s = .5 + .5 * sin(x * 3.1 + sin(d * 5. - t * 2.) * .7); s *= .5 + .5 * sin(d * 16. - t * 9. + sin(x * 1.7) * 2.2); float k = smoothstep(.25, .8, s) * .65 + smoothstep(.7, 1., d) * .6;
      vec3 c = mix(vec3(.10, .56, .90), vec3(.92, .98, 1.), clamp(k + smoothstep(.36, .5, abs(u.x - .5)) * .6, 0., 1.)); gl_FragColor = vec4(c, smoothstep(.5, .44, abs(u.x - .5)) * .95); }` })); chute.add(cascade);
  const mousse = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 })); m.userData.x = (i - 3) * 0.5; chute.add(m); return m; });
  // Quelques petits nuages bas, au loin, et des mouettes.
  const nuages = [[0.03, 0.02, 5, 0.5], [0.985, 0.03, 5, 0.4]].map(([x, y, s, v], i) => ({ p: surMer(x, y, 3), s, v, i })), brume = copies(geo('nuage'), mat({ roughness: 0.95, emissive: '#f0f5ff', emissiveIntensity: 0.24 }), nuages.length); brume.count = nuages.length;
  const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.2, 0, 0, 0.24, 0.62, 0.17, -0.12, 0.62, 0.17, 0.16, 1.35, 0.02, 0.12], 3)); wing.setIndex([0, 1, 3, 0, 3, 2, 2, 3, 4]);
  const birds = [[0.2, 0.2, 4], [0.68, 0.27, 3], [0.1, 0.72, 3]].flatMap(([x, y, n], g) => Array.from({ length: n }, (_, i) => ({ c: surMer(x, y, 6), g, i, a: i * 1.7 + g })));
  const wings = new THREE.InstancedMesh(wing, new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide }), birds.length * 2), body = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 10, 8).scale(0.8, 0.75, 2.3), new THREE.MeshBasicMaterial({ color: '#eef4ff' }), birds.length); wings.frustumCulled = body.frustumCulled = false; root.add(wings, body);
  // Objets qui tombent.
  const or = mat({ roughness: 0.28, emissive: '#ff9d1c', emissiveIntensity: 0.32 }), pieces = copies(geo('piece'), or, MAX), sacs = copies(geo('sac'), mat({ emissive: '#ff9d1c', emissiveIntensity: 0.12 }), 20), bombes = copies(geo('bombe'), mat({ roughness: 0.3 }), BOMBES); // sans ombre du soleil : elle tomberait à côté du point de chute
  const meches = copies(new THREE.IcosahedronGeometry(0.17, 1), new THREE.MeshBasicMaterial({ color: C('#ffb52e').multiplyScalar(1.6) }), BOMBES), ombres = copies(new THREE.CircleGeometry(0.5, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#4a2a1c', transparent: true, opacity: 0.55, depthWrite: false }), MAX + 20), viseurs = copies(new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#6b3a1e', transparent: true, opacity: 0.6, depthWrite: false }), MAX + 20), etoiles = copies(etoile(), new THREE.MeshBasicMaterial({ color: C('#ffd23f').multiplyScalar(1.4), side: THREE.DoubleSide }), 32), eclats = copies(new THREE.OctahedronGeometry(0.1), new THREE.MeshBasicMaterial({ color: C('#ffd84a').multiplyScalar(1.4) }), 90);
  // Cercle rouge : le disque du milieu grandit et touche le bord quand la bombe arrive.
  const cible = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), cibles = Array.from({ length: BOMBES }, () => { const m = new THREE.Mesh(cible, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, t: eau.material.uniforms.t }, vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float k, t; varying vec2 u; void main(){ float d = length(u), e = fwidth(d) * 1.5, bord = smoothstep(1., 1. - e, d) * smoothstep(.87 - e, .87, d), fond = smoothstep(1., 1. - e, d), plein = smoothstep(k, k - e, d * 1.02); float a = fond * .32 + plein * .36; a = max(a, bord * (.8 + .2 * sin(t * (8. + k * 22.))));
      gl_FragColor = vec4(mix(vec3(.93, .05, .05), vec3(1., .2, .12), bord), a); }` })); m.visible = false; m.renderOrder = 1; root.add(m); return m; });
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, ile, eau, flots, dauphins, mousse, nuages, brume, birds, wings, body, pieces, sacs, bombes, meches, ombres, viseurs, etoiles, eclats, cibles };
}

export function buildPluie(renderer) {
  decor ??= build(renderer); const root = new THREE.Group(), { ile, eau, flots, dauphins, mousse, nuages, brume, birds, wings, body, pieces, sacs, bombes, meches, ombres, viseurs, etoiles, eclats, cibles } = decor; root.add(decor.root);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), roll = new THREE.Quaternion(), avant = V(0, 0, 1), e3 = new THREE.Euler(), at = V(0, 0, 0), size = V(1, 1, 1), live = new Map(), vole = [], effets = []; let time = 0, echelle = 0, pose = 0, avantImage = 0;
  const anneau = new THREE.TorusGeometry(1, 0.09, 10, 48).rotateX(Math.PI / 2), boule = new THREE.SphereGeometry(1, 16, 12);
  const effet = (g, color, x, y, z, dur, anime) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.position.set(x, y, z); root.add(m); effets.push({ m, t: 0, dur, anime }); };
  const put = (mesh, x, y, z, s, ry = 0, rx = 0, rz = 0, sy = 1) => { if (mesh.count < mesh.instanceMatrix.count) mesh.setMatrixAt(mesh.count++, m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), size.set(s, s * sy, s))); };
  const arena = {
    id: 'pluie', root, modele: true, mist: new THREE.Group(), cam: [0, 14.4, 20],
    mood: { sun: '#fff0cf', sunI: 3, sky: '#e8f6ff', ground: '#ffd9a8', hemi: 1.9, env: 0.26, fog: '#a8e0ff', near: 95, far: 330, top: '#4aa8ff', low: '#c8efff' },
    reset() { live.clear(); vole.length = 0; for (const e of effets.splice(0)) { root.remove(e.m); e.m.material.dispose(); } },
    fx([kind, x, z, a, b], world) {
      if (kind === 'coin') {
        world.burst(V(x, 0.9, z), '#ffd23f', b > 1 ? 22 : 6, b > 1 ? 0.75 : 0.45); for (let i = 0; i < b; i++) vole.push({ pid: a, t: -i * 0.07, a: i * 1.3 }); if (b > 1) sfx('sac'); return true;
      }
      if (kind === 'boom') {
        const R = A.SOUFFLE[a], g = a === 3; world.burst(V(x, 0.7, z), '#ff7a2b', g ? 30 : 18, g ? 1.2 : 0.9); world.burst(V(x, 0.7, z), '#ffe27a', 10, 0.8); world.shake = Math.max(world.shake, g ? 0.5 : 0.25);
        effet(anneau, '#fff1c9', x, 0.15, z, 0.4, (m, k) => { m.scale.set(0.3 + k * R, 1, 0.3 + k * R); m.material.opacity = 1 - k; });
        effet(boule, '#ffb84a', x, 0.6, z, 0.22, (m, k) => { m.scale.setScalar(R * (0.35 + k * 0.4)); m.material.opacity = 0.9 * (1 - k); });
        for (let i = 0; i < 6; i++) { const w = i / 6 * 6.28 + x, d = R * 0.55; effet(boule, i % 2 ? '#ffffff' : '#ffe6d0', x, 0.4, z, 0.65 + (i % 3) * 0.1, (m, k) => { const e = 1 - (1 - k) ** 2; m.position.set(x + Math.cos(w) * d * e, 0.4 + e * (0.7 + (i % 3) * 0.4), z + Math.sin(w) * d * e); m.scale.setScalar(R * 0.3 * Math.sin(Math.min(1, k * 1.05) * 2.6 + 0.4)); m.material.opacity = Math.min(1, 2.2 * (1 - k)); }); }
        return true;
      }
      if (kind === 'coup') {
        const p = world.people.get(a), v = world.people.get(b); if (p) p.coup = 0.3; if (!v) return true;
        const q = v.goal ?? v.h.root.position; world.burst(V(q.x, 1.3, q.z), '#ffffff', 6, 0.7); world.burst(V(q.x, 1.3, q.z), '#ffd23f', 8, 0.8); sfx('ko'); if (world.mine?.has(a) || world.mine?.has(b)) world.shake = Math.max(world.shake, 0.3);
        effet(anneau, '#ffffff', q.x, 1.1, q.z, 0.28, (m, k) => { m.scale.set(0.3 + k * 1.3, 1, 0.3 + k * 1.3); m.material.opacity = 1 - k; }); return true;
      }
      if (kind === 'perte') { world.burst(V(x, 1.4, z), '#ffd23f', 10, 0.7); return true; }
      if (kind === 'or') { world.note?.('Averse d’or !', '#ffb52e'); return true; }
      return false;
    },
    update(x, dt, people, world) {
      // Temps réel : même si l’image saccade, un effet terminé ne doit pas rester affiché.
      const now = performance.now(), vrai = avantImage ? Math.min(2, (now - avantImage) / 1000) : dt; avantImage = now; time += dt; pose -= dt; uN.value = 0; eau.material.uniforms.t.value = time;
      const k = x.r / 10; if (k !== echelle) { echelle = k; ile.scale.setScalar(k); } const z = 0.18 + k * 0.82; arena.cam = [Math.sin(time * 0.3) * 0.4, 14.4 * z + Math.sin(time * 0.24) * 0.2, 20 * z];
      for (const m of [pieces, sacs, bombes, meches, ombres, viseurs, etoiles, eclats]) m.count = 0; let nb = 0;
      const seen = new Set();
      for (const [id, sorte, px, py, pz, fin] of x.o) {
        seen.add(id); let o = live.get(id); if (!o) live.set(id, o = { x: px, y: py, z: pz, a: id * 1.7, t: 0, sol: 0 });
        o.t += vrai; o.x += (px - o.x) * Math.min(1, vrai * 18); o.z += (pz - o.z) * Math.min(1, vrai * 18); o.y += (py - o.y) * Math.min(1, vrai * 20);
        const f = Math.max(0, Math.min(1, 1 - (o.y - A.SOL) / (A.HAUT - A.SOL)));
        if (sorte % 2) { // bombe : elle descend dans son cercle rouge
          const g = sorte === 3 ? 1.65 : 1.05, wob = Math.sin(o.t * 9 + o.a) * 0.16; put(bombes, o.x, o.y + 0.1, o.z, g, o.a, wob, wob); put(meches, o.x + Math.cos(o.a) * 0.27 * g, o.y + 0.1 + 0.84 * g, o.z - Math.sin(o.a) * 0.27 * g, g * (0.8 + 0.5 * Math.sin(time * 40 + o.a)));
          const c = cibles[nb]; if (c) { nb++; c.visible = true; c.position.set(px, 0.045 + nb * 0.0008, pz); c.scale.setScalar(A.SOUFFLE[sorte] * Math.min(1, 0.4 + o.t * 5)); c.material.uniforms.k.value = f; }
          continue;
        }
        if (py <= A.SOL && !o.sol) { o.sol = 0.001; if (pose <= 0) { pose = 0.05; sfx('pose'); } } if (o.sol) o.sol += vrai;
        const s = o.sol, saut = s ? Math.abs(Math.sin(Math.min(s * 7.5, Math.PI * 3))) * 0.75 * Math.max(0, 1 - s * 1.1) ** 2 : 0, ecrase = s && s < 0.12 ? 0.8 : 1, y = o.y + saut + (s > 0.9 ? Math.sin(time * 3 + o.a) * 0.07 : 0);
        const l = sorte === 2 ? 1.5 : 1.05; put(ombres, o.x, 0.04, o.z, l * (0.75 + 0.25 * f));
        if (!o.sol && py > A.SOL) put(viseurs, px, 0.042, pz, l * (0.5 + 1.1 * (1 - f))); // point de chute : le cercle se referme sur l'ombre à l'arrivée
        if (fin && Math.floor(time * 9) % 2) continue; // elle clignote avant de disparaître
        if (sorte === 2) put(sacs, o.x, y + 0.15, o.z, 1.2, o.a + time * 1.2, 0, Math.sin(time * 4 + o.a) * 0.08, ecrase); else put(pieces, o.x, y, o.z, 1.1, o.a + time * (s ? 2.6 : 6), 0, 0, ecrase);
      }
      // Étoiles autour de la tête d'un joueur étourdi ; l'anneau au sol se remplit pendant la recharge du coup.
      for (const p of people.values()) if (p.stun && p.goal) { const c = p.h.root.position; for (let i = 0; i < 4; i++) { const w = time * 4.5 + i * Math.PI / 2; put(etoiles, c.x + Math.cos(w) * 0.55, c.y + 2.25 + Math.sin(w * 2) * 0.06, c.z + Math.sin(w) * 0.55, 1, time * 5 + i); } }
      for (const [pid, r] of x.c) { const p = people.get(pid), u = p?.ring?.material.uniforms; if (!u) continue; if (r <= 0 && u.full.value < 1) p.pret = 1; p.pret = Math.max(0, (p.pret || 0) - dt * 4); u.full.value = 1 - r; u.pulse.value = p.pret; }
      for (const id of live.keys()) if (!seen.has(id)) live.delete(id);
      for (let i = nb; i < cibles.length; i++) cibles[i].visible = false;
      for (const v of vole) { v.t += vrai / 0.38; const p = people.get(v.pid)?.h.root.position; if (p && v.t > 0 && v.t < 1) put(pieces, p.x + Math.cos(v.a) * 0.2, p.y + 2.1 + Math.sin(v.t * Math.PI * 0.6) * 0.9, p.z, 0.85 * (1 - v.t ** 3), v.t * 9 + v.a); }
      for (let i = vole.length - 1; i >= 0; i--) if (vole[i].t >= 1) vole.splice(i, 1);
      if (x.f) for (let i = 0; i < 90; i++) { const w = i * 2.4, d = Math.sqrt((i + 0.5) / 90) * x.r * 1.15, h = 13 - ((time * (3 + (i % 5) * 0.5) + i * 1.37) % 13); put(eclats, Math.cos(w) * d, h, Math.sin(w) * d, 0.7 + 0.5 * Math.sin(time * 9 + i), time * 3 + i); } // averse d'or
      for (const m of [pieces, sacs, bombes, meches, ombres, viseurs, etoiles, eclats]) m.instanceMatrix.needsUpdate = true;
      for (const e of effets) { e.t += vrai / e.dur; e.anime(e.m, Math.min(1, e.t)); } for (let i = effets.length - 1; i >= 0; i--) if (effets[i].t >= 1) { root.remove(effets[i].m); effets[i].m.material.dispose(); effets.splice(i, 1); }
      // Le lagon vit : bateaux qui tanguent, dauphins, écume, nuages et mouettes.
      for (const f of flots) { f.g.position.y = f.y + Math.sin(time * 0.9 + f.k) * 0.22 * f.flot; f.g.rotation.set(Math.sin(time * 0.7 + f.k) * 0.035 * f.flot, f.ry, Math.sin(time * 0.8 + f.k * 2) * 0.025 * f.flot); }
      for (const d of dauphins) { const t = ((time + d.t) % 6.5) / 1.5, on = t < 1; d.g.visible = on; if (on) { d.g.position.set(d.p.x - 4 + t * 8, MER - 1 + Math.sin(t * Math.PI) * 3.6, d.p.z); d.g.rotation.z = 1.05 - t * 2.1; if (!d.on || t > 0.93) { if (!d.plouf) { d.plouf = true; const px = d.g.position.x, pz = d.p.z; effet(anneau, '#ffffff', px, MER + 0.12, pz, 0.8, (m, n) => { m.scale.set(0.5 + n * 2.2, 1, 0.5 + n * 2.2); m.material.opacity = 0.9 * (1 - n); }); } } else d.plouf = false; } d.on = on; if (!on) d.plouf = false; }
      mousse.forEach((m, i) => { m.position.set(m.userData.x, 0.3 + Math.abs(Math.sin(time * 2.4 + i * 1.3)) * 0.35, 1.9 + Math.sin(i * 2.2) * 0.35); m.scale.setScalar(0.75 + 0.3 * Math.sin(time * 3 + i * 2)); });
      nuages.forEach((n, i) => brume.setMatrixAt(i, m4.compose(at.set(n.p.x + Math.sin(time * 0.05 * n.v + i) * 6, n.p.y, n.p.z), q.setFromEuler(e3.set(0, i, 0)), size.setScalar(n.s)))); brume.instanceMatrix.needsUpdate = true;
      birds.forEach((b, i) => { const t = time * 0.24 + b.g * 2, r = 4 + b.i * 0.6, a = t + b.i * 0.55, bx = b.c.x + Math.cos(a) * r * 1.8, by = b.c.y + Math.sin(a * 1.3 + b.a) * 0.7 + b.i * 0.5, bz = b.c.z + Math.sin(a) * r, cap = Math.atan2(-Math.sin(a) * 1.8, Math.cos(a)), bat = Math.sin(time * 6.5 + b.a) * 0.42 * (0.55 + 0.45 * Math.sin(time * 0.7 + b.a));
        body.setMatrixAt(i, m4.compose(at.set(bx, by, bz), q.setFromEuler(e3.set(0, cap, 0)), size.setScalar(1))); for (const s of [0, 1]) wings.setMatrixAt(i * 2 + s, m4.compose(at, q.setFromEuler(e3.set(0, cap, 0)).multiply(roll.setFromAxisAngle(avant, s ? -bat : bat)), size.set(s ? -1 : 1, 1, 1))); });
      body.instanceMatrix.needsUpdate = wings.instanceMatrix.needsUpdate = true;
    },
  };
  return arena;
}
