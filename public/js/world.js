// Scène 3D : plateau, personnages, caméra, effets.
import { Des } from './des.js';
import { Fleches } from './fleches.js';
import { Gains } from './gains.js';
import { Atelier } from './atelier.js';
import * as THREE from 'three';
import { RECUL } from '/shared/animations.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { COLORS, TEAM_COLORS } from '/shared/content.js';
import { makeHuman as simple } from './people.js';
import { makeHuman as sculpted, ready } from './brume/humain.js';
import { duree as dureeEmote } from './brume/emotes.js';
import { connu } from './brume/perso.js';
import { buildBoard } from './board.js';
import { makeComet } from './etoile.js';
import { buildArena, buildPodium } from './arena.js';
import { pastille } from './arenes/bousculade.js';
import { Stage } from './brume/stage.js';
import { buildSalon, salonReady } from './salon3d.js';
import { canvasTexture, dispose, toon, solid, part } from './geo.js';
import { creerKart, enKart, place as placeKart, capCase, surTrajet } from './karts.js';

const makeHuman = (color, perso) => (ready() ? sculpted : simple)(color, perso);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const COMETES = ['comet', 'comet2']; // la deuxième n'existe qu'à partir de 5 joueurs
const damp = (k, dt) => 1 - Math.exp(-k * dt);

export class World {
  constructor(canvas, tags) {
    this.tags = tags;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(42, 1, 0.5, 400);
    this.hemi = new THREE.HemisphereLight('#dff1ff', '#8a7460', 1.5);
    this.sun = new THREE.DirectionalLight('#fff', 2.6); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.04;
    Object.assign(this.sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 });
    this.scene.add(this.hemi, this.sun, this.sun.target);
    this.look = V(); this.eye = V(0, 30, 45); this.people = new Map(); this.time = 0; this.mode = 'lobby'; this.shake = 0; this.zoom = this.zoomBut = 1;
    this.makeSea(); this.makeClouds(); this.makeParticles(); this.des = new Des(this); this.fleches = new Fleches(this); this.gains = new Gains(this); this.atelier = new Atelier(this, makeHuman);
    for (const c of COMETES) { this[c] = makeComet(); this[c].visible = false; this.scene.add(this[c]); } this.auSol = {}; this.prise = null; // auSol : case de chaque étoile, prise : celle qu'un joueur vient d'attraper
    this.pointer = solid([part(new THREE.ConeGeometry(0.55, 1.1, 5), '#fff', { r: [Math.PI, 0, 0] })], { emissive: '#ffb81c', emissiveIntensity: 0.8 });
    this.pointer.visible = false; this.scene.add(this.pointer);
    this.stage = null; this.faces2d = {};
    addEventListener('resize', () => this.resize()); this.resize();
  }
  resize() {
    this.renderer.setSize(innerWidth, innerHeight, false);
    this.camera.aspect = innerWidth / Math.max(1, innerHeight); this.camera.updateProjectionMatrix(); this.stage?.resize();
  }

  // ---------- Décor ----------
  makeSea() {
    this.seaU = { t: { value: 0 }, sea: { value: new THREE.Color() }, far: { value: new THREE.Color() } };
    this.sea = new THREE.Mesh(new THREE.CircleGeometry(220, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      uniforms: this.seaU,
      vertexShader: 'varying vec3 p; void main(){ vec4 w = modelMatrix * vec4(position,1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float t; uniform vec3 sea, far; varying vec3 p;
        void main(){
          float n = sin(p.x*.55+t*.9+sin(p.z*.31)*1.6) + sin(p.z*.7-t*.7+sin(p.x*.23)*1.9) + sin((p.x+p.z)*.38+t*.5);
          vec3 c = mix(sea*.82, sea*1.3, .5+n/6.); c += smoothstep(2.05,2.25,n)*.28;
          gl_FragColor = vec4(mix(c, far, smoothstep(45.,170.,length(p.xz))), 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` }));
    this.sea.position.y = -1.15; this.scene.add(this.sea);
  }
  makeClouds() {
    const g = new THREE.SphereGeometry(1, 10, 8); this.clouds = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const c = solid([[0, 0, 0, 2.4], [2.2, -0.3, 0.3, 1.7], [-2.1, -0.3, 0, 1.8], [0.9, 0.7, -0.4, 1.6]].map(([x, y, z, s]) => part(g, '#ffffff', { p: [x, y, z], s: [s, s * 0.62, s] })), { emissive: '#fff', emissiveIntensity: 0.12 });
      c.castShadow = false; const a = (i / 9) * 6.28; c.position.set(Math.cos(a) * (58 + (i % 3) * 12), 7 + (i % 4) * 3, Math.sin(a) * (54 + (i % 2) * 14)); c.scale.setScalar(1 + (i % 3) * 0.5);
      this.clouds.add(c);
    }
    this.scene.add(this.clouds);
  }
  setMap(id) {
    if (this.board?.map.id === id) return;
    if (this.board) { this.board.quitter?.(); dispose(this.board.root); }
    this.zoom = this.zoomBut = 1; this.board = buildBoard(id, this.renderer); if (this.board.ctx) this.board.ctx.monde = this; this.board.gens = () => this.people.values(); this.scene.add(this.board.root);
    const { sky, sea, sun } = this.board.theme;
    if (this.stage?.on) this.stage.leave();
    this.scene.background?.dispose?.();
    this.scene.background = canvasTexture(4, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, sky[0]); g.addColorStop(0.62, sky[1]); g.addColorStop(1, sky[1]); c.fillStyle = g; c.fillRect(0, 0, 4, 256); });
    this.scene.fog = new THREE.Fog(sky[1], 70, 210);
    this.seaU.sea.value.set(sea); this.seaU.far.value.set(sky[1]); this.sun.color.set(sun);
    this.board.root.visible = !this.arena; this.dress();
  }
  // Plateau à décor dédié : active sa mise en scène, hors mini-jeux.
  get fancy() { return !!this.board?.brume && !this.arena; }
  get staged() { return this.arena ? (this.arena.modele ? this.arena : null) : this.board?.brume ? this.board : null; }
  dress() {
    const f = this.staged; this.sea.visible = this.clouds.visible = !f; document.body.classList.toggle('brume', !!this.board?.brume);
    if (f) { this.stage ??= new Stage(this.renderer, this.scene, this.camera, this.hemi, this.sun); this.stage.enter(f); if (this.arena) this.stage.setNight(false, true); else if (this.state) this.mood(true); } else if (this.stage?.on) { const { fog, background } = this.scene; this.stage.leave(); if (background) Object.assign(this.scene, { fog, background }); }
  }
  setArena(id) {
    if ((this.arena?.id ?? null) === id) return;
    this.arena?.quitte?.(this); if (this.arena) dispose(this.arena.root);
    this.arena = !id ? null : id === 'podium' ? buildPodium() : id === 'salon' ? buildSalon(this.renderer, this) : buildArena(id, this.renderer);
    if (this.arena) this.scene.add(this.arena.root);
    this.board.root.visible = !this.arena; if (this.arena) this.comet.visible = this.comet2.visible = false;
    this.sea.position.y = this.arena ? -9 : -1.15; this.sun.shadow.intensity = 1; this.snap = null; this.dress(); this.karts();
    for (const p of this.people.values()) { p.moves = []; p.regard = null; p.haut = p.vire = 0; p.h.root.visible = true; p.stun = p.cheer = false; p.h.root.scale.setScalar(1); p.h.root.rotation.set(0, p.h.root.rotation.y, 0); if (!this.arena) p.h.root.position.copy(this.rest(p)); }
  }

  // ---------- Joueurs ----------
  setState(s, mine) {
    this.setMap(s.settings.map); this.state = s; this.mine = mine;
    const ids = new Set(s.players.map((p) => p.pid));
    for (const [pid, p] of this.people) if (!ids.has(pid)) { dispose(p.h.root); p.tag.remove(); this.dropRing(p); this.people.delete(pid); }
    for (const pl of s.players) {
      let p = this.people.get(pl.pid);
      if (!p || p.color !== pl.color || p.perso !== (pl.perso ?? null)) {
        const old = p; if (p) { dispose(p.h.root); p.tag.remove(); this.dropRing(p); }
        const tag = document.createElement('div'); tag.className = 'tag'; this.tags.append(tag);
        p = { pid: pl.pid, color: pl.color, perso: pl.perso ?? null, h: makeHuman(pl.color, pl.perso), tag, node: pl.node ?? 0, moves: [], speed: 0, last: V() };
        this.people.set(pl.pid, p); this.scene.add(p.h.root);
        p.h.root.position.copy(old ? old.h.root.position : this.rest(p));
      }
      if (pl.style && p.demarche !== pl.style.demarche) p.h.regleDemarche?.(p.demarche = pl.style.demarche); p.favori = pl.style?.favori ?? null; p.modele = pl.kart ?? null; p.name = pl.name; p.tag.style.setProperty('--c', COLORS[pl.color]); p.tag.classList.toggle('mine', mine.has(pl.pid)); p.tag.classList.toggle('mini', !!this.arena?.modele);
      if (s.phase === 'board' && pl.node !== undefined && p.node !== pl.node && !p.moves.length) { p.node = pl.node; }
      if (s.phase === 'lobby') { p.node = this.board.map.depart ?? 0; p.cheer = false; }
    }
    if (s.phase === 'board' || s.phase === 'lobby') this.setArena((s.phase === 'lobby' && salonReady()) || (s.voyage && this.arena?.id === 'salon') ? 'salon' : null); // le salon est une scène à part ; il reste là le temps de l'envol (voyage.js)
    this.mode = s.phase === 'lobby' ? 'lobby' : this.arena ? 'mini' : 'board'; this.karts();
    if (s.phase === 'lobby') this.prise = null;
    for (const c of COMETES) {
      const la = s[c] ?? null, show = la !== null && ['board', 'intro'].includes(s.phase) && !this.arena && s.settings.mode === 'plateau', garde = la !== null && ['intro', 'mini'].includes(s.phase); // elle reste à sa place pendant un mini-jeu
      if (show && this.auSol[c] !== la) { const n = this.board.nodes[la]; this[c].position.set(n.x, n.y + 26, n.z); this.auSol[c] = la; }
      if (!show && !garde) this.auSol[c] = null;
      this[c].visible = show && this.prise !== c;
    }
    this.board.etat?.(s);
    if (!this.arena) this.mood(s.phase === 'lobby');
    if (this.board.gate) this.board.gate.visible = s.closed === this.board.map.tide;
    for (const [id, [v, blue]] of this.board.vs) { const used = s.phase !== 'lobby' && s.usedVs.includes(id); v.visible = !used; blue.visible = used; }
  }
  // Deux tours de nuit, deux tours de jour.
  mood(now) { const s = this.state; this.stage?.setNight(!this.board.toujoursJour && (!!this.board.toujoursNuit || (!s.tuto && !s.voyage && (s.phase === 'lobby' || Math.floor((Math.max(1, s.turn) - 1) / 2) % 2 === 0))), now); } // le tuto se regarde de jour
  // Karts : posés sous les personnages sur le plateau qui en a, retirés dans le salon et les mini-jeux.
  get kart() { return !!this.board && enKart(this.board.map.id) && !this.arena; }
  karts() {
    for (const p of this.people.values()) {
      const veut = this.kart ? `${p.modele}:${p.color}` : null; if ((p.kart?.cle ?? null) === veut && (!p.kart || p.kart.g.parent === p.h.root)) continue; p.kart?.g.removeFromParent(); p.kart = null;
      if (veut) { p.kart = creerKart(p.modele, p.color); p.kart.cle = veut; p.h.root.add(p.kart.g); if (!p.moves.length) { const n = this.board.nodes[p.node]; if (n) { p.h.root.position.copy(this.rest(p)); p.h.root.rotation.y = capCase(this.board.nodes, n); } } }
    }
  }
  rest(p) {
    const n = this.board.nodes[p.node] || this.board.nodes[0];
    if (n.type === 'D') { if (this.state?.active === p.pid && this.mode === 'board') return V(n.x, n.y + 0.06, n.z); const a = ((p.color % 8) / 8) * 6.2832 + 0.3927; return V(n.x + Math.cos(a) * n.r, n.y + 0.14, n.z + Math.sin(a) * n.r); } // place du départ : chacun sur la dalle de sa couleur
    const mates = [...this.people.values()].filter((q) => q.node === p.node);
    if (!mates.includes(p)) mates.push(p);
    if (this.kart) { const act = this.state?.active, ordre = [...mates].sort((a, b) => (b.pid === act) - (a.pid === act) || a.pid - b.pid); return placeKart(n, ordre.indexOf(p), capCase(this.board.nodes, n)); }
    if (mates.length < 2 || (this.state?.active === p.pid && this.mode === 'board')) return V(n.x, n.y + this.lift(0), n.z);
    const i = mates.indexOf(p), a = (i / mates.length) * 6.28 + 0.4, r = mates.length > 4 ? 1.45 : 1.05;
    return V(n.x + Math.cos(a) * r, n.y + this.lift(r), n.z + Math.sin(a) * r);
  }
  lift(r) { return this.board.lift ? this.board.lift(r) : this.board.brume && r > 1.2 ? 0.1 : 0.24; }
  step(pid, node, ms = 400) {
    const p = this.people.get(pid); if (!p) return;
    const d = this.board.nodes[p.node], route = d?.trajets?.[node]; p.node = node; const n = this.board.nodes[node];
    if (d?.type === 'D') { p.moves = [...d.via.map(([x, z, y]) => V(x, y + 0.08, z)), V(n.x, n.y + this.lift(0), n.z)].map((to, i) => ({ to, dur: i ? 0.42 : 0.5, hop: 0.7 })); return; }
    if (route) { // longues rues de Roquettes : la même foulée, répétée le long des virages
      const roule = this.kart, pts = route.map((q) => V(q[0], q[1] - (roule ? 0.06 : 0), q[2])); /* roues au ras de la route */ pts[pts.length - 1].set(n.x, n.y + (roule ? 0.03 : this.lift(0)), n.z); let l = 0; const cumul = pts.map((q, i) => (l += i ? q.distanceTo(pts[i - 1]) : 0));
      p.moves.push({ to: pts.at(-1), pts, cumul, dur: ms / 1000 - 0.02, hop: roule ? 0 : 0.85, roule, pas: Math.max(1, Math.round(l / 5.3)) }); if (roule) p.conduit = pid; if (p.moves.length > 3) p.moves.shift(); return;
    }
    p.moves.push({ to: V(n.x, n.y + this.lift(0), n.z), dur: 0.36, hop: 0.85 });
    if (p.moves.length > 3) p.moves.shift();
  }
  // Prout géant : le joueur est renvoyé en arrière case par case, face à l'arbre, dans un nuage vert. Vers la place du départ, il repasse sous l'arche.
  renvoie(pid, nodes) {
    const p = this.people.get(pid); if (!p || !nodes.length) return; const N = this.board.nodes, pts = nodes.flatMap((i) => { const n = N[i], ici = V(n.x, n.y + this.lift(0), n.z); return n.type === 'D' ? [...n.via.map(([x, z, y]) => V(x, y + 0.08, z)).reverse(), V(n.x, n.y + 0.06, n.z)] : [ici]; });
    p.node = nodes.at(-1); p.moves = pts.map((to, i) => { const fin = i === pts.length - 1, m = { to: fin ? to : to.setY(to.y + 1.15), dur: RECUL.PAS * (fin ? 1.4 : 1), hop: fin ? 0.9 : 0, gaz: true, boom: fin }; m.cap = () => Math.atan2(m.from.x - m.to.x, m.from.z - m.to.z) + Math.sin(this.time * 17) * 0.35; return m; });
  }
  // Playtest : tout le monde est posé sur sa case d'un coup, et la caméra suit sans traverser la map.
  poser() {
    for (const p of this.people.values()) { const q = this.state.players.find((o) => o.pid === p.pid); p.node = q?.node ?? p.node; p.moves = []; } for (const p of this.people.values()) p.h.root.position.copy(this.rest(p));
    const a = this.people.get(this.state.active); this.focus = null; if (a) { this.look.copy(a.h.root.position).add(V(0, 0.8, 0)); this.tour = undefined; this.eye.copy(this.look).add(this.recul(a)); }
  }
  // Case du plateau sous la souris ou le doigt, ou -1.
  caseSous(x, y) {
    let mieux = -1, dist = 1; for (const n of this.board.nodes) { if (n.type === 'D') continue; const [cx, cy, devant] = this.project(V(n.x, n.y + 0.25, n.z)); if (!devant) continue; const r = Math.abs(this.project(V(n.x + 1.25, n.y + 0.25, n.z))[0] - cx), d = Math.hypot(x - cx, (y - cy) * 1.4) / Math.max(12, r); if (d < dist) { dist = d; mieux = n.id; } }
    return mieux;
  }
  warp(moves, how) {
    for (const [pid, node] of moves) {
      const p = this.people.get(pid); if (!p) continue;
      this.burst(p.h.root.position, how === 'launch' ? '#ffc62e' : '#a76bff', 26);
      p.node = node; const n = this.board.nodes[node];
      p.moves = [{ to: V(n.x, n.y + this.lift(0), n.z), dur: 1.3, hop: 11, spin: how === 'spin', boom: true }];
    }
  }
  focusNode(id, secs = 2.8) { const n = this.board.nodes[id]; this.focus = { azimut: n.azimut, at: V(n.x, n.y + 1, n.z), until: this.time + secs }; }
  point(id) { if (id === null) this.fleches.cacher(); this.pointer.visible = id !== null; if (id !== null) { const n = this.board.nodes[id]; this.pointer.position.set(n.x, n.y + 3, n.z); this.pointAt = n.y; } }
  headOf(pid) { const p = this.people.get(pid); return p ? p.h.root.position.clone().add(V(0, p.kart ? 2.95 : 2.3, 0)) : V(); }

  startMini(msg, soft = false) {
    if (this.arena?.id === msg.id && !this.arena.reset) { dispose(this.arena.root); this.arena = null; } // décor remis à neuf pour chaque manche
    this.setArena(msg.id); this.mode = 'mini'; this.teams = msg.teams;
    this.arena.reset?.(msg);
    for (const p of this.people.values()) { p.goal = p.regard = p.victoire = null; p.haut = p.vire = 0; p.h.root.visible = p.cheer = p.stun = false; p.seat = undefined; p.wait = 0.75; p.drop = 0; p.h.root.scale.setScalar(1); p.rush = p.squash = p.coup = 0; p.saut = p.depart = null; if (p.ring) p.ring.material.uniforms.full.value = 1; }
    this.applySnap(msg.snap);
    for (const p of this.people.values()) if (p.goal) { p.h.root.position.copy(p.goal); p.h.root.rotation.y = p.ang; }
    if (!soft) this.eye.set(this.arena.cam[0], this.arena.cam[1] + 12, this.arena.cam[2] + 14);
  }
  // Appui sur le bouton de saut : le personnage part tout de suite à l'écran, sans attendre la réponse du serveur.
  appui(pid) { const p = this.people.get(pid); if (p) this.arena?.appui?.(p); }
  applySnap(s) {
    if (!this.arena) return;
    this.snap = s;
    for (const [pid, x, y, z, ang, alive, stun, score] of s.p) {
      const p = this.people.get(pid); if (!p) continue;
      p.goal = V(x, y, z); p.ang = ang; p.alive = alive; p.stun = !!stun; p.score = score;
    }
    for (const f of s.fx || []) {
      if (this.arena.fx?.(f, this)) continue; const [k, x, z] = f;
      if (!(k in { coin: 1, boom: 1, hit: 1, zap: 1 })) continue; // simples sons
      this.burst(V(x, 0.8, z), { coin: '#ffd23f', boom: '#ff5a2b', hit: '#ffffff', zap: '#ffe14d' }[k], k === 'boom' ? 34 : 12);
      if (k === 'boom' || k === 'hit') this.shake = 0.35;
    }
  }
  podium(rank) {
    this.setArena('podium'); this.mode = 'mini'; this.teams = null;
    const top = [[0, 1.8, 0], [-2.3, 1.2, 0], [2.3, 0.8, 0]];
    rank.forEach((r, i) => {
      const p = this.people.get(r.pid); if (!p) return;
      const pos = top[i] || [(i - 5) * 1.5 + (i > 5 ? 0.6 : 0) + 0.2, 0, 3.4];
      p.goal = V(...pos); p.h.root.position.copy(p.goal); p.ang = 0; p.alive = 1; p.cheer = i < 3; p.victoire = null; if (!i) this.victoire(r.pid, 1.2);
    });
    this.eye.set(0, 12, 26);
  }

  // ---------- Effets ----------
  makeParticles() {
    this.parts = []; this.pm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.16, 1), new THREE.MeshBasicMaterial(), 400);
    this.pm.frustumCulled = false; this.pm.count = 0; this.pm.setColorAt(0, new THREE.Color()); this.scene.add(this.pm);
  }
  burst(at, color, n = 18, force = 1) {
    for (let i = 0; i < n && this.parts.length < 400; i++) {
      const a = Math.random() * 6.28, s = 2 + Math.random() * 5;
      this.parts.push({ p: at.clone(), v: V(Math.cos(a) * s, 3 + Math.random() * 6, Math.sin(a) * s).multiplyScalar(force), life: 0.6 + Math.random() * 0.5, c: new THREE.Color(color) });
    }
  }
  // ---------- Image ----------
  frame(dt) {
    this.dt = dt; this.regie?.avance(dt); this.time += dt; this.sort?.avance(dt); this.seaU.t.value = this.time; this.clouds.rotation.y += dt * 0.006;
    for (const p of this.people.values()) { this.movePerson(p, dt); this.moveRing(p); }
    if (this.arena && this.snap) this.arena.update(this.snap.x, dt, this.people, this);
    for (const p of this.people.values()) if (this.fete(p)) this.joueFete(p, dt);
    for (const c of COMETES) {
      const o = this[c]; if (this.regie?.s?.comete && this.regie.s.quelle === c) { this.regie.s.comete(this.regie.s.t, dt); continue; }
      if (!o.visible) continue; const n = this.board.nodes[this.auSol[c]]; if (!n) continue;
      o.position.lerp(V(n.x, n.y + 3.7 + Math.sin(this.time * 2 + (c === 'comet2' ? 2 : 0)) * 0.18, n.z), damp(3.5, dt)); o.userData.core.rotation.y += dt * 1.6;
    }
    if (this.pointer.visible) { this.pointer.position.y = (this.pointAt || 0) + 2.6 + Math.sin(this.time * 6) * 0.35; this.pointer.rotation.y += dt * 3; }
    this.des.avance(dt); this.fleches.avance(dt); this.gains.avance(); this.atelier.avance(dt); this.moveParticles(dt); this.moveCamera(dt);
    if (this.arena?.id === 'salon' && (this.board?.etalonne || this.board?.complet) && !this.board.chaud) this.chauffe();
    if (this.staged) {
      const plan = this.overview && this.mode === 'board'; this.stage.update(dt, this.time, plan); if (this.regie?.s?.net?.()) Object.assign(this.stage.fog, { near: 300, far: 600 }); if (this.zoom > 1 && !plan) { const d = this.camera.position.distanceTo(this.look) * (1 - 1 / this.zoom); this.stage.fog.near += d; this.stage.fog.far += d; } if (!this.arena) this.board.regard?.copy(this.look); if (this.sort?.actif) this.sort.eclaire(); else if (!this.arena) this.board.update(this.time, dt, this.stage.night, COMETES.map((c) => (this[c].visible ? this[c].position : null)), this.stage.pointScale); this.degager(dt, plan); this.atelier.vignettes(); if (!this.partage()) this.stage.render(plan ? this.mapCamera() : this.camera, plan && this.board.optim?.carte && !this.parts.length ? this.state : null);
    } else { if (this.sort?.actif) this.sort.eclaire(); this.renderer.render(this.scene, this.camera); }
    this.placeTags();
  }
  // Part de la map prête à jouer, de 0 à 1 : décor lu, puis envoyé à la carte graphique. « presse » : on n'attend plus la seconde partie, qui se finira en jouant.
  pret(presse = false) {
    const b = this.board, lu = b.avancee?.() ?? 1; if (lu < 1) return lu * 0.85;
    if (presse || b.chaud || this.arena?.id !== 'salon' || !(b.etalonne || b.complet)) return 1;
    const c = b.chauffe, k = c?.lots ? c.etape / (c.lots.length + 1) : 0; return b.avancee ? 0.85 + 0.15 * k : k;
  }
  // Pendant l'accueil et le salon, le plateau est envoyé à la carte graphique petit bout par petit bout, dans un coin d'un point que la scène recouvre aussitôt : la partie commence alors sans à-coup.
  chauffe() {
    const b = this.board, r = this.renderer, c = (b.chauffe ??= { t: this.time, etape: 0 }); if ((this.time - c.t < 1.2 && !this.state?.charge) || c.attend) return; // d'abord laisser l'accueil s'afficher
    const cible = b.direct ? null : (c.cible ??= new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType })); // plateau à effets (Shibuya) : dessiné dans une image à part, comme en jeu
    const avec = (f) => { const ton = r.toneMapping, a = this.arena.root; a.visible = false; b.root.visible = true; r.toneMapping = b.direct ? THREE.CustomToneMapping : THREE.NeutralToneMapping; if (cible) r.setRenderTarget(cible); try { return f(); } finally { if (cible) r.setRenderTarget(null); r.toneMapping = ton; b.root.visible = false; a.visible = true; } };
    if (!c.lots) {
      const lots = c.lots = [[]]; let n = 0; b.root.traverse((o) => { if (!o.geometry && !o.isSprite) return; lots.at(-1).push(o); n += (o.geometry?.index?.count ?? 0) / 3 + 1500; if (n > 9e4) { lots.push([]); n = 0; } });
      c.attend = true; avec(() => r.compileAsync(this.scene, this.camera)).catch(() => {}).then(() => { c.attend = false; }); return;
    }
    const lot = c.lots[c.etape++]; if (!lot) { c.cible?.dispose(); b.chaud = true; b.chauffe = null; return; }
    const vus = new Map(), tous = c.lots.flat(); for (const o of tous) { vus.set(o, [o.visible, o.frustumCulled]); o.visible = false; } for (const o of lot) { o.visible = true; o.frustumCulled = false; }
    try { r.setScissorTest(true); r.setScissor(0, 0, 1, 1); avec(() => r.render(this.scene, this.camera)); } finally { r.setScissorTest(false); r.setScissor(0, 0, innerWidth, innerHeight); for (const [o, [v, f]] of vus) { o.visible = v; o.frustumCulled = f; } }
  }
  // Écran partagé : si le mini-jeu donne plusieurs vues, une image pour chacune, côte à côte (l'une sous l'autre quand la consigne prend la moitié de l'écran).
  partage() {
    const l = this.arena?.vues?.(this); if (!l || l.length < 2) return false;
    const r = this.renderer, c = this.camera, essai = this.panel === 'essai' && innerWidth >= 1000, W = innerWidth * (essai ? 0.56 : 1), H = innerHeight, n = l.length, cols = essai && n < 4 ? 1 : Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), ombre = this.sun.position.clone().sub(this.sun.target.position), garde = 3;
    if (c.view?.enabled) c.clearViewOffset(); r.setScissorTest(true);
    if (essai) { r.setRenderTarget(null); r.setViewport(0, 0, innerWidth, H); r.setScissor(0, 0, innerWidth, H); r.setClearColor('#8fd8e6', 1); r.clear(); }
    l.forEach((v, i) => {
      const w = W / cols, h = H / rows, x = (i % cols) * w, y = H - (Math.floor(i / cols) + 1) * h, a = i % cols ? garde : 0, b = i >= cols ? garde : 0;
      c.aspect = w / h; c.updateProjectionMatrix(); const k = Math.max(1, 1.25 / c.aspect); c.position.copy(v.look).lerp(v.eye, k); c.lookAt(v.look); c.updateMatrixWorld(); this.sun.target.position.copy(v.look); this.sun.target.updateMatrixWorld(); this.sun.position.copy(v.look).add(ombre);
      r.setViewport(x, y, w, h); r.setScissor(x + a, y, w - a, h - b); this.stage.render(c);
    });
    r.setScissorTest(false); r.setViewport(0, 0, innerWidth, H); r.setScissor(0, 0, innerWidth, H); c.aspect = innerWidth / Math.max(1, H); c.updateProjectionMatrix(); return true;
  }
  dropRing(p) { if (p.ring) { this.scene.remove(p.ring); p.ring.material.dispose(); p.ring = null; } }
  // Caméra de la carte : à la verticale, tout le chemin dans l'image.
  mapCamera() {
    const c = this.mapCam ??= new THREE.PerspectiveCamera(24, 1, 20, 700); if (this.mapFor === this.board && c.aspect === this.camera.aspect) return c;
    const xs = this.board.nodes.map((n) => n.x), zs = this.board.nodes.map((n) => n.z), a = this.camera.aspect, x0 = Math.min(...xs) - 5, x1 = Math.max(...xs) + 7, g = this.board.margeCarte ?? [0, 0], z0 = Math.min(...zs) - 15 - g[0], z1 = Math.max(...zs) + 12 + g[1], half = Math.max((z1 - z0) / 2, (x1 - x0) / 2 / (a * 0.72));
    c.aspect = a; this.mapFor = this.board; c.position.set((x0 + x1) / 2, half / Math.tan(Math.PI / 15), (z0 + z1) / 2); c.far = 700; c.near = 20; if (c.position.y > 600) { c.near = c.position.y - 60; c.far = c.position.y + 40; } /* Roquettes */ c.up.set(0, 0, -1); c.lookAt((x0 + x1) / 2, 0, (z0 + z1) / 2); c.updateProjectionMatrix(); c.updateMatrixWorld(); return c;
  }
  projectMap(n) { const q = V(n.x, n.y, n.z).project(this.mapCamera()); return [(q.x * 0.5 + 0.5) * innerWidth, (-q.y * 0.5 + 0.5) * innerHeight]; }
  // Portrait d'un personnage, rendu une seule fois par couleur. Suivra les futurs skins.
  // Image d'un kart pour le sélecteur, à la couleur du joueur.
  vignetteKart(id, color, N = 256) {
    const cle = `kart:${id}:${color}`; if (this.faces2d[cle]) return this.faces2d[cle]; const k = creerKart(id, color), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 40); cam.position.set(5.2, 3.6, 7.2); cam.lookAt(0, 0.95, 0.05); return this.faces2d[cle] = this.photo(k.g, cam, N);
  }
  photo(objet, cam, N) {
    const sc = new THREE.Scene(), rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }), k = new THREE.DirectionalLight('#fff3dd', 2.6), px = new Uint8Array(N * N * 4); k.position.set(2, 4, 4); sc.add(objet, k, new THREE.HemisphereLight('#dfe6ff', '#8a78a0', 2));
    const old = this.renderer.getRenderTarget(); this.renderer.setRenderTarget(rt); this.renderer.setClearColor(0, 0); this.renderer.clear(); this.renderer.render(sc, cam); this.renderer.readRenderTargetPixels(rt, 0, 0, N, N, px); this.renderer.setRenderTarget(old); this.renderer.setClearColor(0, 1); rt.dispose();
    const cv = document.createElement('canvas'), g = cv.getContext('2d'), lin = (v) => { v /= 255; return 255 * Math.min(1, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055); }; cv.width = cv.height = N; const im = g.createImageData(N, N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, j = ((N - 1 - y) * N + x) * 4; for (let c = 0; c < 3; c++) im.data[j + c] = lin(px[i + c]); im.data[j + 3] = px[i + 3]; } g.putImageData(im, 0, 0); return cv.toDataURL();
  }
  portrait(color, perso = null, N = 160) {
    const cle = `${color}:${perso ?? ''}${N === 160 ? '' : `:${N}`}`; if (this.faces2d[cle]) return this.faces2d[cle];
    const sc = new THREE.Scene(), h = makeHuman(color, perso), ami = connu(perso), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 20), rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }), k = new THREE.DirectionalLight('#fff3dd', 2.6), px = new Uint8Array(N * N * 4);
    h.update(0.016, { emote: { nom: { accueil: 'debout' }, t: 0, n: 'portrait' } }); h.root.rotation.y = 0.32; k.position.set(2, 3, 4); sc.add(h.root, k, new THREE.HemisphereLight('#dfe6ff', '#8a78a0', 2)); cam.position.set(0, ami ? 1.64 : 1.5, ami ? 1.85 : 3.3); cam.lookAt(0, ami ? 1.61 : 1.42, 0);
    const old = this.renderer.getRenderTarget(); this.renderer.setRenderTarget(rt); this.renderer.setClearColor(0, 0); this.renderer.clear(); this.renderer.render(sc, cam); this.renderer.readRenderTargetPixels(rt, 0, 0, N, N, px); this.renderer.setRenderTarget(old); this.renderer.setClearColor(0, 1);
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N); const lin = (v) => { v /= 255; return 255 * Math.min(1, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055); };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, j = ((N - 1 - y) * N + x) * 4; for (let c = 0; c < 3; c++) im.data[j + c] = lin(px[i + c]); im.data[j + 3] = px[i + 3]; }
    g.putImageData(im, 0, 0); dispose(h.root); rt.dispose(); return this.faces2d[cle] = cv.toDataURL();
  }
  // Emote d'un joueur, s'il est là et ne bouge pas.
  emote(pid, nom) { const p = this.people.get(pid); if (!p || !p.h.root.visible || p.moves.length || !dureeEmote(nom)) return false; p.emote = { nom, t: 0, n: (this.nEmote = (this.nEmote ?? 0) + 1) }; return true; }
  // Un gagnant danse son emote favorite, choisie au casier, jusqu'à ce qu'on quitte le décor. attente : secondes avant de commencer (le temps d'un saut de joie).
  victoire(pid, attente = 0) { const p = this.people.get(pid); if (!p || p.victoire || !dureeEmote(p.favori)) return; p.victoire = { nom: p.favori, t: -attente, n: 'victoire', ici: this.arena }; }
  fete(p) { const v = p.victoire; if (!v) return null; if (v.ici !== this.arena || !this.arena) return p.victoire = null; return v.t >= 0 && p.h.root.visible && p.h.root.scale.x > 0.5 ? v : null; }
  // Jouée après le décor, pour passer par-dessus les poses propres au mini-jeu. Une emote lancée à la main passe devant.
  joueFete(p, dt) { const v = p.victoire; v.t += dt; if (v.t >= dureeEmote(v.nom)) v.t = 0; p.h.update(dt, { emote: p.emote ?? v }); }
  movePerson(p, dt) {
    if (p.victoire?.t < 0) p.victoire.t = Math.min(0, p.victoire.t + dt);
    const o = p.h.root; if (p.haut) o.position.y -= p.haut; if (p.vire) o.rotation.y -= p.vire; p.haut = p.vire = 0; // geste de scène de l'image d'avant
    if (this.regie?.s?.place?.(p, dt)) return; // voyage du début
    if (this.sort?.place(p, dt)) return; // coup du sort : la scène place elle-même les personnages
    const before = p.last.copy(o.position).clone(); let air = false, porte = false, face = null, saut = null, bond = null;
    if (this.arena?.tient && p.goal) { this.arena.tient(p, dt); if (!this.fete(p)) p.h.update(dt, { pose: p.pose }); return; } // scène jouée : le décor place lui-même les personnages
    let pose = null; if (this.arena) {
      if (this.arena.place) { pose = this.arena.place(p, dt, o, this); air = !!pose.air; saut = pose.saut ?? null; face = pose.face ?? null; }
      else if (this.arena.vide && p.goal && !p.alive && p.wait > 0) { // il continue de tomber, de plus en plus petit
        p.wait -= dt * 0.42; p.drop = (p.drop || 9) + dt * 18; o.position.y -= p.drop * dt; o.position.x = p.goal.x; o.position.z = p.goal.z; o.scale.setScalar(Math.max(0.02, Math.min(1, p.wait * 3))); o.rotation.y += dt * 7; air = true; o.visible = true;
      } else if (this.arena.vol && p.goal && !p.alive && p.wait > 0) { // touché : il s'envole en tournoyant jusqu'à sa place de spectateur
        const spot = this.arena.seat(p); p.wait = Math.max(0, p.wait - dt * 0.8); const k = 1 - p.wait / 0.75; o.position.lerpVectors(p.goal, spot, k); o.position.y += Math.sin(k * Math.PI) * 6.5; o.rotation.y += dt * 15; air = o.visible = true; if (k >= 1) { p.wait = -10; this.arena.splash(this, spot.x, spot.z); }
      } else if (this.arena.seat && p.goal && !p.alive && (p.wait -= dt) <= 0) { // éliminé : il réapparaît à l'écart, pour regarder
        const spot = this.arena.seat(p); if (p.wait > -5) { p.wait = -10; o.scale.setScalar(1); o.position.copy(spot).setY(spot.y + 3.2); this.arena.splash(this, spot.x, spot.z + 1.8, 0.7); }
        o.position.lerp(spot, damp(7, dt)); face = 0; o.visible = true; air = o.position.y - spot.y > 0.35;
      } else if (p.goal) {
        const y = o.position.y; o.position.lerp(p.goal, damp(this.arena.saut ? 24 : 17, dt)); face = p.regard ?? (p.cheer && this.arena.modele ? 0 : p.ang); air = p.goal.y > 0.12 && this.arena.id !== 'podium';
        if (this.arena.saut && p.alive && p.goal.y > -0.1) { const s = this.arena.saut(p, dt); air = false; saut = s ? s[1] : null; o.position.y = s ? s[0] : y + (0 - y) * damp(30, dt); }
        o.visible = !!p.alive || o.position.y > -5.5;
        if (!p.alive && this.arena.id === 'rayon') o.visible = false;
      }
    } else if (p.moves.length) {
      const m = p.moves[0]; m.from ??= o.position.clone(); m.t = (m.t || 0) + dt / m.dur;
      const t = Math.min(1, m.t), court = p.h.marcheur && m.hop < 1 && !m.gaz && !m.cap; /* il a sa propre démarche : pas de saut de case en case */ let u = t, de = m.from, vers = m.to;
      if (m.pts) { m.pts[0] = m.from; const d = t * m.cumul.at(-1); let i = 1; while (i < m.pts.length - 1 && m.cumul[i] < d) i++; de = m.pts[i - 1]; vers = m.pts[i]; o.position.lerpVectors(de, vers, (d - m.cumul[i - 1]) / (m.cumul[i] - m.cumul[i - 1] || 1)); u = t < 1 ? (t * m.pas) % 1 : 1; } else o.position.lerpVectors(m.from, m.to, t); if (!court) o.position.y += Math.sin(u * Math.PI) * m.hop;
      if (m.roule) { const L = m.cumul.at(-1), d = t * L, a = surTrajet(m.pts, m.cumul, d + 2.2), b = surTrajet(m.pts, m.cumul, d - 0.6), suite = p.moves[1], c = d + 2.2 > L && suite?.pts ? surTrajet(suite.pts, suite.cumul, d + 2.2 - L) : a; face = Math.atan2(c.x - b.x, c.z - b.z); p.pente = Math.atan2(c.y - b.y, Math.max(0.5, Math.hypot(c.x - b.x, c.z - b.z))); }
      else if (m.cap) face = m.cap(); /* cap : porté par la scène, il ne marche pas */ else if (m.hop < 2) face = Math.atan2(vers.x - de.x, vers.z - de.z);
      if (m.spin) o.rotation.y += dt * 16;
      air = m.hop > 2 || !!m.gaz; porte = !!m.cap; if (m.gaz) for (let i = 0; i < 2; i++) this.board.ctx?.gaz?.lache(o.position.clone().setY(o.position.y + 0.7), V(m.from.x - m.to.x, 0.6, m.from.z - m.to.z), 0.62, 0.9, 2.4, 0.7); if (!air && !porte && !court) bond = u;
      if (t >= 1) { p.moves.shift(); if (m.boom) this.burst(m.to, '#fff', 16); }
    } else {
      const rest = this.rest(p); o.position.lerp(rest, damp(7, dt)); o.visible = true;
      if (Math.hypot(rest.x - o.position.x, rest.z - o.position.z) < 0.25) face = p.kart ? capCase(this.board.nodes, this.board.nodes[p.node] ?? this.board.nodes[0]) : this.azimut(p); /* face à la caméra */ if (p.kart) p.pente = 0;
    }
    const speed = pose ? pose.speed : Math.hypot(o.position.x - before.x, o.position.z - before.z) / Math.max(dt, 0.001);
    const cap0 = o.rotation.y; if (face !== null) { let d = (face - o.rotation.y) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; o.rotation.y += d * damp(14, dt); }
    const g = this.regie?.geste(p); if (g) { p.haut = g.y; p.vire = g.tour; o.position.y += g.y; o.rotation.y += g.tour; if (g.saut !== null) { saut = g.saut; air = false; } }
    if (p.emote && !(p.kart && !this.arena) && ((p.emote.t += dt) > dureeEmote(p.emote.nom) || speed > 1 || air || saut !== null || p.moves.length || g)) p.emote = null;
    if (p.kart && !this.arena) { // assis dans son kart : tout se joue du haut du corps
      const e = p.emote?.nom ?? null, joie = p.cheer || !!g?.cheer || !!g?.bravo || this.gains.fete(p.pid) || (e && e !== 'bouder'); if (p.emote && ((p.emote.t += dt) > dureeEmote(e) || p.moves.length)) p.emote = null;
      p.kart.humeur = joie ? 'joie' : e === 'bouder' || p.stun ? 'mal' : null; p.kart.avance(dt, speed, (o.rotation.y - cap0) / Math.max(dt, 0.004) * (Math.abs(o.rotation.y - cap0) < 1 ? 1 : 0), p.pente ?? 0, air); p.h.update(dt, { pose: p.kart.pose }); return;
    }
    if (this.fete(p)) return; // voir joueFete
    p.h.update(dt, { pose: g?.pose ?? null, emote: p.emote ?? pose?.tenue ?? null, speed: porte || (g && g.saut !== null) ? 0 : speed, air, saut, bond, bravo: (this.arena?.id === 'podium' && !p.cheer) || !!g?.bravo, stun: p.stun && !!this.arena && !(this.arena.vol && !p.alive), cheer: g && g.saut !== null ? false : p.cheer || !!g?.cheer || (!!pose?.joie && p.h.demarche) || (!this.arena && this.gains.fete(p.pid)), rush: p.rush, squash: p.squash, coup: p.coup }); p.coup = Math.max(0, (p.coup || 0) - dt); p.rush = Math.max(0, (p.rush || 0) - dt); p.squash = Math.max(0, (p.squash || 0) - dt);
  }
  // Repère au sol des mini-jeux, à la place des pseudos : couleur du joueur, ou de son équipe ; bord blanc pour ceux de cet écran.
  // Bousculade dessine le sien, avec la recharge.
  moveRing(p) {
    const on = !!this.arena && !this.arena.sansAnneau && !['bousculade', 'podium'].includes(this.arena.id) && !!p.goal && !!p.alive && p.h.root.visible && p.goal.y > -0.15;
    if (p.ring) p.ring.visible = on; if (!on) return;
    if (!p.ring) { p.ring = pastille(COLORS[p.color]); p.ring.scale.setScalar(0.86); p.ring.material.uniforms.bord.value = 0.75; this.scene.add(p.ring); }
    const o = p.h.root.position, u = p.ring.material.uniforms; p.ring.position.set(o.x, this.arena.id === 'rameurs' ? 0.3 : 0.075, o.z);
    u.c.value.set(this.teams ? TEAM_COLORS[this.teams[p.pid]] : COLORS[p.color]); u.mine.value = this.mine?.has(p.pid) ? 1 : 0;
  }
  moveParticles(dt) {
    const m = new THREE.Matrix4(); this.parts = this.parts.filter((p) => (p.life -= dt) > 0);
    this.parts.forEach((p, i) => { p.v.y -= (p.g ?? 16) * dt; p.p.addScaledVector(p.v, dt); const s = Math.min(1, p.life * 2.2) * (p.s ?? 1); this.pm.setMatrixAt(i, m.makeScale(s, s, s).setPosition(p.p)); this.pm.setColorAt(i, p.c); });
    this.pm.material.color.setScalar(this.arena?.modele ? 1.5 : 1); this.pm.count = this.parts.length; this.pm.instanceMatrix.needsUpdate = true; this.pm.instanceColor.needsUpdate = true;
  }
  moveCamera(dt) {
    let look, eye; const wide = Math.max(1, 1.55 / this.camera.aspect);
    if (this.mode === 'lobby') {
      const a = this.time * 0.06; look = V(0, 0, 0); eye = V(Math.sin(a) * 50, 27, Math.cos(a) * 50);
      if (this.fancy) { const b = Math.sin(this.time * 0.05) * 0.55; look = V(1, 2, -7); eye = V(Math.sin(b) * 46 + 1, 15 + Math.cos(this.time * 0.04) * 3, Math.cos(b) * 46 - 4); if (this.board.salon) [look, eye] = this.board.salon(this.time); }
    } else if (this.arena) {
      look = V(0, this.arena.id === 'podium' ? 1.6 : 0, this.arena.id === 'podium' ? 0 : 0.6); if (this.arena.vise) look.set(...this.arena.vise); eye = V(...this.arena.cam).multiplyScalar(wide);
    } else if (this.fancy && this.intro > performance.now()) { const t = 1 - (this.intro - performance.now()) / 3400, e = t * t * (3 - 2 * t); look = V(8 - 6 * e, 5 - 3 * e, -20 + 20 * e); eye = V(-16 + 14 * e, 9 + 13 * e, 12 + 30 * e); if (this.board.arrivee) [look, eye] = this.board.arrivee(e, this.board.nodes[0]); if (t < 0.05) { this.eye.copy(eye); this.look.copy(look); } } else if (this.overview && !this.fancy) { look = V(0, 0, 2); eye = V(0, 58 * wide, 36 * wide); } else {
      const p = this.people.get(this.state?.active);
      look = this.focus && this.time < this.focus.until ? this.focus.at : p ? p.h.root.position.clone().setY(Math.min(this.board.vaste ? 99 : (this.board.nodes[p.node]?.y ?? 0) + 2.2, p.h.root.position.y) + 0.8) : V(0, 0, 0);
      eye = look.clone().add(p || (this.focus && this.time < this.focus.until) ? (this.fancy ? this.recul(p) : V(0, 10.5, 12.5)).multiplyScalar(wide) : V(0, 40, 34)); this.des.cadre(look, eye);
    }
    const film = this.atelier.film() ?? this.sort?.film() ?? this.regie?.camera(look, eye) ?? this.arena?.film?.(), fov = film?.fov ?? this.arena?.fov ?? 42; if (film) { look.copy(film.look); eye.copy(film.eye); } if (this.camera.fov !== fov) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
    const k = film ? 1 : damp(this.mode === 'lobby' ? 2 : this.board?.vaste ? 7 + 9 * this.serre : 4, dt); this.look.lerp(look, k); this.eye.lerp(eye, k);
    this.camera.position.copy(this.eye); const vise = this.zoomer(dt, !!film);
    if (this.shake > 0) { this.shake -= dt; this.camera.position.x += (Math.random() - 0.5) * this.shake; this.camera.position.y += (Math.random() - 0.5) * this.shake; }
    this.camera.lookAt(vise ?? this.look); if (film?.roulis) this.camera.rotateZ(film.roulis);
    // Un panneau est affiché : la scène se place dans la partie libre. z : recul, cx et cy : centre voulu dans l'image.
    const wideUi = innerWidth >= 1000, to = this.atelier.on ? (wideUi ? [1, 0.5 - 224 / innerWidth, 0.5] : [1, 0.5, 0.25]) : !this.arena || !this.panel || this.arena.id === 'salon' ? [1, 0.5, 0.5] : this.panel === 'fin' ? (wideUi ? [1.15, 0.67, 0.5] : [1, 0.5, 0.5]) : this.panel === 'resultats' ? (wideUi ? [1, 0.3, 0.5] : [1, 0.5, 0.5]) : wideUi ? [['rameurs', 'haies'].includes(this.arena.id) ? 1.78 : this.arena.recul ?? (this.arena.modele ? 1.1 : 1.22), 0.325, 0.5] : [1.9, 0.5, 0.27];
    const f = this.frame3 ??= [1, 0.5, 0.5], ease = this.arena?.id === 'salon' ? 1 : damp(5, dt) /* accueil et salon : l'image du décor remplit juste la fenêtre, jamais décalée */; for (let i = 0; i < 3; i++) f[i] += (to[i] - f[i]) * ease;
    if (Math.abs(f[0] - 1) + Math.abs(f[1] - 0.5) + Math.abs(f[2] - 0.5) > 0.004) this.camera.setViewOffset(innerWidth, innerHeight, innerWidth * (0.5 - f[1] * f[0]), innerHeight * (0.5 - f[2] * f[0]), innerWidth * f[0], innerHeight * f[0]); else if (this.camera.view?.enabled) this.camera.clearViewOffset();
    this.sun.target.position.copy(this.look); this.sun.position.copy(this.look).add(V(16, 34, 14));
    const o = this.arena ? null : this.board.ombre, plan = o && this.overview && this.mode === 'board', large = this.mode === 'lobby' || this.overview || this.intro > performance.now(), big = this.arena?.ombre ?? (plan ? o.carte : this.regie?.s?.net?.() ? 66 : large || this.zoom > 1.6 ? o?.large ?? 44 : o?.demi ?? 26); // o : ombres propres au plateau (Roquettes) ; sur la carte, elles couvrent toute la map
    if (plan) this.sun.target.position.copy(this.board.milieu); const loin = plan ? o.loinCarte : o?.loin ?? 120; if (this.sun.shadow.camera.far !== loin) { this.sun.shadow.camera.far = loin; this.sun.shadow.camera.updateProjectionMatrix(); }
    if (this.sun.shadow.camera.right !== big) { Object.assign(this.sun.shadow.camera, { left: -big, right: big, top: big, bottom: -big }); this.sun.shadow.camera.updateProjectionMatrix(); }
  }
  // Zoom à la molette : il s'ajoute à la caméra du moment, quelle que soit la scène, et reste réglé d'un tour à l'autre.
  get zoomable() { return this.mode === 'board' && !this.arena && !this.overview && !this.atelier.on && !this.sort?.actif && !this.state?.tuto && !this.state?.voyage && !(this.intro > performance.now()); }
  molette(delta) { if (this.zoomable) this.zoomBut = Math.min(this.board.vaste ? 7 : 4, Math.max(0.55, this.zoomBut * Math.exp(delta * 0.0018))); }
  get serre() { return this.zoomable ? Math.min(1, Math.max(0, 1 - this.zoom) / 0.45) : 0; } // 0 à 1 : au plus près, la caméra suit le kart plus vivement et reste derrière lui dans les virages
  // Rend le point visé quand il change : de près, la caméra descend derrière le joueur et regarde devant lui.
  zoomer(dt, film) {
    const pov = this.pov = (this.pov ?? 1) + ((film || (this.des.etat && !this.des.etat.fuite) ? 0 : 1) - (this.pov ?? 1)) * damp(5, dt); // une scène ou le dé gardent leur cadrage
    if (!this.zoomable) { if (!this.overview) this.zoom = 1; return; } // scènes à part et mini-jeux : leur propre cadre
    this.zoom *= Math.exp(Math.log(this.zoomBut / this.zoom) * damp(9, dt)); if (Math.abs(this.zoom - 1) < 0.002) return;
    const v = this.camera.position.clone().sub(this.look), d = v.length(), plat = Math.max(Math.hypot(v.x, v.z), 0.001), h = Math.atan2(v.y, plat), loin = Math.min(1, Math.max(0, this.zoom - 1) / 3), u = this.serre, pres = u * u * (3 - 2 * u) * pov;
    const kart = !!this.people.get(this.state?.active)?.kart, bas = kart ? 0.38 : this.board.cacher ? 0.42 : h; // à Brumebourg elle garde sa hauteur : rien ne doit cacher la case
    let D = d * Math.max(this.zoom, Math.min(1, 4.5 / d)); if (kart) D += (6.8 - D) * pres; // de près, elle n'entre pas dans le personnage
    const haut = h + Math.max(0, 1.05 - h) * loin + Math.min(0, bas - h) * pres, k = Math.cos(haut) * D / plat; this.camera.position.set(this.look.x + v.x * k, this.look.y + Math.sin(haut) * D, this.look.z + v.z * k); // de loin, elle monte pour passer au-dessus des toits
    if (pres > 0.001) return V(this.look.x - v.x / plat * (kart ? 8 : 2) * pres, this.look.y + (kart ? 0.7 : 0.4) * pres, this.look.z - v.z / plat * (kart ? 8 : 2) * pres);
  }
  // Direction de la caméra pour la case d'un joueur, en radians : 0 (vers le nord) sauf en ville.
  azimut(p) { return p?.kart && p.conduit === p.pid ? p.h.root.rotation.y + Math.PI : this.board.nodes[p?.node]?.azimut ?? 0; } // en kart, elle suit la conduite
  // Recul de la caméra du plateau. En ville, elle tourne en douceur avec la rue (azimut de chaque case).
  recul(p) {
    const conduite = !!p?.kart && !(this.focus && this.time < this.focus.until) && (p.moves[0]?.roule || p.conduit === p.pid); if (this.suivi !== p?.pid) { for (const q of this.people.values()) if (q !== p) q.conduit = null; this.suivi = p?.pid; }
    const vise = conduite ? p.h.root.rotation.y + Math.PI : this.focus && this.time < this.focus.until ? this.focus.azimut : this.board.nodes[p?.node]?.azimut; if (vise === undefined) { this.tour = undefined; return V(0, 9.6, 13.4); }
    if (this.tour === undefined) this.tour = vise; this.tour += Math.atan2(Math.sin(vise - this.tour), Math.cos(vise - this.tour)) * (1 - Math.exp(-(2.763 + (conduite ? 5 * this.serre : 0)) * (this.dt ?? 1 / 60))); this.pres = (this.pres ?? 0) + ((conduite ? 1 : 0) - (this.pres ?? 0)) * (1 - Math.exp(-2.2 * (this.dt ?? 1 / 60))); const R = 13.4 - 3.6 * this.pres; return V(Math.sin(this.tour) * R, 9.6 - 4.2 * this.pres, Math.cos(this.tour) * R);
  }
  // Un immeuble entre la caméra et ce qu'on regarde devient presque transparent.
  degager(dt, plan) {
    if (!this.board.cacher) return; const p = this.people.get(this.state?.active), corps = p?.h.root.position, vus = [];
    if (this.mode === 'board' && !plan) { if (corps && !(this.focus && this.time < this.focus.until)) vus.push(V(corps.x, corps.y + 1.7, corps.z), V(corps.x, corps.y + 0.5, corps.z)); else vus.push(this.look.clone()); if (this.eye.distanceTo(this.look) > 40) vus.length = 0; }
    this.board.cacher(plan && this.board.optim ? 10 : dt, vus.length ? this.camera.position : null, vus);
  }
  project(v) { const q = v.clone().project(this.camera); return [(q.x * 0.5 + 0.5) * innerWidth, (-q.y * 0.5 + 0.5) * innerHeight, q.z < 1]; }
  // Sur le plateau : le pseudo du joueur actif. En mini-jeu : jamais de pseudo, seulement l'information de jeu s'il y en a une.
  placeTags() {
    const seat = {}; // rang dans l’équipe, pour décaler les pseudos serrés
    for (const p of this.people.values()) {
      const show = !this.sort?.actif && !(this.regie?.cache && !this.arena) && !(this.fancy && this.overview) && p.h.root.visible && (this.arena ? p.goal && p.alive : this.mode === 'board' && (this.overview || this.state?.active === p.pid) && !this.des.actif && !this.gains.fete(p.pid));
      const free = !this.arena || this.arena.id === 'podium', extra = show && !free && this.arena.label && this.snap ? this.arena.label(p.pid, this.snap.x, this.mine) : '', text = free ? p.name : extra;
      p.tag.hidden = !show || !text; if (p.tag.hidden) continue;
      p.tag.style.background = this.arena && this.teams ? TEAM_COLORS[this.teams[p.pid]] : '';
      if (p.tag.textContent !== text) p.tag.textContent = text;
      const [x, y] = this.project(this.headOf(p.pid)), t = this.teams?.[p.pid] ?? 0, up = this.arena?.stagger && (seat[t] = (seat[t] ?? 0) + 1) % 2 === 0 ? 40 : 0; p.tag.style.transform = `translate(-50%,-100%) translate(${x.toFixed(1)}px,${(y - up).toFixed(1)}px)`;
    }
  }
}
