// Atelier de la map, côté scène : retrouve chaque élément de shared/atelier.js dans le décor, place la caméra devant, laisse tourner autour, dit ce qu'on touche, essaie un personnage à la place d'un PNJ et prend la photo.
import * as THREE from 'three';
import { ELEMENTS, endroit, quartierDe } from '/shared/atelier.js';
import { cartePack } from './brume/carte.js';
import { dispose } from './geo.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { min, max, sin, cos, atan2, PI, hypot } = Math, borne = (v, a, b) => min(b, max(a, v));
const COTES = [0, 0.55, -0.55, 1.1, -1.1, 1.7, -1.7, PI], VIGNETTE = [220, 165], PHOTO = 1600, PENTE = 0.26;

// Distance du premier triangle rencontré depuis (x, y, z) vers dir, ou Infinity : Möller et Trumbore, des deux côtés.
function percer({ c, T }, x, y, z, dir, depart, loin) {
  const { x: dx, y: dy, z: dz } = dir, ox = x - c.x, oy = y - c.y, oz = z - c.z; let m = Infinity;
  for (let i = 0; i < T.length; i += 9) {
    const ax = T[i], ay = T[i + 1], az = T[i + 2], bx = T[i + 3] - ax, by = T[i + 4] - ay, bz = T[i + 5] - az, cx = T[i + 6] - ax, cy = T[i + 7] - ay, cz = T[i + 8] - az, px = dy * cz - dz * cy, py = dz * cx - dx * cz, pz = dx * cy - dy * cx, det = bx * px + by * py + bz * pz; if (det > -1e-9 && det < 1e-9) continue;
    const k = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az, u = (tx * px + ty * py + tz * pz) * k; if (u < 0 || u > 1) continue; const qx = ty * bz - tz * by, qy = tz * bx - tx * bz, qz = tx * by - ty * bx, v = (dx * qx + dy * qy + dz * qz) * k; if (v < 0 || u + v > 1) continue;
    const t = (cx * qx + cy * qy + cz * qz) * k; if (t > depart && t < m) m = t;
  }
  return m < loin ? m : Infinity;
}

export class Atelier {
  constructor(world, humain) {
    Object.assign(this, { world, humain, on: false, choix: null, essais: new Map(), cadres: new Map(), attente: [], exposes: new Map() });
    this.vue = { look: V(), lacet: 0, pente: 0.5, dist: 14 }; this.but = { look: V(), lacet: 0, pente: 0.5, dist: 14 }; this.suivi = null; this.ray = new THREE.Raycaster(); this.camV = new THREE.PerspectiveCamera(42, VIGNETTE[0] / VIGNETTE[1], 0.5, 400);
    this.anneau = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 72).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.95, depthWrite: false })); this.anneau.visible = false; this.anneau.renderOrder = 5;
  }
  get decor() { return this.world.board; }
  ouvrir() {
    const w = this.world; if (this.on || !w.board?.ctx) return; this.on = true; w.overview = false; w.point(null); w.scene.add(this.anneau);
    this.noms = new Map(); w.board.root.traverse((o) => { if (o.isGroup && o.name) (this.noms.get(o.name) ?? this.noms.set(o.name, []).get(o.name)).push(o); });
    const n = w.board.nodes[w.people.get(w.state?.active)?.node ?? 0]; Object.assign(this.but, { lacet: 0, pente: 0.62, dist: 16.5 }); this.but.look.set(n.x, n.y + 0.8, n.z); this.poser();
  }
  fermer() {
    if (!this.on) return; this.on = false; for (const id of [...this.essais.keys()]) this.essayer(id, null); for (const g of this.exposes.values()) this.decor.root.remove(g); this.exposes.clear(); this.world.scene.remove(this.anneau); this.anneau.visible = false; this.choix = this.suivi = null; this.attente = [];
    for (const p of this.world.people.values()) p.h.root.visible = true; this.world.poser();
  }
  poser() { const { vue: v, but: b } = this; v.look.copy(b.look); v.lacet = b.lacet; v.pente = b.pente; v.dist = b.dist; }

  // ---------- Où est un élément ----------
  // Pièces mobiles d'un élément. Celles qui se cachent (montre) sont exposées à part tant qu'on les regarde.
  pieces(e) { if (e.montre) { const g = this.exposes.get(e.id); return g ? [g] : []; } return (e.obj ?? []).flatMap((n) => this.noms.get(n) ?? []); }
  exposer(e) { if (!e?.montre || this.exposes.has(e.id)) return; const g = this.decor.ctx.poser(e.obj[0], ...e.montre); this.exposes.set(e.id, g); }
  ranger(sauf) { for (const [id, g] of this.exposes) if (id !== sauf) { this.essayer(id, null); this.decor.root.remove(g); this.exposes.delete(id); } }
  copies(e) { return (this.lots ??= new Map()).get(e.id) ?? this.lots.set(e.id, e.copies.flatMap((n) => (cartePack().table.copies[n] ?? []).map((c) => ({ n, c })))).get(e.id); }
  nombre(e) { return e.b ? e.b.length : e.copies ? this.copies(e).length : e.obj ? max(1, this.pieces(e).length) : 1; }
  taille(n) { const t = (this.tailles ??= new Map()); if (!t.has(n)) { const b = new THREE.Box3(); for (const p of cartePack()) if (p.zone === 'modeles' && p.name === n) { p.geo.computeBoundingBox(); b.union(p.geo.boundingBox); } t.set(n, b); } return t.get(n); }
  // Boîte qui contient l'exemplaire i, au repos ou là où il est.
  boite(e, i = 0) {
    if (e.point) return new THREE.Box3().setFromCenterAndSize(e.point.clone().add(V(0, 0.6, 0)), V(2.4, 1.2, 2.4));
    if (e.b) { const b = e.b[i] ?? e.b[0]; return new THREE.Box3(V(...b.slice(0, 3)), V(...b.slice(3))); }
    if (e.copies) { const { n, c: [x, y, z, , s] } = this.copies(e)[i], b = this.taille(n).clone(); b.min.multiplyScalar(s); b.max.multiplyScalar(s); return b.translate(V(x, y, z)); }
    if (e.centre) { const [x, z] = e.centre, y = this.decor.ctx.sol(x, z); return new THREE.Box3(V(x - 8, y - 1, z - 6), V(x + 8, y + 4, z + 6)); }
    const g = this.pieces(e)[i]; if (!g) return e.montre ? this.taille(e.obj[0]).clone().translate(V(...e.montre)) : null; g.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(g); return b.isEmpty() ? null : b;
  }
  // Meilleur point de vue : de face si rien ne cache l'élément, sinon en tournant autour puis en montant.
  cadrer(e, i = 0) {
    const cle = `${e.id}/${i}`; if (this.cadres.has(cle)) return this.cadres.get(cle); const b = this.boite(e, i); if (!b) return null;
    const look = b.getCenter(V()), s = b.getSize(V()), r = max(0.7, s.length() / 2), g = e.b ? null : this.pieces(e)[i], face = g ? g.getWorldDirection(V()) : V(0, 0, 1), base = e.genre === 'pnj' || e.genre === 'animal' ? atan2(face.x, face.z) : 0, dist = borne(r * (r > 5 ? 2.5 : 3), 4.2, 46);
    let mieux = { lacet: base, pente: e.centre ? 0.6 : PENTE, dist, libre: -1 };
    if (!e.centre && !e.point) {
      // un être vivant doit être dégagé de la tête aux pieds ; pour le reste, le milieu suffit
      const vif = e.genre === 'pnj' || e.genre === 'animal', pres = this.voisins(look, dist, g), depart = vif ? 0.15 : r * 0.95, points = vif ? [-0.4, 0, 0.35, 0.65].flatMap((h) => [-0.28, 0, 0.28].map((l) => [l * min(s.x, s.y, 1.6), h * s.y * 0.5])) : [[0, 0]];
      chercher: for (const pente of [PENTE, 0.62, 0.95]) for (const d of COTES) {
        const a = base + d, dir = this.direction(a, pente), libre = points.reduce((t, [l, h]) => t + min(1, percer(pres, look.x + l * cos(a), look.y + h, look.z - l * sin(a), dir, depart, dist) / dist), 0) / points.length, note = libre - (vif ? Math.abs(d) * 0.1 : 0); // de face, sauf si c'est vraiment bouché
        if (note > mieux.libre + 0.02) mieux = { lacet: a, pente, dist, libre: note }; if (libre > 0.995) break chercher;
      }
    }
    const c = { look, ...mieux, r, s }; if (!g || e.montre) this.cadres.set(cle, c); return c;
  }
  direction(lacet, pente) { return V(sin(lacet) * cos(pente), sin(pente), cos(lacet) * cos(pente)); }
  // Triangles du décor autour d'un point, en un seul paquet : des dizaines de regards se testent dessus d'un coup.
  voisins(c, rayon, sauf) {
    this.lister(); const L = [], m4 = new THREE.Matrix4(), boule = new THREE.Sphere(), R2 = rayon * rayon;
    const ajoute = (geo, m) => {
      if (!geo.boundingSphere) geo.computeBoundingSphere(); boule.copy(geo.boundingSphere).applyMatrix4(m); if (boule.center.distanceTo(c) > boule.radius + rayon) return;
      const P = geo.attributes.position, I = geo.index, a = geo.drawRange.start, z = min(I.count, a + geo.drawRange.count), v = new Float32Array(P.count * 3), fait = new Uint8Array(P.count), E = m.elements;
      const lis = (k) => { if (!fait[k]) { fait[k] = 1; const x = P.getX(k), y = P.getY(k), q = P.getZ(k); v[k * 3] = E[0] * x + E[4] * y + E[8] * q + E[12] - c.x; v[k * 3 + 1] = E[1] * x + E[5] * y + E[9] * q + E[13] - c.y; v[k * 3 + 2] = E[2] * x + E[6] * y + E[10] * q + E[14] - c.z; } return k * 3; };
      for (let t = a; t + 2 < z; t += 3) { const i = lis(I.getX(t)), j = lis(I.getX(t + 1)), k = lis(I.getX(t + 2)); let d = 0; for (let n = 0; n < 3; n++) { const lo = min(v[i + n], v[j + n], v[k + n]), hi = max(v[i + n], v[j + n], v[k + n]), q = lo > 0 ? lo : hi < 0 ? hi : 0; d += q * q; } if (d < R2) L.push(v[i], v[i + 1], v[i + 2], v[j], v[j + 1], v[j + 2], v[k], v[k + 1], v[k + 2]); }
    };
    for (const m of this.solides) { let v = !!m.parent; for (let p = m; p && v; p = p.parent) v = p.visible && p !== sauf; if (!v) continue; if (m.isInstancedMesh) for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, m4); ajoute(m.geometry, m4.premultiply(m.matrixWorld)); } else ajoute(m.geometry, m.matrixWorld); }
    return { c: c.clone(), T: new Float32Array(L) };
  }
  lister() { this.solides ??= (() => { const l = []; this.decor.root.traverse((m) => { if (m.isMesh && m.geometry.index && !m.material.transparent) l.push(m); }); return l; })(); }
  toucher(o, d, far = 400) {
    this.ray.set(o, d); this.ray.near = 0; this.ray.far = far; const L = []; this.lister();
    for (const m of this.solides) { let v = !!m.parent; for (let p = m; p && v; p = p.parent) v = p.visible; if (v) m.raycast(this.ray, L); } for (const g of this.exposes.values()) this.ray.intersectObject(g, true, L); return L.sort((a, b) => a.distance - b.distance)[0] ?? null;
  }

  // ---------- Choisir ----------
  choisir(e, i = 0, vite = false) {
    this.ranger(e?.id); this.choix = this.suivi = null; if (!e) return; this.exposer(e); const c = this.cadrer(e, i); if (!c) return; this.choix = { e, i, r: c.r, haut: c.s.y };
    const l = this.but.lacet; this.but.look.copy(c.look); if (!e.point) Object.assign(this.but, { lacet: l + atan2(sin(c.lacet - l), cos(c.lacet - l)), pente: c.pente, dist: c.dist }); if (vite) this.poser();
    const g = e.b || e.fixe ? null : this.pieces(e)[i]; if (g) this.suivi = { g, dec: c.look.clone().sub(g.getWorldPosition(V())) };
  }
  // Ce qui est sous la souris : { e, i } de la liste, ou un endroit du sol.
  sous(x, y) {
    const c = this.world.camera; this.ray.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), c); const t = this.toucher(this.ray.ray.origin.clone(), this.ray.ray.direction.clone()); if (!t) return null; const p = t.point;
    for (let o = t.object; o; o = o.parent) if (o.name) { const e = ELEMENTS.find((q) => q.obj?.includes(o.name)); if (e) { const L = this.pieces(e); let i = L.indexOf(o); if (e.b || i < 0) i = 0; return { e, i }; } const n = ELEMENTS.find((q) => q.copies?.includes(o.name)); if (n) { const L = this.copies(n); let i = 0, d = 1e9; L.forEach(({ c: [a, , b] }, k) => { const q = hypot(a - p.x, b - p.z); if (q < d) { d = q; i = k; } }); return { e: n, i }; } }
    let mieux = null, vol = 1e9; if (!/^(terre|sol)-/.test(t.object.name)) for (const e of ELEMENTS) e.b?.forEach((b, i) => { if ([p.x, p.y, p.z].every((v, k) => v > b[k] - 0.3 && v < b[k + 3] + 0.3)) { const v = (b[3] - b[0]) * (b[4] - b[1]) * (b[5] - b[2]); if (v < vol) { vol = v; mieux = { e, i }; } } });
    return mieux ?? { e: this.endroit(`lieu:${Math.round(p.x)},${Math.round(p.z)}`, p), i: 0 };
  }
  endroit(id, point = null) {
    const l = endroit(id); if (!l) return null; const [x, z] = l, pres = ELEMENTS.flatMap((e) => (e.b ?? []).map((b) => [hypot((b[0] + b[3]) / 2 - x, (b[2] + b[5]) / 2 - z), e.nom])).sort((a, b) => a[0] - b[0])[0];
    if (!point) point = this.toucher(V(x, 40, z), V(0, -1, 0))?.point ?? V(x, this.decor.ctx.sol(x, z), z); return { id, nom: 'Cet endroit', genre: 'lieu', zone: quartierDe(x, z), quoi: pres ? `Le plus proche : ${pres[1].charAt(0).toLowerCase()}${pres[1].slice(1)}.` : '', point };
  }

  // ---------- Essayer un personnage à la place d'un PNJ ----------
  peutEssayer(e) { return e?.genre === 'pnj' && !!e.obj && !e.b; }
  essayer(id, tenue) {
    const vieux = this.essais.get(id); if (vieux && tenue && vieux.cle === `${tenue.perso}/${tenue.couleur}` && vieux.L.every((o) => o.g.parent)) return;
    if (vieux) { for (const { g, h, vus } of vieux.L) { g.remove(h.root); dispose(h.root); for (const [o, v] of vus) o.visible = v; } this.essais.delete(id); } if (!tenue) return;
    const e = ELEMENTS.find((q) => q.id === id); if (!this.peutEssayer(e)) return;
    this.essais.set(id, { cle: `${tenue.perso}/${tenue.couleur}`, L: this.pieces(e).map((g) => { const b = this.taille(g.name), h = this.humain(tenue.couleur ?? 0, tenue.perso), vus = new Map(g.children.map((o) => [o, o.visible])); h.update(0.016, {}); const t = new THREE.Box3().setFromObject(h.root).getSize(V()).y; h.root.scale.setScalar(borne((b.max.y - max(0, b.min.y)) / t, 0.45, 1.3)); h.root.position.y = 0; g.add(h.root); return { g, h, vus }; }) });
  }

  // ---------- Caméra ----------
  tourner(dx, dy) { this.but.lacet -= dx * 0.0065; this.but.pente = borne(this.but.pente + dy * 0.005, 0.04, 1.45); }
  zoomer(k) { this.but.dist = borne(this.but.dist * k, 1.8, 90); }
  glisser(dx, dy) { const k = this.but.dist * 0.0016, a = this.but.lacet, l = this.but.look; this.suivi = null; l.x += (-dx * cos(a) - dy * sin(a)) * k; l.z += (dx * sin(a) - dy * cos(a)) * k; l.x = borne(l.x, -62, 72); l.z = borne(l.z, -55, 60); }
  vueDuJeu() { const l = this.but.lacet; Object.assign(this.but, { lacet: l - atan2(sin(l), cos(l)), pente: atan2(9.6, 13.4), dist: hypot(9.6, 13.4) }); }
  avance(dt) {
    if (!this.on) return; const { vue: v, but: b, choix: c } = this, k = 1 - Math.exp(-6 * dt); if (this.suivi) b.look.copy(this.suivi.g.getWorldPosition(V())).add(this.suivi.dec);
    v.look.lerp(b.look, k); for (const q of ['lacet', 'pente', 'dist']) v[q] += (b[q] - v[q]) * k; for (const p of this.world.people.values()) p.h.root.visible = false;
    for (const { L } of this.essais.values()) for (const { h, vus } of L) { for (const o of vus.keys()) o.visible = false; h.update(dt, { speed: 0 }); }
    const a = this.anneau; a.visible = !!c && !c.e.centre; if (a.visible) { const r = borne(c.r * 0.8, 0.6, 7), l = this.suivi ? b.look : this.cadrer(c.e, c.i)?.look ?? b.look; a.position.set(l.x, l.y - c.haut / 2 + 0.12, l.z); a.scale.setScalar(r * (1 + sin(this.world.time * 4) * 0.03)); }
  }
  film() { if (!this.on) return null; const v = this.vue, eye = v.look.clone().addScaledVector(this.direction(v.lacet, v.pente), v.dist); eye.y = max(eye.y, -0.6); return { look: v.look, eye, fov: 42 }; }
  tete() { const c = this.choix; if (!c) return null; const l = this.suivi ? this.vue.look : this.cadrer(c.e, c.i)?.look; return l ? this.world.project(V(l.x, l.y + c.haut / 2 + 0.15, l.z)) : null; }

  // ---------- Images ----------
  // Vignettes de la liste : dessinées une par une, juste avant l'image du jeu qui les recouvre aussitôt.
  vignette(e, fait) { this.attente.push({ e, fait }); }
  vignettes() {
    if (!this.on || !this.attente.length) return; const { e, fait } = this.attente.shift(), r = this.world.renderer, [W, H] = VIGNETTE, pr = r.getPixelRatio(), seul = e.montre && !this.exposes.has(e.id), cam = this.camV; if (seul) this.exposer(e);
    const c = this.cadrer(e), a = this.anneau.visible, ombre = r.shadowMap.autoUpdate; if (c) {
      cam.position.copy(c.look).addScaledVector(this.direction(c.lacet, c.pente), c.dist * 0.92); cam.lookAt(c.look); cam.updateMatrixWorld(); this.anneau.visible = false; r.shadowMap.autoUpdate = false; r.setScissorTest(true); r.setViewport(0, 0, W / pr, H / pr); r.setScissor(0, 0, W / pr, H / pr);
      try { this.world.stage.render(cam); const cv = document.createElement('canvas'); [cv.width, cv.height] = VIGNETTE; cv.getContext('2d').drawImage(r.domElement, 0, r.domElement.height - H, W, H, 0, 0, W, H); fait(cv); } finally { r.setScissorTest(false); r.setViewport(0, 0, innerWidth, innerHeight); r.setScissor(0, 0, innerWidth, innerHeight); r.shadowMap.autoUpdate = ombre; this.anneau.visible = a; }
    }
    if (seul) this.ranger(this.choix?.e.id);
  }
  // Photo de la vue, sans la partie cachée par le panneau (part : largeur gardée, de 0 à 1).
  photo(part = 1) {
    const vu = this.anneau.visible; this.anneau.visible = false; this.world.stage.render(this.world.camera); this.anneau.visible = vu; const s = this.world.renderer.domElement, w = Math.round(s.width * part), k = min(1, PHOTO / w), cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(s.height * k); cv.getContext('2d').drawImage(s, 0, 0, w, s.height, 0, 0, cv.width, cv.height);
    return new Promise((ok) => { cv.toBlob(ok, 'image/jpeg', 0.88); });
  }
  etatVue() { const l = this.vue.look, e = this.film().eye; return [l.x, l.y, l.z, e.x, e.y, e.z]; }
}
