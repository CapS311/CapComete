// Arène de Pleine volée : un stade sur une île volante. Le pélican centre, le premier de la file frappe pile au bon moment, ou le ballon part à l'autre bout du stade.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { VOLEE as K, CENTRES, SORTES, RATE, POTEAU, BUT, LUCARNE, TRAVERS, trajet } from '/shared/volee.js';
import { loadPack, uN } from '../brume/paquet.js';
import { stade, V, C, TAU, borne, doux, mix, hasard, RAYON, LIEUX } from './volee/decor.js';
import { POSES } from './volee/corps.js';
import { ecran } from './volee/ecran.js';
import { sons, musique, silence } from './volee/sons.js';

const G = K.G, GRAVITE = 17, [PX, PZ] = K.PELICAN, Q = { PELICAN: 2.6, PIEUVRE: 5.1, JEU: 7 }; // début de chaque plan de l'ouverture
let pack = null, ciel = null, decor = null;
export const loadVolee = async () => { if (!pack) { const [a, b] = await Promise.all([loadPack('volee'), loadPack('dalles')]); ciel = b; pack = a; } };
export const voleeReady = () => !!pack;

export function buildVolee(renderer) {
  decor ??= stade(pack, ciel, renderer); const D = decor, root = new THREE.Group(); root.add(D.root); const A = ecran(), couleurs = COLORS.map(C), blanc = C('#ffffff'), dore = C('#ffcf3a'), feu = ['#ffd23f', '#ff9a2e', '#ff5f3a'].map(C), frite = C('#ffcf3a'), fete = [...COLORS, '#ffffff'].map(C);
  const vue = { eye: V(0, 6, 14), look: V(0, 2, -7), fov: 46 }, balles = new Map(), eclats = [], tir = V(0, 0, 0);
  let monde = null, x = null, vu = null, T = 0, H = 0, ecart = -1e9, n = -1, arrivee = -1, fin = -1, rang = 0, rangFin = 0, avant = 0, film = false, joie = 0, cote = 1, passe = 1, gardien = 0, vise = 0, chute = 9, choc = 9, secoue = 9, sonne = 9, zoom = 0, son = {}, fige = null, verdict = '', gobe = 0, dejaBut = false;
  const gens = () => [...(monde?.people.values() ?? [])].filter((p) => p.goal), moi = (pid) => !!monde?.mine?.has(pid), teinte = (p) => couleurs[p.color % 8], sorte = () => SORTES[x.s];
  const eclat = (p, v, r, c, vie = 0.8, boite = 0, g = 9) => { if (eclats.length < 420) eclats.push({ p: p.clone(), v, r, c, vie, boite, g, t: 0, a: Math.random() * 6 }); };
  const gerbe = (p, nb, f, tons, vie, boite = 0, r = 0.13) => { for (let i = 0; i < nb; i++) { const a = Math.random() * TAU, s = (0.4 + Math.random()) * f; eclat(p, V(Math.cos(a) * s, (0.4 + Math.random() * 1.2) * f, Math.sin(a) * s), r * (0.6 + Math.random() * 0.8), tons[i % tons.length], vie * (0.7 + Math.random() * 0.6), boite); } };
  const confettis = (nb, z = -8, l = 16) => { for (let i = 0; i < nb; i++) eclat(V((Math.random() - 0.5) * l, 8 + Math.random() * 5, z + (Math.random() - 0.5) * 9), V((Math.random() - 0.5) * 2, -0.5 - Math.random(), (Math.random() - 0.5) * 2), 0.13, fete[i % fete.length], 3.4, 2, 0.9); };

  // ---------- Les ballons ----------
  // Où part une frappe ratée : trop tôt à gauche, trop tard à droite, et jamais au même endroit pour deux voisins.
  const GAUCHE = ['baraque', 'public', 'arbitre', 'dirigeable'], DROITE = ['public', 'tableau', 'nuages', 'camera'];
  function cibler(b, note, ms, k) {
    const h = hasard(k * 7 + n * 13 + 1), s = h > 0.5 ? 1 : -1; b.arc = 0.5; b.suite = null;
    if (note === LUCARNE) { b.vers = V(s * (6.8 - (k % 3) * 0.75), 4.65 - hasard(k + n) * 0.4, K.BUT_Z - 1.5); b.dur = 0.5; b.fin = 'filet'; }
    else if (note === BUT) { b.vers = V((hasard(k * 3 + n) - 0.5) * 11, 0.7 + hasard(k + n * 5) * 2.4, K.BUT_Z - 2.1); b.dur = 0.62; b.fin = 'filet'; b.arc = 0.9; }
    else if (note === POTEAU) { b.vers = V(s * K.BUT_L, 1.4 + h * 2.4, K.BUT_Z + 0.35); b.dur = 0.56; b.fin = 'poteau'; }
    else {
      const l = ms < 0 ? GAUCHE : DROITE; let c = l[(k + Math.floor(hasard(n + 3) * 4)) % 4]; if (c === 'camera' && [...balles.values()].some((o) => o !== b && o.fin === 'camera')) c = 'public'; b.fin = c; b.dur = 1.05; b.arc = 3.2;
      if (c === 'public') { const place = D.sieges.filter((o) => (ms < 0 ? o.x < -9 : o.x > 9)); b.siege = place[Math.floor(h * place.length)]; b.vers = V(b.siege.x, b.siege.y + 0.9, b.siege.z); b.dur = 1.1; for (const o of D.sieges) if (Math.hypot(o.x - b.siege.x, o.z - b.siege.z) < 2.4) o.peur = -0.65; }
      else if (c === 'nuages') { b.vers = V(46, 26, -52); b.dur = 1.5; b.arc = 8; } else if (c === 'camera') { b.vers = vue.eye.clone().lerp(vue.look, 0.16).add(V(1.5, 0.3, 0)); b.dur = 0.75; b.arc = 1.2; }
      else { b.vers = LIEUX[c].clone().add(V(...{ baraque: [0, 4.6, 0], arbitre: [0, 1.7, 0.4], tableau: [(h - 0.5) * 4, 0, 0.7], dirigeable: [-1, -0.4, 2] }[c])); b.arc = { baraque: 3.5, arbitre: 0.6, tableau: 2.5, dirigeable: 3 }[c]; if (c === 'arbitre') b.dur = 0.6; }
    }
  }
  function lache(b, vx, vy, vz) { b.mode = 'libre'; b.v.set(vx, vy, vz); b.t = 0; }
  function arrive(b) { // le ballon touche sa cible
    const p = b.p, fort = b.moi ? 1 : 0.5, c = [teinte(b.qui), blanc]; b.tenu = 0;
    if (b.fin === 'filet') { D.choc(p.x, p.y, b.note === LUCARNE ? 1.25 : 0.85); sons.filet(fort); if (b.note === LUCARNE) { gerbe(p, 16, 3.4, feu, 0.7); monde.shake = Math.max(monde.shake, b.moi ? 0.3 : 0.12); } else gerbe(p, 6, 2, c, 0.5); if (!dejaBut) { dejaBut = true; sons.foule(1); sonne = 0; } lache(b, 0, 1, 2.2); b.filet = true; return; }
    if (b.fin === 'poteau') { sons.poteau(fort); gerbe(p, 7, 2.4, [blanc, dore], 0.5); b.de.copy(p); b.vers = V(p.x * 0.55, 0.6, K.BUT_Z - 1.7); b.t = 0; b.dur = 0.55; b.arc = 1.3; b.fin = 'filet'; if (moi(b.qui.pid)) monde.shake = Math.max(monde.shake, 0.15); return; }
    if (b.fin === 'baraque') { sons.frites(); secoue = 0; for (let i = 0; i < 34; i++) { const a = Math.random() * TAU; eclat(p, V(Math.cos(a) * 3 + 1.5, 5 + Math.random() * 6, Math.sin(a) * 3 + 2), 0.2, frite, 1.7, 1, 12); } return lache(b, 3, 6, 4); }
    if (b.fin === 'arbitre') { sons.pouet(); chute = 0; gerbe(p, 8, 2.5, [blanc, dore], 0.6); return lache(b, -2, 7, 3); }
    if (b.fin === 'tableau') { sons.tableau(); choc = 0; gerbe(p, 22, 4, [dore, blanc, feu[1]], 0.7); return lache(b, 1, 1, 6); }
    if (b.fin === 'dirigeable') { sons.toile(); D.cogner(); return lache(b, -2, 5, 9); }
    if (b.fin === 'public') { sons.pouet(); gerbe(p, 10, 2.6, fete, 0.7, 1); return lache(b, -Math.sign(p.x) * 2, 7, 6); }
    if (b.fin === 'camera') { sons.vitre(); monde.shake = Math.max(monde.shake, 0.55); gerbe(p, 6, 1, [blanc], 0.4, 0, 0.05); return lache(b, 1.5, -1, -7); }
    b.mode = 'non';
  }
  function rouler(dt) {
    const or = x.l && sorte() === 'or', u = x.l ? (H - x.l) / x.d : -1; let k = 0;
    for (const p of gens()) {
      const lui = p.pid === x.q; let b = balles.get(p.pid); if (!b) balles.set(p.pid, b = { mode: 'non', p: V(0, 0, 0), v: V(0, 0, 0), de: V(0, 0, 0), vers: V(0, 0, 0), file: [], t: 0 }); b.qui = p; b.moi = moi(p.pid); const i = k++; if (lui && u >= 0 && u < 1 && b.n !== n) { b.mode = 'vol'; b.n = n; b.file.length = 0; b.filet = false; b.feu = false; b.u = 0; }
      if (b.mode === 'non') continue; b.t += dt;
      if (b.mode === 'vol') {
        const e = Math.min(1, u); b.p.set(...trajet(sorte(), cote, 0, e, x.h)); const r = CENTRES[sorte()].rebond; if (r && b.u < r && u >= r) { gerbe(V(b.p.x, 0.1, b.p.z), 5, 1.6, [C('#a9e87a')], 0.4); if (!son.rebond) { son.rebond = true; sons.rebond(); } } b.u = u;
        if (u >= 1) { const a = trajet(sorte(), cote, 0, 0.98, x.h), z = trajet(sorte(), cote, 0, 1, x.h), s = 1 / (0.02 * x.d); lache(b, (z[0] - a[0]) * s, (z[1] - a[1]) * s, (z[2] - a[2]) * s); }
      } else if (b.mode === 'tir') {
        const e = Math.min(1, b.t / b.dur), f = b.fin === 'camera' ? e * e : 1 - (1 - e) ** 1.35; b.p.lerpVectors(b.de, b.vers, f); b.p.y += Math.sin(f * Math.PI) * b.arc; if (e >= 1) arrive(b);
      } else { // livré à lui-même : il rebondit, roule et disparaît
        b.v.y -= GRAVITE * dt; b.p.addScaledVector(b.v, dt); const sol = Math.hypot(b.p.x / 21, (b.p.z + 9.5) / 20) < 0.96; if (sol && b.p.y < RAYON && b.p.y > -1) { b.p.y = RAYON; b.v.y = Math.abs(b.v.y) * 0.58; b.v.x *= 0.8; b.v.z *= 0.8; } if (b.filet) { b.p.z = borne(b.p.z, K.BUT_Z - 2.5, K.BUT_Z - 0.6); }
      }
      const s = (b.moi ? 1.08 : 1) * RAYON * (b.mode === 'libre' ? borne((1.5 - b.t) * 3) : b.mode === 'vol' ? borne(b.u * 9 + 0.3) : 1); if (b.mode === 'libre' && b.t > 1.5) { b.mode = 'non'; continue; } if (b.mode === 'non') continue;
      b.file.unshift(b.p.clone()); if (b.file.length > 11) b.file.pop(); const c = teinte(p), tourne = D.q.setFromEuler(D.e3.set(T * 9 + i, T * 5, i)); D.put(D.balles, b.p.x, b.p.y, b.p.z, s, s, s, or ? dore : blanc, tourne); D.put(D.pentas, b.p.x, b.p.y, b.p.z, s, s, s, c, tourne);
      if (b.p.y > 0 && b.p.y < 12 && Math.hypot(b.p.x / 21, (b.p.z + 9.5) / 20) < 0.95) { const o = s * (1.15 - borne(b.p.y / 12) * 0.5); D.put(D.ombres, b.p.x, 0.045, b.p.z, o, 1, o, C('#1d5a34')); }
      if (b.mode !== 'libre') b.file.forEach((q, j) => { if (j > 0) { const r = s * (b.feu ? 1.15 : 0.6) * (1 - j / 11); D.put(D.bulles, q.x + (b.feu ? Math.sin(j * 5 + T * 40) * 0.1 : 0), q.y + (b.feu ? j * 0.05 : 0), q.z, r, r, r, b.feu ? feu[Math.min(2, Math.floor(j / 3))] : or ? dore : c); } });
    }
  }
  // Repère des premiers ballons, seulement pour les joueurs de cet écran : l'anneau se referme, et touche le petit cercle pile au bon moment.
  function reperer() {
    if (x.r >= K.REPERES || !x.l || arrivee >= 0 || fin >= 0) return; const u = (H - x.l) / x.d; if (u < 0.25 || u > 1.06) return; let k = 0;
    for (const p of gens()) { if (p.pid !== x.q || !moi(p.pid) || balles.get(p.pid)?.mode === 'tir') continue; const { g, a } = D.reperes[k++], s = 0.5 + Math.max(0, 1 - u) * 3.2; g.visible = true; g.position.set(0, K.HAUT, -K.DEVANT); g.lookAt(vue.eye); a.scale.setScalar(s); a.material.color.copy(teinte(p)); a.material.opacity = doux(0.25, 0.5, u); }
  }
  function voler(dt) {
    for (const e of eclats) {
      e.t += dt; e.v.y -= e.g * dt; if (e.boite === 2) { e.v.y = Math.max(e.v.y, -2); e.p.x += Math.sin(T * 5 + e.a) * dt; } e.p.addScaledVector(e.v, dt); if (e.p.y < 0.06 && e.v.y < 0 && e.p.z > -28) { e.p.y = 0.06; e.v.multiplyScalar(0); } const s = e.r * borne((e.vie - e.t) * 5); if (s <= 0) continue;
      if (e.boite) { D.q.setFromEuler(D.e3.set(e.a + (e.p.y > 0.07 ? e.t * 7 : 0), e.a, e.t * 4 * (e.p.y > 0.07))); D.put(D.grains, e.p.x, e.p.y, e.p.z, s, e.boite === 1 ? s * 3.4 : s * 0.25, e.boite === 1 ? s : s * 1.5, e.c, D.q); } else D.put(D.bulles, e.p.x, e.p.y, e.p.z, s, s, s, e.c);
    }
    for (let i = eclats.length - 1; i >= 0; i--) if (eclats[i].t > eclats[i].vie) eclats.splice(i, 1);
  }

  // ---------- Le pélican, la pieuvre et l'arbitre ----------
  function betes(dt) {
    let te = H - x.e, ts = x.l ? H - x.l : -1, X = PX * cote, y = 0, k = 0.12, ouvre = 0, hoche = Math.sin(T * 2) * 0.05, bat = 0.05 + Math.sin(T * 2.4) * 0.05, cap = Math.atan2(-X, -PZ - 0.5), Z = PZ;
    if (arrivee >= 0) { te = ts = -1; const t = arrivee - Q.PELICAN; if (t > 0.2) { k = 0.12 + 0.8 * borne((t - 0.3) / 1.5) + Math.max(0, Math.sin(t * 11)) * 0.08; ouvre = t < 1.9 ? 0.35 + 0.3 * Math.sin(t * 11) : 0; hoche = t < 1.9 ? -0.55 : 0.1; } k *= 1 - doux(Q.JEU, Q.JEU + 1, arrivee); }
    else if (fin >= 0) { // il survole le terrain et lâche la coupe
      const u = doux(1.2, 5.2, fin); X = mix(PX * cote, -PX * cote * 1.6, u); Z = mix(PZ, -7, doux(1.2, 2.2, fin)); y = Math.sin(borne(u * 1.05) * Math.PI) * 8.5; bat = fin > 1.2 ? 1.2 + Math.sin(T * 13) * 0.75 : bat; cap = fin > 1.2 ? -Math.PI / 2 * cote : cap; k = 0.3; ouvre = fin > 3 && fin < 3.6 ? 0.7 : 0;
    } else {
      if (passe < 1) { passe = Math.min(1, passe + dt / 0.55); const u = doux(0, 1, passe); X = mix(-PX * cote, PX * cote, u); y = Math.sin(u * Math.PI) * 5; Z = PZ - Math.sin(u * Math.PI) * 5; bat = 1.2 + Math.sin(T * 26) * 0.75; if (passe < 0.96) cap = Math.PI / 2 * cote; }
      if (te >= 0 && ts < 0) { const L = K.ELAN * x.v, g = borne(te / L); k = 0.12 + 0.95 * doux(0, 1, g) + Math.sin(T * 30) * 0.03 * g; hoche = -0.55 * doux(0, 1, g); bat = 0.35 * g; if (!son.gonfle) { son.gonfle = true; sons.gonfle(); } if (x.f && te > L) { const q = te - L, a = Math.sin(borne(q / (0.32 * x.v + 0.08)) * Math.PI); if (!son.hoquet) { son.hoquet = true; sons.hoquet(); gerbe(V(X - cote * 2, 4.5, PZ + 1), 5, 1.2, [blanc], 0.5); } hoche += a * 0.75; k -= a * 0.35; y = a * 0.35; ouvre = a * 0.35; } }
      if (ts >= 0) { const a = Math.max(0, 1 - ts / 0.5); hoche = 0.35 * a * Math.cos(ts * 14); ouvre = 0.75 * a; k = 0.12 + Math.sin(ts * 26) * 0.15 * a; bat = 0.9 * a; if (!son.crache) { son.crache = true; sons.crache(); gerbe(V(X - cote * 2.2, 4.3, PZ + 1.2), 12, 2.6, [blanc, C('#cfeeff')], 0.5); } }
    }
    D.pelican.position.set(X, y, Z); D.pc.rotation.set(y > 1 ? 0.25 : 0, 0, 0); D.pelican.rotation.y = cap; D.pc.scale.set(1 + k * 0.05, 1 + Math.sin(T * 2.4) * 0.012 - k * 0.03, 1 + k * 0.05); D.tete.rotation.x = hoche; D.poche.rotation.x = ouvre; D.poche.scale.set(1 + k * 1.15, 1 + k * 1.5, 1 + k * 0.18); D.poche.position.y = -k * 0.12; D.ap[0].rotation.z = bat; D.ap[1].rotation.z = -bat;

    sonne += dt; const u = x.l ? (H - x.l) / x.d : -1, vif = arrivee >= Q.PIEUVRE && arrivee < Q.JEU ? 1 : u > 0 && u < 1.3 ? 1 : 0.35, etourdi = Math.max(0, 1 - sonne / 1.5) * (dejaBut || sonne < 1.5 ? 1 : 0); if (u > 0 && u < 1) vise = -cote * 2.2 * Math.sin(u * 5); gardien = mix(gardien, arrivee >= 0 ? 0 : vise, borne(dt * 7));
    D.pieuvre.position.x = gardien; D.pb.position.y = Math.abs(Math.sin(T * (3 + vif * 4))) * 0.25 * vif; D.pb.rotation.z = (vise - gardien) * -0.12 + Math.sin(sonne * 14) * 0.2 * etourdi; D.pb.scale.set(1 + 0.05 * Math.sin(T * 5) + etourdi * 0.12, 1 - 0.05 * Math.sin(T * 5) - etourdi * 0.15, 1); D.bras.forEach((b, i) => { b.g.rotation.z = b.s * (b.a + Math.sin(T * (3 + vif * 5) + i * 1.7) * (0.14 + 0.3 * vif) + (fin >= 0 ? 0.4 : 0)); b.g.rotation.y = Math.sin(T * 3 + i) * 0.12; });
    chute += dt; const c = chute < 0.3 ? doux(0, 0.3, chute) : 1 - doux(1.3, 1.7, chute); D.arbitre.rotation.set(-1.45 * c, 0.75, Math.sin(T * 3) * 0.05 * (1 - c), 'YXZ'); D.arbitre.position.y = 0.45 * c + (chute > 1.3 && chute < 1.7 ? Math.sin((chute - 1.3) / 0.4 * Math.PI) * 0.6 : 0);
    choc += dt; const s = Math.max(0, 1 - choc / 1.8); D.tableau.rotation.z = Math.sin(choc * 15) * 0.09 * s; D.tableau.rotation.x = -Math.sin(choc * 11) * 0.12 * s; secoue += dt; const f = Math.max(0, 1 - secoue / 1.2); D.baraque.scale.set(0.95 * (1 + Math.sin(secoue * 19) * 0.1 * f), 0.95 * (1 - Math.sin(secoue * 19) * 0.14 * f), 0.95);
  }

  // ---------- Les joueurs ----------
  // La file avance : chacun rejoint sa place en courant ; celui qui vient de frapper passe derrière les autres, côté caméra. Le suivant doit être en place avant le tir.
  function marcher(p) {
    const now = T, l = p.enFile ??= { x: p.goal.x, z: p.goal.z, dx: 0, dz: 1, va: false, t: now }, dt = Math.min(0.1, now - l.t); l.t = now; const X = p.goal.x, Z = p.goal.z, loin = Math.hypot(X - l.x, Z - l.z);
    const cz = X < l.x - 1.6 ? 2.1 : Z, ex = X - l.x, ez = cz - l.z, e = Math.hypot(ex, ez), v = (X < l.x ? 9 : 6) * (1.6 - 0.6 * x.v), pas = Math.min(e, v * dt); l.va = loin > 0.12; if (!l.va) return void (l.x = X, l.z = Z);
    if (e > 1e-4) { l.dx = ex / e; l.dz = ez / e; l.x += l.dx * pas; l.z += l.dz * pas; }
  }
  const rangGagnant = (p) => x.g.indexOf(p.pid);
  function jouer(p) {
    const o = p.h.root, s = p.volee, q = s ? T - s.t : 99, i = p.pid, lui = i === x.q && fin < 0 && arrivee < 0; o.visible = true; o.scale.setScalar(G); marcher(p); const l = p.enFile; o.position.set(l.x, 0.02, l.z); let cap = Math.PI, pose;
    if (fin >= 0 && x.g.includes(p.pid)) {
      const g = rangGagnant(p), m = x.g.length, X = (g - (m - 1) / 2) * 2.4, a = doux(0.9, 2.2, fin), b = 1 - (1 - borne((fin - 2.1) / 0.8)) ** 2; o.position.set(mix(l.x, X, a), 0.02, mix(l.z, 0, a) - 5.2 * a - 3 * b * (fin > 2.1)); pose = fin < 0.9 ? POSES.joie(fin, T) : fin < 2.15 ? POSES.avion(fin) : fin < 3.35 ? POSES.glisse(fin) : POSES.coupe(fin);
    } else if (fin >= 0.9) { pose = POSES.applaudit(T, i); }
    else if (arrivee >= 0) pose = arrivee > Q.JEU ? POSES.joie(arrivee * 0.7, T, 0.6) : POSES.attend(T, i, 0, 0);
    else if (l.va) { cap = Math.atan2(l.dx, l.dz); pose = POSES.court(T, i); }
    else if (q < 2.1 && (s.n === n || !lui)) {
      if (s.note === RATE) pose = s.ms === 999 ? POSES.oublie(q, T) : POSES.tombe(q, T); else if (q < 0.62) pose = POSES.frappe(q, T, s.note === LUCARNE);
      else pose = s.note === LUCARNE ? POSES.joie(q, T) : s.note === TRAVERS ? POSES.depite(q, T) : POSES.content(q);
    } else { const u = x.l ? (H - x.l) / x.d : 0; pose = POSES.attend(T, i, -Math.atan2(PX * cote - l.x, -PZ), lui && H > x.e ? borne(0.4 + u * 0.6) : 0); }
    o.rotation.set(0, cap, 0); p.pose = pose;
  }

  // À chaque ballon : qui frappe ; au début d'un tour : le pélican accélère, ou les ballons d'or.
  function annoncer() {
    const p = monde.people.get(x.q), l = gens().length, neuf = n % l === 0 && n > 0, or = sorte() === 'or', mien = moi(x.q), quoi = neuf ? (or ? 'Ballons d’or !' : ['Plus vite !', 'Encore plus vite !', 'Il s’emballe !'][Math.min(2, x.r - 1)]) : ''; if (neuf && or) sons.or(); else sons.attente();
    const qui = mien ? (monde.mine.size > 1 ? `${p?.name}, à toi !` : 'À toi !') : '', t = quoi || qui; A.titre(t, quoi ? [or ? 'Ils comptent double' : '', qui].filter(Boolean).join(' · ') : '', or ? 'or' : ''); if (t) { const m = n; setTimeout(() => { if (n === m && fin < 0) A.titre(); }, quoi ? 1000 : 700); }
  }

  // ---------- Ouverture, fin et caméra ----------
  const cadre = (eye, look, fov = 46) => { vue.eye.copy(eye); vue.look.copy(look); vue.fov = fov; }, entre = (a, b, k) => V(0, 0, 0).lerpVectors(a, b, k);
  const base = () => { const l = gens().length, r = l <= 4 ? 0 : l <= 6 ? 1 : 2; return [V(-0.7 - r * 0.5, 5.5, 13 + r), V(-0.4 - r * 0.2, 2.5, -7)]; };
  const piste = [[0, () => { musique(0.35); sons.foule(0.7); }], [0.35, () => A.titre('Poulpe fiction', 'Un seul geste, au bon moment')], [1.2, () => sons.fanfare()], [Q.PELICAN - 0.1, () => A.titre()], [Q.PELICAN + 0.5, () => A.titre('Au centre : Gloups', 'Il gobe tout, il recrache tout')], [Q.PIEUVRE - 0.5, () => sons.hoquet()], [Q.PIEUVRE - 0.1, () => A.titre()], [Q.PIEUVRE + 0.3, () => { A.titre('Dans le but : Ventouse', 'Huit bras, zéro arrêt'); sons.foule(0.5); }], [Q.JEU, () => { A.titre(); sons.sifflet(); musique(1); }]];
  const gagnants = () => x.g.map((g) => monde.people.get(g)).filter(Boolean), pisteFin = [[0, () => { sons.sifflet(3); A.titre('Terminé !'); musique(0.3, 0.3); }], [0.9, () => { A.titre(); sons.foule(1.1); confettis(60); }], [2.1, () => { if (x.g.length) sons.travers(0.4); }], [3.35, () => { const l = gagnants(), m = l[0]?.score ?? 0; if (l.length) { A.titre(l.length > 1 ? 'Égalité !' : `${l[0].name} gagne !`, `${l.length > 1 ? `${l.map((p) => p.name).join(', ')} : ` : ''}${m} point${m > 1 ? 's' : ''}`, 'pied'); sons.victoire(); sons.foule(1.2); } else { A.titre('Zéro partout !', 'Même le poteau a eu peur', 'pied'); sons.rate(); } confettis(120, -8); musique(0.6); }], [4.6, () => confettis(70, -8)]];
  const joue = (l, t, r) => { while (r < l.length && l[r][0] <= t) { const [q, f] = l[r++]; if (t - q < 0.7) f(); } return r; };
  function camera(dt) {
    film = false; const [oeil, but] = base();
    if (arrivee >= 0) {
      const t = arrivee; film = true; if (t < Q.PELICAN) { const k = t / Q.PELICAN; return cadre(entre(V(-34, 17, 30), V(-15, 8.5, 21), k), entre(V(3, 0, -12), V(1, 2, -11), k), 46); }
      if (t < Q.PIEUVRE) { const k = (t - Q.PELICAN) / 2.5; return cadre(V(PX * cote - 7.2 * cote + k * 0.8, 3.5, PZ + 6.8 - k * 1.2), V(PX * cote - 0.9 * cote, 2.9, PZ + 0.4), 40); }
      if (t < Q.JEU) { const k = (t - Q.PIEUVRE) / 1.9; return cadre(V(mix(-4, 1.5, k), 1.5, K.BUT_Z + mix(10.5, 8.6, k)), V(0, 2.7, K.BUT_Z), 46); }
      const e = doux(Q.JEU, K.ARRIVEE - 0.2, t); return cadre(entre(V(1.5, 1.5, K.BUT_Z + 8.6), oeil, e).add(V(Math.sin(e * Math.PI) * 11, Math.sin(e * Math.PI) * 3, 0)), entre(V(0, 2.7, K.BUT_Z), but, e), 46);
    }
    if (fin >= 0.9 && x.g.length) { film = true; const m = x.g.length, k = doux(0.9, 2.3, fin), e = doux(3.2, 5.8, fin); return cadre(V(mix(6, 2.4, k) + e * 1.2, mix(2.4, 1.7, k) + e * 0.6, mix(-13, -14.2 - m * 0.7, k) - e * 1.6), V(0, mix(1.2, 2.2, k) + e * 0.3, mix(-3, -8.2, k)), 44); }
    // Pendant les tirs, la caméra avance un peu vers le but.
    const u = x.l ? H - x.l - x.d : -1; zoom += ((u > 0.1 && u < 1.5 ? 1 : 0) - zoom) * borne(dt * 3); cadre(oeil.add(V(0, 0.3 * zoom, -2 * zoom)), but.add(V(0, 0.45 * zoom, -3 * zoom))); arena.cam = vue.eye.toArray(); arena.vise = vue.look.toArray();
  }
  const raz = () => { balles.clear(); eclats.length = 0; n = -1; ecart = -1e9; fin = -1; rang = rangFin = 0; vu = null; avant = 0; son = {}; joie = 0; cote = 1; passe = 1; zoom = 0; chute = choc = secoue = sonne = 9; verdict = ''; dejaBut = false; gobe = 0; D.coupe.visible = false; A.titre(); A.vider(); if (monde) for (const p of monde.people.values()) p.volee = p.enFile = null; };

  const arena = {
    id: 'volee', root, modele: true, mist: new THREE.Group(), cam: [0, 5.5, 14], vise: [0, 2.5, -7], fov: 46, recul: 1.12,
    mood: { sun: '#fff1d2', sunI: 2.9, sky: '#e8f4ff', ground: '#a8d8a0', hemi: 1.9, env: 0.24, fog: '#c4e8ff', near: 95, far: 380, top: '#3f9ffa', low: '#b4e4ff' },
    get arrive() { return arrivee >= 0 || fin >= 0.9; }, get tour() { return x ? [x.r + 1, x.m] : [1, 1]; },
    reset(msg) { silence(); raz(); fige = null; x = msg?.snap?.x ?? null; arrivee = msg?.lead ? 0 : -1; musique(1); },
    quitte(world) { silence(); musique(1); A.fin(); for (const p of world.people.values()) { const o = p.h.root, m = p.h.membres; o.scale.setScalar(1); o.rotation.set(0, 0, 0); p.pose = null; p.volee = p.enFile = null; if (m) { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.body.scale.setScalar(1); } } },
    essai(o) { fige = o; }, // moment réglé à la main, pendant les essais : a pour l'ouverture, f pour la fin
    tient(p) { if (x) jouer(p); },
    film: () => (film ? vue : null),
    fx([kind, , , pid, note, ms, points], world) {
      monde = world; if (kind === 'fini') return true; if (kind !== 'frappe') return false; const p = world.people.get(pid); if (!p?.goal || !x) return true;
      const b = balles.get(pid), mien = moi(pid), f = mien ? 1 : 0.35, k = p.color; p.volee = { t: T, note, ms, n };
      if (note !== RATE && b) { if (b.mode === 'non') b.p.set(0, K.HAUT, -K.DEVANT); b.note = note; b.moi = mien; b.qui = p; b.n = n; b.de.copy(b.p); b.de.y = Math.max(0.5, b.de.y); b.mode = 'tir'; b.t = 0; b.filet = false; b.feu = note === LUCARNE; cibler(b, note, ms, k); gerbe(b.de, note === LUCARNE ? 14 : 6, note === LUCARNE ? 3.4 : 2, note === LUCARNE ? feu : [blanc, teinte(p)], 0.4); }
      if (note === LUCARNE) { sons.canon(f); if (mien) world.shake = Math.max(world.shake, 0.22); } else if (note === TRAVERS) sons.travers(f); else if (note === RATE) { if (ms !== 999) sons.vide(f); } else sons.frappe(f);
      if (mien) (points ? sons.points(points > 3 ? 3 : points) : sons.rate());
      if (points) joie = Math.min(1, joie + 0.3 + note * 0.12); const [sx, sy] = world.project(V(0, 3.1 + (mien ? 0.35 : 0), 0)), quand = ms < 0 ? 'Trop tôt !' : 'Trop tard !', d = `${Math.abs(ms)} ms ${ms < 0 ? 'trop tôt' : 'trop tard'}`;
      if (mien) A.mot(sx, sy, note === RATE ? (ms === 999 ? 'Et le ballon ?' : 'Dans le vent !') : note === TRAVERS ? quand : `${['', 'Poteau rentrant !', 'But !', 'Lucarne !'][note]} +${points}`, ms === 999 ? '' : Math.abs(ms) < 6 ? 'À la perfection' : d, COLORS[p.color], true); else A.mot(sx, sy, points ? `+${points}` : 'Raté', '', COLORS[p.color], false);
      return true;
    },
    update(nouveau, dt, people, world) {
      monde = world; const now = performance.now(), vrai = avant ? Math.min(1, (now - avant) / 1000) : dt; avant = now; T += dt; uN.value = 0; x = nouveau;
      // Heure du serveur à cet instant : on garde le message arrivé avec le moins de retard.
      if (x !== vu) { const e = x.t - now / 1000; ecart = ecart - e > 0.2 ? e : Math.max(ecart - 0.0004, e); } H = arrivee >= 0 ? 0 : Math.max(x.t, Math.min(x.t + 0.25, now / 1000 + ecart)); vu = x;
      if (fige) { x = { ...x, ...fige.x }; arrivee = fige.a ?? -1; if (fige.h !== undefined) H = fige.h; }
      if (arrivee >= 0 && !fige) { arrivee += vrai; rang = joue(piste, arrivee, rang); if (arrivee >= K.ARRIVEE || x.t > 0) { arrivee = -1; A.titre(); musique(1); } }
      if (x.n !== n && arrivee < 0) { if (n >= 0 && x.c !== cote) passe = 0; if (n < 0) passe = 1; n = x.n; cote = x.c; son = {}; verdict = ''; dejaBut = false; for (const b of balles.values()) if (b.mode === 'vol') b.mode = 'non'; annoncer(); }
      if (x.w) { fin = fige?.f ?? (fin < 0 ? 0 : fin + vrai); if (!fige) rangFin = joue(pisteFin, fin, rangFin); joie = 1; const g = gagnants(); D.coupe.visible = g.length > 0 && fin > 3; if (D.coupe.visible) { const k = borne((fin - 3) / 0.38), z = -8.2; D.coupe.scale.setScalar(0.95); D.coupe.position.set(0, mix(9.5, g.length > 1 ? 0.05 : 2.72 + Math.abs(Math.sin(fin * 7)) * 0.27, k * k), g.length > 1 ? z - 1.6 : z - 0.12); D.coupe.rotation.set(0, Math.PI + (1 - k) * 5 + (g.length > 1 ? fin : Math.sin(fin * 3) * 0.3), 0); } } else if (fin >= 0) { fin = -1; D.coupe.visible = false; A.titre(); musique(1); }
      if (world.panel === 'resultats') A.titre();
      const u = x.l ? H - x.l - x.d : -1; if (u > 0.36 && !verdict && n >= 0) { const l = gens().map((p) => p.volee).filter((s) => s?.n === n), b = l.filter((s) => s.note && s.note !== TRAVERS).length; verdict = b ? 'But !' : 'Raté !'; if (!b) setTimeout(() => sons.ouh(1), 250); }
      D.afficher(fin >= 0 ? 'Coup de sifflet' : arrivee >= 0 || n < 0 ? 'Poulpe fiction' : `Tour ${x.r + 1} sur ${x.m}`, choc < 1.5 ? 'AÏE !' : fin >= 0 ? 'FINI !' : arrivee >= 0 ? 'BIENVENUE' : verdict ? verdict.toUpperCase() : sorte() === 'or' ? 'COMPTE DOUBLE' : x.l ? 'FRAPPE…' : 'ATTENTION…', choc < 1.5 ? '#ff7a6b' : '#ffe07a');
      joie = Math.max(arrivee >= 0 ? 0.5 : 0, joie - dt * 0.35); D.debut(); D.vit(dt, joie);
      if (arrivee > Q.PELICAN && arrivee < Q.PIEUVRE) { const t = arrivee - Q.PELICAN - 0.3, a = V(PX * cote - 2.1 * cote, 4.1, PZ + 1.1); for (let i = 0; i < 6; i++) { const k = (t - i * 0.27) / 0.5; if (k > 0 && k < 1) { const p = entre(V(a.x - 5 * cote, 1, a.z + 2 + (i % 3)), a, k); p.y += Math.sin(k * Math.PI) * 2.6; const s = RAYON * (1 - 0.45 * k * k); D.put(D.balles, p.x, p.y, p.z, s, s, s, blanc, D.q.setFromEuler(D.e3.set(T * 8, i, 0))); D.put(D.pentas, p.x, p.y, p.z, s, s, s, couleurs[i], D.q); } } if (t > 0 && Math.floor((t - 0.5) / 0.27) > gobe - 1 && gobe < 6) { gobe++; sons.rebond(); } }
      if (arrivee < 0) { rouler(dt); reperer(); } betes(dt); voler(dt); camera(dt); D.fin();
    },
  };
  return arena;
}
