// La salle de bain géante : carrelage, eau, mousse, bulles de savon et objets posés autour de la baignoire. Construite une seule fois.
import * as THREE from 'three';
import { neuve, packMaterials, packMeshes } from '../../brume/paquet.js';
import { EAU } from '../../brume/matieres.js';
import { BAIN as B, BARRE, BARRES, BOUEES, GANTS, POINTS, ROULEAUX, ROULEAU, SAVON } from '/shared/bain.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
export const ANG = Math.atan2(5.5, 22);
const PONT = 2.45; // hauteur du rebord carrelé autour de la baignoire
const toile = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const carreaux = (l, joint, rx, ry) => { const t = toile(256, 256, (g) => { g.fillStyle = joint; g.fillRect(0, 0, 256, 256); l.forEach((c, i) => { const x = (i % 2) * 128, y = Math.floor(i / 2) * 128; g.fillStyle = c; g.beginPath(); g.roundRect(x + 5, y + 5, 118, 118, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.roundRect(x + 14, y + 13, 100, 12, 6); g.fill(); }); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), uT = { value: 0 };
  const model = (n, ombre = true) => { const g = packMeshes(pack.filter((p) => p.name === n), M); g.traverse((o) => { if (!ombre) o.castShadow = false; }); return g; };
  const pose = (n, x, y, d, ry = 0, s = 1, ombre = true) => { const g = model(n, ombre); g.position.set(x, y, B.Z0 - d); g.rotation.y = ry; g.scale.setScalar(s); root.add(g); return g; };
  // Parcours
  pose('depart', 0, 0, -22.2); pose('eponge2', 0, 0, 1.35).scale.z = 6.5 / 6; pose('eponge1', 0, 0, 29.75); pose('corniche', 0, 0, 41.5); pose('eponge2', 0, 0, 53); pose('ilot', 0, 0, 69.75); pose('savon', 0, 0, SAVON.d); pose('eponge3', 0, 0, 91); pose('pente', 0, 0, 94); pose('portique', 0, 5.2, 115); pose('arrivee', 0, 5.5, 122);
  const barres = BARRES.map((b, i) => { const g = pose(`eponge${[1, 3, 3, 1, 2, 1][i]}`, b.x, 0, b.d); g.scale.set(BARRE.W / 6, 0.5, BARRE.L * 2 / ([1, 3, 3, 1, 2, 1][i] === 1 ? 6.5 : 6)); return g; });
  const bouees = BOUEES.map((b, i) => { const g = pose(`bouee${(i + b.r) % 3}`, b.x, 0, b.d, (alea(i) - 0.5) * 0.9); g.userData.creux = 0; g.userData.v = 0; return g; });
  const gants = GANTS.map((d) => ({ bras: pose('bras', -2.3, 0.95, d), poing: pose('gant', -2.3, 0.95, d) }));
  const rouleaux = ROULEAUX.map((x) => pose('rouleau', x, -ROULEAU.R, (ROULEAU.d0 + ROULEAU.d1) / 2));
  const brosses = [0, 1].map(() => pose('brosse', 0, 0.02, SAVON.d)), papiers = Array.from({ length: 9 }, () => { const g = pose('papier', 0, 0, 100); g.visible = false; return g; });
  const lampes = POINTS.slice(1).map((c) => [-1, 1].map((s) => { pose('borne', s * (c.w - 0.55), 0, c.d0 + 0.6); const m = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), new THREE.MeshStandardMaterial({ color: '#cfd6e6', roughness: 0.35, emissive: '#000000' })); m.position.set(s * (c.w - 0.55), 2.3, B.Z0 - c.d0 - 0.6); root.add(m); return m; }));
  const panneau = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.5), new THREE.MeshBasicMaterial({ transparent: true, map: toile(1024, 202, (g) => { g.font = '150px "Lilita One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd23f'; g.fillText('ARRIVÉE', 512, 108); }) })); panneau.position.set(0, 13.3, B.Z0 - 115 + 0.24); root.add(panneau);
  // Salle
  const cuve = pose('baignoire', 0, 0, B.Z0 - 12.7, 0, 1, false); cuve.scale.z = 1.17; // allongée vers le départ, le fond ne bouge pas
  const carrele = (map, k) => new THREE.MeshStandardMaterial({ map, roughness: 0.5, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: k }), sol = carrele(carreaux(['#fff3e2', '#ffe3cf', '#ffe3cf', '#fff3e2'], '#e7c9b4', 5, 27), 0.15);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(36, 240).rotateX(-Math.PI / 2), sol); m.position.set(s * 40.6, 1.4, 5); m.receiveShadow = true; root.add(m); }
  const fond = new THREE.Mesh(new THREE.PlaneGeometry(120, 34).rotateX(-Math.PI / 2), carrele(carreaux(['#fff3e2', '#ffe3cf', '#ffe3cf', '#fff3e2'], '#e7c9b4', 17, 5), 0.15)); fond.position.set(0, 1.38, -98); root.add(fond);
  const mur = (w, ry, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 84), carrele(carreaux(['#93e4d2', '#a8eddc', '#aeeee0', '#9ae8d6'], '#effdf9', w / 12, 7), 0.38)); m.position.set(x, 43, z); m.rotation.y = ry; root.add(m); const f = new THREE.Mesh(new THREE.PlaneGeometry(w, 3), carrele(carreaux(['#ff9fc0', '#ffd86b', '#ff9fc0', '#ffd86b'], '#fff6ee', w / 6, 0.5), 0.3)); f.position.set(x + Math.sin(ry) * 0.1, 25, z + Math.cos(ry) * 0.1); f.rotation.y = ry; root.add(f); };
  mur(260, Math.PI / 2, -58, 5); mur(260, -Math.PI / 2, 58, 5); mur(120, 0, 0, -108);
  const loin = (n, x, z, ry, s, y = 1.4) => { const g = model(n, false); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); root.add(g); };
  loin('fenetre', 0, -107.4, 0, 1.55, 40); loin('miroir', -57.4, -34, Math.PI / 2, 1.5, 34); loin('flacons', -35, 22, 0.9, 1); loin('flacons', 38, -52, -0.7, 1.15); loin('gobelet', 34, 18, 0, 1.05); loin('serviettes', -37, -30, 0.9, 1.15); loin('plante', 36, -14, 0, 1.25); loin('plante', -30, -86, 1, 1.5); loin('gobelet', -40, -62, 1, 1.2); loin('serviettes', 32, -88, -0.5, 1.2); loin('flacons', -15, -95, 0.1, 0.9);
  // Eau
  const eau = new THREE.Mesh(new THREE.PlaneGeometry(38, 200, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { t: uT }, vertexShader: 'varying vec3 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${EAU} uniform float t; varying vec3 p;
      float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
      float v(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ vec2 q = p.xz * .32; float a = v(q + vec2(t * .22, t * .1)), b = v(q * 1.9 - vec2(t * .18, -t * .14) + a), r = 1. - abs(2. * mix(a, b, .5) - 1.);
        vec3 c = mix(vec3(.012, .36, .55), vec3(.05, .60, .72), smoothstep(.2, .8, b)); c += smoothstep(.9, 1., r) * vec3(.08, .11, .10); c = eau(c * 1.25, p, t, .45, vec3(.2, .6, -1.), vec3(.62, .93, .92), vec3(.35, .75, .85));
        float bord = abs(p.x) + v(p.xz * .5 + t * .1) * 2.6; c = mix(c, vec3(.86, .95, 1.), smoothstep(16.6, 17.6, bord) * .9);
        c = mix(c, vec3(.45, .80, .84), smoothstep(60., 190., distance(p, cameraPosition)) * .7); gl_FragColor = vec4(c, 1.); }` })); eau.position.set(0, B.EAU, 18); root.add(eau);
  // Mousse : le long des bords et sous les plateformes.
  const mg = pack.find((p) => p.name === 'mousse').geo, tas = []; for (let i = 0; i < 176; i++) { const s = i % 2 ? 1 : -1, r = alea(i); tas.push([s * (16.9 - r * r * 3), 100 - (i >> 1) * 1.98 + alea(i, 1) * 1.4, 0.45 + (1 - r) * 0.9 * (0.5 + alea(i, 2) * 0.5)]); }
  for (const [x, d, w, l] of [[0, -22.2, 7.6, 5], [0, 1.3, 6.2, 3.4], [0, 29.7, 6.2, 3.4], [0, 53, 6.2, 3.2], [0, 69.7, 5.2, 2.4], [0, 91, 6.2, 3.2], [0, 80, 5.6, 5.4], [0, 122, 7.8, 6]]) for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + alea(k, d); tas.push([x + Math.cos(a) * (w + 0.4), B.Z0 - d + Math.sin(a) * (l + 0.5), 0.7 + alea(k, d + 1) * 0.7]); }
  const mousse = new THREE.InstancedMesh(mg, neuve(renderer, pack.find((p) => p.name === 'mousse').mat, { emissive: '#cfeeff', emissiveIntensity: 0.22 }), tas.length); mousse.frustumCulled = false; mousse.receiveShadow = true; root.add(mousse);
  // Bulles de savon qui montent.
  const NB = 80, bulles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), matiereBulle(uT), NB), bl = Array.from({ length: NB }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (7.5 + alea(i) * 10), z: 92 - alea(i, 1) * 167, y: alea(i, 2) * 26, v: 0.7 + alea(i, 3) * 1.1, s: 0.16 + alea(i, 4) ** 2 * 0.5 })); bulles.frustumCulled = false; bulles.renderOrder = 3; root.add(bulles);
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), haut = V(0, 1, 0), at = V(), un = V();
  return { root, M, uT, model, barres, bouees, gants, rouleaux, brosses, papiers, lampes,
    anime(t, dt) {
      uT.value = t; tas.forEach(([x, z, s], i) => mousse.setMatrixAt(i, m4.compose(at.set(x, B.EAU + 0.02 + Math.sin(t * 1.1 + i) * 0.07, z), q.setFromAxisAngle(haut, i * 1.7 + Math.sin(t * 0.3 + i) * 0.1), un.setScalar(s)))); mousse.instanceMatrix.needsUpdate = true; q.identity();
      bl.forEach((b, i) => { b.y += b.v * dt; if (b.y > 26) b.y = B.EAU; const k = Math.min(1, (b.y - B.EAU) * 0.6, (26 - b.y) * 0.5); bulles.setMatrixAt(i, m4.compose(at.set(b.x + Math.sin(t * 0.7 + i) * 0.8, b.y, b.z), q, un.setScalar(b.s * Math.max(0.01, k)))); }); bulles.instanceMatrix.needsUpdate = true;
    } };
}
// Bulle de savon : presque transparente, bord irisé, un reflet.
export function matiereBulle(uT = { value: 0 }) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: uT }, vertexShader: `varying vec3 n, e; void main(){ vec4 p = vec4(position, 1.); vec3 m = normal;
    #ifdef USE_INSTANCING
      p = instanceMatrix * p;
    #endif
    vec4 v = modelViewMatrix * p; n = normalize(normalMatrix * m); e = normalize(-v.xyz); gl_Position = projectionMatrix * v; }`,
    fragmentShader: 'uniform float t; varying vec3 n, e; void main(){ float f = 1. - abs(dot(n, e)); vec3 c = .62 + .38 * cos(6.28 * (f * 1.3 + n.y * .35 + vec3(0., .33, .67))); float r = smoothstep(.93, .97, dot(n, normalize(vec3(-.5, .65, .6)))); gl_FragColor = vec4(mix(c, vec3(1.), max(r, f * f * .4)), max(pow(f, 2.2) * .85 + .05, r * .9)); }' });
}
