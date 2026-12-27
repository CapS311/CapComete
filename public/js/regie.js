// Régie : les scènes animées entre deux moments de jeu (joueur suivant, étoile, annonce, entrée et fin de mini-jeu).
// Le serveur attend la durée donnée dans shared/animations.js ; ici, chaque scène dit où va la caméra, ce que font les personnages et l’étoile.
// Les textes et le rideau sont dans regie-ecran.js.
import * as THREE from 'three';
import { COLORS, TEAM_COLORS } from '/shared/content.js';
import { SCENES } from '/shared/animations.js';
import { makeComet } from './etoile.js';
import { ECLAT, canvasTexture } from './geo.js';

const { PI, sin, cos, min, max, abs, exp } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const borne = (x) => max(0, min(1, x)), mix = (a, b, k) => a + (b - a) * k, doux = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); }, elastique = (t) => 1 - exp(-5 * t) * cos(11 * t);
const FETE = ['#ff5a5f', '#ffc62e', '#35c46a', '#2f8fff', '#a76bff', '#ff8a2b', '#ff7fc4'], HAUT = 3.7; // HAUT : hauteur de l’étoile au-dessus de sa case

export class Regie {
  constructor(world, ecran, sfx) {
    Object.assign(this, { world, ecran, sfx, s: null, eye0: V(), look0: V(), eye: V(), look: V(), gestes: new Map(), rayons: new Map() }); world.regie = this;
  }
  get active() { return !!this.s; }
  get nom() { return this.s?.nom ?? null; }
  // Cache le pseudo flottant du plateau : la scène montre déjà qui joue.
  get cache() { return !!this.s; }

  // ---------- Déroulé ----------
  // reperes : [seconde, action, indispensable]. Une action indispensable est jouée même si la scène est passée ou coupée.
  lancer(nom, { duree = SCENES[nom], reperes = [], cadre = null, comete = null, quelle = 'comet', pas = null, saut = null, fin = null } = {}) {
    this.arreter(); this.eye0.copy(this.world.eye); this.look0.copy(this.world.look);
    this.s = { nom, duree, reperes: [...reperes].sort((a, b) => a[0] - b[0]), cadre, comete, quelle, pas, saut, fin, t0: performance.now(), t: 0, rang: 0 }; this.ecran.passer(false);
  }
  arreter() {
    const s = this.s; if (!s) return; this.s = null;
    for (; s.rang < s.reperes.length; s.rang++) if (s.reperes[s.rang][2]) s.reperes[s.rang][1]();
    this.gestes.clear(); this.ecran.finir(s.nom); for (const o of [this.trophee, this.halo, this.colonne, ...(this.ondes ?? []).map((q) => q.m)]) if (o) o.visible = false;
    for (const c of [this.world.comet, this.world.comet2]) { c.scale.setScalar(1); c.rotation.set(0, 0, 0); c.userData.core.scale.setScalar(1); } s.fin?.();
  }
  // Tous les écrans (ou le joueur dont c'est le tour) ont passé la scène.
  passe() { const s = this.s; if (!s) return; if (s.saut === null || s.t >= s.saut) { if (s.saut === null) this.arreter(); return; } const d = s.saut - s.t; for (; s.rang < s.reperes.length && s.reperes[s.rang][0] <= s.saut; s.rang++) if (s.reperes[s.rang][2]) s.reperes[s.rang][1](); s.t0 -= d * 1000; s.t = s.saut; this.ecran.passer(true); }
  avance(dt) {
    this.papiers(dt); const s = this.s; if (!s) return; s.t = (performance.now() - s.t0) / 1000;
    while (this.s === s && s.rang < s.reperes.length && s.reperes[s.rang][0] <= s.t) s.reperes[s.rang++][1](); if (this.s !== s) return;
    s.pas?.(s.t, dt); this.eclats(dt); if (s.t >= s.duree) this.arreter();
  }
  // Appelée après le calcul de la caméra normale : la scène part de la vue d'avant et finit sur la vue normale.
  camera(look, eye) {
    const s = this.s; if (!s?.cadre) return null; const v = s.cadre(s.t, look, eye); if (!v) return null; this.look.copy(v[1]); this.eye.copy(v[0]); return this;
  }
  get fov() { return undefined; }
  entre(a, b, k) { return V().lerpVectors(a, b, k); }

  // ---------- Personnages ----------
  // Geste d'un personnage : saut sur place à l'instant t0, avec ou sans tour complet, puis une fête.
  geste(p) {
    const g = this.gestes.get(p.pid); if (!g) return null; const t = (performance.now() - g.t0) / 1000, r = { y: 0, tour: 0, saut: null, cheer: !!g.fete && t > g.fete[0] && t < g.fete[1], bravo: !!g.bravo && t > 0 && t < g.bravo };
    for (const [a, d, h, tours] of g.sauts ?? []) if (t >= a && t < a + d) { const u = (t - a) / d; r.saut = u; r.y = sin(u * PI) * h; r.tour = tours * doux(0.08, 0.92, u) * PI * 2; r.cheer = false; }
    g.joue?.(r, t); return r; // joue : la scène règle elle-même la hauteur ou la pose
  }
  fait(pid, g) { this.gestes.set(pid, { t0: performance.now(), ...g }); }
  place(pid) { return this.world.people.get(pid)?.h.root.position ?? V(); }

  // Plan mesuré d'avance pour cette case, à la distance connue la plus proche, si le plateau en donne : [direction, écart].
  plan(node, d) { const b = this.world.board, P = b.plans; if (!P) return null; const k = Object.keys(P).reduce((x, y) => (abs(y - d) < abs(x - d) ? y : x)); return P[k][b.nodes[node].point]; }
  // Direction de départ des gros plans : le sud, sauf si le plateau en donne une pour chaque case.
  base(node, d) { return this.plan(node, d)?.[0] ?? 0; }
  // Angle d'où l'on voit bien une case : la caméra tourne de a × de à a × vers ; on garde le premier côté où rien ne la gêne. Retenu pour chaque case.
  angle(node, d, h, prefere, de = 1.5, vers = 0.55) {
    const fait = this.plan(node, d); if (fait) return fait[1];
    const cle = `${this.world.board.map.id}:${node}:${d}`; if (this.rayons.has(cle)) return this.rayons.get(cle); const n = this.world.board.nodes[node], tete = V(n.x, n.y + 1.7, n.z), ray = this.ray ??= new THREE.Raycaster();
    const objets = []; this.world.board.root.traverse((o) => { if (o.isMesh && o.visible) objets.push(o); }); let bon = prefere, moins = 99;
    for (const a of [prefere, -prefere, prefere * 0.3, -prefere * 0.3, prefere * 1.7, -prefere * 1.7]) {
      let gene = 0; for (const f of [0, 0.25, 0.5, 0.75, 1].map((k) => mix(de, vers, k))) for (const y of [0.3, 0]) { const b = a * f, but = V(n.x + sin(b) * d, n.y + h + y, n.z + cos(b) * d), dir = but.sub(y ? tete : V(n.x, n.y + 0.9, n.z)), L = dir.length(); ray.set(y ? tete : V(n.x, n.y + 0.9, n.z), dir.normalize()); ray.far = L + 0.9; if (ray.intersectObjects(objets, false).length) gene++; }
      if (gene < moins) { moins = gene; bon = a; } if (!gene) break;
    }
    this.rayons.set(cle, bon); return bon;
  }

  // Fin de mini-jeu : de combien tourner pour que ni le décor ni un autre joueur ne cache les gagnants.
  degage(c, base, d, h) {
    const w = this.world, ray = this.ray ??= new THREE.Raycaster(), decor = [], tete = V(c.x, c.y + 1.3, c.z), autres = [...w.people.values()].filter((p) => p.h.root.visible).map((p) => p.h.root.position); w.arena?.root.traverse((o) => { if (o.isMesh && o.visible && !o.isSkinnedMesh) decor.push(o); }); let bon = 0, moins = 99;
    for (const a of [0, 0.55, -0.55, 1.1, -1.1, 1.7, -1.7]) {
      let gene = 0; for (const f of [0.35, 0, -0.3]) {
        const b = base + a + f, dx = sin(b), dz = cos(b); ray.set(tete, V(dx * d, h - 1.3, dz * d).normalize()); ray.far = d + 1.2; if (ray.intersectObjects(decor, false).some((x) => x.distance > 0.9)) gene += 2;
        for (const q of autres) { const l = (q.x - c.x) * dx + (q.z - c.z) * dz, cote = Math.abs((q.x - c.x) * dz - (q.z - c.z) * dx); if (l > 1.4 && l < d + 1 && cote < 0.9 + (l / d) * 0.5) gene++; }
      }
      if (gene < moins) { moins = gene; bon = a; } if (!gene) break;
    }
    return bon;
  }

  // ---------- Effets ----------
  effets() {
    if (this.halo) return; const { scene } = this.world, lueur = (map, k) => new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, ...ECLAT, color: new THREE.Color(k, k, k) });
    this.trophee = makeComet(); this.trophee.visible = false;
    this.halo = new THREE.Sprite(lueur(canvasTexture(256, 256, (c) => { c.translate(128, 128); for (let i = 0; i < 12; i++) { const r = c.createRadialGradient(0, 0, 8, 0, 0, 126); r.addColorStop(0, 'rgba(255,214,110,.95)'); r.addColorStop(1, 'rgba(255,190,70,0)'); c.fillStyle = r; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 126, (i / 12) * PI * 2, (i / 12) * PI * 2 + 0.24); c.fill(); } }), 0.75)); this.halo.visible = false;
    this.colonne = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.25, 1, 32, 1, true), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, ...ECLAT, color: '#d2d2d2', fog: false, map: canvasTexture(8, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#000'); g.addColorStop(0.7, '#a86a18'); g.addColorStop(1, '#ffd27a'); c.fillStyle = g; c.fillRect(0, 0, 8, 128); }) })); this.colonne.visible = false;
    this.ondes = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.09, 10, 48).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return { m, t: 9 }; });
    scene.add(this.trophee, this.halo, this.colonne);
  }
  onde(at, taille, couleur = '#fff3c4') { this.effets(); const o = this.ondes.reduce((a, b) => (b.t > a.t ? b : a)); o.t = 0; o.taille = taille; o.m.material.color.set(couleur); o.m.position.copy(at); }
  eclats(dt) { for (const o of this.ondes ?? []) { o.t += dt * 1.5; o.m.visible = o.t < 1; if (o.m.visible) { const k = 1 - (1 - o.t) ** 3; o.m.scale.set(o.taille * k, mix(2.4, 0.3, k), o.taille * k); o.m.material.opacity = 1 - o.t; } } }
  trainee(at, n = 2, taille = 0.3, gros = 1) { const w = this.world; for (let i = 0; i < n && w.parts.length < 380; i++) w.parts.push({ p: at.clone().add(V((Math.random() - 0.5) * taille, (Math.random() - 0.5) * taille, (Math.random() - 0.5) * taille)), v: V((Math.random() - 0.5) * 1.2, Math.random() * 0.8, (Math.random() - 0.5) * 1.2), life: 0.45 + Math.random() * 0.4, c: new THREE.Color(['#ffd23f', '#ffe9a8', '#4fc3ff', '#b77bff', '#ff8a5e'][Math.floor(Math.random() * 5)]), g: 1.5, s: gros }); }
  // Confettis : petits papiers qui tombent en tournant. Ils continuent après la scène.
  confettis(at, n = 60, force = 1, couleurs = FETE) {
    if (!this.conf) { this.conf = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.03, 0.3), new THREE.MeshBasicMaterial(), 220); this.conf.frustumCulled = false; this.conf.count = 0; this.conf.setColorAt(0, new THREE.Color()); this.world.scene.add(this.conf); this.bouts = []; }
    for (let i = 0; i < n && this.bouts.length < 220; i++) { const a = Math.random() * 6.28, r = Math.random() * 3.4 * force; this.bouts.push({ p: at.clone(), v: V(cos(a) * r, 5 + Math.random() * 5.5 * force, sin(a) * r), r: new THREE.Euler(Math.random() * 6, Math.random() * 6, 0), w: 4 + Math.random() * 8, f: Math.random() * 6, sol: at.y - 2.2, life: 2.6 + Math.random() * 1.4, c: new THREE.Color(couleurs[i % couleurs.length]) }); }
  }
  papiers(dt) {
    if (!this.conf || (!this.bouts.length && !this.conf.count)) return; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), k = V(); this.bouts = this.bouts.filter((b) => (b.life -= dt) > 0 && b.p.y > b.sol - 6);
    this.bouts.forEach((b, i) => { b.v.y += (-2.6 - b.v.y) * (1 - exp(-dt * 2.6)); b.v.x *= exp(-dt * 1.4); b.v.z *= exp(-dt * 1.4); b.p.addScaledVector(b.v, dt); b.p.x += sin(b.life * 5 + b.f) * dt * 0.9; b.r.x += dt * b.w; b.r.y += dt * b.w * 0.6; this.conf.setMatrixAt(i, m.compose(b.p, q.setFromEuler(b.r), k.setScalar(min(1, b.life * 2)))); this.conf.setColorAt(i, b.c); });
    this.conf.count = this.bouts.length; this.conf.instanceMatrix.needsUpdate = true; this.conf.instanceColor.needsUpdate = true;
  }

  // ---------- 1. Joueur suivant : la caméra vole vers lui, il bondit en tournant, son bandeau passe, puis on recule ----------
  tour(pid, infos, avant) {
    const w = this.world, p = w.people.get(pid); if (!p) return; const n = p.node, a = this.angle(n, 5.2, 3.1, 0.5), c = COLORS[p.color], D = SCENES.tour;
    this.lancer('tour', { reperes: [
      [0, () => { this.sfx('souffle'); this.ecran.tour(infos, c); if (avant !== undefined && avant !== pid) this.fait(avant, { bravo: 1.5 }); }],
      [0.75, () => { this.sfx('hop'); this.fait(pid, { sauts: [[0, 0.72, 1.5, a < 0 ? -1 : 1]], fete: [0.85, 1.85] }); }],
      [1.47, () => { const at = this.place(pid).clone(); this.sfx('pose2'); this.onde(at.clone().setY(at.y + 0.1), 2.6, c); w.burst(at.clone().setY(at.y + 0.1), c, 12, 0.7); this.confettis(at.clone().setY(at.y + 1.6), 34, 0.8, [c, '#ffffff', '#ffce3a']); }],
      [D - 0.75, () => this.ecran.tourSort()],
    ], cadre: (t, look, eye) => {
      const at = this.place(pid), g = this.gestes.get(pid) ? p.haut || 0 : 0, sol = at.y - g, b = this.base(n, 5.2) + mix(a * 1.5, a * 0.55, doux(0.5, 2.6, t)), d = mix(6.4, 5.2, doux(0.6, 2, t)), pres = V(at.x + sin(b) * d, sol + 3.1 - doux(0.8, 2.2, t) * 0.5, at.z + cos(b) * d), vise = V(at.x, sol + 1.15 + g * 0.45, at.z);
      const k = doux(0, 0.85, t), r = doux(D - 0.95, D, t), v = this.entre(this.eye0, pres, k); v.y += sin(k * PI) * min(7, this.eye0.distanceTo(pres) * 0.16); return [v.lerp(eye, r), this.entre(this.look0, vise, k).lerp(look, r)];
    } });
  }

  // ---------- 2. Étoile gagnée : elle descend en spirale, le joueur l'attrape au vol et la brandit ----------
  // prise : l’étoile attrapée (comet ou comet2) ; sinon elle vient d'ailleurs.
  achat(pid, { prise = null, n = 1, texte, sous, carte }) {
    const w = this.world, p = w.people.get(pid); if (!p) return; this.effets(); const a = this.angle(p.node, 6.8, 2.9, -0.42, 1.7, 0.2), T = this.trophee, D = SCENES.achat, bras = () => this.place(pid).clone().add(V(0, 3.15, 0)); let depart = null, sort = false;
    this.lancer('achat', { reperes: [
      [0, () => { this.sfx('scintille'); const C = prise && w[prise]; depart = C?.visible ? C.position.clone() : bras().add(V(0, 13, 0)); if (C) { w.prise = prise; C.visible = false; } T.visible = true; for (const q of w.people.values()) if (q !== p) this.fait(q.pid, { bravo: 9 }); }],
      [0.95, () => { this.sfx('hop'); this.fait(pid, { sauts: [[0, 0.62, 1.1, 1]], fete: [0.62, 9] }); }],
      [1.28, () => { this.sfx('comet'); this.ecran.titre(texte, sous, 'or'); const at = bras(); w.burst(at, '#ffc93a', 50); w.shake = 0.3; this.onde(this.place(pid).clone().setY(this.place(pid).y - (p.haut || 0) + 0.1), 3.6); }],
      ...[1.6, 2.1, 2.55, 3].map((t, i) => [t, () => { const at = this.place(pid), c = FETE[(i * 2) % 7], o = V(at.x + (i % 2 ? 2.4 : -2.4), at.y + 3.4 + (i % 3) * 0.5, at.z - 1.2); this.sfx('fusee'); w.burst(o, c, 30, 0.9); this.confettis(o, 22, 1); }]),
      [3.75, () => { sort = true; T.visible = false; const at = bras(); w.burst(at, '#ffe08a', 24, 0.7); this.sfx('pris'); this.ecran.versCarte(w.project(at), carte, n); }],
      [D - 0.55, () => this.ecran.titreSort()],
    ], pas: (t, dt) => {
      const but = bras(), k = doux(0, 1.28, t), r = (1 - k) * 1.5; T.position.copy(depart ?? but).lerp(but, k); T.position.x += sin(t * 9) * r; T.position.z += cos(t * 9) * r; T.position.y += t > 1.28 ? sin(t * 5) * 0.08 : 0; T.scale.setScalar(t < 1.28 ? 1 : 1 + 0.12 * elastique(t - 1.28)); T.userData.core.rotation.y += dt * (t < 1.28 ? 12 : 3.4);
      if (t < 1.28) this.trainee(T.position, 2); this.halo.visible = t > 1.28 && !sort; this.halo.position.copy(T.position); this.halo.scale.setScalar(7.5 * elastique(max(0, t - 1.28))); this.halo.material.rotation = t * 0.7;
    }, cadre: (t, look, eye) => {
      const at = this.place(pid), sol = at.y - (p.haut || 0), b = this.base(p.node, 6.8) + mix(a * 1.7, a * 0.2, doux(0.4, D - 0.8, t)), d = mix(8, 6.8, doux(0.9, 1.5, t)), pres = V(at.x + sin(b) * d, sol + mix(4.2, 2.9, doux(0.2, 1.4, t)), at.z + cos(b) * d), vise = V(at.x, sol + mix(2.7, 2.15, doux(0.6, 1.4, t)), at.z), k = doux(0, 0.7, t), r = doux(D - 0.7, D, t);
      return [this.entre(this.eye0, pres, k).lerp(eye, r), this.entre(this.look0, vise, k).lerp(look, r)];
    } });
  }

  // ---------- 3. Étoile qui change de place : elle traverse le ciel, la caméra la suit, puis elle s'écrase sur sa nouvelle case ----------
  // vol : « chute » au début de la partie, « nouvelle » après un achat, « envol » quand elle quitte sa case sous nos yeux.
  vol(node, { de = null, vol, quelle = 'comet', texte, sous }) {
    const w = this.world, N = w.board.nodes, n = N[node], m = N[de ?? node], envol = vol === 'envol', chute = vol === 'chute' || de === null, B = V(n.x, n.y + HAUT, n.z), sol = V(n.x, n.y + 0.45, n.z), D = SCENES[chute ? 'chute' : 'vol'], C = w[quelle]; this.effets();
    const A = envol ? V(m.x, m.y + HAUT, m.z) : chute ? V(n.x - 34, 42, n.z - 30) : V(m.x - 20, m.y + 26, m.z - 24), t0 = envol ? 1.15 : chute ? 0.6 : 0.5, t1 = chute ? 2.6 : 3.7, loin = A.distanceTo(B), h = min(20, 9 + loin * 0.16), a = this.angle(node, 9.5, 5.6, 0.45, 1, 0.2);
    const P1 = envol ? A.clone().add(V(0, h, 0)) : this.entre(A, B, 0.34).setY(max(B.y + h * 0.75, chute ? 30 : 14)), P2 = this.entre(A, B, 0.93).setY(B.y + (chute ? 20 : h)), P = V(), avant = V(), vit = V(0, 1, 0), suivi = A.clone();
    const arc = (k, o) => { const u = 1 - k; return o.set(0, 0, 0).addScaledVector(A, u * u * u).addScaledVector(P1, 3 * u * u * k).addScaledVector(P2, 3 * u * k * k).addScaledVector(sol, k * k * k); };
    w.prise = null; w.auSol[quelle] = node; C.visible = true;
    this.lancer('vol', { duree: D, quelle, reperes: [
      ...(envol ? [[0.1, () => this.sfx('scintille')]] : []),
      [t0, () => { this.sfx('file'); if (envol) { w.burst(A, '#ffc93a', 40); w.shake = 0.35; this.ecran.titre(texte, null, 'or', 1400); } }],
      [t1, () => { this.sfx('impact'); this.sfx('comet'); w.shake = 1; w.burst(sol, '#ffc93a', 60, 1.2); w.burst(sol, '#ffffff', 26, 0.8); this.onde(sol, 6); this.colonne.visible = true; for (const p of w.people.values()) this.fait(p.pid, { sauts: [[Math.random() * 0.12, 0.45, 0.6, 0]] }); }],
      [t1 + 0.14, () => this.onde(sol, 3.6, '#ffb347')], [t1 + 0.35, () => { this.ecran.titre(envol ? 'Elle est tombée ici !' : texte, sous, 'or'); this.confettis(B, 50, 1.1); }],
      [D - 0.5, () => this.ecran.titreSort()],
    ], comete: (t, dt) => { // position de l’étoile, et son étirement dans le sens de la marche
      C.visible = envol || t > t0 - 0.1; const c = C.userData.core; c.rotation.y += dt * (t < t1 ? 9 : 1.6);
      if (t < t0) { P.copy(A); if (envol) { const k = doux(0, t0, t); P.y -= sin(k * PI * 0.9) * 1.1; P.x += sin(t * 46) * 0.09 * k; C.scale.set(1 + k * 0.35, 1 - k * 0.3, 1 + k * 0.35); this.trainee(P, 1, 1.4); } }
      else if (t < t1) { const k = (t - t0) / (t1 - t0); arc(envol ? k * k * (0.55 + 0.45 * k) : k ** 1.15, P); vit.copy(P).sub(avant); C.scale.setScalar(2.1); C.rotation.y = Math.atan2(w.eye.x - P.x, w.eye.z - P.z); const cy = cos(C.rotation.y), dx = vit.x * cy - vit.z * sin(C.rotation.y), but = Math.atan2(dx, -vit.y); let ec = (but - C.rotation.z) % (2 * PI); if (ec > PI) ec -= 2 * PI; if (ec < -PI) ec += 2 * PI; C.rotation.z += ec * (t - t0 < 0.1 ? 1 : 1 - exp(-dt * 9)); this.trainee(P, 7, 1.1, 2.4); }
      else { const u = t - t1; P.copy(sol).lerp(B, elastique(max(0, u - 0.12) * 0.75)); for (const r of ['y', 'z']) { C.rotation[r] = Math.atan2(sin(C.rotation[r]), cos(C.rotation[r])) * exp(-dt * 6); } const e = exp(-u * 5) * cos(u * 16) * 0.5; const z = 2.1 - 1.1 * doux(0, 0.8, u); C.scale.set(z + e, z - e, z + e); const o = this.colonne; o.visible = u < 1.5; o.position.set(sol.x, sol.y + 11, sol.z); const k = 1 - doux(0.2, 1.5, u); o.scale.set(1.15 * k, 22, 1.15 * k); }
      avant.copy(P); C.position.copy(P); suivi.lerp(P, 1 - exp(-dt * 9)); this.halo.visible = t > t0 && t < t1; this.halo.position.copy(P); this.halo.scale.setScalar(6); this.halo.material.rotation = t * 1.6;
    }, cadre: (t, look, eye) => {
      const u = doux(t0 - 0.2, t1 - 0.25, t), b = this.base(node, 9.5) + mix(a, a * 0.2, doux(t1, D, t)), but = V(n.x + sin(b) * 9.5, n.y + 5.6, n.z + cos(b) * 9.5), pres = envol ? V(m.x + sin(m.azimut ?? 0) * 10.5, m.y + 6.2, m.z + cos(m.azimut ?? 0) * 10.5) : chute ? V(w.board.vaste ? n.x - 14 : n.x * 0.5, w.board.salon ? 32 : 23, n.z + 30) /* Roquettes : jamais loin de la case */ : V(m.x + sin(m.azimut ?? 0) * 12, m.y + 5.2, m.z + cos(m.azimut ?? 0) * 12), k = doux(0, 0.7, t), r = doux(D - 0.7, D, t);
      const v = this.entre(this.entre(this.eye0, pres, k), but, u); v.y += sin(u * PI) * min(13, loin * 0.17); const vise = t < t1 ? suivi.clone().lerp(V(n.x, n.y + 1.5, n.z), doux(t1 - 0.7, t1, t) * 0.7) : this.entre(suivi, V(n.x, n.y + 2.1, n.z), 0.75); return [v.lerp(eye, r), this.entre(this.look0, vise, k).lerp(look, r)];
    } });
  }

  // ---------- 3 bis. Lieux et événements de Brumebourg : le quartier joue sa scène (brume/quartiers), la régie tient la caméra ----------
  // Le quartier rend { reperes, pas(t, dt), oeil, vise, fin } ; oeil et vise : points fixes ou fonctions du temps. Sans lui, la caméra reste près du joueur.
  lieu(m) {
    const w = this.world, p = w.people.get(m.pid), D = SCENES[m.lieu]; if (!p) return; const at = this.place(m.pid).clone(), q = w.board.lieu?.(m.lieu, { ...m, joueur: p, at, monde: w, regie: this, duree: D }) ?? {};
    const lu = (f, t, sinon) => (typeof f === 'function' ? f(t) : f) ?? sinon, base = [V(at.x + 3.2, at.y + 5, at.z + 9.5), V(at.x, at.y + 1.6, at.z - 0.6)];
    if (m.lieu === 'barque' && !q.traversee) { const n = w.board.nodes[m.node]; p.node = m.node; p.moves = [{ to: V(n.x, n.y + w.lift(0), n.z), dur: D - 0.8, hop: 5 }]; }
    this.lancer(m.lieu, { duree: D, reperes: q.reperes ?? [[0.2, () => this.sfx('scintille')]], pas: q.pas ?? null, fin: q.fin ?? null, cadre: m.lieu === 'barque' && !q.oeil ? null : (t, look, eye) => { const k = doux(0, 0.8, t), r = doux(D - 0.75, D, t); return [this.entre(this.eye0, lu(q.oeil, t, base[0]), k).lerp(eye, r), this.entre(this.look0, lu(q.vise, t, base[1]), k).lerp(look, r)]; } });
  }

  // ---------- 4. Annonce d'un mini-jeu : tout le monde saute sur le plateau, le rideau tombe, la carte du jeu s'affiche, le rideau s'ouvre ----------
  // tirage : à la fin d'un tour, le manège choisit le mini-jeu derrière le rideau, juste avant sa carte.
  annonce(infos, entrer, court = false, tirage = null) {
    const w = this.world, D = SCENES[tirage ? 'tirage' : court ? 'objet' : 'annonce'], d = court ? 0.1 : 1.65, o = D - 0.75; let ferme = false; const roue = tirage ? SCENES.tirage - SCENES.annonce : 0, noir = d + roue + 0.5;
    this.lancer('annonce', { duree: D, saut: o - 0.05, reperes: [
      ...(court ? [] : [[0, () => { this.sfx('fanfare'); this.ecran.titre(infos.cri, null, 'geant'); [...w.people.values()].forEach((p, i) => { const r = (i % 4) * 0.09; this.fait(p.pid, { sauts: [[r, 0.5, 0.9, 0], [r + 0.55, 0.5, 0.9, 0], [r + 1.1, 0.5, 0.9, 0]] }); }); const at = w.look.clone(); this.confettis(at.setY(at.y + 2.4), 70, 1.5); }]]),
      [d, () => { this.sfx('rideau'); this.ecran.fermer(0.42); this.ecran.titreSort(); }],
      ...(tirage ? [[d + 0.3, () => this.ecran.tirage(tirage, infos.id, roue - 1.1, this.sfx)], [d + roue + 0.3, () => this.ecran.tirageSort()]] : []),
      [d + roue + 0.45, () => { this.ecran.carte(infos, !!tirage); }], [d + roue + 0.62, () => this.sfx('annonce')],
      [noir, () => { ferme = true; entrer(); }, true],
      [o - 0.05, () => { this.ecran.carteSort(); this.sfx('rideau'); }],
      [o + 0.05, () => this.ecran.ouvrir(0.65)],
    ], cadre: (t, look, eye) => {
      if (ferme) return null; const k = doux(0, 1.9, t), c = w.board.centre ?? (w.board.brume ? V(2, 0, 2) : V(0, 0, 0)), l = this.look0.clone().lerp(c, k * 0.55), b = mix(0, 0.5, k); return [this.entre(this.eye0, V(l.x + sin(b) * 26, w.board.centre ? 34 : 25, l.z + cos(b) * 26), k), l];
    } });
  }

  // ---------- 5. Entrée des joueurs : la caméra passe devant eux, chacun saute à l'appel de son portrait ----------
  entree(infos) {
    const w = this.world, gens = infos.gens.map((g) => w.people.get(g.pid)).filter((p) => p?.goal), D = SCENES.entree, pas = min(0.24, 1.5 / max(1, gens.length)); if (!gens.length) return;
    const c = gens.reduce((o, p) => o.add(p.goal), V()).divideScalar(gens.length), large = max(1.5, ...gens.map((p) => Math.hypot(p.goal.x - c.x, p.goal.z - c.z)));
    this.lancer('entree', { reperes: [
      [0, () => { this.ecran.ouvrir(0.5, true); this.ecran.entree(infos); this.sfx('rideau'); }],
      ...infos.gens.map((g, i) => [0.45 + i * pas, () => { this.sfx(`cloche${3 - (i % 4)}`); this.fait(g.pid, { sauts: [[0, 0.5, 0.95, i % 2 ? 1 : -1]] }); const p = w.people.get(g.pid); if (p) w.burst(p.h.root.position.clone().setY(p.h.root.position.y + 0.4), infos.equipes ? TEAM_COLORS[infos.equipes[g.pid]] : COLORS[p.color], 8, 0.6); }]),
      [D - 0.55, () => this.ecran.entreeSort()],
    ], cadre: (t, look, eye) => {
      const dir = eye.clone().sub(look).setY(0).normalize(), a0 = Math.atan2(dir.x, dir.z), b = a0 + mix(0.62, -0.42, doux(0, D * 0.8, t)), d = min(eye.distanceTo(look) * 0.8, 5.2 + large * 1.05), r = doux(D * 0.6, D, t), v = V(c.x + sin(b) * d, c.y + 2.5 + large * 0.34, c.z + cos(b) * d); return [v.lerp(eye, r), V(c.x, c.y + 0.9, c.z).lerp(look, r)];
    } });
  }

  // ---------- 6. Fin : « Terminé ! », puis la caméra plonge sur les gagnants ----------
  fin(infos, court) {
    const w = this.world, G = infos.gens.map((g) => w.people.get(g.pid)).filter((p) => p && p.alive && p.h.root.visible && p.h.root.scale.x > 0.5 && p.h.root.position.y > -2 && !(p.goal?.y < -2)), D = SCENES[court ? 'finCourte' : 'fin'], d = court ? 0.15 : 1.15, libre = !court && G.length && !w.arena?.vues?.(w);
    // Où sont les gagnants ? On le regarde juste avant d'y aller : ils ont fini de glisser à leur place. Trop dispersés, on en montre un de près.
    let c = null, large = 0, tourne = 0; const vise = (base) => { if (c) return; c = G.reduce((o, p) => o.add(p.h.root.position), V()).divideScalar(G.length); large = Math.max(0, ...G.map((p) => p.h.root.position.distanceTo(c))); if (large > 3.2) { const m = c; c = G.reduce((a, b) => (b.h.root.position.distanceTo(m) < a.h.root.position.distanceTo(m) ? b : a)).h.root.position.clone(); large = 0.6; } tourne = this.degage(c, base, 5.6 + large * 1.7, 2.4 + large * 0.45); };
    const fete = (n) => { if (!libre) return; for (const p of G) this.confettis(p.h.root.position.clone().add(V(0, 2.6, 0)), Math.ceil(n / G.length), 1.1); };
    this.lancer('fin', { duree: D, reperes: [
      ...(court ? [] : [[0, () => { this.sfx('sifflet'); this.ecran.titre('Terminé !', null, 'tampon'); w.shake = 0.35; }]]),
      [d, () => { this.sfx('win'); infos.voix?.(); this.ecran.gagnants(infos); for (const g of infos.gens) { const p = w.people.get(g.pid); if (p) { p.cheer = true; p.stun = false; w.victoire(g.pid, 0.65); } } if (libre) for (const p of G) this.fait(p.pid, { sauts: [[0, 0.6, 1.3, 1]], fete: [0.6, 9] }); fete(80); }],
      ...(court ? [] : [[d + 0.75, () => { this.sfx('fusee'); fete(50); }], [d + 1.5, () => { this.sfx('fusee'); fete(50); }]]),
      [D - 0.35, () => this.ecran.gagnantsSort()],
    ], cadre: !libre ? null : (t, look, eye) => {
      if (t < d - 0.1) return [look.clone().lerp(eye, 1 - 0.1 * doux(0, d, t)), look]; const dir = eye.clone().sub(look).setY(0); if (dir.lengthSq() < 0.01) dir.set(0, 0, 1); const b0 = Math.atan2(dir.x, dir.z); vise(b0); const b = b0 + tourne + mix(0.35, -0.3, doux(d, D, t)), e = 5.6 + large * 1.7, pres = V(c.x + sin(b) * e, c.y + 2.4 + large * 0.45, c.z + cos(b) * e), k = doux(d - 0.1, d + 0.75, t), z = 1 - 0.1 * doux(0, d, t);
      for (const p of G) p.regard = Math.atan2(pres.x - p.h.root.position.x, pres.z - p.h.root.position.z) + (w.arena?.id === 'peinture' ? 1.1 : 0); // ils se tournent vers nous (de côté s'ils tiennent un rouleau)
      return [this.entre(look.clone().lerp(eye, z), pres, k), this.entre(look, V(c.x, c.y + 1.75, c.z), k)];
    } });
  }
}
