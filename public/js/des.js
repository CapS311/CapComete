// Les dés du plateau : dé normal de 1 à 10 ou Dé baisé violet de 1 à 3 (de-chiffres.js) ; ils tournent au-dessus du joueur tant qu'il n'a pas appuyé, puis tombent un par un.
// La chute est simulée (gravité, rebonds, frottement) ; la face qui finit au-dessus reçoit la valeur tirée par le serveur, pendant qu'elle est cachée.
// Les temps viennent de shared/animations.js : le serveur attend la même durée.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { DES, dureeDes } from '/shared/animations.js';
import { h } from './interface/commun.js';
import { etapes, Fumee, matiereChiffre } from './de-chiffres.js';

const { sin, cos, min, max, abs, exp, random } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), borne = (x) => max(0, min(1, x));
const doux = (t) => { t = borne(t); return t * t * (3 - 2 * t); }, ressort = (t) => (t <= 0 ? 0 : 1 - exp(-6 * t) * cos(13 * t));
const TAILLE = 0.98, ROND = 0.13, G = 27, AXES = [V(1), V(-1), V(0, 1), V(0, -1), V(0, 0, 1), V(0, 0, -1)]; // AXES : ordre des faces d'un cube dans three.js
const HAUTS = [V(0, 1), V(0, 1), V(0, 0, -1), V(0, 0, 1), V(0, 1), V(0, 1)], VERTICAL = V(0, 1), TOUR = new THREE.Quaternion(); // HAUTS : le haut du dessin de chaque face

// ---------- Chute : un cube aux coins ronds qui rebondit sur un sol plat ----------
const coins = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => V(x, y, z).multiplyScalar(TAILLE / 2 - ROND))));
function simuler(p0, q0, v0, w0, sol) {
  const dt = 1 / 360, inv = 6 / TAILLE ** 2, p = p0.clone(), q = q0.clone(), v = v0.clone(), w = w0.clone(), r = V(), u = V(), t = V(), c = V(), dq = new THREE.Quaternion(), images = [], chocs = []; let calme = 0, avant = -1;
  for (let i = 0; i < 2.2 / dt; i++) {
    v.y -= G * dt; p.addScaledVector(v, dt); dq.set(w.x * dt / 2, w.y * dt / 2, w.z * dt / 2, 0).multiply(q); q.set(q.x + dq.x, q.y + dq.y, q.z + dq.z, q.w + dq.w).normalize();
    let fond = 0, fort = 0; for (const k of coins) {
      r.copy(k).applyQuaternion(q); r.y -= ROND; const creux = sol - p.y - r.y; if (creux <= 0) continue; fond = max(fond, creux);
      u.crossVectors(w, r).add(v); if (u.y >= 0) continue; fort = max(fort, -u.y);
      const j = (1 + (u.y < -1.6 ? 0.36 : 0)) * -u.y / (1 + inv * (r.x * r.x + r.z * r.z)); t.set(u.x, 0, u.z); const g = t.length(); t.multiplyScalar(g > 1e-6 ? -1 / g : 0);
      const f = min(0.42 * j, g / (1 + inv * c.crossVectors(r, t).lengthSq())); t.multiplyScalar(f).setY(j); v.add(t); w.addScaledVector(c.crossVectors(r, t), inv);
    }
    if (fond) { p.y += fond * 0.5; w.multiplyScalar(0.996); if (fort > 1.4 && i * dt - avant > 0.07) { chocs.push([i * dt, min(1, fort / 9)]); avant = i * dt; } }
    if (i % 3 === 0) images.push([p.clone(), q.clone()]);
    calme = v.lengthSq() < 0.03 && w.lengthSq() < 0.09 && fond ? calme + dt : 0; if (calme > 0.05) break;
  }
  const f = AXES.map((a) => a.clone().applyQuaternion(q).y), face = f.indexOf(max(...f)); return { images, chocs, duree: images.length * 3 * dt, face, plat: f[face], calme: calme > 0 };
}
// Plusieurs lancers au hasard ; on garde celui qui finit à plat, à l'heure, et le plus près de l'endroit voulu.
function lancer(p0, q0, but) {
  let bon = null, note = 1e9; const chute = 0.62;
  for (let i = 0; i < 40 && note > 0.35; i++) {
    const v = V((but.x - p0.x) / chute * (0.55 + random() * 0.4), 3.4 + random() * 1.4, (but.z - p0.z) / chute * (0.55 + random() * 0.4)), w = V(v.z, 0, -v.x).multiplyScalar(1.6 + random() * 2.2).add(V((random() - 0.5) * 9, (random() - 0.5) * 9, (random() - 0.5) * 9));
    const s = simuler(p0, q0, v, w, but.y), fin = s.images.at(-1)[0], n = Math.hypot(fin.x - but.x, fin.z - but.z) + (s.plat < 0.995 ? 50 : 0) + (s.calme ? 0 : 9) + 3 * max(0, abs(s.duree - DES.pose) - 0.12); if (n < note) { note = n; bon = s; }
  }
  // Petites retouches invisibles : arrivée exactement au bon endroit, et parfaitement à plat.
  const fin = bon.images.at(-1), haut = AXES[bon.face].clone().applyQuaternion(fin[1]), q = new THREE.Quaternion().setFromUnitVectors(haut, V(0, 1)).multiply(fin[1]); bon.ecart = V(but.x - fin[0].x, 0, but.z - fin[0].z); bon.fin = [V(but.x, but.y + TAILLE / 2, but.z), q]; bon.allure = bon.duree / DES.pose; return bon;
}

export class Des {
  constructor(world) {
    Object.assign(this, { world, etat: null, sfx: () => {}, reste: () => {} }); this.calque = h('div', { id: 'des', 'aria-hidden': 'true' }); document.getElementById('floats').before(this.calque);
    const geo = new RoundedBoxGeometry(TAILLE, TAILLE, TAILLE, 5, 0.085); this.fumee = new Fumee(world.scene);
    this.des = [0, 1, 2].map(() => { const m = new THREE.Mesh(geo, []); m.visible = false; m.castShadow = m.receiveShadow = true; world.scene.add(m); return { m, val: [], w: V(), but: null }; });
  }
  get actif() { return !!this.etat; }
  face(n, habit, quart = 0) { this.faces ??= {}; return this.faces[`${habit}${n}.${quart}`] ??= matiereChiffre(n, quart, this.world.stage?.env, habit); }
  mettre(d, i, n) { d.val[i] = n; d.m.material[i] = this.face(n, this.etat.sides > 3 ? 'normal' : 'hante', d.but ? d.quarts[i] : 0); }
  // Dessine les chiffres des deux dés d'avance, quelques millisecondes par image affichée, pour ne ralentir ni le salon ni le premier lancer.
  preparer() {
    this.prets ??= 0; if (this.prets > 12) return; const n = this.prets < 10 ? this.prets + 1 : this.prets - 9, habit = this.prets < 10 ? 'normal' : 'hante', t0 = performance.now(); this.dessin ??= etapes(n, habit);
    while (performance.now() - t0 < 2.5) if (this.dessin.next().done) { const m = this.face(n, habit); for (const t of [m.map, m.normalMap]) this.world.renderer.initTexture(t); this.dessin = null; this.prets++; break; }
  }
  // Au repos, tous les chiffres sont à l'endroit : chaque dessin tourne par quarts de tour, et le dé pivote du petit reste pendant sa chute.
  redresser(d, f) {
    const q = d.chute.fin[1], fond = V(0, 0, -1), n = V(), u = V(); d.quarts = AXES.map((a, i) => { let bon = 0, note = -9; n.copy(a).applyQuaternion(q); for (let k = 0; k < 4; k++) { const v = u.copy(HAUTS[i]).applyQuaternion(q).applyAxisAngle(n, k * Math.PI / 2).dot(i === f ? fond : VERTICAL); if (v > note) { note = v; bon = k; } } return bon; });
    u.copy(HAUTS[f]).applyQuaternion(q).applyAxisAngle(VERTICAL, d.quarts[f] * Math.PI / 2); d.pivot = -Math.atan2(-u.x, -u.z) + (random() - 0.5) * 0.24; d.val.fill(0);
  }

  // ---------- Avant le lancer : les dés apparaissent et tournent sans fin ----------
  attendre(pid, { n = 1, sides = 10 } = {}) {
    const e = this.etat; if (e && !e.lance && e.pid === pid && e.n === n && e.sides === sides) return; this.oublier(); this.etat = { pid, n, sides, t0: performance.now(), lance: 0 };
    this.des.forEach((d, i) => { if (i >= n) return; d.m.quaternion.random(); d.w.set(5 + i, 7.5 - i, 3.2); d.chute = d.but = null; d.pivot = 0; d.m.material = []; const v = Array.from({ length: sides }, (_, k) => k + 1).sort(() => random() - 0.5); for (let f = 0; f < 6; f++) this.mettre(d, f, v[f % sides]); });
  }
  // Un objet vient d'être utilisé : les dés s'effacent, ils reviendront à la question suivante.
  ranger() { if (this.etat && !this.etat.lance) this.etat.fuite = performance.now(); }
  oublier() { this.etat = null; this.sol = null; for (const d of this.des) d.m.visible = false; this.fumee.cacher(); this.calque.replaceChildren(); }

  // ---------- Lancer ----------
  lancer({ pid, values, plus = 0, total, sides = 10 }) {
    const n = values.length, e = this.etat; if (!e || e.fuite || e.lance || e.pid !== pid || e.n !== n || e.sides !== sides) this.attendre(pid, { n, sides });
    this.sol = this.chercher(pid, n); Object.assign(this.etat, { lance: performance.now(), values, plus, total, dit: 0, fini: dureeDes(n, plus), compte: DES.pose + DES.ecart * (n - 1) + (n > 1 || plus ? DES.lire : 0) });
    this.sfx('deLance'); this.world.regie?.fait(pid, { sauts: [[0, 0.5, 0.6, 0]] });
  }
  // Relief du plateau autour du chemin, en colonnes de 25 cm : la hauteur exacte du sol, et une marque tous les 12,5 cm là où il y a quelque chose.
  // Lu une fois par plateau, par petits morceaux, pour ne jamais bloquer l'affichage.
  *lireRelief(board, R) {
    const m = new THREE.Matrix4(), t = [V(), V(), V()], cle = (x, z) => x * 4096 + z, refs = []; const tourne = board.nodes.some((n) => n.azimut); for (const n of board.nodes) for (let x = tourne ? -12 : -10; x <= (tourne ? 12 : 10); x += 2) for (let z = tourne ? -12 : -4; z <= 12; z += 2) { const a = Math.floor((n.x + x) / 2), b = Math.floor((n.z + z) / 2), q = cle(a, b), d = Math.hypot(a * 2 + 1 - n.x, b * 2 + 1 - n.z); if (!R.zones.has(q)) { R.zones.set(q, refs.length); refs.push([d, n.y]); } else { const o = refs[R.zones.get(q)]; if (d < o[0]) { o[0] = d; o[1] = n.y; } } }
    R.base = min(...board.nodes.map((n) => n.y)) - 2; R.sol = new Float32Array(refs.length * 64).fill(-99); R.bits = new Uint32Array(refs.length * 256);
    const objets = []; board.root.updateMatrixWorld(true); board.root.traverse((o) => { if (o.isMesh && o.visible && !o.isSkinnedMesh && o.geometry?.attributes.position) objets.push(o); }); let k = 0;
    for (const o of objets) {
      const g = o.geometry, P = g.attributes.position, I = g.index, fin = I ? I.count : P.count, debut = max(0, g.drawRange.start), bout = min(fin, debut + g.drawRange.count);
      for (let c = 0; c < (o.isInstancedMesh ? o.count : 1); c++) {
        if (o.isInstancedMesh) { o.getMatrixAt(c, m); m.premultiply(o.matrixWorld); } else m.copy(o.matrixWorld);
        for (let i = debut; i + 2 < bout; i += 3) {
          for (let j = 0; j < 3; j++) t[j].fromBufferAttribute(P, I ? I.getX(i + j) : i + j).applyMatrix4(m); if (++k % 1500 === 0) yield;
          const [A, B, C] = t, d = (B.z - C.z) * (A.x - C.x) + (C.x - B.x) * (A.z - C.z); if (abs(d) < 1e-9) continue; // colonnes dont le centre est dans le triangle
          const x0 = Math.ceil(min(A.x, B.x, C.x) * 4 - 0.5), x1 = Math.floor(max(A.x, B.x, C.x) * 4 - 0.5), z0 = Math.ceil(min(A.z, B.z, C.z) * 4 - 0.5), z1 = Math.floor(max(A.z, B.z, C.z) * 4 - 0.5); if ((x1 - x0) * (z1 - z0) > 4e5) continue;
          for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
            const n = R.zones.get(cle(x >> 3, z >> 3)); if (n === undefined) continue; const X = (x + 0.5) / 4, Z = (z + 0.5) / 4, u = ((B.z - C.z) * (X - C.x) + (C.x - B.x) * (Z - C.z)) / d, v = ((C.z - A.z) * (X - C.x) + (A.x - C.x) * (Z - C.z)) / d; if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue;
            const y = u * A.y + v * B.y + (1 - u - v) * C.y, q = n * 64 + (x & 7) * 8 + (z & 7), e = Math.floor((y - R.base) * 8); if (y < refs[n][1] + 0.9 && y > R.sol[q]) R.sol[q] = y; if (e >= 0 && e < 128) R.bits[q * 4 + (e >> 5)] |= 1 << (e & 31);
          }
        }
      }
    }
  }
  // Avance la lecture du relief pendant quelques millisecondes ; « tout » la termine.
  relief(tout = false) {
    const b = this.world.board; if (!b) return; if (this.carte?.de !== b || this.carte.version !== b.version) { const R = { zones: new Map() }; this.carte = { de: b, version: b.version, R, suite: this.lireRelief(b, R), pret: false }; }
    const c = this.carte, t0 = performance.now(); while (!c.pret && (tout || performance.now() - t0 < 2.5)) c.pret = !!c.suite.next().done;
  }
  colonne(x, z) { x = Math.floor(x * 4); z = Math.floor(z * 4); const n = this.carte.R.zones.get((x >> 3) * 4096 + (z >> 3)); return n === undefined ? -1 : n * 64 + (x & 7) * 8 + (z & 7); }
  // Y a-t-il quelque chose à la verticale de ce point, entre ces deux hauteurs ?
  gene(x, z, bas, haut) { const { R } = this.carte, q = this.colonne(x, z); if (q < 0) return false; for (let e = max(0, Math.ceil((bas - R.base) * 8)); e < min(128, (haut - R.base) * 8); e++) if (R.bits[q * 4 + (e >> 5)] & (1 << (e & 31))) return true; return false; }
  // Cherche devant le joueur un endroit plat, vide et visible.
  chercher(pid, n) {
    const w = this.world, p = w.people.get(pid), at = p ? p.h.root.position.clone() : V(), A = w.azimut(p), ca = Math.cos(A), sa = sin(A), sol = (x, z) => { const q = this.colonne(x, z); return q < 0 ? at.y - 2 : max(at.y - 2, this.gene(x, z, at.y + 0.9, at.y + 2.6) ? at.y + 1.5 : this.carte.R.sol[q]); }; if (p?.haut) at.y -= p.haut; this.relief(true);
    const autres = [...w.people.values()].filter((q) => q.pid !== pid && q.h.root.visible).map((q) => q.h.root.position), coins = [[0, 0], [0.45, 0.45], [-0.45, 0.45], [0.45, -0.45], [-0.45, -0.45], [0, 0.6], [0, -0.6], [0.6, 0], [-0.6, 0]], libres = [];
    for (let x = -3.6; x <= 3.61; x += 0.4) for (let z = -0.6; z <= 4.21; z += 0.4) {
      if (Math.hypot(x, z) < 1.35) continue; const c = V(at.x + x * ca + z * sa, 0, at.z + z * ca - x * sa), hauts = coins.map(([a, b]) => sol(c.x + a, c.z + b)), H = max(...hauts), bas = min(...hauts); let note = (H - bas > 0.12 ? 1 + (H - bas) * 3 : 0) + (abs(H - at.y) > 0.4 ? 3 * abs(H - at.y) : 0); c.y = abs(H - at.y) < 0.9 ? H : at.y;
      for (let k = 1; k < 9; k++) if (this.gene(c.x + (at.x + 8.6 * sa - c.x) * k / 11, c.z + (at.z + 8.6 * ca - c.z) * k / 11, c.y + 0.4 + k * 0.72, c.y + 2.1 + k * 0.72)) { note += 5; break; } // caché à la caméra
      for (const q of autres) if (Math.hypot(q.x - c.x, q.z - c.z) < 1.05) note += 4; libres.push({ c, x, z, note });
    }
    const places = []; let pire = 0; for (let i = 0; i < n; i++) {
      let bon = null; for (const l of libres) { const v = l.note + Math.hypot(l.x - (i - (n - 1) / 2) * 1.65, l.z - 2.1 - (n === 3 && i === 1 ? 0.3 : 0)) * 0.3 + places.reduce((t, q) => t + 40 * max(0, 1.55 - Math.hypot(q.x - l.c.x, q.z - l.c.z)), 0); if (!bon || v < bon.v) bon = { v, l }; }
      places.push(bon.l.c); pire = max(pire, bon.v);
    }
    return { places, note: pire };
  }

  // ---------- Image ----------
  avance(dt) {
    const { arena, board, mode } = this.world; if (arena ? arena.id === 'salon' && board?.chaud : mode === 'board') { this.relief(); if (this.carte?.pret) this.preparer(); } const e = this.etat; if (!e) return; const w = this.world, now = performance.now(), T = e.lance ? (now - e.lance) / 1000 : -1, vu = w.mode === 'board' && !w.arena && !w.overview, tete = w.headOf(e.pid);
    if (!w.people.has(e.pid) || w.arena || (e.lance && T > e.fini + 0.35) || (e.fuite && now - e.fuite > 260) || (!e.lance && w.state?.active !== e.pid)) { if (e.lance) w.regie?.gestes.delete(e.pid); return this.oublier(); }
    if (T > 0.6) w.regie?.gestes.delete(e.pid);
    const saut = w.people.get(e.pid).haut || 0, vue = V(), axe = V(), A = w.azimut(w.people.get(e.pid));
    this.des.forEach((d, i) => {
      const m = d.m; m.visible = vu && i < e.n; if (i >= e.n) return; const tl = T - i * DES.ecart; let grandeur = ressort((now - e.t0) / 1000 * 1.4); if (e.fuite) grandeur *= 1 - borne((now - e.fuite) / 240);
      if (tl < 0) { // en l'air : l'axe de rotation change lentement, sans jamais s'arrêter
        const ecart = (i - (e.n - 1) / 2) * 1.34; m.position.set(tete.x + ecart * Math.cos(A) + 0.25 * sin(A), tete.y - saut + 0.95 + sin(w.time * 3 + i * 1.3) * 0.07, tete.z + 0.25 * Math.cos(A) - ecart * sin(A)); const s = d.w.length() * dt; axe.set(d.w.x + sin(w.time * 0.9 + i) * 3, d.w.y, d.w.z + cos(w.time * 0.7 + i) * 3).normalize(); m.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(axe, s * 1.05)).normalize();
      } else {
        if (!d.chute) { d.chute = lancer(m.position.clone(), m.quaternion.clone(), this.sol.places[i]); d.rang = 0; const s = e.sides + 1, f = d.chute.face, v = e.values[i]; this.redresser(d, f); d.but = []; const autres = Array.from({ length: e.sides }, (_, k) => k + 1).filter((k) => k !== v && k !== s - v).sort(() => random() - 0.5); d.but[f] = v; d.but[f ^ 1] = s - v; const a = autres[0] ?? v, b = autres.find((k) => k !== a && k !== s - a) ?? a, [g1, g2] = [0, 2, 4].filter((k) => k !== (f & ~1)); d.but[g1] = a; d.but[g1 + 1] = s - a; d.but[g2] = b; d.but[g2 + 1] = s - b; if (i) this.sfx('deLance'); }
        const c = d.chute, ts = min(tl * c.allure, c.duree), k = min(c.images.length - 1, ts * 120), a = c.images[Math.floor(k)], b = c.images[min(c.images.length - 1, Math.floor(k) + 1)], u = k % 1, fin = doux((ts - c.duree + 0.12) / 0.12);
        m.position.lerpVectors(a[0], b[0], u).addScaledVector(c.ecart, doux(ts / (c.chocs[0]?.[0] ?? 0.6))).lerp(c.fin[0], fin); m.quaternion.slerpQuaternions(a[1], b[1], u).slerp(c.fin[1], fin); if (d.pivot) m.quaternion.premultiply(TOUR.setFromAxisAngle(VERTICAL, d.pivot * doux(ts / c.duree)));
        while (d.rang < c.chocs.length && c.chocs[d.rang][0] <= ts) { const f = c.chocs[d.rang++][1]; this.sfx(f > 0.45 ? 'deTape' : 'deTouche'); if (f > 0.45) w.regie?.onde(V(m.position.x, this.sol.places[i].y + 0.06, m.position.z), 1.1, '#ffffff'); }
        if (T > e.fini) grandeur = 1 - borne((T - e.fini) / 0.3);
      }
      m.scale.setScalar(max(0.001, grandeur)); if (!i) { if (vu && e.sides <= 3) this.fumee.avance(m.position, grandeur, w.time); else this.fumee.cacher(); }
      // Les faces changent seulement quand on ne les voit pas : tant qu'il tourne, le dé montre toutes ses valeurs ; pendant la chute, il prend les bonnes, au plus tard en plein vol, quand il tourne vite.
      vue.copy(w.camera.position).sub(m.position).normalize(); for (let f = 0; f < 6; f++) { const angle = axe.copy(AXES[f]).applyQuaternion(m.quaternion).dot(vue), cache = angle < -0.3; if (d.but) { if (d.but[f] !== d.val[f] && (angle < -0.05 || tl > DES.pose * 0.4)) this.mettre(d, f, d.but[f]); } else if (!cache) d['vu' + f] = true; else if (d['vu' + f]) { d['vu' + f] = false; const libres = Array.from({ length: e.sides }, (_, k) => k + 1).filter((k) => !d.val.includes(k)); if (libres.length) this.mettre(d, f, libres[Math.floor(random() * libres.length)]); } }
    });
    if (e.lance) this.compter(T, e, vu);
  }

  // ---------- Chiffres : un par dé quand il s'arrête, puis l'addition, puis le total ----------
  compter(T, e, vu) {
    const L = this.calque, simple = e.n === 1 && !e.plus, C = e.compte, centre = [innerWidth / 2, innerHeight * 0.46], pas = max(108, min(190, innerWidth * 0.135)); L.hidden = !vu;
    if (!e.jetons) { const signe = () => h('span.signe', {}, '+'); e.jetons = [...e.values, ...(e.plus ? [e.plus] : [])].map((v, i) => ({ el: h(`b.chiffre${i >= e.n ? '.bonus' : ''}`, {}, i >= e.n ? `+${v}` : String(v)), debut: i < e.n ? DES.pose + i * DES.ecart : DES.pose + DES.ecart * (e.n - 1) + 0.25, dit: false })); e.signes = e.jetons.slice(1).map(signe); e.tot = h('b.chiffre.somme', {}, String(e.total || e.values[0])); L.replaceChildren(...e.signes, ...e.jetons.map((j) => j.el), e.tot); }
    const N = e.jetons.length, met = (el, x, y, s, o) => { el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${max(0, s).toFixed(3)})`; el.style.opacity = o; };
    const vole = doux((T - C) / DES.aligner), serre = doux((T - C - DES.aligner - DES.lire) / 0.2), sum = C + (simple ? 0 : DES.aligner + DES.lire + 0.18), place = (i) => centre[0] + (i - (N - 1) / 2) * pas * (1 - serre);
    e.jetons.forEach((j, i) => {
      const t = T - j.debut; if (t < 0) return met(j.el, 0, 0, 0, 0); if (!j.dit) { j.dit = true; if (simple) this.sfx('deTotal'); else this.sfx(`deChiffre${min(i, 2)}`); }
      const d = this.des[min(i, e.n - 1)].m.position, p = this.world.project(V(d.x, d.y + 1.4, d.z)); if (i >= e.n) p[0] += 120;
      if (simple) return met(j.el, 0, 0, 0, 0);
      met(j.el, p[0] + (place(i) - p[0]) * vole, p[1] + (centre[1] - p[1]) * vole - sin(vole * Math.PI) * 26, ressort(t * 1.5) * (1 + 0.1 * vole) * (1 - 0.4 * serre), T < sum ? 1 : 0); if (i >= e.n && vole > 0.5 && j.el.textContent[0] === '+') j.el.textContent = String(e.plus);
    });
    e.signes.forEach((s, i) => met(s, (place(i) + place(i + 1)) / 2, centre[1], ressort((T - C - DES.aligner * 0.8) * 1.6) * (1 - serre), T > C && T < sum ? 1 : 0));
    // Le total éclate, puis rejoint le compteur de cases.
    const t = T - sum; if (t < 0) return met(e.tot, 0, 0, 0, 0); if (!e.somme) { e.somme = true; e.tot.classList.add('eclat'); if (!simple) this.sfx('deTotal'); }
    const d = this.des[0].m.position, q = simple ? this.world.project(V(d.x, d.y + 1.6, d.z)) : centre, part = e.total ? doux((T - e.fini + 0.32) / 0.3) : 0; if (part >= 1 && !e.dit) { e.dit = 1; this.reste(e.total); }
    met(e.tot, q[0] + (centre[0] - q[0]) * part, q[1] + (innerHeight * 0.2 - q[1]) * part, ressort(t * 1.3) * (1 - 0.55 * part), part >= 1 ? 0 : e.total ? 1 : 1 - borne((T - e.fini) / 0.25));
  }
  // Pendant l'attente et la chute, la caméra s'approche pour qu'on voie les faces.
  cadre(look, eye) {
    const e = this.etat; if (!e || e.fuite) return; const p = this.world.people.get(e.pid)?.h.root.position; if (!p) return; const large = max(1, 1.55 / this.world.camera.aspect) * (e.n > 1 ? 1.12 : 1), A = this.world.tour ?? 0; // A : la caméra du plateau tourne avec la rue
    if (!e.lance) { look.set(p.x, look.y + 0.15, p.z); eye.copy(look).add(V(sin(A) * 9.4, 6, Math.cos(A) * 9.4).multiplyScalar(large)); return; }
    const l = this.sol.places, m = V(); // milieu des dés
    for (const q of l) m.addScaledVector(q, 1 / l.length); look.copy(p).lerp(m, 0.62).setY(m.y + 0.9); eye.copy(look).add(V(sin(A) * 6.9, 7.2, Math.cos(A) * 6.9).multiplyScalar(large));
  }
}
