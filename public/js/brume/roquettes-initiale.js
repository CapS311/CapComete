// Version de référence, sans optimisation : même méthode que Shibuya (fusion au chargement par quartier et par matière), images d'origine. Ouverte avec ?ville=initiale, pour comparer.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { ECHELLE } from '/shared/roquettes.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), QUARTIER = 26, EFFACE = 0.14, COTE = 128;
const fondus = new Uint8Array(COTE * COTE), texFondu = new THREE.DataTexture(fondus, COTE, COTE, THREE.RedFormat); texFondu.needsUpdate = true;
const uFondu = { value: texFondu }; let ville = null, attente = null;

function habiller(m, uni) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uFondu = uFondu;
    s.vertexShader = `attribute float bat; varying float vFondu; uniform sampler2D uFondu;\n${uni ? 'attribute vec2 matiere; varying vec2 vMatiere;\n' : ''}${s.vertexShader}`
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vFondu = texelFetch(uFondu, ivec2(mod(bat, ${COTE}.), bat / ${COTE}.), 0).r;\n${uni ? ' vMatiere = matiere;' : ''}`);
    s.fragmentShader = `varying float vFondu;\n${uni ? 'varying vec2 vMatiere;\n' : ''}${s.fragmentShader}`
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if (vFondu > .004) { vec2 g = floor(mod(gl_FragCoord.xy, 4.)); vec2 a = floor(g / 2.), b = mod(g, 2.); float t = (4. * mod(b.x * 2. + b.y * 3., 4.) + mod(a.x * 2. + a.y * 3., 4.) + .5) / 16.; if (t > 1. - vFondu * ${(1 - EFFACE).toFixed(2)}) discard; }`)
      .replace('#include <normal_fragment_begin>', m.alphaTest ? '#include <normal_fragment_begin>\n normal *= faceDirection;' : '#include <normal_fragment_begin>') // feuilles : même lumière sur les deux faces
      .replace('#include <roughnessmap_fragment>', uni ? 'float roughnessFactor = vMatiere.x;' : '#include <roughnessmap_fragment>')
      .replace('#include <metalnessmap_fragment>', uni ? 'float metalnessFactor = vMatiere.y;' : '#include <metalnessmap_fragment>');
  };
  m.customProgramCacheKey = () => `roquettes-initiale${uni ? 'u' : ''}${m.alphaTest ? 'f' : ''}`; return m;
}
export function charger(suivi = () => {}) {
  attente ??= (async () => {
    const r = await fetch('/brume3d/roquettes-initiale.glb'); if (!r.ok) throw new Error(`roquettes-initiale.glb : ${r.status}`);
    const total = Number(r.headers.get('X-Taille')) || 72e6, bouts = []; let lu = 0; for (const l = r.body.getReader(); ;) { const { done, value } = await l.read(); if (done) break; bouts.push(value); lu += value.length; suivi(Math.min(0.99, lu / total)); }
    const buf = await new Blob(bouts).arrayBuffer(), gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(buf, '/brume3d/');
    gltf.scene.scale.setScalar(ECHELLE); gltf.scene.updateMatrixWorld(true); ville = await assembler(gltf.scene, gltf.asset.extras ?? gltf.scene.userData); suivi(1); return ville;
  })().catch((e) => { attente = null; throw e; });
  return attente;
}
const pause = () => new Promise((ok) => setTimeout(ok));
async function assembler(scene) {
  const tas = new Map(), corps = new Map(), v = V(), n3 = new THREE.Matrix3(); let vu = 0, t0 = performance.now(), dernier = 0;
  const meshes = [], arbres = []; scene.traverse((o) => { if (o.isInstancedMesh) arbres.push(o); else if (o.isMesh) meshes.push(o); });
  for (const o of meshes) {
    const g = o.geometry; g.boundingSphere ?? g.computeBoundingSphere(); v.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
    const m = o.material, uni = !m.map, cle = `${Math.floor(v.x / QUARTIER)},${Math.floor(v.z / QUARTIER)}|${uni ? 'uni' : m.uuid}`;
    if (!tas.has(cle)) tas.set(cle, { uni, mat: m, l: [], ns: 0, ni: 0 }); const t = tas.get(cle); let bat = 0; for (let q = o; q; q = q.parent) if (q.userData.b) { bat = q.userData.b; break; }
    t.l.push([o, bat]); t.ns += g.attributes.position.count; t.ni += g.index.count;
  }
  const root = new THREE.Group();
  for (const { uni, mat, l, ns, ni } of tas.values()) {
    const P = new Float32Array(ns * 3), N = new Int8Array(ns * 4), C = new Uint16Array(ns * 4), B = new Uint16Array(ns), I = new (ns > 65535 ? Uint32Array : Uint16Array)(ni), U = uni ? null : new Float32Array(ns * 2), R = uni ? new Uint8Array(ns * 2) : null; let s = 0, k = 0;
    for (const [o, bat] of l) {
      const g = o.geometry, a = g.attributes, m = o.material, e = o.matrixWorld.elements, sens = o.matrixWorld.determinant() < 0; n3.getNormalMatrix(o.matrixWorld); const q = n3.elements, base = uni ? m.color : null, ids = a._bat;
      for (let i = 0; i < a.position.count; i++) {
        const j = s + i, x = a.position.getX(i), y = a.position.getY(i), z = a.position.getZ(i), nx = a.normal.getX(i), ny = a.normal.getY(i), nz = a.normal.getZ(i);
        P[j * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[j * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[j * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        const ax = q[0] * nx + q[3] * ny + q[6] * nz, ay = q[1] * nx + q[4] * ny + q[7] * nz, az = q[2] * nx + q[5] * ny + q[8] * nz, L = 127 / (Math.hypot(ax, ay, az) || 1); N[j * 4] = ax * L; N[j * 4 + 1] = ay * L; N[j * 4 + 2] = az * L;
        let r = 1, v2 = 1, b = 1; if (a.color) { r = a.color.getX(i); v2 = a.color.getY(i); b = a.color.getZ(i); } if (uni) { r *= base.r; v2 *= base.g; b *= base.b; }
        C[j * 4] = r * 65535; C[j * 4 + 1] = v2 * 65535; C[j * 4 + 2] = b * 65535; C[j * 4 + 3] = 65535; B[j] = ids ? ids.getX(i) : bat;
        if (U && a.uv) { U[j * 2] = a.uv.getX(i); U[j * 2 + 1] = a.uv.getY(i); } if (uni) { R[j * 2] = m.roughness * 255; R[j * 2 + 1] = m.metalness * 255; }
      }
      const X = g.index.array, w = g.index.count; for (let i = 0; i < w; i += 3) {
        I[k + i] = X[i] + s; I[k + i + 1] = X[sens ? i + 2 : i + 1] + s; I[k + i + 2] = X[sens ? i + 1 : i + 2] + s;
        const id = B[X[i] + s]; if (id) { let c = corps.get(id); if (!c) corps.set(id, c = { b: new THREE.Box3(), t: [] }); for (let h = 0; h < 3; h++) { const j = I[k + i + h] * 3; c.t.push(P[j], P[j + 1], P[j + 2]); } if (id > dernier) dernier = id; }
      }
      s += a.position.count; k += w; if ((vu += w) > 4e5 && performance.now() - t0 > 24) { vu = 0; await pause(); t0 = performance.now(); }
    }
    const g = new THREE.BufferGeometry(), attr = (nom, A, n, norm) => g.setAttribute(nom, new THREE.BufferAttribute(A, n, norm)); g.setIndex(new THREE.BufferAttribute(I, 1)); attr('position', P, 3); attr('normal', N, 4, true); attr('color', C, 4, true); attr('bat', B, 1); if (U) attr('uv', U, 2); if (uni) attr('matiere', R, 2, true);
    g.computeBoundingSphere(); const m = uni ? new THREE.MeshStandardMaterial() : mat.clone(); if (uni) m.side = THREE.DoubleSide; m.vertexColors = true; if (m.map) m.map.anisotropy = 8;
    const mesh = new THREE.Mesh(g, habiller(m, uni)); mesh.castShadow = !/^Sol/.test(mat.name) || uni; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.name = uni ? 'uni' : mat.name; root.add(mesh);
  }
  const obstacles = []; for (const [id, c] of corps) { const t = new Float32Array(c.t); for (let i = 0; i < t.length; i += 3) c.b.expandByPoint(v.fromArray(t, i)); obstacles.push({ id, t, b: c.b, but: 0, f: 0 }); }
  // Arbres : un groupe d'instances par modèle et par matière, comme dans le .blend. Feuillage et tronc d'un même arbre partagent leur numéro.
  const numeros = new Map(), m4 = new THREE.Matrix4();
  for (const o of arbres) {
    const modele = o.name.split('_').slice(0, 3).join('_'), g = o.geometry.clone(), n = o.count; g.computeBoundingBox();
    if (!numeros.has(modele)) numeros.set(modele, Array.from({ length: n }, () => ++dernier)); const ids = numeros.get(modele);
    g.setAttribute('bat', new THREE.InstancedBufferAttribute(new Uint16Array(ids), 1)); const m = habiller(o.material.clone(), false), im = new THREE.InstancedMesh(g, m, n); im.instanceColor = o.instanceColor; m.side = THREE.DoubleSide;
    for (let i = 0; i < n; i++) { o.getMatrixAt(i, m4); m4.premultiply(o.matrixWorld); im.setMatrixAt(i, m4); if (!/Tronc$/.test(o.name)) { const b = g.boundingBox.clone().applyMatrix4(m4); obstacles.push({ id: ids[i], t: null, b, c: b.getCenter(V()), r: b.getSize(V()).multiplyScalar(0.5), but: 0, f: 0 }); } }
    im.castShadow = im.receiveShadow = true; im.matrixAutoUpdate = false; im.name = o.name; root.add(im);
  }
  return { root, obstacles, effacer };
}

const rayon = new THREE.Ray(), A = V(), Bv = V(), Cv = V(), touche = V(), boule = new THREE.Sphere(V(), 1), r2 = new THREE.Ray();
function coupe(o, a, b) {
  const L = a.distanceTo(b); rayon.origin.copy(a); rayon.direction.copy(b).sub(a).divideScalar(L); const dedans = o.b.containsPoint(a); if (!dedans && (!rayon.intersectBox(o.b, touche) || touche.distanceTo(a) > L)) return false;
  if (!o.t) { r2.origin.copy(a).sub(o.c).divide(o.r); r2.direction.copy(rayon.direction).divide(o.r).normalize(); return r2.intersectsSphere(boule); } // arbre : une boule allongée
  for (let i = 0; i < o.t.length; i += 9) if (rayon.intersectTriangle(A.fromArray(o.t, i), Bv.fromArray(o.t, i + 3), Cv.fromArray(o.t, i + 6), false, touche) && touche.distanceTo(a) < L) return true;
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
