// Arène de Chasse aux lucioles : une feuille de nénuphar géante sur un étang, deux lanternes, des lucioles et des grenouilles gourmandes (décor : lucioles/decor.js et blender/lucioles.py ; titres : lucioles/ecran.js ; sons : lucioles/sons.js).
import * as THREE from 'three';
import { TEAM_COLORS } from '/shared/content.js';
import { GRENOUILLES as G, LUCIOLES as C } from '/shared/lucioles.js';
import { loadPack, uN } from '../brume/paquet.js';
import { sfx } from '../audio.js';
import { alea, construire, V } from './lucioles/decor.js';
import { ecran } from './lucioles/ecran.js';
import { son } from './lucioles/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); }, suit = (k, dt) => 1 - Math.exp(-k * dt), virage = (a, b) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
const OR = ['#fff27a', '#ffe48a', '#ffb52e'], EAUX = ['#ffffff', '#bff4f0', '#7fe0e0'], FETE = ['#ff6f61', '#ffd93b', '#2fc4b8', '#6cc6ff', '#ff8fc0'], NOMS = ['Orange', 'Turquoise'];
const CAM = [0, 15, 18.6], VISE = [0, 0, 0.6], ECLOT = 2.6, COUP = 0.34, TIRE = G.VISE + G.FIXE;
let pack = null, decor = null;
export const loadLucioles = async () => { pack ??= await loadPack('lucioles'); };
export const luciolesReady = () => !!pack;

export function buildLucioles(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), vol = new Map(), bouts = [], jets = [], at = V(), un = V(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), m4 = new THREE.Matrix4(), ton = new THREE.Color();
  let x = null, age = 0, temps = 0, image = -1, monde = null, arrivee = -1, fin = -1, gagne = -1, joie = 0, ouvre = 1, bat = 0, eclos = false, sifflet = false, montre = [0, 0], perdus = null, lape = 0;

  const locaux = () => (monde?.mine ? [...monde.mine].filter((pid) => vus.has(pid)) : []), mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai', equipe = (pid) => monde?.teams?.[pid] ?? 0;
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.14, haut = 3.5, vie = 0.9 } = {}) => { for (let i = 0; i < n && bouts.length < 300; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3 * force; bouts.push({ x: px, y: py, z: pz, vx: Math.cos(a) * f, vy: (0.4 + Math.random()) * haut, vz: Math.sin(a) * f, s: taille * (0.5 + Math.random()), t: vie, c: cs[Math.floor(Math.random() * cs.length)] }); } };
  const onde = (px, pz, R, c, py = 0.12) => { const m = D.ondes.reduce((a, b) => (a.userData.t > b.userData.t ? a : b)); m.userData.t = 0; m.userData.R = R; m.position.set(px, py, pz); m.material.color.set(c); };

  function suivre(world, dt) { // une fois par image : reprend l'heure du serveur et la prolonge
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return;
    if (s !== x) { x = s; age = 0; } else age += dt;
    if (arrivee >= 0) arrivee = x.r < C.TEMPS || arrivee > C.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    if (x.g >= 0) { if (fin < 0) { fin = 0; const [a, b] = x.n; gagne = a === b ? -1 : a > b ? 0 : 1; perdus = [...world.people.values()].filter((p) => p.goal && gagne >= 0 && equipe(p.pid) !== gagne).map((p) => p.pid); } fin += dt; }
  }
  const heureux = (pid) => gagne < 0 || equipe(pid) === gagne;
  // Place de chacun dans la scène de victoire : [x, z, sens, moment du bond]. Les perdants attendent sur le côté, devant une grenouille.
  function scene(pid) {
    const cote = gagne ? -1 : 1; if (!heureux(pid)) { const i = perdus.indexOf(pid); return [cote * (5.9 - (i % 2) * 1.3), 1.4 + i * 1.15, cote * 0.5, 0.3 + i * 0.06]; }
    const l = [...monde.people.values()].filter((p) => p.goal && heureux(p.pid)).map((p) => p.pid), i = l.indexOf(pid), n = l.length, u = i - (n - 1) / 2; return [u * (n > 4 ? 1.5 : 1.8) - (perdus.length ? cote * 1.1 : 0), 4.6 - Math.abs(u) * 0.25, -u * 0.07, 0.4 + i * 0.07];
  }
  const range = (s) => { s.filet?.removeFromParent(); s.main?.removeFromParent(); s.filet = s.main = null; };
  const vide = () => { for (const s of vus.values()) range(s); vus.clear(); vol.clear(); bouts.length = jets.length = 0; for (const o of D.ondes) { o.visible = false; o.userData.t = 9; } };
  decor.vide = vide;

  // Filet : la main du personnage le porte, il se rabat devant à chaque coup.
  function filet(p, s, dt) {
    const m = p.h.membres; if (!m) return; if (!s.filet) { s.main = new THREE.Object3D(); s.main.position.set(0, -0.42, 0); m.aR.add(s.main); s.filet = new THREE.Mesh(D.geo(`filet${equipe(p.pid)}`), D.M.uni); s.filet.castShadow = true; s.filet.userData.partage = true; s.filet.rotation.order = 'YXZ'; p.h.root.add(s.filet); }
    s.coup = Math.max(0, s.coup - dt); p.h.root.updateWorldMatrix(true, true); s.filet.position.copy(p.h.root.worldToLocal(s.main.getWorldPosition(at))); const k = 1 - s.coup / COUP, b = s.coup > 0 ? (k < 0.45 ? doux(k / 0.45) : 1 - doux((k - 0.62) / 0.38)) : 0; s.filet.rotation.set(-0.5 + b * 2.05, b * 0.35 * Math.sin(k * PI), -0.3 * (1 - b)); s.filet.scale.setScalar(1.15 + b * 0.3); s.filet.visible = !(fin >= 0 && !heureux(p.pid));
  }

  // ---------- Lucioles : en vol, portées, en route vers la lanterne ----------
  function essaim(dt, people) {
    D.commence(); const vues = new Set();
    if (arrivee < 0 || eclos) for (const [id, fx, fz, r] of fin >= 0 ? [] : x.f) {
      vues.add(id); let f = vol.get(id); if (!f) { const sort = arrivee >= 0; vol.set(id, f = { x: sort ? 0 : fx, y: sort ? 0.9 : 0.5, z: sort ? 0 : fz, a: Math.atan2(fx, fz), t: 0, r }); } f.t += dt; const k = suit(arrivee >= 0 ? 2.6 : 13, dt), ax = f.x, az = f.z, h = (r ? 1.25 : 0.95) + Math.sin(temps * 3.1 + id * 1.7) * 0.2; f.x += (fx - f.x) * k; f.z += (fz - f.z) * k; f.y += (h - f.y) * suit(4, dt); const v = Math.hypot(f.x - ax, f.z - az) / Math.max(dt, 0.001); if (v > 0.3) f.a += virage(f.a, Math.atan2(f.x - ax, f.z - az)) * suit(10, dt); D.luciole(f.x, f.y, f.z, f.a, temps + id, borne(f.t * 3) * (r ? 2 : 1.35), !!r); if (r && Math.random() < dt * 14) jette(f.x, f.y, f.z, 1, OR, { force: 0.2, taille: 0.13, haut: 0.6, vie: 0.6 });
    }
    for (const id of vol.keys()) if (!vues.has(id)) vol.delete(id);
    for (const [pid, n, r] of x.c) { // portées : elles tournent au-dessus de la tête
      const s = vus.get(pid); if (!s) continue; const m = fin >= 0 ? 0 : n; while (s.sac.length > m) s.sac.pop(); while (s.sac.length < m) s.sac.push({ x: s.prise?.[0] ?? s.x, y: 1, z: s.prise?.[1] ?? s.z }); if (!people.get(pid)?.h.root.visible) continue;
      s.sac.forEach((f, i) => { const a = temps * 2.4 + i / m * PI * 2, R = 0.5 + m * 0.05, k = suit(11, dt), reine = r && i === 0; f.x += (s.x + Math.sin(a) * R - f.x) * k; f.z += (s.z + Math.cos(a) * R - f.z) * k; f.y += (s.y + 2.35 + Math.sin(temps * 4 + i) * 0.08 - f.y) * k; D.luciole(f.x, f.y, f.z, a + PI / 2, temps + i, reine ? 1.6 : 1.1, reine); });
    }
    for (let i = jets.length - 1; i >= 0; i--) { const j = jets[i]; if ((j.d -= dt) > 0) { D.luciole(j.x, j.y, j.z, j.t ? PI / 2 : -PI / 2, temps + i, 1.1, j.r); continue; } j.k += dt / 0.55; if (j.k >= 1) { jets.splice(i, 1); montre[j.t] = Math.min(x.n[j.t], montre[j.t] + j.v); D.lanternes[j.t].saute = 1; continue; } const g = D.lanternes[j.t].base, k = j.k; D.luciole(j.x + (g.x - j.x) * k, j.y + (g.y - j.y) * k + Math.sin(k * PI) * 1.8, j.z + (g.z - j.z) * k, j.t ? PI / 2 : -PI / 2, temps + i, 1.1 * (1 - k * 0.3), j.r); }
    // Dans les lanternes, puis en couronne au-dessus des vainqueurs.
    for (const t of [0, 1]) {
      const l = D.lanternes[t], attend = jets.reduce((n, j) => n + (j.t === t ? j.v : 0), 0); if (!attend) montre[t] = x.n[t]; const n = Math.min(40, montre[t]); l.saute = Math.max(0, (l.saute ?? 0) - dt * 3.5);
      const part = fin >= 0 && (gagne < 0 || gagne === t) ? doux((fin - 0.6) / 1.3) : 0, seul = gagne >= 0, bx = seul ? 0 : t ? 3.4 : -3.4; l.g.position.set(l.base.x + (bx - l.base.x) * part, l.base.y + part * 3.9 + Math.sin(part * PI) * 1.2 + (part ? Math.sin(temps * 2) * 0.12 : 0), part * 1.5); l.g.scale.setScalar(1 + Math.sin(l.saute * PI) * 0.12);
      const lum = borne(n / 26); l.halo.material.opacity = n ? 0.3 + lum * 0.4 : 0; l.halo.scale.setScalar(3.4 + lum * 2.6 + l.saute); const libre = part > 0.99 ? doux((fin - 2) / 0.9) : 0; if (libre > 0 && !l.lache) { l.lache = true; son('nuee'); jette(l.g.position.x, l.g.position.y, l.g.position.z, 40, OR, { force: 2, taille: 0.18, haut: 4 }); }
      for (let i = 0; i < n; i++) { const p = l.g.position, a = i * 2.4 + temps * (0.5 + alea(i, 1) * 0.8), h = (alea(i, 2) - 0.5) * 1.5, R = Math.sqrt(1.2 - h * h) * (0.35 + alea(i, 3) * 0.6), w = i / n * PI * 2 + temps * 1.1, L = (seul ? 5.4 : 3) + Math.sin(i * 2.1) * 0.5; const px = p.x + Math.sin(a) * R, py = p.y + h + Math.sin(temps * 2 + i) * 0.06, pz = p.z + Math.cos(a) * R; if (!libre) D.point(px, py, pz, 0.85 + 0.18 * Math.sin(temps * 4 + i)); else D.luciole(px + (p.x + Math.sin(w) * L - px) * libre, py + (p.y - 1.7 + Math.sin(w * 3 + temps) * 0.6 - py) * libre, pz + (p.z + 1 + Math.cos(w) * L * 0.6 - pz) * libre, w + PI / 2, temps + i, 1.2 * libre + 0.1); }
    }
    if (arrivee >= 0 && arrivee < ECLOT + 0.05) { const [px, py, pz] = guide(arrivee), [nx, , nz] = guide(arrivee + 0.05); D.luciole(px, py, pz, Math.atan2(nx - px, nz - pz), temps, 2 * borne((ECLOT + 0.05 - arrivee) * 6), true); if (Math.random() < dt * 40) jette(px, py, pz, 1, OR, { force: 0.2, taille: 0.13, haut: 0.4, vie: 0.8 }); }
    D.finit();
  }
  // Ouverture : la reine traverse l'étang au ras de l'eau et se pose dans le lotus.
  const guide = (t) => { const k = borne(t / ECLOT), e = 1 - k; return [-15 * e + Math.sin(k * PI * 2.4) * 2.4 * e, 1.1 + Math.sin(k * PI) * 1.5 + Math.sin(t * 5) * 0.2 * e, 11 * e * e + Math.cos(k * PI * 2) * 1.6 * e]; };

  // ---------- Grenouilles ----------
  function grenouilles(dt) {
    D.crapauds.forEach((c, i) => {
      const k = fin < 0 && x.k.find((l) => l[0] === i); let veut = 0, y = -1.15, tire = 0, L = 0, alerte = 0, vif = 0, cx = c.x, cz = c.z, a = c.a;
      if (k) { const t = k[1] + age; [, , a, L] = k; y = -0.12; const s = t - TIRE; veut = t < TIRE ? 0.3 + 0.15 * Math.sin(temps * 9) + (t > G.VISE ? 0.3 : 0) : 1; tire = s < 0 ? 0 : s < G.TIRE ? s / G.TIRE : 1 - doux((s - G.TIRE) / G.RENTRE); alerte = s < 0.05 ? borne(t * 4) : 0; vif = t > G.VISE ? 1 : 0; }
      else if (fin >= 0 && gagne >= 0 && perdus.length && i === (gagne ? 1 : 0)) { // elle lèche les perdants
        const s = gagne ? -1 : 1, v = scene(perdus[Math.floor(lape) % perdus.length]), w = fin < 1.2 ? 0 : (lape % 1); cx = s * 8.4; cz = 3.4; y = 0.05; a = Math.atan2(v[0] - cx, v[1] - cz); L = Math.hypot(v[0] - cx, v[1] - cz) - 0.35; if (fin > 1.2) { const n0 = Math.floor(lape); lape += dt * 1.1; tire = w < 0.35 ? Math.sin(w / 0.35 * PI) : 0; veut = w < 0.45 ? 1 : 0.15; if (w > 0.17 && c.lu !== n0) { c.lu = n0; const p = monde.people.get(perdus[n0 % perdus.length]); if (p) p.squash = 0.35; son('langue'); jette(v[0], 1.2, v[1], 6, ['#ff9ab5', '#ffffff'], { force: 0.7 }); } } }
      const loin = Math.hypot(c.g.position.x - cx, c.g.position.z - cz); if (loin > 0.05) { c.g.position.x += (cx - c.g.position.x) * suit(5, dt); c.g.position.z += (cz - c.g.position.z) * suit(5, dt); } if (y > -0.5 && c.y < -1) { onde(cx, cz, 2.2, '#dffcff', -0.8); jette(cx, -0.7, cz, 16, EAUX, { force: 0.9, taille: 0.18, haut: 5 }); }
      c.y += (y - c.y) * suit(y > c.y ? 11 : 5, dt); c.ouvre += (veut - c.ouvre) * suit(tire ? 40 : 12, dt); c.g.position.y = c.y + Math.sin(temps * 2 + i) * 0.04 + Math.min(1.5, loin) * 0.5; c.g.rotation.y += virage(c.g.rotation.y, a) * suit(k ? 25 : 8, dt); c.tete.rotation.x = -c.ouvre * 0.85; const g = 1 + Math.sin(temps * 5 + i) * 0.02; c.g.scale.set(1 / g * (1 - tire * 0.06), g * (1 + c.ouvre * 0.06), 1 / g);
      const r = c.g.rotation.y, sx = Math.sin(r), sz = Math.cos(r), l = Math.max(0.01, tire * L - 0.5); c.langue.visible = c.bout.visible = tire > 0.01; if (tire > 0.01) { const h = c.y + 0.98, bas = Math.min(0.55, l * 0.05); c.langue.position.set(c.g.position.x + sx * 0.5, h, c.g.position.z + sz * 0.5); c.langue.rotation.set(Math.atan2(bas, l), r, 0, 'YXZ'); c.langue.scale.set(1, 1, l); c.bout.position.set(c.g.position.x + sx * (0.5 + l), h - bas, c.g.position.z + sz * (0.5 + l)); c.bout.rotation.y = r; }
      const u = c.bande.material.uniforms; u.k.value += (alerte * 0.9 - u.k.value) * suit(18, dt); u.vif.value = vif; c.bande.visible = u.k.value > 0.02; if (k) { u.l.value = L; c.bande.position.set(c.x, 0.075, c.z); c.bande.rotation.y = a; c.bande.scale.set(G.LARGE * 2, 1, L); }
    });
  }

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 40 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, 1.62 / (monde?.camera.aspect ?? 1.6)), jeu = () => { const w = large(); return [0, CAM[1] * w, CAM[2] * w, ...VISE]; };

  const arena = {
    id: 'lucioles', root, modele: true, mist: new THREE.Group(), fov: 40, cam: CAM, vise: VISE, recul: 1.16,
    mood: { sun: '#fff0d6', sunI: 2.3, dir: [-14, 26, 16], sky: '#cfe4ff', ground: '#6fd0c0', hemi: 1.8, env: 0.3, expo: 0.86, bloom: 0, fog: '#7fa4e6', near: 45, far: 190, top: '#2b3fb0', low: '#ff9fbe' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; age = 0; image = -1; fin = gagne = -1; joie = bat = lape = 0; eclos = sifflet = false; montre = [0, 0]; perdus = null; arrivee = msg?.lead ? 0 : -1; ouvre = arrivee < 0 ? 1 : 0; for (const c of D.crapauds) { c.y = -1.15; c.ouvre = 0; c.lu = -1; c.g.position.set(c.x, -1.15, c.z); c.g.rotation.y = c.a; } for (const l of D.lanternes) { l.lache = false; l.saute = 0; } hud.titre(); uN.value = 0; },
    quitte(world) { vide(); hud.fin(); for (const p of (world ?? monde)?.people.values() ?? []) { const r = p.h.root.rotation; r.set(0, r.y, 0); r.order = 'XYZ'; } },
    place(p, dt, o, world) {
      suivre(world, dt); if (!x || !p.goal) return { speed: 0 }; o.rotation.order = 'YXZ'; o.visible = true; o.scale.setScalar(1);
      let s = vus.get(p.pid); if (!s) vus.set(p.pid, s = { x: p.goal.x, y: 0, z: p.goal.z, tilt: 0, vite: 0, coup: 0, fonce: 0, bond: 0, sac: [], d: null, pose: false }); filet(p, s, dt); const mets = (r) => { o.position.set(s.x, s.y, s.z); o.rotation.x = r.tilt ?? 0; o.rotation.z = 0; return { air: !!r.air, speed: r.speed ?? 0, face: r.face ?? p.ang, saut: null }; };
      if (fin >= 0) { const [bx, bz, f, t0] = scene(p.pid), k = borne((fin - t0) / 0.6); s.d ??= [s.x, s.y, s.z]; const e = doux(k); s.x = s.d[0] + (bx - s.d[0]) * e; s.z = s.d[2] + (bz - s.d[2]) * e; s.y = s.d[1] * (1 - e) + Math.sin(k * PI) * 1.7; const ok = k >= 1; p.cheer = ok && heureux(p.pid); p.stun = ok && !heureux(p.pid); return mets({ air: k > 0 && k < 1, face: k > 0 ? f : p.ang }); }
      if (arrivee >= 0) { // chacun saute depuis la feuille de sa lanterne
        const t = arrivee - ECLOT - 0.35 - ((p.pid * 5) % 7) * 0.06, k = borne(t / 0.7), dx = equipe(p.pid) ? 10.6 : -10.6; if (t < 0) { o.visible = false; return { speed: 0 }; } s.x = dx + (p.goal.x - dx) * k; s.z = p.goal.z * (0.4 + 0.6 * k); s.y = 0.5 * (1 - k) + Math.sin(k * PI) * 2.2; if (k >= 1 && !s.pose) { s.pose = true; p.squash = 0.3; jette(s.x, 0.1, s.z, 6, ['#ffffff', '#a8f0a0'], { force: 0.7 }); sfx('pose'); } return mets({ air: k < 1, face: equipe(p.pid) ? -PI / 2 : PI / 2 });
      }
      const ax = s.x, az = s.z, k = suit(19, dt); s.x += (p.goal.x - s.x) * k; s.z += (p.goal.z - s.z) * k; const v = Math.hypot(s.x - ax, s.z - az) / Math.max(dt, 0.001); s.vite += (v - s.vite) * suit(14, dt); s.fonce = Math.max(0, s.fonce - dt); s.bond = Math.max(0, s.bond - dt); s.y = s.bond > 0 ? Math.sin((1 - s.bond / 0.5) * PI) * 1.1 : s.y * Math.exp(-dt * 16); s.tilt += ((s.fonce > 0 ? 0.5 : 0) - s.tilt) * suit(18, dt); return mets({ air: s.bond > 0, speed: p.stun ? 0 : s.vite, tilt: s.tilt });
    },
    fx([kind, fx, fz, a, b, c], world) {
      const p = world.people.get(a), s = vus.get(a), moi = mien(a), tape = (v) => { world.shake = Math.max(world.shake, v); };
      if (kind === 'prise') { if (s) s.prise = [fx, fz]; if (moi) son('prise', c); jette(fx, 1, fz, b > 1 ? 16 : 6, OR, { force: b > 1 ? 1.2 : 0.6, taille: 0.13, haut: 2.5 }); if (b > 1 && vraie()) hud.titre(moi ? 'Tu as la reine !' : '', '', 0.9); }
      else if (kind === 'filet') { if (s) s.coup = COUP; if (p) p.coup = 0.3; if (moi) son('filet'); }
      else if (kind === 'depose') { const t = equipe(a), l = s?.sac ?? []; for (let i = 0; i < c; i++) { const f = l[i] ?? { x: fx, y: 2.2, z: fz }, reste = b - c; jets.push({ x: f.x, y: f.y, z: f.z, t, d: i * 0.07, k: 0, v: 1 + (i === 0 ? reste : 0), r: false }); } if (s) s.sac = []; onde(fx, fz, 1.9, TEAM_COLORS[t]); if (moi) son('depose', c); if (c >= C.MAX) { son('bouquet'); jette(fx, 1.5, fz, 22, [TEAM_COLORS[t], '#ffffff', '#ffe48a'], { force: 1.4, taille: 0.18, haut: 5 }); if (moi && vraie()) hud.titre('Bouquet !', `+${C.BOUQUET} lucioles en cadeau`, 1); } }
      else if (kind === 'fonce') { if (s) s.fonce = 0.28; if (moi) son('fonce'); jette(fx, 0.15, fz, 5, ['#ffffff', '#a8f0a0'], { force: 0.8 }); }
      else if (kind === 'choc') { if (moi || b) son('choc'); if (s) s.bond = 0.5; if (moi) tape(0.28); jette(fx, 1, fz, 8 + b * 3, b ? OR : ['#ffffff'], { force: 1.4, haut: 4 }); }
      else if (kind === 'coa') son('coa'); else if (kind === 'langue') { son('langue'); tape(0.12); }
      else if (kind === 'gobe') { son('gobe'); if (s) s.bond = 0.5; if (moi) tape(0.35); jette(fx, 1, fz, 14, ['#ff9ab5', '#ffffff', '#fff27a'], { force: 1.3, taille: 0.16, haut: 4 }); if (moi && b && vraie()) hud.titre('Slurp !', '', 0.8); }
      else if (kind === 'reine') { son('reine'); bat = 1; onde(0, 0, 3.2, '#ffd76a', 0.3); jette(0, 1, 0, 26, OR, { force: 1.2, taille: 0.18, haut: 6 }); if (vraie()) hud.titre('La reine !', `Elle vaut ${C.REINE} lucioles`, 1.3); }
      else if (kind === 'nuee') { son('nuee'); bat = 1.6; onde(0, 0, 8, '#ffe48a', 0.2); jette(0, 1, 0, 50, OR, { force: 2.2, taille: 0.18, haut: 7 }); if (vraie()) hud.titre('Nuée finale !', 'Attrapez-en un maximum', 1.4); }
      else if (kind === 'fin') { if (vraie()) hud.titre(a < 0 ? 'Égalité !' : `${NOMS[a]} gagne !`, `${x.n[0]} à ${x.n[1]}`, 3.8); sfx('or'); } else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const w = large();
      if (fin >= 0) return plan(entre(jeu(), [Math.sin(fin * 0.4) * 1.3, 3.9, 17 * w, 0, 3.3, 1.5], (fin - 0.2) / 1.3));
      if (arrivee < 0) return null; const a = Math.min(arrivee, ECLOT), g = guide(a), ras = [g[0] * 0.55 + 4.5, 2.2, g[2] * 0.4 + 9.5, g[0] * 0.8, 1.3, g[2] * 0.8 - 1.5]; return plan(arrivee < 3.3 ? ras : entre(ras, jeu(), (arrivee - 3.3) / 1.45));
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; if (arrivee >= 0 && !sifflet) { sifflet = true; son('arrive'); if (vraie()) hud.titre('T’es pas une lumière', '', 2.2); }
      if (arrivee >= ECLOT && !eclos) { eclos = true; bat = 1.4; son('eclot'); onde(0, 0, 4, '#ffd76a', 0.3); jette(0, 1, 0, 44, OR, { force: 1.6, taille: 0.18, haut: 6.5 }); }
      if (arrivee > 3.6 && arrivee < 3.75 && vraie() && locaux().length) { const l = new Set(locaux().map(equipe)); hud.titre(l.size > 1 ? 'Une lanterne chacun !' : `Équipe ${NOMS[[...l][0]]} !`, 'Rapporte des lucioles à ta lanterne', 1.4); }
      const veut = arrivee >= 0 && arrivee < ECLOT ? 0.06 : 0.86 + Math.sin(temps * 1.6) * 0.05; bat = Math.max(0, bat - dt * 1.6); ouvre += (veut - ouvre) * suit(6, dt); D.lotus(ouvre + Math.sin(borne(bat) * PI) * 0.22);
      joie += ((fin >= 0 ? 1 : x.r <= C.NUEE ? 0.5 : 0.12) - joie) * suit(3, dt); D.anime(temps, dt, un.set(0, 0, 0), joie); grenouilles(dt); essaim(dt, people);
      for (const [pid, , , f] of x.c) { const p = people.get(pid), u = p?.ring?.material.uniforms; if (!u) continue; if (f <= 0 && u.full.value < 1) p.pret = 1; p.pret = Math.max(0, (p.pret || 0) - dt * 4); u.full.value = 1 - f; u.pulse.value = p.pret; }
      let ne = 0; for (const [pid, p] of people) { const s = vus.get(pid); if (!s || !p.stun || arrivee >= 0 || fin >= 0) continue; for (let i = 0; i < 4 && ne < 40; i++) { const w = temps * 4.5 + i * PI / 2; D.etoiles.setMatrixAt(ne++, m4.compose(at.set(s.x + Math.cos(w) * 0.55, s.y + 2.1 + Math.sin(w * 2) * 0.06, s.z + Math.sin(w) * 0.55), q.setFromEuler(e3.set(0, temps * 5 + i, 0)), un.setScalar(0.7))); } } D.etoiles.count = ne; D.etoiles.instanceMatrix.needsUpdate = true;
      for (const o of D.ondes) { const u = o.userData; u.t += dt / 0.5; o.visible = u.t < 1; if (o.visible) { const k = 1 - (1 - u.t) ** 2.4; o.scale.set(0.4 + k * u.R, 1 + k * 2, 0.4 + k * u.R); o.material.opacity = 1 - u.t ** 2; } }
      if (fin > 0.8 && Math.random() < dt * 22) jette((Math.random() - 0.5) * 16, 10, 1 + Math.random() * 6, 3, gagne < 0 ? FETE : [TEAM_COLORS[gagne], '#ffffff', '#ffe48a'], { force: 0.5, taille: 0.2, haut: 1, vie: 1.6 });
      let nm = 0; for (let i = bouts.length - 1; i >= 0; i--) { const b = bouts[i], lent = fin >= 0 ? 0.5 : 1; if ((b.t -= dt * lent) <= 0) { bouts.splice(i, 1); continue; } b.vy -= 15 * dt * lent; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < 0.07 && Math.hypot(b.x, b.z) < 10) { b.y = 0.07; b.vy = Math.abs(b.vy) * 0.35; b.vx *= 0.6; b.vz *= 0.6; } D.eclats.setMatrixAt(nm, m4.compose(at.set(b.x, b.y, b.z), q.identity(), un.setScalar(b.s * Math.min(1, b.t * 4)))); D.eclats.setColorAt(nm++, ton.set(b.c)); }
      D.eclats.count = nm; D.eclats.instanceMatrix.needsUpdate = D.eclats.instanceColor.needsUpdate = true;
    },
    // Texte sous le chrono.
    info() { if (!x || fin >= 0) return ''; if (x.r <= C.NUEE) return 'Nuée finale !'; const l = locaux(); if (l.length !== 1) return `${C.MAX} d’un coup : +${C.BOUQUET}`; const n = x.c.find((c) => c[0] === l[0])?.[1] ?? 0; return n >= C.MAX ? 'Les mains pleines : à ta lanterne !' : n ? `Tu portes ${n} luciole${n > 1 ? 's' : ''} sur ${C.MAX}` : 'Attrape des lucioles !'; },
    get arrive() { return arrivee >= 0; },
  };
  return arena;
}
