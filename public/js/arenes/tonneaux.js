// Arène du Fût du hasard : Filou le poulpe cache six lots, mélange ses tonneaux, et le joueur en choisit un (décor : tonneaux/decor.js et blender/tonneaux.py ; écran : tonneaux/ecran.js ; sons : tonneaux/sons.js).
import * as THREE from 'three';
import { ITEMS, SPACE_ITEMS } from '/shared/content.js';
import { FUT as F, melange, poses, placeDe, xPlace } from '/shared/tonneaux.js';
import { loadPack, uN } from '../brume/paquet.js';
import { lireMain } from '../brume/cases.js';
import { V, EAU, BRAS, construire } from './tonneaux/decor.js';
import { ecran } from './tonneaux/ecran.js';
import { son } from './tonneaux/sons.js';

const PI = Math.PI, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); }, elan = (k) => { k = borne(k); return 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2; }; // elan : dépasse un peu, puis revient
const CONFETTIS = ['#ff5f95', '#ffd23f', '#29c4c9', '#8f6df0', '#ffffff'], EAUX = ['#ffffff', '#5fd0ff', '#c8f1ff'], POUSSIERE = ['#ffffff', '#ffe3ba'], HAUT = 3.2, POP = 1.35; // HAUT : tonneaux levés au début ; POP : le doigt se déplie, secondes après le choix
let pack = null, decor = null, doigt = null; const images = new Map();
export const loadTonneaux = async () => {
  const T = new THREE.TextureLoader(); await Promise.all([...SPACE_ITEMS, 'tonnerre'].map(async (n) => { if (images.has(n)) return; const t = await T.loadAsync(`/icones/${n}.webp`).catch(() => new THREE.Texture()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; images.set(n, t); }));
  doigt ??= await lireMain(); pack ??= await loadPack('tonneaux');
};
export const tonneauxReady = () => !!pack;

export function buildTonneaux(renderer) {
  decor ??= construire(pack, renderer, images, doigt); const D = decor, root = new THREE.Group(), hud = ecran(); root.add(D.root);
  const bouts = [], P = { pid: 0, x: 0, qui: null }, tours = Array.from({ length: BRAS }, () => ({ prise: 1, x: 0, y: 0, z: 0 })), ou = [], a0 = V(), a1 = V(), a2 = V(), a3 = V(), regard = V(), vu = V(), lots = Array.from({ length: 6 }, () => ({ y: 0, lever: 0, sol: 0 }));
  let x = null, image = -1, monde = null, temps = 0, T = 0, arrivee = -1, fin = -1, graine = null, plan = null, clef = {}, coup = -1, rit = 0, gronde = 0, chute = 0;
  const vraie = () => monde?.panel !== 'essai', une = (nom, f) => { if (!clef[nom]) { clef[nom] = 1; f(); } }, perdu = () => objet() === 'rate', objet = () => (x.c >= 0 ? x.i[plan.ordre[x.c]] : null);
  const bout = (px, py, pz, vx, vy, vz, s, t, p, c, bas = 0.06) => { if (bouts.length < 380) bouts.push({ x: px, y: py, z: pz, vx, vy, vz, s, t, p, c, bas }); };
  const jette = (px, py, pz, n, cs, { force = 1, taille = 0.2, haut = 3.4, vie = 0.7, poids = 13, bas = 0.06 } = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, f = Math.random() * 3.2 * force; bout(px, py, pz, Math.cos(a) * f, (0.3 + Math.random()) * haut, Math.sin(a) * f, taille * (0.5 + Math.random()), vie * (0.7 + Math.random() * 0.6), poids, cs[Math.floor(Math.random() * cs.length)], bas); } };
  const dit = (texte, px, py, pz, fond, encre, vie = 1.1) => { Object.assign(D.bulle, { vie, x: px, y: py, z: pz }); D.ecris(texte, fond, encre); };
  const vide = () => { bouts.length = 0; D.bulle.vie = 0; D.bulle.s.visible = D.halo.visible = D.main.visible = false; for (const o of D.objets) o.visible = false; for (const m of D.lots) m.count = 0; };

  function preparer(s) { // une nouvelle manche : le mélange et les lots
    graine = s.s; plan = melange(s.s); vide(); clef = {}; fin = -1; T = s.t; coup = -1; rit = gronde = chute = 0; for (const l of lots) l.y = l.lever = l.sol = 0;
    s.i.forEach((it, i) => { if (it === 'rate') return; const m = D.objets[i].material; m.map = D.tex(it); m.needsUpdate = true; });
  }
  function suivre(world, dt) { // une fois par image : reprend l'état du serveur, et avance entre deux messages
    if (image === world.time) return; image = world.time; temps += dt; monde = world; const s = world.snap?.x; if (!s) return; x = s; if (s.s !== graine) preparer(s);
    if (arrivee >= 0) arrivee = x.t > 0 || arrivee > F.ARRIVEE + 0.05 ? -1 : arrivee + dt; if (x.g >= 0) { fin = fin < 0 ? 0 : fin + dt; if (x.g - fin > 0.3) fin = x.g; } // ordinateur lent : la scène rattrape le serveur
    if (x.t > 0) { T += dt; T += (x.t - T) * (Math.abs(x.t - T) > 0.3 ? 1 : borne(dt * 6)); }
    const p = [...world.people.values()].find((q) => q.goal); if (p) { P.pid = p.pid; P.qui = p; P.x = p.goal.x; }
    rit = Math.max(0, rit - dt); gronde = Math.max(0, gronde - dt); chute = Math.max(0, chute - dt); hud.cote(!vraie());
    const reste = plan.fin + F.CHOIX - T; hud.etat(arrivee >= 0 || fin >= 0 || x.t <= 0 ? '' : T < F.VOIR ? 'Regarde bien !' : T < plan.fin ? 'Suis ton objet !' : 'Choisis un tonneau !', T >= plan.fin && fin < 0 ? borne(reste / F.CHOIX) : null);
    if (T >= plan.fin && fin < 0 && x.t > 0) { une('stop', () => son('stop')); if (reste < 4) une(`tic${Math.ceil(reste)}`, () => son('tic')); }
  }
  // Où sont les tonneaux : levés, descendus un par un, mélangés, puis relevés à la fin.
  function ranger(dt) {
    poses(plan, T, ou); const c = plan.coups.findLastIndex((q) => T >= q.t); if (c > coup) { coup = c; if (T - plan.coups[c].t < 0.25) { const { genre, l } = plan.coups[c], k = c / (F.COUPS - 1); son(genre === 'feinte' ? 'feinte' : l.some((q) => q[3] > 1) ? 'saute' : 'glisse', k); if (genre === 'double') son('glisse', k); } }
    for (let b = 0; b < F.N; b++) {
      const o = ou[b], l = lots[b]; let y; const choisi = x.c >= 0 && plan.ordre[x.c] === b, avant = l.sol;
      if (fin >= 0) { const k = choisi ? (fin - F.LEVE) / 0.4 : (fin - F.AUTRES - plan.ordre.indexOf(b) * 0.09) / 0.4; l.lever = elan(k) * (k > 0 ? 1 : 0); y = l.lever * (choisi ? 2.85 : HAUT); if (choisi && k <= 0) { o[0] += Math.sin(fin * 46) * 0.045 * borne(fin * 2); y = Math.abs(Math.sin(fin * 23)) * 0.05 * borne(fin * 2); } }
      else if (T < plan.coups[0].t) { const k = borne((T - F.VOIR - b * 0.17) / 0.42); y = HAUT * (1 - k * k) + (k <= 0 ? Math.sin(temps * 2.4 + b) * 0.07 : 0); l.sol = k; if (k >= 1 && avant < 1) { son('bois', b); if (T < plan.coups[0].t - 0.1) jette(o[0], 0.1, 0.3, 7, POUSSIERE, { haut: 1.4, taille: 0.16 }); } }
      else { y = o[1]; if (l.sol < 1) l.sol = 1; if (l.haut > 0.5 && y <= 0.12) { son('bois', 3); jette(o[0], 0.08, o[2] + 0.3, 6, POUSSIERE, { haut: 1.2, taille: 0.15 }); } }
      l.haut = y; l.x = o[0]; l.y = y; l.z = o[2]; const incline = fin >= 0 ? -0.32 * borne(l.lever) : T < plan.coups[0].t ? -0.2 * borne(y / HAUT) : 0, tasse = y < 0.01 && fin < 0 && T > plan.fin ? 0 : -borne(Math.abs(o[3]) * 0.09, 0, 0.16) * Math.sign(o[3]);
      D.met(D.tonneaux, l.x, y, l.z, incline, (o[0] - xPlace(b)) * 0.55, tasse); l.incline = incline;
    }
  }
  // Les lots : visibles tant que leur tonneau est levé.
  function montrer(world) {
    let halo = false; const montee = (b) => (arrivee >= 0 ? elan((arrivee - 1.5 - b * 0.26) / 0.35) * (arrivee > 1.5 + b * 0.26 ? 1 : 0) : 1), tourne = (o) => Math.atan2(world.camera.position.x - o.position.x, world.camera.position.z - o.position.z);
    if (arrivee >= 0) for (let b = 0; b < F.N; b++) if (arrivee > 1.5 + b * 0.26) une(`sort${b}`, () => { son('sort', b); jette(xPlace(b), 0.4, 0, 8, ['#fff3a0', '#ffffff'], { haut: 2.6, taille: 0.14 }); });
    x.i.forEach((it, b) => {
      const l = lots[b], choisi = x.c >= 0 && plan.ordre[x.c] === b, place = borne(l.y / 1.1), ouvert = l.y > 0.12 && (fin >= 0 || T < plan.coups[0].t); // caché dès que le tonneau touche le sol
      if (it === 'rate') {
        const m = D.main; m.visible = ouvert && montee(b) > 0.01; if (!m.visible) return; m.position.set(l.x, 0.04, l.z); let s = 0.76 * montee(b), leve = 1, a = Math.sin(temps * 5) * 0.09;
        if (fin >= 0 && choisi) { const v = fin - POP; s = 0.62 + 0.86 * (v > 0 ? elan(v / 0.3) : 0); leve = v < 0 ? 0 : borne(1 - Math.exp(-v * 9) * Math.cos(v * 15), 0, 1.06); a = v > 0.7 ? Math.sin((v - 0.7) * 8) * 0.13 : v < 0 ? Math.sin(fin * 60) * 0.03 : 0; if (v >= 0) une('doigt', () => { son('doigt'); rit = 9; chute = 0.55; world.shake = Math.max(world.shake, 0.6); jette(l.x, 1.2, l.z + 0.5, 26, ['#ffd23f', '#ff5f5f', '#ffffff'], { force: 1.5, haut: 5, taille: 0.22 }); if (vraie()) hud.titre('Doigt d’honneur !', 'Cadeau de la maison : rien du tout', 3.4); }); halo = v > 0; }
        else s *= 0.35 + 0.65 * place; m.leve.value = leve; m.scale.setScalar(s); m.rotation.set(0, tourne(m) + Math.sin(temps * 2.1) * 0.12, a); if (halo && choisi) { D.halo.position.set(l.x, 1.75, l.z - 0.9); D.halo.material.color.set('#ff8a7a'); D.halo.material.opacity = 0.32; }
      } else {
        const o = D.objets[b]; o.visible = ouvert && montee(b) > 0.01; if (!o.visible) return; let s = 1.35 * montee(b) * (0.45 + 0.55 * place), y = 0.72 + Math.sin(temps * 3 + b) * 0.05;
        if (fin >= 0 && choisi) { const v = fin - F.LEVE - 0.12, k = elan(v / 0.4) * (v > 0 ? 1 : 0); s = 0.9 + 0.75 * k; y = 0.65 + 0.65 * k + Math.sin(temps * 4) * 0.06; if (v >= 0) { une('gagne', () => { son('gagne'); gronde = 9; jette(l.x, 1.3, l.z + 0.5, 26, CONFETTIS, { force: 1.5, haut: 5.5, taille: 0.2, vie: 1.1 }); if (vraie()) hud.titre(ITEMS[it]?.name ?? '', '', 3.4); }); halo = true; D.halo.position.set(l.x, y, l.z - 0.5); D.halo.material.color.set('#fff3a0'); D.halo.material.opacity = 0.55; if (Math.random() < 0.5) bout(l.x + (Math.random() - 0.5) * 5, 4.6, Math.random() * 2, 0, 0, 0, 0.17, 1.8, 3, CONFETTIS[Math.floor(Math.random() * 5)]); } }
        o.position.set(l.x, y, l.z); o.scale.setScalar(s);
      }
    });
    D.halo.visible = halo; if (halo) { D.halo.quaternion.copy(world.camera.quaternion); D.halo.scale.setScalar((perdu() ? 1.75 : 1.15) + Math.sin(temps * 6) * 0.07); }
  }
  // ---------- Filou ----------
  function poulpe(dt) {
    const mixe = T >= plan.coups[0].t && T < plan.fin && fin < 0, choix = T >= plan.fin && fin < 0, sorti = arrivee >= 0 ? elan((arrivee - 0.35) / 0.55) * (arrivee > 0.35 ? 1 : 0) : 1, joie = rit > 0, triste = gronde > 5; if (arrivee > 0.35) une('plouf', () => { son('plouf'); jette(0, EAU + 0.3, -3.6, 40, EAUX, { force: 1.5, haut: 8, taille: 0.34, vie: 1, bas: EAU }); });
    const rire = joie ? Math.abs(Math.sin(temps * 10)) : 0, cx = mixe ? Math.sin(temps * 3.2) * 0.22 : choix ? P.x * 0.09 : fin >= 0 ? xPlace(x.c) * 0.12 : 0; D.filou.position.set(cx, EAU - 0.25 - 4.6 * (1 - sorti) + Math.sin(temps * 1.8) * 0.08 - (triste ? 0.35 : 0), -4.7);
    const s = 1 + Math.sin(temps * 3.6) * 0.012 + rire * 0.05; D.corps.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); D.corps.rotation.set(joie ? -0.12 + rire * 0.1 : choix ? 0.12 : 0.03, cx * 0.35, mixe ? Math.sin(temps * 3.2) * 0.07 : triste ? 0.09 : 0);
    D.bouches.sourire.visible = !joie && !triste; D.bouches.rire.visible = joie; D.bouches.moue.visible = triste; D.bouches.rire.scale.set(1, 0.8 + rire * 0.35, 1); D.moustache.rotation.z = Math.sin(temps * (joie ? 20 : 2.6)) * (joie ? 0.09 : 0.03); D.moustache.position.y = 2.36 + rire * 0.05;
    D.chapeau.position.set(0.3, 4.72 + (joie ? rire * 0.22 : 0) + (arrivee >= 0 ? Math.max(0, Math.sin(borne((arrivee - 0.7) / 0.6) * PI)) * 1.1 : 0), 0.05); D.chapeau.rotation.set(-0.06, 0, -0.17 + Math.sin(temps * 2) * 0.02);
    // Il suit des yeux le tonneau qui bouge, puis le joueur, puis le tonneau choisi.
    const suivi = mixe ? plan.coups[Math.max(0, coup)].l[0][0] : x.c >= 0 ? plan.ordre[x.c] : -1; if (suivi >= 0) vu.set(lots[suivi].x, lots[suivi].y + 0.8, lots[suivi].z); else if (arrivee >= 0) vu.set(Math.sin(arrivee * 1.5) * 3, 2, 8); else vu.set(P.x, 1.2, F.Z); regard.lerp(vu, borne(dt * 9));
    const clin = Math.sin(temps * 0.9) > 0.985, ferme = joie ? 0.45 : triste ? 0.2 : choix ? 0.35 : 0.12;
    for (const e of D.yeux) { const dx = borne((regard.x - D.filou.position.x - e.s * 0.56) / 7, -1, 1), dy = borne((regard.y - 1.9) / 5 - 0.18, -1, 1); e.p.position.set(dx * 0.24, dy * 0.26, 0.34 - Math.abs(dx) * 0.05); e.p.rotation.y = dx * 0.6; e.l.rotation.set(-0.35 + (clin ? 1.5 : ferme * 1.5), 0, triste ? e.s * 0.35 : -e.s * 0.16); }
  }
  // Tentacules : un par tonneau, rangés de gauche à droite pour ne pas s'emmêler ; ils lâchent pendant le choix.
  function tentacules(dt) {
    const sorti = arrivee >= 0 ? doux((arrivee - 0.55) / 0.7) : 1, choix = T >= plan.fin + 0.15 && fin < 0;
    for (let i = 0; i < BRAS; i++) {
      const t = tours[i], cote = i % 2 ? 1 : -1, l = lots[i], choisi = x.c >= 0 && plan.ordre[x.c] === i, libre = i >= F.N || (choix || (fin >= 0 && !choisi && fin < F.AUTRES - 0.4)); t.prise += ((libre ? 0 : 1) - t.prise) * borne(dt * (libre ? 7 : 11)); const g = doux(t.prise), rang = i < F.N ? i - 2.5 : cote * 3.6;
      const bat = Math.sin(temps * 2.2 + i * 1.3), rx = i < F.N ? rang * 1.55 + Math.sin(temps * 1.1 + i) * 0.2 : cote * (3.5 + bat * 0.35), ry = i < F.N ? 0.35 + Math.max(0, Math.sin(temps * 7 + i * 0.9)) * (choix ? 0.22 : 0.05) + (rit > 0 ? Math.abs(Math.sin(temps * 9 + i)) * 0.9 : 0) : 3.0 + bat * 0.5 + (rit > 0 ? Math.sin(temps * 9 + i) * 0.5 : 0), rz = i < F.N ? -2.35 : -3.6; // au repos, le bout tapote le bord du ponton ; les deux bras libres font de grands gestes
      const bx = i < F.N ? l.x : 0, by = i < F.N ? l.y + 1.52 : 0, bz = i < F.N ? l.z - l.y * 0.12 : 0, ex = rx + (bx - rx) * g, ey = (ry + (by - ry) * g) * sorti + (EAU - 0.8) * (1 - sorti) + Math.sin(g * PI) * 0.9, ez = rz + (bz - rz) * g;
      const dep = i < F.N ? borne(ex * 0.3, -1.9, 1.9) : cote * 1.7; a0.set(D.filou.position.x + dep, EAU - 0.7, -4.1); a3.set(ex, ey, ez);
      if (i < F.N) { a1.set(dep * 1.7 + ex * 0.2, (2.1 + ey * 0.35) * sorti - 1.2 * (1 - sorti), -4.0); a2.set(ex + (dep - ex) * 0.12, ey + 0.55 + 1.0 * g, ez - 1.35 + 0.35 * g); } else { a1.set(cote * 4.4, 0.4, -4.4); a2.set(cote * (4.9 + bat * 0.3), ey - 0.7, ez); a3.x = cote * (3.6 + bat * 0.7); }
      D.tentacule(i, a0, a1, a2, a3, i < F.N ? 0.92 : 0.85);
    }
  }

  // ---------- Caméra ----------
  const film = { eye: V(), look: V(), fov: 42 }, plan3 = (l, fov = 42) => { film.eye.set(l[0], l[1], l[2]); film.look.set(l[3], l[4], l[5]); film.fov = fov; return film; }, entre = (a, b, k) => a.map((v, i) => v + (b[i] - v) * doux(k)), large = () => Math.max(1, Math.min(2.1, 1.62 / (monde?.camera.aspect ?? 1.6)));
  const jeu = () => { const w = large(); return [0, 1.7 + 4.4 * w, 1 + 13.4 * w, 0, 1.55, -0.4]; }, accueil = () => { const w = large(); return [Math.sin(arrivee * 0.5) * 0.8, 2.6, 5.2 + 3.4 * w, 0, 2.0, -4]; }, gros = () => { const w = large(), c = xPlace(x.c); return [c * 0.72, 2.9, 1 + 8.1 * w, c * 0.9, 1.72, 0]; };

  return {
    id: 'tonneaux', root, modele: true, sansAnneau: true, recul: 1.5, mist: new THREE.Group(), fov: 42, cam: [0, 6.1, 14.4], vise: [0, 1.55, -0.4], ombre: 15,
    mood: { sun: '#fff0d2', sunI: 2.7, dir: [-9, 24, 13], sky: '#e6f0ff', ground: '#ffe6d2', hemi: 1.8, env: 0.35, expo: 0.84, bloom: 0, fog: '#cfeeff', near: 60, far: 240, top: '#5fb0f5', low: '#d8efff' },
    reset(msg) { x = msg?.snap?.x ?? null; image = -1; graine = null; fin = -1; arrivee = msg?.lead ? 0 : -1; hud.titre(); hud.etat(''); uN.value = 0; if (x) preparer(x); if (msg?.lead) hud.titre('Le fût du hasard', 'Cinq lots, un doigt d’honneur', 3.6); },
    quitte(world) { for (const p of (world ?? monde)?.people.values() ?? []) { p.h.root.scale.setScalar(1); const r = p.h.root.rotation; r.order = 'XYZ'; r.set(0, 0, 0); } vide(); hud.fin(); },
    place(p, dt, o, world) {
      suivre(world, dt); if (!x || p.pid !== P.pid || !p.goal) { o.visible = false; return { speed: 0 }; } o.visible = true; p.stun = false; const ax = o.position.x, az = o.position.z, k = 1 - Math.exp(-dt * 17);
      const ecart = fin >= 0 ? doux((fin - 0.15) / 0.55) : 0, c = x.c >= 0 ? xPlace(x.c) : 0, cote = c > 0 ? -1 : 1, revele = fin >= 0 && fin > (perdu() ? POP : F.LEVE + 0.2), recule = chute > 0 ? 1 - chute / 0.55 : perdu() && fin > POP ? 1 : 0; // il s'écarte pour laisser voir son tonneau, et bondit en arrière devant le doigt
      const tx = p.goal.x + (c + cote * (1.75 + recule * 0.45) - p.goal.x) * ecart, tz = F.Z + (1.5 - F.Z) * ecart + recule * 0.5; o.position.x += (tx - o.position.x) * k; o.position.z += (tz - o.position.z) * k; o.position.y = chute > 0 ? Math.sin(recule * PI) * 0.9 : 0; p.cheer = revele && !perdu();
      return { air: chute > 0, speed: Math.hypot(o.position.x - ax, o.position.z - az) / Math.max(dt, 0.001), face: revele ? (chute > 0 ? -cote * PI / 2 - cote * 0.3 : 0) : ecart > 0.6 ? -cote * PI / 2 - cote * 0.25 : p.ang };
    },
    fx([kind, fx], world) {
      if (kind === 'toc') { son('toc'); if (T < plan?.fin) { son('gronde'); gronde = Math.max(gronde, 0.9); dit('Bas les pattes !', D.filou.position.x, 4.6, -2, '#c2314f', '#fff07a'); } } else if (kind === 'choisi') { son('choisi'); son('tambour'); world.shake = Math.max(world.shake, 0.12); } else return false; return true;
    },
    film() {
      if (!x || !monde || !plan) return null; if (fin >= 0) { const k = (fin - 0.1) / 0.8, r = (fin - F.AUTRES + 0.5) / 0.8; return plan3(r > 0 ? entre(gros(), jeu(), r * 0.72) : entre(jeu(), gros(), k)); }
      if (arrivee >= 0) return plan3(entre(accueil(), jeu(), (arrivee - 1.15) / 1.1)); return plan3(jeu());
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; hud.passe(dt); if (!x || !plan) return; for (const m of D.lots) m.count = 0; D.port(temps); ranger(dt); montrer(world); poulpe(dt); tentacules(dt);
      const m = P.qui?.h.membres; if (m && fin > POP + 0.7 && perdu()) { const w = Math.sin(temps * 3); m.body.rotation.x = 0.2; m.head.rotation.set(0.34, w * 0.25, 0); m.aL.rotation.set(-0.1, 0, -0.12); m.aR.rotation.set(-0.1, 0, 0.12); } // il boude
      if (fin < 0 && T >= plan.fin && x.t > 0) { const c = xPlace(placeDe(P.x)), k = 1 + Math.sin(temps * 9) * 0.05; D.met(D.anneaux, c, 0.11, 0, 0, 0, 0, k * 1.04, 2.4, k * 1.04, '#ff1230'); } // le tonneau devant lui
      if (P.qui && fin < 0) D.met(D.anneaux, P.qui.h.root.position.x, 0.04, P.qui.h.root.position.z, 0, 0, 0, 0.5, 0.9, 0.5, '#ffffff');
      const b = D.bulle; b.vie = Math.max(0, b.vie - dt); b.s.visible = b.vie > 0; if (b.vie) { const s = Math.min(1, b.vie * 5); b.s.scale.set(5.2 * s, 1.3 * s, 1); b.s.position.set(b.x, b.y, b.z); }
      if (fin > F.AUTRES) une('autres', () => { son('sort', 1); son('sort', 3); }); if (rit > 5 && fin > POP + 0.5) une('rire', () => son('rire'));
      for (let i = bouts.length - 1; i >= 0; i--) { const q = bouts[i]; if ((q.t -= dt) <= 0) { bouts.splice(i, 1); continue; } q.vy -= q.p * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < q.bas) { q.y = q.bas; q.vy = Math.abs(q.vy) * 0.3; q.vx *= 0.5; q.vz *= 0.5; } D.met(D.bulles, q.x, q.y, q.z, 0, 0, 0, q.s * Math.min(1, q.t * 4), undefined, undefined, q.c); }
      D.montre(D.lots);
    },
    info() { return ''; },
    get arrive() { return arrivee >= 0; },
  };
}
