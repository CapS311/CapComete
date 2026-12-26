// Gains de pièces sur le plateau : une vraie pièce tombe sur le joueur pour chaque pièce gagnée, rebondit à ses pieds, puis tout le tas file dans sa poche.
import * as THREE from 'three';
import { part, solid } from './geo.js';
import { GAIN, pas, chute } from '/shared/gains.js';

const { PI, sin, cos, min, max, hypot, floor } = Math, MAX = 400, HAUT = 7.2, TETE = 2.2, SOL = 0.09, REBOND = 0.46, PETIT = 0.2, RANGE = 0.38, TAILLE = 1.15;
const borne = (v) => max(0, min(1, v)), doux = (k) => { k = borne(k); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k, OR = 2.39996; // OR : angle d'or, pour un tas bien réparti
const POCHE = 0.62; // après la dernière pièce : le temps qu'elle finisse de rebondir

function modele() { // la même pièce que celle du Coup du sort : tranche ronde, étoile en relief
  const s = new THREE.Shape(Array.from({ length: 10 }, (_, i) => { const a = (i * PI) / 5, r = i % 2 ? 0.078 : 0.15; return new THREE.Vector2(sin(a) * r, cos(a) * r); }));
  const et = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }); et.deleteAttribute('uv');
  return solid([part(new THREE.TorusGeometry(0.27, 0.05, 10, 28), '#ffb61f'), part(new THREE.CylinderGeometry(0.27, 0.27, 0.1, 28).rotateX(PI / 2), '#ffd23f'), part(et, '#ff9f1c', { p: [0, 0, 0.045] }), part(et, '#ff9f1c', { p: [0, 0, -0.045], r: [0, PI, 0] })], { emissive: '#ff9a1f', emissiveIntensity: 0.35, roughness: 0.35 });
}

export class Gains {
  constructor(world) {
    this.world = world; this.l = []; const m = modele();
    this.mesh = new THREE.InstancedMesh(m.geometry, m.material, MAX); this.mesh.castShadow = true; this.mesh.frustumCulled = false; this.mesh.count = 0; world.scene.add(this.mesh);
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.p = new THREE.Vector3(); this.s = new THREE.Vector3();
  }
  // tinte : une pièce vient de toucher le joueur ; fini : la dernière est tombée, le « + » peut s'afficher.
  verse(pid, n, { tinte, fini } = {}) {
    const g = { pid, n, tinte, fini, t0: performance.now(), pas: pas(n), fin: chute(n), vues: 0, pieces: Array.from({ length: min(n, MAX) }, (_, i) => {
      const a = i * OR + Math.random() * 0.5, r = mix(0.72, 1.12, Math.random()), x = (Math.random() - 0.5) * 0.8, z = (Math.random() - 0.5) * 0.5;
      return { x, z, h: TETE - hypot(x, z) * 1.3, bx: sin(a) * r, bz: cos(a) * r, tour: Math.random() * 6, vite: 9 + Math.random() * 6, couche: (Math.random() - 0.5) * 0.3 };
    }) };
    this.l.push(g); return g;
  }
  retenu(pid) { let k = 0; for (const g of this.l) if (g.pid === pid) k += g.n - g.vues; return k; } // pièces encore en l'air, pas encore comptées sur sa carte
  fete(pid) { return this.l.some((g) => g.pid === pid && g.vues > 0); }
  vide() { this.l = []; this.mesh.count = 0; }
  avance() {
    if (!this.l.length) { this.mesh.count = 0; return; }
    const now = performance.now(); let k = 0;
    for (const g of [...this.l]) {
      const t = (now - g.t0) / 1000, vues = t < GAIN.CHUTE ? 0 : g.pas ? min(g.n, floor((t - GAIN.CHUTE) / g.pas + 1e-6) + 1) : g.n;
      if (vues > g.vues) { g.vues = vues; g.tinte?.(vues); if (vues === g.n) g.fini?.(); }
      if (t > g.fin + POCHE + RANGE) { this.l.splice(this.l.indexOf(g), 1); continue; }
      const o = this.world.people.get(g.pid); if (!o?.h.root.visible) continue;
      const { x: X, z: Z } = o.h.root.position, Y = o.h.root.position.y - (o.haut || 0), range = t - g.fin - POCHE;
      g.pieces.forEach((c, i) => {
        const u = t - i * g.pas; if (u <= 0 || k >= MAX) return; let x = c.x, z = c.z, y, rx = u * c.vite * 0.45, ry = c.tour + u * c.vite, s = TAILLE;
        if (u < GAIN.CHUTE) { const f = u / GAIN.CHUTE; y = mix(HAUT, c.h, f * f); s *= doux(f * 5); }
        else {
          const v = u - GAIN.CHUTE, a = borne(v / REBOND), b = borne((v - REBOND) / PETIT), plat = doux(v / (REBOND + PETIT));
          x = mix(c.x, c.bx, a * 0.88 + b * 0.12); z = mix(c.z, c.bz, a * 0.88 + b * 0.12);
          y = mix(c.h, SOL, a * a) + sin(a * PI) * 0.55 + sin(b * PI) * 0.16 + (i % 7) * 0.012;
          rx = mix(rx, Math.round(rx / PI - 0.5) * PI + PI / 2 + c.couche, plat); ry = mix(ry, c.tour, plat * plat);
        }
        if (range > 0) { const f = doux(range / RANGE); x *= 1 - f; z *= 1 - f; y = mix(y, 1.1, f) + sin(f * PI) * 0.5; s *= 1 - f * f * 0.95; ry += f * 8; }
        this.mesh.setMatrixAt(k++, this.m.compose(this.p.set(X + x, Y + y, Z + z), this.q.setFromEuler(this.e.set(rx, ry, 0, 'YXZ')), this.s.setScalar(s)));
      });
    }
    this.mesh.count = k; this.mesh.instanceMatrix.needsUpdate = true;
  }
}
