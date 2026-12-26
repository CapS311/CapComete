// Coup du sort : la case s'embrase, un éclair, puis trois blocs dorés sur un plateau télé. Le serveur (game/room.js) dit où l'on en est, ce fichier joue la scène.
// Règles et durées : shared/sort.js. Décor : sort/decor.js. Dessins des faces : sort/faces.js. Textes : public/sort.css.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { TEMPS, ACTIONS, tourne, avance as defile } from '/shared/sort.js';
import { duree as dureeEmote } from './brume/emotes.js';
import { h, TOUCHES, pluriel, ecrire, rejouer } from './interface/commun.js';
import { ECLAT } from './geo.js';
import { image } from './icones.js';
import { creerFaces } from './sort/faces.js';
import { construire, place, Y, BLOCS, HAUT, COTE } from './sort/decor.js';

const { PI, sin, cos, min, max, abs, exp, floor, random } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), borne = (x) => max(0, min(1, x)), mix = (a, b, k) => a + (b - a) * k;
const doux = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); }, ressort = (t) => (t <= 0 ? 0 : 1 - exp(-7 * t) * cos(15 * t));
const TAILLE = 1.15, SOL = 0.27, ZB = 0.5, SAUT = 0.2, DUO = 2.05; // SAUT : temps pour toucher le bloc ; DUO : écart des deux joueurs pendant l'échange
const FUMEE = ['#8d86ad', '#b9b3d2', '#6d6592'], FETE = ['#ffce3a', '#fff3b0', '#ff7fc4', '#35c46a', '#2f8fff', '#ff5a5f'];
// Le perdant tombe à la renverse, bras et jambes en l'air ; déçu : les bras tombent.
const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.head.rotation.set(0, 0, 0); for (const g of [m.lL, m.lR]) { g.rotation.set(0, 0, 0); g.scale.setScalar(1); } m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
const POSES = {
  tombe: (t) => (m) => { raz(m); const k = doux(0, 0.28, t), w = sin(t * 21) * 0.4 * exp(-max(0, t - 0.3) * 0.7); m.body.rotation.x = -1.42 * k; m.body.position.y = 0.24 * k + sin(borne(t / 0.4) * PI) * 0.5 + abs(sin(borne((t - 0.4) / 0.25) * PI)) * 0.12; m.aL.rotation.set(0, 0, -0.25 - 1.7 * k + w); m.aR.rotation.set(0, 0, 0.25 + 1.7 * k + w); m.lL.rotation.x = -0.8 * k + w; m.lR.rotation.x = -0.8 * k - w; m.head.rotation.x = 0.5 * k; },
  choc: (t) => (m) => { raz(m); const w = sin(t * 34) * 0.05; m.body.rotation.set(-0.16, 0, w); m.aL.rotation.set(-0.5, 0, -1.9 + w); m.aR.rotation.set(-0.5, 0, 1.9 + w); m.head.rotation.x = -0.25; },
  hausse: (t) => (m) => { raz(m); const k = doux(0, 0.3, t) * (0.85 + 0.15 * sin(t * 5)); m.aL.rotation.set(-0.7 * k, 0, -0.25 - 0.75 * k); m.aR.rotation.set(-0.7 * k, 0, 0.25 + 0.75 * k); m.head.rotation.z = 0.2 * k; m.body.position.y = 0.03 * k; },
  fonce: () => (m) => { raz(m); m.body.rotation.x = 0.5; m.aL.rotation.set(1.1, 0, -0.3); m.aR.rotation.set(1.1, 0, 0.3); m.lL.rotation.x = -0.6; m.lR.rotation.x = 0.7; m.head.rotation.x = -0.35; },
};

export class Sort {
  constructor(world, outils) {
    Object.assign(this, { world, ...outils, m: null, ici: false, t: 0, gele: null, ou: 1, f: [0, 0, 0], mont: [null, null, null], repos: [null, null, null], file: [], gens: new Map(), attend: [], vues: { eye: V(), look: V() }, vol: [], clair: 0 });
    this.dom = { eclairs: ['or', 'blanc'].map((c) => h(`div.sort-eclair.${c}`)), bas: h('div.sort-bas', { role: 'status', 'aria-live': 'polite' }), duo: h('div'), nuit: h('div.sort-nuit') };
    this.el = h('div', { id: 'sort' }, this.dom.nuit, this.dom.duo, this.dom.bas, ...this.dom.eclairs); document.getElementById('banner').after(this.el);
  }
  // actif : la scène occupe l'écran à la place du plateau. m : dernier message du serveur, dès que la case s'embrase.
  get actif() { return this.ici; }
  joueur(pid) { return this.world.state?.players.find((p) => p.pid === pid); }

  // ---------- Déroulé, dicté par le serveur ----------
  maj(m) {
    const neuf = !this.m; this.m = m; this.t0 = performance.now() - (m.age ?? 0) * 1000; this.t = m.age ?? 0; this.rep = []; this.rang = 0; this.bourse = new Map(m.bourses.map(([p, a, b]) => [p, [a, b]]));
    if (neuf) { this.mont = [null, null, null]; this.ou = m.ou; this.gele = null; this.envie = false; this.carte(); this.preparer(); if (m.etape !== 'entree' || (m.age ?? 0) > 1) this.installer(); } // écran qui revient en cours de scène
    this[m.etape](m); this.rep.sort((a, b) => a[0] - b[0]); while (m.age && this.rang < this.rep.length && this.rep[this.rang][0] < m.age - 0.3) this.rang++;
  }
  // Le décor est modelé et envoyé à la carte graphique pendant que la case s'embrase.
  preparer() {
    this.peindre();
    if (this.D || this.enCours) return; this.enCours = true;
    creerFaces(this.world).then((F) => { this.F = F; this.peindre(); this.D = construire(F); for (const l of this.attend.splice(0)) l(); const { renderer: r, scene, camera } = this.world; this.D.root.visible = this.ici; if (!this.ici) { scene.add(this.D.root); r.compileAsync?.(this.D.root, camera, scene).catch(() => {}); } });
  }
  // Portraits et étiquettes peints d'avance, un par image, pour ne jamais faire sauter le défilement.
  peindre() { const F = this.F; if (F) this.file = [...(this.world.state?.players ?? []).map((q) => () => F.joueur(q)), ...Object.keys(ACTIONS).map((k) => () => F.action(k)), () => F.pastille('ok'), ...['Échange', 'Avec'].map((r) => () => F.role(r))]; }
  avecDecor(f) { if (this.D) f(); else this.attend.push(f); }
  bas(titre, ...sous) { sous = sous.filter(Boolean); this.dom.bas.replaceChildren(...[titre && h('strong', {}, titre), sous.length && h('em', {}, ...sous)].filter(Boolean)); }
  eclair() { for (const e of this.dom.eclairs) rejouer(e, 'passe'); this.sfx('rayon'); }

  entree({ pid }) {
    const w = this.world, p = w.people.get(pid), nom = this.joueur(pid)?.name, a = TEMPS.plateau; if (!p) return;
    this.rep = [
      [0, () => { this.sfx('embrase'); this.sfx('sirene'); }],
      ...[0.05, 0.4, 0.75].map((t, i) => [t, () => { const n = w.board.nodes[p.node]; w.regie.onde(V(n.x, n.y + 0.5, n.z), 3 + i, ['#ffce3a', '#c9a0f5', '#ffffff'][i]); w.burst(V(n.x, n.y + 0.6, n.z), ['#ff8a2b', '#ffce3a', '#c77dff'][i], 26, 0.9); }]),
      [a - 0.41, () => this.eclair()], [a, () => this.installer()],
      [a + 0.35, () => { this.musique('action'); this.sfx('jingleSort'); this.bas('Coup du sort !', `Trois blocs pour ${nom}, dans l’ordre de son choix`); }],
      ...[0, 1, 2].map((i) => [a + 0.85 + i * 0.2, () => { this.sfx('cogne'); w.shake = 0.28; this.poussiere(BLOCS[i], 0.4, ZB, 5); }]),
      [a + 1.15, () => { this.sfx('trombone'); const g = this.gens.get(pid); if (g) { Object.assign(g, { x: -9.5, y: SOL, z: ZB, vol: null }); this.va(pid, [BLOCS[1], SOL, ZB], 0.62, 0, 0, 'glisse'); } }],
      [a + 1.8, () => { this.sfx('hop'); this.saute(pid, 0.45, 0.7); }],
      ...[3, 2, 1].map((n, i) => [a + 2.15 + i * 0.45, () => { this.bas(String(n)); this.sfx('tick'); }]),
    ];
  }
  // Tous les blocs libres défilent ; le joueur va sous celui qu'il veut, puis saute.
  bloc({ ou }) { this.gele = null; this.envie = false; this.ou = ou; this.repos = [...this.mont]; this.f = [-1, -1, -1]; this.rep = [[0, () => { this.sfx('go'); this.consigne(); const g = this.gens.get(this.m.pid); if (g && !g.vol) g.x = BLOCS[this.ou]; }]]; }
  // Étiquette et question de chaque bloc.
  role(b) { const e = this.m.pris[1]?.startsWith('echange'); return [e ? ['Échange', 'Qui échange ?'] : ['Donne', 'Qui donne ?'], ['Sort', 'Quel coup du sort ?'], e ? ['Avec', 'Avec qui ?'] : ['Reçoit', 'Qui reçoit ?']][b]; }
  consigne() {
    const { pid, pris } = this.m, dev = this.dev(pid), titre = this.role(this.ou)[1], seul = pris.filter((v) => v === null).length < 2;
    if (!this.mien(pid)) this.bas(titre, seul ? `${this.joueur(pid)?.name} va sauter…` : `${this.joueur(pid)?.name} choisit son bloc…`); else if (seul) this.bas(titre, TOUCHES.action(dev), 'Saute !'); else this.bas(titre, TOUCHES.choisir(dev), 'Change de bloc', h('i'), TOUCHES.action(dev), 'Saute !');
  }
  // Changer de bloc : b, le bloc voulu ; decale : le prochain libre à gauche (-1) ou à droite (1).
  get libre() { return this.ici && this.m?.etape === 'bloc' && !this.gele && this.mien(this.m.pid); }
  decale(d) { if (!this.libre) return; let b = this.ou + d; while (this.m.pris[b] !== null && b >= 0 && b < 3) b += d; if (b >= 0 && b < 3) this.bouge(b); }
  bouge(b) { if (!this.libre || b === this.ou || this.m.pris[b] !== null) return; this.dire(b); this.sous(b); }
  vient(b) { if (this.m?.etape === 'bloc' && !this.mien(this.m.pid)) this.sous(b); } // le joueur est sur un autre écran
  sous(b) { const loin = abs(b - this.ou); this.ou = b; this.envie = false; this.sfx('hop'); this.va(this.m.pid, [BLOCS[b], SOL, ZB], 0.2 + loin * 0.08, 0.3 + loin * 0.2); this.consigne(); }
  sousDoigt(x, y) { if (!this.libre) return null; for (const b of [0, 1, 2]) if (b !== this.ou && this.m.pris[b] === null) { const [X, Z] = this.world.project(V(BLOCS[b], Y + HAUT, ZB + 1)), r = abs(this.world.project(V(BLOCS[b] + 1.3, Y + HAUT, ZB + 1))[0] - X); if (abs(x - X) < r && abs(y - Z) < r * 1.2) return b; } return null; }
  // Le joueur saute : la face qu'il voit est gelée tout de suite, sans attendre la réponse. En plein pas de côté, il saute en arrivant.
  appuie() {
    if (!this.libre) return; if (this.gens.get(this.m.pid)?.vol) { this.envie = true; return; } this.envie = false; const b = this.ou, k = max(0, Math.round(this.f[b])), i = tourne(k, this.m.bandes[b].length);
    if (this.choisir(`${b}:${i}`)) { this.gele = { b, i: k, de: this.f[b], t0: performance.now() }; this.elan(); }
  }
  elan() { const { pid } = this.m, top = this.haut(pid); this.saute(pid, SAUT * 2 + 0.06, max(0.35, HAUT - COTE / 2 - SOL - top + 0.12), true); this.sfx('hop'); }
  pris({ pid, b, i, ou, pris, bandes }) {
    const w = this.world, now = performance.now(), g = this.gens.get(pid), deja = this.gele ? (now - this.gele.t0) / 1000 : 0, touche = max(0, SAUT - deja); this.ou = b; this.envie = false; this.pause = [...this.f];
    if (!this.gele) { if (g) { g.vol = null; g.x = BLOCS[b]; g.y = SOL; g.z = ZB; } const f = this.f[b], n = bandes[b].length, k = i + n * Math.round((f - i) / n); this.gele = { b, i: k, de: abs(f - k) < 1.5 ? f : k - 1, t0: now }; this.elan(); } // k : la même face, au tour de bande où en est cet écran this.choc = touche;
    this.rep = [[touche, () => {
      const c = b === 1 ? '#ffce3a' : COLORS[this.joueur(pris[b])?.color ?? 0]; this.sfx('cogne'); this.sfx('elu'); w.shake = 0.3; const at = V(BLOCS[b], Y + HAUT - COTE / 2, ZB + 0.6); w.burst(at, '#fff3b0', 16, 0.8); w.burst(at, c, 16, 1);
      this.bas(b === 1 ? this.nomAction(pris[1]) : this.joueur(pris[b])?.name, b === 1 ? this.detail(pris[1]) : null); if (b !== 1) this.salue(pris[b]);
    }], [touche + SAUT + 0.02, () => { this.D && (this.rebond = this.t); }]];
    if (ou !== b) this.rep.push([touche + 0.42, () => { this.va(pid, [BLOCS[ou], SOL, ZB], 0.4, 0.55); this.sfx('hop'); }]);
  }
  haut(pid) { return (this.world.people.get(pid)?.h.casque ? 2.02 : 1.84) * TAILLE; }
  salue(pid) { const g = this.gens.get(pid); if (g && pid !== this.m.pid) this.saute(pid, 0.5, 0.6); }
  nomAction(k) { return { pieces: `${ACTIONS.pieces.n} pièces !`, gros: `${ACTIONS.gros.n} pièces !`, comete: 'Une étoile !', echangePieces: 'Échange de pièces !', echangeCometes: 'Échange d’étoiles !' }[k]; }
  detail(k) { return { pieces: 'La gauche donne, la droite reçoit', gros: 'Le gros lot : la gauche donne, la droite reçoit', comete: 'La gauche la donne, la droite la reçoit', echangePieces: 'Les deux joueurs échangent toutes leurs pièces', echangeCometes: 'Les deux joueurs échangent toutes leurs étoiles' }[k]; }

  issue({ pid, pris, issue: r }) {
    const w = this.world, [a, , b] = pris, A = this.joueur(a), B = this.joueur(b), C = TEMPS.compte, kP = r.pieces !== 0, n = abs(r.pieces || r.cometes), quoi = pluriel(n, kP ? 'pièce' : 'étoile'), gagne = (r.pieces || r.cometes) > 0 ? b : a, perd = gagne === a ? b : a, G = this.joueur(gagne), P = this.joueur(perd);
    this.duo = [a, b]; this.fin0 = null; this.vol = []; this.gp = null; const cote = (q) => (q === a ? -1 : 1), couleur = (q) => COLORS[q.color];
    const L = this.rep = [[0.05, () => { this.sfx('charge'); this.bas(this.nomAction(pris[1])); }], [0.55, () => { this.sfx('hop'); this.va(a, [-DUO, SOL, 1.3], 0.65, 1.5); this.va(b, [DUO, SOL, 1.3], 0.65, 1.5, 0.08); if (pid !== a && pid !== b) this.va(pid, this.siege(pid), 0.7, 1.9); }], [1.2, () => this.compteurs(r)]];
    const fete = (t) => {
      L.push([t, () => { this.gp = [gagne, perd]; this.fin0 = this.t; this.sfx('win'); this.voix(gagne, 'gagne-mini-jeu'); this.confettis(cote(gagne) * DUO, 70); this.sfx('ko'); }]);
      for (let i = 1; i < 4; i++) L.push([t + i * 0.55, () => { this.sfx('fusee'); this.confettis(cote(gagne) * DUO + (i % 2 ? -0.8 : 0.8), 34); }]); L.push([t + 0.5, () => { this.sfx('chute'); w.shake = 0.35; this.poussiere(cote(perd) * DUO * 1.3, 0.3, 0.3, 8); }], [t + 0.9, () => this.voix(perd, 'perd-mini-jeu')]);
    };
    if (r.genre === 'don') {
      const N = n; L.push([1.45, () => { this.bas(r.secours ? '0 étoile : des pièces !' : `${G.name} reçoit ${quoi} !`, r.secours ? `${A.name} n’a pas d’étoile, ${kP ? `il part ${quoi}` : ''} à la place` : kP && n < ACTIONS[pris[1]]?.n ? `${A.name} n’avait que ${quoi}` : `Merci qui ? Merci ${A.name}`); this.lance(kP, N, -1, 1, C - 0.95, 0.75); if (kP) this.sfx('fusee'); }]); if (!kP) for (let i = 0; i < min(N, 9); i++) L.push([C - 0.2 + i * 0.05, () => { this.sfx('pris'); }]);
      L.push([C, () => this.touche(b, a)]); fete(C + 0.15);
    } else if (r.genre === 'echange') {
      const N = this.bourse, k = kP ? 0 : 1, na = N.get(a)[k], nb = N.get(b)[k]; L.push([1.4, () => this.bas('Échange !', `${A.name} et ${B.name} échangent toutes leurs ${kP ? 'pièces' : 'étoiles'}`)], [1.62, () => { this.sfx('charge'); this.va(a, [-3.1, SOL, 1.3], 0.32, 0); this.va(b, [3.1, SOL, 1.3], 0.32, 0); }], [2.05, () => { this.sfx('souffle'); this.va(a, [-0.42, SOL, 1.3], 0.3, 0, 0, 'fonce'); this.va(b, [0.42, SOL, 1.3], 0.3, 0, 0, 'fonce'); }],
        [2.35, () => { this.sfx('choc'); this.sfx('boom'); w.shake = 0.6; w.burst(V(0, Y + 1.7, 1.6), '#fff3b0', 40, 1.2); w.burst(V(0, Y + 1.7, 1.6), '#ffce3a', 24, 1); this.va(a, [-DUO, SOL, 1.3], 0.55, 1.5, 0, 'choc'); this.va(b, [DUO, SOL, 1.3], 0.55, 1.5, 0, 'choc'); if (na) this.lance(kP, min(kP ? 14 : 4, na), -1, 1, 2.35, 0.6); if (nb) this.lance(kP, min(kP ? 14 : 4, nb), 1, -1, 2.35, 0.6, true); }],
        [C + 0.05, () => { this.sfx('change'); this.touche(gagne, perd); }]); fete(3.25); L.push([3.3, () => this.bas(`${G.name} y gagne !`, `${pluriel(n, kP ? 'pièce' : 'étoile')} de plus, et autant de moins pour ${P.name}`)]);
    } else {
      const T = { comete: ['Annulé : 0 étoile', pris[1] === 'comete' ? `${A.name} n’a ni étoile ni pièce à donner` : 'Personne n’a d’étoile à échanger'], piece: ['Coup dans le vide !', `${A.name} n’a pas une pièce à donner`], egal: ['Échange pour rien !', `${A.name} et ${B.name} en ont autant`] }[r.raison];
      L.push([1.55, () => { this.sfx('sortie'); this.bas(...T); this.poussiere(0, 1.6, 1.4, 14); this.fin0 = this.t; this.gp = []; }]);
    }
  }
  fin() { this.rep = [[0, () => { this.eclair(); }], [0.41, () => this.quitter()]]; }

  // ---------- Entrée et sortie de la scène ----------
  siege(pid) { const l = [...this.gens.keys()], i = l.indexOf(pid), [x, y, z] = place(i, l.length); return [x, y + 0.27, z]; }
  installer() {
    if (this.ici) return; const w = this.world, etat = w.state; if (!etat) return; this.ici = true; this.dom.nuit.style.opacity = 0; document.body.classList.add('en-sort'); this.carte(); w.emoteFin?.();
    // Tout le plateau est caché, sauf ses lumières : leur nombre ne change pas, les personnages n'ont donc rien à recalculer.
    this.caches = w.board.root.children.filter((o) => o.visible && !o.isLight); for (const o of this.caches) o.visible = false; for (const o of [w.sea, w.clouds, w.stage?.sky]) if (o?.visible) { o.visible = false; this.caches.push(o); }
    this.garde = { sun: w.sun.intensity, c: w.sun.color.clone(), hemi: w.hemi.intensity, s: w.hemi.color.clone(), g: w.hemi.groundColor.clone(), expo: w.renderer.toneMappingExposure, fog: w.scene.fog }; w.scene.fog = null; if (this.flamme) this.flamme.visible = false;
    const ordre = (etat.order?.length ? etat.order : etat.players.map((p) => p.pid)).filter((q) => w.people.has(q)); this.gens = new Map(ordre.map((q) => [q, { x: 0, y: 0, z: 0, face: 0, vol: null, saut: null }])); for (const q of ordre) { const [x, y, z] = this.siege(q); Object.assign(this.gens.get(q), { x, y, z }); }
    const m = this.m, g = this.gens.get(m.pid); if (g) Object.assign(g, m.etape === 'entree' ? { x: -12 } : { x: BLOCS[m.ou], y: SOL, z: ZB }); this.duo = null; this.gp = null; this.choc = 0; this.tombe0 = (m.etape === 'entree' ? performance.now() : performance.now() - 9e3);
    this.avecDecor(() => { const D = this.D; if (D.root.parent !== w.scene) w.scene.add(D.root); D.root.visible = this.ici; D.joueurs(ordre.map((q) => COLORS[this.joueur(q)?.color ?? 0])); D.blocs.forEach((b) => { b.u.a.value = b.u.b.value = this.F.attente(); b.u.k.value = 0; }); });
  }
  quitter() {
    if (!this.m) return; const w = this.world, m = this.m; this.m = null; this.rep = []; this.gele = null; this.dom.bas.replaceChildren(); this.dom.duo.replaceChildren(); this.jauges = null; this.dom.nuit.style.opacity = 0; if (this.flamme) this.flamme.visible = false; if (!this.ici) return; this.ici = false; document.body.classList.remove('en-sort');
    for (const o of this.caches) o.visible = true; if (this.D) { this.D.root.visible = false; for (const c of this.D.cometes) c.visible = false; this.D.montrePieces([]); } const g = this.garde; w.sun.intensity = g.sun; w.sun.color.copy(g.c); w.hemi.intensity = g.hemi; w.hemi.color.copy(g.s); w.hemi.groundColor.copy(g.g); w.renderer.toneMappingExposure = g.expo; w.scene.fog = g.fog;
    for (const p of w.people.values()) { const o = p.h.root; o.scale.setScalar(1); o.rotation.set(0, 0, 0); p.moves = []; if (!w.arena) o.position.copy(w.rest(p)); } w.parts.length = 0; if (w.regie.bouts) w.regie.bouts.length = 0; this.gens.clear(); if (w.state?.phase === 'board') this.musique('plateau');
    const p = w.people.get(m.pid); if (p && !w.arena) { const at = p.h.root.position; w.look.set(at.x, at.y + 0.8, at.z); w.eye.copy(w.look).add(V(0, 7.4, 10.4)); w.shake = 0; } // la caméra finit de reculer d'elle-même
  }

  // ---------- Mouvements ----------
  va(pid, but, d, haut = 0, delai = 0, style = null) { const g = this.gens.get(pid); if (g) g.vol = { de: [g.x, g.y, g.z], but, t0: performance.now() + delai * 1000, d, haut, style }; }
  saute(pid, d, haut, tape = false) { const g = this.gens.get(pid); if (g) g.saut = { t0: performance.now(), d, haut, tape }; }
  // Vrai si la scène s'occupe de ce personnage.
  place(p, dt) {
    if (!this.m) return false; const o = p.h.root, now = performance.now(), w = this.world;
    if (!this.ici) { // sur le plateau : le joueur est soulevé par la lumière, en tournant
      if (p.pid !== this.m.pid) return false; const n = w.board.nodes[p.node], k = doux(0.35, 1.5, this.t); o.position.set(n.x, n.y + w.lift(0) + k * k * 2.6, n.z); o.rotation.y = k * k * 9; p.h.update(dt, { air: k > 0.05 }); return true;
    }
    const g = this.gens.get(p.pid); if (!g) { o.visible = false; return true; } o.visible = true; let speed = 0, saut = null, squash = 0, pose = null, cheer = false, bravo = false, face = null, rush = 0; const x0 = g.x;
    if (g.vol && now >= g.vol.t0) {
      const v = g.vol, u = borne((now - v.t0) / 1000 / v.d), k = v.style === 'fonce' ? u * u : v.style === 'glisse' ? 1 - (1 - u) ** 2.2 : u, [a, b] = [v.de, v.but]; g.x = mix(a[0], b[0], k); g.z = mix(a[2], b[2], k); g.y = mix(a[1], b[1], k) + sin(u * PI) * v.haut;
      if (v.haut) saut = u; else if (v.style === 'glisse') { rush = 0.3; if (random() < dt * 40) this.poussiere(g.x - 0.3, SOL, g.z, 1); } else speed = v.style ? 0 : 3; face = v.style === 'choc' ? (b[0] > 0 ? -PI / 2 : PI / 2) : b[0] > a[0] ? 1.25 : -1.25; if (v.style === 'choc') { pose = 'choc'; saut = null; } if (v.style === 'fonce') pose = 'fonce'; if (v.style === null && !v.haut) face = -face; // il recule pour prendre son élan
      if (u >= 1) { g.vol = null; g.pose0 = now; }
    }
    let dy = 0; if (g.saut) { const s = g.saut, u = (now - s.t0) / 1000 / s.d; if (u >= 1) { g.saut = null; if (s.tape) g.ecrase = now; } else { let v = u; if (s.tape && this.arret) v = min(u, 0.5); dy = sin(v * PI) ** (s.tape ? 0.8 : 1) * s.haut; saut = u; if (s.tape && u > 0.42 && u < 0.62) squash = 0.17; } }
    const T = this.fin0 === null || this.fin0 === undefined ? -1 : this.t - this.fin0, e = this.m.etape;
    if (e === 'issue' || e === 'fin') {
      if (this.gp && this.duo?.includes(p.pid)) {
        const Tf = e === 'fin' ? 9 : T; if (!this.gp.length) { pose = 'hausse'; g.t = Tf; face = 0; } else if (p.pid === this.gp[0]) { cheer = true; face = 0.25 * (g.x < 0 ? 1 : -1) * cos(this.temps * 2.2); const s = abs(sin(Tf * 5.4)); dy = max(dy, s * 0.75); } else { pose = 'tombe'; g.t = Tf; face = g.x < 0 ? 1.05 : -1.05; if (random() < dt * 7 && Tf < 3) this.poussiere(g.x * 1.25, 0.9, g.z - 1.1, 1); }
      } else if (this.duo?.includes(p.pid)) face ??= g.x < 0 ? 0.75 : -0.75; else { bravo = !!this.gp?.length; face ??= -g.x * 0.06; }
    } else if (p.pid === this.m.pid) face ??= 0; else face ??= -g.x * 0.075;
    g.dy = dy; g.face += (((face ?? 0) - g.face + PI * 3) % (2 * PI) - PI) * (1 - exp(-dt * 13)); o.position.set(g.x, Y + g.y + dy, g.z); o.rotation.set(0, g.face, 0); o.scale.setScalar(TAILLE);
    if (p.emote && ((p.emote.t += dt) > dureeEmote(p.emote.nom) || saut !== null || g.vol)) p.emote = null;
    const membres = p.h.membres, f = pose && membres ? POSES[pose](pose === 'choc' ? this.t : g.t ?? 0) : null; p.h.update(dt, { emote: p.emote ?? null, speed, saut, squash: g.ecrase && now - g.ecrase < 200 ? 0.17 : squash, rush, cheer, bravo, stun: !!pose && !membres, pose: f }); return true;
  }

  // ---------- Effets ----------
  poussiere(x, y, z, n) { const w = this.world; for (let i = 0; i < n && w.parts.length < 380; i++) w.parts.push({ p: V(x + (random() - 0.5) * 0.7, Y + y + random() * 0.3, z + (random() - 0.5) * 0.5), v: V((random() - 0.5) * 3, 0.8 + random() * 1.6, (random() - 0.5) * 2), life: 0.5 + random() * 0.5, c: new THREE.Color(FUMEE[i % 3]), g: -1, s: 1.6 + random() * 1.6 }); }
  confettis(x, n) { this.world.regie.confettis(V(x, Y + 2.6, 1.6), n, 0.9, FETE); }
  touche(plus, moins) { for (const [q, c] of [[plus, 'gagne'], [moins, 'perd']]) { const j = this.jauges?.get(q); if (j) { j.el.classList.add(c); j.bat = this.t; } } }
  // n objets partent en arc du joueur de s0 vers celui de s1 (-1 : gauche, 1 : droite).
  lance(pieces, n, s0, s1, t0, d, bas = false) { for (let i = 0; i < n; i++) this.vol.push({ pieces, s0, s1, t0: t0 + (i / max(1, n)) * (pieces ? 0.5 : 0.25), d, h: bas ? 1.1 + random() * 0.4 : 2.3 + random() * 0.8, z: (random() - 0.5) * 0.9, r: random() * 6 }); }
  compteurs(r) { const k = r.action.includes('omete') && !r.secours ? 1 : 0; this.jauges = new Map(this.duo.map((q) => { const nb = h('b', {}, String(this.bourse.get(q)[k])), el = h('div.sort-compteur', { c: COLORS[this.joueur(q).color] }, image(k ? 'comete' : 'piece', ''), nb); return [q, { el, nb, k, de: this.bourse.get(q)[k], v: this.bourse.get(q)[k] }]; })); this.dom.duo.replaceChildren(...[...this.jauges.values()].map((j) => j.el)); }

  // ---------- Image ----------
  avance(dt) {
    this.file.shift()?.(); if (!this.m) return; const m = this.m, now = performance.now(); this.temps = (this.temps ?? 0) + dt; this.t = (now - this.t0) / 1000;
    while (this.m === m && this.rang < this.rep.length && this.rep[this.rang][0] <= this.t) this.rep[this.rang++][1](); if (!this.m) return;
    if (!this.ici) return this.embrase(dt); if (this.D) this.anime(dt, now);
  }
  // La case s'embrase et une colonne de lumière monte.
  embrase(dt) {
    const w = this.world, p = w.people.get(this.m.pid); if (!p) return; const n = w.board.nodes[p.node], k = doux(0, 0.9, this.t); const [ex, ey] = w.project(V(n.x, n.y + 1.6, n.z)), voile = this.dom.nuit.style; voile.opacity = k.toFixed(3); voile.setProperty('--x', `${ex.toFixed(0)}px`); voile.setProperty('--y', `${ey.toFixed(0)}px`);
    const f = this.flamme ??= this.rayon(); f.visible = true; f.position.set(n.x, n.y + 7 * k + 0.2, n.z); f.rotation.y = Math.atan2(w.eye.x - n.x, w.eye.z - n.z); f.scale.set(4.4 + sin(this.temps * 30) * 0.3, 14 * k + 0.1, 1);
    for (let i = 0; i < 3 && w.parts.length < 380; i++) if (random() < dt * 34) { const a = random() * 6.28, q = 0.6 + random() * 0.7; w.parts.push({ p: V(n.x + cos(a) * q, n.y + 0.3, n.z + sin(a) * q), v: V(-sin(a) * 1.5, 3 + random() * 5, cos(a) * 1.5), life: 0.5 + random() * 0.5, c: new THREE.Color(['#ff7a2b', '#ffce3a', '#c77dff'][i]), g: -3, s: 0.5 + random() * 0.6 }); }
  }
  rayon() {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'), I = g.createImageData(64, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { const u = abs(x / 31.5 - 1), k = ((1 - u * u) ** 2 * 0.75 + max(0, 1 - u * 4) * 0.25) * min(1, y / 60) * min(1, (128 - y) / 8), i = (y * 64 + x) * 4; I.data[i] = min(255, 330 * k); I.data[i + 1] = 250 * k; I.data[i + 2] = 130 * k; I.data[i + 3] = 255; } g.putImageData(I, 0, 0);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, ...ECLAT })); m.renderOrder = 5; this.world.scene.add(m); return m;
  }
  anime(dt, now) {
    const D = this.D, F = this.F, m = this.m, t = this.t, e = m.etape, w = this.world, final = e === 'issue' || e === 'fin'; D.bouge(this.temps, final || e === 'entree'); const depuis = (now - this.tombe0) / 1000;
    // Arrêt sur image de 60 ms à l'instant du choc.
    const tc = e === 'pris' ? t - this.choc : -1; const enJeu = e === 'bloc' || e === 'pris'; this.arret = tc >= 0 && tc < 0.06; const c = tc < 0 ? -1 : max(0, tc - 0.06), zoom = e === 'issue' ? doux(0, 0.4, t) * (1 - doux(1.0, 1.45, t)) : 0;
    if (this.envie && !this.gens.get(m.pid)?.vol) this.appuie();
    const visage = (n, v) => (n === 1 ? F.action(v) : F.joueur(this.joueur(v) ?? { color: 0 }));
    D.blocs.forEach((b, i) => {
      const u = b.u, chute = borne((depuis - 0.45 - i * 0.2) / 0.4), apres = depuis - 0.85 - i * 0.2, frappe = e === 'pris' && i === m.b, actif = e === 'bloc' && i === this.ou, su = m.pris[i] !== null && !(frappe && tc < 0) || final; b.g.visible = chute > 0;
      let y = HAUT + (1 - chute * chute) * 9 - (apres > 0 ? sin(apres * 13) * exp(-apres * 5) * 0.75 : 0) + sin(this.temps * 1.7 + i * 1.3) * 0.06, sx = 1, sy = 1; if (apres > 0 && apres < 0.7) { const q = exp(-apres * 7) * cos(apres * 22) * 0.16; sx += q; sy -= q; }
      if (frappe && c >= 0) { y += sin(min(1, c / 0.3) * PI) * 0.5 - sin(c * 20) * exp(-c * 6) * 0.1; const q = exp(-c * 9) * cos(c * 28) * 0.2; sx += q; sy -= q; }
      let gros = 1; if (zoom && i === 1) gros = 1 + 0.12 * zoom + sin(this.temps * 12) * 0.02 * zoom; if (final) y += 0.5 * doux(0.9, 1.4, t); b.g.position.y = y; b.g.scale.set(sx * gros, sy * gros, sx * gros); b.g.rotation.y = actif ? sin(this.temps * 3) * 0.05 : frappe && c >= 0 ? sin(c * 18) * exp(-c * 6) * 0.3 : 0;
      // Faces : la bande glisse d'un mouvement continu. Figée, elle finit sa course sur la face choisie ; les autres blocs s'arrêtent en douceur en attendant le saut suivant.
      const l = enJeu && m.bandes[i]; u.flou.value = 0;
      if (l) {
        const avant = this.f[i], G = this.gele, f = G?.b === i ? mix(G.de, G.i, doux(0, SAUT, (now - G.t0) / 1000)) : e === 'pris' ? mix(this.pause[i], Math.ceil(this.pause[i]), 1 - (1 - borne(t / 0.45)) ** 2) : defile(t * 1000, m.tour), j = floor(f), val = (q) => (q < 0 ? this.repos[i] : l[tourne(q, l.length)]), peau = (v) => (v === null || v === undefined ? F.attente() : visage(i, v));
        this.f[i] = f; u.a.value = peau(val(j)); u.b.value = peau(val(j + 1)); u.k.value = f - j; u.flou.value = min(0.3, abs(f - avant) * 0.6); const vu = Math.round(f); this.mont[i] = val(vu);
        if (actif && !G && vu !== this.avant) { this.avant = vu; if (m.tour < 2 || vu % 2 === 0) this.sfx('move'); }
      } else { u.a.value = m.pris[i] !== null ? visage(i, m.pris[i]) : F.attente(); u.k.value = 0; }
      u.eclat.value = frappe && tc >= 0 ? (tc < 0.06 ? 0.85 : 0.75 * exp(-c * 9)) : 0; const jour = actif || su || frappe ? 1 : e === 'bloc' ? 0.8 : 0.62; u.jour.value += (jour - u.jour.value) * (1 - exp(-dt * 10)); b.or.color.set('#ffc02e').multiplyScalar(0.45 + 0.55 * u.jour.value); b.or.emissiveIntensity = 0.16 + u.eclat.value * 0.8;
      b.halo.visible = actif || su; b.halo.material.color.set(su ? '#4fe07f' : '#ffe14d'); if (actif) b.halo.material.color.lerp(new THREE.Color('#ffffff'), 0.5 + 0.5 * sin(this.temps * 9)); b.halo.scale.setScalar(actif ? 1.015 + 0.025 * sin(this.temps * 9) : 0.985);
      const etat = su ? 'ok' : this.role(i)[0]; if (b.etat !== etat) { b.etat = etat; if (!su) b.role.material.map = F.role(etat); b.pop = now; } b.badge.visible = su; b.role.visible = !su; b[su ? 'badge' : 'role'].scale.setScalar(ressort((now - (b.pop ?? 0)) / 1000 * 1.6) || 0.01);
    });
    // Tapis : une onde part des pieds à chaque retombée.
    const r = this.rebond !== undefined && e === 'pris' ? t - this.rebond : 9; D.uTape.value.set(BLOCS[m.b ?? 1], r < 0.6 ? 1 - r / 0.6 : 0, 0.3 + r * 3);
    // Pièces et étoiles en vol.
    const L = [], C = D.cometes; let nc = 0; if (e === 'issue') for (const q of this.vol) { const k = (t - q.t0) / q.d; if (k <= 0 || k >= 1) continue; const u = k * k * (3 - 2 * k), jet = q.pieces && m.issue?.genre === 'don', x = mix(q.s0, q.s1, jet ? k * 0.3 : u) * DUO, y = SOL + 1.35 + (jet ? k * 9 : sin(k * PI) * q.h), z = 1.7 + q.z; if (q.pieces) { L.push([x, y, z, q.r + t * 11, 1.25]); if (random() < 0.4) w.regie.trainee(V(x, y + Y, z), 1, 0.12, 0.55); } else if (nc < C.length) { const o = C[nc++]; o.visible = true; o.position.set(x, y + 0.3, z); o.scale.setScalar(0.85); o.rotation.z = -Math.sign(q.s1 - q.s0) * (k - 0.5) * 2; o.userData.core.rotation.y += dt * 9; w.regie.trainee(V(x, y + Y + 0.3, z), 3, 0.5, 1.4); } } for (; nc < C.length; nc++) C[nc].visible = false; D.montrePieces(L);
    // Projecteurs : sur le joueur, puis sur celui qui gagne.
    const cible = this.gp ? this.gp[0] : e === 'issue' ? null : m.pid, g = this.gens.get(cible), S = D.spots[0], R = D.rond[0], vu = !!g && depuis > 1.1; S.visible = R.visible = vu; if (vu) { S.position.set(g.x, SOL, g.z); S.scale.set(this.gp ? 1.25 : 1, 1, this.gp ? 1.25 : 1); R.position.set(g.x, SOL + 0.03, g.z); R.scale.setScalar(this.gp ? 1.2 : 0.9); S.material.color.set(this.gp ? '#ffb524' : '#8a6420'); }
    // Plaques des socles, compteurs des deux joueurs.
    [...this.gens.keys()].forEach((q, i) => { const s = D.socles[i], p = this.joueur(q); if (!s || !p) return; const c = max(0, p.coins - w.gains.retenu(q)), l = `${c}/${p.comets}`; if (s.lu !== l) { s.lu = l; s.t.peins(c, p.comets); } });
    if (this.jauges) for (const [q, j] of this.jauges) { const p = this.joueur(q), G = this.gens.get(q), but = j.k ? p?.comets : p && max(0, p.coins - w.gains.retenu(q)); if (!G || but === undefined) continue; if (but !== j.but) { j.de = j.v; j.but = but; j.t = now; } j.v = Math.round(mix(j.de, but, borne((now - (j.t ?? now)) / 650))); ecrire(j.nb, j.v); const [x, y] = w.project(V(G.x, Y + SOL + 3.2 + max(0, G.y - SOL) * 0.4 + (G.dy ?? 0) * 0.7, G.z)), z = 1 + (j.bat !== undefined ? 0.3 * exp(-(t - j.bat) * 5) : 0); j.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${z.toFixed(3)})`; }
  }
  // Lumière de studio, posée juste avant de dessiner : rien ne dépend de l'heure de la map.
  eclaire() {
    const w = this.world, s = w.stage; w.sun.position.copy(w.sun.target.position).add(V(-7, 17, 15)); w.sun.color.set('#fff2dc'); w.sun.intensity = 2.5; w.hemi.color.set('#e2dcff'); w.hemi.groundColor.set('#8a5fe0'); w.hemi.intensity = 1.75; w.renderer.toneMappingExposure = s?.on ? 0.95 : 1; if (s?.on) { s.sky.visible = false; w.scene.environmentIntensity = 0.4; }
  }
  // Caméra : plan moyen, un peu en contre-plongée ; zoom de 0,4 s sur la flèche du milieu, puis les deux joueurs.
  film() {
    if (!this.m) return null; const w = this.world, v = this.vues, large = max(1, 1.72 / w.camera.aspect), t = this.t, e = this.m.etape; v.fov = 42;
    if (!this.ici) { const p = w.people.get(this.m.pid); if (!p) return null; const n = w.board.nodes[p.node], k = doux(0, 0.9, t); this.eye0 ??= w.eye.clone(); this.look0 ??= w.look.clone(); v.look.lerpVectors(this.look0, V(n.x, n.y + 1.8 + 1.6 * doux(0.5, 1.5, t), n.z), k); v.eye.lerpVectors(this.eye0, V(n.x, n.y + 6.6, n.z + 9 * large), k); return v; }
    this.eye0 = this.look0 = null; const plan = (x, y, z, X, Yy) => [V(x, Y + y, z * large), V(X, Y + Yy, 0)], base = plan(sin(this.temps * 0.4) * 0.35, 1.75, 13.1, 0, 3.05); let A = base;
    const melange = (p, k) => { A = [V().lerpVectors(A[0], p[0], k), V().lerpVectors(A[1], p[1], k)]; };
    if (e === 'entree') { const d = t - TEMPS.plateau; melange(plan(0, 5.4, 19, 0, 4.6), 1 - doux(0, 1.5, d)); } else if (e === 'bloc' || e === 'pris') { this.glisse = mix(this.glisse ?? 0, BLOCS[e === 'pris' ? this.m.b : this.ou] * 0.13, 0.06); A[0].x += this.glisse; A[1].x += this.glisse; }
    else { const z = doux(0, 0.4, t), d = e === 'fin' ? 1 : doux(1.0, 1.5, t), f = this.gp?.length && e !== 'fin' ? doux(0, 0.9, t - this.fin0) : e === 'fin' && this.gp?.length ? 1 : 0, x = this.gp?.length ? Math.sign(this.gens.get(this.gp[0])?.x ?? 0) : 0; if (e !== 'fin') melange(plan(0, 4.0, 6.6, 0, HAUT), z); melange(plan(0, 2.1, 12, 0, 2.3), d); melange(plan(x * 1.1, 2.0, 11.2, x * 0.45, 2.3), f); }
    v.eye.copy(A[0]); v.look.copy(A[1]); return v;
  }
}
