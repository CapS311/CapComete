// L'avenue d'Extincteur Express (ville : blender/avenue.py ; grande fin : blender/extincteur.py) : tronçons réutilisés sans fin, immeubles groupés, obstacles qui valsent. Construite une fois, réutilisée d'une manche à l'autre.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { OBJETS, PAS, hasard as tirage, autour, FEU, VOITURE, PANNEAU, CANAPE, AUVENT, TRAMPOLINE, HOTDOG } from '/shared/extincteur.js';
import { packMaterials, packMeshes, bake } from '../../brume/paquet.js';
import { matieres } from './matieres.js';
import { effets } from '../prout/effets.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = (c, k = 1) => new THREE.Color(c).multiplyScalar(k), TAU = Math.PI * 2, borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), doux = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k, hasard = (i, k = 0) => tirage(77, i, k);
export const MOUSSE = ['#ffffff', '#f4fbff', '#e4f4ff'].map((c) => C(c)), FEUX = ['#ffdc5e', '#ffc14d', '#ff8a2a', '#ff5a2a'].map((c) => C(c)), FUMEE = ['#8d8492', '#a89ba2', '#6f6878'].map((c) => C(c));
export const MER = V(3000, 0, 0), ESPACE = V(6000, 0, 0); // les deux autres plateaux de la grande fin, loin de la ville
const AVANT = 7, FACADES = ['imm0', 'imm1', 'imm2', 'imm3', 'imm4', 'imm5', 'imm6'], HAUTS = [20.4, 28.2, 22, 38, 18.6, 24.6, 32]; // hauteurs des façades, pour leurs ombres
const DETAILS = ['fin', 'mfin', 'lumiere', 'lueur', 'vitrine'], NET = 3; // au-delà de NET tronçons, les petites pièces ne sont plus dessinées

export function avenue(ville, pack, gags, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), R = matieres(renderer), geo = (n) => pack.find((p) => p.name === n).geo;
  const model = (n, ombre = true) => { const src = [ville, pack, gags].find((l) => l.some((p) => p.name === n)), g = packMeshes(src.filter((p) => p.name === n), src === ville ? R : M); g.traverse((o) => { if (o.isMesh) { o.castShadow = ombre && !DETAILS.includes(ville.find((p) => p.geo === o.geometry)?.mat); o.userData.partage = true; } }); return g; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), sz = V(), lots = {};
  // Un modèle répété : une série par matière.
  const serie = (n, max, ombre = false) => { lots[n] = ville.filter((p) => p.name === n).map(({ geo: g, mat }) => { const m = new THREE.InstancedMesh(g, R[mat], max); m.frustumCulled = false; m.count = 0; m.castShadow = ombre && !DETAILS.includes(mat); m.receiveShadow = !['lumiere', 'lueur', 'vitrine'].includes(mat); m.userData.detail = DETAILS.includes(mat); if (mat === 'vitrine') m.renderOrder = 1; root.add(m); return m; }); };
  serie('rue', 10); for (const n of FACADES) serie(n, 60); for (let k = 0; k < 4; k++) serie(`loin${k}`, 150); for (const [n, k] of [['lampadaire', 80], ['arbre', 80], ['borne', 30], ['boite', 30], ['kiosque', 20]]) serie(n, k, true);
  // Les immeubles portent leur ombre sur l'avenue par un simple bloc, dessiné dans l'image des ombres seulement.
  const masses = new THREE.InstancedMesh(new THREE.BoxGeometry(12.6, 1, 10.4).translate(0, 0.5, -5.7), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 90); masses.frustumCulled = false; masses.castShadow = true; root.add(masses);
  const placer = (m) => { if (m.count < m.instanceMatrix.count) { m.setMatrixAt(m.count++, m4); return true; } return false; }, ton = new THREE.Color();
  const pose = (n, x, y, z, ry = 0, s = 1, sy = s, loin = false, teinte = 1) => { m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(0, ry, 0)), sz.set(s, sy, s)); for (const m of lots[n]) if (!(loin && m.userData.detail) && placer(m) && teinte !== 1) m.setColorAt(m.count - 1, ton.setScalar(teinte)); };
  const plaine = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#6f7072', roughness: 1 })); plaine.position.set(0, -0.35, -200); root.add(plaine);
  const toit = model('toit'); root.add(toit); const bbq = model('barbecue'); root.add(bbq);
  // Rue visible : quelques tronçons autour de la caméra. « large » : ville entière, pour les vues du ciel.
  let ici = null, grand = null;
  function tronconner(z, large = false) {
    const s = Math.max(0, Math.floor(-z / PAS) - 1); if (s === ici && large === grand) return; ici = s; grand = large; for (const l of Object.values(lots)) for (const m of l) m.count = 0; masses.count = 0;
    for (let i = s; i <= s + AVANT; i++) {
      const z0 = -i * PAS; pose('rue', 0, 0, z0); const h = (k) => hasard(i, k);
      for (const c of [-1, 1]) {
        for (let k = 0; k < 4; k++) { const n = (i * 4 + k * 3 + (c > 0 ? 2 : 0)) % FACADES.length, x = c * 14, z = z0 - 15.4 - k * 12.75, sy = 0.95 + h(k + 20 + c) * 0.1; pose(FACADES[n], x, 0, z, -c * Math.PI / 2, 1, sy, i - s > NET, 0.86 + h(k + 90 + c) * 0.2); m4.compose(at.set(x, 0, z), q, sz.set(1, HAUTS[n] * sy, 1)); placer(masses); }
        for (let r = 0; r < 4; r++) pose('lampadaire', c * 11, 0.18, z0 - 12.5 - r * 13, -c * Math.PI / 2);
        for (let r = 0; r < 3; r++) if (h(r + 40 + c * 4) < 0.7) pose('arbre', c * 12.9, 0.18, z0 - 18.5 - r * 13, r, 0.8);
        if (h(50 + c) < 0.7) pose('borne', c * 11.2, 0.18, z0 - 30, -c * Math.PI / 2); if (h(54 + c) < 0.5) pose('boite', c * 11.4, 0.18, z0 - 43.5, -c * Math.PI / 2); if (h(58 + c) < 0.35) pose('kiosque', c * 12.6, 0.18, z0 - 55.5, -c * Math.PI / 2);
        pose(`loin${Math.floor(h(c + 93) * 4)}`, c * 82, 0, z0 - 4.5, 0, 1, 0.8); // un immeuble ferme la rue de traverse
        const n = large ? 7 : 2; for (let k = 0; k < n; k++) for (let r = 0; r < 3; r++) { const a = 80 + k * 9 + r + c * 40; if (k > 1 && h(a + 3) < 0.25) continue; pose(`loin${Math.floor(h(a) * 4) % 4}`, c * (35 + k * 19), 0, z0 - 18 - r * 17, 0, 1, 0.7 + h(a + 1) * 0.6); }
      }
    }
    if (s === 0) for (let k = -4; k <= 4; k++) for (let r = 0; r < 2; r++) if (Math.abs(k) > 1 || r) pose(`loin${(k * 3 + r + 20) % 4}`, k * 21, 0, 12 + r * 24 + (r ? 6 : 0), 0, 1, 0.85);
    for (const l of [...Object.values(lots), [masses]]) for (const m of l) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }

  // ---------- Obstacles ----------
  const reserve = new Map(), poses_ = new Map(), hommes = [];
  const NOMS = ['taxi', null, 'bus', 'panneau', 'feu', 'canape', 'trampoline', 'auvent', 'hotdog'];
  const nomDe = (o) => (o[1] === VOITURE ? `voiture${o[0] % 3}` : NOMS[o[1]]);
  const prendre = (n) => { const l = reserve.get(n) ?? reserve.set(n, []).get(n), m = l.pop() ?? (() => { const g = new THREE.Group(), i = model(n); g.add(i); g.rotation.order = 'YXZ'; root.add(g); return g; })(); m.visible = true; m.userData.nom = n; return m; };
  const rendre = (m) => { m.visible = false; reserve.get(m.userData.nom).push(m); };
  const touches = new Map(); // obstacles percutés : numéro → { t, vx, v }
  const calme = { d: 0, k: 0 }; // place dégagée autour d'un joueur arrêté
  function circuler(g, d, T, dt, avance = 170, arret = false) {
    calme.k = arret ? Math.min(1, calme.k + dt * 4) : 0;
    const la = new Set(); autour(g, d, T, 14, avance, (o, od) => {
      if (od > d + avance || od < d - 14) return; la.add(o[0]); let m = poses_.get(o[0]); if (!m) { m = prendre(nomDe(o)); poses_.set(o[0], m); }
      const c = touches.get(o[0]), s = o[1], a = c ? (c.t += dt) : 0; let x = o[2], y = s === HOTDOG || s === AUVENT ? 0.1 : 0, z = -od, rx = 0, ry = o[4] < 0 ? Math.PI : 0, rz = 0; m.scale.setScalar(1);
      if (s === FEU) { ry = 0; const p = o[2] < 0 ? 1 : -1; m.scale.x = p; x = p * -4.6; if (c) rz = Math.sin(a * 14) * 0.12 * Math.exp(-a * 2); else rx = Math.sin(T * 1.4 + o[0]) * 0.015; }
      else if (s === AUVENT) { ry = x > 0 ? -Math.PI / 2 : Math.PI / 2; x = Math.sign(x) * 12.3; if (c) m.scale.y = 1 + Math.sin(a * 22) * 0.35 * Math.exp(-a * 5); }
      else if (s === TRAMPOLINE) { if (c) m.scale.y = 1 + Math.sin(a * 24) * 0.6 * Math.exp(-a * 5); }
      else if (s === HOTDOG) ry = x > 0 ? -0.5 : 0.5;
      if (c && c.vol) { // percuté de face : il valse
        const u = Math.min(a, 2.2); if (s === PANNEAU) { rx = -1.35 * Math.min(1, a * 6) + Math.sin(a * 30) * 0.2 * Math.exp(-a * 5); } else if (s !== FEU && s !== AUVENT) { const lourd = s === 2 ? 0.45 : 1; y += Math.max(0, 9 * lourd * u - 9 * u * u); z -= c.v * 0.55 * lourd * (1 - Math.exp(-u * 1.6)); x += c.vx * u * 0.7 * lourd; const tourne = y > 0.02 ? u * 7 * lourd : 1 * 7 * lourd; ry += tourne; rz = y > 0.02 ? Math.sin(u * 5) * 0.6 : 0; }
      } else if (c && s !== FEU && s !== AUVENT && s !== TRAMPOLINE) { const k = Math.sin(a * 20) * 0.28 * Math.exp(-a * 5); m.scale.set(1 + k * 0.4, 1 - k, 1 + k * 0.4); }
      if (s === CANAPE && !c) rz = Math.sin(T * 2.5 + o[0]) * 0.008; if (s < 3 && !c) y = Math.abs(Math.sin(T * 9 + o[0])) * 0.012;
      if (calme.k && s !== FEU && s !== AUVENT && od > d - 11 && od < d + 10) m.scale.multiplyScalar(Math.max(0.001, 1 - calme.k)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    });
    for (const [id, m] of poses_) if (!la.has(id)) { rendre(m); poses_.delete(id); }
  }
  const vider = () => { for (const m of poses_.values()) rendre(m); poses_.clear(); touches.clear(); };

  // ---------- Accessoires ----------
  const fanions = COLORS.map((c) => { const g = new THREE.Group(), e = new THREE.Mesh(geo('etoffe'), bake(new THREE.MeshStandardMaterial({ color: C(c), roughness: 0.7 }))); e.castShadow = true; g.add(model('fanion'), e); g.visible = false; root.add(g); return { g, e }; });
  const benne = model('benne'), fontaine = model('fontaine'); benne.visible = fontaine.visible = false; root.add(benne, fontaine);
  const saucisses = Array.from({ length: 14 }, () => { const m = model('saucisse'); m.visible = false; root.add(m); return { m, t: 9, v: V(), p: V() }; });
  const anneau = (r0, r1, o) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, ...o })); m.renderOrder = 4; m.visible = false; root.add(m); return m; };
  const cibles = Array.from({ length: 8 }, () => ({ fixe: anneau(0.82, 1.05, { color: '#ffffff' }), bouge: anneau(0.9, 1.0, {}), ombre: (() => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.62, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#101216', transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.visible = false; root.add(m); return m; })() }));
  // Plateau « mer » : la Dame à l'extincteur ; plateau « espace » : la Terre, la Lune et un astronaute.
  const mer = new THREE.Group(); mer.position.copy(MER); mer.visible = false; root.add(mer); const eau = new THREE.Mesh(new THREE.CircleGeometry(390, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2fa8e8', roughness: 0.35 })); eau.position.y = -0.4; const dame = model('statue', false); mer.add(eau, dame);
  for (let k = 0; k < 46; k++) { const g = model(`loin${k % 4}`, false); g.position.set((k % 23 - 11) * 17, 0, -190 - Math.floor(k / 23) * 22 - hasard(k) * 20); g.scale.setScalar(0.9 + hasard(k, 2) * 0.6); mer.add(g); }
  const espace = new THREE.Group(); espace.position.copy(ESPACE); espace.visible = false; root.add(espace); const terre = model('terre', false), lune = model('lune', false), astro = model('astronaute', false), sat = model('satellite', false); espace.add(terre, lune, astro, sat);
  const nuit = new THREE.Mesh(new THREE.SphereGeometry(330, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, fog: false, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 p; float h(vec3 q){ return fract(sin(dot(q, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    void main(){ vec3 d = normalize(p), g = d * 38., i = floor(g), f = fract(g) - .5; float a = h(i), e = step(.93, a) * smoothstep(.22 * a, .05, length(f - (vec3(h(i + 1.), h(i + 2.), h(i + 3.)) - .5) * .5)); vec3 c = mix(vec3(.035, .02, .13), vec3(.16, .06, .32), smoothstep(-.6, .8, d.y + .35 * sin(d.x * 3. + 1.))); gl_FragColor = vec4(c + e * vec3(1., .95, .8), 1.); }` })); espace.add(nuit);
  const nuages = Array.from({ length: 16 }, (_, i) => { const g = model('nuage', false); g.visible = false; root.add(g); return g; });
  const E = effets(root); root.traverse((o) => { o.userData.partage = true; });

  return {
    root, E, model, toit, bbq, tronconner, circuler, vider, touches, fanions, benne, fontaine, saucisses, cibles, mer, dame, espace, terre, lune, astro, sat, nuages, poses: poses_,
    lancerSaucisses(x, y, z) { for (const s of saucisses) { s.t = 0; s.p.set(x, y + 1, z); s.v.set((Math.random() - 0.5) * 12, 5 + Math.random() * 8, -8 - Math.random() * 16); } },
    bouger(dt, T) { // petites choses qui vivent toutes seules
      for (const s of saucisses) { s.t += dt; s.m.visible = s.t < 2; if (!s.m.visible) continue; s.v.y -= 18 * dt; s.p.addScaledVector(s.v, dt); if (s.p.y < 0.15) { s.p.y = 0.15; s.v.y *= -0.5; } s.m.position.copy(s.p); s.m.rotation.set(s.t * 9, s.t * 6, 0); }
      for (const f of fanions) f.e.rotation.y = Math.sin(T * 3) * 0.25; bbq.traverse((o) => { if (o.isMesh) o.updateMatrix(); });
    },
  };
}
