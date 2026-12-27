// Arène de Gardien de l’étoile : une terrasse d'observatoire, des planètes qui roulent, et une grande étoile à garder (décor : chat/decor.js et blender/chat.py ; titres et recharges : chat/ecran.js ; sons : chat/sons.js).
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { CHAT as C, PLANETES } from '/shared/chat.js';
import { loadPack, uN } from '../brume/paquet.js';
import { pastille } from './bousculade.js';
import { sfx } from '../audio.js';
import { construire, V } from './chat/decor.js';
import { ecran } from './chat/ecran.js';
import { son } from './chat/sons.js';

const PI = Math.PI, P = C.PLONGEON, POSE = 3.2, HAUT = 2.95, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); };
const OR = ['#ffd23f', '#fff0a0', '#ffb02e'], POUSSIERE = ['#ffffff', '#e6dcff', '#ffe3ef'], FETE = ['#ff6f61', '#ffd93b', '#2fc4b8', '#6cc6ff', '#b98bff'], TRAINE = [new THREE.Color('#fff0a0'), new THREE.Color('#ffb02e'), new THREE.Color('#ff6fa8'), new THREE.Color('#8a6bff')];
const CAM = [0, 14.6, 18.4], VISE = [0, 0, 0.7];
// Où vont les planètes pendant la scène de victoire : derrière, pour laisser la place.
const RANGE = [PI, PI - 0.75, PI + 0.75, PI];
let pack = null, decor = null;
export const loadChat = async () => { pack ??= await loadPack('chat'); };
export const chatReady = () => !!pack;

export function buildChat(renderer) {
  decor ??= construire(pack, renderer); decor.vide?.(); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const vus = new Map(), anneaux = new Map(), bouts = [], at = V(), un = V(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), m4 = new THREE.Matrix4(), ton = new THREE.Color(), com = V(0, 30, -60), vit = V(), but = V(), trace = Array.from({ length: 34 }, () => V(0, 30, -60));
  let x = null, age = 0, temps = 0, image = -1, monde = null, arrivee = -1, fin = -1, gagne = false, joie = 0, rang = [], posee = false, sifflet = false, envol = false, sillage = 0, taille = 1, montre = 0, angles = PLANETES.map((o) => o.a), suitX = 0, suitZ = 0, peur = 0;

  const locaux = () => (monde?.mine && x ? [...monde.mine].filter((pid) => vus.has(pid)) : []), mien = (pid) => !!monde?.mine?.has(pid), vraie = () => monde?.panel !== 'essai', gardien = () => vus.get(x?.s);
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.14, haut = 3.5, vie = 0.9 } = {}) => { for (let i = 0; i < n && bouts.length < 300; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3 * force; bouts.push({ x: px, y: py, z: pz, vx: Math.cos(a) * f, vy: (0.4 + Math.random()) * haut, vz: Math.sin(a) * f, s: taille * (0.5 + Math.random()), t: vie, c: cs[Math.floor(Math.random() * cs.length)] }); } };
  const onde = (px, pz, R, c) => { const m = D.ondes.reduce((a, b) => (a.userData.t > b.userData.t ? a : b)); m.userData.t = 0; m.userData.R = R; m.position.set(px, 0.25, pz); m.material.color.set(c); };

  function suivre(world, dt) { // une fois par image : reprend l'heure du serveur et la prolonge
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return;
    if (s !== x) { x = s; age = 0; } else age += dt;
    if (arrivee >= 0) arrivee = x.r < C.TEMPS || arrivee > C.ARRIVEE + 0.05 ? -1 : arrivee + dt;
    if (x.g >= 0) { if (fin < 0) { fin = 0; gagne = x.l > 0; rang = [...world.people.values()].filter((p) => p.goal && p.pid !== x.s).map((p) => p.pid); } fin += dt; }
  }
  // Place de chacun dans la scène de victoire : [x, y, z, sens, moment du bond]
  function scene(pid) {
    if (pid === x.s) { if (!gagne) return [Math.min(7.2, (rang.length - 1) / 2 * (rang.length > 4 ? 1.55 : 1.9) + 1.9), 0, 5.6, -0.25, 0.35]; const a = (fin - 0.9) * 1.25 - 0.4; return [Math.sin(a) * 5, 3.5 + Math.sin(fin * 2.1) * 0.35, 1.5 + Math.cos(a) * 3.2, a + PI / 2, 0.35]; }
    const i = rang.indexOf(pid), n = rang.length, l = n > 4 ? 1.55 : 1.9, u = i - (n - 1) / 2; return [u * l, 0, 5.1 - Math.abs(u) * 0.22, -u * 0.07, 0.45 + i * 0.07];
  }
  const vide = () => { for (const a of anneaux.values()) { root.remove(a); a.material.dispose(); } anneaux.clear(); vus.clear(); bouts.length = 0; for (const o of D.ondes) { o.visible = false; o.userData.t = 9; } };
  decor.vide = vide;

  // ---------- Grande étoile ----------
  const chute = (k) => { const a = 1 - k, g = gardien(), gx = g?.x ?? 0, gz = g?.z ?? 2.4; return but.set(a * a * -46 + 2 * a * k * 26 + k * k * gx, a * a * 46 + 2 * a * k * 19 + k * k * HAUT, a * a * -110 + 2 * a * k * -26 + k * k * gz); };
  function comete(dt, people) {
    const g = gardien(); if (!g) return; let raide = 120, fr = 15, veut = 1.25;
    if (arrivee >= 0 && arrivee < POSE) { com.copy(chute(doux(arrivee / POSE) * 0.35 + 0.65 * borne(arrivee / POSE) ** 1.6)); vit.set(0, 0, 0); veut = 1.5; }
    else {
      but.set(g.x, g.y + HAUT + Math.sin(temps * 3.2) * 0.1, g.z);
      if (fin >= 0) { if (gagne) { if (fin > 0.9) { but.set(g.x, g.y - 0.55, g.z); veut = 2.1; raide = 420; fr = 38; } } else { const u = Math.max(0, fin - 0.35), a = u * 3.4; veut = 1.5; but.set(Math.sin(a * 0.75) * 4.2, 4.5 + Math.sin(a) * 0.45 + Math.max(0, u - 2.7) ** 2 * 5, 1.2 + Math.cos(a * 0.75) * 1.6); if (u > 0 && !envol) { envol = true; son('file'); jette(com.x, com.y, com.z, 30, OR, { force: 1.6, taille: 0.2, haut: 5 }); } } }
      const n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n; for (let i = 0; i < n; i++) { vit.addScaledVector(un.copy(but).sub(com), raide * h).addScaledVector(vit, -fr * h); com.addScaledVector(vit, h); }
    }
    if (arrivee >= POSE && !posee) { posee = true; son('pose'); onde(g.x, g.z, 3, '#ffe48a'); jette(com.x, com.y, com.z, 34, OR, { force: 1.6, taille: 0.18, haut: 5 }); monde.shake = Math.max(monde.shake, 0.3); const p = people.get(x.s); if (p) p.squash = 0.35; }
    taille += (veut * (1 + peur * 0.35) - taille) * Math.min(1, dt * 7); peur = Math.max(0, peur - dt * 2.4); D.comete.position.copy(com); D.comete.scale.setScalar(taille); D.comete.rotation.set(borne(vit.z * 0.03, -0.5, 0.5) - 0.32, Math.sin(temps * 1.4) * 0.25, borne(-vit.x * 0.04, -0.6, 0.6) + (peur > 0 ? Math.sin(temps * 40) * 0.2 * peur : 0));
    D.halo.position.copy(com); D.halo.scale.setScalar(3.6 * taille * (1 + Math.sin(temps * 5) * 0.06));
    // Sillage d'étincelles : seulement quand elle file, à l'arrivée et à l'envol.
    sillage += ((arrivee >= 0 && !posee) || envol ? 1 - sillage : -sillage) * Math.min(1, dt * 4);
    trace[0].copy(com); for (let i = 1; i < trace.length; i++) { const a = trace[i - 1], b = trace[i], pas = 0.12 * taille * (arrivee >= 0 && !posee ? 5 : 1); b.y += dt * (0.7 + 0.02 * i); b.z -= dt * 0.9; const d = b.distanceTo(a); if (d > pas) b.lerp(a, 1 - pas / d); }
    trace.forEach((p, i) => { const k = i / (trace.length - 1), c = k * 2.999, j = Math.floor(c), s = 0.72 * sillage * taille * (1 - k) ** 0.8 * (1 + Math.sin(temps * 9 - i * 0.7) * 0.1); D.traine.setMatrixAt(i, m4.compose(p, q.identity(), un.setScalar(i ? s : 0.001))); D.traine.setColorAt(i, ton.copy(TRAINE[j]).lerp(TRAINE[j + 1], c - j)); }); D.traine.count = trace.length; D.traine.instanceMatrix.needsUpdate = D.traine.instanceColor.needsUpdate = true;
    // Étoiles restantes, en couronne autour d'elle.
    montre = arrivee >= 0 ? (posee ? Math.min(x.l, montre + dt * 9) : 0) : x.l; const n = Math.floor(montre + 0.001), libre = fin >= 0 && !gagne; let k = 0; if (!libre) for (; k < n; k++) { const a = temps * 1.5 + k / n * PI * 2, R = (0.98 + n * 0.035) * Math.max(1, taille * 0.85); D.etoiles.setMatrixAt(k, m4.compose(at.set(com.x + Math.sin(a) * R, com.y + 0.12 + Math.sin(temps * 3 + k * 1.3) * 0.07, com.z + Math.cos(a) * R * 0.8), q.setFromEuler(e3.set(-0.35, Math.sin(temps * 2 + k) * 0.5, Math.sin(temps * 2.4 + k) * 0.25)), un.setScalar(1.25))); }
    else for (const pid of rang) { const s = vus.get(pid); if (!s || k > 11) continue; D.etoiles.setMatrixAt(k++, m4.compose(at.set(s.x, s.y + 2.75 + Math.sin(temps * 5 + k) * 0.12, s.z), q.setFromEuler(e3.set(-0.15, Math.sin(temps * 3 + k) * 0.6, Math.sin(temps * 4 + k) * 0.2)), un.setScalar(1.9 * borne((fin - 0.7) * 3)))); } // chaque vainqueur garde la sienne
    D.etoiles.count = k; D.etoiles.instanceMatrix.needsUpdate = true;
    const abri = x.k && fin < 0 && arrivee < 0 && x.r < C.TEMPS; D.bulle.material.uniforms.a.value += ((abri ? 0.75 + Math.sin(temps * 12) * 0.2 : 0) - D.bulle.material.uniforms.a.value) * Math.min(1, dt * 12); D.bulle.visible = D.bulle.material.uniforms.a.value > 0.02; D.bulle.position.set(g.x, g.y + 0.95, g.z); D.bulle.scale.set(1.12, 1.25, 1.12);
  }

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 40 }, plan = (l) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, 1.5 / (monde?.camera.aspect ?? 1.6));
  const jeu = () => { const w = large(); return [CAM[0] + suitX, CAM[1] * w, CAM[2] * w + suitZ, VISE[0] + suitX, VISE[1], VISE[2] + suitZ]; };

  const arena = {
    id: 'chat', root, modele: true, sansAnneau: true, mist: new THREE.Group(), fov: 40, cam: CAM, vise: VISE,
    mood: { sun: '#ffe4c4', sunI: 2.7, dir: [-14, 26, 16], sky: '#e6e2ff', ground: '#ffc9dc', hemi: 1.9, env: 0.3, expo: 0.82, bloom: 0, fog: '#f0b9e4', near: 60, far: 260, top: '#4a46c8', low: '#ffb3cf' },
    reset(msg) { vide(); x = msg?.snap?.x ?? null; age = 0; image = -1; fin = -1; joie = peur = suitX = suitZ = 0; posee = sifflet = envol = gagne = false; taille = 1; montre = 0; arrivee = msg?.lead ? 0 : -1; angles = [...(x?.o ?? angles)]; if (arrivee < 0) com.set(0, HAUT, 2.4); else com.set(-46, 46, -110); vit.set(0, 0, 0); for (const t of trace) t.copy(com); hud.titre(); hud.pouvoirs(false); uN.value = 0; },
    quitte(world) { vide(); hud.fin(); for (const p of (world ?? monde)?.people.values() ?? []) { const r = p.h.root.rotation; r.set(0, r.y, 0); r.order = 'XYZ'; } },
    place(p, dt, o, world) {
      suivre(world, dt); if (!x || !p.goal) return { speed: 0 }; o.rotation.order = 'YXZ'; o.visible = true; o.scale.setScalar(1);
      let s = vus.get(p.pid); if (!s) vus.set(p.pid, s = { x: p.goal.x, y: 0, z: p.goal.z, tilt: 0, vite: 0, bond: 0, plongeur: false, d: null }); const mets = (r) => { o.position.set(s.x, s.y, s.z); o.rotation.x = r.tilt ?? 0; o.rotation.z = 0; return { air: !!r.air, speed: r.speed ?? 0, face: r.face ?? p.ang, saut: null }; };
      if (fin >= 0) {
        const [bx, by, bz, f, t0] = scene(p.pid), solo = p.pid === x.s, k = borne((fin - t0) / 0.55); s.d ??= [s.x, s.y, s.z]; const e = doux(k); s.x = s.d[0] + (bx - s.d[0]) * e; s.z = s.d[2] + (bz - s.d[2]) * e; s.y = s.d[1] + (by - s.d[1]) * e + Math.sin(k * PI) * 1.6; s.tilt *= Math.exp(-dt * 14); const ok = k >= 1, v = solo === gagne; p.cheer = ok && v; p.stun = ok && solo && !gagne;
        return mets({ air: k > 0 && k < 1, face: k > 0 ? f : p.ang, tilt: s.tilt });
      }
      if (arrivee >= 0) {
        if (p.pid === x.s) { s.x = p.goal.x; s.z = p.goal.z; return mets({ face: posee ? 0 : PI + doux((arrivee - 1.4) / 1.6) * PI }); } // il suit l’étoile des yeux
        const t = arrivee - POSE - 0.25 - ((p.pid * 5) % 7) * 0.06, k = t / 0.6, m = Math.hypot(p.goal.x, p.goal.z) || 1, R = 10.85 / m; if (t < 0) { o.visible = false; return { speed: 0 }; }
        const u = borne(k); s.x = p.goal.x * (R + (1 - R) * u); s.z = p.goal.z * (R + (1 - R) * u); s.y = 0.7 * (1 - u) + Math.sin(u * PI) * 1.9; if (k >= 1 && !s.pose) { s.pose = true; p.squash = 0.3; jette(s.x, 0.1, s.z, 7, POUSSIERE, { force: 0.7 }); sfx('pose'); } return mets({ air: k < 1 });
      }
      const ax = s.x, az = s.z, k = 1 - Math.exp(-dt * 19); s.x += (p.goal.x - s.x) * k; s.z += (p.goal.z - s.z) * k; const v = Math.hypot(s.x - ax, s.z - az) / Math.max(dt, 0.001); s.vite += (v - s.vite) * Math.min(1, dt * 14);
      const plonge = x.e.find((l) => l[0] === p.pid); if (plonge) { // plongeon, glissade, puis il se relève
        const t = plonge[1] + age, l = doux((P.SOL - t) / 0.3), u = borne(t / P.VOL); p.stun = false; s.tilt = 1.5 * Math.min(doux(t / 0.14), l); s.y = Math.sin(u * PI) * 0.75 + 0.24 * u * l; if (!s.plongeur) { s.plongeur = true; s.sol = false; } if (t >= P.VOL && !s.sol) { s.sol = true; jette(s.x, 0.12, s.z, 9, POUSSIERE, { force: 1 }); if (mien(p.pid)) son('chute'); } return mets({ air: t < P.SOL - 0.3, tilt: s.tilt });
      }
      s.plongeur = false; s.tilt *= Math.exp(-dt * 14); s.bond = Math.max(0, s.bond - dt); const vol = s.bond > 0; s.y = vol ? Math.sin((1 - s.bond / 0.5) * PI) * 1.1 : s.y * Math.exp(-dt * 16); const fonce = p.pid === x.s && x.f >= 0.89; if (fonce && Math.random() < dt * 60) jette(s.x, 0.5 + Math.random(), s.z, 1, OR, { force: 0.4, taille: 0.2, haut: 1 }); s.tilt = Math.max(s.tilt, fonce ? 0.35 : 0);
      return mets({ air: vol, speed: p.stun ? 0 : s.vite, tilt: s.tilt });
    },
    fx([kind, fx, fz, a, b], world) {
      const p = world.people.get(a), s = vus.get(a), moi = mien(a), g = mien(x?.s), tape = (v) => { world.shake = Math.max(world.shake, v); };
      if (kind === 'etoile') { son('etoile'); peur = 1; tape(0.35); onde(fx, fz, C.ONDE.R, '#ffe48a'); jette(com.x, com.y, com.z, 26, OR, { force: 1.7, taille: 0.2, haut: 5 }); jette(fx, 1, fz, 12, POUSSIERE, { force: 1.4 }); world.burst(at.set(fx, 1.6, fz).clone(), COLORS[p?.color ?? 0], 14, 0.9); for (const [pid, l] of vus) if (pid !== x?.s && Math.hypot(l.x - fx, l.z - fz) < C.ONDE.R) l.bond = 0.5; if (vraie() && b > 0) hud.titre(b === 1 ? 'Plus qu’une étoile !' : moi ? 'Attrapé !' : g ? 'Aïe !' : '', '', 0.9); }
      else if (kind === 'onde') { son('onde'); tape(0.25); onde(fx, fz, C.ONDE.R, '#7fe6da'); onde(fx, fz, C.ONDE.R * 0.7, '#ffffff'); jette(fx, 0.4, fz, 26, ['#7fe6da', '#ffffff', '#ffe48a'], { force: 2.4, taille: 0.17, haut: 2.5 }); for (const [pid, l] of vus) if (pid !== a && Math.hypot(l.x - fx, l.z - fz) < C.ONDE.R) l.bond = 0.5; }
      else if (kind === 'fonce') { son('fonce'); jette(fx, 0.2, fz, 9, OR, { force: 1 }); } else if (kind === 'plonge') { if (moi) son('plonge'); jette(fx, 0.1, fz, 5, POUSSIERE, { force: 0.8 }); }
      else if (kind === 'renverse') { son('renverse'); if (s) s.bond = 0.5; if (moi || g) tape(0.25); jette(fx, 1, fz, 12, ['#ffffff', '#ffd23f'], { force: 1.4 }); }
      else if (kind === 'planete') { if (moi) { son('planete'); tape(0.3); } if (s && a !== x?.s) s.bond = 0.42; if (p) p.squash = 0.18; jette(fx, 0.9, fz, 10, [['#ff6f61', '#36b6ff', '#a86bf5', '#ffb52e'][b], '#ffffff'], { force: 1.2 }); }
      else if (kind === 'fin') { hud.pouvoirs(false); if (vraie()) hud.titre(b ? 'Étoile gardée !' : 'Étoile libérée !', b ? 'Le gardien gagne' : 'Les attrapeurs gagnent', 3.6); sfx('or'); son('hou'); onde(fx, fz, 5, '#ffe48a'); } else return false;
      return true;
    },
    film() {
      if (!x || !monde) return null; const w = large();
      if (fin >= 0) { const k = (fin - 0.25) / 1, d = 13.2 + Math.max(2, rang.length) * 0.62, cx = rang.length < 5 ? 0.9 : 0.6; return plan(entre(jeu(), gagne ? [Math.sin(fin * 0.4) * 1.5, 4.7, (d + 0.8) * w, 0, 2.9, 1.5] : [cx + Math.sin(fin * 0.4) * 1.2, 4.1, d * w, cx, 2.5, 3], k)); }
      if (arrivee < 0) return null; // du ciel jusqu'au gardien, puis la vue du jeu
      const g = gardien(), gx = g?.x ?? 0, gz = g?.z ?? 2.4, a = arrivee, ciel = [-7.5, 2.7, 15.5, com.x * 0.35, Math.min(11, com.y * 0.55), -12], pres = [gx + 3, 2.7, gz + 5.4, gx, 2.1, gz]; return plan(a < 3.45 ? entre(ciel, pres, (a - 1.4) / 1.7) : entre(pres, jeu(), (a - 3.45) / 1.3));
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x) return; if (arrivee >= 0 && !sifflet) { sifflet = true; son('arrive'); }
      const g = gardien(), actif = fin < 0 && arrivee < 0; joie += ((fin >= 0 ? 1 : x.k && x.r < C.TEMPS && actif ? 0.6 : 0.12) - joie) * Math.min(1, dt * 3); D.anime(temps, dt, fin >= 0 && gagne ? com : at.set(g?.x ?? 0, 0, g?.z ?? 0).clone(), joie);
      // Planètes : on prolonge leur angle entre deux messages.
      PLANETES.forEach((o, i) => { const vise = fin >= 0 ? RANGE[i] : x.o[i] + o.w * x.v * Math.min(age, 0.15); let d = (vise - angles[i]) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; angles[i] += d * Math.min(1, dt * (fin >= 0 ? 3.5 : 18)); const a = angles[i], m = D.planetes[i], s = Math.sign(o.w); m.position.set(Math.sin(a) * o.R, -0.1, Math.cos(a) * o.R); m.rotation.y = fin >= 0 ? Math.atan2(-m.position.x * 0.1, 1) : a + s * PI / 2; m.rotation.z = Math.sin(temps * 7 + i * 2) * 0.045; m.rotation.x = Math.sin(temps * 5.3 + i) * 0.04; });
      comete(dt, people);
      // Pastille de couleur au sol, dorée et plus large pour le gardien.
      for (const [pid, p] of people) { const s = vus.get(pid); let a = anneaux.get(pid); if (!s || !p.goal) { if (a) a.visible = false; continue; } if (!a) { a = pastille(COLORS[p.color]); a.material.uniforms.bord.value = 0.75; root.add(a); anneaux.set(pid, a); } a.visible = p.h.root.visible && !(fin >= 0 && gagne && pid === x.s); a.position.set(s.x, 0.085, s.z); a.scale.setScalar(Math.max(0.4, (pid === x.s ? 1.12 : 0.86) - s.y * 0.12)); a.material.uniforms.mine.value = mien(pid) ? 1 : 0; if (pid === x.s) a.material.uniforms.full.value = 1 - x.f; }
      // Étoiles qui tournent autour des têtes sonnées
      let ne = 0; for (const [pid, p] of people) { const s = vus.get(pid); if (!s || !p.stun || arrivee >= 0) continue; for (let i = 0; i < 4 && ne < 40; i++) { const w = temps * 4.5 + i * PI / 2; D.tournis.setMatrixAt(ne++, m4.compose(at.set(s.x + Math.cos(w) * 0.55, s.y + 2.2 + Math.sin(w * 2) * 0.06, s.z + Math.sin(w) * 0.55), q.setFromEuler(e3.set(0, temps * 5 + i, 0)), un.setScalar(0.7))); } } D.tournis.count = ne; D.tournis.instanceMatrix.needsUpdate = true;
      for (const o of D.ondes) { const u = o.userData; u.t += dt / 0.45; o.visible = u.t < 1; if (o.visible) { const k = 1 - (1 - u.t) ** 2.4; o.scale.set(0.4 + k * u.R, 1 + k * 3, 0.4 + k * u.R); o.material.opacity = 1 - u.t ** 2; } }
      // Caméra du jeu : elle accompagne un peu les joueurs de cet écran.
      const l = locaux(), m = l.length ? l : g ? [x.s] : []; let mx = 0, mz = 0; for (const pid of m) { mx += vus.get(pid).x / m.length; mz += vus.get(pid).z / m.length; } const k = 1 - Math.exp(-dt * 2.5); suitX += (mx * 0.1 - suitX) * k; suitZ += (mz * 0.06 - suitZ) * k; arena.cam = [CAM[0] + suitX, CAM[1], CAM[2] + suitZ]; arena.vise = [VISE[0] + suitX, VISE[1], VISE[2] + suitZ];
      hud.pouvoirs(actif && mien(x.s), x.f, x.w); if (arrivee > POSE + 0.3 && arrivee < POSE + 0.45 && vraie() && l.length) hud.titre(mien(x.s) && l.length > 1 ? 'Gardien contre attrapeurs !' : mien(x.s) ? 'Tu es le gardien !' : 'Attrape le gardien !', mien(x.s) && l.length === 1 ? 'Garde au moins une étoile' : 'Fais tomber toutes les étoiles', 1.5);
      if (fin > 0.8 && Math.random() < dt * 24) jette((Math.random() - 0.5) * 16, 10, 1 + Math.random() * 6, 3, FETE, { force: 0.5, taille: 0.2, haut: 1, vie: 1.6 });
      let nm = 0; for (let i = bouts.length - 1; i >= 0; i--) { const b = bouts[i], lent = fin >= 0 ? 0.5 : 1; if ((b.t -= dt * lent) <= 0) { bouts.splice(i, 1); continue; } b.vy -= 15 * dt * lent; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < 0.07 && Math.hypot(b.x, b.z) < 10.2) { b.y = 0.07; b.vy = Math.abs(b.vy) * 0.35; b.vx *= 0.6; b.vz *= 0.6; } D.eclats.setMatrixAt(nm, m4.compose(at.set(b.x, b.y, b.z), q.identity(), un.setScalar(b.s * Math.min(1, b.t * 4)))); D.eclats.setColorAt(nm++, ton.set(b.c)); }
      D.eclats.count = nm; D.eclats.instanceMatrix.needsUpdate = D.eclats.instanceColor.needsUpdate = true;
    },
    // Texte sous le chrono.
    info() { if (!x || fin >= 0) return ''; const n = `${x.l} étoile${x.l > 1 ? 's' : ''}`, l = locaux(); return l.length === 1 ? (mien(x.s) ? `Tu gardes encore ${n}` : `Encore ${n} à faire tomber`) : `Étoiles du gardien : ${x.l}`; },
    get arrive() { return arrivee >= 0; },
  };
  return arena;
}
