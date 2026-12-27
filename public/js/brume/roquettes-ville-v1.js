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
  const L = new KTX2Loader().setTranscoderPath('/addons/libs/basis/').setWorkerLimit(Math.min(6, Math.max(2, (navigator.hardwareConcurrency || 4) - 2))).detectSupport(renderer); let tex = null, fait = 0; const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  await Promise.all(H.noms.map(async (nom, k) => {
    const r = await fetch(`/brume3d/${nom}`); if (!r.ok) throw new Error(`${nom} : ${r.status}`); const t = await new Promise(async (ok, ko) => L.parse(await r.arrayBuffer(), ok, ko)), n = t.mipmaps.length;
    if (!tex) { tex = t.isCompressedTexture ? new THREE.CompressedArrayTexture(t.mipmaps.map((m) => ({ width: m.width, height: m.height, data: new Uint8Array(m.data.byteLength * H.pages) })), H.pageCote, H.pageCote, H.pages, t.format, t.type) : null; if (!tex) throw new Error('images compressées non prises en charge'); Object.assign(tex, { colorSpace: THREE.SRGBColorSpace, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, anisotropy: aniso, name: 'sols' }); tex.octets = t.mipmaps.reduce((a, m) => a + m.data.byteLength, 0) * H.pages; }
    for (let i = 0; i < n; i++) tex.mipmaps[i].data.set(new Uint8Array(t.mipmaps[i].data.buffer, t.mipmaps[i].data.byteOffset, t.mipmaps[i].data.byteLength), t.mipmaps[i].data.byteLength * k); t.dispose(); suivi(++fait / H.pages);
  })); L.dispose(); tex.needsUpdate = true; uSol.value = tex;
}

async function assembler(H, octets) {
  const root = new THREE.Group(), paquets = [], tuiles = new THREE.DataTexture(octets(H.tuiles.d).slice(), H.tuiles.w, H.tuiles.h); Object.assign(tuiles, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 8, colorSpace: THREE.SRGBColorSpace, needsUpdate: true, name: 'tuiles' }); if (H.motifs) { const t = uMotifs.value = new THREE.DataArrayTexture(octets(H.motifs.d).slice(), H.motifs.cote, H.motifs.cote, H.motifs.n); Object.assign(t, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 8, colorSpace: THREE.SRGBColorSpace, needsUpdate: true, name: 'motifs' }); } const M = matieres(tuiles); let t0 = performance.now();
  const forme = (h) => {
    const I = new (h.gros ? Uint32Array : Uint16Array)(h.ni), TYPES = { p: h.i16 ? Int16Array : Float32Array, b: Uint16Array, n: Int8Array, c: Uint8Array, u: Uint16Array, t: Float32Array }, f = {}; MeshoptDecoder.decodeIndexBuffer(new Uint8Array(I.buffer), h.ni, h.gros ? 4 : 2, octets(h.i));
    for (const [k, [t, ...ou]] of Object.entries(h.flux)) { const u8 = new Uint8Array(h.nv * t); MeshoptDecoder.decodeVertexBuffer(u8, h.nv, t, octets(ou)); f[k] = new TYPES[k](u8.buffer); }
    const g = new THREE.BufferGeometry(), B = (a, n) => new THREE.InterleavedBuffer(a, n), A = (b, k, o, norm) => new THREE.InterleavedBufferAttribute(b, k, o, norm), n = B(f.n, 4); g.setIndex(new THREE.BufferAttribute(I, 1));
    if (h.i16) { const p = B(f.p, 4); g.setAttribute('position', A(p, 3, 0)); g.setAttribute('bat', A(p, 1, 3)); } else { g.setAttribute('position', new THREE.BufferAttribute(f.p, 3)); g.setAttribute('bat', A(B(f.b, 2), 1, 0)); } g.setAttribute('normal', A(n, 3, 0, true)); g.setAttribute('met', A(n, 1, 3, true));
    if (f.u) g.setAttribute('place', new THREE.BufferAttribute(f.u, 2, true)); else { const c = B(f.c, 4); g.setAttribute('color', A(c, 3, 0, true)); g.setAttribute('rug', A(c, 1, 3, true)); if (f.t) g.setAttribute(h.g === 'toit' ? 'uv' : 'motif', new THREE.BufferAttribute(f.t, 2)); }
    const [x0, y0, z0, x1, y1, z1] = h.boite, b = new THREE.Box3(V(x0 - h.or[0], y0 - h.or[1], z0 - h.or[2]).divideScalar(h.pas), V(x1 - h.or[0], y1 - h.or[1], z1 - h.or[2]).divideScalar(h.pas)); g.boundingBox = b; g.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); return [g, f.p, I];
  };
  for (const h of H.paquets) {
    const [g, P, I] = forme(h), m = new THREE.Mesh(g, M[`${h.g}${!sans.has('plein')}`]); m.matrix.makeScale(h.pas, h.pas, h.pas).setPosition(...h.or); m.matrixAutoUpdate = false; m.castShadow = h.g !== 'sol' && h.g !== 'jardin'; if (h.g === 'feuille') m.customDepthMaterial = M.ombreFeuille; m.receiveShadow = true; m.name = h.g; root.add(m);
    paquets.push({ m, h, P, saut: h.i16 ? 4 : 3, I, n: 0 }); if (performance.now() - t0 > 24) { await pause(); t0 = performance.now(); }
  }
  for (const h of H.instances) {
    const [g] = forme(h), mat = new Float32Array(octets(h.m).slice().buffer), im = new THREE.InstancedMesh(g, M.unifalse, h.n); g.deleteAttribute('bat'); g.setAttribute('bat', new THREE.InstancedBufferAttribute(new Uint16Array(octets(h.b).slice().buffer), 1)); im.instanceMatrix.array.set(mat); if (h.c) im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(octets(h.c).slice().buffer), 3); im.castShadow = im.receiveShadow = true; im.matrixAutoUpdate = false; root.add(im);
  }
  // Ce qui peut cacher le joueur : numéro, boîte, et où trouver ses triangles dans les paquets
  const C = new Uint32Array(octets(H.corps).slice().buffer), corps = new Map(), v = V(); t0 = performance.now();
  for (let i = 0; i < C.length; i += 4) { let c = corps.get(C[i + 1]); if (!c) corps.set(C[i + 1], c = { id: C[i + 1], b: new THREE.Box3(), l: [], but: 0, f: 0 }); const p = paquets[C[i]], { h } = p; c.l.push([p, C[i + 2], C[i + 3]]); for (let k = C[i + 2]; k < C[i + 2] + C[i + 3]; k++) { const j = p.I[k] * p.saut; c.b.expandByPoint(v.set(p.P[j] * h.pas + h.or[0], p.P[j + 1] * h.pas + h.or[1], p.P[j + 2] * h.pas + h.or[2])); } if (performance.now() - t0 > 24) { await pause(); t0 = performance.now(); } }
  const Ar = new Float32Array(octets(H.arbres).slice().buffer); for (let i = 0; i < Ar.length; i += 7) { let c = corps.get(Ar[i]); if (!c) corps.set(Ar[i], c = { id: Ar[i], l: [], but: 0, f: 0 }); c.c = V(Ar[i + 1], Ar[i + 2], Ar[i + 3]); c.r = V(Ar[i + 4], Ar[i + 5], Ar[i + 6]); c.b = new THREE.Box3(c.c.clone().sub(c.r), c.c.clone().add(c.r)); }
  const obstacles = [...corps.values()], grille = new Map(); for (const o of obstacles) { o.vu = 0; for (let x = Math.floor(o.b.min.x / 8); x <= Math.floor(o.b.max.x / 8); x++) for (let z = Math.floor(o.b.min.z / 8); z <= Math.floor(o.b.max.z / 8); z++) { const k = x * 4096 + z; let l = grille.get(k); if (!l) grille.set(k, l = []); l.push(o); } }
  // Deux formes vides gardent prêts les programmes du décor qui s'efface.
  for (const k of ['uni', 'toit', 'tapis', 'feuille']) { const p = paquets.find((x) => x.h.g === k); if (!p) continue; const g = p.m.geometry.clone(); g.setDrawRange(0, 0); const m = new THREE.Mesh(g, M[`${k}false`]); m.frustumCulled = false; m.receiveShadow = true; m.name = 'pret'; root.add(m); }
  return { root, paquets, vues: 0, obstacles, effacer, grille, actifs: new Set(), M, textures: [] };
}
// Programmes et images prêts avant d'afficher la ville : pas d'à-coup en arrivant dans une rue.
async function prechauffer(renderer) {
  if (sans.has('prechauffe') || !renderer) return; renderer.initTexture(uSol.value); renderer.initTexture(texFondu); if (uMotifs.value) renderer.initTexture(uMotifs.value); const tex = uSol.value; tex.mipmaps = tex.mipmaps.map(({ width, height }) => ({ width, height, data: new Uint8Array(0) })); await pause();
}

// ---------- Décor qui s'efface ----------
const rayon = new THREE.Ray(), A = V(), Bv = V(), Cv = V(), touche = V(), boule = new THREE.Sphere(V(), 1), r2 = new THREE.Ray();
function coupe(o, a, b) {
  const L = a.distanceTo(b); rayon.origin.copy(a); rayon.direction.copy(b).sub(a).divideScalar(L); const dedans = o.b.containsPoint(a); if (!dedans && (!rayon.intersectBox(o.b, touche) || touche.distanceTo(a) > L)) return false;
  if (o.c) { r2.origin.copy(a).sub(o.c).divide(o.r); r2.direction.copy(rayon.direction).divide(o.r).normalize(); return r2.intersectsSphere(boule); } // arbre : une boule allongée
  for (const [p, d, n] of o.l) { const { h, P, I, saut } = p, s = h.pas, [x, y, z] = h.or, lis = (t, k) => { const j = I[k] * saut; return t.set(P[j] * s + x, P[j + 1] * s + y, P[j + 2] * s + z); }; for (let i = d; i < d + n; i += 3) if (rayon.intersectTriangle(lis(A, i), lis(Bv, i + 1), lis(Cv, i + 2), false, touche) && touche.distanceTo(a) < L) return true; }
  return false;
}
let tour = 0;
function effacer(dt, oeil, vus) {
  const { grille, actifs, M } = ville; let change = false; tour++;
  if (ville.vues < 2 && !sans.has('prechauffe')) for (const p of ville.paquets) p.m.frustumCulled = ville.vues === 1; if (ville.vues < 2) ville.vues++; // première image : tout est envoyé à la carte graphique d'un coup
  const voir = (o) => { if (o.vu === tour) return; o.vu = tour; o.but = vus.some((p) => coupe(o, p, oeil)) ? 1 : 0; if (o.but) actifs.add(o); };
  if (oeil) { if (sans.has('grille')) ville.obstacles.forEach(voir); else { let x0 = oeil.x, x1 = x0, z0 = oeil.z, z1 = z0; for (const p of vus) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); } for (let x = Math.floor(x0 / 8); x <= Math.floor(x1 / 8); x++) for (let z = Math.floor(z0 / 8); z <= Math.floor(z1 / 8); z++) { const l = grille.get(x * 4096 + z); if (l) for (const o of l) voir(o); } } }
  for (const o of actifs) {
    if (o.vu !== tour) o.but = 0; const f = o.f; if (f === o.but) { if (!f) actifs.delete(o); continue; } o.f = o.but > f ? Math.min(1, f + dt * 4.5) : Math.max(0, f - dt * 2.5); fondus[o.id] = Math.round(o.f * 255); change = true;
    if (!f !== !o.f) for (const [p] of o.l) { p.n += o.f ? 1 : -1; if (!sans.has('plein')) p.m.material = M[`${p.h.g}${p.n === 0}`]; }
    if (!o.f) actifs.delete(o);
  }
  if (change) texFondu.needsUpdate = true;
}
