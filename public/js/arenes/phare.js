// Arène de Phare fou : piste ronde autour d'un phare, la nuit, entre un petit port et la mer (blender/phare.py). Rayons bas orange, rayon haut violet.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { PHARE as P } from '/shared/arenes.js';
import { loadPack, packMaterials, packMeshes, uN } from '../brume/paquet.js';
import { sfx } from '../audio.js';
import { etoile } from './pluie.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c, k = 1) => new THREE.Color(c).multiplyScalar(k), MER = -5, OEIL = [0, 15.4, 18.4], RADEAU = V(14.3, MER + 0.62, -1.2);
const BAS = 0.32, HAUT = 2.3, DEBUT = 2.75, FIN = 8.95, TRAINE = 0.55; // hauteurs et longueur des rayons, largeur de leur traînée au sol
let pack = null, decor = null;
export const loadPhare = async () => { pack ??= await loadPack('phare'); };
export const phareReady = () => !!pack;

function build(renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), uT = { value: 0 };
  const model = (n, ombre = false) => { const g = packMeshes(pack.filter((p) => p.name === n), M); g.traverse((o) => { o.castShadow = ombre && o.castShadow; o.receiveShadow = ombre && o.receiveShadow; }); return g; };
  for (const n of ['piste', 'phare', 'ilot']) { const g = model(n, true); if (n !== 'phare') g.traverse((o) => { o.castShadow = false; }); root.add(g); } // leurs ombres sont déjà peintes
  // Le décor est placé dans la vue de référence : x et y en fraction de l'image, posé sur l'eau.
  const eye = V(...OEIL), axe = V(0, 0, 0.6).sub(eye).normalize(), droite = V(1, 0, 0), haut = V(0, 0, 0).crossVectors(droite, axe), H = Math.tan(Math.PI * 21 / 180);
  const surMer = (x, y, h = 0) => { const r = axe.clone().addScaledVector(droite, (x - 0.5) * 2 * H * 16 / 9).addScaledVector(haut, (0.5 - y) * 2 * H); return eye.clone().addScaledVector(r, (MER + h - eye.y) / r.y); };
  const rives = [[0, 0, 12.4]], flots = [], feux = [];
  const pose = (n, x, y, s, ry = 0, rive = 0, flot = 0) => { const g = model(n), p = surMer(x, y); g.position.copy(p); g.scale.setScalar(s); g.rotation.y = ry; root.add(g); if (rive) rives.push([p.x, p.z, rive * s]); if (flot) flots.push({ g, y: p.y, flot, k: flots.length * 1.9, ry }); return g; };
  pose('port', 0.17, 0.17, 1.05, 0.42, 9.4); const grande = pose('ile_phare', 0.86, 0.23, 1.15, -0.3, 6.9);
  pose('ile_palmiers', 0.045, 0.66, 1, 0.4, 3.4); pose('ile_palmiers', 0.52, 0.03, 1.5, 1.9, 3.4);
  pose('rochers', 0.985, 0.4, 1.1, 1.6, 1.7); pose('rochers', 0.13, 0.86, 1, 0.5, 1.7); pose('rochers', 0.68, 0.06, 1.4, 1, 1.7);
  pose('voilier', 0.045, 0.42, 1.05, 0.5, 0, 1); pose('voilier', 0.67, 0.13, 1.2, -0.5, 0, 1); pose('barque', 0.38, 0.09, 1.3, 1.9, 0, 0.9); pose('bouee', 0.94, 0.86, 1, 0, 0, 1.3); pose('bouee', 0.19, 0.6, 0.9, 0, 0, 1.3);
  for (const [x, y, s] of [[0.09, 0.8, 1], [0.15, 0.7, 0.9], [0.03, 0.9, 1.1], [0.9, 0.95, 1.1], [0.965, 0.93, 0.9], [0.42, 0.06, 1.2], [0.6, 0.05, 1.2], [0.74, 0.14, 1.1], [0.12, 0.52, 0.9]]) { const g = pose('lampion', x, y, s, x * 9, 0, 1.2); feux.push([g.position.x, g.position.z, 2.6]); }
  const radeau = model('radeau', true); radeau.position.copy(RADEAU).setY(MER); root.add(radeau); flots.push({ g: radeau, y: MER, flot: 0, k: 0, ry: 0 }); feux.push([RADEAU.x, RADEAU.z - 3, 5]);
  while (rives.length < 10) rives.push([0, 0, 0]); feux.push([surMer(0.2, 0.27).x, surMer(0.2, 0.27).z, 8], [grande.position.x, grande.position.z + 7, 6]); while (feux.length < 14) feux.push([0, 0, 0]);
  // La mer de nuit : bleu franc, claire près des rives, reflets dorés autour des lampes et éclats de lune.
  const eau = new THREE.Mesh(new THREE.PlaneGeometry(700, 500).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ fog: false, uniforms: { t: uT, r: { value: rives.map((q) => V(...q)) }, l: { value: feux.map((q) => V(...q)) }, fond: { value: C('#1b3bb0') }, clair: { value: C('#2a86d8') }, sable: { value: C('#62d8e6') }, loin: { value: C('#5b57d6') } },
    vertexShader: 'varying vec2 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float t; uniform vec3 r[10], l[14], fond, clair, sable, loin; varying vec2 p;
      vec2 h(vec2 q){ return fract(sin(vec2(dot(q, vec2(127.1, 311.7)), dot(q, vec2(269.5, 183.3)))) * 43758.5453); }
      float cell(vec2 q){ vec2 i = floor(q), f = fract(q); float a = 8., b = 8.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = h(i + g); o = .5 + .38 * sin(t * .55 + 6.283 * o); float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }
      void main(){
        float d = 60.; for (int i = 0; i < 10; i++) if (r[i].z > 0.) { vec2 e = p - r[i].xy; float a = atan(e.y, e.x); d = min(d, length(e) - r[i].z * (1. + .04 * sin(a * 5. + float(i)))); }
        float v = d + sin(p.x * .35 + t * .5) * .3 + sin(p.y * .45 - t * .4) * .3;
        vec3 c = mix(sable, clair, smoothstep(.1, 3.6, v)); c = mix(c, fond, smoothstep(2.6, 15., v));
        float m = 1. - smoothstep(.0, .16, cell(p * .3 + vec2(t * .03, 0.) + .45 * vec2(sin(p.y * .5 + t * .4) + sin(p.y * 1.1), sin(p.x * .55 - t * .35) + sin(p.x * .9)) * .6)); c += m * vec3(.10, .15, .22) * mix(1., .45, smoothstep(2., 20., v)) * smoothstep(120., 45., length(p - vec2(0., 21.)));
        float w = sin(p.y * 3.2 + t * 1.7 + sin(p.x * 1.3 + t) * 1.4), feu = 0.; for (int i = 0; i < 14; i++) if (l[i].z > 0.) feu += exp(-dot(p - l[i].xy, p - l[i].xy) / (l[i].z * l[i].z)); c += vec3(1., .55, .2) * min(feu, 1.) * (.22 + .3 * smoothstep(.1, .9, w));
        vec2 g = floor(p * 1.1), s = h(g); float eclat = step(.93, s.x) * smoothstep(.75, 1., sin(t * 1.8 + s.y * 40.)) * smoothstep(.34, .05, length((fract(p * 1.1) - .5) * vec2(.55, 1.6))); c += eclat * vec3(.6, .7, 1.) * smoothstep(1., 4., v);
        float o = fract(v * .34 - t * .16); c = mix(c, vec3(.75, .9, 1.), smoothstep(.12, 0., abs(o - .5)) * smoothstep(4.6, .8, v) * .4); c = mix(c, vec3(.85, .95, 1.1), smoothstep(.75, .35, v) * .8);
        gl_FragColor = vec4(mix(c, loin, smoothstep(70., 170., -p.y)), 1.); }` })); eau.position.y = MER; eau.frustumCulled = false; root.add(eau);
  // Faisceau du grand phare de l'horizon : purement décoratif, haut dans le ciel.
  const cone = new THREE.CylinderGeometry(0.35, 3.6, 34, 20, 1, true).translate(0, -17, 0).rotateX(-Math.PI / 2), voile = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float k; void main(){ k = position.z / 34.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float k; void main(){ gl_FragColor = vec4(vec3(1., .85, .5) * .13 * pow(max(0., 1. - k), 1.5), 1.); }' });
  const balai = new THREE.Group(); balai.add(new THREE.Mesh(cone, voile)); balai.position.copy(grande.position).add(V(0, 14.2, 0)); root.add(balai);
  // Les rayons : un cœur très clair, un halo coloré, une traînée au sol qui suit le sens de rotation.
  const L = FIN - DEBUT, tube = (r) => new THREE.CylinderGeometry(r, r, L, 16, 1).rotateX(Math.PI / 2).translate(0, 0, DEBUT + L / 2), bout = new THREE.SphereGeometry(1, 16, 12);
  const secteur = new THREE.RingGeometry(DEBUT, FIN, 24, 1, Math.PI / 2 - TRAINE, TRAINE).rotateX(-Math.PI / 2).scale(1, 1, -1); // de l'angle 0 (axe +z) vers le côté +x
  const bras = Array.from({ length: 4 }, () => {
    const g = new THREE.Group(), coeur = new THREE.Mesh(tube(0.13), new THREE.MeshBasicMaterial({ fog: false })), halo = new THREE.Mesh(tube(0.3), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false, fog: false })), pointe = new THREE.Mesh(bout, new THREE.MeshBasicMaterial({ fog: false }));
    const sol = new THREE.Mesh(secteur, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color() }, w: { value: 0.2 }, a: { value: 1 }, l: { value: 1 } }, vertexShader: 'varying vec3 q; void main(){ q = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform vec3 c; uniform float w, a, l; varying vec3 q; void main(){ float r = length(q.xz), d = abs(atan(q.x, q.z)); float k = pow(max(0., 1. - d / w), 1.6) * .55 + smoothstep(.34, .2, d * r) * .4; k *= a * step(r, ${DEBUT.toFixed(2)} + l * ${L.toFixed(2)}); if (k < .01) discard; gl_FragColor = vec4(c, min(k, .85)); }` })); sol.position.y = 0.05; sol.renderOrder = 1;
    const projos = [model('projo_bas'), model('projo_haut')]; projos.forEach((p, i) => { p.position.set(0, i ? HAUT : 0.78, i ? 2.0 : 2.35); p.scale.setScalar(i ? 0.85 : 0.8); }); projos[0].position.y = BAS + 0.22;
    g.add(coeur, halo, pointe, sol, ...projos); root.add(g); return { g, coeur, halo, pointe, sol, projos };
  });
  const etoiles = new THREE.InstancedMesh(etoile(), new THREE.MeshBasicMaterial({ color: C('#ffd23f', 1.4), side: THREE.DoubleSide }), 32); etoiles.frustumCulled = false; root.add(etoiles);
  // Lucioles au-dessus de l'îlot.
  const lucioles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ color: C('#ffe58a', 1.5) }), 46); lucioles.frustumCulled = false; root.add(lucioles);
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, uT, flots, bras, balai, etoiles, lucioles, eau };
}

export function buildPhare(renderer) {
  decor ??= build(renderer); const root = new THREE.Group(), { uT, flots, bras, balai, etoiles, lucioles } = decor; root.add(decor.root);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(0, 0, 0), size = V(1, 1, 1), effets = [], anneau = new THREE.TorusGeometry(1, 0.09, 10, 48).rotateX(Math.PI / 2), boule = new THREE.SphereGeometry(1, 16, 12);
  let time = 0, places = 0, avant = 0, horloge = 0, vu = null, ecart = 0;
  const SOL = 2 * P.SAUT / P.GRAVITE, tour = (d) => d - Math.PI * 2 * Math.round(d / (Math.PI * 2)), partir = (p) => { p.saut = 0; p.attente = 0.4; p.voulu = 0; };
  const effet = (g, color, x, y, z, dur, anime) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.position.set(x, y, z); root.add(m); effets.push({ m, t: 0, dur, anime }); };
  const onde = (color, x, y, z, r, dur = 0.4) => effet(anneau, color, x, y, z, dur, (m, k) => { m.scale.set(0.3 + k * r, 1, 0.3 + k * r); m.material.opacity = 1 - k; });
  const put = (mesh, x, y, z, s, ry = 0) => { if (mesh.count < mesh.instanceMatrix.count) mesh.setMatrixAt(mesh.count++, m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(0, ry, 0)), size.setScalar(s))); };
  const arena = {
    id: 'rayon', root, modele: true, vol: true, mist: new THREE.Group(), cam: OEIL,
    mood: { sun: '#c3ccff', sunI: 2.1, dir: [-13, 30, 14], sky: '#ccd0ff', ground: '#a07fd0', hemi: 1.9, env: 0.3, expo: 1, bloom: 0.2, fog: '#5b57d6', near: 95, far: 330, top: '#1f2592', low: '#7f7bf5' },
    reset() { vu = null; ecart = 0; places = 0; for (const e of effets.splice(0)) { root.remove(e.m); e.m.material.dispose(); } },
    // Saut du joueur de cet écran : il part à l'appui, puis le serveur confirme. Un appui un peu trop tôt repart à l'atterrissage.
    appui(p) { if (!p.alive || p.stun || !vu?.t) return; if (p.saut === null) partir(p); else p.voulu = P.APPUI; },
    saut(p, dt) {
      if (p.saut === null || p.saut === undefined) return null; p.saut += dt; p.voulu = Math.max(0, (p.voulu || 0) - dt);
      if (p.attente > 0 && (p.attente -= dt) <= 0) p.saut = null; else if (p.saut >= SOL) { if (p.voulu > 0) partir(p); else p.saut = null; }
      return p.saut === null ? null : [Math.max(0, P.SAUT * p.saut - P.GRAVITE * p.saut * p.saut / 2), p.saut / SOL];
    },
    // Un joueur touché s'envole et retombe sur le radeau, d'où il regarde la fin.
    seat(p) { p.seat ??= places++; const i = p.seat; return V(RADEAU.x + (i % 2 ? 0.75 : -0.75), RADEAU.y, RADEAU.z + 2.3 - Math.floor(i / 2) * 1.45); },
    splash(world, x, z) { world.burst(V(x, RADEAU.y + 0.3, z), '#fff1d0', 8, 0.5); onde('#ffffff', x, RADEAU.y + 0.1, z, 1.2); sfx('pose'); },
    fx([kind, x, z, a, b], world) {
      if (kind === 'rayon') {
        const p = world.people.get(a), c = b ? '#d08bff' : '#ffb04a'; world.burst(V(x, 1, z), c, 16, 0.9); world.burst(V(x, 1, z), '#ffffff', 8, 0.8); onde(c, x, 0.2, z, 2.4); effet(boule, '#fff6dc', x, 1, z, 0.2, (m, k) => { m.scale.setScalar(0.5 + k * 0.9); m.material.opacity = 0.9 * (1 - k); });
        world.shake = Math.max(world.shake, world.mine?.has(a) ? 0.55 : 0.2); if (p) world.note?.(`${p.name} s’envole !`, COLORS[p.color]); return true;
      }
      if (kind === 'coup') {
        const p = world.people.get(a), v = world.people.get(b); if (p) p.coup = 0.3; if (!v) return true;
        const o = v.goal ?? v.h.root.position; world.burst(V(o.x, 1.3, o.z), '#ffffff', 6, 0.7); world.burst(V(o.x, 1.3, o.z), '#ffd23f', 8, 0.8); sfx('ko'); if (world.mine?.has(a) || world.mine?.has(b)) world.shake = Math.max(world.shake, 0.3); onde('#ffffff', o.x, 1.1, o.z, 1.3, 0.28); return true;
      }
      return false;
    },
    update(x, dt, people, world) {
      const now = performance.now(), vrai = avant ? Math.min(2, (now - avant) / 1000) : dt; avant = now; time += dt; uT.value = time; uN.value = 1;
      arena.cam = [Math.sin(time * 0.3) * 0.35, OEIL[1] + Math.sin(time * 0.24) * 0.15, OEIL[2]];
      // Une horloge suit celle du serveur en douceur ; l'angle en découle, et l'écart à chaque nouvelle s'efface peu à peu : la rotation reste régulière.
      horloge += dt < 0.05 ? dt : vrai;
      if (x !== vu) {
        const avantAngle = vu && vu.a + vu.v * (horloge - vu.t) + ecart, e = x.t - horloge; horloge += Math.abs(e) > 0.25 ? e : e * 0.06;
        ecart = vu ? tour(avantAngle - (x.a + x.v * (horloge - x.t))) : 0; if (Math.abs(ecart) > 1) ecart = 0; vu = x;
        for (const [pid, age] of x.s) {
          const p = people.get(pid), t0 = x.t - age; if (!p || (p.depart != null && Math.abs(t0 - p.depart) < 0.02)) continue; p.depart = t0;
          if (p.saut != null && p.attente > 0) p.attente = 0; else p.saut = Math.max(0, Math.min(SOL * 0.9, horloge - t0)); // saut déjà parti à l'écran : confirmé
        }
      }
      ecart *= Math.exp(-dt * 14); const angle = x.a + x.v * (horloge - x.t) + ecart;
      bras.forEach((r, i) => {
        const b = x.b[i]; r.g.visible = !!b; if (!b) return; const [o, h, k] = b, y = h ? HAUT : BAS, c = h ? '#b04dff' : '#ff7a1a', vibre = 1 + Math.sin(time * 31 + i) * 0.06; r.g.rotation.y = angle + o; r.projos[0].visible = !h; r.projos[1].visible = !!h;
        for (const m of [r.coeur, r.halo]) { m.position.set(0, y, DEBUT * (1 - k)); m.scale.set(vibre, vibre, Math.max(0.001, k)); } r.pointe.position.set(0, y, DEBUT + k * (FIN - DEBUT)); r.pointe.scale.setScalar(0.24 * vibre);
        r.coeur.material.color.set(h ? '#f1d4ff' : '#fff0b8').multiplyScalar(1.25); r.pointe.material.color.set(h ? '#e3b0ff' : '#ffd98a').multiplyScalar(1.2); r.halo.material.color.set(c).multiplyScalar(1.15);
        const u = r.sol.material.uniforms; u.c.value.set(c); u.l.value = k; u.a.value = h ? 0.75 : 1; u.w.value = Math.min(TRAINE, 0.08 + Math.abs(x.v) * 0.15); r.sol.scale.x = x.v > 0 ? -1 : 1;
      });
      etoiles.count = 0; for (const p of people.values()) if (p.stun && p.alive && p.goal) { const c = p.h.root.position; for (let i = 0; i < 4; i++) { const w = time * 4.5 + i * Math.PI / 2; put(etoiles, c.x + Math.cos(w) * 0.55, c.y + 2.25, c.z + Math.sin(w) * 0.55, 1, time * 5 + i); } } etoiles.instanceMatrix.needsUpdate = true;
      for (const [pid, r] of x.c) { const p = people.get(pid), u = p?.ring?.material.uniforms; if (!u) continue; if (r <= 0 && u.full.value < 1) p.pret = 1; p.pret = Math.max(0, (p.pret || 0) - dt * 4); u.full.value = 1 - r; u.pulse.value = p.pret; }
      for (const e of effets) { e.t += vrai / e.dur; e.anime(e.m, Math.min(1, e.t)); } for (let i = effets.length - 1; i >= 0; i--) if (effets[i].t >= 1) { root.remove(effets[i].m); effets[i].m.material.dispose(); effets.splice(i, 1); }
      for (const f of flots) { f.g.position.y = f.y + Math.sin(time * 0.9 + f.k) * 0.2 * f.flot; f.g.rotation.set(Math.sin(time * 0.7 + f.k) * 0.035 * f.flot, f.ry, Math.sin(time * 0.8 + f.k * 2) * 0.03 * f.flot); }
      balai.rotation.y = time * 0.45; lucioles.count = 0; for (let i = 0; i < 46; i++) { const w = i * 2.4 + Math.sin(time * 0.3 + i) * 0.12, r = 9.6 + (i % 7) * 0.35 + Math.sin(time * 0.5 + i * 2) * 0.3; put(lucioles, Math.sin(w) * r, 0.9 + (i % 5) * 0.4 + Math.sin(time * 0.9 + i) * 0.3, Math.cos(w) * r, Math.max(0.05, 0.55 + 0.6 * Math.sin(time * 1.7 + i * 1.9))); } lucioles.instanceMatrix.needsUpdate = true;
    },
  };
  return arena;
}
