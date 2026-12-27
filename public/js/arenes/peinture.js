// Arène de Guerre de peinture : une toile sur le bureau d'un peintre géant (blender/peinture.py). La peinture est dessinée par la carte graphique à partir de la grille du serveur.
import * as THREE from 'three';
import { TEAM_COLORS } from '/shared/content.js';
import { PEINTURE as K, lireToile, toile } from '/shared/arenes.js';
import { loadPack, packMaterials, packMeshes, uN, neuve } from '../brume/paquet.js';
import { image } from '../brume/matieres.js';
import { sfx } from '../audio.js';
import { etoile } from './pluie.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c), TABLE = -1.05, OEIL = [0, 17, 20.4], VISE = [0, 0, -0.9], SOL = 2 * K.SAUT / K.GRAVITE, OMBRES = 26, TAILLES = [2, 4, 8].map(toile);
let pack = null, decor = null;
export const loadPeinture = async () => { pack ??= await loadPack('peinture'); };
export const peintureReady = () => !!pack;

// Toile : t contient la part de chaque équipe dans chaque case ; le bord est arrondi, un peu irrégulier, et la peinture a de l'épaisseur.
function matiereToile(uP) {
  const m = new THREE.MeshPhysicalMaterial({ roughness: 0.9, clearcoat: 1, clearcoatRoughness: 0.16 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uP);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = vec2(uv.x, 1. - uv.y);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vT; uniform sampler2D tP; uniform vec2 uD; uniform vec3 cA, cB, cT; float gCouv;
      vec2 lire(vec2 t){ vec2 e = .5 / uD; vec2 v = (texture2D(tP, t + e).rg + texture2D(tP, t - e).rg + texture2D(tP, t + vec2(e.x, -e.y)).rg + texture2D(tP, t + vec2(-e.x, e.y)).rg) * .25; return v; }
      float onde(vec2 q){ return (sin(q.x * 1.45 + sin(q.y * 1.1) * 1.2) + sin(q.y * 1.7 + sin(q.x * .9 + 2.) * 1.3)) * .045; }
      float epais(vec2 t){ vec2 v = lire(t); float w = onde(t * uD); return smoothstep(.36, .8, v.x + v.y + w) * (.55 + .45 * smoothstep(0., .55, abs(v.x - v.y + w))); }`)
      .replace('#include <map_fragment>', `vec2 q = vT * uD, v = lire(vT); float w = onde(q); gCouv = smoothstep(.43, .5, v.x + v.y + w);
        vec3 peint = mix(cB, cA, smoothstep(-.05, .05, v.x - v.y + w * 1.4)) * (1. + .05 * sin(q.x * .55 + sin(q.y * .4) * 2.) * sin(q.y * .5 + 1.));
        vec3 lin_ = cT * (.985 + .015 * sin(q.x * 12.) * sin(q.y * 12.)); diffuseColor.rgb = mix(lin_, peint, gCouv);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.95, .34, gCouv);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec2 e = .55 / uD; float h = epais(vT); vec2 g = vec2(epais(vT + vec2(e.x, 0.)) - h, epais(vT + vec2(0., e.y)) - h); normal = normalize(normal - (viewMatrix * vec4(g.x, 0., g.y, 0.)).xyz * .85); }`)
      .replace('#include <clearcoat_normal_fragment_begin>', '#include <clearcoat_normal_fragment_begin>\nclearcoatNormal = normal;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= gCouv * .8;');
  };
  return m;
}

function build(renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), uT = { value: 0 };
  const model = (n, ombre = false) => { const g = packMeshes(pack.filter((p) => p.name === n), M); g.traverse((o) => { o.castShadow = ombre && o.castShadow; o.receiveShadow = ombre && o.receiveShadow; }); return g; };
  const geo = (n) => pack.find((p) => p.name === n).geo, copies = (n, max) => { const i = new THREE.InstancedMesh(geo(n), neuve(renderer, pack.find((p) => p.name === n).mat), max); i.frustumCulled = false; i.castShadow = true; i.setColorAt(0, C('#ffffff')); root.add(i); return i; };
  const uP = { tP: { value: null }, uD: { value: new THREE.Vector2(1, 1) }, cA: { value: C(TEAM_COLORS[0]) }, cB: { value: C(TEAM_COLORS[1]) }, cT: { value: C('#fff7ea') } };
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), matiereToile(uP)); sol.receiveShadow = true; root.add(sol);
  const cadres = TAILLES.map((_, i) => { const g = model(`cadre${i}`, true); root.add(g); return g; }), manches = copies('manche', 8), manchons = copies('manchon', 8), manchesG = copies('manche_geant', 8), manchonsG = copies('manchon_geant', 8);
  // Objets du bureau : x et y en fraction de l'image de référence, posés sur la table ; r : taille de l'ombre.
  const eye = V(...OEIL).multiplyScalar(1.05), axe = V(...VISE).sub(eye).normalize(), droite = V(1, 0, 0), haut = V(0, 0, 0).crossVectors(droite, axe), H = Math.tan(Math.PI * 21 / 180);
  const surTable = (x, y) => { const d = axe.clone().addScaledVector(droite, (x - 0.5) * 2 * H * 16 / 9).addScaledVector(haut, (0.5 - y) * 2 * H); return eye.clone().addScaledVector(d, (TABLE - eye.y) / d.y); };
  const ombres = [], pose = (n, x, y, s, ry, r) => { const g = model(n), p = surTable(x, y); g.position.copy(p); g.scale.setScalar(s); g.rotation.y = ry; root.add(g); if (r) ombres.push([p.x, p.z, r[0] * s, r[1] * s, ry]); return g; };
  const livres = pose('livres', 0.1, 0.2, 1.1, 0.25, [3.3, 2.3]), chat = model('chat'); chat.position.copy(livres.position).add(V(0, 3.35, 0)); chat.rotation.y = 0.35; chat.scale.setScalar(1.15); root.add(chat);
  pose('crayons', 0.265, 0.13, 1.05, 0.2, [2.4, 2.4]); pose('pot_rose', 0.375, 0.1, 1, 0.15, [2.3, 2.3]); pose('chevalet', 0.665, 0.13, 1, -0.12, [2.6, 1.8]); pose('pot_violet', 0.785, 0.16, 1, -0.2, [2.3, 2.3]); const lampe = pose('lampe', 0.93, 0.19, 1.15, -0.5, [1.9, 1.9]);
  pose('pot_jaune', 0.035, 0.52, 0.95, 0.5, [2.3, 2.3]); pose('tube0', 0.085, 0.72, 0.8, 0.5, [1.9, 0.9]); pose('aquarelle', 0.045, 0.95, 0.72, 0.45, [3.5, 1.9]); const pantin = pose('mannequin', 0.955, 0.5, 0.85, -0.55, [1.5, 1.5]); pose('tube1', 0.925, 0.68, 0.8, 2.6, [1.9, 0.9]); pose('palette', 0.95, 0.95, 0.85, -0.35, [3.5, 2.5]);
  pose('dessin1', 0.165, 0.38, 0.8, 0.35, [2.6, 1.9]); pose('dessin2', 0.85, 0.33, 0.85, -0.3, [2.6, 1.9]); pose('eponge', 0.36, 0.985, 0.8, 0.25, [1.5, 1]); pose('gomme', 0.62, 0.985, 0.75, -0.15, [1.2, 0.7]); pose('pot_vert', 0.53, -0.05, 1.1, 0, [2.3, 2.3]); pose('tube2', 0.46, 0.21, 0.75, 0.15, [1.9, 0.9]);
  while (ombres.length < OMBRES) ombres.push([0, 0, 0, 1, 0]);
  const uC = { value: new THREE.Vector2(11.6, 8.6) }; // demi-taille du châssis, pour son ombre
  const table = new THREE.Mesh(new THREE.PlaneGeometry(260, 200).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ fog: false, uniforms: { c: uC, tB: { value: image('bois') }, r: { value: ombres.map(([x, z, a, b]) => new THREE.Vector4(x, z, a, b)) }, o: { value: ombres.map((q) => q[4]) }, b1: { value: C('#d99a62') }, b2: { value: C('#c98650') }, joint: { value: C('#96592f') }, ombre: { value: C('#7a4a4a') } },
    vertexShader: 'varying vec2 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float o[${OMBRES}]; uniform vec4 r[${OMBRES}]; uniform vec3 b1, b2, joint, ombre; uniform vec2 c; uniform sampler2D tB; varying vec2 p;
      float boite(vec2 q, vec2 b){ vec2 d = abs(q) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
      void main(){
        float k = floor(p.y / 4.6 + .35), f = fract(p.y / 4.6 + .35), n = fract(sin(k * 12.99) * 437.5), x = p.x + n * 40.;
        vec3 b = texture2D(tB, vec2(p.y / 9. + n * 7.3, x / 26.)).rgb; vec3 q = mix(b1, b2, n * .8 + .1) * (.62 + .78 * b.b) * (1. + (b.r - b.g) * .35);
        q = mix(joint, q, smoothstep(0., .022, min(f, 1. - f))); float bout = abs(fract(x / 34.) - .5) * 34.; q = mix(joint, q, smoothstep(0., .1, bout)); q *= 1. + .05 * smoothstep(.022, .06, f) * smoothstep(.12, .06, f);
        vec2 s = vec2(p.x + p.y * .45, p.y); vec2 v = abs(fract(vec2(s.x / 13., s.y / 11.) + vec2(.12, .35)) - .5); float soleil = smoothstep(.45, .41, v.x) * smoothstep(.45, .41, v.y) * smoothstep(34., 24., abs(s.x + 2.)) * smoothstep(-40., -30., s.y); q *= mix(vec3(.93, .9, .95), vec3(1.13, 1.09, 1.), soleil);
        float a = smoothstep(1.7, -.5, boite(p + vec2(.55, .1), c));
        for (int i = 0; i < ${OMBRES}; i++) if (r[i].z > 0.) { vec2 e = p + vec2(.5, .1) - r[i].xy; float co = cos(o[i]), si = sin(o[i]); e = vec2(e.x * co - e.y * si, e.x * si + e.y * co); float d = (length(e / r[i].zw) - 1.) * min(r[i].z, r[i].w); a = max(a, smoothstep(1.3, -.5, d) * .95); }
        gl_FragColor = vec4(mix(q, q * ombre * 1.25, a * .8), 1.); }` })); table.position.y = TABLE; table.frustumCulled = false; root.add(table);
  const modeles = { 0: model('geant', true), 1: model('bombe', true) }, etoiles = new THREE.InstancedMesh(etoile(), new THREE.MeshBasicMaterial({ color: C('#ffd23f').multiplyScalar(1.3), side: THREE.DoubleSide }), 32); etoiles.frustumCulled = false; root.add(etoiles);
  root.traverse((o) => { o.userData.partage = true; }); for (const g of Object.values(modeles)) g.traverse((o) => { o.userData.partage = true; }); // jamais détruits entre deux manches
  return { root, uT, uP, uC, sol, cadres, manches, manchons, manchesG, manchonsG, chat, lampe, pantin, modeles, etoiles };
}

export function buildPeinture(renderer) {
  decor ??= build(renderer); const root = new THREE.Group(), { uP, uC, sol, cadres, manches, manchons, manchesG, manchonsG, chat, pantin, modeles, etoiles } = decor; root.add(decor.root);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(0, 0, 0), size = V(1, 1, 1), effets = [], objets = new Map(), anneau = new THREE.TorusGeometry(1, 0.09, 10, 48).rotateX(Math.PI / 2), boule = new THREE.SphereGeometry(1, 16, 12), TONS = TEAM_COLORS.map(C), chatY = chat.scale.y;
  let time = 0, avant = 0, vu = null, cle = '', data = null, doux = null, cases = null, tex = null, taille = 2;
  const effet = (g, color, x, y, z, dur, anime, plein = false) => { const m = new THREE.Mesh(g, plein ? new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.16 }) : new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.castShadow = plein; m.position.set(x, y, z); root.add(m); effets.push({ m, t: 0, dur, anime }); };
  const onde = (color, x, y, z, r, dur = 0.4) => effet(anneau, color, x, y, z, dur, (m, k) => { m.scale.set(0.3 + k * r, 1, 0.3 + k * r); m.material.opacity = 1 - k; });
  const partir = (p) => { p.saut = 0; p.attente = 0.4; p.voulu = 0; };
  const tendre = ([nx, nz]) => { // nouvelle toile, vierge
    cle = `${nx}x${nz}`; taille = Math.max(0, TAILLES.findIndex(([X]) => Math.round(2 * X / K.C) === nx)); const n = nx * nz; tex?.dispose(); data = new Uint8Array(n * 4); doux = new Float32Array(n * 2); cases = new Uint8Array(n).fill(2);
    tex = new THREE.DataTexture(data, nx, nz); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true; uP.tP.value = tex; uP.uD.value.set(nx, nz); const [X, Z] = TAILLES[taille]; sol.scale.set(2 * X, 1, 2 * Z); uC.value.set(X + 0.62, Z + 0.62); cadres.forEach((c, i) => { c.visible = i === taille; });
  };
  const arena = {
    id: 'peinture', root, modele: true, mist: new THREE.Group(), cam: OEIL, vise: VISE,
    mood: { sun: '#fff0d0', sunI: 2.6, dir: [13, 30, 15], sky: '#fff6ea', ground: '#e0a884', hemi: 1.7, env: 0.3, fog: '#f3d9bd', near: 95, far: 330, top: '#ffe9cc', low: '#e9b98c' },
    reset() { vu = null; cle = ''; for (const o of objets.values()) root.remove(o.g); objets.clear(); for (const e of effets.splice(0)) { root.remove(e.m); e.m.material.dispose(); } },
    // Saut du joueur de cet écran : il part à l'appui, puis le serveur confirme.
    appui(p) { if (!p.alive || p.stun || !vu) return; if (p.saut == null) partir(p); else p.voulu = K.APPUI; },
    saut(p, dt) {
      if (p.saut == null) return null; p.saut += dt; p.voulu = Math.max(0, (p.voulu || 0) - dt);
      if (p.attente > 0 && (p.attente -= dt) <= 0) p.saut = null; else if (p.saut >= SOL) { if (p.voulu > 0) partir(p); else p.saut = null; }
      return p.saut == null ? null : [Math.max(0, K.SAUT * p.saut - K.GRAVITE * p.saut * p.saut / 2), p.saut / SOL];
    },
    fx([kind, x, z, a, b], world) {
      if (kind === 'tache') { const n = 9; world.burst(V(x, 0.35, z), TEAM_COLORS[a], n, 0.8); onde(TEAM_COLORS[a], x, 0.12, z, b * 1.1, 0.35); return true; }
      if (kind === 'goutte') { world.burst(V(x, 0.3, z), TEAM_COLORS[a], 4, 0.6); onde(TEAM_COLORS[a], x, 0.12, z, b * 0.9, 0.28); return true; }
      if (kind === 'gerbe') { // les gouttes partent en cloche et arrivent quand le serveur les pose
        world.burst(V(x, 0.8, z), TEAM_COLORS[a], 26, 1.3); onde('#fffaf2', x, 0.2, z, 2.6, 0.35); world.shake = Math.max(world.shake, 0.3);
        for (const [gx, gz, r, t] of b) { const h = 1.6 + t * 3; effet(boule, TEAM_COLORS[a], x, 1, z, t, (m, k) => { m.position.set(x + (gx - x) * k, 1 - k * 0.8 + 4 * h * k * (1 - k), z + (gz - z) * k); m.scale.setScalar(r * 0.3 * (0.6 + 0.4 * Math.min(1, k * 5))); }, true); } return true;
      }
      if (kind === 'pris') { const p = world.people.get(a); world.burst(V(x, 1, z), '#fffaf2', 8, 0.7); if (p) world.note?.(b ? `${p.name} fait exploser une bombe de peinture !` : `${p.name} a le rouleau géant !`, TEAM_COLORS[world.teams?.[a] ?? 0]); return true; }
      if (kind === 'final') { world.note?.('Dernière ligne droite : les rouleaux s’élargissent !', '#a76bff'); return true; }
      if (kind !== 'coup') return false;
      const p = world.people.get(a), v = world.people.get(b); if (p) p.coup = 0.3; if (!v) return true;
      const o = v.goal ?? v.h.root.position; world.burst(V(o.x, 1.3, o.z), '#ffffff', 6, 0.7); world.burst(V(o.x, 1.3, o.z), '#ffd23f', 8, 0.8); sfx('ko'); if (world.mine?.has(a) || world.mine?.has(b)) world.shake = Math.max(world.shake, 0.3); return true;
    },
    update(x, dt, people, world) {
      const now = performance.now(), vrai = avant ? Math.min(2, (now - avant) / 1000) : dt; avant = now; time += dt; uN.value = 0;
      const neuve = cle !== x.d.join('x'); if (neuve) tendre(x.d); const z = [0.88, 0.95, 1.05][taille]; arena.cam = [Math.sin(time * 0.3) * 0.35, OEIL[1] * z + Math.sin(time * 0.24) * 0.15, OEIL[2] * z];
      if (x !== vu) { for (const [pid, age] of x.j) { const p = people.get(pid), t0 = x.t - age; if (!p || (p.depart != null && Math.abs(t0 - p.depart) < 0.02)) continue; p.depart = t0; if (p.saut != null && p.attente > 0) p.attente = 0; else p.saut = Math.min(SOL * 0.9, age); } lireToile(x.g, cases.length, cases); vu = x; }
      // La peinture s'étale en douceur vers l'état donné par le serveur.
      const k = neuve ? 1 : 1 - Math.exp(-vrai * 13); for (let i = 0; i < cases.length; i++) for (let t = 0; t < 2; t++) { const j = i * 2 + t, but = cases[i] === t ? 1 : 0; doux[j] += (but - doux[j]) * k; data[i * 4 + t] = doux[j] * 255; } tex.needsUpdate = true;
      // Un rouleau par joueur, à la couleur de son équipe ; le géant est doré autour et bien plus large.
      const geants = new Map(x.b); let n = 0, nG = 0; etoiles.count = 0;
      for (const [pid, p] of people) { if (!p.goal || !p.h.root.visible || n >= 8) continue;
        const o = p.h.root.position, geant = geants.has(pid) && p.regard == null; p.gros = (p.gros ?? 0) + ((geant ? 1 : x.f ? 0.2 : 0) - (p.gros ?? 0)) * Math.min(1, vrai * 9); const fin = geant && geants.get(pid) < 1.5 ? 1 + Math.sin(time * 18) * 0.05 : 1, g = p.gros;
        const enorme = g > 0.4, [pm, ps] = enorme ? [manchesG, manchonsG] : [manches, manchons], i = enorme ? nG++ : n - nG, s = enorme ? 0.55 + 0.45 * g : 1; // le géant gonfle en apparaissant
        m4.compose(at.set(o.x, o.y + 0.02, o.z), q.setFromEuler(e3.set(0, p.h.root.rotation.y, 0)), size.set((enorme ? s : 1 + g) * fin, s, enorme ? 0.8 + 0.2 * g : 1)); pm.setMatrixAt(i, m4); ps.setMatrixAt(i, m4); ps.setColorAt(i, TONS[world.teams?.[pid] ?? 0]); n++;
        if (p.stun) for (let i = 0; i < 4; i++) { const w = time * 4.5 + i * Math.PI / 2; if (etoiles.count < 32) etoiles.setMatrixAt(etoiles.count++, m4.compose(at.set(o.x + Math.cos(w) * 0.55, o.y + 2.25, o.z + Math.sin(w) * 0.55), q.setFromEuler(e3.set(0, time * 5 + i, 0)), size.setScalar(1))); }
      }
      manches.count = manchons.count = n - nG; manchesG.count = manchonsG.count = nG; for (const m of [manches, manchons, manchesG, manchonsG]) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; etoiles.instanceMatrix.needsUpdate = true;
      for (const [pid, r] of x.k) { const p = people.get(pid), u = p?.ring?.material.uniforms; if (!u) continue; if (r <= 0 && u.full.value < 1) p.pret = 1; p.pret = Math.max(0, (p.pret || 0) - dt * 4); u.full.value = 1 - r; u.pulse.value = p.pret; }
      // Objets à ramasser : ils tombent sur la toile, puis flottent en tournant.
      const ici = new Set(); for (const [id, sorte, ox, oz] of x.o) { ici.add(id); let o = objets.get(id); if (!o) { const g = modeles[sorte].clone(), r = new THREE.Mesh(anneau, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 })); r.position.y = 0.1; const G = new THREE.Group(); G.add(g, r); G.position.set(ox, 0, oz); root.add(G); objets.set(id, o = { g: G, m: g, r, t: 0 }); } o.t += vrai; const c = Math.min(1, o.t / 0.45), y = 1.35 + Math.sin(time * 3 + id) * 0.14; o.m.position.y = y + (1 - c) ** 2 * 7; o.m.rotation.y = time * 1.8; o.m.scale.setScalar(1.25); o.r.scale.setScalar(0.85 + Math.sin(time * 5) * 0.08); }
      for (const [id, o] of objets) if (!ici.has(id)) { root.remove(o.g); o.r.material.dispose(); objets.delete(id); }
      for (const f of effets) { f.t += vrai / f.dur; f.anime(f.m, Math.min(1, f.t)); } for (let i = effets.length - 1; i >= 0; i--) if (effets[i].t >= 1) { root.remove(effets[i].m); effets[i].m.material.dispose(); effets.splice(i, 1); }
      const souffle = Math.sin(time * 1.6); chat.scale.y = chatY * (1 + souffle * 0.025); pantin.rotation.z = Math.sin(time * 2.2) * 0.05; pantin.rotation.y = -0.55 + Math.sin(time * 1.1) * 0.12; // le chat respire, le pantin danse
    },
  };
  return arena;
}
