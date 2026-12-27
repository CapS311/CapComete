// Cases de Brumebourg : boutons pastel qui réagissent quand on marche dessus, en verre : une coupelle de couleur, le symbole posé au fond, et un dôme transparent par-dessus.
// Bleue et rouge : la couleur, rien d'autre. Couleurs : SPACES dans shared/content.js.
import * as THREE from 'three';
import { SPACES } from '/shared/content.js';
import { part, merge } from '../geo.js';

const PI = Math.PI, { sin, cos, abs, min, max, exp } = Math, frac = (x) => x - Math.floor(x), doux = (a, b, x) => { const k = min(1, max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// Symboles : formes plates et arrondies, posées au fond de la case, sous le verre. x vers la droite, y vers le haut de l'image ; e = étage (0 posé, 1 et 2 par-dessus).
const forme = (f) => { const s = new THREE.Shape(); f(s); return s; }, rond = (r, x = 0, y = 0) => forme((s) => s.absarc(x, y, r, 0, PI * 2)), ovale = (a, b, x = 0, y = 0) => forme((s) => s.absellipse(x, y, a, b, 0, PI * 2));
const carre = (w, h, r, X = 0, Y = 0) => forme((s) => { const x = w / 2 - r, y = h / 2 - r; s.moveTo(X - x, Y - y - r); s.absarc(X + x, Y - y, r, -PI / 2, 0); s.absarc(X + x, Y + y, r, 0, PI / 2); s.absarc(X - x, Y + y, r, PI / 2, PI); s.absarc(X - x, Y - y, r, PI, PI * 1.5); });
const pave = (s, c, e = 0, o = {}) => { const b = o.b ?? 0.028, g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: b, bevelThickness: 0.024, bevelOffset: -b, bevelSegments: 2, curveSegments: o.n ?? 7 }); if (o.a) g.rotateZ(o.a); if (o.p) g.translate(o.p[0], o.p[1], 0); return part(g.rotateX(-PI / 2).translate(0, 0.2 + e * 0.012, 0), c); };
const coeur = () => forme((s) => { s.moveTo(0, 0.02); s.bezierCurveTo(-0.1, 0.14, -0.38, 0.22, -0.34, 0.48); s.bezierCurveTo(-0.3, 0.68, -0.07, 0.67, 0, 0.51); s.bezierCurveTo(0.07, 0.67, 0.3, 0.68, 0.34, 0.48); s.bezierCurveTo(0.38, 0.22, 0.1, 0.14, 0, 0.02); });
const fleche = (c, a) => { const s = forme((s) => { s.absarc(0, 0, 0.64, 0.25, 2.05, false); s.lineTo(cos(2.05) * 0.77, sin(2.05) * 0.77); s.lineTo(cos(2.62) * 0.53, sin(2.62) * 0.53); s.lineTo(cos(2.05) * 0.27, sin(2.05) * 0.27); s.lineTo(cos(2.05) * 0.42, sin(2.05) * 0.42); s.absarc(0, 0, 0.42, 2.05, 0.25, true); s.absarc(cos(0.25) * 0.53, sin(0.25) * 0.53, 0.11, 0.25 + PI, 0.25 + PI * 2, false); }); return pave(s, c, 0, { a }); };
const gant = (c, clair, m) => { const q = (l) => l.map(([x, y]) => [x * m, y]), R = (r, x, y) => rond(r, x * m, y); return [pave(R(0.29, 0.02, 0.05), c, 0, { n: 18 }), pave(R(0.2, -0.07, -0.08), c, 0, { n: 18 }), pave(R(0.13, 0.05, 0.2), clair, 1, { n: 12 }), pave(carre(0.17, 0.42, 0.07, -0.31 * m, -0.04), CREME, 1)]; };
const etoile = (R) => forme((s) => { for (let i = 0; i <= 5; i++) { const a = PI / 2 + i * PI * 0.4, p = [cos(a) * R, sin(a) * R], b = a - PI * 0.2, q = [cos(b) * R * 0.62, sin(b) * R * 0.62]; if (!i) s.moveTo(cos(a - 0.2) * R * 0.92, sin(a - 0.2) * R * 0.92); else { s.lineTo(...q); s.lineTo(cos(a - 0.2) * R * 0.92, sin(a - 0.2) * R * 0.92); } s.quadraticCurveTo(...p.map((v) => v * 1.06), cos(a + 0.2) * R * 0.92, sin(a + 0.2) * R * 0.92); } }); // étoile aux pointes rondes
const CREME = '#fffaf0', CORAIL = '#ff4f66';

// Chaque symbole : ses morceaux, et bouge(t) qui rend pour chaque morceau [x, y, angle, taille, largeur]. Tout reste à plat dans la case.
const SYMBOLES = {
  // Événement : point d'exclamation dont la barre et le point se répondent.
  E: { formes: () => [[pave(forme((s) => { s.absarc(0, 0.56, 0.17, 0, PI); s.lineTo(-0.1, -0.02); s.absarc(0, -0.02, 0.1, PI, PI * 2); s.lineTo(0.17, 0.56); }), CREME)], [pave(rond(0.15, 0, 0), CREME)]], bouge: (t) => { const b = sin(t * 3); return [[0, 0.02 + b * 0.025, 0, 1], [0, -0.42, 0, 1 + b * 0.1]]; } },
  // Chance : trèfle à quatre feuilles qui se balance.
  C: { formes: () => [[...[0, 1, 2, 3].map((i) => pave(coeur(), i % 2 ? '#4fc15b' : '#63d06a', 0, { a: PI / 4 + i * PI / 2 })), pave(rond(0.1), '#e6fbb0', 1)]], bouge: (t) => [[0, 0, sin(t * 1.4) * 0.28, 1 + sin(t * 2.8) * 0.02]] },
  // Objet : cadeau dont le couvercle saute.
  I: { formes: () => [[pave(carre(0.86, 0.62, 0.1, 0, -0.28), CREME), pave(carre(0.19, 0.62, 0.03, 0, -0.28), CORAIL, 1)], [pave(carre(1.02, 0.27, 0.09, 0, 0.12), '#ffffff', 1), pave(carre(0.21, 0.27, 0.03, 0, 0.12), CORAIL, 2), ...[1, -1].map((s) => { const o = ovale(0.21, 0.135); o.holes.push(new THREE.Path().absellipse(0, 0, 0.1, 0.05, 0, PI * 2)); return pave(o, CORAIL, 1, { a: s * 0.5, p: [s * 0.19, 0.38], b: 0.02 }); }), pave(rond(0.09, 0, 0.31), '#ff92a0', 2)]], bouge: (t) => { const u = frac(t / 2.8), o = doux(0, 0.1, u) * (1 - doux(0.32, 0.42, u)); return [[0, 0, 0, 1 + 0.03 * o], [0, o * 0.11, o * 0.13 + sin(u * 60) * 0.03 * o, 1]]; } },
  // VS : deux gants de boxe qui se cognent.
  V: { formes: () => [gant('#ff6374', '#ff8a96', 1), gant('#4f9dff', '#7db8ff', -1)], bouge: (t) => { const u = frac(t / 1.6), d = 0.4 + 0.11 * (u < 0.3 ? 1 - doux(0, 0.3, u) : doux(0.38, 0.95, u)), c = 1.22 + 0.08 * exp(-abs(u - 0.33) * 22); return [[-d, 0, 0.1, c], [d, 0, -0.1, c]]; } },
  // Coup du sort : deux flèches qui se courent après, avec une petite pause.
  X: { formes: () => [[fleche(CREME, 0), fleche('#ff2436', PI)]], bouge: (t) => { const u = t / 2.4; return [[0, 0, (Math.floor(u) + doux(0.1, 0.7, frac(u))) * PI, 1]]; } },
  // Banque : la pièce du jeu, avec son étoile, qui fait un tour sur elle-même.
  K: { formes: () => [[pave(rond(0.68), '#f7a01a', 0, { n: 26 }), pave(rond(0.5), '#ffd64d', 1, { n: 26 }), pave(etoile(0.36), '#f7a01a', 2), pave(forme((s) => { s.absarc(0, 0, 0.42, 2.0, 2.75, false); s.absarc(0, 0, 0.35, 2.75, 2.0, true); }), '#fff3b8', 2, { b: 0.012 })]], bouge: (t) => { const u = doux(0.45, 0.95, frac(t / 3)); return [[0, 0, 0, 1 + 0.04 * sin(u * PI), max(0.05, abs(cos(u * PI * 2)))]]; } },
  // DTC (case du Baron) : un doigt d'honneur. Poing fermé qui se tasse, puis le majeur se déplie d'un coup, nargue, et se replie. Main fabriquée par outils/main-dtc.mjs.
  G: { formes: () => main ?? [], matieres: matieresMain, leve: (t) => { const u = frac(t / 4.2) * 4.2, v = u - 0.55; return v < 0 ? 0 : u < 3.5 ? 1 - exp(-v * 9) * cos(v * 15) : 1 - doux(3.5, 3.82, u); },
    bouge: (t) => { const u = frac(t / 4.2) * 4.2, tasse = doux(0.12, 0.5, u) * (1 - doux(0.55, 0.64, u)), v = max(0, u - 0.55), coup = v ? exp(-v * 5) * sin(min(v * 15, PI * 3)) : 0, nargue = doux(1.3, 1.6, u) * (1 - doux(3.1, 3.4, u)), w = sin((u - 1.3) * 8.5) * 0.085 * nargue + sin(u * 70) * 0.012 * tasse, l = [0, -0.02 - tasse * 0.05 + coup * 0.07, w, 1 - tasse * 0.05 + coup * 0.05]; return [l, l, l]; } },
};

// Main de la case DTC : ombre, poing, majeur. Couleurs en racine carrée, pour rester fines dans les ombres.
let main = null;
export const lireMain = async () => { // [poing, majeur]
  const b = await (await fetch('/brume3d/main-dtc.bin')).arrayBuffer(), L = []; let at = 0;
  while (at < b.byteLength) {
    const [n, m] = new Uint32Array(b, at, 2), p = at + 8 + n * 12, f = p + m * 2, g = new THREE.BufferGeometry(), c = new Uint8Array(b, f + n * 3, n * 3);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b, at + 8, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b, f, n * 3), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(c, (v) => (v / 255) ** 2), 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, p, m), 1)); L.push([g]); at = Math.ceil((f + n * 6) / 4) * 4;
  }
  return L.map(([g]) => g);
};
export const loadCases = async () => { main ??= [[new THREE.PlaneGeometry(1.9, 2.1).rotateX(-PI / 2).translate(0, 0.1885, 0)], ...(await lireMain()).map((g) => [g])]; };
// Le majeur se plie pour de vrai : à l'articulation du poing, puis à ses deux phalanges, en s'enfonçant du côté de la paume. leve : 0 plié, 1 tendu.
export const PLIER = `
  float s = -position.z - .1, r = (position.y - .193) / .6 - .07, k = 1. - leve, y = .1, z = .07, th = 0.;
  if (s > -.08) { y = .02; float d = (s + .08) / 14.; for (int i = 0; i < 14; i++) { float q = -.08 + (float(i) + .5) * d; th = k * (0.8 * smoothstep(-.08, .1, q) + 1.8 * smoothstep(.24, .38, q) + 1. * smoothstep(.49, .6, q)); y += cos(th) * d; z -= sin(th) * d; } th = k * (0.8 * smoothstep(-.08, .1, s) + 1.8 * smoothstep(.24, .38, s) + 1. * smoothstep(.49, .6, s)); } else y = s + .1;
`;
function matieresMain(uJ) {
  const peau = (plie) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }); m.customProgramCacheKey = () => `main${plie}`; m.onBeforeCompile = (s) => {
    s.uniforms.uJ = uJ; s.vertexShader = `varying float vB;\n${s.vertexShader}`.replace('#include <project_vertex>', '#include <project_vertex>\n vB = position.z;'); // le poignet sort du fond de la coupelle
    s.fragmentShader = `uniform float uJ; varying float vB;\n${s.fragmentShader}`.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.3, .2, .55), .6 * smoothstep(.74, .86, vB));').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uJ * .55;');
    if (plie) s.vertexShader = `attribute float leve;\n${s.vertexShader}`.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${PLIER} { float c = cos(th), n = sin(th); objectNormal = vec3(objectNormal.x, objectNormal.y * c + objectNormal.z * n, objectNormal.z * c - objectNormal.y * n); }`).replace('#include <begin_vertex>', 'vec3 transformed = vec3(position.x, .193 + (z + r * cos(th)) * .6, -(y + r * sin(th)));');
  }; return m; };
  // Ombre douce au fond de la coupelle : distance aux doigts et à la paume.
  const ombre = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute float leve; varying vec2 p; varying float k; void main(){ p = vec2(position.x, -position.z) + vec2(-.045, .06); k = leve; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 p; varying float k; float o(vec2 a, vec2 b, float r){ vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)) - r; }
      void main(){ float d = min(min(min(o(vec2(-.02, -.5), vec2(-.2, .02), .15), o(vec2(.03, -.5), vec2(.035, -.72), .13)), o(vec2(.07, -.5), vec2(.24, -.02), .15)), min(o(vec2(-.3, -.35), vec2(-.47, 0.), .1), min(o(vec2(-.47, 0.), vec2(-.45, .14), .08), min(o(vec2(-.26, 0.), vec2(-.26, .2), .11), min(o(vec2(.15, 0.), vec2(.15, .2), .11), min(o(vec2(.33, 0.), vec2(.35, .09), .1), o(vec2(-.055, .1), vec2(-.055, mix(.2, .77, k)), .1)))))));
        gl_FragColor = vec4(.1, .05, .3, .5 * smoothstep(.12, -.05, d)); }` });
  return [ombre, peau(0), peau(1)];
}

export function creerCases(nodes, root) {
  const uT = { value: 0 }, uK = { value: 0.2 }, uJ = { value: 0.15 }, uJour = { value: 1 }, N = nodes.length, m4 = new THREE.Matrix4(), mj = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), DROIT = new THREE.Quaternion();
  // ---------- Coupelles et dômes de verre : deux maillages pour toute la map, sans image de réfraction (gratuit pour la carte graphique) ----------
  const tour = (l) => new THREE.LatheGeometry(l.map((p) => new THREE.Vector2(...p)), 40), onde = new THREE.InstancedBufferAttribute(new Float32Array(N).fill(1), 1); onde.setUsage(THREE.DynamicDrawUsage);
  const geo = tour([[1.19, 0.08], [1.185, 0.2], [1.15, 0.235], [1.1, 0.228], [1.02, 0.202], [0.84, 0.186], [0.001, 0.183]]); geo.setAttribute('onde', onde);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.5 });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uK });
    s.vertexShader = `attribute float onde; varying vec2 vC; varying float vO;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vC = position.xz; vO = onde;');
    s.fragmentShader = `uniform float uK; varying vec2 vC; varying float vO;\n${s.fragmentShader}`.replace('#include <color_fragment>', `#include <color_fragment>
      float r = length(vC); vec3 fond = diffuseColor.rgb;
      diffuseColor.rgb = mix(mix(fond, vec3(1.), .12), mix(fond, fond * fond, .7) * .95, smoothstep(.45, 1.12, r)); // plus profond vers le bord, comme au travers d'un verre épais
      float lumiere = smoothstep(.62, .95, r) * smoothstep(1.16, 1., r) * smoothstep(.1, 1., dot(vC / max(r, .001), vec2(-.55, -.83))); // lumière que le dôme concentre du côté opposé au soleil
      float cercle = smoothstep(.2, 0., abs(r - vO * 1.25)) * (1. - vO);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.), min(1., lumiere * .5 + cercle * .85));`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * (uK + .5 * cercle + .3 * lumiere);');
  };
  const sol = new THREE.InstancedMesh(geo, mat, N); sol.receiveShadow = true; sol.frustumCulled = false; sol.instanceMatrix.setUsage(THREE.DynamicDrawUsage); root.add(sol);
  const matV = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uT, uJour },
    vertexShader: `varying vec3 vN, vP, vL, vV; varying vec3 vT; void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vP = w.xyz; vL = position; vN = normal; vec3 d = cameraPosition - w.xyz; vV = vec3(dot(d, normalize(instanceMatrix[0].xyz)), dot(d, normalize(instanceMatrix[1].xyz)), dot(d, normalize(instanceMatrix[2].xyz))); /* la caméra vue depuis la case, qui peut être tournée ou penchée */ vT = instanceColor; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uT, uJour; varying vec3 vN, vP, vL, vV; varying vec3 vT;
      float boite(vec2 p, vec2 c, vec2 t, float f){ vec2 d = abs(p - c) - t; return smoothstep(f, -f, max(d.x, d.y)); }
      void main(){
        vec3 V = normalize(vV), N = normalize(vN * vec3(1.7, 1., 1.7)); float r = length(vL.xz), f = pow(1. - max(dot(N, V), 0.), 3.);
        float bord = smoothstep(.93, 1.09, r) * smoothstep(1.2, 1.12, r);                                   // tranche du verre
        vec2 q = vL.xz; float a = atan(q.x, -q.y);
        float arc = smoothstep(.07, .02, abs(r - .9)) * smoothstep(.95, .6, abs(a + .62));                   // grand reflet courbe, en haut à gauche
        float point = smoothstep(.07, .02, abs(r - .9)) * smoothstep(.13, .07, abs(a - .62));                // sa petite goutte
        float bas = smoothstep(.07, .0, abs(r - 1.)) * smoothstep(.8, .2, abs(abs(a) - 2.75)) * .4;          // retour de lumière en bas
        float w = fract((vP.x * .8 + vP.z) * .012 - uT * .11), passe = smoothstep(0., .01, w) * smoothstep(.03, .018, w); // reflet qui passe de case en case
        float blanc = min(1., f * .5 + bord * .4 + arc * .85 + point * .85 + bas + passe * .28), teinte = .1 + bord * .25;
        float loin = smoothstep(95., 60., length(cameraPosition - vP)), al = (blanc + teinte * (1. - blanc)) * loin;
        gl_FragColor = vec4((vec3(1.) * blanc * uJour + vT * teinte * (1. - blanc) * uJour) * loin, al);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const verre = new THREE.InstancedMesh(tour([[1.16, 0.225], [1.11, 0.268], [1.0, 0.302], [0.78, 0.334], [0.42, 0.355], [0.001, 0.363]]), matV, N); verre.instanceMatrix = sol.instanceMatrix; verre.frustumCulled = false; verre.renderOrder = 1; root.add(verre);
  const teinte = Object.fromEntries(Object.entries(SPACES).map(([k, v]) => [k, new THREE.Color(v.color)])), orient = new Map(), oriente = (n) => { if (!n.pente && !n.azimut) return null; let o = orient.get(n.id); if (!o) { const [x, z] = n.pente ?? [0, 0]; o = new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(x, Math.sqrt(max(0, 1 - x * x - z * z)), z)).multiply(new THREE.Quaternion().setFromAxisAngle(UP, n.azimut ?? 0)); orient.set(n.id, o); } return o; }, // case penchée avec la route et tournée vers la caméra (Shibuya)
    pose = (n, h = 1) => sol.setMatrixAt(n.id, m4.compose(P.set(n.x, n.y + 0.03, n.z), Q.copy(oriente(n) ?? DROIT), S.set(1 + (1 - h) * 0.12, h, 1 + (1 - h) * 0.12)));
  const etats = nodes.map((n) => { pose(n); sol.setColorAt(n.id, teinte[n.type]); return { n, dessus: false, age: 9, h: 1, eteinte: false }; });
  // ---------- Symboles ----------
  verre.instanceColor = sol.instanceColor;
  const matJ = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38 }); matJ.onBeforeCompile = (s) => { s.uniforms.uJ = uJ; s.fragmentShader = `uniform float uJ;\n${s.fragmentShader}`.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uJ;'); };
  const symboles = Object.entries(SYMBOLES).map(([type, j]) => { const list = etats.filter((e) => e.n.type === type); const M = list.length ? j.matieres?.(uJ) : null, leve = j.leve && list.length ? new THREE.InstancedBufferAttribute(new Float32Array(list.length), 1).setUsage(THREE.DynamicDrawUsage) : null; return { list, bouge: j.bouge, plie: j.leve, leve, im: list.length ? j.formes().map((f, i) => { const g = f[0].index ? f[0] : merge(f); if (leve) g.setAttribute('leve', leve); const im = new THREE.InstancedMesh(g, M?.[i] ?? matJ, list.length); im.receiveShadow = true; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); root.add(im); return im; }) : [] }; }).filter((j) => j.im.length);
  const placer = (t) => { for (const { list, bouge, im, plie, leve } of symboles) { if (leve) { list.forEach((e, k) => leve.setX(k, plie(t + e.n.id * 1.37))); leve.needsUpdate = true; } list.forEach((e, k) => { const n = e.n, l = 1 + (1 - e.h) * 0.12, o = oriente(n); bouge(t + n.id * 1.37).forEach(([x, y, a, s, w = 1], i) => { s = e.eteinte ? 0 : s; im[i].setMatrixAt(k, mj.compose(o ? P.set(x * l, 0, -y * l).applyQuaternion(o).add(S.set(n.x, n.y + 0.03, n.z)) : P.set(n.x + x * l, n.y + 0.03, n.z - y * l), o ? Q.setFromAxisAngle(UP, a).premultiply(o) : Q.setFromAxisAngle(UP, a), S.set(max(1e-4, s * w * l), s ? e.h : 1e-4, max(1e-4, s * l)))); }); }); for (const m of im) m.instanceMatrix.needsUpdate = true; } };
  placer(0);
  // La case VS devient bleue une fois jouée : world.js bascule « visible ».
  const vs = new Map(etats.filter((e) => e.n.type === 'V').map((e) => [e.n.id, [{ get visible() { return !e.eteinte; }, set visible(v) { if (e.eteinte === !v) return; e.eteinte = !v; sol.setColorAt(e.n.id, teinte[v ? 'V' : 'B']); sol.instanceColor.needsUpdate = true; } }, { visible: false }]]));

  return {
    vs,
    // gens : les personnages présents.
    update(t, dt, night, gens) {
      uT.value = t; uK.value = 0.1 + night * 0.2; uJ.value = 0.16 + night * 0.2; uJour.value = 1 - night * 0.22; dt = min(dt, 0.05); let change = false;
      for (const e of etats) {
        const { n } = e; let la = false; for (const p of gens) if (p.h.root.visible) { const q = p.h.root.position; if (abs(q.y - n.y) < 3 && Math.hypot(q.x - n.x, q.z - n.z) < 0.75) la = true; }
        if (la && !e.dessus) e.age = 0; e.dessus = la;
        if (e.age < 1.2) { e.age += dt; const a = e.age; pose(n, e.h = 1 - 0.55 * exp(-a * 6) * cos(a * 17) * (1 - doux(0.9, 1.2, a))); onde.setX(n.id, min(1, a / 0.75)); change = true; } // la case s'enfonce, rebondit et fait un rond de lumière
      }
      if (change) { sol.instanceMatrix.needsUpdate = true; onde.needsUpdate = true; } placer(t);
    },
  };
}
