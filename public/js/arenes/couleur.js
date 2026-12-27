// Arène de Bonne couleur : dalles en gelée au-dessus d'une rivière de chocolat, dans une fabrique de bonbons (blender/couleur.py). Monsieur Guimauve lève le panneau.
import * as THREE from 'three';
import { COLORS, ZONE_COLORS } from '/shared/content.js';
import { COULEUR as K } from '/shared/arenes.js';
import { loadPack, packMaterials, packMeshes, uN, neuve } from '../brume/paquet.js';
import { EAU } from '../brume/matieres.js';
import { canvasTexture } from '../geo.js';
import { sfx } from '../audio.js';
import { etoile } from './pluie.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c), MER = -3.4, OEIL = [0, 17, 20.4], VISE = [0, 0, -0.9], GRADIN = V(13.6, -1.2, 0.5), MAX = 49, BLANC = C('#ffffff');
const TONS = ZONE_COLORS.map(([, c]) => C(c)), SOL = 2 * K.SAUT / K.GRAVITE, RX = 25, RZ = 9; // RX, RZ : ovale du petit train
let pack = null, decor = null;
export const loadCouleur = async () => { pack ??= await loadPack('couleur'); };
export const couleurReady = () => !!pack;

function build(renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), uT = { value: 0 };
  const model = (n, ombre = false) => { const g = packMeshes(pack.filter((p) => p.name === n), M); g.traverse((o) => { o.castShadow = ombre && o.castShadow; o.receiveShadow = ombre && o.receiveShadow; }); return g; };
  const geo = (n) => pack.find((p) => p.name === n).geo, copies = (g, m, n, ombre = true) => { const i = new THREE.InstancedMesh(g, m, n); i.frustumCulled = false; i.castShadow = i.receiveShadow = ombre; i.setColorAt(0, BLANC); root.add(i); return i; };
  // La grille : gelée brillante, pieds en sucre d'orge.
  const gelee = copies(geo('gelee'), neuve(renderer, 'r-glacage', { roughness: 0.2, envMapIntensity: 0.28 }), MAX), pieds = copies(geo('pied'), M[pack.find((p) => p.name === 'pied').mat], MAX);
  // Monsieur Guimauve et son panneau à deux faces : la couleur change de face pendant qu'il le retourne.
  const guimauve = new THREE.Group(), corps = model('guimauve'), porte = new THREE.Group(), bras = model('bras'), panneau = model('panneau'); porte.add(bras, panneau); panneau.position.set(0, 0, 3.35); guimauve.add(corps, porte); root.add(guimauve);
  const cadre = new THREE.Shape(), w = 2.46, h = 1.36, r = 0.32; cadre.moveTo(-w + r, -h); cadre.lineTo(w - r, -h); cadre.quadraticCurveTo(w, -h, w, -h + r); cadre.lineTo(w, h - r); cadre.quadraticCurveTo(w, h, w - r, h); cadre.lineTo(-w + r, h); cadre.quadraticCurveTo(-w, h, -w, h - r); cadre.lineTo(-w, -h + r); cadre.quadraticCurveTo(-w, -h, -w + r, -h);
  const fond = new THREE.ShapeGeometry(cadre, 6), point = new THREE.ShapeGeometry(['?'].map(() => { const s = new THREE.Shape(); s.absarc(0, 0, 0.3, 0, Math.PI * 2); return s; }), 10);
  const face = (() => { const g = new THREE.Group(), p = new THREE.Mesh(fond, new THREE.MeshBasicMaterial({ color: '#fff' })), pts = [-1, 0, 1].map((k) => { const m = new THREE.Mesh(point, new THREE.MeshBasicMaterial({ color: '#c9a2ff' })); m.position.set(k * 1.1, 0, 0.03); return m; }); g.add(p, ...pts); g.position.z = 0.17; panneau.add(g); return { p, pts }; })();
  const dos = new THREE.Mesh(fond, new THREE.MeshBasicMaterial({ color: '#ffd9ea' })); dos.rotation.y = Math.PI; dos.position.z = -0.17; panneau.add(dos);
  // Le décor est placé dans la vue de référence : x et y en fraction de l'image, posé sur le chocolat.
  const eye = V(...OEIL).multiplyScalar(1.05), axe = V(...VISE).sub(eye).normalize(), droite = V(1, 0, 0), haut = V(0, 0, 0).crossVectors(droite, axe), H = Math.tan(Math.PI * 21 / 180);
  const surMer = (x, y) => { const d = axe.clone().addScaledVector(droite, (x - 0.5) * 2 * H * 16 / 9).addScaledVector(haut, (0.5 - y) * 2 * H); return eye.clone().addScaledVector(d, (MER - eye.y) / d.y); };
  const rives = [], flots = [];
  const pose = (n, x, y, s, ry = 0, rive = null, flot = 0) => { const g = model(n), p = surMer(x, y); g.position.copy(p); g.scale.setScalar(s); g.rotation.y = ry; root.add(g); if (rive) rives.push([p.x, p.z, rive[0] * s, rive[1] * s, ry]); if (flot) flots.push({ g, y: p.y, flot, k: flots.length * 1.9, ry }); return g; };
  pose('fabrique', 0.16, 0.17, 0.98, 0.32, [13.4, 8.2]); pose('gateau', 0.86, 0.2, 1.05, -0.2, [6.9, 6.3]);
  pose('foret', 0.02, 0.42, 0.95, 0.5, [5.2, 4.2]); pose('glaces', 0.965, 0.66, 1, -0.5, [5.5, 4.4]); pose('cupcakes', 0.6, 0.02, 1.4, 0, [3.9, 3.1]); pose('foret', 0.4, -0.02, 1.4, 1, [5.2, 4.2]);
  pose('cupcakes', 0.1, 0.94, 0.9, 0.3, [3.9, 3.1]);
  for (const [n, x, y, s] of [['donut', 0.27, 0.27, 0.9], ['cubes', 0.2, 0.76, 0.8], ['biscuit', 0.21, 0.95, 0.8], ['donut_bleu', 0.84, 0.95, 0.9], ['cubes', 0.93, 0.45, 0.8], ['donut_bleu', 0.32, 0.14, 1.1], ['biscuit', 0.72, 0.16, 1.1], ['donut', 0.74, 0.03, 1.2], ['donut_bleu', 0.02, 0.72, 0.8]]) pose(n, x, y, s, x * 9, null, 1);
  const gradin = model('gradin', true); gradin.position.copy(GRADIN); root.add(gradin); rives.push([GRADIN.x, GRADIN.z, 2.7, 2.7, 0], [-15.2, -0.6, 3.3, 3.3, 0]);
  const loin = V(0, -0.5, -24), voie = model('voie'); voie.position.copy(loin); root.add(voie); const train = ['loco', 'wagon0', 'wagon1', 'wagon2'].map((n) => { const g = model(n); root.add(g); return g; });
  while (rives.length < 11) rives.push([0, 0, 0, 1, 0]);
  // Rivière de chocolat : lisse et brillante, avec des veines de lait et une crème claire le long des rives.
  const choco = new THREE.Mesh(new THREE.PlaneGeometry(500, 400).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ fog: false, uniforms: { t: uT, r: { value: rives.map(([x, z, a, b]) => new THREE.Vector4(x, z, a, b)) }, o: { value: rives.map((q) => q[4]) }, noir: { value: C('#9a5528') }, lait: { value: C('#cf8a4e') }, creme: { value: C('#fff0d6') } },
    vertexShader: 'varying vec2 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${EAU} uniform float t, o[11]; uniform vec4 r[11]; uniform vec3 noir, lait, creme; varying vec2 p;
      float onde(vec2 q){ q += vec2(sin(q.y * .55 + t * .22), cos(q.x * .5 - t * .18)) * 1.1; q += vec2(sin(q.y * 1.1 - t * .16), cos(q.x * .95 + t * .2)) * .6; return sin(q.x * .75 + q.y * .5); }
      void main(){
        float d = 60.; for (int i = 0; i < 11; i++) if (r[i].z > 0.) { vec2 e = p - r[i].xy; float c = cos(o[i]), s = sin(o[i]); e = vec2(e.x * c - e.y * s, e.x * s + e.y * c); float k = length(e / r[i].zw); d = min(d, (k - 1.) * min(r[i].z, r[i].w)); }
        float v = onde(p * .62), a = onde(p * .62 + vec2(.05, 0.)) - v, b = onde(p * .62 + vec2(0., .05)) - v; vec3 c = mix(noir, lait, smoothstep(-.9, 1., v) * .75);
        c = eau(c * 1.12, vec3(p.x, 0., p.y) * .6, t * .5, .28, vec3(.25, 1., -.7), vec3(1., .82, .72), vec3(1., .72, .5)); vec3 n = normalize(vec3(-a * 5., 1., -b * 5.)); c += vec3(1., .8, .6) * (pow(max(dot(n, normalize(vec3(.25, 1., -.35))), 0.), 60.) * .3);
        float w = d + sin(p.x * .7 + t * .5) * .16 + sin(p.y * .8 - t * .4) * .16; c = mix(c, creme, smoothstep(.95, .7, w)); c = mix(c, creme * .82, smoothstep(.09, 0., abs(w - 1.7)) * .6);
        gl_FragColor = vec4(c, 1.); }` })); choco.position.y = MER; choco.frustumCulled = false; root.add(choco); const anse = choco.material.uniforms.r.value[rives.findIndex((q) => q[0] === -15.2)]; // rive de Monsieur Guimauve, déplacée avec la taille de la grille
  // Fumée rose des cheminées.
  const fumee = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.85 }), 18); fumee.frustumCulled = false; fumee.setColorAt(0, BLANC); root.add(fumee); const usine = root.children.find((g) => g.children[0]?.name === 'fabrique');
  const etoiles = new THREE.InstancedMesh(etoile(), new THREE.MeshBasicMaterial({ color: C('#ffd23f').multiplyScalar(1.3), side: THREE.DoubleSide }), 32); etoiles.frustumCulled = false; root.add(etoiles);
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, uT, anse, gelee, pieds, guimauve, porte, panneau, face, flots, loin, train, fumee, usine, etoiles };
}

export function buildCouleur(renderer) {
  decor ??= build(renderer); const root = new THREE.Group(), { uT, anse, gelee, pieds, guimauve, porte, panneau, face, flots, loin, train, fumee, usine, etoiles } = decor; root.add(decor.root);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(0, 0, 0), size = V(1, 1, 1), zero = new THREE.Matrix4().makeScale(0, 0, 0), tint = C('#fff'), effets = [], anneau = new THREE.TorusGeometry(1, 0.09, 10, 48).rotateX(Math.PI / 2);
  let time = 0, avant = 0, vu = null, places = 0, tiles = [], cote = 0, montre = -2, tourne = 9, saute = 9, tic = 9;
  const effet = (g, color, x, y, z, dur, anime) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.position.set(x, y, z); root.add(m); effets.push({ m, t: 0, dur, anime }); };
  const onde = (color, x, y, z, r, dur = 0.4) => effet(anneau, color, x, y, z, dur, (m, k) => { m.scale.set(0.3 + k * r, 1, 0.3 + k * r); m.material.opacity = 1 - k; });
  const partir = (p) => { p.saut = 0; p.attente = 0.4; p.voulu = 0; };
  const afficher = (c) => { const ok = c >= 0; face.p.material.color.set(ok ? ZONE_COLORS[c][1] : '#fff6e6'); for (const p of face.pts) p.visible = !ok; };
  const grille = (n) => { cote = n; tiles = Array.from({ length: n * n }, (_, i) => ({ x: ((i % n) - (n - 1) / 2) * K.S, z: (Math.floor(i / n) - (n - 1) / 2) * K.S, y: 0, v: 0, c: -1, pop: 1, bas: false, seed: (i * 0.618) % 1 })); gelee.count = pieds.count = n * n; };
  const arena = {
    id: 'couleur', root, modele: true, mist: new THREE.Group(), cam: OEIL, vise: VISE,
    mood: { sun: '#fff0d6', sunI: 2.7, dir: [13, 30, 15], sky: '#fff0f8', ground: '#e8a9c0', hemi: 1.9, env: 0.26, fog: '#ffd6e8', near: 95, far: 330, top: '#8fd0ff', low: '#ffd6e8' },
    reset() { vu = null; places = 0; cote = 0; montre = -2; for (const e of effets.splice(0)) { root.remove(e.m); e.m.material.dispose(); } },
    seat(p) { p.seat ??= places++; const i = p.seat; return V(GRADIN.x + (i % 2 ? 0.95 : -0.95), GRADIN.y + 0.06, GRADIN.z + 3 - Math.floor(i / 2) * 1.75); },
    splash(world, x, z) { world.burst(V(x, GRADIN.y + 0.3, z), '#ffffff', 8, 0.5); onde('#ffffff', x, GRADIN.y + 0.15, z, 1.1); sfx('pose'); },
    // Saut du joueur de cet écran : il part à l'appui, puis le serveur confirme.
    appui(p) { if (!p.alive || p.stun || !vu || (p.goal?.y ?? 0) < -0.1) return; if (p.saut == null) partir(p); else p.voulu = K.APPUI; },
    saut(p, dt) {
      if (p.saut == null) return null; p.saut += dt; p.voulu = Math.max(0, (p.voulu || 0) - dt);
      if (p.attente > 0 && (p.attente -= dt) <= 0) p.saut = null; else if (p.saut >= SOL) { if (p.voulu > 0) partir(p); else p.saut = null; }
      return p.saut == null ? null : [Math.max(0, K.SAUT * p.saut - K.GRAVITE * p.saut * p.saut / 2), p.saut / SOL];
    },
    fx([kind, x, z, a, b], world) {
      if (kind === 'annonce' || kind === 'change') { tourne = 0; saute = kind === 'change' ? 0 : 9; if (kind === 'change') world.note?.('Il change d’avis !', '#a76bff'); return true; }
      if (kind === 'tombe') { world.shake = Math.max(world.shake, 0.18); return true; }
      if (kind === 'perdu') { const p = world.people.get(a); if (p) { p.plouf = 0; world.note?.(`${p.name} tombe dans le chocolat !`, COLORS[p.color]); } return true; }
      if (kind !== 'coup') return false;
      const p = world.people.get(a), v = world.people.get(b); if (p) p.coup = 0.3; if (!v) return true;
      const o = v.goal ?? v.h.root.position; world.burst(V(o.x, 1.3, o.z), '#ffffff', 6, 0.7); world.burst(V(o.x, 1.3, o.z), '#ffd23f', 8, 0.8); sfx('ko'); if (world.mine?.has(a) || world.mine?.has(b)) world.shake = Math.max(world.shake, 0.3); onde('#ffffff', o.x, 1.1, o.z, 1.3, 0.28); return true;
    },
    update(x, dt, people, world) {
      const now = performance.now(), vrai = avant ? Math.min(2, (now - avant) / 1000) : dt; avant = now; time += dt; uT.value = time; uN.value = 0; tourne += vrai; saute += vrai;
      if (cote !== x.n) grille(x.n); const z = { 5: 0.95, 6: 0.99, 7: 1.05 }[x.n]; arena.cam = [Math.sin(time * 0.3) * 0.35, OEIL[1] * z + Math.sin(time * 0.24) * 0.15, OEIL[2] * z];
      if (x !== vu) { for (const [pid, age] of x.j) { const p = people.get(pid), t0 = x.t - age; if (!p || (p.depart != null && Math.abs(t0 - p.depart) < 0.02)) continue; p.depart = t0; if (p.saut != null && p.attente > 0) p.attente = 0; else p.saut = Math.min(SOL * 0.9, age); } if (x.s === 1 && x.l < 1 && Math.ceil(x.l * 3) !== tic) { tic = Math.ceil(x.l * 3); sfx('move'); } vu = x; }
      // Dalles : elles s'enfoncent dans le chocolat, puis remontent avec leur nouvelle couleur en tremblotant comme de la gelée.
      let plouf = 0;
      tiles.forEach((o, i) => {
        const c = +x.c[i], tombe = x.s === 2 && c !== x.w; if (c !== o.c) { o.c = c; o.pop = 0; }
        if (tombe) { if (!o.bas) { o.bas = true; o.v = 0; o.t = 0; } o.t += vrai; if (o.t > o.seed * 0.07) { const y0 = o.y; o.v -= 34 * vrai; o.y = Math.max(-5.2, o.y + o.v * vrai); if (y0 > MER && o.y <= MER) { plouf++; if (i % 3 === 0) world.burst(V(o.x, MER + 0.3, o.z), '#a75f2e', 4, 0.6); } } }
        else { if (o.bas) { o.bas = false; o.pop = 0; } o.y += (0 - o.y) * Math.min(1, vrai * 16); if (Math.abs(o.y) < 0.004) o.y = 0; }
        o.pop = Math.min(1, o.pop + vrai / 0.5); const gel = Math.sin(o.pop * 13) * (1 - o.pop) * 0.16, sy = 1 + gel, sx = 1 - gel * 0.35;
        const presse = x.s === 1 && x.l < 0.6 && c !== x.w ? Math.sin(time * 46 + i) * 0.03 * (1 - x.l / 0.6) : 0; // elles frémissent juste avant de tomber
        gelee.setMatrixAt(i, m4.compose(at.set(o.x + presse, o.y, o.z), q.identity(), size.set(sx, sy, sx))); gelee.setColorAt(i, tint.copy(TONS[c]).lerp(BLANC, (1 - o.pop) * 0.5)); pieds.setMatrixAt(i, m4.compose(at.set(o.x, o.y, o.z), q, size.setScalar(1)));
      });
      gelee.instanceMatrix.needsUpdate = gelee.instanceColor.needsUpdate = pieds.instanceMatrix.needsUpdate = true; if (plouf) sfx('plouf');
      // Le panneau se retourne : la couleur est changée quand il est de profil, au tout début, pour ne pas faire perdre de temps.
      if (x.w !== montre) { if (x.w < 0) tourne = 0; montre = x.w; afficher(montre); }
      const k = Math.min(1, tourne / 0.3), e = 1 - (1 - k) ** 3; panneau.rotation.set(0, (1 - e) * -Math.PI * 0.5, 0); panneau.updateMatrix(); panneau.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.16); const bond = saute < 0.45 ? Math.sin(saute / 0.45 * Math.PI) : 0, danse = Math.sin(time * 3.2);
      const gx = anse.x = (x.n > 5 ? -5.75 : -5.1) - x.n * K.S / 2; guimauve.position.set(gx, MER + 2 + bond * 1.1 + Math.abs(danse) * 0.1, -0.6); guimauve.scale.set(1.02 - bond * 0.05, 0.98 + bond * 0.08 + Math.abs(danse) * 0.02, 1.02 - bond * 0.05); guimauve.rotation.set(-0.12, 0.34, danse * 0.035 + (x.s === 0 ? Math.sin(time * 9) * 0.03 : 0)); porte.position.y = x.s === 0 ? -0.7 : 0.1 + Math.sin(time * 5) * 0.05;
      // Chute d'un joueur : éclaboussure de chocolat au bon endroit.
      for (const p of people.values()) if (p.plouf === 0 && p.goal && p.h.root.position.y < MER + 0.6) { p.plouf = 1; const o = p.h.root.position; world.burst(V(o.x, MER + 0.4, o.z), '#8a4a24', 18, 1); world.burst(V(o.x, MER + 0.5, o.z), '#ffe3bd', 6, 0.7); onde('#ffe3bd', o.x, MER + 0.12, o.z, 2, 0.6); sfx('plouf'); }
      etoiles.count = 0; for (const p of people.values()) if (p.stun && p.alive && p.goal) { const c = p.h.root.position; for (let i = 0; i < 4; i++) { const w = time * 4.5 + i * Math.PI / 2; if (etoiles.count < 32) etoiles.setMatrixAt(etoiles.count++, m4.compose(at.set(c.x + Math.cos(w) * 0.55, c.y + 2.25, c.z + Math.sin(w) * 0.55), q.setFromEuler(e3.set(0, time * 5 + i, 0)), size.setScalar(1))); } } etoiles.instanceMatrix.needsUpdate = true;
      for (const [pid, r] of x.k) { const p = people.get(pid), u = p?.ring?.material.uniforms; if (!u) continue; if (r <= 0 && u.full.value < 1) p.pret = 1; p.pret = Math.max(0, (p.pret || 0) - dt * 4); u.full.value = 1 - r; u.pulse.value = p.pret; }
      for (const f of effets) { f.t += vrai / f.dur; f.anime(f.m, Math.min(1, f.t)); } for (let i = effets.length - 1; i >= 0; i--) if (effets[i].t >= 1) { root.remove(effets[i].m); effets[i].m.material.dispose(); effets.splice(i, 1); }
      // Le décor vit : friandises qui flottent, petit train, fumée sucrée.
      for (const f of flots) { f.g.position.y = f.y + Math.sin(time * 0.9 + f.k) * 0.14 * f.flot; f.g.rotation.set(Math.sin(time * 0.7 + f.k) * 0.05, f.ry + Math.sin(time * 0.13 + f.k) * 0.5, Math.sin(time * 0.8 + f.k * 2) * 0.05); }
      let a = -time * 0.16; train.forEach((g, i) => { if (i) { const vit = Math.hypot(Math.sin(a) * RX, Math.cos(a) * RZ); a += (i === 1 ? 3.3 : 2.9) / vit; } g.position.set(loin.x + Math.cos(a) * RX, loin.y + 0.02 + Math.abs(Math.sin(time * 7 + i)) * 0.04, loin.z + Math.sin(a) * RZ); g.rotation.y = Math.atan2(Math.cos(a) * RZ, Math.sin(a) * RX); });
      for (let i = 0; i < 18; i++) { const c = i % 3, u = (time * 0.13 + Math.floor(i / 3) / 6 + c * 0.05) % 1, s = (0.4 + u * 1.1) * Math.min(1, u * 8) * Math.min(1, (1 - u) * 3); at.set([1.4, 4, 6.4][c] + Math.sin(u * 6 + i) * 0.4 + u * 1.5, [12.4, 13.8, 11.6][c] + u * 5, -2.6); usine.localToWorld(at); fumee.setMatrixAt(i, m4.compose(at, q.identity(), size.setScalar(Math.max(0.001, s)))); fumee.setColorAt(i, tint.set(['#ffc7e0', '#d6ecff', '#e3d4ff'][c])); } fumee.instanceMatrix.needsUpdate = fumee.instanceColor.needsUpdate = true;
    },
  };
  return arena;
}
