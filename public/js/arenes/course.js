// Arène de Sprint final : on jaillit du grille-pain, on court sur des gaufrettes et on plonge dans le gâteau (décor : course/decor.js et blender/course.py ; barre et titres : course/ecran.js ; sons : course/sons.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { COURSE as C, couloirs, piste as objets, zDe } from '/shared/course.js';
import { loadPack, uN } from '../brume/paquet.js';
import { pastille } from './bousculade.js';
import { sfx } from '../audio.js';
import { construire, GATEAU, GRILLE, V } from './course/decor.js';
import { ecran } from './course/ecran.js';
import { son } from './course/sons.js';

const PI = Math.PI, P = C.PLONGEON, DING = 2.7, VOL = 0.95, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); };
const bordGateau = (z) => GATEAU - Math.sqrt(8.3 ** 2 - z * z); // face avant du premier étage
// Places sur le gâteau pendant la scène de victoire : [angle, rayon, hauteur], du premier au dernier.
const PLACES = [[0, 1.3, 8.33], [-0.62, 4.55, 6.03], [0.62, 4.55, 6.03], [-0.2, 7, 3.33], [0.2, 7, 3.33], [-0.55, 7, 3.33], [0.55, 7, 3.33], [0.88, 7, 3.33]];
const MIETTES = ['#ffd384', '#f3b26a', '#e9a55a'], CREME = ['#fffaf0', '#fff1d6'], FETE = ['#ff5470', '#ffd93b', '#7fe0c0', '#6cc6ff', '#a98bf0'];
let pack = null, decor = null;
export const loadCourse = async () => { pack ??= await loadPack('course'); };
export const courseReady = () => !!pack;

export function buildCourse(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), anneaux = new Map(), chapeaux = new Map(), bouts = [], at = V(), un = V(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), m4 = new THREE.Matrix4(), ton = new THREE.Color();
  let x = null, age = 0, temps = 0, image = -1, monde = null, arrivee = -1, graine = null, liste = [], fin = -1, ordre = [], cx = 0, ecart = 0, dernierCx = null, ligne = false, dingue = false, joie = 0;

  const info = (pid) => x?.e.find((l) => l[0] === pid), locaux = () => (monde?.mine && x ? [...monde.mine].filter((pid) => info(pid)) : []), mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai';
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.12, haut = 3.5, vx = 0 } = {}) => { for (let i = 0; i < n && bouts.length < 300; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3 * force; bouts.push({ x: px, y: py, z: pz, vx: vx + Math.cos(a) * f, vy: (0.4 + Math.random()) * haut, vz: Math.sin(a) * f, r: Math.random() * 6, w: 4 + Math.random() * 9, s: taille * (0.5 + Math.random()), t: 0.9, c: cs[Math.floor(Math.random() * cs.length)] }); } };

  function suivre(world, dt) { // une fois par image : reprend l'heure du serveur et la prolonge
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return;
    if (s !== x) { x = s; age = 0; } else age += dt;
    if (graine !== `${x.s}/${x.e.length}`) { graine = `${x.s}/${x.e.length}`; liste = objets(x.s, x.e.length); D.piste(x.e.length); }
    if (arrivee >= 0) arrivee = x.t > 0 || arrivee > C.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    if (x.g >= 0) { if (fin < 0) { fin = 0; ordre = [...x.a, ...x.e.map((l) => l[0]).filter((p) => !x.a.includes(p)).sort((a, b) => (world.people.get(b)?.goal?.x ?? 0) - (world.people.get(a)?.goal?.x ?? 0))]; } fin += dt; }
  }
  // Fin de course de chacun : trois pas, un bond, et le gâteau.
  const entre = (s, dt) => {
    s.e += dt; const z = borne(s.ze, -5.2, 5.2), mur = bordGateau(z) - 0.2, x0 = C.L + 2.4, t1 = 0.32, t2 = t1 + 0.5; if (s.e < t1) { s.x += (x0 - s.x) * borne(s.e / t1); s.y *= 1 - s.e / t1; return { speed: 8, tilt: s.tilt = s.tilt * (1 - s.e / t1) }; }
    const k = (s.e - t1) / (t2 - t1); if (k < 1) { s.x = x0 + (mur - x0) * k; s.y = 1.9 * k + Math.sin(k * PI) * 1.5; s.z = s.ze + (z - s.ze) * k; s.tilt = 1.45 * doux(k * 2.2); return { speed: 0, air: true, tilt: s.tilt }; }
    if (!s.dedans) { s.dedans = true; jette(mur - 0.2, 2.1, z, 34, CREME, { force: 1.3, taille: 0.3, haut: 5, vx: -3 }); son('creme'); if (mien(s.pid)) monde.shake = Math.max(monde.shake, 0.35); const t = D.taches[x.a.indexOf(s.pid)]; if (t) { t.visible = true; t.position.set(mur + 0.16, 2, z); t.rotation.y = Math.asin(z / 8.3); t.userData.t = 0; } }
    return null;
  };
  const chapeau = (p) => { if (chapeaux.has(p.pid) || !p.h.membres?.head) return; const m = new THREE.Mesh(D.geo('creme'), D.matiere('creme')); m.position.set(0, p.h.casque ? 0.44 : 0.36, 0); m.scale.setScalar(1.08); m.userData.partage = true; m.castShadow = true; p.h.membres.head.add(m); chapeaux.set(p.pid, m); };
  const vide = () => { for (const a of anneaux.values()) { root.remove(a); a.material.dispose(); } anneaux.clear(); for (const m of chapeaux.values()) m.removeFromParent(); chapeaux.clear(); for (const t of [...D.taches, ...D.tartines]) t.visible = false; vus.clear(); bouts.length = 0; };

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 40 }, plan = (ex, ey, ez, lx, ly, lz) => { film.eye.set(ex, ey, ez); film.look.set(lx, ly, lz); return film; };
  const course = (W) => { const d = 15.2 + W * 0.65 + ecart; return [cx - 1.5, 6.6 + ecart * 0.42 + W * 0.12, d, cx + 0.6, 1.5, -1.2]; };
  function cadre(dt) { // garde à l'image ses joueurs, avec un œil sur la tête de course
    const X = (pid) => vus.get(pid)?.x ?? 0, l = locaux().filter((pid) => !info(pid)[2] || vus.get(pid)?.e < 1.7), reste = x.e.filter((e) => !e[2]), tous = (l.length || !reste.length ? x.e : reste).map((e) => Math.min(X(e[0]), C.L + 3)), tete = Math.max(...tous), miens = l.map((pid) => Math.min(X(pid), C.L + 3)); let a = tete, b = tete;
    if (miens.length) { a = Math.min(...miens); b = Math.max(...miens); if (miens.length === 1) { const d = tous.filter((v) => Math.abs(v - a) < 11); a = Math.min(...d); b = Math.max(...d); } } else a = Math.min(...tous.filter((v) => tete - v < 11));
    const milieu = miens.length === 1 ? miens[0] + borne((a + b) / 2 - miens[0], -3, 4) : (a + b) / 2, large = borne((b - a - 9) * 0.72, 0, 30), k = dernierCx === null ? 1 : 1 - Math.exp(-dt * 5), but = Math.min(milieu + 1.6, C.L + 2.5); cx += (but - cx) * k; ecart += (large - ecart) * (dernierCx === null ? 1 : 1 - Math.exp(-dt * 2.5)); dernierCx = cx;
  }

  const arena = {
    id: 'course', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 40, recul: 1.2, cam: [0, 8, 20], vise: [0, 1, 0],
    mood: { sun: '#fff0d6', sunI: 2.7, dir: [-14, 30, 16], sky: '#eaf6ff', ground: '#ffd9cf', hemi: 1.9, env: 0.3, expo: 0.84, bloom: 0, fog: '#d3efff', near: 70, far: 260, top: '#4fb0ff', low: '#dff5ff' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; age = 0; image = -1; graine = null; fin = -1; ordre = []; cx = ecart = 0; dernierCx = null; ligne = dingue = false; joie = 0; arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.plonge(0); uN.value = 0; },
    quitte(world) { vide(); hud.fin(); for (const p of (world ?? monde)?.people.values() ?? []) { const r = p.h.root.rotation; r.set(0, r.y, 0); r.order = 'XYZ'; } },
    appui(p) { const s = vus.get(p.pid), e = info(p.pid); if (!s || !e || e[2] || e[3] >= 0 || x.t <= 0) return; s.elan = 0.12; jette(s.x - 0.25, 0.1, s.z, 2, MIETTES, { force: 0.5, taille: 0.1, haut: 2, vx: -2.5 }); son('pas'); },
    place(p, dt, o, world) {
      suivre(world, dt); if (!x || !p.goal) return { speed: 0 }; const e = info(p.pid); if (!e) return { speed: 0 }; o.rotation.order = 'YXZ';
      let s = vus.get(p.pid); if (!s) vus.set(p.pid, s = { pid: p.pid, x: p.goal.x, y: 0, z: p.goal.z, tilt: 0, e: 0, ze: p.goal.z, elan: 0, colle: false, pas: 0 });
      const mets = (r, face = PI / 2) => { o.visible = true; o.scale.setScalar(1); o.position.set(s.x, s.y, s.z); o.rotation.x = r.tilt ?? 0; o.rotation.z = 0; return { air: !!r.air, speed: r.speed ?? 0, face, saut: r.saut ?? null }; };
      if (fin >= 0 && fin > 0.35) { // sur le gâteau
        const i = Math.max(0, ordre.indexOf(p.pid)), [a, r, h] = PLACES[Math.min(i, 7)], t = fin - 0.45 - (i ? 0.35 + i * 0.14 : 0); if (t < 0) { o.visible = false; return { speed: 0 }; }
        const k = borne(t / 0.62), y = h - 2.1 + 2.1 * Math.min(1, k * 2.4) + Math.sin(k * PI) * (i ? 1.5 : 3.2); if (!s.sorti) { s.sorti = true; chapeau(p); jette(GATEAU + Math.sin(a) * r, h + 0.2, Math.cos(a) * r, i ? 16 : 34, CREME, { force: 1.1, taille: 0.26, haut: 6 }); son('sort'); if (!i) sfx('or'); }
        s.x = GATEAU + Math.sin(a) * r; s.z = Math.cos(a) * r; s.y = k < 1 ? y : h; p.cheer = k >= 1 && i === 0; return mets({ air: k < 1, tilt: 0 }, i === 0 && k < 1 ? k * PI * 4 : a * 0.6);
      }
      if (arrivee >= 0) { // éjecté du grille-pain
        const t = arrivee - DING - ((p.pid * 7) % 5) * 0.03, k = t / VOL; s.z = p.goal.z; const tr = D.tartines[x.e.findIndex((l) => l[0] === p.pid)]; if (t < 0) { o.visible = false; if (tr) { tr.visible = true; tr.position.set(GRILLE, 0.95 + (arrivee > 1.5 ? Math.sin(temps * 70 + p.pid) * 0.03 : 0), s.z); tr.rotation.z = 0; } return { speed: 0 }; }
        if (tr) { const u = Math.min(1.5, t / 0.8); tr.visible = u < 1.45; tr.position.set(GRILLE - u * 5, 1.4 + 13 * u - 14.5 * u * u, s.z); tr.rotation.z = u * 7; }
        if (k < 1) { s.x = GRILLE * (1 - k); s.y = 1.1 * (1 - k) + Math.sin(k * PI) * 4.6; return mets({ air: true, tilt: k * 2 * PI }); } if (!s.pose) { s.pose = true; p.squash = 0.35; jette(0, 0.1, s.z, 8, MIETTES, { force: 0.8 }); sfx('pose'); } s.x = p.goal.x; s.y = 0; return mets({});
      }
      if (e[2] === 1) { s.dedans ??= false; const r = entre(s, dt); if (!r) { o.visible = false; return { speed: 0 }; } return mets(r); }
      const k = 1 - Math.exp(-dt * 20), av = x.t > 0 && x.g < 0 ? e[1] * Math.min(age, 0.1) : 0; s.x += (p.goal.x + av - s.x) * k; s.z += (p.goal.z - s.z) * k; s.ze = s.z; s.elan = Math.max(0, s.elan - dt);
      if (e[3] >= 0) { // plongeon, glissade, puis il se relève
        const t = e[3] + age, l = doux((P.SOL - t) / 0.35), u = borne(t / P.VOL); s.tilt = 1.5 * Math.min(doux(t / 0.16), l); s.y = Math.sin(u * PI) * 0.7 + 0.24 * Math.min(1, t / P.VOL) * l; if (t > P.VOL && e[1] > 2 && Math.random() < dt * 40) jette(s.x + 1, 0.12, s.z, 2, ['#ffb3cf', '#fffaf0'], { force: 0.9, haut: 2.5, vx: 2 }); const r = mets({ air: t < P.SOL - 0.3, tilt: s.tilt }); o.position.x -= 0.75 * s.tilt / 1.5; return r;
      }
      s.tilt *= Math.exp(-dt * 14); s.y *= Math.exp(-dt * 14); const colle = !!(e[4] & 2), turbo = !!(e[4] & 1);
      if (colle && !s.colle) { jette(s.x, 0.12, s.z, 10, ['#d9731a', '#f39a2e'], { force: 0.7, taille: 0.16 }); if (mien(p.pid)) son('colle'); } s.colle = colle;
      if (turbo && Math.random() < dt * 45) jette(s.x - 0.4, 0.4 + Math.random(), s.z, 1, FETE, { force: 0.4, taille: 0.13, haut: 1.6, vx: -4 });
      if (e[1] > 3 && (s.pas -= dt * e[1]) < 0) { s.pas = 1.7; jette(s.x - 0.2, 0.08, s.z, 1, MIETTES, { force: 0.4, taille: 0.09, haut: 2, vx: -2 }); }
      return mets({ speed: x.t > 0 ? Math.max(e[1] * (colle ? 0.75 : 1), s.elan > 0 ? 2.5 : 0) : 0, tilt: s.tilt + (turbo ? 0.12 : 0) }, PI / 2 - borne((p.goal.z - s.z) * 1.6, -0.6, 0.6));
    },
    fx([kind, fx, fz, a, b], world) {
      const p = world.people.get(a), s = vus.get(a), moi = mien(a), c = COLORS[p?.color ?? 0], nom = p?.name ?? '';
      if (kind === 'petille') { jette(fx, 0.8, fz, 14, FETE, { force: 1, taille: 0.15, haut: 4 }); if (moi) son('petille'); }
      else if (kind === 'couloir') { if (moi) sfx('move'); }
      else if (kind === 'epaule') { if (moi) { son('epaule'); world.shake = Math.max(world.shake, 0.12); } if (p) p.squash = 0.2; jette(fx, 1, fz + b * 0.6, 5, ['#ffffff', '#ffd93b'], { taille: 0.1 }); }
      else if (kind === 'plonge') { if (moi) { son('glisse'); } if (s) jette(s.x, 0.2, s.z, 6, MIETTES, { force: 0.8 }); }
      else if (kind === 'arrive') { if (s) { s.e = 0; s.dedans = false; } world.burst(at.set(C.L, 1.5, fz).clone(), c, 22, 1); sfx(b === 1 ? 'or' : 'pris'); if (vraie()) { if (moi) hud.titre(b === 1 ? 'Premier !' : `${b}e !`, '', 1.5); else if (b === 1) world.note?.(`${nom} arrive en premier !`, c); } }
      else if (kind === 'gateau') { hud.plonge(0); } else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const W = couloirs(x.e.length) * C.PAS / 2;
      if (fin >= 0) { const k = doux((fin - 0.1) / 0.9), u = 1 - k, c = course(W), l = Math.sin(fin * 0.45) * 1.5, wide = Math.max(1, 1.5 / monde.camera.aspect); return plan(c[0] * u + (GATEAU - 1 + l) * k, c[1] * u + 9.2 * k, c[2] * u + (21.5 - fin * 0.5) * wide * k, c[3] * u + GATEAU * k, c[4] * u + 5.9 * k, c[5] * u); }
      if (arrivee >= 0) { // du gâteau au grille-pain, puis derrière la ligne de départ
        const a = doux(arrivee / 1.9), g = GATEAU - 3 + (GRILLE + 1.6 - GATEAU + 3) * a, p = Math.sin(a * PI), b = doux((arrivee - DING - 0.15) / 1.5), c = course(W), z1 = W + 8.5 + p * 5 + (1 - a) * 9, m = (u, v) => u + (v - u) * b; return plan(m(g + 2.5, c[0]), m(4.4 + p * 3 + (1 - a) * 3.5, c[1]), m(z1, c[2]), m(g, c[3]), m(1.9 + (1 - a) * 2.6, c[4]), m(0, c[5])); }
      return plan(...course(W));
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; if (fin < 0) cadre(dt); joie += ((fin >= 0 || x.a.length ? 1 : x.t > 0 ? 0.3 : 0.1) - joie) * Math.min(1, dt * 3); D.anime(temps, dt, fin >= 0 ? GATEAU - 8 : arrivee >= 0 && arrivee < 1.6 ? C.L * (1 - doux(arrivee / 1.9)) : cx, joie);
      if (arrivee < 0 && x.t === 0) for (const t of D.tartines) t.visible = false;
      // Grille-pain : le levier descend, puis « ding ».
      D.levier.position.y = arrivee >= 0 && arrivee < DING ? 0.75 : D.levier.position.y + (1.75 - D.levier.position.y) * Math.min(1, dt * 16); if (arrivee >= 1.8 && !ligne) { ligne = true; son('ressort'); } if (arrivee >= DING && !dingue) { dingue = true; son('ding'); world.shake = Math.max(world.shake, 0.3); jette(GRILLE, 2.4, 0, 26, MIETTES, { force: 1.6, taille: 0.16, haut: 6 }); }
      // Objets de la piste
      let nc = 0, nb = 0; const n = x.e.length; liste.forEach((o, i) => { const z = zDe(o.c, n); if (!o.k) { if (nc < 60) D.caramels.setMatrixAt(nc++, m4.compose(at.set(o.x, 0.012, z), q.identity(), un.set(1, 1, 0.94))); } else if (nb < 40 && !x.b.includes(i)) D.bonbons.setMatrixAt(nb++, m4.compose(at.set(o.x, 0.75 + Math.sin(temps * 3 + i) * 0.12, z), q.setFromEuler(e3.set(0.35, temps * 2.2 + i, 0.3)), un.setScalar(1.15))); });
      D.caramels.count = nc; D.bonbons.count = nb; D.caramels.instanceMatrix.needsUpdate = D.bonbons.instanceMatrix.needsUpdate = true;
      for (const t of D.taches) if (t.visible) { t.userData.t += dt; t.scale.setScalar(0.95 * Math.min(1, 0.3 + t.userData.t * 7)); }
      // Anneau de couleur au sol
      for (const [pid, p] of people) { const s = vus.get(pid), e = info(pid); let a = anneaux.get(pid); if (!s || !e) { if (a) a.visible = false; continue; } if (!a) { a = pastille(COLORS[p.color]); a.material.uniforms.bord.value = 0.75; root.add(a); anneaux.set(pid, a); } a.visible = p.h.root.visible && (fin > 0.35 || !e[2]) && !(arrivee >= 0 && !s.pose); const sol = fin > 0.35 ? PLACES[Math.min(7, Math.max(0, ordre.indexOf(pid)))][2] + 0.06 : 0.1; a.position.set(s.x, sol, s.z); a.scale.setScalar(Math.max(0.4, 0.86 - (s.y - sol) * 0.12)); a.material.uniforms.mine.value = mien(pid) ? 1 : 0; }
      // Barre d'avancée, dernière ligne droite, signal du plongeon
      const l = locaux(), course1 = vraie() && x.t > 0 && fin < 0; hud.piste(course1, x.e.map((e) => [e[0], COLORS[people.get(e[0])?.color ?? 0], vus.get(e[0])?.x ?? 0, mien(e[0])]));
      let sig = 0; for (const pid of l) { const e = info(pid), d = C.L - (vus.get(pid)?.x ?? 0); if (e[2] || e[3] >= 0 || fin >= 0 || x.t <= 0) continue; if (d < C.ZONE + 0.4) sig = 2; else if (d < C.FINALE && sig < 2) sig = 1; } hud.plonge(sig);
      // Victoire : confettis en sucre.
      if (fin > 0.9 && Math.random() < dt * 22) jette(GATEAU + (Math.random() - 0.5) * 16, 13, 2 + Math.random() * 5, 3, FETE, { force: 0.5, taille: 0.2, haut: 1 });
      let nm = 0; for (let i = bouts.length - 1; i >= 0; i--) { const b = bouts[i]; if ((b.t -= dt * (fin >= 0 ? 0.45 : 1)) <= 0) { bouts.splice(i, 1); continue; } b.vy -= 17 * dt * (fin >= 0 ? 0.5 : 1); b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.r += b.w * dt; if (b.y < 0.05 && b.x < C.L + 5) { b.y = 0.05; b.vy = Math.abs(b.vy) * 0.35; b.vx *= 0.6; b.vz *= 0.6; } D.miettes.setMatrixAt(nm, m4.compose(at.set(b.x, b.y, b.z), q.setFromEuler(e3.set(b.r, b.r * 0.7, b.r * 0.4)), un.setScalar(b.s * Math.min(1, b.t * 4)))); D.miettes.setColorAt(nm++, ton.set(b.c)); }
      D.miettes.count = nm; D.miettes.instanceMatrix.needsUpdate = true; D.miettes.instanceColor.needsUpdate = true;
    },
    // Texte sous le chrono.
    info() { if (!x || fin >= 0) return ''; const l = locaux(), e = l.length === 1 ? info(l[0]) : null; if (x.t <= 0) return 'Martèle pour courir !'; if (!e || e[2]) return `Arrivés : ${x.a.length} sur ${x.e.length}`; if (e[4] & 2) return 'Du caramel ! Martèle plus fort'; if (e[4] & 1) return 'Ça pétille !'; const X = (pid) => vus.get(pid)?.x ?? 0, rang = 1 + x.e.filter((o) => o[2] || X(o[0]) > X(e[0]) + 0.05).length; return `${rang === 1 ? '1er' : `${rang}e`} sur ${x.e.length}${e[4] & 4 ? ' · à l’abri du vent, tu files !' : ''}`; },
    get arrive() { return arrivee >= 0; },
  };
  decor.vide = vide; return arena;
}
