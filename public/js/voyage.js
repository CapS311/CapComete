// Le début de la partie, en deux actes : tout le salon s'envole ; puis, après l'écran de chargement (chargement.js), il retombe sur la navette, et le bateau accoste devant la place du départ.
// Chaque acte est une scène de la régie ; le serveur attend SCENES.envol puis SCENES.voyage (game/room.js, voyage()). Le bateau : blender/navette.py.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { SCENES } from '/shared/animations.js';
import { preparerScene, musiqueScene, finirScene } from './audio.js';
import { loadPack, packMaterials, packMeshes } from './brume/paquet.js';

const { PI, sin, cos, min, max, abs, exp } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, doux = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Instants des deux scènes, en secondes, sur la même horloge. MER : on passe du salon à la mer ; DEBUT : le second acte commence, pendant que le rideau s'ouvre ; COTE : le bateau touche la côte.
const MER = SCENES.envol, DEBUT = MER - 1.1, COTE = 11.2, SAUT = COTE + 0.3, FIN = DEBUT + SCENES.voyage, PONT = 1.28, FLOTTE = 0.55, PROUE = 5.5;
const PLACES = [[3.3, 0, 0.46], [2.3, -0.75], [2.3, 0.75], [1.15, -1.15], [1.15, 1.15], [0, -1.2], [0, 1.2], [-0.75, 0]]; // sur le pont : x vers la proue, z

let pack = null; export const chargerNavette = () => (pack ??= loadPack('navette').catch((e) => { console.warn('Navette indisponible.', e); return null; })); let pret = null; chargerNavette().then((p) => { pret = p; });

// Où accoster : le point du rivage le plus proche de la place du départ, plutôt au sud, côté caméra.
function mouillage(board, n) {
  const { cote: c, eau } = board.ctx.table, brut = atob(c.d), large = (x, z) => { const i = Math.round((x - c.x) / c.pas), j = Math.round((z - c.z) / c.pas); return i < 0 || j < 0 || i >= c.w || j >= c.h ? 9 : 16 - brut.charCodeAt(j * c.w + i) / 255 * 24; }; let bon = null;
  for (let a = -1; a <= 1.001; a += 0.1) for (let r = 2; r < 40; r += 0.5) if (large(n.x + sin(a) * r, n.z + cos(a) * r) > 1.2) { let terre = 0; for (let l = r + 3; l < r + 68; l += 2) for (const c of [0, -min(18, max(0, l - r - 12) * 0.36)]) if (large(n.x + sin(a) * l + cos(a) * c, n.z + cos(a) * l - sin(a) * c) < 3) terre++; const cout = r + abs(a) * 5 + terre * 20; if (!bon || cout < bon.cout) bon = { a, r, cout }; break; } // terre : la route du bateau ne traverse pas l'île
  const { a, r } = bon ?? { a: 0, r: 9 }; return { dx: sin(a), dz: cos(a), r, eau };
}

// Sillage : écume en V derrière la coque, dessinée à plat sur l'eau.
function sillage() {
  const u = { t: { value: 0 }, k: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(30, 16).rotateX(-PI / 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float t, k; varying vec2 v; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); } float b(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
      void main(){ float r = (1. - v.x) * 30., z = abs(v.y - .5) * 16., n = b(vec2(r * 1.1 - t * 5., v.y * 22.)) * .6 + b(vec2(r * 2.6 - t * 9., v.y * 46.)) * .4, bras = 1.2 + r * .2, l = .32 + r * .035;
        float a = smoothstep(l, l * .3, abs(z - bras)) * smoothstep(.25, .6, n + .25 * exp(-r * .1)) + smoothstep(1.9, .4, z) * smoothstep(8., 11., r) * smoothstep(.3, .62, n) * .85;
        a *= smoothstep(0., 1.5, r) * smoothstep(29., 12., r) * k; gl_FragColor = vec4(vec3(.95, 1., 1.), clamp(a, 0., 1.) * .9);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); m.renderOrder = 1; m.position.set(-10, FLOTTE + 0.06, 0); return { m, u };
}

export function jouerVoyage(R, { acte = 1, deja = 0 }, { voix = () => {} } = {}) {
  const w = R.world, B = w.board, n = B?.nodes[B.map.depart]; if (!B?.brume || !n) return;
  R.effets(); const gens = [...(w.state?.players ?? [])], rang = new Map(gens.map((p, i) => [p.pid, i])), nb = gens.length, siege = (pid) => PLACES[rang.get(pid) ?? 7] ?? PLACES[7];
  // Au salon : les amis d'abord, ceux de cet écran en dernier.
  const ordre = [...gens.filter((p) => !w.mine.has(p.pid)), ...gens.filter((p) => w.mine.has(p.pid))], ecart = min(0.22, 1.1 / max(1, nb - 1)), envol = new Map(ordre.map((p, i) => [p.pid, 0.35 + i * ecart])), base = new Map();
  const chute = (pid) => MER + 0.55 + (rang.get(pid) ?? 0) * min(0.17, 1.2 / nb), saute = (pid) => SAUT + (rang.get(pid) ?? 0) * min(0.14, 1 / nb), CHUTE = 0.75, VOL = 0.85;
  const { dx, dz, r, eau } = mouillage(B, n), quai = V(n.x + dx * (r + PROUE - 0.9), eau - FLOTTE, n.z + dz * (r + PROUE - 0.9)), cote = V(dz, 0, -dx); // cote : à droite quand on regarde la mer depuis l'île
  const route = new THREE.CatmullRomCurve3([[62, -20], [44, -17], [27, -10], [12, -2.2], [5, -0.3], [0, 0]].map(([l, c]) => V(quai.x + dx * l + cote.x * c, quai.y, quai.z + dz * l + cote.z * c)), false, 'centripetal');
  let mer = false, nav = null, barre = null, pavillon = null, eau2 = null, capitaine = null, bras = [], choc = 9, fume = 0, bruit = 0, vit = 0, q0 = V(); const q = V(), tg = V(), local = V(), centre = V(), poses = new Map(), arrives = new Set(), assis = new Set();

  function embarquer() { // derrière le rideau : le salon laisse la place à la map
    if (mer) return; mer = true; if (w.state?.phase === 'lobby') return; if (w.arena) w.setArena(null); w.setState(w.state, w.mine); w.parts.length = 0; w.overview = false;
    const M = packMaterials(w.renderer), piece = (nom) => { const g = packMeshes((pret ?? []).filter((p) => p.name === nom), M); for (const m of g.children) m.matrixAutoUpdate = true; return g; }; nav = new THREE.Group(); nav.rotation.order = 'YXZ'; w.scene.add(nav);
    if (pret) { nav.add(piece('navette')); barre = piece('barre'); barre.position.set(-3.18, PONT + 1.6, 0); pavillon = piece('fanion'); pavillon.position.set(-2.35, 6.75, 1.75); nav.add(barre, pavillon); } else { const g = B.ctx.poser('chalutier_rouge', 0, 0, 0, 0, 1.5, nav); g.position.set(0, 0, 0); }
    capitaine = B.ctx.poser('loup_de_mer', -4.0, PONT + 0.52, 0, PI / 2, 0.92, nav); bras = [-1, 1].map((s) => B.ctx.poser('bras_jaune', s * 0.36, 1.12, 0, 0, 1, capitaine)); eau2 = sillage(); nav.add(eau2.m); naviguer(MER, 0.016); q0.copy(q);
  }
  function naviguer(t, dt) {
    const k = min(1, max(0, (t - MER + 0.4) / (COTE - MER + 0.4))), av = 1 - (1 - k) ** 1.75, h = w.time; route.getPointAt(av, q); route.getTangentAt(min(0.999, av), tg); vit = k < 1 ? doux(1, 0.8, k) : 0; choc += dt;
    const houle = 0.35 + vit * 0.65, bute = t > COTE ? exp(-(t - COTE) * 3.2) * sin((t - COTE) * 11) : 0, creux = exp(-choc * 4.5) * sin(choc * 13);
    nav.position.set(q.x, q.y + sin(h * 1.7) * 0.09 * houle - creux * 0.16, q.z); nav.rotation.set(sin(h * 1.25) * 0.05 * houle, -Math.atan2(tg.z, tg.x), sin(h * 1.9 + 1) * 0.035 * houle + 0.03 * vit + bute * 0.07); nav.updateMatrixWorld(true);
    eau2.u.t.value = h % 500; eau2.u.k.value = vit; if (barre) barre.rotation.x = sin(h * 0.9) * 0.9; if (pavillon) { pavillon.rotation.set(0, sin(h * 3.1) * 0.28, 0.04 * sin(h * 4)); pavillon.scale.x = 1 + sin(h * 6) * 0.04; }
    const corne = t > MER + 2.15 && t < MER + 3.2, adieu = t > SAUT; capitaine.position.y = PONT + 0.52 + abs(sin(h * 3)) * 0.03; bras[0]?.rotation.set(-1.25 + sin(h * 0.9) * 0.2, 0, 0.1); bras[1]?.rotation.set(corne || adieu ? -2.75 : -1.25 - sin(h * 0.9) * 0.2, 0, corne ? 0.12 : adieu ? 0.25 + sin(h * 9) * 0.35 : -0.1);
    if ((fume -= dt) < 0) { fume = corne ? 0.035 : 0.11; if (w.parts.length < 340) w.parts.push({ p: local.set(-4.35, PONT + 5.4, -0.95).applyMatrix4(nav.matrixWorld).clone(), v: V(Math.random() * 0.8 - 0.4 - tg.x * vit * 2, 1.7 + Math.random(), Math.random() * 0.8 - 0.4 - tg.z * vit * 2), life: 1 + Math.random() * 0.5, c: new THREE.Color(corne ? '#ffffff' : '#e9e6f7'), g: -0.4, s: 1.2 + Math.random() }); }
    if (vit > 0.15) for (const s of [-1, 1]) if (w.parts.length < 330 && Math.random() < 0.8) { local.set(4.7 - Math.random() * 0.6, FLOTTE + 0.1, s * 0.5).applyMatrix4(nav.matrixWorld); const lat = V(-tg.z * s, 0, tg.x * s); w.parts.push({ p: local.clone(), v: lat.multiplyScalar(1.6 + Math.random() * 1.8).setY((1.6 + Math.random() * 2) * vit), life: 0.5 + Math.random() * 0.25, c: new THREE.Color(Math.random() < 0.7 ? '#ffffff' : '#9beaff'), g: 9, s: 0.5 + Math.random() * 0.7 }); }
    if ((bruit -= dt) < 0 && vit > 0.2) { bruit = 1.15; R.sfx('vague'); }
  }
  const gerbe = (x, z, nn, f) => { for (let i = 0; i < nn && w.parts.length < 370; i++) { const a = Math.random() * 6.28, v = (1 + Math.random() * 2) * f; w.parts.push({ p: V(x + cos(a) * 0.5, eau + 0.1, z + sin(a) * 0.5), v: V(cos(a) * v, (3 + Math.random() * 3) * f, sin(a) * v), life: 0.55 + Math.random() * 0.35, c: new THREE.Color(i % 3 ? '#ffffff' : '#8fe6ff'), g: 11, s: 0.6 + Math.random() * 0.6 }); } };

  const poudre = (at, c, nn) => { for (let i = 0; i < nn && w.parts.length < 370; i++) { const a = Math.random() * 6.28, v = 0.6 + Math.random() * 1.3; w.parts.push({ p: at.clone().add(V(0, 0.1, 0)), v: V(cos(a) * v, 0.6 + Math.random() * 1.6, sin(a) * v), life: 0.45 + Math.random() * 0.35, c: new THREE.Color(c), g: 5, s: 0.3 + Math.random() * 0.4 }); } };

  // ---------- Personnages ----------
  // Au salon : un sursaut, il flotte en se débattant, puis il file vers le ciel.
  function auSalon(p, t, dt) {
    const o = p.h.root, S = w.arena, u = t - envol.get(p.pid); if (!S?.place) return false; const l = S.place(p, dt, o, w);
    if (!(u > 0) || !o.visible) { p.h.update(dt, { emote: l.tenue ?? null }); return true; }
    let b = base.get(p.pid); if (!b) { base.set(p.pid, b = { p: o.position.clone(), a: o.rotation.y, f: (rang.get(p.pid) ?? 0) * 1.7 }); R.sfx('hop'); poudre(b.p, '#ffffff', 10); }
    const flotte = doux(0, 0.55, u), file = max(0, u - 1.15), y = flotte * 0.75 + sin(u * 7 + b.f) * 0.09 * flotte * (1 - doux(1.1, 1.4, u)) - 0.28 * doux(0.9, 1.15, u) * (1 - doux(1.15, 1.25, u)) + file * file * 13; o.position.set(b.p.x + sin(u * 4 + b.f) * 0.12 * flotte, b.p.y + y, b.p.z);
    o.rotation.set(sin(u * 5 + b.f) * 0.16 * flotte * (1 - doux(1.1, 1.3, u)), mix(b.a, 0, flotte) + file * 13, sin(u * 5.7 + b.f) * 0.24 * flotte * (1 - doux(1.1, 1.3, u))); o.visible = y < 7;
    if (file > 0) { if (!b.parti) { b.parti = true; R.sfx('fusee'); poudre(o.position, COLORS[p.color], 16); if (w.mine.has(p.pid)) voix(p.pid, 'saut'); } if (o.visible) R.trainee(o.position.clone().setY(o.position.y + 0.1), 3, 0.35, 0.42); }
    p.h.update(dt, { air: true }); return true;
  }
  function aBord(p, t, dt) {
    const o = p.h.root, [sx, sz, sy = 0] = siege(p.pid), tc = chute(p.pid), ts = saute(p.pid), cap = Math.atan2(tg.x, tg.z); local.set(sx, PONT + 0.02 + sy, sz).applyMatrix4(nav.matrixWorld); o.rotation.x = o.rotation.z = 0; o.scale.setScalar(1); p.moves = [];
    if (t < tc) { o.visible = false; return true; } o.visible = true;
    if (t < tc + CHUTE) { const k = (t - tc) / CHUTE; o.position.copy(local); o.position.y += (1 - k * k) * 11; o.rotation.y = cap + (1 - k) * 9; p.h.update(dt, { air: true }); return true; }
    if (!assis.has(p.pid)) { assis.add(p.pid); choc = 0; R.sfx('pose'); w.burst(local.clone(), COLORS[p.color], 9, 0.45); const s = sz < 0 ? -1 : 1, g = V(sx, 0, s * 2.6).applyMatrix4(nav.matrixWorld); gerbe(g.x, g.z, 7, 0.7); }
    if (t < ts) { // sur le pont : le premier fait la figure de proue, les autres regardent l'île et font la fête
      const u = t - tc - CHUTE, i = rang.get(p.pid) ?? 7, proue = i === 0 && t > MER + 2.5 && t < COTE - 0.6, joie = t > MER + 3.1 + (i % 4) * 0.35 && t < MER + 5 + (i % 3) * 0.5, but = t < MER + 2.5 ? Math.atan2(w.eye.x - o.position.x, w.eye.z - o.position.z) : proue ? cap : cap + sin(w.time * 0.7 + i * 2) * 0.45; o.position.copy(local); let d = (but - o.rotation.y) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; o.rotation.y += d * (1 - exp(-dt * 9)); o.rotation.z = -nav.rotation.x * 0.5;
      p.h.update(dt, proue ? { pose: (m) => { const b = sin(w.time * 2.2) * 0.07; m.aL.rotation.set(-0.12, 0, -1.5 - b); m.aR.rotation.set(-0.12, 0, 1.5 + b); m.head.rotation.set(-0.16, 0, 0); m.body.rotation.x = 0.1; } } : { cheer: joie }); return true;
    }
    const k = min(1, (t - ts) / VOL), but = w.rest(p); let d = poses.get(p.pid); if (!d) { poses.set(p.pid, d = { p: local.clone(), a: o.rotation.y }); choc = 0; R.sfx('hop'); }
    o.position.lerpVectors(d.p, but, k); o.position.y += sin(k * PI) * 3.1; const face = Math.atan2(but.x - d.p.x, but.z - d.p.z);
    if (k < 1) { o.rotation.y = face + doux(0.1, 0.85, k) * 2 * PI; p.h.update(dt, { saut: k }); return true; }
    if (!arrives.has(p.pid)) { arrives.add(p.pid); o.rotation.y = face; R.sfx('pose2'); R.onde(but.clone().setY(but.y + 0.05), 1.5, COLORS[p.color]); w.burst(but.clone().setY(but.y + 0.1), COLORS[p.color], 10, 0.55); }
    let e = (0 - o.rotation.y) % (2 * PI); if (e > PI) e -= 2 * PI; if (e < -PI) e += 2 * PI; o.rotation.y += e * (1 - exp(-dt * 9)); p.h.update(dt, { cheer: t > ts + VOL + 0.25 }); return true;
  }

  // ---------- Caméra ----------
  // En mer : face aux joueurs qui tombent, puis elle passe derrière, monte et découvre l'île ; enfin elle plonge sur la place.
  function cadre(t, look, eye) {
    if (!mer || !nav) return null; const u = t - MER, z = max(1, 1.5 / w.camera.aspect), cap = Math.atan2(tg.x, tg.z); centre.set(q.x, q.y + 2, q.z);
    const a = mix(0.72, PI - 0.72, doux(1.9, 4.6, u)) - u * 0.01, d = mix(12.5, 15.5, doux(1.7, 4.2, u)) * z, h = mix(4.4, 8.6, doux(1.9, 4.6, u)), A = V(q.x + sin(cap + a) * d, q.y + 1 + h, q.z + cos(cap + a) * d), va = V(q.x + tg.x * mix(0.8, 9, doux(2.4, 4.6, u)), q.y + mix(3.3, 2.6, doux(0.6, 2, u)), q.z + tg.z * mix(0.8, 9, doux(2.4, 4.6, u)));
    const f = doux(COTE - 2.6, COTE + 0.3, t), g = doux(SAUT, FIN - 0.4, t), C = V(n.x + dx * mix(r + 9, r + 5.5, g) * z - cote.x * 4, n.y + mix(8.6, 6.6, g) * z, n.z + dz * mix(r + 9, r + 5.5, g) * z - cote.z * 4), vc = V(n.x + dx * mix(r * 0.62, 0.6, g), n.y + 1.1, n.z + dz * mix(r * 0.62, 0.6, g));
    return [A.lerp(C, f), va.lerp(vc, f)];
  }

  if (w.arena?.id === 'salon') w.arena.vue = 'scene';
  const sien = (p, dt) => (!gens.some((g) => g.pid === p.pid) ? false : !mer ? auSalon(p, R.s.t, dt) : nav ? aBord(p, R.s.t, dt) : false);
  preparerScene('arrivee');
  if (acte === 1) { // le rideau se ferme sur le salon vide ; l'écran de chargement prend la suite
    R.lancer('voyage', { duree: MER, reperes: [[0, () => R.sfx('souffle')], [1.2, () => R.sfx('scintille')], [MER - 0.55, () => { R.ecran.fermer(0.5); R.sfx('rideau'); }]] });
    R.s.place = sien; R.s.t0 -= deja * 1000; return;
  }
  R.arreter(); embarquer();
  R.lancer('voyage', { duree: FIN, cadre, reperes: [
    [MER + 2.15, () => R.sfx('corne')], [MER + 2.9, () => R.sfx('fanfare')],
    [COTE, () => { R.sfx('plouf'); w.shake = 0.3; gerbe(quai.x - dx * 4.6, quai.z - dz * 4.6, 26, 1.1); }],
    [SAUT + 1.95, () => { R.sfx('win'); R.confettis(V(n.x, n.y + 3.2, n.z), 80, 1.3); }],
  ], pas: (t, dt) => { if (nav) naviguer(t, dt); }, fin: () => { finirScene();
    if (w.state?.phase !== 'lobby') { if (!mer) { mer = true; if (w.arena?.id === 'salon') w.setArena(null); w.setState(w.state, w.mine); } if (w.state?.phase === 'board') for (const p of w.people.values()) { const o = p.h.root; p.moves = []; o.visible = true; o.scale.setScalar(1); o.rotation.set(0, arrives.has(p.pid) ? o.rotation.y : 0, 0); if (!arrives.has(p.pid)) o.position.copy(w.rest(p)); } }
    if (nav) { nav.removeFromParent(); eau2.m.geometry.dispose(); eau2.m.material.dispose(); nav = null; }
  } });
  R.s.place = sien; R.s.t0 -= (DEBUT + deja) * 1000; musiqueScene('arrivee', deja);
}
