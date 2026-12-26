// Arène de Palets givrés : hockey en équipe sur une patinoire de village. Le serveur décide de tout (game/hockey.js).
import * as THREE from 'three';
import { TEAM_COLORS } from '/shared/content.js';
import { HOCKEY as K, PATINOIRES } from '/shared/hockey.js';
import { loadPack, uN } from '../brume/paquet.js';
import { etoile } from './pluie.js';
import { patinoire } from './hockey/decor.js';
import { habiller, rendre } from './hockey/joueurs.js';
import { ecran } from './hockey/ecran.js';
import { sons, musique, silence } from './hockey/sons.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c), JEU = 1, BUT = 2, FIN = 3, OUVERTURE = 3, OEIL = [0, 17.2, 17.6], RECUL = [0.81, 0.92, 1.06], NOMS = ['Orange', 'Turquoise'], CONFETTIS = ['#ffd23f', '#ff6fa0', '#ffffff', '#7ed07a', '#a76bff'];
const borne = (x, a, b) => Math.max(a, Math.min(b, x)), suit = (k, dt) => 1 - Math.exp(-k * dt), lisse = (t) => t * t * (3 - 2 * t);
let pack = null, decor = null;
export const loadHockey = async () => { pack ??= await loadPack('hockey'); };
export const hockeyReady = () => !!pack;

export function buildHockey(renderer) {
  decor ??= patinoire(pack, renderer); const D = decor, root = new THREE.Group(), A = ecran(); root.add(D.root);
  const plat = (g, c, o = 1) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 2; root.add(m); return m; }, anneau = new THREE.RingGeometry(0.8, 1, 40).rotateX(-Math.PI / 2);
  const halo = plat(anneau, '#ffffff', 0.9), forme = new THREE.Shape([[-0.13, 0], [0.13, 0], [0.13, 1], [0.34, 1], [0, 1.45], [-0.34, 1], [-0.13, 1]].map(([x, y]) => new THREE.Vector2(x, y))), fleche = plat(new THREE.ShapeGeometry(forme).rotateX(Math.PI / 2), '#ffffff', 0.85); fleche.visible = false;
  const etoiles = new THREE.InstancedMesh(etoile(), new THREE.MeshBasicMaterial({ color: C('#ffd23f').multiplyScalar(1.3), side: THREE.DoubleSide }), 32); etoiles.frustumCulled = false; root.add(etoiles);
  const ondes = Array.from({ length: 8 }, () => { const m = plat(anneau, '#ffffff'); m.visible = false; return { m, t: 1, r: 1 }; }), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(0, 0, 0), size = V(1, 1, 1), ici = V(0, 0, 0), avantP = V(0, 0, 0), vue = { eye: V(0, 0, 0), look: V(0, 0, 0), fov: 42 };
  let x = null, monde = null, time = 0, joie = [0, 0], secoue = [0, 0], arrivee = -1, taille = -1, dedans = null, coupeY = 0, scene = -1, frein = 0;
  const onde = (c, px, pz, r) => { const o = ondes.find((k) => k.t >= 1) ?? ondes[0]; o.t = 0; o.r = r; o.m.material.color.set(c); o.m.position.set(px, 0.03, pz); };
  const equipe = (pid) => monde?.teams?.[pid] ?? 0, nom = (pid) => monde?.people.get(pid)?.name ?? '', milieu = () => [OEIL[0], OEIL[1] * RECUL[Math.max(0, taille)], OEIL[2] * RECUL[Math.max(0, taille)]];
  const eclats = (n) => { for (let i = 0; i < n; i++) monde.burst(V((Math.random() - 0.5) * 16, 4 + Math.random() * 3, (Math.random() - 0.5) * 9), CONFETTIS[i % 5], 5, 0.8); };
  // Place de chacun pour la remise de la coupe : les gagnants autour, les perdants à l'écart.
  const podium = (p) => { const t = equipe(p.pid), eq = [...monde.people.values()].filter((o) => o.goal && equipe(o.pid) === t), i = eq.indexOf(p), n = eq.length; if (t === x.m) { const a = (i - (n - 1) / 2) * (n > 3 ? 0.62 : 0.8); return [Math.sin(a) * 2.5 || (n === 1 ? 1.5 : 0), 0.9 + Math.cos(a) * 1.1]; } return [(x.m ? -1 : 1) * (5.2 + (i % 2) * 1.2), (i - (n - 1) / 2) * 1.5]; };

  const arena = {
    id: 'hockey', root, modele: true, musique: 'action', mist: new THREE.Group(), cam: OEIL, vise: [0, 0, -0.6], recul: 1.12,
    mood: { sun: '#fff0d2', sunI: 2.5, dir: [-13, 30, 14], sky: '#eaf4ff', ground: '#a9c6ee', hemi: 1.5, env: 0.28, fog: '#cfe6ff', near: 60, far: 190, top: '#4aa0f5', low: '#d8efff' },
    reset(msg) { silence(); uN.value = 0; A.titre(); D.traces.vide(); x = msg?.snap?.x ?? null; scene = -1; dedans = null; joie = [0, 0]; coupeY = 0; D.coupe.visible = false; arrivee = msg?.lead ? 0 : -1; musique(1); if (x) { taille = x.e; D.taille(x.e); arena.cam = milieu(); } if (arrivee === 0) { sons.orgue(); A.titre('Palet des glaces', `Le premier à ${K.BUTS} buts gagne`); } },
    quitte(world) { silence(); musique(1); A.fin(); for (const p of world.people.values()) { rendre(p); p.joie = p.peine = p.fonce = false; } },
    film() { // ouverture : on part de la tribune, on survole la glace
      if (arrivee < 0) return null; const k = lisse(borne((arrivee - 0.5) / (OUVERTURE - 0.7), 0, 1)), w = Math.max(1, 1.55 / innerWidth * innerHeight), [, ey, ez] = milieu(); vue.look.set(-5 * (1 - k), 1.4 * (1 - k), -11 * (1 - k) - 0.6 * k); vue.eye.set((-11 + arrivee * 1.2) * (1 - k), 3.6 + (ey * w - 3.6) * k, -1.5 + (ez * w + 1.5) * k); return vue;
    },
    fx([kind, px, pz, a, b], world) {
      monde = world; const p = world.people.get(a), o = V(px, 0.25, pz);
      if (kind === 'tir') { if (p?.hockey) { p.hockey.frappe = 0.32; p.hockey.arme = Math.max(p.hockey.arme, 0.3); } sons.tir(b); world.burst(o, '#eaf7ff', 4 + Math.round(b * 9), 0.5 + b * 0.3); if (b > 0.7) onde('#ffffff', px, pz, 1.5); return true; }
      if (kind === 'passe') { if (p?.hockey) p.hockey.frappe = 0.22; sons.passe(); if (b) { const v = world.people.get(b); if (v?.goal) onde(TEAM_COLORS[equipe(b)], v.goal.x, v.goal.z, 1.3); } return true; }
      if (kind === 'arret') { sons.arret(); if (Math.random() < 0.6) sons.oh(); world.burst(o, '#ffffff', 9, 0.6); D.gardiens[a].etire = 1; joie[a] = Math.max(joie[a], 0.7); return true; }
      if (kind === 'bande') { sons.bande(); world.burst(o, '#eaf7ff', 5, 0.45); return true; } if (kind === 'poteau') { sons.poteau(); sons.oh(); world.burst(o, '#ffd23f', 6, 0.5); return true; }
      if (kind === 'vole') { sons.vole(); onde(TEAM_COLORS[equipe(a)], px, pz, 1); return true; } if (kind === 'appel') { sons.appel(); onde(TEAM_COLORS[equipe(a)], px, pz, 1.8); return true; } if (kind === 'sifflet') { sons.sifflet(); return true; }
      if (kind === 'charge') { world.burst(o, '#f4fbff', 7, 0.5); return true; } if (kind === 'choc') { world.burst(V(px, 1, pz), '#ffffff', 10, 0.8); world.burst(V(px, 1, pz), '#ffd23f', 6, 0.7); if (world.mine?.has(a) || world.mine?.has(b)) world.shake = Math.max(world.shake, 0.3); return true; }
      if (kind === 'but') { const s = a ? -1 : 1; dedans = [px + s * 0.75, pz * 0.8]; joie[a] = 2.6; secoue[a ? 0 : 1] = 1; sons.corne(); sons.foule(); world.shake = Math.max(world.shake, 0.4); for (const c of CONFETTIS) world.burst(V(px, 1, pz), c, 9, 1.1); world.burst(V(px, 1, pz), TEAM_COLORS[a], 20, 1.2); A.titre('But !', b ? (equipe(b) === a ? `${nom(b)} marque pour les ${NOMS[a]}` : `Contre son camp ! Point pour les ${NOMS[a]}`) : `Point pour les ${NOMS[a]}`, TEAM_COLORS[a]); return true; }
      if (kind === 'or') { sons.corne(); A.titre('But en or !', 'Plus de gardiens : le prochain but gagne', '#ffd23f'); setTimeout(() => { if (x?.s === JEU) A.titre(); }, 2200); return true; } if (kind === 'temps') { sons.corne(); return true; } return false;
    },
    tient(p, dt) {
      const o = p.h.root; if (!x) { o.position.copy(p.goal); return; } const h = habiller(p, equipe(p.pid), D.pieces, D.uni), fin = x.s === FIN && x.S > 1.5, but = fin && x.m >= 0 ? podium(p) : null; avantP.copy(o.position); o.visible = true;
      if (but) { ici.set(but[0], 0, but[1]); o.position.lerp(ici, suit(3.2, dt)); } else { if (o.position.distanceTo(p.goal) > 4) o.position.copy(p.goal); else o.position.lerp(p.goal, suit(20, dt)); }
      const dx = o.position.x - avantP.x, dz = o.position.z - avantP.z, v = Math.hypot(dx, dz) / Math.max(dt, 0.001); let cap = p.ang; if (but) cap = Math.hypot(but[0] - o.position.x, but[1] - o.position.z) > 0.5 ? Math.atan2(but[0] - o.position.x, but[1] - o.position.z) : 0;
      let d = (cap - o.rotation.y) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; const tour = d * suit(18, dt); o.rotation.y += tour; if (!h) { p.pose = null; return; }
      h.tourne += (borne(tour / Math.max(dt, 0.001), -6, 6) - h.tourne) * suit(8, dt); h.v = h.v == null ? v : h.v + (v - h.v) * suit(14, dt); h.porte = x.c === p.pid; h.veut = h.porte && x.a > 0 ? 0.35 + x.a * 0.65 : 0; p.joie = (x.s >= BUT && x.m === equipe(p.pid) && (!but || v < 1.5) && x.S > 0.25) || (p.cheer && x.s === FIN); p.peine = x.s === FIN && !p.joie && v < 1.5;
      if (v > 1.2 && !p.stun) { h.pas = (h.pas ?? 0) + v * dt; if (h.pas > 0.55) { h.pas = 0; h.cote = -(h.cote ?? 1); const c = Math.cos(o.rotation.y) * 0.14 * h.cote, s = -Math.sin(o.rotation.y) * 0.14 * h.cote; if (h.trace) D.traces.ajoute(h.trace[0] + c, h.trace[1] + s, o.position.x + c, o.position.z + s); h.trace = [o.position.x, o.position.z]; } } else h.trace = null;
      if (Math.abs(h.tourne) > 4.5 && v > 4.5 && monde && time - (h.gerbe ?? -9) > 0.35) { h.gerbe = time; monde.burst(V(o.position.x, 0.12, o.position.z), '#f4fbff', 5, 0.38); if (time > frein) { frein = time + 0.25; sons.frein(); } }
      p.pose = h.pose;
    },
    update(nx, dt, people, world) {
      x = nx; monde = world; time += dt; D.traces.t.value = time; uN.value = 0; if (taille !== x.e) { taille = x.e; D.taille(x.e); }
      if (arrivee >= 0) { arrivee += dt; if (arrivee >= OUVERTURE || x.s === JEU) { arrivee = -1; A.titre(); } }
      if (scene !== x.s) { if (x.s === JEU || x.s === 0) { if (scene >= BUT) A.titre(); dedans = null; } scene = x.s; }
      const [X] = PATINOIRES[x.e], L = X - K.CAGE.X, P = D.palet;
      // Palet : collé à la crosse du porteur, ou en glisse libre.
      const c = x.c && people.get(x.c); if (c?.goal) { const o = c.h.root, a = o.rotation.y, w = Math.sin(time * 9) * 0.1; at.set(o.position.x + Math.sin(a) * K.PALET.DEVANT + Math.cos(a) * w, 0.012, o.position.z + Math.cos(a) * K.PALET.DEVANT - Math.sin(a) * w); P.position.lerp(at, suit(30, dt)); } else { at.set(dedans ? dedans[0] : x.b[0], 0.012, dedans ? dedans[1] : x.b[1]); if (P.position.distanceTo(at) > 5 && !dedans) P.position.copy(at); const px = P.position.x, pz = P.position.z; P.position.lerp(at, suit(dedans ? 14 : 32, dt)); if (Math.hypot(P.position.x - px, P.position.z - pz) > 0.12) D.traces.ajoute(px, pz, P.position.x, P.position.z, 0.2, 0.9); P.rotation.y += dt * 5; }
      P.scale.setScalar(1.3); P.visible = !(x.s === FIN && x.S > 1.5); halo.visible = P.visible && x.s < BUT; halo.position.set(P.position.x, 0.02, P.position.z); halo.scale.setScalar(0.42 + Math.sin(time * 6) * 0.05); halo.material.color.set(c ? TEAM_COLORS[equipe(x.c)] : '#ffffff');
      // Flèche de tir, seulement pour les joueurs de cet écran : elle s'allonge quand le tir s'arme.
      fleche.visible = !!c && x.s === JEU && !!world.mine?.has(x.c); if (fleche.visible) { fleche.position.set(P.position.x, 0.025, P.position.z); fleche.rotation.y = c.h.root.rotation.y; fleche.scale.set(1 + x.a * 0.5, 1, 0.75 + x.a * 1.5); fleche.material.color.set('#ffffff').lerp(C('#ff3b30'), x.a); }
      for (const [pid, r, e] of x.k) { const p = people.get(pid), u = p?.ring?.material.uniforms; if (!p) continue; p.fonce = !!e; if (!u) continue; if (r <= 0 && u.full.value < 1) p.pret = 1; p.pret = Math.max(0, (p.pret || 0) - dt * 4); u.full.value = 1 - r; u.pulse.value = p.pret; }
      etoiles.count = 0; for (const p of people.values()) if (p.goal && p.stun) for (let i = 0; i < 4 && etoiles.count < 32; i++) { const w = time * 4.5 + i * Math.PI / 2, o = p.h.root.position, a = p.h.root.rotation.y; etoiles.setMatrixAt(etoiles.count++, m4.compose(at.set(o.x - Math.sin(a) * 1.3 + Math.cos(w) * 0.45, 1.05, o.z - Math.cos(a) * 1.3 + Math.sin(w) * 0.45), q.setFromEuler(e3.set(0, time * 5 + i, 0)), size.setScalar(1))); } etoiles.instanceMatrix.needsUpdate = true;
      D.gardiens.forEach((g, t) => { // ils glissent, se tournent vers le palet, écartent les ailes ; au but en or, ils sortent regarder
        const s = t ? 1 : -1, tx = x.o ? s * (X + 1.5) : s * (L - K.GARDIEN.AVANCE), tz = x.o ? 2.6 : x.g[t][0], v0 = g.z; g.x = Math.abs(g.x) < 1 ? tx : g.x + (tx - g.x) * suit(4, dt); g.z += (tz - g.z) * suit(x.o ? 4 : 18, dt); const v = (g.z - v0) / Math.max(dt, 0.001); g.etire = Math.max(0, g.etire - dt * 2.2);
        const e = Math.min(1, Math.max(g.etire * 1.6, Math.abs(v) * 0.16)), fete = x.s >= BUT && x.m === t, h = fete ? Math.abs(Math.sin(time * 7)) * 0.3 : Math.abs(Math.sin(time * 9)) * 0.05 * Math.min(1, Math.abs(v)); g.g.position.set(g.x, h + (x.o ? 0.1 : 0), g.z); let a = -s * Math.PI / 2; if (x.s === JEU && !x.o) a += borne(Math.atan2((P.position.z - g.z), Math.abs(P.position.x - g.x) + 1.5) * s, -0.6, 0.6) * 1; g.g.rotation.y = a;
        g.corps.rotation.z = borne(v * s * 0.09, -0.42, 0.42); g.corps.rotation.x = x.s >= BUT && !fete ? 0.35 : 0; g.corps.scale.set(1.1 + e * 0.1, 1.1 - e * 0.1, 1.1); g.ailes.forEach((w, i) => { const c2 = i ? 1 : -1; w.rotation.set(-0.35, 0, c2 * (fete ? 2.2 + Math.sin(time * 14) * 0.3 : 0.55 + e * 1.15)); });
      });
      D.cages.forEach((g, i) => { secoue[i] = Math.max(0, secoue[i] - dt * 1.3); g.scale.x = 1 + Math.sin(time * 38) * 0.16 * secoue[i]; });
      joie = joie.map((j, t) => (x.s === FIN && x.m === t ? 1.5 : Math.max(0, j - dt))); D.gens.forEach((p, i) => { const j = Math.min(1, joie[p.t]), s = Math.sin(time * (2 + j * 7) + p.f), h = j * Math.abs(s) * 0.42; m4.compose(at.set(p.x, p.y + h, p.z), q.setFromEuler(e3.set(0, borne(-(P.position.x - p.x) * -0.05, -0.6, 0.6), s * (0.05 + j * 0.1))), size.set(p.s, p.s * (1 + s * 0.02 * (1 + j)), p.s)); D.public_.setMatrixAt(i, m4); D.tenues.setMatrixAt(i, m4); }); D.public_.instanceMatrix.needsUpdate = D.tenues.instanceMatrix.needsUpdate = true;
      for (const o of ondes) { o.t = Math.min(1, o.t + dt / 0.45); o.m.visible = o.t < 1; const s = 0.3 + o.t * o.r; o.m.scale.set(s, 1, s); o.m.material.opacity = 1 - o.t; }
      // Fin du match : la coupe descend au centre, les confettis tombent.
      if (x.s === FIN && x.S > 1.5) { if (!coupeY) { coupeY = 6; sons.victoire(); sons.foule(1.2); A.titre(x.m < 0 ? 'Match nul !' : `Victoire des ${NOMS[x.m]} !`, `${Math.max(...x.n)} à ${Math.min(...x.n)}`, TEAM_COLORS[x.m], true); } D.coupe.visible = x.m >= 0; coupeY = Math.max(0.0001, coupeY - dt * 7); D.coupe.position.set(0, coupeY, 0.2); D.coupe.rotation.y = Math.sin(time * 1.4) * 0.35; if (Math.random() < dt * 5) eclats(3); if (x.S > K.FIN - 0.05) A.titre(); } else { D.coupe.visible = false; coupeY = 0; }
      // Caméra : elle suit un peu le palet, et s'approche des buts et de la coupe.
      const z = x.s === FIN && x.S > 1.5 ? 0.62 : x.s === BUT && x.S < K.FETE - 0.6 ? 0.8 : 1, m = milieu(), vx = z === 0.62 ? 0 : z === 0.8 ? P.position.x * 0.5 : P.position.x * 0.09; arena.cam = [vx, m[1] * z, m[2] * z]; arena.vise = [vx, z === 0.62 ? 0.9 : 0, z === 1 ? -0.6 : 0];
    },
  };
  return arena;
}
