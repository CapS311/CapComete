// Accueil et salon : l'entrée de l'école, des images calculées dans Blender (blender/accueil.py), que le vent anime. Les personnages sont en direct par-dessus et leur ombre tombe sur un sol invisible.
// Le joueur de cet écran est debout au centre, devant ; ses amis sont derrière, chacun dans sa pose (brume/emotes.js, table POSES).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { duree as dureeEmote } from './brume/emotes.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, suit = (k, dt) => 1 - Math.exp(-k * dt);
// Appareil photo du rendu : hauteur, focale en pixels pour une image de 1344 x 756, hauteur de l'horizon, et recul de la vue du salon.
const HAUT = 1.7, FOC = 1164, L = 1344, H = 756, HORIZON = 395, RECUL = 2.2, LOIN = 150, DEVANT = -6.2;
// Places des amis : x, z, orientation, pose ; sol : hauteur du terrain ; nom, nomY : décalage de la plaque. Le dormeur est dans la jardinière.
const AMIS = [
  { x: -1.95, z: -7, ry: 0.25, pose: 'assis' }, { x: 1.72, z: -6.9, ry: 1.05, pose: 'allonge' }, { x: 1.35, z: -9.3, ry: -0.05, pose: 'debout', nomY: 0.75 }, { x: -0.95, z: -8.9, ry: 0.1, pose: 'tailleur' },
  { x: -3.45, z: -8.4, ry: 0.15, pose: 'hanche', sol: 0.1 }, { x: 3, z: -10.4, ry: -0.2, pose: 'debout' }, { x: 6.05, z: -14, ry: PI / 2, pose: 'allonge', sol: 0.68 },
];
// Chaque vue a trois images : le fond fixe, la végétation seule (« vivant ») et sa carte : rouge = souplesse au vent, vert = ciel, bleu = découpe de la végétation.
let fonds = null, decor = null;
const image = (n, couleur) => new THREE.TextureLoader().loadAsync(`/brume3d/${n}.webp`).then((t) => { t.colorSpace = couleur ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; return t; });
export const loadSalon = async () => { fonds ??= await Promise.all([...['accueil', 'salon'].flatMap((n) => [image(`fond-${n}`, true), image(`fond-${n}-vivant`, true), image(`fond-${n}-carte`)]), image('nuages', true)]).then((l) => { l[6].wrapS = THREE.RepeatWrapping; return l; }); };
export const salonReady = () => !!fonds;

// Le vent : la végétation est décalée de quelques pixels, d'autant plus qu'elle est loin du tronc (balancement, branches, frémissement). Les nuages défilent sur deux distances.
// La scène est dessinée directement à l'écran (« direct », brume/stage.js) : l'image, déjà développée, est écrite telle quelle.
const FOND = `uniform sampler2D map, vivant, carte, nuages; uniform float opacite, t; varying vec2 u;
vec2 vent(vec2 p, float s) {
  float r = .62 + .38 * sin(t * .43 - p.x * 3.) * sin(t * .27 + 1.3);
  vec2 d = vec2(sin(t * 1.05 - p.x * 8. + p.y * 5.) + .45, .55 * sin(t * .92 - p.x * 7. - p.y * 12.)) * 8.;
  d += vec2(sin(t * 1.9 - p.x * 23. + p.y * 47.), sin(t * 1.65 - p.x * 41. + p.y * 29.)) * 3.4;
  d += vec2(sin(t * 4.3 - p.x * 170. + p.y * 90.), sin(t * 4.9 + p.x * 130. - p.y * 210.)) * .8;
  return d * r * s / vec2(1920., 1080.); }
// Les finesses d'image (Grad) sont données à la main : calculées dans un « if », elles laissent des pointillés sur les vraies cartes graphiques.
vec4 nuage(vec2 p, vec2 ex, vec2 ey) { vec4 n = texture2DGradEXT(nuages, p, ex, ey); return n * step(0., p.y) * step(p.y, 1.); }
void main() { vec2 ex = dFdx(u), ey = dFdy(u); vec4 k = texture2D(carte, u); vec3 c = texture2D(map, u).rgb;
  if (k.g > .01) { vec4 loin = nuage(vec2(u.x * 1.5 - t * .0022 + .37, (u.y - .55) * 3.1), ex * vec2(1.5, 3.1), ey * vec2(1.5, 3.1)), pres = nuage(vec2(u.x * .82 - t * .0042, (u.y - .56) * 2.05), ex * vec2(.82, 2.05), ey * vec2(.82, 2.05)); float b = k.g * smoothstep(.55, .72, u.y); c = mix(c, loin.rgb, loin.a * b * .6); c = mix(c, pres.rgb, pres.a * b * .92); }
  if (k.r > .001) { vec2 v = u - vent(u, k.r); float a = texture2DGradEXT(carte, v, ex, ey).b, h = u.y < .4 ? sin(t * 1.3 - u.x * 26. + u.y * 14.) * sin(t * .5 - u.x * 9.) * .1 : sin(t * 1.7 - u.x * 31. + u.y * 43.) * .05; c = mix(c, texture2DGradEXT(vivant, v, ex, ey).rgb * (1. + h), a); }
  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(.0031308)), vec3(1. / 2.4)) - .055, step(vec3(.0031308), c)); // couleurs d'écran
  float l = dot(c, vec3(.3, .59, .11)); vec3 d = mix(vec3(l), c, 1.16); d = mix(d, d * d * (3. - 2. * d), .22); c = mix(c, d, .2); // le léger étalonnage du jeu
  gl_FragColor = vec4(c, opacite); }`;
// Feuilles emportées par le vent : chacune tombe en tournoyant, se pose un moment, puis recommence ailleurs. Tout se calcule à partir de l'heure.
const DEPARTS = [[-6.5, -1.5, 3.2, 5.2, -11, -7], [-9, -2, 3, 6, -16, -11], [1, 9, 3.5, 6.5, -16, -9], [-3, 5, 4, 6, -13, -8]], TEINTES = ['#8fa845', '#a9b455', '#c9a548', '#7c9a3e', '#d0b45e'];
function feuillage(n = 34) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.5, 0.2, 0.07, -0.12, 0.17, 0.05, 0.2, 0, -0.04, 0.5, -0.17, 0.05, 0.2, -0.2, 0.07, -0.12, 0, 0, 0], 3)); g.setIndex([0, 6, 1, 1, 6, 2, 2, 6, 3, 3, 6, 4, 4, 6, 5, 5, 6, 0]); g.computeVertexNormals();
  const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), n), o = new THREE.Object3D(), c = new THREE.Color(); m.frustumCulled = false; m.castShadow = true;
  const h = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }; for (let i = 0; i < n; i++) m.setColorAt(i, c.set(TEINTES[i % 5]));
  m.vole = (t) => { for (let i = 0; i < n; i++) {
    const cycle = 11 + h(i, 1) * 9, a = t / cycle + h(i, 2), tour = Math.floor(a), s = (a - tour) * cycle, q = i + tour * 57, z = DEPARTS[i % 4], y0 = z[2] + h(q, 4) * (z[3] - z[2]), chute = y0 / (0.62 + h(q, 6) * 0.3), v = Math.min(s, chute), pose = s >= chute, w = 1.6 + h(q, 7), fin = Math.min(1, s * 2, (cycle - s) * 1.2);
    o.position.set(z[0] + h(q, 3) * (z[1] - z[0]) + v * (0.42 + h(q, 8) * 0.3) + Math.sin(v * w) * 0.28, Math.max(0.025, y0 * (1 - v / chute) + Math.cos(v * w * 2) * 0.06 * (pose ? 0 : 1)), z[4] + h(q, 5) * (z[5] - z[4]) + Math.sin(v * 0.9 + i) * 0.25);
    o.rotation.set(pose ? 0.06 : Math.sin(v * w) * 0.9 + v * 0.8, v * 1.3 + i, pose ? 0.05 : Math.cos(v * w * 1.3) * 0.8); o.scale.setScalar(Math.max(0.0001, fin) * (0.1 + h(q, 9) * 0.045)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; };
  return m;
}
// L'image déborde un peu (bords prolongés), pour ne jamais montrer un coin vide quand la caméra tourne.
function construire() {
  const root = new THREE.Group(), l = LOIN * L / FOC, h = LOIN * H / FOC;
  const heure = { value: 0 }, images = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l * 1.12, h * 1.12), new THREE.ShaderMaterial({ uniforms: { map: { value: fonds[i * 3] }, vivant: { value: fonds[i * 3 + 1] }, carte: { value: fonds[i * 3 + 2] }, nuages: { value: fonds[6] }, t: heure, opacite: { value: 1 } }, transparent: true, depthWrite: false, vertexShader: 'varying vec2 u; void main() { u = (uv - .5) * 1.12 + .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: FOND })); m.position.set(0, HAUT + (HORIZON - H / 2) * LOIN / FOC, (i ? RECUL : 0) - LOIN); m.renderOrder = -10 + i; m.frustumCulled = false; root.add(m); return m; });
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(40, 22).rotateX(-PI / 2), new THREE.ShadowMaterial({ color: '#2b241d', opacity: 0.24 })); sol.position.z = -12; sol.receiveShadow = true; sol.renderOrder = -5; root.add(sol);
  // Place libre : un anneau blanc au sol.
  const anneau = new THREE.RingGeometry(0.36, 0.44, 48).rotateX(-PI / 2), libres = AMIS.map((a) => { const m = new THREE.Mesh(anneau, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7, depthWrite: false })); m.position.set(a.x + (a.nom ?? 0), (a.sol ?? 0) + 0.02, a.z); m.visible = false; root.add(m); return m; });
  const vol = feuillage(); root.add(vol);
  return { root, images, libres, heure, vol };
}

export function buildSalon(renderer, world) {
  decor ??= construire(); const D = decor, root = new THREE.Group(), film = { look: V(0, HAUT, -8), eye: V(0, HAUT, 0), fov: 36 }, but = { look: V(), fov: 36, z: 0 }, at = V(), vus = new Map(); root.add(D.root);
  let image = -1, places = new Map(), premier = true, groupe = 0;
  const S = {
    id: 'salon', root, modele: true, direct: true, sansAnneau: true, mist: new THREE.Group(), cam: [0, HAUT, 0], ombre: 9, vue: 'scene', cible: null, tourne: 0, apercu: null, // apercu : essai du casier, 'marche' ou une emote { nom, t }
    places: 8, libres: [],
    mood: { sun: '#ffecd6', sunI: 3.3, dir: [22.5, 21.6, 18.6], sky: '#cfe0f5', ground: '#cdb79c', hemi: 2, env: 0, expo: 1, bloom: 0, fog: '#f1e9da', near: 300, far: 600, top: '#7fabd8', low: '#f1e9da' },
    update() {},
    // Où se tient chacun : ceux de cet écran devant, les autres derrière.
    ranger() {
      const l = world.state?.players ?? [], mine = l.filter((p) => world.mine?.has(p.pid)), autres = l.filter((p) => !world.mine?.has(p.pid)), pas = Math.min(1.05, 4.2 / Math.max(1, mine.length)); places = new Map(); groupe = l.some((p) => p.pid) ? 1 : 0;
      mine.forEach((p, i) => places.set(p.pid, { x: (i - (mine.length - 1) / 2) * pas, z: DEVANT, ry: 0, pose: 'debout', devant: true })); autres.forEach((p, i) => places.set(p.pid, AMIS[i] ?? { x: (i - 9) * 1.1, z: -10.6, ry: 0, pose: 'debout' }));
      const montre = groupe && S.vue === 'scene'; D.libres.forEach((m, i) => { m.visible = !!montre && i >= autres.length && l.length + i - autres.length < 8; }); S.libres = D.libres.flatMap((m, i) => (m.visible ? [[m.position.x, m.position.z]] : []));
    },
    pied: (pid) => { const l = places.get(pid); return l && V(l.x + (l.nom ?? 0), (l.sol ?? 0) + (l.nomY ?? 0), l.z + 0.5); }, place3d: ([x, z]) => V(x, z < -13 ? 0.7 : 0, z),
    entree(pid) { const s = vus.get(pid); if (s) s.t = 0; }, // il saute sur place, content de sa tenue
    place(p, dt, o, w) {
      if (image !== w.time) { image = w.time; vivre(dt); }
      const l = places.get(p.pid); o.rotation.order = 'YXZ'; o.rotation.x = o.rotation.z = 0; o.scale.setScalar(1); o.visible = !!l && !(!l.devant && S.vue === 'casier'); if (!l) return { speed: 0 };
      let s = vus.get(p.pid); if (!s || s.h !== p.h) { s = { t: s ? 0 : 1, vie: s?.vie ?? p.pid * 0.7, h: p.h, chute: !s, l }; vus.set(p.pid, s); if (s.chute) s.t = -0.12 * (p.pid % 8); } if (s.l !== l && (s.l.x !== l.x || s.l.z !== l.z)) { s.t = 0; s.chute = true; } s.l = l; s.t += dt; s.vie += dt;
      const D1 = 0.55, k = Math.min(1, Math.max(0, s.t / D1)), air = s.t < D1, y = s.chute ? Math.max(0, 1 - k * k) * 4 : Math.sin(k * PI) * 0.6, soi = p.pid === S.cible && S.vue !== 'scene'; if (s.t < 0) { o.visible = false; return { speed: 0 }; }
      if (s.chute && k >= 1) { s.chute = false; w.burst(at.set(l.x, 0.3, l.z), COLORS[p.color], 12, 0.5); }
      o.position.set(l.x, (l.sol ?? 0) + (air ? y : 0), l.z); const cap = l.ry + (soi ? S.tourne : 0); if (air && !s.chute) o.rotation.y = cap + k * PI * 2; else o.rotation.y = cap; // en l'air aussi, il garde sa pose : ni bras levés ni grimace
      const essai = soi && S.vue === 'casier' && !air ? S.apercu : null;
      if (essai === 'marche') { o.rotation.y += 0.75; return { speed: s.vie % 9 < 6 ? 1.5 : 4.6, face: null, tenue: null }; } // sur place, un peu de côté : il marche, puis court un moment
      if (essai) { essai.t += dt; if (essai.t < dureeEmote(essai.nom)) return { speed: 0, face: null, tenue: essai }; S.apercu = null; }
      return { speed: 0, face: null, tenue: { nom: (s.nom ??= {}, s.nom.accueil = l.pose, s.nom), t: s.vie, n: l.pose } };
    },
    // La caméra ne quitte pas le point de vue de l'image : elle tourne et zoome seulement, pour que le décor reste juste.
    film() {
      const asp = world.camera.aspect, etroit = innerWidth < 900, plein = Math.min(2 * Math.atan(H / 2 / FOC), 2 * Math.atan(L / 2 / FOC / asp)) * 0.975, un = places.get(S.cible) ?? { x: 0, z: DEVANT }; but.z = groupe * RECUL; const dist = but.z - un.z; let f = 0.5, zoom = 1, y = HAUT + (HORIZON - H / 2) / FOC * dist;
      if (S.vue === 'casier') { zoom = groupe ? 0.43 : 0.58; f = etroit ? 0.3 : 0.32; y = 1.08; } else if (S.vue === 'reglages') { zoom = 0.86; f = 0.43; }
      else if (!etroit) f += (1 - groupe) * Math.max(0, Math.min(0.085, (1.72 - asp) * 0.21)); // fenêtre presque carrée : le joueur s'écarte du panneau
      const large = 2 * dist * Math.tan(plein * zoom / 2) * asp; but.look.set((S.vue === 'casier' ? un.x : 0) + (0.5 - f) * large, y, un.z); but.fov = plein * zoom * 180 / PI;
      const k = premier || S.format !== asp ? 1 : suit(5, 1 / 60); premier = false; S.format = asp; /* fenêtre d'une autre forme (plein écran) : le cadrage suit d'un coup */ film.look.lerp(but.look, k); film.fov += (but.fov - film.fov) * k; film.eye.z += (but.z - film.eye.z) * k; if (Math.abs(film.fov - but.fov) < 0.01) film.fov = but.fov; return film;
    },
    quitte() { vus.clear(); for (const p of world.people.values()) { p.cheer = false; p.h.root.rotation.order = 'XYZ'; } },
  };
  function vivre() { S.ranger(); D.heure.value = world.time % 9000; D.vol.vole(world.time); const k = Math.min(1, Math.max(0, film.eye.z / RECUL)); D.images[0].visible = k < 0.999; D.images[1].visible = k > 0.001; D.images[1].material.uniforms.opacite.value = k; D.libres.forEach((m, i) => { m.scale.setScalar(1 + Math.sin(world.time * 2.4 + i) * 0.05); }); }
  return S;
}
