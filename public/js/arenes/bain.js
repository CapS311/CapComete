// Arène de Tous à la baille ! : obstacles dans une baignoire géante (décor : bain/salle.js et blender/bain.py ; barre d'avancée et titres : bain/ecran.js).
// Chaque joueur de cet écran a sa caméra : à plusieurs sur un ordinateur, l'image se partage. Les obstacles suivent l'heure du serveur (shared/bain.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { BAIN as B, BARRES, ETAPES, PAPIER, ROULEAU, bouee, brosse, gant, barre, papiers as rouleauxPapier, roule, sol } from '/shared/bain.js';
import { loadPack, uN } from '../brume/paquet.js';
import { pastille } from './bousculade.js';
import { sfx } from '../audio.js';
import { construire, matiereBulle, ANG, V } from './bain/salle.js';
import { ecran, etape } from './bain/ecran.js';

const PI = Math.PI, DEPART = -22.4, SOL = 2 * B.SAUT / B.G, SURVOL = 2.9, doux = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, base = (d) => 5.5 * Math.max(0, Math.min(1, (d - 94) / 22));
const VERT = new THREE.Color('#36e07c'), GRIS = new THREE.Color('#cfd6e6'), NOIR = new THREE.Color('#000000');
let pack = null, decor = null;
export const loadBain = async () => { pack ??= await loadPack('bain'); };
export const bainReady = () => !!pack;

export function buildBain(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), anneaux = new Map(), cams = new Map(), coquilles = new Map(), ondes = [], gerbe = [], at = V(); let x = null, age = 0, t = 0, temps = 0, image = -1, survol = 0, monde = null, chef = null, change = 0, pluie = 0;
  const ondeGeo = new THREE.TorusGeometry(1, 0.1, 10, 40).rotateX(PI / 2), onde = (px, py, pz, taille, c = '#ffffff') => { const m = new THREE.Mesh(ondeGeo, new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false })); m.position.set(px, py, pz); root.add(m); ondes.push({ m, t: 0, taille }); };
  const bulleGeo = new THREE.SphereGeometry(1.25, 28, 20), bulleMat = matiereBulle(D.uT);
  // Colonne d'eau qui tombe du grand robinet sur le gagnant.
  const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.8, 1, 24, 1, true).translate(0, -0.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: D.uT }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float t; varying vec2 u; void main(){ float s = sin(u.x * 44. + sin(u.y * 9. + t * 16.) * 1.2) * .5 + .5; gl_FragColor = vec4(mix(vec3(.10, .55, .80), vec3(.85, .97, 1.), s * .7), .16 + .3 * s * s); }' })); jet.position.set(0, 12, B.Z0 - 124.9); jet.visible = false; jet.renderOrder = 2; root.add(jet);

  function suivre(world, dt) { // une fois par image : reprend l'heure du serveur et la prolonge
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return;
    if (s !== x) { if (!x || s.t < x.t || Math.abs(s.t - t) > 0.4) t = s.t; x = s; age = 0; } else age += dt;
    if (x.t > 0) { t += dt; const vrai = x.t + Math.min(age, 0.12); t += (vrai - t) * Math.min(1, dt * 6); } if (survol > 0) survol -= dt; if (change > 0) change -= dt;
  }
  const locaux = () => (monde?.mine ? [...monde.mine].filter((pid) => x?.e.some((l) => l[0] === pid)) : []), info = (pid) => x?.e.find((l) => l[0] === pid);
  const proche = (z) => { const l = [...cams.values()].filter((c) => c.sert === image); return !l.length || l.some((c) => Math.abs(c.look.z - z) < 20); };
  const bruit = (n, z, pid) => { if (monde?.mine?.has(pid) || proche(z)) sfx(n); };
  const eclabousse = (px, py, pz, n, f = 1) => { for (let i = 0; i < n && gerbe.length < 260; i++) { const a = Math.random() * 6.28, r = Math.random() * 3.4 * f; gerbe.push({ x: px, y: py, z: pz, vx: Math.cos(a) * r, vy: (4 + Math.random() * 7) * f, vz: Math.sin(a) * r, s: 0.09 + Math.random() * 0.2, t: 1.1 }); } };
  const gouttes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: '#d8f6ff', roughness: 0.15 }), 260), m4 = new THREE.Matrix4(); gouttes.frustumCulled = false; gouttes.count = 0; root.add(gouttes);

  // Caméra d'un joueur : derrière lui, un peu au-dessus. Elle ne suit pas ses sauts.
  function suit(pid, dt) {
    const p = monde.people.get(pid), s = vus.get(pid); let c = cams.get(pid); if (!c) cams.set(pid, c = { eye: V(), look: V(), d: 0, x: 0, neuf: true }); if (!s || !p) return c;
    if (c.sert !== image) { c.sert = image; const d = B.Z0 - s.z, k = c.neuf ? 1 : 1 - Math.exp(-dt * (Math.abs(d - c.d) > 9 ? 4 : 7)); c.neuf = false; c.d += (Math.min(d, 121) - c.d) * k; c.x += (s.x * 0.72 - c.x) * k; const y = base(c.d + 1), z = B.Z0 - c.d; c.look.set(c.x, y + 0.9, z - 4.6); const ecart = 1.9 * doux((c.d - 30) / 4) * doux((52 - c.d) / 4); c.eye.set(c.x + ecart, y + 6.7, z + 10.4); /* le long du mur aux gants, elle s'écarte */ }
    return c;
  }
  function choisi(l) { // qui l'écran suit : son joueur, puis, une fois arrivé, le meilleur de ceux qui courent encore
    if (l.length === 1 && (info(l[0])?.[1] !== 2 || x.a.length === x.e.length)) { chef = null; change = 1.7; return l[0]; } if (l.length === 1 && change > 0) return l[0];
    const enCourse = x.e.filter((e) => e[1] !== 2); if (!enCourse.length) return x.a.at(-1); const tete = enCourse.reduce((a, b) => (b[5] > a[5] ? b : a)); if (chef === null || info(chef)?.[1] === 2 || tete[5] > (info(chef)?.[5] ?? 0) + 6) chef = tete[0]; return chef;
  }
  const scene = () => x && x.g >= 0; // arrivée finale : une seule image pour tout l'écran

  const arena = {
    id: 'bain', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 46, recul: 1.12, cam: [0, 7, B.Z0 - DEPART + 12], vise: [0, 0, B.Z0 - DEPART - 5],
    mood: { sun: '#fff0d6', sunI: 2.6, dir: [-12, 32, 15], sky: '#eafcff', ground: '#8fd6de', hemi: 1.9, env: 0.32, expo: 0.86, bloom: 0, fog: '#c5efe8', near: 85, far: 330, top: '#e9fff9', low: '#bfeee6' },
    reset(msg) {
      x = null; age = t = pluie = 0; image = -1; chef = null; change = 0; survol = msg?.stage === 'play' ? SURVOL : 0; vus.clear(); cams.clear(); jet.visible = false; gerbe.length = 0; hud.titre();
      for (const o of ondes.splice(0)) { root.remove(o.m); o.m.material.dispose(); } for (const m of [...anneaux.values()]) { root.remove(m); m.material.dispose(); } for (const b of coquilles.values()) root.remove(b); anneaux.clear(); coquilles.clear(); for (const g of D.bouees) g.userData.creux = g.userData.v = 0;
    },
    quitte() { hud.fin(); arena.reset(); },
    appui(p) { const s = vus.get(p.pid), e = info(p.pid); if (s && e && e[1] === 0 && e[6] && x.t > 0 && x.g < 0 && !p.stun && s.elan === null) { s.elan = 0; s.pied = s.y; s.saut = 0; } }, // le saut part à l'appui, le serveur confirme ensuite
    place(p, dt, o, world) {
      suivre(world, dt); if (!x || !p.goal) return { speed: 0 }; const e = info(p.pid); if (!e) return { speed: 0 }; let s = vus.get(p.pid); const neuf = !s; if (!s) vus.set(p.pid, s = { x: p.goal.x, y: p.goal.y, z: p.goal.z, etat: 0, saut: null, elan: null, pied: 0, v: 0 });
      if (e[1] === 0 && s.etat === 1 || neuf) { s.x = p.goal.x; s.y = p.goal.y; s.z = p.goal.z; } s.etat = e[1]; if (s.etat === 1) { o.visible = false; s.saut = s.elan = null; return { speed: 0 }; } o.visible = true;
      const k = 1 - Math.exp(-dt * 21), px = s.x, pz = s.z; s.x += (p.goal.x - s.x) * k; s.z += (p.goal.z - s.z) * k; s.y += (p.goal.y - s.y) * (1 - Math.exp(-dt * 28)); let y = s.y;
      if (s.elan !== null) { s.elan += dt; const h = s.pied + B.SAUT * s.elan - B.G * s.elan * s.elan / 2; if (h > y) y = h; else if (s.elan > 0.3) s.elan = null; } if (s.saut !== null && (s.saut += dt) > SOL) s.saut = null; if (e[6] && s.elan === null && s.saut > 0.25) s.saut = null;
      s.v += (Math.hypot(s.x - px, s.z - pz) / Math.max(dt, 0.001) - s.v) * Math.min(1, dt * 15); o.position.set(s.x, y, s.z); o.scale.setScalar(1); if (Math.abs(o.rotation.x) + Math.abs(o.rotation.z) > 0) o.rotation.x = o.rotation.z = 0;
      const pose = s.etat === 2 && s.v < 0.6; if (pose) p.cheer = true; const danse = scene() && x.m === p.pid;
      return { air: !e[6] && s.etat === 0 && s.saut === null && s.elan === null, saut: s.saut !== null ? s.saut / SOL : s.elan !== null ? Math.min(1, s.elan / SOL) : null, face: danse && pose ? temps * 3.2 % (2 * PI) : p.ang, speed: x.t === 0 ? 0 : s.v };
    },
    fx([kind, fx, fz, a, b], world) {
      const p = world.people.get(a), mien = world.mine?.has(a), s = vus.get(a), nom = p?.name ?? '', c = COLORS[p?.color ?? 0], y = s?.y ?? 0; const secoue = (k) => { if (mien) world.shake = Math.max(world.shake, k); };
      if (kind === 'bond') { if (s) { s.saut = s.elan ?? 0; } bruit('hop', fz, a); }
      else if (kind === 'boing') { const g = D.bouees[b]; if (g) g.userData.v = -5.5; if (s) s.saut = s.elan = null; bruit('rebond', fz, a); }
      else if (kind === 'plouf') { onde(fx, B.EAU + 0.12, fz, 2.6); onde(fx, B.EAU + 0.14, fz, 1.4); eclabousse(fx, B.EAU, fz, 26, 1.15); secoue(0.3); return true; } // le son part déjà avec son nom
      else if (kind === 'revient') { bruit('pose', fz, a); }
      else if (kind === 'frappe') { if (p) p.coup = 0.3; bruit('coup', fz, a); const v = vus.get(b); if (v) { world.burst(at.set(v.x, v.y + 1, v.z).clone(), '#ffd23f', 9, 0.7); bruit('ko', fz, a); if (world.mine?.has(b)) world.shake = Math.max(world.shake, 0.3); } }
      else if (kind === 'gant' || kind === 'brosse') { world.burst(at.set(fx, y + 1, fz).clone(), '#ffffff', 9, 0.8); world.burst(at.clone(), '#ffd23f', 7, 0.8); onde(fx, y + 0.9, fz, 1.5, '#ffe27a'); bruit(kind === 'gant' ? 'choc' : 'cogne', fz, a); secoue(0.45); if (p) p.squash = 0.35; if (s) s.saut = s.elan = null; }
      else if (kind === 'papier') { world.burst(at.set(fx, y + 0.8, fz).clone(), '#ffffff', 12, 0.6); bruit('choc', fz, a); secoue(0.3); if (p) p.squash = 0.35; if (s) s.saut = s.elan = null; }
      else if (kind === 'point') { world.burst(at.set(fx, y + 1.4, fz).clone(), '#36e07c', 16, 0.8); if (mien) { sfx('annonce'); if (world.panel !== 'essai') hud.titre(`Point de passage ${b}`, 'Tu repartiras d’ici', 1.3); } }
      else if (kind === 'arrive') { world.burst(at.set(fx, y + 1.5, fz).clone(), c, 26, 1); world.burst(at.clone(), '#ffd23f', 18, 1); sfx(b === 1 ? 'or' : 'pris'); if (world.panel !== 'essai') { if (mien) hud.titre(b === 1 ? 'Premier !' : `${b}e !`, '', 1.7); else world.note?.(b === 1 ? `${nom} arrive en premier !` : `${nom} est arrivé·e`, c); if (b === 1 && x && !mien) hud.titre('Vite !', `Plus que ${B.RESTE} secondes`, 1.8); } }
      else if (kind === 'terminus') sfx('comet'); else return false;
      return true;
    },
    // Ce que montre l'écran quand une seule image suffit.
    film() {
      if (!x || !monde) return null;
      if (survol > 0) { const k = doux(1 - Math.max(0, survol - 0.25) / (SURVOL - 0.25)), d = 122 - (122 - DEPART) * k, cx = Math.sin(k * PI) * 5.5, y = base(d); return fixe(cx, y + 8.5 - 1.8 * k, B.Z0 - d + 13.5 - 3.1 * k, 0, y + 1.6 - 0.7 * k, B.Z0 - d - 4.6); }
      if (scene()) { const s = vus.get(x.m), k = doux(x.g / B.FIN + age * 0.1); if (x.a.length) return fixe(Math.sin(temps * 0.35) * 2.2, 10.4 - k * 0.6, B.Z0 - 124.9 + 12.6 - k * 2.6, 0, 8.6, B.Z0 - 124.9); if (s) return fixe(s.x + 2.5, s.y + 3.6, s.z + 7, s.x, s.y + 1.2, s.z); }
      const l = locaux(), v = vues(l); if (v) return null; const c = suit(choisi(l), monde.dt ?? 0.016); return { eye: c.eye, look: c.look, fov: 46 };
    },
    // À plusieurs sur le même écran : une image par joueur.
    vues() { if (!x || survol > 0 || scene()) return null; return vues(locaux())?.map((pid) => { const c = suit(pid, monde.dt ?? 0.016); return { eye: c.eye, look: c.look, c: COLORS[monde.people.get(pid)?.color ?? 0] }; }); },
    update(_, dt, people, world) {
      world.dt = dt; suivre(world, dt); uN.value = 0; D.anime(temps, dt); hud.passe(dt); if (!x) return;
      hud.piste(world.panel !== 'essai' && !scene() && survol <= 0, x.e.map((e) => [e[0], COLORS[people.get(e[0])?.color ?? 0], e[1] === 2 ? B.LIGNE : e[5], world.mine?.has(e[0])]));
      // Obstacles
      D.barres.forEach((g, i) => { const b = BARRES[i]; g.position.x = b.x + barre(b.r, t); g.position.y = Math.sin(t * 1.5 + i * 2) * 0.03; });
      D.bouees.forEach((g, i) => { const [bx, by] = bouee(i, t), u = g.userData; u.v += (-u.creux * 190 - u.v * 9) * dt; u.creux += u.v * dt; g.position.x = bx; g.position.y = by + u.creux; g.scale.y = 1 + u.creux * 0.5; });
      D.gants.forEach(({ bras, poing }, i) => { const g = gant(i, t), px = -2.35 + doux(g.e) * 3.45 + g.f * (g.e ? 0 : 0.28 + Math.sin(temps * 62 + i) * 0.07); poing.position.x = px; bras.scale.x = Math.max(0.02, px + 1.5); bras.position.x = -2.3; bras.visible = px > -1.4; });
      D.rouleaux.forEach((r, j) => { if (x.t > 0) r.rotation.z -= roule(j, t) / ROULEAU.R * dt; });
      D.brosses.forEach((b, k) => { b.rotation.y = brosse(t) + k * PI; });
      const l = rouleauxPapier(t, x.e.length); D.papiers.forEach((g, i) => { const o = l[i]; g.visible = !!o; if (!o) return; const fond = Math.min(1, (o.d - PAPIER.BAS) / 1.2 + 0.05); g.position.set(o.x, base(o.d) + PAPIER.R * 1.02 + o.h, B.Z0 - o.d); g.rotation.x = -o.d / PAPIER.R; g.scale.setScalar(Math.max(0.05, fond)); if (fond < 0.6 && Math.random() < dt * 30) world.burst(at.set(o.x + (Math.random() - 0.5) * 2.6, 0.7, B.Z0 - o.d).clone(), '#ffffff', 2, 0.4); });
      const pris = Math.max(0, ...(locaux().length ? locaux().map((pid) => info(pid)[2]) : x.e.map((e) => e[2]))); D.lampes.forEach((duo, i) => duo.forEach((m) => { const on = pris > i ? 1 : 0; m.userData.k = (m.userData.k ?? 0) + (on - (m.userData.k ?? 0)) * Math.min(1, dt * 8); m.material.color.copy(GRIS).lerp(VERT, m.userData.k); m.material.emissive.copy(NOIR).lerp(VERT, m.userData.k * 0.55); m.scale.setScalar(1 + Math.sin(m.userData.k * PI) * 0.5); }));
      // Anneau de couleur au sol (il se remplit quand on peut de nouveau pousser) et bulle de retour.
      for (const [pid, p] of people) {
        const s = vus.get(pid), e = info(pid); let a = anneaux.get(pid); if (!s || !e) { if (a) a.visible = false; continue; } if (!a) { a = pastille(COLORS[p.color]); a.material.uniforms.bord.value = 0.75; root.add(a); anneaux.set(pid, a); }
        const d = B.Z0 - s.z, g = e[1] === 1 ? null : sol(s.x, d, t); a.visible = !!g && s.y > g.y - 0.5 && !(e[1] === 2 && s.y > 6); if (a.visible) { a.position.set(s.x, g.y + (g.sorte === 'bouee' ? 0.12 : 0.09), s.z); a.rotation.x = d > 94 && d < 116 ? ANG : 0; a.scale.setScalar(Math.max(0.45, 0.9 - (s.y - g.y) * 0.12)); a.material.uniforms.full.value = 1 - e[3]; a.material.uniforms.mine.value = world.mine?.has(pid) ? 1 : 0; }
        let b = coquilles.get(pid); const on = e[1] === 0 && e[4] && !e[6]; if (on && !b) { b = new THREE.Mesh(bulleGeo, bulleMat); b.renderOrder = 4; b.userData.partage = true; root.add(b); coquilles.set(pid, b); } if (b) { if (b.visible && !on && e[1] === 0) world.burst(at.set(s.x, s.y + 0.9, s.z).clone(), '#d8f6ff', 10, 0.6); b.visible = !!on; b.position.set(s.x, s.y + 0.85, s.z); }
      }
      // Victoire : le robinet coule, des bulles et des confettis partout.
      if (scene() && x.a.length) { const k = Math.min(1, (x.g + age) / 0.45); jet.visible = true; jet.scale.set(1, 0.01 + 3.5 * k, 1); if (k >= 1 && (pluie -= dt) <= 0) { pluie = 0.05; eclabousse(0, 8.4, B.Z0 - 124.9, 3, 0.55); at.set((Math.random() - 0.5) * 11, 11 + Math.random() * 3, B.Z0 - 123 - Math.random() * 3); world.burst(at.clone(), ['#ffd23f', '#ff6f61', '#6cc6ff', '#7be0a4', '#ff9fc0'][Math.floor(Math.random() * 5)], 2, 0.5); } }
      for (let i = ondes.length - 1; i >= 0; i--) { const o = ondes[i]; o.t += dt / 0.6; if (o.t >= 1) { root.remove(o.m); o.m.material.dispose(); ondes.splice(i, 1); continue; } o.m.scale.setScalar(0.2 + o.taille * (1 - (1 - o.t) ** 2)); o.m.material.opacity = (1 - o.t) * 0.9; }
      gouttes.count = 0; for (let i = gerbe.length - 1; i >= 0; i--) { const b = gerbe[i]; if ((b.t -= dt) <= 0 || b.y < B.EAU - 0.2) { gerbe.splice(i, 1); continue; } b.vy -= 19 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const q = b.s * Math.min(1, b.t * 4); gouttes.setMatrixAt(gouttes.count++, m4.makeScale(q, q, q).setPosition(b.x, b.y, b.z)); } gouttes.instanceMatrix.needsUpdate = true;
    },
    // Texte sous le chrono.
    info() { if (!x) return ''; const l = locaux(), e = l.length === 1 ? info(l[0]) : null; return e && e[1] !== 2 ? `Obstacle ${etape(e[5])} sur ${ETAPES.length}${x.a.length ? ` · arrivés : ${x.a.length}` : ''}` : `Arrivés : ${x.a.length} sur ${x.e.length}`; },
  };
  const vues = (l) => (l.length > 1 ? l : null), film = { eye: V(), look: V(), fov: 46 }, fixe = (ex, ey, ez, lx, ly, lz) => { film.eye.set(ex, ey, ez); film.look.set(lx, ly, lz); return film; };
  decor.vide = arena.reset; return arena;
}
