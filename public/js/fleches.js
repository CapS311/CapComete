// Flèches posées au sol à un croisement : une par chemin, à cliquer ou à choisir à la manette. Aucun panneau : le jeu reste visible.
import * as THREE from 'three';
import { toon, solid, part } from './geo.js';

const OR = new THREE.Color('#ffb400'), VIF = new THREE.Color('#ffe14d'), ROUGE = new THREE.Color('#ff5a3c'), L = 1.05; // L : demi-longueur
const forme = () => { const s = new THREE.Shape(); s.moveTo(-0.3, -0.95); s.lineTo(0.3, -0.95); s.lineTo(0.3, 0.02); s.lineTo(0.78, 0.02); s.lineTo(0, 0.95); s.lineTo(-0.78, 0.02); s.lineTo(-0.3, 0.02); s.closePath(); return s; };
const volume = (depth, bord) => new THREE.ExtrudeGeometry(forme(), { depth, bevelEnabled: true, bevelThickness: 0.09, bevelSize: bord, bevelSegments: 5, steps: 1 }).rotateX(-Math.PI / 2);
const cle = () => solid([part(new THREE.TorusGeometry(0.17, 0.065, 10, 24), '#7a4a1e', { p: [0, 0, 0.3], r: [Math.PI / 2, 0, 0] }), part(new THREE.CylinderGeometry(0.06, 0.06, 0.62, 10), '#7a4a1e', { p: [0, 0, -0.16], r: [Math.PI / 2, 0, 0] }), part(new THREE.BoxGeometry(0.2, 0.1, 0.09), '#7a4a1e', { p: [0.12, 0, -0.4] }), part(new THREE.BoxGeometry(0.16, 0.1, 0.09), '#7a4a1e', { p: [0.1, 0, -0.22] })]);

// Vers quoi pointent les flèches : la case suivante, ou, quand les cases sont loin l'une de l'autre (Roquettes), la rue un peu plus loin.
// Deux routes qui partent ensemble : on regarde plus loin, jusqu'à ce qu'elles se séparent.
function caps(a, buts) {
  const vers = (b, D) => {
    const t = a.trajets?.[b.id]; if (!t) return b; let i = 1; while (i < t.length - 1 && Math.hypot(t[i][0] - a.x, t[i][2] - a.z) < D) i++;
    const [x, y, z] = t[i], [u, v, w] = t[i - 1], q = Math.hypot(u - a.x, w - a.z), l = Math.hypot(x - u, z - w) || 1, m = Math.min(1, Math.max(0, (D - q) / l)), X = u + (x - u) * m - a.x, Y = v + (y - v) * m - a.y, Z = w + (z - w) * m - a.z, k = 8 / (Math.hypot(X, Z) || 1); return { x: a.x + X * k, y: a.y + Y * k, z: a.z + Z * k };
  };
  for (let D = 8; ; D += 3) { const L = buts.map((b) => vers(b, D)), A = L.map((p) => Math.atan2(p.x - a.x, p.z - a.z)); if (!a.trajets || D > 34 || A.every((u, i) => A.every((v, j) => i === j || Math.abs(Math.atan2(Math.sin(u - v), Math.cos(u - v))) > 0.7))) return new Map(buts.map((b, i) => [b.id, L[i]])); }
}

export class Fleches {
  constructor(monde) { this.monde = monde; this.root = new THREE.Group(); this.root.visible = false; this.liste = []; this.id = null; monde.scene.add(this.root); }
  // Range les chemins de gauche à droite de l'écran (la caméra regarde le nord, ou tourne avec la case : azimut), pour que « droite » aille à droite.
  ranger(ask) { const N = this.monde.board.nodes, a = N[this.monde.people.get(ask.pid)?.node ?? 0], A = this.monde.azimut(this.monde.people.get(ask.pid)), C = caps(a, ask.options.map((o) => N[o.node])), cote = (o) => { const b = C.get(o.node); return ((b.x - a.x) * Math.cos(A) - (b.z - a.z) * Math.sin(A)) / (Math.hypot(b.x - a.x, b.z - a.z) || 1); }; ask.options.sort((p, q) => cote(p) - cote(q)); }
  // Une porte fermée sans clé n'a pas de flèche ; avec une clé, la flèche porte une clé, car elle sera dépensée.
  montrer(ask, mien, fin) {
    if (this.id === ask.id) return; this.cacher(); this.id = ask.id; this.mien = mien; this.fin = fin; this.t = 0;
    const N = this.monde.board.nodes, a = N[this.monde.people.get(ask.pid)?.node ?? 0], A = this.azimut = this.monde.azimut(this.monde.people.get(ask.pid)), g = (this.geos ??= { corps: volume(0.14, 0.1), bord: volume(0.02, 0.24), dessus: new THREE.ShapeGeometry(forme()).rotateX(-Math.PI / 2) });
    const C = caps(a, ask.options.map((o) => N[o.node])); ask.options.forEach((o, i) => { // nord : une flèche qui part derrière le joueur est avancée et levée, sinon il la cache
      if (o.off) return; const b = C.get(o.node), dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1, nord = Math.max(0, -(dx * Math.sin(A) + dz * Math.cos(A)) / d - 0.55), k = (Math.max(1.75, d * 0.5) + nord * 2.6) / d, f = new THREE.Group();
      const corps = new THREE.Mesh(g.corps, toon({ color: OR, emissive: OR, emissiveIntensity: 0.5, roughness: 0.45 })), bord = new THREE.Mesh(g.bord, new THREE.MeshBasicMaterial({ color: '#fff' })), cachee = new THREE.Mesh(g.dessus, new THREE.MeshBasicMaterial({ color: VIF, transparent: true, opacity: 0.6, depthWrite: false, depthFunc: THREE.GreaterDepth }));
      corps.position.y = 0.09; corps.castShadow = true; cachee.position.y = 0.36; cachee.renderOrder = 6; f.add(corps, bord, cachee); if (o.door) { const c = cle(); c.position.set(0, 0.36, 0.1); f.add(c); } // cachee : la partie derrière un personnage ou un décor reste devinable
      f.rotation.order = 'YXZ'; f.rotation.set(Math.atan2(b.y - a.y, d), Math.atan2(-dx, -dz), 0); f.userData = { i, x: a.x + dx * k, y: a.y + (b.y - a.y) * k + 0.3 + nord * 1.6, z: a.z + dz * k, ux: dx / d, uz: dz / d, corps, vif: 0 };
      this.root.add(f); this.liste.push(f);
    });
    this.avance(0);
  }
  viser(i) { this.i = i; }
  cacher() { if (this.id === null) return; this.id = null; this.root.visible = false; for (const f of this.liste) { f.traverse((o) => { o.material?.dispose(); if (o.geometry && !Object.values(this.geos).includes(o.geometry)) o.geometry.dispose(); }); f.removeFromParent(); } this.liste = []; }
  // Flèche sous la souris ou le doigt : indice du chemin, ou -1.
  sous(x, y) {
    if (!this.root.visible) return -1; let mieux = -1, dist = 1;
    for (const f of this.liste) {
      const u = f.userData, [cx, cy] = this.monde.project(f.position), l = Math.max(...[-1, 1].map((s) => { const [px, py] = this.monde.project(new THREE.Vector3(u.x + u.ux * L * s, u.y, u.z + u.uz * L * s)); return Math.hypot(px - cx, py - cy); }), ...[-1, 1].map((s) => { const [px, py] = this.monde.project(new THREE.Vector3(u.x - u.uz * 0.9 * s, u.y, u.z + u.ux * 0.9 * s)); return Math.hypot(px - cx, py - cy); }));
      const q = Math.hypot(x - cx, y - cy) / Math.max(40, l * 1.15); if (q < dist) { dist = q; mieux = u.i; }
    }
    return mieux;
  }
  // Stick ou touches : gauche et droite passent d'une flèche à l'autre ; haut et bas prennent celle qui part le plus par là.
  vers(x, z, cur) {
    if (x) { const k = this.liste.findIndex((f) => f.userData.i === cur) + x; return this.liste[k]?.userData.i ?? cur; }
    let mieux = cur, s = 0.25; for (const { userData: u } of this.liste) { const v = (u.ux * Math.sin(this.azimut) + u.uz * Math.cos(this.azimut)) * z; if (v > s) { s = v; mieux = u.i; } } return mieux;
  }
  avance(dt) {
    if (this.id === null) return; this.root.visible = !this.monde.overview && !this.monde.arena; this.t += dt; const presse = this.mien && this.fin && this.fin - performance.now() < 6000, entree = Math.min(1, this.t / 0.28), pousse = 1 - (1 - entree) ** 3 * Math.cos(entree * 5);
    for (const f of this.liste) {
      const u = f.userData, choisie = this.mien && u.i === this.i; u.vif += ((choisie ? 1 : 0) - u.vif) * (1 - Math.exp(-14 * dt)); const bat = 0.5 + 0.5 * Math.sin(this.t * (presse ? 14 : 5)), avant = u.vif * bat * 0.28;
      f.position.set(u.x + u.ux * avant, u.y + u.vif * 0.1, u.z + u.uz * avant); f.scale.setScalar(Math.max(0.01, pousse) * (1.05 + u.vif * 0.25));
      const m = u.corps.material; m.color.copy(OR).lerp(VIF, u.vif); if (presse) m.color.lerp(ROUGE, bat * 0.8); m.emissive.copy(m.color); m.emissiveIntensity = 0.5 + 0.3 * bat + u.vif * 0.2;
    }
  }
}
