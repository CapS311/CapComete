// Décors des mini-jeux. Chaque arène expose root, cam et update(extra, dt).
import * as THREE from 'three';
import { ZONE_COLORS, TEAM_COLORS } from '/shared/content.js';
import { BOUSCULADE, COULEUR, DALLES, PEINTURE, hexes, lireToile } from '/shared/arenes.js';
import { buildBousculade, bousculadeReady } from './arenes/bousculade.js';
import { buildDalles, dallesReady } from './arenes/dalles.js';
import { buildPluie, pluieReady } from './arenes/pluie.js';
import { buildPhare, phareReady } from './arenes/phare.js';
import { buildCouleur, couleurReady } from './arenes/couleur.js';
import { buildPeinture, peintureReady } from './arenes/peinture.js';
import { buildProut, proutReady } from './arenes/prout.js';
import { buildPage } from './arenes/page.js';
import { buildBoule, bouleReady } from './arenes/boule.js';
import { buildVent, ventReady } from './arenes/vent.js';
import { buildVolee, voleeReady } from './arenes/volee.js';
import { buildExtincteur, extincteurReady } from './arenes/extincteur.js';
import { buildCache, cacheReady } from './arenes/cache.js';
import { buildBain, bainReady } from './arenes/bain.js';
import { buildHockey, hockeyReady } from './arenes/hockey.js';
import { buildPipi } from './arenes/pipi.js';
import { buildCourse, courseReady } from './arenes/course.js';
import { buildChat, chatReady } from './arenes/chat.js';
import { buildFoudre, foudreReady } from './arenes/foudre.js';
import { buildSlip, slipReady } from './arenes/slip.js';
import { buildLiane, lianeReady } from './arenes/liane.js';
import { buildNeige, neigeReady } from './arenes/neige.js';
import { buildMetro, metroReady } from './arenes/metro.js';
import { buildMoches, mochesReady } from './arenes/moches.js';
import { buildRot, rotReady } from './arenes/rot.js';
import { buildTrone, troneReady } from './arenes/trone.js';
import { buildPerruque, perruqueReady } from './arenes/perruque.js';
import { buildAscenseur, ascenseurReady } from './arenes/ascenseur.js';
import { buildFromage, fromageReady } from './arenes/fromage.js';
import { buildFiente, fienteReady } from './arenes/fiente.js';
import { buildTransat, transatReady } from './arenes/transat.js';
import { buildCanons, canonsReady } from './arenes/canons.js';
import { buildNez, nezReady } from './arenes/nez.js';
import { buildLivraison, livraisonReady } from './arenes/livraison.js';
import { buildCaddie, caddieReady } from './arenes/caddie.js';
import { buildTonneaux, tonneauxReady } from './arenes/tonneaux.js';
import { buildBeton, betonReady } from './arenes/beton.js';
import { buildMenteur, menteurReady } from './arenes/menteur.js';
import { buildPeluches, peluchesReady } from './arenes/peluches.js';
import { buildPanne, panneReady } from './arenes/panne.js';
import { buildLucioles, luciolesReady } from './arenes/lucioles.js';
import { part, solid, toon, merge, canvasTexture } from './geo.js';
import { lot1, LOT1_CAM } from './arena-lot1.js';

const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), V = (x, y, z) => new THREE.Vector3(x, y, z);

function disc(r, top, side) {
  const g = solid([
    part(new THREE.CylinderGeometry(r, r, 0.4, 56), top, { p: [0, -0.2, 0] }),
    part(new THREE.CylinderGeometry(r * 0.99, r * 0.45, 3, 56), side, { p: [0, -1.9, 0] }),
  ]);
  const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.45, r - 0.15, 64).rotateX(-Math.PI / 2), toon({ color: '#fff8ea' }));
  ring.position.y = 0.012; ring.receiveShadow = true; g.add(ring);
  return g;
}
// Grille de dalles animées : set(i, couleur, hauteur visée)
function tiles(n, size, gap = 0.08) {
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(size - gap, 0.5, size - gap), toon({ roughness: 0.6 }), n * n);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  const y = new Float32Array(n * n), c = new THREE.Color();
  return {
    mesh,
    draw(dt, look) {
      for (let i = 0; i < n * n; i++) {
        const [color, goal, shake] = look(i);
        y[i] += (goal - y[i]) * Math.min(1, dt * (goal < y[i] ? 5 : 12));
        const s = shake ? Math.sin(performance.now() / 18 + i) * 0.05 : 0, k = goal < -5 && y[i] < -8 ? 0.001 : 1;
        mesh.setMatrixAt(i, m4.compose(V(((i % n) - n / 2 + 0.5) * size + s, y[i] - 0.25, (Math.floor(i / n) - n / 2 + 0.5) * size), q0, V(k, k, k)));
        mesh.setColorAt(i, c.set(color));
      }
      mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
    },
  };
}

const BUILD = {
  bousculade(root) {
    const d = disc(9, '#ffb84d', '#c4643a'); root.add(d);
    let r = 9;
    return (x, dt) => { r += (BOUSCULADE.R[x.k] - r) * Math.min(1, dt * 10); d.scale.set(r / 9, 1, r / 9); };
  },
  dalles(root) {
    const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(DALLES.S * 0.95, DALLES.S * 0.95, 0.5, 6), toon({ roughness: 0.6 }), 169), c = new THREE.Color(); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; root.add(m); let g = null;
    return (x) => { if (g?.n !== x.n) g = hexes(x.n); m.count = g.cells.length; g.cells.forEach(([px, pz], i) => { const v = x.g[i], k = v === '2' ? 0 : v === '3' ? 0.5 : 1; m.setMatrixAt(i, m4.compose(V(px, -0.25, pz), q0, V(k, k, k))); m.setColorAt(i, c.set(v === '1' ? '#ff6b57' : i % 2 ? '#7fd8d0' : '#a8ebe0')); }); m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; };
  },
  pluie(root) {
    root.add(disc(10.2, '#7ccf6a', '#a5714a'));
    const live = new Map(), coin = new THREE.CylinderGeometry(0.38, 0.38, 0.1, 22).rotateX(Math.PI / 2);
    const gold = toon({ color: '#ffcb35', emissive: '#c67a00', emissiveIntensity: 0.35, roughness: 0.3 });
    const gem = toon({ color: '#6fe6ff', emissive: '#1f8fff', emissiveIntensity: 0.4, flatShading: true });
    const bomb = merge([part(new THREE.SphereGeometry(0.5, 16, 12), '#2a2440'), part(new THREE.CylinderGeometry(0.13, 0.16, 0.2, 10), '#8d86a8', { p: [0, 0.52, 0] }), part(new THREE.SphereGeometry(0.11, 8, 6), '#ff7a2b', { p: [0, 0.7, 0] })]);
    const bombMat = toon({ vertexColors: true, roughness: 0.4 }), octa = new THREE.OctahedronGeometry(0.45);
    const spot = new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2);
    return (x, dt) => {
      const seen = new Set();
      for (const [id, k, px, py, pz] of x.o) {
        seen.add(id);
        let o = live.get(id);
        if (!o) {
          const mesh = new THREE.Mesh(k % 2 ? bomb : k === 2 ? octa : coin, k % 2 ? bombMat : k === 2 ? gem : gold);
          mesh.castShadow = true; mesh.position.set(px, py, pz);
          const mark = new THREE.Mesh(spot, new THREE.MeshBasicMaterial({ color: k % 2 ? '#ff2f3d' : '#1b2250', transparent: true, opacity: 0.3, depthWrite: false }));
          mark.position.set(px, 0.02, pz); root.add(mesh, mark); live.set(id, o = { mesh, mark, k });
        }
        o.mesh.position.y += (py - o.mesh.position.y) * Math.min(1, dt * 16);
        o.mesh.rotation.y += dt * 4;
        o.mark.scale.setScalar(o.k === 1 ? 1.8 : o.k === 3 ? 2.8 : 0.5);
      }
      for (const [id, o] of live) if (!seen.has(id)) { root.remove(o.mesh, o.mark); o.mark.material.dispose(); live.delete(id); }
    };
  },
  rayon(root) {
    root.add(disc(9.2, '#8fa6ff', '#4a4f9c'));
    root.add(solid([
      ...[0, 1, 2, 3].map((i) => part(new THREE.CylinderGeometry(0.95 - i * 0.13, 1.08 - i * 0.13, 0.9, 20), i % 2 ? '#fff4de' : '#ff5a5f', { p: [0, 0.45 + i * 0.9, 0] })),
      part(new THREE.CylinderGeometry(0.75, 0.75, 0.15, 20), '#1b2250', { p: [0, 3.65, 0] }), part(new THREE.ConeGeometry(0.7, 0.7, 20), '#1b2250', { p: [0, 4.75, 0] }),
    ]));
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.75, 16), new THREE.MeshBasicMaterial({ color: '#fff2a8' })); lamp.position.y = 4.05; root.add(lamp);
    const arm = new THREE.Group();
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 17.6), new THREE.MeshBasicMaterial({ color: '#ffe14d' })); beam.castShadow = true;
    const halo = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.6, 17.6), new THREE.MeshBasicMaterial({ color: '#ff8a2b', transparent: true, opacity: 0.35, depthWrite: false }));
    arm.add(beam, halo); arm.position.y = 0.35; root.add(arm);
    let a = null;
    return (x, dt) => { a = a === null ? x.a : a + (x.a - a) * Math.min(1, dt * 18); arm.rotation.y = a; };
  },
  couleur(root) {
    let t = null, n = 0;
    return (x, dt) => { if (n !== x.n) { if (t) root.remove(t.mesh); n = x.n; t = tiles(n, COULEUR.S, 0.12); root.add(t.mesh); } t.draw(dt, (i) => [ZONE_COLORS[x.c[i]][1], x.s === 2 && +x.c[i] !== x.w ? -10 : 0, false]); };
  },
  peinture(root) {
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), toon({ color: '#ffffff' })); sol.receiveShadow = true; root.add(sol); let tex = null, data = null, cases = null; const tons = [...TEAM_COLORS, '#f3ead6'].map((c) => new THREE.Color(c).convertLinearToSRGB().toArray().map((v) => v * 255));
    return (x) => { const [nx, nz] = x.d, n = nx * nz; if (cases?.length !== n) { data = new Uint8Array(n * 4).fill(255); cases = new Uint8Array(n); tex = new THREE.DataTexture(data, nx, nz); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = true; sol.material.map = tex; sol.material.needsUpdate = true; sol.scale.set(nx * PEINTURE.C, 1, nz * PEINTURE.C); } lireToile(x.g, n, cases); for (let k = 0; k < n; k++) data.set(tons[cases[(nz - 1 - Math.floor(k / nx)) * nx + k % nx]], k * 4); tex.flipY = false; tex.needsUpdate = true; };
  },
  boule(root) { // version simple, si le décor sculpté ne se charge pas
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(16, 60).rotateX(-Math.PI / 2), toon({ color: '#e8b27a' })), b = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), toon({ color: '#b57848' })), pierre = new THREE.BoxGeometry(1, 1.2, 1.2), gris = toon({ color: '#7560b0' }), l = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(pierre, gris); root.add(m); return m; }); root.add(sol, b);
    return (x) => { b.scale.setScalar(x.X * 1.06); b.position.y = x.X * 0.76; b.rotation.x = x.c / x.X; l.forEach((m, i) => { const o = x.o[i]; m.visible = !!o; if (o) { m.position.set(o[2], 0.5, o[3] - x.c); m.scale.x = [1.6, 3.8, 1, 2.1][o[1]]; } }); };
  },
  prout(root) { root.add(disc(9, '#f0c08c', '#b9774a')); return () => {}; },
  vent(root) { root.add(disc(9, '#f7dca0', '#d9a566')); return () => {}; },
  volee(root) { root.add(disc(12, '#7fd05a', '#4f9a3f')); return () => {}; },
  bain(root) { root.add(disc(9, '#bfeee6', '#6cc6ff')); return () => {}; },
  extincteur(root) { root.add(disc(9, '#ffd8a8', '#e8674f')); return () => {}; },
  cache(root) { root.add(disc(12, '#e8b878', '#a5714a')); return () => {}; },
  chat(root) {
    root.add(disc(9.8, '#c9a7f2', '#5b3f8f'));
    const mark = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.09, 8, 32).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffc62e' }));
    const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32), toon({ color: '#ffc93a', emissive: '#ff9a1f', emissiveIntensity: 0.8, flatShading: true }));
    root.add(mark, gem);
    return (x, dt, people) => {
      const o = people.get(x.s)?.h.root.position; if (!o) return;
      mark.position.set(o.x, 0.06, o.z); mark.visible = !x.k || performance.now() % 240 < 120;
      gem.position.set(o.x, o.y + 3.05, o.z); gem.rotation.y += dt * 3;
    };
  },
  lucioles(root) {
    root.add(disc(9.9, '#3f7a63', '#2a4a4f'));
    for (const t of [0, 1]) {
      const base = new THREE.Mesh(new THREE.CircleGeometry(1.9, 36).rotateX(-Math.PI / 2), toon({ color: TEAM_COLORS[t] })); base.position.set(t ? 7.5 : -7.5, 0.02, 0); base.receiveShadow = true;
      const post = solid([part(new THREE.CylinderGeometry(0.09, 0.12, 2.2, 8), '#2a2440', { p: [0, 1.1, 0] }), part(new THREE.SphereGeometry(0.5, 16, 12), TEAM_COLORS[t], { p: [0, 2.5, 0], s: [1, 1.2, 1] })]);
      post.position.set(t ? 9 : -9, 0, 0); root.add(base, post);
    }
    const geo = new THREE.SphereGeometry(0.2, 12, 9), mat = new THREE.MeshBasicMaterial({ color: '#fff27a' }), live = new Map(), held = new Map();
    const get = (m, k) => { let o = m.get(k); if (!o) { m.set(k, o = new THREE.Mesh(geo, mat)); root.add(o); o.fresh = true; } return o; };
    return (x, dt, people) => {
      const t = performance.now() / 300, seen = new Set();
      for (const [id, fx, fz] of x.f) {
        seen.add(id); const o = get(live, id), y = 0.8 + Math.sin(t + id) * 0.25;
        if (o.fresh) { o.position.set(fx, y, fz); o.fresh = false; }
        o.position.lerp(V(fx, y, fz), Math.min(1, dt * 12));
      }
      for (const [id, o] of live) if (!seen.has(id)) { root.remove(o); live.delete(id); }
      for (const [pid, n] of x.c) { const at = people.get(pid)?.h.root.position; for (let i = 0; i < 3; i++) { const o = get(held, pid * 4 + i); o.visible = i < n && !!at; if (at) o.position.set(at.x + Math.cos(t + i * 2.1) * 0.75, at.y + 1.3, at.z + Math.sin(t + i * 2.1) * 0.75); } }
    };
  },
  course(root) {
    root.add(solid([
      part(new THREE.BoxGeometry(36, 1, 16), '#7ccf6a', { p: [0, -0.56, 0] }), part(new THREE.BoxGeometry(34, 1, 14), '#e8794f', { p: [0, -0.5, 0] }),
      ...Array.from({ length: 9 }, (_, i) => part(new THREE.BoxGeometry(34, 0.02, 0.08), '#fff4de', { p: [0, 0.01, (i - 4) * 1.7] })),
      ...[-7, 7].map((z) => part(new THREE.CylinderGeometry(0.16, 0.16, 4, 10), '#fff4de', { p: [14, 2, z] })), part(new THREE.BoxGeometry(0.2, 1, 14.4), '#ff5a5f', { p: [14, 3.9, 0] }),
    ]));
    const line = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 14).rotateX(-Math.PI / 2), toon({ map: canvasTexture(48, 512, (c) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 32; j++) { c.fillStyle = (i + j) % 2 ? '#1b2250' : '#fff'; c.fillRect(i * 16, j * 16, 16, 16); } }) }));
    line.position.set(14, 0.025, 0); line.receiveShadow = true; root.add(line);
    return () => {};
  },
  ...lot1(disc),
};
const CAM = { ...LOT1_CAM, boule: [0, 11, 27], course: [0, 14.5, 23], peinture: [0, 18, 14], bousculade: [0, 14, 15.5], rayon: [0, 13.5, 16], pluie: [0, 14.5, 16], chat: [0, 14.5, 16], lucioles: [0, 14.5, 16] };

export function buildArena(id, renderer) {
  if (id === 'bousculade' && bousculadeReady()) return buildBousculade(renderer);
  if (id === 'dalles' && dallesReady()) return buildDalles(renderer);
  if (id === 'pluie' && pluieReady()) return buildPluie(renderer);
  if (id === 'rayon' && phareReady()) return buildPhare(renderer);
  if (id === 'couleur' && couleurReady()) return buildCouleur(renderer);
  if (id === 'peinture' && peintureReady()) return buildPeinture(renderer);
  if (id === 'prout' && proutReady()) return buildProut(renderer);
  if (id === 'page') return buildPage();
  if (id === 'bain' && bainReady()) return buildBain(renderer);
  if (id === 'pipi') return buildPipi(renderer);
  if (id === 'boule' && bouleReady()) return buildBoule(renderer);
  if (id === 'vent' && ventReady()) return buildVent(renderer);
  if (id === 'volee' && voleeReady()) return buildVolee(renderer);
  if (id === 'extincteur' && extincteurReady()) return buildExtincteur(renderer);
  if (id === 'cache' && cacheReady()) return buildCache(renderer);
  if (id === 'lucioles' && luciolesReady()) return buildLucioles(renderer);
  if (id === 'foudre' && foudreReady()) return buildFoudre(renderer);
  if (id === 'slip' && slipReady()) return buildSlip(renderer);
  if (id === 'metro' && metroReady()) return buildMetro(renderer);
  if (id === 'liane' && lianeReady()) return buildLiane(renderer);
  if (id === 'neige' && neigeReady()) return buildNeige(renderer);
  if (id === 'moches' && mochesReady()) return buildMoches(renderer);
  if (id === 'rot' && rotReady()) return buildRot(renderer);
  if (id === 'trone' && troneReady()) return buildTrone(renderer);
  if (id === 'perruque' && perruqueReady()) return buildPerruque(renderer);
  if (id === 'ascenseur' && ascenseurReady()) return buildAscenseur(renderer);
  if (id === 'fromage' && fromageReady()) return buildFromage(renderer);
  if (id === 'fiente' && fienteReady()) return buildFiente(renderer);
  if (id === 'transat' && transatReady()) return buildTransat(renderer);
  if (id === 'canons' && canonsReady()) return buildCanons(renderer);
  if (id === 'nez' && nezReady()) return buildNez(renderer);
  if (id === 'livraison' && livraisonReady()) return buildLivraison(renderer);
  if (id === 'beton' && betonReady()) return buildBeton(renderer);
  if (id === 'menteur' && menteurReady()) return buildMenteur(renderer);
  if (id === 'peluches' && peluchesReady()) return buildPeluches(renderer);
  if (id === 'caddie' && caddieReady()) return buildCaddie(renderer);
  if (id === 'tonneaux' && tonneauxReady()) return buildTonneaux(renderer);
  if (id === 'panne' && panneReady()) return buildPanne(renderer);
  if (id === 'chat' && chatReady()) return buildChat(renderer);
  if (id === 'course' && courseReady()) return buildCourse(renderer);
  if (id === 'hockey' && hockeyReady()) return buildHockey(renderer);
  const root = new THREE.Group(), update = BUILD[id](root);
  return { id, root, update, label: update.label, stagger: update.stagger, cam: CAM[id] || [0, 17, 17] };
}

export function buildPodium() {
  const root = new THREE.Group();
  root.add(disc(7, '#ffb84d', '#a4508b'));
  root.add(solid([[0, 1.8, '#ffc62e'], [-2.3, 1.2, '#cfd6e6'], [2.3, 0.8, '#d98b52']].map(([x, h, c]) => part(new THREE.BoxGeometry(2.1, h, 2), c, { p: [x, h / 2, 0] }))));
  return { id: 'podium', root, update() {}, cam: [0, 5.5, 14] };
}
