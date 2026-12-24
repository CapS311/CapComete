// Arène de Saut de page : un monde en papier découpé, vu de face. Les personnages restent en 3D. Tout est découpé ici, sans fichier de décor.
// Le décor défile et la caméra ne bouge pas : hauteur affichée = hauteur du jeu - bas de l'écran - H / 2.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { COLORS } from '/shared/content.js';
import { PAGE as P, SORTES as S, ecartPage } from '/shared/page.js';
import { sfx } from '../audio.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), DIST = P.H / 2 / Math.tan(Math.PI * 21 / 180), PI = Math.PI;
const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
const TON = { [S.SIMPLE]: ['#4fcf8d', '#ffffff'], [S.TROMBONE]: ['#ff7fae', '#4b7bec'], [S.POSTIT]: ['#ffd84d', '#ffb02e'], [S.DECHIRE]: ['#d9a877', '#f6e3c8'], [S.REGLE]: ['#ffc95c', '#7a4a1e'] };

// ---------- Découpage ----------
const pts = (l) => new THREE.Shape(l.map(([x, y]) => new THREE.Vector2(x, y)));
const rond = (r, x = 0, y = 0) => { const s = new THREE.Shape(); s.absarc(x, y, r, 0, PI * 2); return s; };
function carte(w, h, r = 0.12, x = 0, y = 0) { const s = new THREE.Shape(), a = x - w / 2, b = y - h / 2; s.moveTo(a + r, b); s.lineTo(a + w - r, b); s.quadraticCurveTo(a + w, b, a + w, b + r); s.lineTo(a + w, b + h - r); s.quadraticCurveTo(a + w, b + h, a + w - r, b + h); s.lineTo(a + r, b + h); s.quadraticCurveTo(a, b + h, a, b + h - r); s.lineTo(a, b + r); s.quadraticCurveTo(a, b, a + r, b); return s; }
function astre(n, r0, r1, x = 0, y = 0) { return pts(Array.from({ length: n * 2 }, (_, i) => { const a = i * PI / n + PI / 2, r = i % 2 ? r1 : r0; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; })); }
function nuee(l) { const s = new THREE.Shape(); s.moveTo(-l, 0); s.absarc(-l * 0.62, 0.28, 0.5, PI * 1.1, PI * 0.35, true); s.absarc(-l * 0.1, 0.62, 0.78, PI * 0.95, PI * 0.15, true); s.absarc(l * 0.55, 0.32, 0.58, PI * 0.75, -PI * 0.15, true); s.lineTo(l, 0); s.quadraticCurveTo(l * 0.5, -0.32, 0, -0.18); s.quadraticCurveTo(-l * 0.5, -0.34, -l, 0); return s; }
// Une pièce de papier : forme, couleur, épaisseur, place, et marge pour le bord blanc façon autocollant.
function piece(shape, color, { z = 0, d = 0.06, marge = 0, b = 0.025, r = 0, p = [0, 0] } = {}) {
  const g = new THREE.ExtrudeGeometry([].concat(shape), { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, bevelOffset: marge - b, curveSegments: 14 }); g.rotateZ(r); g.translate(p[0], p[1], z); return teinte(g, color);
}
function teinte(geo, color) { const g = geo.index ? geo.toNonIndexed() : geo, c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
const colle = (l) => mergeGeometries(l.map((g) => (g.index ? g.toNonIndexed() : g)));
const collant = (shape, color, o = {}) => [piece(shape, '#ffffff', { ...o, marge: 0.13 }), piece(shape, color, { ...o, z: (o.z || 0) + 0.07 })];
// Bande dont le haut est découpé en vagues ; la période permet de la faire défiler sans fin.
function vagues(x0, x1, y, bas, h, L, k = 0) { const l = [[x0, bas]]; for (let x = x0; x <= x1 + 1e-6; x += 0.25) l.push([x, y + h * (Math.sin(x / L * PI * 2 + k) + 0.45 * Math.sin(x / L * PI * 4 + k * 2.3))]); l.push([x1, bas]); return pts(l); }

function grain() { // fibres et grain du papier, en gris très clair
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N);
  for (let i = 0; i < N * N; i++) { const v = 238 + (alea(i, 1) + alea(i, 2)) * 8; im.data.set([v, v, v, 255], i * 4); } g.putImageData(im, 0, 0);
  for (let i = 0; i < 900; i++) { const x = alea(i, 3) * N, y = alea(i, 4) * N, a = alea(i, 5) * 6.28, l = 6 + alea(i, 6) * 16; g.strokeStyle = alea(i, 7) < 0.5 ? 'rgba(255,255,255,.5)' : 'rgba(170,160,150,.16)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.7) * l * 1.6, y + Math.sin(a + 0.7) * l * 1.6); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

let M = null; // matières et modèles, fabriqués une seule fois
// Papier qui se dissipe : uVie va de 1 (intact) à 0 (presque effacé), avec un bord clair autour des trous.
function matiere(vie = false) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: M.grain, roughness: 0.95 }); if (!vie) return m;
  const u = m.userData.vie = { value: 1 }; m.onBeforeCompile = (s) => {
    s.uniforms.uVie = u; s.vertexShader = `varying vec3 vO;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position;');
    s.fragmentShader = `varying vec3 vO; uniform float uVie;
      float ha(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float br(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(ha(i), ha(i + vec3(1,0,0)), f.x), mix(ha(i + vec3(0,1,0)), ha(i + vec3(1,1,0)), f.x), f.y), mix(mix(ha(i + vec3(0,0,1)), ha(i + vec3(1,0,1)), f.x), mix(ha(i + vec3(0,1,1)), ha(i + vec3(1,1,1)), f.x), f.y), f.z); }
      ${s.fragmentShader}`.replace('#include <map_fragment>', `#include <map_fragment>
      { float n = br(vO * 3.2) * .7 + br(vO * 8.) * .3, k = (1. - uVie) * .62; if (n < k) discard; if (uVie < .995) { diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .97, .9), smoothstep(k + .09, k + .03, n)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), (1. - uVie) * .28); } }`);
  }; m.customProgramCacheKey = () => 'papier-vie'; return m;
}

function modeles() {
  M = { grain: grain() }; M.grain.repeat.set(0.22, 0.22); M.papier = matiere(); M.effet = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, side: THREE.DoubleSide });
  const E = P.EPAIS, dent = (l, y, h, k) => { const n = Math.round(l * 5), a = [[-l / 2, -0.12]]; for (let i = 0; i <= n; i++) a.push([-l / 2 + l * i / n, y - h * alea(i, k)]); a.push([l / 2, -0.12]); return pts(a); };
  const [vert] = TON[S.SIMPLE], [rose, bleu] = TON[S.TROMBONE], [jaune, orange] = TON[S.POSTIT], [kraft, clair] = TON[S.DECHIRE], fil = (l, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map(([x, y]) => V(x, y, 0)), false, 'catmullrom', 0.35), 70, r, 8);
  // Dessus à la hauteur 0, partie avant tournée vers nous.
  const simple = colle([piece(dent(2.6, -E - 0.02, 0.16, 11), '#ffffff', { z: -0.52, d: 1.02 }), piece(carte(2.68, E * 0.72, 0.13, 0, -E * 0.36), vert, { z: -0.6, d: 1.2 }), ...[-0.85, -0.3, 0.25, 0.8].map((x) => piece(carte(0.28, 0.06, 0.03, x, -E * 0.36), '#d5f7e3', { z: 0.62, d: 0.02, b: 0.008 }))]);
  const trombone = colle([piece(carte(1.98, 0.28, 0.12, 0, -0.14), rose, { z: -0.6, d: 1.2 }), piece(carte(1.6, 0.2, 0.09, 0, -1.02), '#ffb3cf', { z: -0.45, d: 0.9 }),
    ...[-0.2, 0.32].map((z) => teinte(fil([[-0.55, -0.3], [0.5, -0.3], [0.74, -0.42], [0.5, -0.55], [-0.5, -0.55], [-0.74, -0.68], [-0.5, -0.81], [0.5, -0.81], [0.66, -0.9], [0.4, -0.96]], 0.065).translate(0, 0, z), bleu))]);
  const coin = new THREE.Shape(); coin.moveTo(-1.02, 0); coin.lineTo(1.02, 0); coin.lineTo(1.02, -0.42); coin.quadraticCurveTo(0.85, -0.6, 0.62, -0.74); coin.lineTo(-1.02, -0.74); coin.lineTo(-1.02, 0);
  const chevron = (x) => pts([[x, -0.17], [x + 0.13, -0.17], [x + 0.31, -0.38], [x + 0.13, -0.59], [x, -0.59], [x + 0.18, -0.38]]);
  const postit = colle([piece(carte(2.14, 0.3, 0.06, 0, -0.15), jaune, { z: -0.6, d: 1.14 }), piece(coin, '#ffe272', { z: 0.56, d: 0.03 }), piece(pts([[1.02, -0.42], [0.62, -0.74], [0.66, -0.4]]), '#ffc433', { z: 0.62, d: 0.04 }), ...[-0.72, -0.3, 0.12].map((x) => piece(chevron(x), orange, { z: 0.61, d: 0.02, b: 0.008 }))]);
  const zig = [[0.05, -0.06], [-0.12, -0.12], [0.1, -0.24], [-0.08, -0.36], [0.06, -0.5]], moitie = (s) => { const l = 1.34, a = [[s * l, -0.06], [s * l, -0.36]]; for (let i = 0; i <= 6; i++) a.push([s * (l - (i + 0.5) * 0.18), -0.4 - 0.14 * alea(i, s + 9)]); a.push(...[...zig].reverse().map(([x, y]) => [x + s * 0.07, y])); return pts(a); };
  M.moities = [-1, 1].map((s) => colle([piece(moitie(s), clair, { z: -0.55, d: 1.1 }), piece(moitie(s), kraft, { z: 0.5, d: 0.12, marge: -0.05 }), piece(carte(1.12, 0.1, 0.03, s * 0.76, -0.03), kraft, { z: -0.55, d: 1.1, b: 0.03 })])); const [g, d] = M.moities.map((m, i) => m.clone().rotateZ((i ? 1 : -1) * 0.06));
  const ticks = []; for (let i = -26; i <= 26; i++) ticks.push(piece(carte(0.05, i % 5 ? 0.22 : 0.42, 0.01, i * 0.5, i % 5 ? -0.13 : -0.23), '#7a4a1e', { z: 0.79, d: 0.01, b: 0.004 }));
  const regle = colle([piece(carte(27, 0.75, 0.08, 0, -0.375), '#ffc95c', { z: -0.8, d: 1.56 }), ...ticks]);
  M.plats = { [S.SIMPLE]: [simple, 2.6], [S.TROMBONE]: [trombone, 1.9], [S.POSTIT]: [postit, 2.1], [S.DECHIRE]: [colle([g, d]), 2.6], [S.REGLE]: [regle, 0] };
  // Décor : autocollants de papier, derrière les plateformes.
  const nuage = (l, c) => colle([piece(nuee(l), '#ffffff', { marge: 0.1 }), piece(nuee(l * 0.8), c, { z: 0.09, p: [0.1, 0.02] })]);
  const ballon = (a, b) => { const c = new THREE.Shape(); c.moveTo(0, 1.35); c.bezierCurveTo(1.35, 1.35, 1.25, 0.1, 0.32, -0.75); c.lineTo(-0.32, -0.75); c.bezierCurveTo(-1.25, 0.1, -1.35, 1.35, 0, 1.35); const f = new THREE.Shape(); f.moveTo(0, 1.33); f.bezierCurveTo(0.6, 1.2, 0.55, 0, 0.13, -0.75); f.lineTo(-0.13, -0.75); f.bezierCurveTo(-0.55, 0, -0.6, 1.2, 0, 1.33); return colle([...collant(c, a), piece(f, b, { z: 0.14 }), ...[-0.25, 0.25].map((x) => piece(carte(0.05, 0.5, 0.01, x, -1), '#8a5a3c', { z: 0.05 })), ...collant(carte(0.68, 0.45, 0.1, 0, -1.4), '#c98a4e')]); };
  const losange = [[0, 1.1], [0.75, 0.15], [0, -1.1], [-0.75, 0.15]], cerf = colle([...collant(pts(losange), '#ff8a5c'), piece(pts([[0, 1.05], [0.7, 0.15], [0, 0.15]]), '#ffd23f', { z: 0.13 }), piece(pts([[0, 0.15], [0, -1.02], [-0.7, 0.15]]), '#a88bff', { z: 0.13 }), ...[0, 1, 2].map((i) => piece(pts([[-0.22, 0.13], [0, 0], [0.22, 0.13], [0.22, -0.13], [0, 0], [-0.22, -0.13]]), ['#ffd23f', '#4fcf8d', '#ff7fae'][i], { p: [Math.sin(i * 1.7) * 0.22 + 0.05, -1.5 - i * 0.48], r: 0.3 - i * 0.3 }))]);
  const oiseau = colle([piece(pts([[-1.1, 0.1], [0.1, 0.35], [0.95, 0.1], [0.1, -0.35]]), '#ffffff'), piece(pts([[-0.35, 0.18], [0.35, 1.25], [0.4, 0.15]]), '#8fd0ff', { z: 0.06 }), piece(pts([[-0.35, 0.05], [0.05, 0.95], [0.35, 0.05]]), '#5eb4f5', { z: 0.13 }), piece(pts([[-1.1, 0.1], [-1.35, 0.5], [-0.75, 0.16]]), '#8fd0ff', { z: 0.06 }), piece(pts([[0.95, 0.1], [0.6, 0.2], [0.62, 0]]), '#ff9a3d', { z: 0.07 })]);
  const soleil = colle([...collant(astre(12, 1.55, 1.12), '#ffb52e'), piece(rond(0.95), '#ffd84d', { z: 0.14 }), ...[-0.3, 0.3].flatMap((x) => [piece(rond(0.085, x, 0.12), '#6a4326', { z: 0.21, d: 0.02 }), piece(rond(0.13, x * 1.8, -0.13), '#ff9a8a', { z: 0.21, d: 0.02 })]), teinte(new THREE.TorusGeometry(0.2, 0.04, 8, 18, PI).rotateZ(PI).translate(0, -0.08, 0.24), '#6a4326')]);
  const arc = (r, e) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, PI); s.lineTo(-r + e, 0); s.absarc(0, 0, r - e, PI, 0, true); return s; }, ciel = colle([piece(arc(2.1, 1.45), '#ffffff', { marge: 0.1 }), ...['#ff6b6b', '#ffb03a', '#ffe04d', '#5fd68a', '#5aa9ff'].map((c, i) => piece(arc(2.05 - i * 0.26, 0.27), c, { z: 0.09 + i * 0.03 })), ...[-1.4, 1.4].map((x) => piece(nuee(0.95), '#ffffff', { z: 0.26, p: [x, -0.1] }))]);
  const etoile = (c) => colle(collant(astre(5, 0.62, 0.3), c));
  M.decor = [nuage(1.7, '#eef8ff'), ballon('#ff7f6b', '#ffe2a8'), nuage(1.35, '#ffeef6'), cerf, oiseau, soleil, nuage(1.9, '#eef8ff'), ballon('#7d8bff', '#ffd1ec'), ciel, etoile('#ffd84d'), oiseau, etoile('#ff9fc6')];
  // Bandes de ciel superposées, collines du départ, bords et vagues du premier plan.
  M.bandes = ['#a9dcf8', '#97d1f5', '#b9e4fb', '#8ecbf3'].map((c, i) => colle([piece(vagues(-34, 34, 0.12, -17, 0.55, 17 - i * 2.5, i * 2), '#f7fdff', { d: 0.04 }), piece(vagues(-34, 34, 0, -17, 0.55, 17 - i * 2.5, i * 2), c, { z: 0.06, d: 0.04 })]));
  const sapin = (x, y, s) => [piece(carte(0.22 * s, 0.6 * s, 0.03, x, y), '#9a6a42'), ...[0, 1, 2].map((i) => piece(pts([[x - (0.75 - i * 0.16) * s, y + (0.25 + i * 0.5) * s], [x + (0.75 - i * 0.16) * s, y + (0.25 + i * 0.5) * s], [x, y + (1.15 + i * 0.5) * s]]), ['#2fa56b', '#3cba7b', '#55cf8f'][i], { z: 0.05 + i * 0.06 }))];
  const maison = (x, y, a, b) => [...collant(carte(1.5, 1.3, 0.04, x, y + 0.5), a), ...collant(pts([[x - 1, y + 1.1], [x + 1, y + 1.1], [x, y + 2]]), b, { z: 0.08 }), piece(carte(0.38, 0.7, 0.05, x - 0.3, y + 0.2), '#8a5a3c', { z: 0.14 }), piece(carte(0.4, 0.4, 0.04, x + 0.35, y + 0.6), '#bfe9ff', { z: 0.14 })];
  M.sol = [[colle([piece(vagues(-34, 34, 3.2, -14, 1.1, 19, 1), '#b9ecc0')]), -2.15], [colle([piece(vagues(-34, 34, 1.5, -14, 0.9, 14, 3), '#8edca0'), ...[-9.5, -4.2, 5.4, 10.5, -14].flatMap((x, i) => sapin(x, 1.4 + alea(i, 21), 0.9 + alea(i, 22) * 0.4))]), -1.85], [colle([piece(vagues(-34, 34, -0.1, -14, 0.5, 11, 0.4), '#62c97e'), ...maison(-6.6, 0.1, '#fff0d6', '#ff7f6b'), ...maison(1.8, -0.1, '#ffe0ee', '#7d8bff'), ...maison(8, 0, '#e4f4ff', '#ffb52e'), ...sapin(-2.4, 0.1, 0.85), ...sapin(4.6, 0.1, 0.7)]), -1.45]];
  const bord = (l, c, k) => { const a = [[34, -20], [34, 32]]; for (let y = 32; y >= -20 - 1e-6; y -= 0.25) a.push([l + 0.24 * Math.sin(y / 8 * PI * 2 + k) + 0.12 * Math.sin(y / 4 * PI * 2 + k * 2), y]); return [piece(pts(a), '#ffffff', { d: 0.03, marge: 0.09 }), piece(pts(a), c, { z: 0.05, d: 0.03 })]; };
  const pose = (s) => { const l = []; for (let j = -2; j <= 3; j++) for (const [x, y, k, c] of s) l.push(...collant(k === 5 ? astre(5, 0.5, 0.25, x, y + j * 8) : rond(k, x, y + j * 8), c, { z: 0.09 })); return l; };
  M.bords = [[colle(bord(0, '#a99af5', 0)), 0], [colle(bord(1.7, '#8f7cec', 2)), 0.3], [colle([...bord(3.5, '#7764dc', 4), ...pose([[5.4, 1.2, 5, '#ffd84d'], [7.6, 4.6, 5, '#ff9fc6'], [5.9, 6.3, 0.24, '#8fe0c0'], [9.6, 0.4, 0.3, '#8fd0ff'], [10.4, 6.4, 5, '#ffd84d'], [7.8, 1.9, 0.17, '#ffffff']])]), 0.6]];
  M.mer = [['#5fb8f2', 0.75, 0.3, 6, 0], ['#3f93e6', 0.38, 0.34, 5, 2], ['#2b6fd0', -0.05, 0.36, 7, 4]].map(([c, y, h, L, k]) => [colle([piece(vagues(-42, 42, y, -9, h, L, k), '#ffffff', { d: 0.03, marge: 0.09 }), piece(vagues(-42, 42, y, -9, h, L, k), c, { z: 0.05, d: 0.03 })]), L]);
  M.gommette = [colle([piece(rond(0.98), '#ffffff', { d: 0.03 })]), colle([piece(astre(16, 1.24, 1.08), '#ffffff', { d: 0.03 })])]; M.pastille = piece(rond(0.86), '#ffffff', { d: 0.03 });
  M.socle = colle([piece(carte(3.4, 0.5, 0.2, 0, -0.25), '#ffce3a', { z: -0.7, d: 1.4 }), ...collant(astre(10, 0.62, 0.48, 0, -0.55), '#ff7f6b', { z: 0.75 }), piece(astre(5, 0.32, 0.15, 0, -0.55), '#fff6d6', { z: 0.9 })]);
}

export function buildPage() {
  if (!M) modeles(); const root = new THREE.Group(), plats = new Map(), vus = new Map(), gommettes = new Map(), decor = new Map(), bandes = new Map(), chutes = [], confettis = [];
  const maille = (geo, mat = M.papier, ombre = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = ombre; m.receiveShadow = true; m.userData.partage = mat === M.papier; return m; };
  // Feuille du fond : elle défile grâce à sa texture.
  const fibre = M.grain.clone(); fibre.repeat.set(20, 14); fibre.needsUpdate = true; const fond = new THREE.Mesh(new THREE.PlaneGeometry(120, 84), new THREE.MeshStandardMaterial({ color: '#c8ebfc', map: fibre, roughness: 1 })); fond.position.z = -4.2; fond.receiveShadow = true; root.add(fond);
  const sol = M.sol.map(([g, z]) => { const m = maille(g); m.position.z = z; root.add(m); return m; });
  const bords = M.bords.flatMap(([g, dx], i) => [1, -1].map((s) => { const m = maille(g); m.position.z = 1.15 + i * 0.16; m.scale.x = s; m.userData.s = s; m.userData.dx = dx; root.add(m); return m; }));
  const mer = M.mer.map(([g, L], i) => { const m = maille(g); m.position.z = 1.75 + i * 0.16; m.userData.L = L; root.add(m); return m; });
  const bouts = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.24, 0.17), M.effet, 260); bouts.frustumCulled = false; bouts.count = 0; bouts.setColorAt(0, new THREE.Color()); bouts.castShadow = true; root.add(bouts); bouts.userData.partage = false;
  const socles = []; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), un = V(1, 1, 1), at = V();
  let x = null, cam = null, ecam = 0, age = 0, temps = 0, image = -1, X = 11, rang = 0;
  const haut = (y) => y - cam - P.H / 2, lache = (px, py, color, n = 12, f = 1) => { for (let i = 0; i < n && confettis.length < 260; i++) { const a = Math.random() * PI * 2, s = (1 + Math.random() * 4) * f; confettis.push({ x: px + (Math.random() - 0.5) * 1.2 * f, y: py, z: Math.random() - 0.3, vx: Math.cos(a) * s, vy: Math.sin(a) * s + 2.5, r: Math.random() * 6, w: 4 + Math.random() * 7, t: 1 + Math.random() * 0.6, c: new THREE.Color(color) }); } };
  // Une fois par image : reprend les nouvelles du serveur et prolonge le mouvement entre deux.
  function suivre(world, dt) {
    if (image === world.time) return; image = world.time; temps += dt; const s = world.snap?.x; if (!s) return;
    if (s !== x) { const neuf = !x || s.t !== x.t; if (cam === null || Math.abs(s.c - cam) > 6) { cam = s.c; ecam = 0; } else if (neuf) { ecam = cam - s.c; } if (neuf) age = 0; X = s.X; x = s; } else age += dt;
    if (x.t > 0 && age < 0.2) cam = x.c + x.m * age + (ecam *= Math.exp(-dt * 12)); arena.recul = Math.max(1, (X + P.BORD) / (0.62 * P.H / 2 * Math.max(1.55, innerWidth / innerHeight))); // toute la page tient à côté du panneau d'entraînement
  }
  const finie = (p) => p.cheer || (x?.t > 0 && age > 0.7 && p.alive);
  const arena = {
    id: 'page', root, modele: true, sansAnneau: true, mist: new THREE.Group(), cam: [0, 0, DIST], vise: [0, 0, 0], recul: 1.3,
    mood: { sun: '#fff3dc', sunI: 1.75, dir: [-4.5, 8, 22], sky: '#ffffff', ground: '#d8d4f2', hemi: 2.5, env: 0.12, expo: 1, bloom: 0, fog: '#c8ebfc', near: 95, far: 330, top: '#c8ebfc', low: '#c8ebfc' },
    reset() {
      x = null; cam = null; ecam = age = rang = 0; image = -1; for (const o of plats.values()) { root.remove(o.m); o.m.material.dispose(); } plats.clear(); for (const o of chutes.splice(0)) root.remove(o.m); confettis.length = 0; vus.clear();
      for (const g of gommettes.values()) { root.remove(g); g.children[1].material.dispose(); } gommettes.clear(); for (const s of socles.splice(0)) root.remove(s);
    },
    // Place le personnage : mouvement prolongé entre deux nouvelles, rebond prévu à l'écran sans attendre le serveur.
    place(p, dt, o, world) {
      suivre(world, dt); if (!x || !p.goal) return { speed: 0 };
      let s = vus.get(p.pid); if (!s) vus.set(p.pid, s = { x: p.goal.x, y: p.goal.y, vx: 0, vy: 0, ex: 0, ey: 0, ref: null, tasse: 0, z: 0, i: rang++ }); s.z = ((s.i * 3) % 8 / 7 - 0.5) * 0.55;
      if (finie(p)) { // vainqueur : il se pose sur un socle doré
        if (s.gagne === undefined) { s.gagne = socles.length; const m = maille(M.socle); m.position.set(0, -13, 0); root.add(m); socles.push(m); s.sx = s.x + s.ex; s.sy = haut(s.y + s.ey); }
        const n = socles.length, bx = (s.gagne - (n - 1) / 2) * 3.7, k = 1 - Math.exp(-5 * dt); s.sx += (bx - s.sx) * k; s.sy += (-1.6 - s.sy) * k; o.position.set(s.sx, s.sy, 2.3); socles[s.gagne].position.lerp(at.set(bx, -1.6, 2.2), k); o.scale.setScalar(1.25); o.rotation.z = 0; o.visible = true; return { air: false, face: 0, speed: 0 };
      }
      const v = x.v.find((l) => l[0] === p.pid); o.visible = !!v && !!p.alive; if (!o.visible) return { speed: 0 };
      if (s.ref !== x) { const sx = s.x + s.ex, sy = s.y + s.ey, neuf = s.ref && s.ref.t !== x.t; if (!s.ref || neuf) { Object.assign(s, { x: p.goal.x, y: p.goal.y, vx: v[1], vy: v[2] }); s.ex = neuf ? ecartPage(sx - s.x, X) : 0; s.ey = neuf ? sy - s.y : 0; if (Math.abs(s.ey) > 3) s.ey = 0; if (Math.abs(s.ex) > 3) s.ex = 0; } s.ref = x; }
      if (x.t > 0 && age < 0.2) {
        const y0 = s.y; s.x = ecartPage(s.x + s.vx * dt, X); s.y += s.vy * dt - P.GRAVITE * dt * dt / 2; s.vy -= P.GRAVITE * dt;
        if (s.vy < 0) for (const [, k, bx, by, l] of x.b) if (y0 >= by - 0.02 && s.y <= by && Math.abs(ecartPage(s.x - bx, X)) < l / 2 + 0.28) { s.y = by; s.vy = k === S.TROMBONE ? P.RESSORT : P.SAUT; s.tasse = 0.2; break; }
      }
      s.ex *= Math.exp(-dt * 16); s.ey *= Math.exp(-dt * 20); s.tasse = Math.max(0, s.tasse - dt); const px = ecartPage(s.x + s.ex, X), k = Math.sin(s.tasse / 0.2 * PI) * 0.26, file = Math.min(0.14, Math.max(0, Math.abs(s.vy) - 6) * 0.012);
      o.position.set(px, haut(s.y + s.ey), s.z); o.scale.set(1 + k - file * 0.5, 1 - k + file, 1 + k - file * 0.5); o.rotation.z += (-s.vx * 0.028 - o.rotation.z) * Math.min(1, dt * 12);
      return { air: x.t > 0 && s.vy > 0, saut: x.t > 0 && s.vy <= 0 ? 0.5 : null, face: p.ang, speed: 0 };
    },
    fx([kind, fx, fy, a, b, c, d], world) {
      const nom = (pid) => world.people.get(pid)?.name ?? '', mien = (pid) => world.mine?.has(pid);
      if (kind === 'saute') { const o = plats.get(c); if (o) { o.tape = 1; o.penche = Math.max(-1, Math.min(1, ecartPage(fx - o.x, X))); if (d > 1) lache(fx, fy, TON[o.k][0], 3 + d * 2, 0.6); } if (b === S.TROMBONE) { sfx('trombone'); lache(fx, fy, '#9fc0ff', 8, 0.8); } else if (mien(a)) sfx('rebond'); return true; }
      if (kind === 'tete') { const p = vus.get(b); if (p) p.tasse = 0.2; lache(fx, fy, '#ffd84d', 12, 0.9); lache(fx, fy, '#ffffff', 6, 0.8); if (mien(a) || mien(b)) { world.shake = Math.max(world.shake, 0.22); world.note?.(`${nom(a)} rebondit sur ${nom(b)} !`, COLORS[world.people.get(a)?.color ?? 0]); } return true; }
      if (kind === 'dissipe') { lache(fx, fy - 0.2, TON[b][0], 12, 0.7); lache(fx, fy - 0.2, '#ffffff', 5, 0.7); return true; }
      if (kind === 'dechire') { M.moities.forEach((g, i) => { const m = maille(g); m.scale.x = a / 2.6; root.add(m); chutes.push({ m, x: fx, y: fy, vx: i ? 1.6 : -1.6, vy: 1.5, w: i ? -2.6 : 2.6, t: 0 }); }); lache(fx, fy - 0.2, TON[S.DECHIRE][0], 7, 0.7); return true; }
      if (kind === 'sortie') { const p = world.people.get(fy), y = (cam ?? 0) + 0.7; lache(fx, y, '#ffffff', 16, 1.3); lache(fx, y, '#5fb8f2', 16, 1.3); if (mien(fy)) world.shake = Math.max(world.shake, 0.4); if (p) world.note?.(`${p.name} tombe de la page !`, COLORS[p.color]); return true; }
      return false;
    },
    update(_, dt, people, world) {
      suivre(world, dt); world.sun.shadow.intensity = 0.5; if (!x) return; const t = temps, bas = cam + P.H / 2;
      // Plateformes
      const ici = new Set(); for (const [id, k, bx, by, l, vie, vx, n, sens] of x.b) {
        ici.add(id); let o = plats.get(id); if (!o) { const [g, L] = M.plats[k], m = maille(g, matiere(true)); m.scale.set((L ? l / L : 1) * (k === S.POSTIT ? sens : 1), 1, 1); root.add(m); plats.set(id, o = { m, k, x: bx, y: by, tape: 0, penche: 0, vie: 1 }); }
        o.x = ecartPage(bx + vx * Math.min(age, 0.2), X); o.y = by; o.vie += (vie - o.vie) * Math.min(1, dt * 14); o.tape = Math.max(0, o.tape - dt * 3.2); const f = Math.sin(o.tape * PI * 2.2) * o.tape, tremble = n && k !== S.REGLE ? (1 - o.vie) * 0.05 : 0;
        o.m.position.set(o.x + Math.sin(t * 47 + id) * tremble, haut(o.y) - (k === S.REGLE ? 0.05 : 0.22) * f, 0); o.m.rotation.z = (k === S.REGLE ? 0 : -o.penche * 0.13 * f) + Math.sin(t * 39 + id * 2) * tremble * 0.5; o.m.scale.y = k === S.TROMBONE ? 1 + 0.55 * Math.sin((1 - o.tape) * PI * 3) * o.tape : 1; o.m.material.userData.vie.value = k === S.REGLE ? 1 : o.vie; o.m.castShadow = o.vie > 0.35;
      }
      for (const [id, o] of plats) if (!ici.has(id)) { root.remove(o.m); o.m.material.dispose(); plats.delete(id); }
      // Gommette à la couleur de chacun, derrière lui ; bord dentelé et blanc pour les joueurs de cet écran.
      for (const [pid, p] of people) { let g = gommettes.get(pid); const on = !!p.goal && p.h.root.visible; if (!g) { if (!on) continue; const moi = world.mine?.has(pid); g = new THREE.Group(); g.add(maille(M.gommette[moi ? 1 : 0]), new THREE.Mesh(M.pastille, new THREE.MeshStandardMaterial({ color: COLORS[p.color], map: M.grain, roughness: 0.95 }))); g.children[0].castShadow = false; g.children[1].position.z = 0.05; g.children[1].receiveShadow = true; g.children[1].userData.partage = true; g.userData.moi = moi; root.add(g); gommettes.set(pid, g); } g.visible = on; if (!on) continue; const o = p.h.root.position; g.position.set(o.x, o.y + 0.95 * p.h.root.scale.y, o.z > 1 ? o.z - 0.75 : -0.92); g.scale.setScalar(g.userData.moi ? 1.08 + Math.sin(t * 4) * 0.03 : 0.8); if (g.userData.moi) g.rotation.z = t * 0.5; }
      // Décor qui défile : bandes de ciel, autocollants et collines, un peu moins vite que le jeu.
      fibre.offset.y = (bas * 0.7) / 6; const b0 = Math.floor((bas * 0.72 - 20) / 6.5), vues = new Set(); for (let i = Math.max(1, b0); i < b0 + 9; i++) { vues.add(i); let m = bandes.get(i); if (!m) { m = maille(M.bandes[i % 4]); m.position.x = (alea(i, 31) - 0.5) * 6; root.add(m); bandes.set(i, m); } const y = i * 6.5 - bas * 0.72 + 1; m.position.y = y; m.position.z = -3.1 - y * 0.02; }
      for (const [i, m] of bandes) if (!vues.has(i)) { root.remove(m); bandes.delete(i); }
      const d0 = Math.floor((bas * 0.85 - 14) / 3.6), la = new Set(); for (let i = Math.max(2, d0); i < d0 + 9; i++) {
        la.add(i); let m = decor.get(i); if (!m) { const k = (i * 5 + Math.floor(alea(i, 41) * 2)) % M.decor.length; m = maille(M.decor[k]); m.userData.k = k; m.scale.setScalar(0.8 + alea(i, 42) * 0.45); root.add(m); decor.set(i, m); }
        const cote = i % 2 ? 1 : -1; m.position.set(cote * X * (0.2 + alea(i, 43) * 0.65) + Math.sin(t * 0.35 + i) * 0.35, i * 3.6 - bas * 0.85 + 2.5 + Math.sin(t * 0.8 + i * 2) * 0.12, -1.95); m.rotation.z = Math.sin(t * 0.7 + i) * 0.07;
      } for (const [i, m] of decor) if (!la.has(i)) { root.remove(m); decor.delete(i); }
      sol.forEach((m, i) => { m.visible = bas < 34; m.position.y = 2.6 - P.H / 2 - (bas + 2.6 - P.H / 2) * (0.84 + i * 0.06); });
      bords.forEach((m) => { const z = (DIST - m.position.z) / DIST; m.position.x = m.userData.s * ((X + 0.15 + m.userData.dx) * z); m.position.y = -((bas * 1.05) % 8); });
      mer.forEach((m, i) => { const z = (DIST - m.position.z) / DIST; m.position.x = ((t * (i % 2 ? -0.7 : 0.9)) % m.userData.L); m.position.y = -P.H / 2 * z + Math.sin(t * 1.3 + i * 1.7) * 0.1; });
      // Bouts de papier qui volent
      for (const o of chutes) { o.t += dt; o.vy -= 20 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.m.position.set(o.x, haut(o.y), 0); o.m.rotation.z = o.w * o.t; } for (let i = chutes.length - 1; i >= 0; i--) if (chutes[i].t > 1.4) root.remove(chutes.splice(i, 1)[0].m);
      for (let i = confettis.length - 1; i >= 0; i--) { const c = confettis[i]; if ((c.t -= dt) <= 0) { confettis.splice(i, 1); continue; } c.vx *= Math.exp(-dt * 1.8); c.vy = Math.max(-3.2, c.vy - 9 * dt); c.x += (c.vx + Math.sin(c.r) * 0.8) * dt; c.y += c.vy * dt; c.r += c.w * dt; }
      confettis.forEach((c, i) => { bouts.setMatrixAt(i, m4.compose(at.set(c.x, haut(c.y), c.z + 0.4), q.setFromEuler(e3.set(c.r, c.r * 0.7, c.r * 0.4)), un.setScalar(Math.min(1, c.t * 2.5)))); bouts.setColorAt(i, c.c); }); bouts.count = confettis.length; bouts.instanceMatrix.needsUpdate = true; if (bouts.instanceColor) bouts.instanceColor.needsUpdate = true;
    },
  };
  return arena;
}
