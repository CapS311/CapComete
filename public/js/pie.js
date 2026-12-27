// La Pie contre un joueur : elle fond sur lui et tire sur sa bourse, il martèle son bouton pour la retenir, puis elle repart avec les pièces, ou bredouille.
// Le serveur compte les appuis (game/room.js, arrache) ; ici, l'écran de la victime montre les siens tout de suite. Réglages : shared/pie.js.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { finVol, PIE as K, butin } from '/shared/pie.js';
import { h, ecrire, TOUCHES } from './interface/commun.js';
import { solid, part } from './geo.js';

const { PI, sin, cos, min, max, abs, exp, hypot, atan2 } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), borne = (x) => max(0, min(1, x)), mix = (a, b, k) => a + (b - a) * k, doux = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const PLUMES = ['#4a78ea', '#ffffff', '#2f3f86', '#ffffff'], PRISE = 2.75, HAUTEUR = 2.32, TAILLE = 1.3; // PRISE : quand elle saisit la bourse ; HAUTEUR : où la victime la tient, au-dessus de sa tête
const pluriel = (n) => `${n} pièce${n > 1 ? 's' : ''}`, boule = (r, c, p, s = [1, 1, 1]) => part(new THREE.SphereGeometry(r, 22, 16), c, { p, s });

// Olga sculptée si le plateau l'a ; sinon une pie en boules, pour les autres plateaux.
function oiseau(board) {
  const { ctx } = board, g = new THREE.Group(); let tete, ailes;
  if (ctx?.mobiles.olga) { const o = ctx.poser('olga', 0, 0, 0, 0, 1, g); tete = ctx.poser('tete_olga', 0, 0.9, 0.06, 0, 1, o); ailes = ['g', 'd'].map((c, i) => ctx.poser(`aile_olga_${c}`, (i ? 1 : -1) * 0.36, 0.72, 0, 0, 1, o)); }
  else {
    g.add(solid([boule(0.42, '#2f3f86', [0, 0.5, 0], [1, 1, 1.15]), boule(0.34, '#ffffff', [0, 0.42, 0.14]), boule(0.2, '#4a78ea', [0, 0.45, -0.7], [0.8, 0.3, 2.2])])); tete = solid([boule(0.3, '#2f3f86', [0, 0.1, 0]), part(new THREE.ConeGeometry(0.09, 0.32, 14), '#ffc234', { p: [0, 0.08, 0.38], r: [PI / 2, 0, 0] }), ...[-1, 1].flatMap((c) => [boule(0.09, '#ffffff', [c * 0.13, 0.17, 0.22]), boule(0.045, '#1d1836', [c * 0.14, 0.17, 0.3])])]); tete.position.set(0, 0.9, 0.06);
    ailes = [-1, 1].map((c) => { const a = solid([boule(0.34, '#4a78ea', [c * 0.08, -0.16, 0], [0.33, 1, 1])]); a.position.set(c * 0.36, 0.72, 0); return a; }); g.add(tete, ...ailes);
  }
  return { g, tete, ailes };
}
function bourse() {
  const profil = [[0.001, -0.42], [0.22, -0.41], [0.38, -0.3], [0.44, -0.1], [0.37, 0.12], [0.2, 0.28], [0.15, 0.36], [0.24, 0.5], [0.2, 0.52], [0.001, 0.42]].map((p) => new THREE.Vector2(...p));
  return solid([part(new THREE.LatheGeometry(profil, 28), '#a05be0'), part(new THREE.TorusGeometry(0.165, 0.055, 12, 24).rotateX(PI / 2), '#ffce3a', { p: [0, 0.34, 0] }), part(new THREE.CylinderGeometry(0.17, 0.17, 0.07, 26).rotateX(PI / 2), '#ffce3a', { p: [0, -0.08, 0.43], r: [-0.05, 0, 0] })]);
}

export function creerPie(R, G) {
  const w = R.world; let d = null; // duel en cours
  const montrerOlga = (oui) => { for (const o of d?.board.ctx?.mobiles.olga ?? []) o.visible = oui; };
  const plumes = (at, n, f = 1) => { for (let i = 0; i < n && w.parts.length < 360; i++) w.parts.push({ p: at.clone(), v: V((Math.random() - 0.5) * 6 * f, (1 + Math.random() * 3) * f, (Math.random() - 0.5) * 6 * f), life: 0.7 + Math.random() * 0.6, c: new THREE.Color(PLUMES[i % 4]), g: 3.5, s: 0.7 + Math.random() * 0.5 }); };
  const pieces = (at, n, f = 1) => w.burst(at, '#ffd23f', n, f);

  // ---------- Panneau : touche, jauge, temps, pièces en danger ----------
  function panneau() {
    const { q, moi, max: m } = d, E = d.el = { barre: h('i'), temps: h('i'), butin: h('span', {}, String(m)), dit: h('strong', {}, moi ? ['Martèle', TOUCHES.action(G.dev(q.pid)), 'vite !'] : `${q.name} se défend !`) };
    E.b = h('b', {}, E.butin, h('i.coin')); E.base = h(`div.duel-pie${moi ? '.moi' : ''}`, { c: COLORS[q.color] }, G.face(q), E.dit, h('div.butin-pie', {}, h('small', {}, 'La Pie prend'), E.b), h('div.jauges', {}, h('div.jauge-pie', {}, E.barre), h('div.temps-pie', {}, E.temps)));
    R.ecran.pose('duel', E.base); document.body.classList.add('duel-la');
  }
  // Jauge montrée : celle du serveur, plus les appuis d'ici qu'il n'a pas encore comptés.
  const vraie = () => (d.fini ? d.j : min(1, d.j + d.attente.length * K.GAIN));
  function affiche(t, dt) {
    const E = d.el; if (!E) return; d.vue += (vraie() - d.vue) * (1 - exp(-dt * 22)); E.barre.style.setProperty('--j', d.vue.toFixed(3)); E.temps.style.setProperty('--t', d.fini ? 0 : borne(1 - (t - K.ARRIVEE) / K.DUREE).toFixed(3));
    const n = d.fini ? d.pris : butin(vraie(), d.max); ecrire(E.butin, n); E.b.classList.toggle('zero', !n); E.base.classList.toggle('la', !d.fini && t > K.ARRIVEE - 0.2);
  }
  // Un appui de plus : la victime tire un coup sec, la Pie perd des plumes.
  function secoue() { if (!d.pie) return; d.coup = 1; d.sens = -d.sens; plumes(d.pie.g.position.clone().add(V(0, 0.6, 0)), 2, 0.7); w.shake = max(w.shake, 0.07); R.sfx('cran'); }

  function lacher() { document.body.classList.remove('duel-la'); if (!d) return; montrerOlga(true); d.pie.g.visible = d.sac.visible = false; d = null; }

  // ---------- Scène ----------
  function arrive(m) {
    const q = G.player(m.pid), v = G.player(m.voleur), p = w.people.get(m.pid), b = w.board; if (!q || !v || !p) return;
    R.lancer('pie', { duree: 40 }); // arrête d'abord la scène d'avant ; la vraie durée est connue à la fin du duel
    b.pie ??= oiseau(b); b.bourse ??= bourse(); b.root.add(b.pie.g, b.bourse); b.bourse.scale.setScalar(0.01);
    d = { q, v, p, board: b, pie: b.pie, sac: b.bourse, max: m.max, moi: G.moi(m.pid), j: 0, n: 0, attente: [], vue: 0, tire: 0, coup: 0, sens: 1, fini: 0, pris: 0, el: null, angle: 0, pos: V(), avant: V(), leve: 0 };
    d.angle = R.angle(p.node, 8.4, 3.6, 0.4, 1.3, 0.5); d.base = R.base(p.node, 8.4); montrerOlga(false); d.pie.g.visible = d.sac.visible = false; d.pie.g.scale.setScalar(TAILLE);
    const s = R.s; if (m.deja) s.t0 -= m.deja * 1000;
    s.reperes = [
      [0.1, () => { R.sfx('souffle'); R.ecran.titre(`La Pie fonce sur ${q.name} !`, `Elle veut ses ${pluriel(m.max)}`, 'or'); }],
      [0.75, () => { d.pie.g.visible = true; cri(); }],
      [1.5, () => { cri(); R.sfx('souffle'); plumes(d.pos, 8); R.fait(q.pid, { sauts: [[0, 0.5, 0.7, 1]] }); }],
      [2.35, () => R.ecran.titreSort()],
      [PRISE, () => { cri(); R.sfx('choc'); d.sac.visible = true; w.shake = 0.35; const at = tete(); pieces(at, 14, 0.6); plumes(at, 10); R.fait(q.pid, { joue: tire }); }],
      [K.ARRIVEE - 0.5, panneau], [K.ARRIVEE, () => { R.sfx('go'); }],
    ].sort((x, y) => x[0] - y[0]);
    s.pas = anime; s.cadre = cadre; s.fin = lacher;
  }
  const cri = () => R.sfx('pie');
  // Repère de la caméra : a vers elle, c vers sa droite.
  const axes = () => { const a = d.base + d.angle * 0.7; return { a: V(sin(a), 0, cos(a)), c: V(cos(a), 0, -sin(a)), ry: a }; };
  const sol = () => { const at = R.place(d.q.pid).clone(); at.y -= d.p.haut || 0; return at; }, tete = () => sol().add(V(0, 2.2, 0));
  // La victime tient la bourse à deux mains, au-dessus de la tête ; plus la Pie gagne, plus ses pieds quittent le sol.
  const tire = (r) => { if (!d) return; r.y = d.leve; const t = w.time, bat = d.leve > 0.08 ? 1 : 0; r.pose = ({ body, head, aL, aR, lL, lR }) => { aL.rotation.set(-2.85 + d.coup * 0.25, 0, 0.12); aR.rotation.set(-2.85 + d.coup * 0.25, 0, -0.12); body.rotation.set(-0.1 - d.coup * 0.12, 0, sin(t * 7) * 0.05 + d.sens * d.coup * 0.08); head.rotation.set(-0.42, 0, sin(t * 9) * 0.06); lL.rotation.x = bat ? sin(t * 15) * 0.55 : -0.2; lR.rotation.x = bat ? -sin(t * 15) * 0.55 : 0.25; }; };

  function anime(t, dt) {
    const { pie, sac, pos } = d, { a, c, ry } = axes(), s = sol(), P = (x, y, z) => s.clone().addScaledVector(c, x).addScaledVector(a, z).setY(s.y + y); let bat = 1, cap = null, incl = 0, roule = 0;
    d.coup *= exp(-dt * 11); affiche(t, dt); d.avant.copy(pos);
    // Tir à la corde : la hauteur suit la jauge.
    const force = d.fini ? d.vue : vraie(); d.tire += (force - d.tire) * (1 - exp(-dt * 6)); const lutte = t >= PRISE, haut = mix(1, 0.12, d.tire);
    const main = () => { d.leve += (0.62 * haut * doux(PRISE, PRISE + 0.7, t) - d.coup * 0.16 - d.leve) * (1 - exp(-dt * 14)); d.leve = max(0, d.leve); return P(0.12 + sin(t * 5) * 0.08, HAUTEUR + d.leve, 0.25); };
    if (!d.fini) {
      const vol = d.route ??= new THREE.CatmullRomCurve3([P(-13, 10, -7), P(-6, 5.2, -1), P(-0.6, 3.0, 1.7), P(4.6, 4.6, 0.6), P(2.6, 6.4, -3), P(0.35, 5.2, -0.4), P(0.12, HAUTEUR + 0.45, 0.25)]);
      if (!lutte) { vol.getPoint(doux(0.55, PRISE, t) * 0.35 + borne((t - 0.7) / (PRISE - 0.7)) * 0.65, pos); bat = t < 1.6 ? 0.35 : 1; roule = -sin(borne((t - 1.4) / 0.9) * PI) * 0.7; }
      else { const m = main(); sac.position.copy(m); pos.copy(m).add(V(c.x * sin(t * 4.3) * 0.22, 0.45 + sin(t * 23) * 0.05, c.z * sin(t * 4.3) * 0.22)); cap = ry + sin(t * 3.1) * 0.45; incl = -0.35 - 0.25 * haut; roule = sin(t * 4.3) * 0.2 + d.sens * d.coup * 0.35; bat = 1.6; }
      if (lutte && t > K.ARRIVEE && Math.random() < dt * 5 * haut) pieces(sac.position.clone(), 1, 0.5);
    } else {
      const u = t - d.fini;
      if (!d.pris) { // bredouille : projetée en vrille, puis elle s'enfuit
        const k = borne(u / 1.7), D = d.depart ??= pos.clone(); pos.copy(D).addScaledVector(c, k * 13 + sin(k * PI) * 1.5).addScaledVector(a, -k * 6); pos.y = D.y + sin(min(1, k * 2.2) * PI) * 1.3 + k * k * 8; roule = -(1 - doux(0.25, 0.75, k)) * u * 13; bat = k < 0.3 ? 0.1 : 1.8; if (k < 0.85 && Math.random() < dt * 28) plumes(pos.clone(), 1, 0.5); if (k >= 1) pie.g.visible = false;
        const z = 1 - doux(0.75, 1.15, u); sac.visible = z > 0.02; d.leve *= exp(-dt * 14); sac.position.copy(P(0, mix(1.2, HAUTEUR, z), 0.45)); sac.scale.setScalar(max(0.01, z)); return poseOiseau(t, dt, bat, cap, 0, roule);
      }
      const but = R.place(d.v.pid).clone().add(V(0, 3.9, 0)), D = d.depart ??= pos.clone(), k = doux(K.PERTE, K.REMISE - 0.25, u); d.leve *= exp(-dt * 10);
      if (u < K.REMISE) { const loin = D.distanceTo(but); pos.lerpVectors(D, but, k); pos.y += sin(min(1, u / K.PERTE) * PI / 2) * 0.9 * (1 - k) + sin(k * PI) * min(9, 2.4 + loin * 0.16); bat = 1.4; if (k > 0.96) cap = ry; sac.position.copy(pos).add(V(0, -0.45, 0)); sac.rotation.z = sin(t * 9) * 0.3; if (Math.random() < dt * 14) pieces(sac.position.clone(), 1, 0.25); }
      else { const z = (u - K.REMISE) / (K.VOL - K.REMISE); pos.copy(but).add(V(z * z * 16, z * 11, -z * 9)); bat = 1.3; sac.visible = z < 0.16; sac.position.copy(but).add(V(0, -0.45 - z * 14, 0)); }
    }
    if (lutte && !(d.fini && d.pris === 0)) { const e = sac.visible ? doux(PRISE, PRISE + 0.25, t) : 1, x = d.coup * 0.18; sac.scale.set(e * (1 - x), e * (1 + x * 1.4), e * (1 - x)).multiplyScalar(d.fini ? mix(0.7, 1.05, d.pris / K.MAX) : 1); }
    poseOiseau(t, dt, bat, cap, incl, roule);
  }
  function poseOiseau(t, dt, bat, cap, incl, roule) {
    const { g, tete: T, ailes } = d.pie, v = d.pos.clone().sub(d.avant), vit = v.length() / max(dt, 0.001), fuite = cap === null && vit > 0.6; if (cap === null) cap = fuite ? atan2(v.x, v.z) : g.rotation.y;
    if (fuite) incl = max(-0.6, min(0.9, 0.35 - atan2(v.y, hypot(v.x, v.z)) * 0.6)); const e = 1 - exp(-dt * 11), dy = atan2(sin(cap - g.rotation.y), cos(cap - g.rotation.y));
    g.rotation.order = 'YXZ'; g.rotation.y += dy * (t < 0.8 ? 1 : e); g.rotation.x += (incl - g.rotation.x) * e; g.rotation.z = abs(roule) > 1.2 ? roule : g.rotation.z + (roule - g.rotation.z) * e; g.position.copy(d.pos);
    const f = sin(t * 27) * 0.75 * min(1, bat); ailes.forEach((o, i) => { o.rotation.z = (i ? 1 : -1) * (1.45 + f * min(1.2, bat)); }); T.rotation.set(d.fini ? 0 : sin(t * 17) * 0.12, sin(t * 3.7) * 0.2, sin(t * 6) * 0.12);
  }

  function cadre(t, look, eye) {
    const { a } = axes(), s = sol(), b = d.base + mix(d.angle * 1.3, d.angle * 0.5, doux(0.4, 7, t)), serre = doux(PRISE - 0.4, K.ARRIVEE + 0.3, t), D = mix(11.4, 9.6, serre), pres = V(s.x + sin(b) * D, s.y + mix(4.4, 3.3, serre), s.z + cos(b) * D), vise = V(s.x, s.y + mix(1.9, 1.8, serre), s.z), k = doux(0, 0.75, t);
    const O = R.entre(R.eye0, pres, k), L = R.entre(R.look0, vise, k); O.y += sin(k * PI) * min(7, R.eye0.distanceTo(pres) * 0.16); if (!d.fini) return [O, L];
    const u = t - d.fini, fin = R.s.duree - d.fini, r = doux(fin - 0.8, fin, u); if (!d.pris) { L.y += sin(borne(u / 1.4) * PI) * 0.5; return [O.lerp(eye, r), L.lerp(look, r)]; }
    // elle rejoint le voleur : la caméra vole avec elle
    const f = R.place(d.v.pid), n = d.angleV ??= R.angle(d.v.pid === undefined ? 0 : w.people.get(d.v.pid).node, 8.4, 3.8, 0.4, 1, 0.4), dir = R.base(w.people.get(d.v.pid).node, 8.4) + n * 0.6, y = f.y - (w.people.get(d.v.pid).haut || 0), chez = V(f.x + sin(dir) * 9.8, y + 3.8, f.z + cos(dir) * 9.8), m = doux(K.PERTE, K.REMISE - 0.25, u), loin = O.distanceTo(chez), suit = doux(0, 0.2, m) * (1 - doux(0.8, 1, m));
    O.lerp(chez, m); O.y += sin(m * PI) * min(9, loin * 0.16); L.lerp(V(f.x, y + 2.1, f.z), m).lerp(d.pos, suit * 0.9); return [O.lerp(eye, r), L.lerp(look, r)];
  }

  // ---------- Fin : le serveur a compté ----------
  function fin(m) {
    if (!d || R.nom !== 'pie') return; const s = R.s, t = s.t = (performance.now() - s.t0) / 1000, { q, v } = d; Object.assign(d, { fini: t, pris: m.n, j: m.j }); s.duree = t + (m.n ? finVol(m.n) : K.RATE); s.reperes = []; s.rang = 0; if (!d.el) panneau();
    const quand = (x, f) => s.reperes.push([t + x, f]);
    if (!m.n) {
      quand(0, () => { R.sfx('ko'); cri(); w.shake = 0.5; plumes(d.pos.clone(), 34, 1.3); R.onde(sol().setY(sol().y + 0.1), 3, COLORS[q.color]); R.fait(q.pid, { sauts: [[0.95, 0.6, 1.1, 1]], fete: [1.5, 9], joue: (r, x) => { if (x < 0.5) tire(r); } }); });
      quand(0.7, () => R.ecran.retire('duel', 300)); quand(0.95, () => { R.sfx('win'); R.ecran.titre(`${q.name} n’a rien lâché !`, 'La Pie repart sans une pièce', 'or'); R.confettis(tete().add(V(0, 1, 0)), 50, 1, [COLORS[q.color], '#ffffff', '#ffce3a']); });
    } else {
      quand(0, () => { cri(); R.sfx('vide'); plumes(d.pos.clone(), 10); R.fait(q.pid, { sauts: [[0.05, 0.4, 0.35, 0]] }); }); quand(0.45, () => { R.ecran.retire('duel', 300); w.emote(q.pid, 'bouder'); }); quand(0.8, () => R.ecran.titre(`La Pie vole ${pluriel(m.n)} !`, m.n < d.max ? `${q.name} en a sauvé ${d.max - m.n} sur ${d.max}` : `Tout file chez ${v.name}`, 'or'));
      quand(K.REMISE, () => { cri(); R.fait(v.pid, { sauts: [[0, 0.55, 0.9, 1]], fete: [0.55, 9] }); });
    }
    quand(s.duree - t - 0.5, () => R.ecran.titreSort());
  }
  const ouvert = () => { const t = R.s?.t ?? 0; return !!d && R.nom === 'pie' && d.moi && !d.fini && t >= K.ARRIVEE - 0.05 && t < K.ARRIVEE + K.DUREE + 0.05; };
  return {
    arrive, fin,
    jauge(m) { if (!d || d.fini) return; const plus = m.n - d.n, t = R.s?.t ?? 0; d.j = m.j; d.n = m.n; if (plus > 0 && !d.moi) secoue(); d.attente = d.attente.slice(plus).filter((x) => t - x < 0.6); },
    // Appui de la victime, au bouton (pid) ou à la souris. Vrai si le duel l'a pris : il ne doit rien passer d'autre.
    tape(pid = null) { if (!d || R.nom !== 'pie') return false; if (ouvert() && (pid === null || pid === d.q.pid)) { d.attente.push(R.s.t); secoue(); G.appui(d.q.pid); } return true; },
  };
}
