// Arène de Monte ou crève : on grimpe de plateforme en plateforme dans un canyon, vu de face, pendant que la mer monte. Décor : page/decor.js et blender/page.py.
// Le décor défile et la caméra ne bouge pas : hauteur affichée = hauteur du jeu - bas de l'écran - H / 2.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { PAGE as P, SORTES as S, ecartPage } from '/shared/page.js';
import { sfx } from '../audio.js';
import { decorPage } from './page/decor.js';
export { loadPage, pageReady } from './page/decor.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), DIST = P.H / 2 / Math.tan(Math.PI * 21 / 180), PI = Math.PI;
const TON = { [S.SIMPLE]: ['#7cc23a'], [S.TROMBONE]: ['#ff4f6e'], [S.POSTIT]: ['#ffc81f'], [S.DECHIRE]: ['#c98f55'], [S.REGLE]: ['#d9a066'] };

export function buildPage(renderer) {
  const D = decorPage(renderer), root = new THREE.Group(), plats = new Map(), vus = new Map(), gommettes = new Map(), chutes = [], confettis = []; root.add(D.root);
  const bouts = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.15), new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide }), 260); bouts.frustumCulled = false; bouts.count = 0; bouts.setColorAt(0, new THREE.Color()); bouts.castShadow = true; root.add(bouts); bouts.userData.partage = false;
  const socles = []; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), un = V(1, 1, 1), at = V();
  let x = null, cam = null, ecam = 0, age = 0, temps = 0, image = -1, X = 11, rang = 0;
  const haut = (y) => y - cam - P.H / 2, lache = (px, py, color, n = 12, f = 1) => { for (let i = 0; i < n && confettis.length < 260; i++) { const a = Math.random() * PI * 2, s = (1 + Math.random() * 4) * f; confettis.push({ x: px + (Math.random() - 0.5) * 1.2 * f, y: py, z: Math.random() - 0.3, vx: Math.cos(a) * s, vy: Math.sin(a) * s + 2.5, r: Math.random() * 6, w: 4 + Math.random() * 7, t: 1 + Math.random() * 0.6, c: new THREE.Color(color) }); } };
  // Une fois par image : reprend les nouvelles du serveur et prolonge le mouvement entre deux.
  function suivre(world, dt) {
    if (image === world.time) return; image = world.time; temps += dt; const s = world.snap?.x; if (!s) return;
    if (s !== x) { const neuf = !x || s.t !== x.t; if (cam === null || Math.abs(s.c - cam) > 6) { cam = s.c; ecam = 0; } else if (neuf) { ecam = cam - s.c; } if (neuf) age = 0; X = s.X; x = s; } else age += dt;
    if (x.t > 0 && age < 0.2) cam = x.c + x.m * age + (ecam *= Math.exp(-dt * 12)); arena.recul = Math.max(1, (X + P.BORD) / (0.62 * P.H / 2 * Math.max(1.55, innerWidth / innerHeight))); // toute la page tient à côté du panneau d'entraînement
  }
  const finie = (p) => p.cheer || (x?.t > 0 && age > 0.7 && p.alive);
  const arena = {
    id: 'page', root, modele: true, sansAnneau: true, mist: new THREE.Group(), cam: [0, 0, DIST], vise: [0, 0, 0], recul: 1.3,
    mood: { sun: '#fff0d0', sunI: 3.1, dir: [-7, 13, 20], sky: '#e4f3ff', ground: '#f0c49a', hemi: 1.9, env: 0.26, fog: '#c4e6fb', near: 36, far: 130, top: '#4da6ff', low: '#c4e6fb' },
    reset() {
      x = null; cam = null; ecam = age = rang = 0; image = -1; for (const o of plats.values()) { root.remove(o.m); D.plats.rendre(o.m); } plats.clear(); for (const o of chutes.splice(0)) root.remove(o.m); confettis.length = 0; vus.clear();
      for (const g of gommettes.values()) { root.remove(g); } gommettes.clear(); for (const s of socles.splice(0)) root.remove(s);
    },
    // Place le personnage : mouvement prolongé entre deux nouvelles, rebond prévu à l'écran sans attendre le serveur.
    place(p, dt, o, world) {
      suivre(world, dt); if (!x || !p.goal) return { speed: 0 };
      let s = vus.get(p.pid); if (!s) vus.set(p.pid, s = { x: p.goal.x, y: p.goal.y, vx: 0, vy: 0, ex: 0, ey: 0, ref: null, tasse: 0, z: 0, i: rang++ }); s.z = ((s.i * 3) % 8 / 7 - 0.5) * 0.55;
      if (finie(p)) { // vainqueur : il se pose sur un socle doré
        if (s.gagne === undefined) { s.gagne = socles.length; const m = D.plats.poser('socle'); m.position.set(0, -13, 0); root.add(m); socles.push(m); s.sx = s.x + s.ex; s.sy = haut(s.y + s.ey); }
        const n = socles.length, bx = (s.gagne - (n - 1) / 2) * 3.7, k = 1 - Math.exp(-5 * dt); s.sx += (bx - s.sx) * k; s.sy += (-1.6 - s.sy) * k; o.position.set(s.sx, s.sy, 2.3); socles[s.gagne].position.lerp(at.set(bx, -1.6, 2.2), k); o.scale.setScalar(1.25); o.rotation.z = 0; o.visible = true; return { air: false, face: 0, speed: 0 };
      }
      const v = x.v.find((l) => l[0] === p.pid); o.visible = !!v && !!p.alive; if (!o.visible) return { speed: 0 };
      if (s.ref !== x) { const sx = s.x + s.ex, sy = s.y + s.ey, neuf = s.ref && s.ref.t !== x.t; if (!s.ref || neuf) { Object.assign(s, { x: p.goal.x, y: p.goal.y, vx: v[1], vy: v[2] }); s.ex = neuf ? ecartPage(sx - s.x, X) : 0; s.ey = neuf ? sy - s.y : 0; if (Math.abs(s.ey) > 3) s.ey = 0; if (Math.abs(s.ex) > 3) s.ex = 0; } s.ref = x; }
      if (x.t > 0 && age < 0.2) {
        const y0 = s.y; s.x = ecartPage(s.x + s.vx * dt, X); s.y += s.vy * dt - P.GRAVITE * dt * dt / 2; s.vy -= P.GRAVITE * dt;
        if (s.vy < 0) for (const [, k, bx, by, l] of x.b) if (y0 >= by - 0.02 && s.y <= by && Math.abs(ecartPage(s.x - bx, X)) < l / 2 + 0.28) { s.y = by; s.vy = k === S.TROMBONE ? P.RESSORT : P.SAUT; s.tasse = 0.2; break; }
      }
      s.ex *= Math.exp(-dt * 16); s.ey *= Math.exp(-dt * 20); s.tasse = Math.max(0, s.tasse - dt); const px = ecartPage(s.x + s.ex, X), k = Math.sin(s.tasse / 0.2 * PI) * 0.26, file = Math.min(0.14, Math.max(0, Math.abs(s.vy) - 6) * 0.012);
      o.position.set(px, haut(s.y + s.ey), s.z); o.scale.set(1 + k - file * 0.5, 1 - k + file, 1 + k - file * 0.5); o.rotation.z += (-s.vx * 0.028 - o.rotation.z) * Math.min(1, dt * 12);
      return { air: x.t > 0 && s.vy > 0, saut: x.t > 0 && s.vy <= 0 ? 0.5 : null, face: p.ang, speed: 0 };
    },
    fx([kind, fx, fy, a, b, c, d], world) {
      const nom = (pid) => world.people.get(pid)?.name ?? '', mien = (pid) => world.mine?.has(pid);
      if (kind === 'saute') { const o = plats.get(c); if (o) { o.tape = 1; o.penche = Math.max(-1, Math.min(1, ecartPage(fx - o.x, X))); if (d > 1) lache(fx, fy, TON[o.k][0], 3 + d * 2, 0.6); } if (b === S.TROMBONE) { sfx('trombone'); lache(fx, fy, '#9fc0ff', 8, 0.8); } else if (mien(a)) sfx('rebond'); return true; }
      if (kind === 'tete') { const p = vus.get(b); if (p) p.tasse = 0.2; lache(fx, fy, '#ffd84d', 12, 0.9); lache(fx, fy, '#ffffff', 6, 0.8); if (mien(a) || mien(b)) { world.shake = Math.max(world.shake, 0.22); world.note?.(`${nom(a)} rebondit sur ${nom(b)} !`, COLORS[world.people.get(a)?.color ?? 0]); } return true; }
      if (kind === 'dissipe') { lache(fx, fy - 0.2, TON[b][0], 12, 0.7); lache(fx, fy - 0.2, '#ffffff', 5, 0.7); return true; }
      if (kind === 'dechire') { [0, 1].forEach((i) => { const m = D.plats.poser(`moitie${i}`); m.scale.x = a / 2.6; root.add(m); chutes.push({ m, x: fx, y: fy, vx: i ? 1.6 : -1.6, vy: 1.5, w: i ? -2.6 : 2.6, t: 0 }); }); lache(fx, fy - 0.2, TON[S.DECHIRE][0], 7, 0.7); return true; }
      if (kind === 'sortie') { const p = world.people.get(fy), y = (cam ?? 0) + 0.7; lache(fx, y, '#ffffff', 16, 1.3); lache(fx, y, '#5fb8f2', 16, 1.3); if (mien(fy)) world.shake = Math.max(world.shake, 0.4); if (p) world.note?.(`${p.name} tombe de la page !`, COLORS[p.color]); return true; }
      return false;
    },
    update(_, dt, people, world) {
      suivre(world, dt); world.sun.shadow.intensity = 0.8; if (!x) return; const t = temps, bas = cam + P.H / 2;
      // Plateformes
      const ici = new Set(); for (const [id, k, bx, by, l, vie, vx, n, sens] of x.b) {
        ici.add(id); let o = plats.get(id); if (!o) { const m = D.plats.creer(k, l, sens); root.add(m); plats.set(id, o = { m, k, x: bx, y: by, tape: 0, penche: 0, vie: 1 }); }
        o.x = ecartPage(bx + vx * Math.min(age, 0.2), X); o.y = by; o.vie += (vie - o.vie) * Math.min(1, dt * 14); o.tape = Math.max(0, o.tape - dt * 3.2); const f = Math.sin(o.tape * PI * 2.2) * o.tape, tremble = n && k !== S.REGLE ? (1 - o.vie) * 0.05 : 0;
        o.m.position.set(o.x + Math.sin(t * 47 + id) * tremble, haut(o.y) - (k === S.REGLE ? 0.05 : 0.22) * f, 0); o.m.rotation.z = (k === S.REGLE ? 0 : -o.penche * 0.13 * f) + Math.sin(t * 39 + id * 2) * tremble * 0.5; o.m.scale.y = k === S.TROMBONE ? 1 + 0.55 * Math.sin((1 - o.tape) * PI * 3) * o.tape : 1; D.plats.vie(o.m, k === S.REGLE ? 1 : o.vie);
      }
      for (const [id, o] of plats) if (!ici.has(id)) { root.remove(o.m); D.plats.rendre(o.m); plats.delete(id); }
      // Pastille à la couleur de chacun, derrière lui ; bord dentelé et blanc pour les joueurs de cet écran.
      for (const [pid, p] of people) { let g = gommettes.get(pid); const on = !!p.goal && p.h.root.visible; if (!g) { if (!on) continue; const moi = world.mine?.has(pid); g = D.pastille(COLORS[p.color], moi); g.userData.moi = moi; root.add(g); gommettes.set(pid, g); } g.visible = on; if (!on) continue; const o = p.h.root.position; g.position.set(o.x, o.y + 0.95 * p.h.root.scale.y, o.z > 1 ? o.z - 0.75 : -0.92); g.scale.setScalar(g.userData.moi ? 1.08 + Math.sin(t * 4) * 0.03 : 0.8); if (g.userData.moi) g.rotation.z = t * 0.5; }
      D.defile(bas, t, X, arena.recul);
      // Planches cassées et éclats qui volent
      for (const o of chutes) { o.t += dt; o.vy -= 20 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.m.position.set(o.x, haut(o.y), 0); o.m.rotation.z = o.w * o.t; } for (let i = chutes.length - 1; i >= 0; i--) if (chutes[i].t > 1.4) root.remove(chutes.splice(i, 1)[0].m);
      for (let i = confettis.length - 1; i >= 0; i--) { const c = confettis[i]; if ((c.t -= dt) <= 0) { confettis.splice(i, 1); continue; } c.vx *= Math.exp(-dt * 1.8); c.vy = Math.max(-3.2, c.vy - 9 * dt); c.x += (c.vx + Math.sin(c.r) * 0.8) * dt; c.y += c.vy * dt; c.r += c.w * dt; }
      confettis.forEach((c, i) => { bouts.setMatrixAt(i, m4.compose(at.set(c.x, haut(c.y), c.z + 0.4), q.setFromEuler(e3.set(c.r, c.r * 0.7, c.r * 0.4)), un.setScalar(Math.min(1, c.t * 2.5)))); bouts.setColorAt(i, c.c); }); bouts.count = confettis.length; bouts.instanceMatrix.needsUpdate = true; if (bouts.instanceColor) bouts.instanceColor.needsUpdate = true;
    },
  };
  return arena;
}
