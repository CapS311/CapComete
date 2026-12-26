// Ville de Roquettes préparée par blender/roquettes/convertir.mjs : paquets par quartier, sols en pages compressées, décor qui s'efface devant le joueur.
// Lien d'essai : ?etape=<nom de fichier> ouvre une étape intermédiaire ; ?sans=grille,plein,prechauffe coupe une amélioration, pour comparer.
import * as THREE from 'three';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { ECHELLE } from '/shared/roquettes.js';

void ECHELLE; const V = (x, y, z) => new THREE.Vector3(x, y, z), EFFACE = 0.14, Q = new URLSearchParams(location.search), sans = new Set((Q.get('sans') ?? '').split(',')); let ville = null, attente = null, COTE = 128, fondus, texFondu; const uFondu = { value: null }, uSol = { value: null }, uMotifs = { value: null };
const pause = () => new Promise((ok) => setTimeout(ok));

// ---------- Matières du site, avec couleurs, brillances et pages de sol lues dans les sommets ----------
// Haies, feuilles et jardins : petites images répétées, rangées dans une seule image à étages.
const MOTIF = 'precision highp sampler2DArray; uniform sampler2DArray uMotifs; varying vec2 vMotif; flat varying float vEtage;\n', LIS_MOTIF = 'vec4 motif = texture(uMotifs, vec3(vMotif, floor(vEtage + .5)));', NIVEAU = 'vec2 px = vMotif * 256.; motif.a *= 1. + .25 * max(0., .5 * log2(max(dot(dFdx(px), dFdx(px)), dot(dFdy(px), dFdy(px))) + 1e-6));'; // NIVEAU : les feuilles gardent leur épaisseur de loin
function habiller(m, genre, plein) { // plein : rien ne s'efface dans ce paquet, donc aucun « discard » et la carte graphique trie plus tôt
  const sol = genre === 'sol', jardin = genre === 'jardin', haie = genre === 'tapis' || genre === 'feuille', motif = jardin || haie, fondu = !sol && !jardin && !plein;
  m.onBeforeCompile = (s) => {
    if (fondu) s.uniforms.uFondu = uFondu; if (sol) s.uniforms.uSol = uSol; if (motif) s.uniforms.uMotifs = uMotifs;
    s.vertexShader = `attribute float bat, met; varying float vRug;\n${fondu ? 'varying float vFondu; uniform sampler2D uFondu;\n' : ''}${sol ? 'attribute vec2 place; varying vec2 vPlace; flat varying float vPage;\n' : 'attribute float rug; varying float vMet;\n'}${motif ? 'attribute vec2 motif; varying vec2 vMotif; flat varying float vEtage;\n' : ''}${s.vertexShader}`
      .replace('#include <color_vertex>', sol ? '' : 'vColor = vec4(color.rgb * color.rgb, 1.);\n#ifdef USE_INSTANCING_COLOR\n vColor.rgb *= instanceColor.rgb;\n#endif') // couleurs rangées en racine carrée
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n ${sol ? 'vRug = met;' : 'vRug = rug;'}${fondu ? ` vFondu = texelFetch(uFondu, ivec2(mod(bat, ${COTE}.), bat / ${COTE}.), 0).r;` : ''}${sol ? ' vPlace = place; vPage = bat;' : haie ? ' vMet = 0.;' : ' vMet = met;'}${motif ? ` vMotif = motif; vEtage = ${jardin ? 'bat' : 'met * 127.'};` : ''}`);
    s.fragmentShader = `varying float vRug;\n${fondu ? 'varying float vFondu;\n' : ''}${sol ? 'precision highp sampler2DArray; uniform sampler2DArray uSol; varying vec2 vPlace; flat varying float vPage;\n' : 'varying float vMet;\n'}${motif ? MOTIF : ''}${s.fragmentShader}`
      .replace('#include <clipping_planes_fragment>', fondu ? `#include <clipping_planes_fragment>
        if (vFondu > .004) { vec2 g = floor(mod(gl_FragCoord.xy, 4.)); vec2 a = floor(g / 2.), b = mod(g, 2.); float t = (4. * mod(b.x * 2. + b.y * 3., 4.) + mod(a.x * 2. + a.y * 3., 4.) + .5) / 16.; if (t > 1. - vFondu * ${(1 - EFFACE).toFixed(2)}) discard; }` : '#include <clipping_planes_fragment>')
      .replace('#include <map_fragment>', sol ? 'diffuseColor.rgb *= texture(uSol, vec3(vPlace, floor(vPage + .5))).rgb;' : motif ? `${LIS_MOTIF} ${genre === 'feuille' ? `${NIVEAU} diffuseColor *= motif;` : 'diffuseColor.rgb *= motif.rgb;'}` : '#include <map_fragment>')
      .replace('#include <normal_fragment_begin>', genre === 'feuille' ? '#include <normal_fragment_begin>\n normal *= faceDirection;' : '#include <normal_fragment_begin>') // feuille : même lumière sur les deux faces
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vRug;').replace('#include <metalnessmap_fragment>', `float metalnessFactor = ${sol ? '0.' : 'vMet'};`);
  };
  m.customProgramCacheKey = () => `roquettes-${genre}${plein ? 'p' : ''}${COTE}`; return m;
}
function matieres(tuiles) {
  const M = {}, base = { side: THREE.DoubleSide, roughness: 1, metalness: 0 };
  for (const p of [true, false]) { M[`uni${p}`] = habiller(new THREE.MeshStandardMaterial({ ...base, vertexColors: true }), 'uni', p); M[`toit${p}`] = habiller(new THREE.MeshStandardMaterial({ ...base, vertexColors: true, map: tuiles }), 'toit', p); }
  for (const p of [true, false]) { M[`tapis${p}`] = habiller(new THREE.MeshStandardMaterial({ ...base, side: THREE.FrontSide, shadowSide: THREE.DoubleSide, vertexColors: true }), 'tapis', p); M[`feuille${p}`] = habiller(new THREE.MeshStandardMaterial({ ...base, vertexColors: true, alphaTest: 0.5, alphaToCoverage: true }), 'feuille', p); }
  M.jardintrue = M.jardinfalse = habiller(new THREE.MeshStandardMaterial({ ...base, vertexColors: true }), 'jardin', true);
  M.ombre = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); // à part des personnages : three.js ne recalcule pas ses réglages à chaque objet
  M.ombreFeuille = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); M.ombreFeuille.customProgramCacheKey = () => 'roquettes-ombre-feuille';
  M.ombreFeuille.onBeforeCompile = (s) => { s.uniforms.uMotifs = uMotifs; s.vertexShader = `attribute float met; attribute vec2 motif; varying vec2 vMotif; flat varying float vEtage;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMotif = motif; vEtage = met * 127.;'); s.fragmentShader = `${MOTIF}${s.fragmentShader}`.replace('#include <map_fragment>', `${LIS_MOTIF} ${NIVEAU} if (motif.a < .5) discard;`); };
  M.soltrue = M.solfalse = habiller(new THREE.MeshStandardMaterial(base), 'sol', true); return M;
}

export function charger(suivi = () => {}, renderer) {
  attente ??= (async () => {
    const etape = /^[\w-]+$/.exec(Q.get('etape') ?? '')?.[0], r = await fetch(`/brume3d/${etape ? `roquettes-${etape}` : 'roquettes-ville'}.bin`); if (!r.ok) throw new Error(`ville : ${r.status}`);
    const total = Number(r.headers.get('X-Taille')) || 25e6, bouts = []; let lu = 0, tout = total; for (const l = r.body.getReader(); ;) { const { done, value } = await l.read(); if (done) break; bouts.push(value); lu += value.length; suivi(Math.min(0.5, (lu / tout) * 0.5)); }
    const buf = await new Blob(bouts).arrayBuffer(), dv = new DataView(buf); if (dv.getUint32(0, true) !== 0x32514f52) throw new Error('ville : format inconnu');
    const H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 12, dv.getUint32(4, true)))), debut = dv.getUint32(8, true), octets = ([d, n]) => new Uint8Array(buf, debut + d, n); await MeshoptDecoder.ready;
    COTE = H.fondu; fondus = new Uint8Array(COTE * COTE); texFondu = new THREE.DataTexture(fondus, COTE, COTE, THREE.RedFormat); texFondu.needsUpdate = true; uFondu.value = texFondu;
    const pages = chargerSols(H, renderer, (k) => suivi(0.5 + k * 0.45)); ville = await assembler(H, octets); await pages; suivi(0.97); ville.textures = [uSol.value, uMotifs.value]; await prechauffer(renderer); suivi(1); return ville;
  })().catch((e) => { attente = null; throw e; });
  return attente;
}

// ---------- Sols : toutes les pages dans une seule image à étages, envoyée page par page pour ne jamais bloquer ----------
async function chargerSols(H, renderer, suivi) {
  if (!H.noms.length) { const v = new THREE.DataArrayTexture(new Uint8Array(4), 1, 1, 1); v.needsUpdate = true; uSol.value = v; suivi(1); return; } // plus aucune photo de sol dans la map : un pixel vide suffit
  const L = new KTX2Loader().setTranscoderPath('/addons/libs/basis/').setWorkerLimit(Math.min(6, Math.max(2, (navigator.hardwareConcurrency || 4) - 2))).detectSupport(renderer); let tex = null, fait = 0; const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  await Promise.all(H.noms.map(async (nom, k) => {
    const r = await fetch(`/brume3d/${nom}`); if (!r.ok) throw new Error(`${nom} : ${r.status}`); const t = await new Promise(async (ok, ko) => L.parse(await r.arrayBuffer(), ok, ko)), n = Math.min(5, t.mipmaps.length); t.mipmaps.length = n; // au-delà, les morceaux voisins de la page se mélangeraient
   
    if (!tex) { tex = t.isCompressedTexture ? new THREE.CompressedArrayTexture(t.mipmaps.map((m) => ({ width: m.width, height: m.height, data: new Uint8Array(m.data.byteLength * H.pages) })), H.pageCote, H.pageCote, H.pages, t.format, t.type) : null; if (!tex) throw new Error('images compressées non prises en charge'); Object.assign(tex, { colorSpace: THREE.SRGBColorSpace, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, anisotropy: aniso, name: 'sols' }); tex.octets = t.mipmaps.reduce((a, m) => a + m.data.byteLength, 0) * H.pages; }
    for (let i = 0; i < n; i++) tex.mipmaps[i].data.set(new Uint8Array(t.mipmaps[i].data.buffer, t.mipmaps[i].data.byteOffset, t.mipmaps[i].data.byteLength), t.mipmaps[i].data.byteLength * k); t.dispose(); suivi(++fait / H.pages);
  })); L.dispose(); tex.needsUpdate = true; uSol.value = tex;
}

async function assembler(H, octets) {
  const root = new THREE.Group(), paquets = [], tuiles = new THREE.DataTexture(octets(H.tuiles.d).slice(), H.tuiles.w, H.tuiles.h); Object.assign(tuiles, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 8, colorSpace: THREE.SRGBColorSpace, needsUpdate: true, name: 'tuiles' }); if (H.motifs) { const t = uMotifs.value = new THREE.DataArrayTexture(octets(H.motifs.d).slice(), H.motifs.cote, H.motifs.cote, H.motifs.n); Object.assign(t, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 8, colorSpace: THREE.SRGBColorSpace, needsUpdate: true, name: 'motifs' }); } const M = matieres(tuiles); let t0 = performance.now();
  // Un seul grand tampon par genre de matière : tous les quartiers y sont rangés l'un après l'autre.
  const quartiers = new Map(), G = {}, FLUX = { p: [Float32Array, 3], b: [Uint16Array, 2], n: [Int8Array, 4], c: [Uint8Array, 4], u: [Uint16Array, 2], t: [Float32Array, 2] };
  for (const h of H.paquets) { const g = G[h.g] ??= { nom: h.g, nv: 0, ni: 3, f: {}, liste: [] }; g.f.p = g.f.b = null; for (const k in h.flux) g.f[k] = null; h.v0 = g.nv; h.i0 = g.ni; g.nv += h.nv; g.ni += h.ni; }
  for (const g of Object.values(G)) { for (const k in g.f) { const [T, n] = FLUX[k]; g.f[k] = new T(g.nv * n); } g.I = new Uint32Array(g.ni); } // les trois premiers indices : un triangle vide
  for (const h of H.paquets) {
    const g = G[h.g], X = new (h.gros ? Uint32Array : Uint16Array)(h.ni); MeshoptDecoder.decodeIndexBuffer(new Uint8Array(X.buffer), h.ni, h.gros ? 4 : 2, octets(h.i)); for (let i = 0; i < h.ni; i++) g.I[h.i0 + i] = X[i] + h.v0;
    for (const [k, [t, ...ou]] of Object.entries(h.flux)) if (k === 'p' && h.i16) { // rangé en entiers dans le fichier, remis en vraie position ici
      const e = new Int16Array(h.nv * 4), { p: P, b } = g.f, [x, y, z] = h.or, s = h.pas; MeshoptDecoder.decodeVertexBuffer(new Uint8Array(e.buffer), h.nv, t, octets(ou)); for (let i = 0, j = h.v0 * 3, k2 = h.v0 * 2; i < e.length; i += 4, j += 3, k2 += 2) { P[j] = e[i] * s + x; P[j + 1] = e[i + 1] * s + y; P[j + 2] = e[i + 2] * s + z; b[k2] = e[i + 3]; }
    } else MeshoptDecoder.decodeVertexBuffer(new Uint8Array(g.f[k].buffer, h.v0 * t, h.nv * t), h.nv, t, octets(ou));
    const p = { h, g, P: g.f.p, I: g.I, n: 0, b: h.boite }, cq = h.i16 ? h.q.join() : `grand${paquets.length}`; let q = quartiers.get(cq); if (!q) quartiers.set(cq, q = { b: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], vu: 0 }); p.q = q; for (let k = 0; k < 3; k++) { q.b[k] = Math.min(q.b[k], p.b[k]); q.b[k + 3] = Math.max(q.b[k + 3], p.b[k + 3]); } paquets.push(p); g.liste.push(p); if (performance.now() - t0 > 24) { await pause(); t0 = performance.now(); }
  }
  const lots = []; for (const g of Object.values(G)) {
    const { f } = g, geo = new THREE.BufferGeometry(), B = (a, n) => new THREE.InterleavedBuffer(a, n), A = (b, k, o, norm) => new THREE.InterleavedBufferAttribute(b, k, o, norm), n = B(f.n, 4), vide = (x) => x.onUpload(function () { this.array = new this.array.constructor(0); }); // copies gardées seulement là où le jeu en a besoin
    geo.setIndex(new THREE.BufferAttribute(g.I, 1)); geo.setAttribute('position', new THREE.BufferAttribute(f.p, 3)); geo.setAttribute('bat', A(vide(B(f.b, 2)), 1, 0)); geo.setAttribute('normal', A(vide(n), 3, 0, true)); geo.setAttribute('met', A(n, 1, 3, true));
    if (f.u) geo.setAttribute('place', vide(new THREE.BufferAttribute(f.u, 2, true))); else { const c = vide(B(f.c, 4)); geo.setAttribute('color', A(c, 3, 0, true)); geo.setAttribute('rug', A(c, 1, 3, true)); if (f.t) geo.setAttribute(g.nom === 'toit' ? 'uv' : 'motif', vide(new THREE.BufferAttribute(f.t, 2))); }
    geo.setDrawRange(0, 3); geo.boundingSphere = new THREE.Sphere(V(), 1e4); geo.boundingBox = new THREE.Box3(V(-1e4, -1e4, -1e4), V(1e4, 1e4, 1e4)); const seul = g.nom === 'sol' || g.nom === 'jardin';
    for (const plein of seul ? [true] : [true, false]) { const m = new THREE.Mesh(geo, M[`${g.nom}${plein}`]), l = { m, g, plein, seul }; m.name = `${g.nom}${plein ? '' : ' qui s’efface'}`; m.frustumCulled = false; m.matrixAutoUpdate = false; m.castShadow = !seul; m.receiveShadow = true; m.renderOrder = { jardin: 1, sol: 2, feuille: 3 }[g.nom] ?? 0; m.raycast = () => {}; m.customDepthMaterial = g.nom === 'feuille' ? M.ombreFeuille : M.ombre;
      m.onAfterRender = (r, s, cam) => dessiner(r, l, cam); m.onAfterShadow = (r, o, cam, lum) => dessiner(r, l, lum); root.add(m); lots.push(l); }
  }
  // Ce qui peut cacher le joueur : numéro, boîte, et où trouver ses triangles dans les paquets
  const C = new Uint32Array(octets(H.corps).slice().buffer), corps = new Map(), v = V(); t0 = performance.now();
  for (let i = 0; i < C.length; i += 4) { let c = corps.get(C[i + 1]); if (!c) corps.set(C[i + 1], c = { id: C[i + 1], b: new THREE.Box3(), l: [], but: 0, f: 0 }); const p = paquets[C[i]], d = C[i + 2] + p.h.i0; c.l.push([p, d, C[i + 3]]); for (let k = d; k < d + C[i + 3]; k++) c.b.expandByPoint(v.fromArray(p.P, p.I[k] * 3)); if (performance.now() - t0 > 24) { await pause(); t0 = performance.now(); } }
  const Ar = new Float32Array(octets(H.arbres).slice().buffer); for (let i = 0; i < Ar.length; i += 7) { let c = corps.get(Ar[i]); if (!c) corps.set(Ar[i], c = { id: Ar[i], l: [], but: 0, f: 0 }); c.c = V(Ar[i + 1], Ar[i + 2], Ar[i + 3]); c.r = V(Ar[i + 4], Ar[i + 5], Ar[i + 6]); c.b = new THREE.Box3(c.c.clone().sub(c.r), c.c.clone().add(c.r)); }
  const obstacles = [...corps.values()], grille = new Map(); for (const o of obstacles) { o.vu = 0; for (let x = Math.floor(o.b.min.x / 8); x <= Math.floor(o.b.max.x / 8); x++) for (let z = Math.floor(o.b.min.z / 8); z <= Math.floor(o.b.max.z / 8); z++) { const k = x * 4096 + z; let l = grille.get(k); if (!l) grille.set(k, l = []); l.push(o); } }
  root.updateMatrixWorld(true); root.updateMatrixWorld = () => {}; // la ville ne bouge jamais
  return { root, paquets, lots, quartiers: [...quartiers.values()], formesMo: Object.values(G).reduce((a, g) => a + g.nv * (g.f.u ? 24 : g.f.t ? 32 : 24) + g.ni * 4, 0) / 1e6, obstacles, effacer, coupe, grille, actifs: new Set(), M, textures: [] };
}
// Programmes et images prêts avant d'afficher la ville : pas d'à-coup en arrivant dans une rue.
async function prechauffer(renderer) {
  if (sans.has('prechauffe') || !renderer) return; renderer.initTexture(uSol.value); renderer.initTexture(texFondu); if (uMotifs.value) renderer.initTexture(uMotifs.value); const tex = uSol.value; tex.mipmaps = tex.mipmaps.map(({ width, height }) => ({ width, height, data: new Uint8Array(0) })); await pause();
}

// ---------- Un appel de dessin par matière : seulement les quartiers dans l'image, du plus proche au plus loin ----------
const vues = new Map(), pv = new THREE.Matrix4(), tronc = new THREE.Frustum(); let ext;
function choisir(cam) { // une liste de quartiers par caméra (jeu, ombres, carte), refaite seulement si elle a bougé ou si un décor commence à s'effacer
  let v = vues.get(cam); if (!v) vues.set(cam, v = { m: new THREE.Matrix4().makeScale(0, 0, 0), version: -1, l: new Map() }); pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); if (v.version === version && v.ville === ville && v.m.equals(pv)) return v; v.m.copy(pv); v.version = version; v.ville = ville;
  tronc.setFromProjectionMatrix(pv, cam.coordinateSystem, cam.reversedDepth); const [ex, ey, ez] = cam.matrixWorld.elements.slice(12, 15), ps = tronc.planes.map(({ normal: q, constant }) => [q.x, q.y, q.z, constant, q.x > 0 ? 3 : 0, q.y > 0 ? 4 : 1, q.z > 0 ? 5 : 2]), hors = (b) => { for (const q of ps) if (q[0] * b[q[4]] + q[1] * b[q[5]] + q[2] * b[q[6]] + q[3] < 0) return true; return false; }; for (const q of ville.quartiers) { q.vu = !hors(q.b); if (q.vu) { const b = q.b, x = Math.max(b[0] - ex, 0, ex - b[3]), y = Math.max(b[1] - ey, 0, ey - b[4]), z = Math.max(b[2] - ez, 0, ez - b[5]); q.dist = x * x + y * y + z * z; } }
  for (const lot of ville.lots) { let l = v.l.get(lot); if (!l) v.l.set(lot, l = { d: new Int32Array(lot.g.liste.length), n: new Int32Array(lot.g.liste.length), k: 0, tout: 0 }); l.k = l.tout = 0; const bons = lot.bons ??= []; bons.length = 0;
    for (const p of lot.g.liste) { if (!p.q.vu || (!lot.seul && (!sans.has('plein') && p.n === 0) !== lot.plein)) continue; if (!hors(p.b)) bons.push(p); }
    bons.sort((a, b) => a.q.dist - b.q.dist); for (const p of bons) { l.d[l.k] = p.h.i0 * 4; l.n[l.k++] = p.h.ni; l.tout += p.h.ni; } }
  return v;
}
function dessiner(renderer, lot, cam) { // la matière et le tampon viennent d'être préparés par three.js pour un triangle vide
  const l = choisir(cam).l.get(lot); if (!l?.k) return; const gl = renderer.getContext(); ext ??= sans.has('multi') ? null : gl.getExtension('WEBGL_multi_draw'); if (ext) ext.multiDrawElementsWEBGL(gl.TRIANGLES, l.n, 0, gl.UNSIGNED_INT, l.d, 0, l.k); else for (let i = 0; i < l.k; i++) gl.drawElements(gl.TRIANGLES, l.n[i], gl.UNSIGNED_INT, l.d[i]); renderer.info.update(l.tout, gl.TRIANGLES, 1);
}

// ---------- Décor qui s'efface ----------
const rayon = new THREE.Ray(), touche = V(), boule = new THREE.Sphere(V(), 1), r2 = new THREE.Ray();
// Un bâtiment peut avoir des milliers de triangles : ils sont lus par paquets de 24, chacun avec sa boîte, calculée une fois. Même réponse qu'un essai triangle par triangle.
const BLOC = 72;
function traverse(o, p, d, n, a, r, L) {
  const { P, I } = p, boites = o.boites ??= new Map(); let B = boites.get(p); if (!B) { boites.set(p, B = new Float32Array(Math.ceil(n / BLOC) * 6)); for (let k = 0, q = 0; k < n; k += BLOC, q += 6) { B[q] = B[q + 1] = B[q + 2] = 1e9; B[q + 3] = B[q + 4] = B[q + 5] = -1e9; for (let i = d + k; i < d + Math.min(n, k + BLOC); i++) for (let h = 0; h < 3; h++) { const x = P[I[i] * 3 + h]; if (x < B[q + h]) B[q + h] = x; if (x > B[q + 3 + h]) B[q + 3 + h] = x; } } }
  const ox = a.x, oy = a.y, oz = a.z, rx = r.x, ry = r.y, rz = r.z, ix = 1 / (rx || 1e-9), iy = 1 / (ry || 1e-9), iz = 1 / (rz || 1e-9);
  for (let k = 0, q = 0; k < n; k += BLOC, q += 6) {
    const x0 = (B[q] - ox) * ix, x1 = (B[q + 3] - ox) * ix, y0 = (B[q + 1] - oy) * iy, y1 = (B[q + 4] - oy) * iy, z0 = (B[q + 2] - oz) * iz, z1 = (B[q + 5] - oz) * iz, t0 = Math.max(0, Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)), t1 = Math.min(L, Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)); if (t0 > t1 + 1e-4) continue;
    for (let i = d + k, fin = d + Math.min(n, k + BLOC); i < fin; i += 3) {
      const u = I[i] * 3, v = I[i + 1] * 3, w = I[i + 2] * 3, ax = P[u], ay = P[u + 1], az = P[u + 2], ex = P[v] - ax, ey = P[v + 1] - ay, ez = P[v + 2] - az, fx = P[w] - ax, fy = P[w + 1] - ay, fz = P[w + 2] - az, hx = ry * fz - rz * fy, hy = rz * fx - rx * fz, hz = rx * fy - ry * fx, det = ex * hx + ey * hy + ez * hz; if (det > -1e-12 && det < 1e-12) continue;
      const g = 1 / det, sx = ox - ax, sy = oy - ay, sz = oz - az, m = (sx * hx + sy * hy + sz * hz) * g; if (m < 0 || m > 1) continue; const qx = sy * ez - sz * ey, qy = sz * ex - sx * ez, qz = sx * ey - sy * ex, l = (rx * qx + ry * qy + rz * qz) * g; if (l < 0 || m + l > 1) continue; const t = (fx * qx + fy * qy + fz * qz) * g; if (t >= 0 && t < L) return true;
    }
  }
  return false;
}
function coupe(o, a, b) {
  const L = a.distanceTo(b); rayon.origin.copy(a); rayon.direction.copy(b).sub(a).divideScalar(L); const dedans = o.b.containsPoint(a); if (!dedans && (!rayon.intersectBox(o.b, touche) || touche.distanceTo(a) > L)) return false;
  if (o.c) { r2.origin.copy(a).sub(o.c).divide(o.r); r2.direction.copy(rayon.direction).divide(o.r).normalize(); return r2.intersectsSphere(boule); } // arbre : une boule allongée
  for (const [p, d, n] of o.l) if (traverse(o, p, d, n, a, rayon.direction, L)) return true;
  return false;
}
let tour = 0, version = 0;
function effacer(dt, oeil, vus) {
  const { grille, actifs } = ville; let change = false; tour++;
  const voir = (o) => { if (o.vu === tour) return; o.vu = tour; o.but = vus.some((p) => coupe(o, p, oeil)) ? 1 : 0; if (o.but) actifs.add(o); };
  if (oeil) { if (sans.has('grille')) ville.obstacles.forEach(voir); else { let x0 = oeil.x, x1 = x0, z0 = oeil.z, z1 = z0; for (const p of vus) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); } for (let x = Math.floor(x0 / 8); x <= Math.floor(x1 / 8); x++) for (let z = Math.floor(z0 / 8); z <= Math.floor(z1 / 8); z++) { const l = grille.get(x * 4096 + z); if (l) for (const o of l) voir(o); } } }
  for (const o of actifs) {
    if (o.vu !== tour) o.but = 0; const f = o.f; if (f === o.but) { if (!f) actifs.delete(o); continue; } o.f = o.but > f ? Math.min(1, f + dt * 4.5) : Math.max(0, f - dt * 2.5); fondus[o.id] = Math.round(o.f * 255); change = true;
    if (!f !== !o.f) for (const [p] of o.l) { p.n += o.f ? 1 : -1; version++; }
    if (!o.f) actifs.delete(o);
  }
  if (change) texFondu.needsUpdate = true;
}
