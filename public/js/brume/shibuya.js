// Shibuya, la nuit : ville sculptée dans Blender (préparée par blender/shibuya/convertir.mjs), cases du jeu, lampes, et immeubles qui s'effacent devant le joueur.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { SPACES, PLACES } from '/shared/content.js';
import { ECHELLE, LAMPES, PLANS } from '/shared/shibuya.js';
import { canvasTexture, part, solid } from '../geo.js';
import { lift } from './carte.js';
import { tileTexture } from './tuile.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), QUARTIER = 26, MAX_LAMPES = 8, EFFACE = 0.14; // côté d'un quartier ; part visible d'un immeuble effacé
const FORCE = 1; // force des lampes de rue sur le décor
let ville = null, attente = null;

// ---------- Fondu des immeubles : une petite texture, une valeur par immeuble (0 : entier, 1 : effacé) ----------
const COTE = 64, fondus = new Uint8Array(COTE * COTE), texFondu = new THREE.DataTexture(fondus, COTE, COTE, THREE.RedFormat); texFondu.needsUpdate = true;
const uFondu = { value: texFondu };

// Matière du site, plus trois choses : les lampes proches du quartier, le fondu, et couleurs, lueurs et brillances rangées dans les sommets pour les matières unies.
function habiller(m, lampes, uni) {
  const n = lampes.length;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uFondu, uLampe: { value: lampes.map((l) => l.pos) }, uTeinteLampe: { value: lampes.map((l) => l.couleur) } });
    s.vertexShader = `attribute float bat; varying float vFondu; uniform sampler2D uFondu;\n${uni ? 'attribute vec3 lueur; attribute vec2 matiere; varying vec3 vLueur; varying vec2 vMatiere;\n' : ''}${s.vertexShader}`
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vFondu = texelFetch(uFondu, ivec2(mod(bat, ${COTE}.), bat / ${COTE}.), 0).r;\n${uni ? ' vLueur = lueur * lueur * 8.; vMatiere = matiere;' : ''}`);
    s.fragmentShader = `varying float vFondu;\n${uni ? 'varying vec3 vLueur; varying vec2 vMatiere;\n' : ''}${n ? `uniform vec4 uLampe[${n}]; uniform vec3 uTeinteLampe[${n}];\n` : ''}${s.fragmentShader}`
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if (vFondu > .004) { // trame fine : pas de tri, pas de mélange, donc presque gratuit
          vec2 g = floor(mod(gl_FragCoord.xy, 4.)); vec2 a = floor(g / 2.), b = mod(g, 2.); float t = (4. * mod(b.x * 2. + b.y * 3., 4.) + mod(a.x * 2. + a.y * 3., 4.) + .5) / 16.; if (t > 1. - vFondu * ${(1 - EFFACE).toFixed(2)}) discard;
        }`)
      .replace('#include <roughnessmap_fragment>', uni ? 'float roughnessFactor = vMatiere.x;' : '#include <roughnessmap_fragment>')
      .replace('#include <metalnessmap_fragment>', uni ? 'float metalnessFactor = vMatiere.y;' : '#include <metalnessmap_fragment>')
      .replace('#include <emissivemap_fragment>', uni ? 'totalEmissiveRadiance = vLueur;' : '#include <emissivemap_fragment>')
      // Les vraies lampes de la scène n'éclairent que les joueurs ; le décor a les siennes, fixes, choisies par quartier.
      .replace('#include <lights_fragment_begin>', `${THREE.ShaderChunk.lights_fragment_begin.replace(/NUM_POINT_LIGHTS/g, '0')}
        ${n ? `for (int i = 0; i < ${n}; i++) { vec3 vers = (viewMatrix * vec4(uLampe[i].xyz, 1.)).xyz - geometryPosition; float d = length(vers), f = max(1. - pow(d / uLampe[i].w, 4.), 0.);
          if (f > 0.) { IncidentLight lampe; lampe.direction = vers / d; lampe.color = uTeinteLampe[i] * f * f / max(d * d, 6.); lampe.visible = true; RE_Direct(lampe, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); } }` : ''}`);
  };
  m.customProgramCacheKey = () => `shibuya${n}${uni ? 'u' : ''}`; return m;
}

// ---------- Chargement, puis assemblage par quartier et par matière : 5 000 objets deviennent quelques centaines de dessins ----------
export function loadShibuya(suivi = () => {}) {
  attente ??= (async () => {
    const r = await fetch('/brume3d/shibuya.glb'); if (!r.ok) throw new Error(`shibuya.glb : ${r.status}`);
    const total = Number(r.headers.get('X-Taille')) || 24e6, bouts = []; let lu = 0; for (const l = r.body.getReader(); ;) { const { done, value } = await l.read(); if (done) break; bouts.push(value); lu += value.length; suivi(Math.min(0.99, lu / total)); }
    const buf = await new Blob(bouts).arrayBuffer(), gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(buf, '/brume3d/');
    gltf.scene.scale.setScalar(ECHELLE); gltf.scene.updateMatrixWorld(true); ville = await assembler(gltf.scene); suivi(1); return ville;
  })().catch((e) => { attente = null; throw e; });
  return attente;
}
const pause = () => new Promise((ok) => setTimeout(ok));
async function assembler(scene) {
  const tas = new Map(), corps = new Map(), v = V(), n3 = new THREE.Matrix3(), halos = []; let vu = 0, t0 = performance.now();
  const meshes = []; scene.traverse((o) => { if (o.isMesh) meshes.push(o); });
  // 1. Ranger chaque morceau dans son quartier
  for (const o of meshes) {
    if (o.material.transparent) { halos.push(o); continue; }
    const g = o.geometry; g.boundingSphere ?? g.computeBoundingSphere(); v.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
    const m = o.material, uni = !m.map && !m.emissiveMap && !m.normalMap, cle = `${Math.floor(v.x / QUARTIER)},${Math.floor(v.z / QUARTIER)}|${uni ? 'uni' : m.uuid}`;
    if (!tas.has(cle)) tas.set(cle, { uni, mat: m, l: [], ns: 0, ni: 0 }); const t = tas.get(cle); let bat = 0; for (let q = o; q; q = q.parent) if (q.userData.b) { bat = q.userData.b; break; }
    t.l.push([o, bat]); t.ns += g.attributes.position.count; t.ni += g.index.count;
  }
  // 2. Fusionner
  const root = new THREE.Group(), lampes = LAMPES.map(([x, y, z, c, f, w]) => ({ pos: new THREE.Vector4(x, y, z, w), couleur: new THREE.Color(c).multiplyScalar(f * FORCE) })), boite = new THREE.Box3(), c = new THREE.Color();
  for (const { uni, mat, l, ns, ni } of tas.values()) {
    const P = new Float32Array(ns * 3), N = new Int8Array(ns * 4), C = new Uint16Array(ns * 4), B = new Uint16Array(ns), I = new (ns > 65535 ? Uint32Array : Uint16Array)(ni), U = uni ? null : new Float32Array(ns * 2), E = uni ? new Uint8Array(ns * 4) : null, R = uni ? new Uint8Array(ns * 2) : null; let s = 0, k = 0;
    for (const [o, bat] of l) {
      const g = o.geometry, a = g.attributes, m = o.material, e = o.matrixWorld.elements, sens = o.matrixWorld.determinant() < 0; n3.getNormalMatrix(o.matrixWorld); const q = n3.elements, base = uni ? m.color : null; if (uni) c.copy(m.emissive).multiplyScalar(m.emissiveIntensity); const [er, eg, eb] = c.toArray().map((x) => Math.round(Math.sqrt(Math.min(1, x / 8)) * 255)); // lueur de 0 à 8, rangée sur un octet
      for (let i = 0; i < a.position.count; i++) {
        const j = s + i, x = a.position.getX(i), y = a.position.getY(i), z = a.position.getZ(i), nx = a.normal.getX(i), ny = a.normal.getY(i), nz = a.normal.getZ(i);
        P[j * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[j * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[j * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        const ax = q[0] * nx + q[3] * ny + q[6] * nz, ay = q[1] * nx + q[4] * ny + q[7] * nz, az = q[2] * nx + q[5] * ny + q[8] * nz, L = 127 / (Math.hypot(ax, ay, az) || 1); N[j * 4] = ax * L; N[j * 4 + 1] = ay * L; N[j * 4 + 2] = az * L;
        let r = 1, v2 = 1, b = 1; if (a.color) { r = a.color.getX(i); v2 = a.color.getY(i); b = a.color.getZ(i); } if (uni) { r *= base.r; v2 *= base.g; b *= base.b; }
        C[j * 4] = r * 65535; C[j * 4 + 1] = v2 * 65535; C[j * 4 + 2] = b * 65535; C[j * 4 + 3] = 65535; B[j] = bat;
        if (U && a.uv) { U[j * 2] = a.uv.getX(i); U[j * 2 + 1] = a.uv.getY(i); }
        if (uni) { E[j * 4] = er; E[j * 4 + 1] = eg; E[j * 4 + 2] = eb; R[j * 2] = m.roughness * 255; R[j * 2 + 1] = m.metalness * 255; }
      }
      const X = g.index.array, w = g.index.count; for (let i = 0; i < w; i += 3) { I[k + i] = X[i] + s; I[k + i + 1] = X[sens ? i + 2 : i + 1] + s; I[k + i + 2] = X[sens ? i + 1 : i + 2] + s; }
      if (bat) { if (!corps.has(bat)) corps.set(bat, []); corps.get(bat).push([P, I, k, w]); }
      s += a.position.count; k += w; if ((vu += w) > 4e5 && performance.now() - t0 > 24) { vu = 0; await pause(); t0 = performance.now(); }
    }
    const g = new THREE.BufferGeometry(), attr = (nom, A, n, norm) => g.setAttribute(nom, new THREE.BufferAttribute(A, n, norm)); g.setIndex(new THREE.BufferAttribute(I, 1)); attr('position', P, 3); attr('normal', N, 4, true); attr('color', C, 4, true); attr('bat', B, 1); if (U) attr('uv', U, 2); if (uni) { attr('lueur', E, 4, true); attr('matiere', R, 2, true); }
    g.computeBoundingBox(); g.computeBoundingSphere(); boite.copy(g.boundingBox);
    const proches = lampes.filter((x) => boite.distanceToPoint(V(x.pos.x, x.pos.y, x.pos.z)) < x.pos.w).slice(0, MAX_LAMPES), m = uni ? new THREE.MeshStandardMaterial() : mat.clone(); if (uni) m.side = THREE.DoubleSide; m.vertexColors = true;
    for (const x of [m.map, m.emissiveMap, m.normalMap, m.roughnessMap]) if (x) x.anisotropy = 8;
    const mesh = new THREE.Mesh(g, habiller(m, proches, uni)); mesh.castShadow = !/^VOI_(Sol|Route|Ligne|Asph|Bit|Dal|Gra|Pav|Pod|Rue|Pei)/.test(mat.name); mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.name = uni ? 'uni' : mat.name; root.add(mesh);
  }
  for (const o of halos) { const m = new THREE.Mesh(o.geometry, o.material); m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); m.name = 'halo'; o.material.depthWrite = false; o.material.polygonOffset = true; o.material.polygonOffsetFactor = -1; m.renderOrder = 1; root.add(m); }
  // 3. Volumes des immeubles, pour savoir lequel cache le joueur
  const obstacles = []; for (const [id, l] of corps) { const b = new THREE.Box3(); for (const [P, I, k, w] of l) for (let i = k; i < k + w; i++) b.expandByPoint(v.fromArray(P, I[i] * 3)); obstacles.push({ id, l, b, but: 0, f: 0 }); }
  return { root, obstacles };
}

// ---------- Immeubles qui s'effacent ----------
const rayon = new THREE.Ray(), A = V(), Bv = V(), Cv = V(), touche = V();
function coupe(o, a, b) {
  const L = a.distanceTo(b); rayon.origin.copy(a); rayon.direction.copy(b).sub(a).divideScalar(L); if (!rayon.intersectBox(o.b, touche) && !o.b.containsPoint(a)) return false; if (!o.b.containsPoint(a) && touche.distanceTo(a) > L) return false;
  for (const [P, I, k, w] of o.l) for (let i = k; i < k + w; i += 3) if (rayon.intersectTriangle(A.fromArray(P, I[i] * 3), Bv.fromArray(P, I[i + 1] * 3), Cv.fromArray(P, I[i + 2] * 3), false, touche) && touche.distanceTo(a) < L) return true;
  return false;
}
function effacer(dt, oeil, vus) {
  let change = false;
  for (const o of ville.obstacles) {
    if (oeil) o.but = vus.some((p) => coupe(o, p, oeil)) ? 1 : 0; else o.but = 0;
    if (o.f === o.but) continue; o.f = o.but > o.f ? Math.min(1, o.f + dt * 4.5) : Math.max(0, o.f - dt * 2.5); fondus[o.id] = Math.round(o.f * 255); change = true;
  }
  if (change) texFondu.needsUpdate = true;
}

// ---------- Plateau ----------
export function buildShibuya(map, renderer) {
  const { nodes, theme } = map, root = new THREE.Group(), vs = new Map(), tiles = [], m4 = new THREE.Matrix4(), HAUT = V(0, 1, 0), un = V(1, 1, 1);
  const pose = (n, y = 0.03) => { const [x, z] = n.pente, h = V(x, Math.sqrt(Math.max(0, 1 - x * x - z * z)), z); return m4.compose(V(n.x, n.y + y, n.z), new THREE.Quaternion().setFromUnitVectors(HAUT, h), un); };
  // Les cases du site, avec leur bord bombé
  const dome = new THREE.LatheGeometry([[1.22, -0.16], [1.19, 0.1], [1.17, 0.17], [1.11, 0.225], [0.95, 0.28], [0.6, 0.335], [0.3, 0.355], [0.001, 0.36]].map((p) => new THREE.Vector2(...p)), 40);
  { const P = dome.attributes.position; for (let i = 0; i < P.count; i++) dome.attributes.uv.setXY(i, 0.5 + P.getX(i) / 2.38, 0.5 - P.getZ(i) / 2.38); }
  const tile = (type) => { const { color, glyph } = SPACES[type], t = tileTexture(color, glyph), m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#fff', emissiveIntensity: 0.34, roughness: 0.18 }); tiles.push(m); return m; };
  for (const type of Object.keys(SPACES)) {
    const list = nodes.filter((n) => n.type === type), mat = tile(type);
    if (type === 'V') { for (const n of list) { const pair = [mat, tile('B')].map((m) => { const t = new THREE.Mesh(dome, m); t.applyMatrix4(tourne(n)); t.receiveShadow = true; root.add(t); return t; }); pair[1].visible = false; vs.set(n.id, pair); } continue; }
    const im = new THREE.InstancedMesh(dome, mat, list.length); im.receiveShadow = true; list.forEach((n, k) => im.setMatrixAt(k, tourne(n))); root.add(im);
  }
  // Le dessin de la case reste droit vu de la caméra, même quand elle tourne.
  function tourne(n) { return pose(n).multiply(new THREE.Matrix4().makeRotationY(n.azimut)); }
  // Flèches aux croisements
  const arrow = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, color: '#ff9a2e', map: canvasTexture(128, 128, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 22; g.lineJoin = g.lineCap = 'round'; for (const y of [30, 68]) { g.beginPath(); g.moveTo(26, y + 34); g.lineTo(64, y); g.lineTo(102, y + 34); g.stroke(); } }) }), arrowGeo = new THREE.PlaneGeometry(1.15, 1.15).rotateX(-Math.PI / 2);
  for (const n of nodes) if (n.next.length > 1) for (const k of n.next) { const b = nodes[k], d = V(b.x - n.x, b.y - n.y, b.z - n.z), L = d.length(), m = new THREE.Mesh(arrowGeo, arrow); m.position.set(n.x, n.y + 0.1, n.z).addScaledVector(d, 2.1 / L); m.rotation.set(Math.asin(d.y / L), Math.atan2(-d.x, -d.z), 0, 'YXZ'); root.add(m); }
  // Lieux de passage : une enseigne ronde au bord de la case, du côté opposé à la caméra
  for (const n of nodes) if (n.place) {
    const { color, glyph } = PLACES[n.place], sombre = new THREE.Color(color).getHSL({}).l < 0.3, t = canvasTexture(256, 256, (g) => { g.fillStyle = '#17142f'; g.fillRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = sombre ? '#c79bff' : color; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.font = '150px "Lilita One", "Segoe UI Symbol", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(glyph, 128, 136); });
    const g = new THREE.Group(), face = new THREE.Mesh(new THREE.CircleGeometry(0.72, 32), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.5, 1.5, 1.5) })); face.position.set(0, 2.75, 0.11);
    g.add(solid([part(new THREE.CylinderGeometry(0.07, 0.07, 2.2, 10), '#3b3560', { p: [0, 1.1, 0] }), part(new THREE.CylinderGeometry(0.26, 0.32, 0.16, 16), '#3b3560', { p: [0, 0.08, 0] }), part(new THREE.CylinderGeometry(0.8, 0.8, 0.18, 32), '#2a2550', { p: [0, 2.75, 0], r: [Math.PI / 2, 0, 0] })]), face);
    const a = n.azimut, cotes = [0.75, -0.75, 1.1, -1.1, 0.4, -0.4].map((b) => V(n.x - Math.sin(a + b) * 1.95, n.y - 0.12, n.z - Math.cos(a + b) * 1.95)), pres = (p) => Math.min(...nodes.flatMap((m) => m.next.map((k) => { const q = nodes[k], u = V(q.x - m.x, 0, q.z - m.z), l = u.lengthSq(), s = Math.max(0, Math.min(1, ((p.x - m.x) * u.x + (p.z - m.z) * u.z) / l)); return Math.hypot(m.x + u.x * s - p.x, m.z + u.z * s - p.z); })));
    g.position.copy(cotes.reduce((x, y) => (pres(y) > pres(x) + 0.05 ? y : x))); g.rotation.y = a; root.add(g);
  }
  // Barrière à l'entrée du chemin fermé à clé
  for (const n of nodes) for (const k of n.next) if (nodes[k].door && !n.door) {
    const b = nodes[k], g = new THREE.Group(), raies = Array.from({ length: 6 }, (_, i) => part(new THREE.BoxGeometry(0.5, 0.26, 0.12), i % 2 ? '#fff6e2' : '#e0304a', { p: [(i - 2.5) * 0.5, 0.95, 0] })); g.add(solid([...raies, part(new THREE.CylinderGeometry(0.09, 0.12, 1.25, 10), '#ffce3a', { p: [-1.55, 0.6, 0] }), part(new THREE.CylinderGeometry(0.09, 0.12, 1.25, 10), '#ffce3a', { p: [1.55, 0.6, 0] })], { emissive: '#fff', emissiveIntensity: 0.05 }));
    g.position.set((n.x + b.x) / 2, (n.y + b.y) / 2 - 0.1, (n.z + b.z) / 2); g.rotation.y = Math.atan2(b.x - n.x, b.z - n.z); root.add(g);
  }
  // Sol simple : seul en attendant la ville, puis visible sous un immeuble effacé
  const sol = new THREE.Mesh(new THREE.CircleGeometry(150, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#4a3f63', roughness: 0.9 })); sol.position.y = -0.35; root.add(sol);

  // Les lampes les plus proches éclairent les joueurs : elles arrivent et repartent à force nulle, sans à-coup.
  const vraies = Array.from({ length: 4 }, () => { const l = new THREE.PointLight('#fff', 0, 18, 2); root.add(l); return l; }), cometLights = [0, 1].map(() => { const l = new THREE.PointLight('#ffc860', 0, 12, 1.7); root.add(l); return l; }); // une par étoile du plateau
  const voile = document.createElement('div'); voile.className = 'arrive'; voile.hidden = true; voile.setAttribute('role', 'status'); document.body.append(voile); let parti = false;
  const montrerVille = () => { if (parti || !ville) return; root.add(ville.root); voile.remove(); };
  if (ville) montrerVille(); else { voile.hidden = false; voile.textContent = 'Shibuya arrive…'; loadShibuya((k) => { voile.textContent = `Shibuya arrive… ${Math.round(k * 100)} %`; }).then(montrerVille, (e) => { console.warn('Ville indisponible, plateau simple utilisé.', e); voile.remove(); }); }

  const ordre = LAMPES.map(([x, y, z, c, f, w]) => ({ p: V(x, y, z), c: new THREE.Color(c), f, w, d: 0 })), regard = V(); let grille = null;
  return {
    map, nodes, root, theme, vs, gate: null, crater: undefined, brume: true, modele: true, toujoursNuit: true, seuil: 1.25, lift, mist: new THREE.Group(), plans: PLANS,
    nuit: { sun: '#ffc19c', sunI: 2.2, dir: [-13, 27, 17], sky: '#f0a6c4', ground: '#b884a6', hemi: 2.45, fog: '#8a5078', near: 60, far: 210, expo: 1, env: 0.22, bloom: 0.2, top: '#0b0b2e', low: '#b8708c' },
    // Vues d'ensemble : salon (la caméra tourne lentement), puis arrivée au début de la partie.
    salon: (t) => { const b = Math.sin(t * 0.05) * 0.5; return [V(0, 2, -4), V(Math.sin(b) * 52, 27 + Math.cos(t * 0.04) * 3, Math.cos(b) * 52)]; },
    arrivee: (e, n) => [V(0, 9 - 8 * e, -22 + 22 * e).lerp(V(n.x, n.y + 1, n.z), e * e), V(-22 + 22 * e, 30, 34 + 14 * e).lerp(V(n.x + Math.sin(n.azimut) * 13.4, n.y + 10.4, n.z + Math.cos(n.azimut) * 13.4), e * e)],
    centre: V(0, 0, 0),
    // La ville est rangée à part et réutilisée : on la retire avant que le plateau soit effacé.
    quitter() { parti = true; voile.remove(); if (ville) ville.root.removeFromParent(); },
    // vus : points à garder visibles (le joueur), depuis la caméra.
    cacher(dt, oeil, vus) { if (ville) effacer(dt, oeil, vus); },
    regard, // ce que regarde la caméra, tenu à jour par world.js
    update(t, dt, night, cometes) {
      cometLights.forEach((l, i) => { const c = cometes[i]; l.intensity = c ? 20 : 0; if (c) l.position.copy(c).y -= 0.6; });
      for (const l of ordre) l.d = l.p.distanceTo(regard); ordre.sort((a, b) => a.d - b.d);
      vraies.forEach((l, i) => { const o = ordre[i], k = Math.max(0, 1 - o.d / (o.w * 1.15)); l.position.copy(o.p); l.color.copy(o.c); l.distance = o.w; l.intensity = o.f * FORCE * Math.min(1, k * 3); });
    },
  };
}
