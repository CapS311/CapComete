// Roquettes, de jour : vrai village sculpté dans Blender (préparé par blender/roquettes), cases du jeu, et décor qui s'efface devant le joueur.
import * as THREE from 'three';
import { SPACES, PLACES } from '/shared/content.js';
import { PLANS, ECHELLE } from '/shared/roquettes.js'; const G = ECHELLE / 0.40625; // agrandissement de la ville : vues d'ensemble, voile et ombres suivent
import { canvasTexture, part, solid } from '../geo.js';
import { lift } from './carte.js';
import { tileTexture } from './tuile.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), quelle = { initiale: './roquettes-initiale.js', v1: './roquettes-ville-v1.js' }[new URLSearchParams(location.search).get('ville')] ?? './roquettes-ville.js'; // ?ville=initiale ou v1 : versions d'avant, pour comparer
let ville = null, lue = 0; const charger = async (suivi, renderer) => { ville ??= await (await import(quelle)).charger(suivi, renderer); return ville; };

const SANS = new Set((new URLSearchParams(location.search).get('sans') ?? '').split(',')), OPTIM = quelle.includes('initiale') ? null : { halo: !SANS.has('halo'), carte: !SANS.has('carte') }; // ?sans=halo,carte : pour comparer

export function buildRoquettes(map, renderer) {
  const { nodes, theme } = map, root = new THREE.Group(), vs = new Map(), m4 = new THREE.Matrix4(), HAUT = V(0, 1, 0), un = V(1, 1, 1);
  const tourne = (n) => m4.compose(V(n.x, n.y + 0.03, n.z), new THREE.Quaternion().setFromAxisAngle(HAUT, n.azimut), un).clone(); // le dessin reste droit vu de la caméra
  const dome = new THREE.LatheGeometry([[1.22, -0.16], [1.19, 0.1], [1.17, 0.17], [1.11, 0.225], [0.95, 0.28], [0.6, 0.335], [0.3, 0.355], [0.001, 0.36]].map((p) => new THREE.Vector2(...p)), 40);
  { const P = dome.attributes.position; for (let i = 0; i < P.count; i++) dome.attributes.uv.setXY(i, 0.5 + P.getX(i) / 2.38, 0.5 - P.getZ(i) / 2.38); }
  const tile = (type) => { const { color, glyph } = SPACES[type], t = tileTexture(color, glyph); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#fff', emissiveIntensity: 0.12, roughness: 0.18 }); };
  for (const type of Object.keys(SPACES)) {
    const list = nodes.filter((n) => n.type === type); if (!list.length) continue; const mat = tile(type);
    if (type === 'V') { for (const n of list) { const pair = [mat, tile('B')].map((m) => { const t = new THREE.Mesh(dome, m); t.applyMatrix4(tourne(n)); t.receiveShadow = true; root.add(t); return t; }); pair[1].visible = false; vs.set(n.id, pair); } continue; }
    const im = new THREE.InstancedMesh(dome, mat, list.length); im.receiveShadow = true; list.forEach((n, k) => im.setMatrixAt(k, tourne(n))); root.add(im);
  }
  // Flèches aux croisements, dans le sens du premier virage
  const arrow = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, color: '#ff9a2e', map: canvasTexture(128, 128, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 22; g.lineJoin = g.lineCap = 'round'; for (const y of [30, 68]) { g.beginPath(); g.moveTo(26, y + 34); g.lineTo(64, y); g.lineTo(102, y + 34); g.stroke(); } }) }), arrowGeo = new THREE.PlaneGeometry(1.15, 1.15).rotateX(-Math.PI / 2);
  const surTrajet = (pts, d) => { for (let i = 1, s = 0; i < pts.length; i++) { const a = V(...pts[i - 1]), b = V(...pts[i]), l = a.distanceTo(b); if (s + l >= d) return [a.clone().lerp(b, (d - s) / l), b.sub(a).normalize()]; s += l; } return null; };
  for (const n of nodes) if (n.next.length > 1) for (const k of n.next) { const [p, d] = surTrajet(n.trajets[k], 2.3), m = new THREE.Mesh(arrowGeo, arrow); m.position.copy(p).y += 0.12; m.rotation.set(Math.asin(d.y), Math.atan2(-d.x, -d.z), 0, 'YXZ'); root.add(m); }
  // Lieux de passage : une enseigne ronde au bord de la case, à l'écart des trajets
  const proche = (p) => Math.min(...nodes.flatMap((m) => Object.values(m.trajets).flatMap((l) => l.slice(1).map((q, i) => { const a = l[i], ux = q[0] - a[0], uz = q[2] - a[2], L = ux * ux + uz * uz || 1, s = Math.max(0, Math.min(1, ((p.x - a[0]) * ux + (p.z - a[2]) * uz) / L)); return Math.hypot(a[0] + ux * s - p.x, a[2] + uz * s - p.z); }))));
  for (const n of nodes) if (n.place) {
    const { color, glyph } = PLACES[n.place], sombre = new THREE.Color(color).getHSL({}).l < 0.3, t = canvasTexture(256, 256, (g) => { g.fillStyle = '#17142f'; g.fillRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = sombre ? '#c79bff' : color; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.font = '150px "Lilita One", "Segoe UI Symbol", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(glyph, 128, 136); });
    const g = new THREE.Group(), face = new THREE.Mesh(new THREE.CircleGeometry(0.72, 32), new THREE.MeshBasicMaterial({ map: t })); face.position.set(0, 2.75, 0.11);
    g.add(solid([part(new THREE.CylinderGeometry(0.07, 0.07, 2.2, 10), '#3b3560', { p: [0, 1.1, 0] }), part(new THREE.CylinderGeometry(0.26, 0.32, 0.16, 16), '#3b3560', { p: [0, 0.08, 0] }), part(new THREE.CylinderGeometry(0.8, 0.8, 0.18, 32), '#2a2550', { p: [0, 2.75, 0], r: [Math.PI / 2, 0, 0] })]), face);
    const a = n.azimut, cotes = [0.75, -0.75, 1.1, -1.1, 0.4, -0.4].map((b) => V(n.x - Math.sin(a + b) * 1.95, n.y + 0.05, n.z - Math.cos(a + b) * 1.95)); g.position.copy(cotes.reduce((x, y) => (proche(y) > proche(x) + 0.05 ? y : x))); g.rotation.y = a; root.add(g);
  }
  // Campagne autour de la map : seule en attendant la ville, puis visible au-delà du bord
  const xs = nodes.map((n) => n.x), zs = nodes.map((n) => n.z), mil = V((Math.min(...xs) + Math.max(...xs)) / 2, 0, (Math.min(...zs) + Math.max(...zs)) / 2);
  const sol = new THREE.Mesh(new THREE.CircleGeometry(700 * G, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8b9f63', roughness: 0.95 })); sol.position.copy(mil).y = -1.2; root.add(sol);

  const cometLights = [0, 1].map(() => new THREE.PointLight('#ffc860', 0, 12, 1.7)); root.add(...cometLights); // jusqu'à deux étoiles en jeu
  const voile = document.createElement('div'); voile.className = 'arrive'; voile.hidden = true; voile.setAttribute('role', 'status'); document.body.append(voile); let parti = false;
  const montrer = () => { if (parti || !ville) return; root.add(ville.root); voile.remove(); };
  if (ville) montrer(); else { voile.hidden = false; voile.textContent = 'Roquettes arrive…'; charger((k) => { lue = k; voile.textContent = `Roquettes arrive… ${Math.round(k * 100)} %`; }, renderer).then(montrer, (e) => { lue = 1; console.warn('Ville indisponible, plateau simple utilisé.', e); voile.remove(); }); }

  const d0 = nodes[0], regard = V(d0.x, d0.y, d0.z), soleil = V(-0.7803, 0.6157, 0.1097).multiplyScalar(90).toArray();
  const ton = { sun: '#fff5e2', sunI: 3.6, dir: soleil, sky: '#c3dcff', ground: '#c9c2a8', hemi: 1.25, fog: '#cfe0ec', near: Math.min(200, 110 * G), far: Math.min(390, 330 * G), expo: 0.95, env: 0.2, bloom: 0, top: '#4a86cf', low: '#d5e6f0' };
  return {
    map, nodes, root, theme, vs, gate: null, crater: undefined, brume: true, modele: true, vaste: true, toujoursJour: true, optim: OPTIM, lift, mist: new THREE.Group(), plans: PLANS, mood: ton, nuit: ton,
    ombre: { demi: +(new URLSearchParams(location.search).get('ombre') ?? 26), large: 60, loin: 200, carte: 330 * G, recul: 6 * G, loinCarte: 1100 * G }, voileCarte: [3000 * G, 4000 * G], margeCarte: [36 * G, 52 * G], milieu: mil,
    // Vues d'ensemble : salon (la caméra tourne autour de l'église), puis arrivée au début de la partie.
    salon: (t) => { const b = 0.9 + Math.sin(t * 0.05) * 0.6; return [V(4 * G, 4 * G, 4 * G), V(Math.sin(b) * 44 + 4, 22 + Math.cos(t * 0.04) * 3, Math.cos(b) * 44 + 4).multiplyScalar(G)]; },
    arrivee: (e, n) => [V(4 * G + (n.x - 4 * G) * e, (6 - 5 * e) * G, 4 * G).lerp(V(n.x, n.y + 1, n.z), e * e), V(-22 * G, 32 * G, 42 * G).lerp(V(n.x + Math.sin(n.azimut) * 13.4, n.y + 10.4, n.z + Math.cos(n.azimut) * 13.4), e * e)],
    regard, get centre() { return regard; },
    quitter() { parti = true; voile.remove(); if (ville) ville.root.removeFromParent(); },
    cacher(dt, oeil, vus) { ville?.effacer(dt, oeil, vus); },
    update(t, dt, night, cometes) { cometLights.forEach((l, i) => { const c = cometes[i]; l.intensity = c ? 8 : 0; if (c) l.position.copy(c).y -= 0.6; }); },
    get ville() { return ville; }, avancee: () => (ville ? 1 : lue), // part de la ville déjà chargée
  };
}
