// Le fort de Quel boulet ! : cour, rempart, mer, navires, drapeaux, et les pièces des plateaux tournants (objets sculptés dans blender/canons.py). Construit une seule fois.
import * as THREE from 'three';
import { packMaterials, packMeshes } from '../../brume/paquet.js';
import { EAU } from '../../brume/matieres.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), MER = -6.5;
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
const PI = Math.PI, NB = 8;

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), m4 = new THREE.Matrix4(), base = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), ton = new THREE.Color(), blanc = new THREE.Color('#ffffff');
  const pose = (n, x = 0, y = 0, z = 0, ry = 0, s = 1, ombre = true) => { const g = packMeshes(pack.filter((p) => p.name === n), M); g.traverse((o) => { o.matrixAutoUpdate = true; if (!ombre) o.castShadow = false; }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); root.add(g); return g; };
  // Un modèle répété et teinté : une série par matière.
  const lot = (n, k, ombre = true) => pack.filter((p) => p.name === n).map((p) => { const m = new THREE.InstancedMesh(p.geo, M[p.mat], k); m.frustumCulled = false; m.castShadow = m.receiveShadow = ombre; m.count = 0; m.setColorAt(0, blanc); root.add(m); return m; });
  const pousse = (l, mat, c) => { for (const m of l) { if (m.count >= m.instanceMatrix.count) return; m.setMatrixAt(m.count, mat); m.setColorAt(m.count++, c ? ton.set(c) : blanc); } };
  const met = (l, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => pousse(l, m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz)), c);
  const sur = (l, x = 0, y = 0, z = 0, rx = 0, s = 1, c = null) => pousse(l, m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, 0, 0)), un.setScalar(s)).premultiply(base), c); // dans le repère du plateau courant
  pose('fort');
  const navires = [[-19, -29, 1.1, 0.35], [21, -33, 1.25, 2.7], [3, -52, 1.3, 0.1]].map(([x, z, s, a]) => pose('navire', x, MER, z, a, s, false));
  [[-31, -40, 1.5, 0.4], [33, -47, 1.7, 2.1], [-25, -6, 0.9, 1.2], [27, -12, 1, 4], [-12, -60, 1.6, 3]].forEach(([x, z, s, a]) => pose('ilot', x, MER, z, a, s, false));

  // ---------- Mer ----------
  const uT = { value: 0 }, C = (c) => ({ value: new THREE.Color(c) });
  const eau = new THREE.Mesh(new THREE.PlaneGeometry(700, 500).rotateX(-PI / 2), new THREE.ShaderMaterial({ fog: false, uniforms: { t: uT, fond: C('#0c6fc4'), clair: C('#1fb6cf'), sable: C('#8ff0dc'), loin: C('#9fdcff') },
    vertexShader: 'varying vec2 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${EAU} uniform float t; uniform vec3 fond, clair, sable, loin; varying vec2 p;
      float rive(vec2 q){ float a = (length(q / vec2(14.2, 11.2)) - 1.) * 11.; vec2 b = abs(q - vec2(0., -13.)) - vec2(19., 5.5); return min(a, length(max(b, 0.)) + min(max(b.x, b.y), 0.)); }
      void main(){ float d = rive(p), v = d + sin(p.x * .5 + t * .6) * .25 + sin(p.y * .6 - t * .5) * .25; vec3 c = mix(sable, clair, smoothstep(.0, 2.8, v)); c = mix(c, fond, smoothstep(2., 15., v));
        c = eau(c, vec3(p.x, ${MER.toFixed(1)}, p.y), t, .5, vec3(-.45, .8, -.5), vec3(.62, .86, 1.), vec3(.2, .55, .95));
        float o = fract(v * .4 - t * .16); c = mix(c, vec3(1.), smoothstep(.13, 0., abs(o - .5)) * smoothstep(4.5, .6, v) * .5); c = mix(c, vec3(1.05), smoothstep(1.0, .2, v) * .85);
        gl_FragColor = vec4(mix(c, loin, smoothstep(70., 220., -p.y)), 1.); }` })); eau.position.y = MER; eau.frustumCulled = false; root.add(eau);

  // ---------- Drapeaux ---------- ils ondulent dans le vent, accrochés au sommet des tours
  const tissu = (c1, c2) => { const c = document.createElement('canvas'); c.width = 128; c.height = 80; const g = c.getContext('2d'); g.fillStyle = c1; g.fillRect(0, 0, 128, 80); g.fillStyle = c2; g.beginPath(); g.arc(58, 40, 20, 0, 7); g.fill(); g.fillRect(0, 0, 128, 9); g.fillRect(0, 71, 128, 9); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const gd = new THREE.PlaneGeometry(1.5, 0.95, 14, 4).translate(0.75, 0, 0), dep = gd.attributes.position.array.slice(), drapeaux = [[-4.7, 8.35, -11.3, '#e2342f', '#ffe07a'], [4.7, 8.35, -11.3, '#e2342f', '#ffe07a'], [8.17, 4.75, -7.15, '#2256c9', '#ffffff'], [-8.17, 4.75, -7.15, '#2256c9', '#ffffff']].map(([x, y, z, a, b]) => { const m = new THREE.Mesh(gd, new THREE.MeshStandardMaterial({ map: tissu(a, b), side: THREE.DoubleSide, roughness: 0.8, emissive: '#ffffff', emissiveMap: null, emissiveIntensity: 0 })); m.position.set(x, y, z); m.castShadow = true; root.add(m); return m; });

  // ---------- Cercle de recharge ---------- un anneau par plateau, au sol : il se remplit, puis brille en vert vif
  const ga = new THREE.RingGeometry(1.5, 1.8, 96, 1).rotateX(-PI / 2), cercles = Array.from({ length: NB }, () => { const u = { k: { value: 1 }, c: C('#39ff88'), f: { value: 1 } }, m = new THREE.Mesh(ga, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: u, vertexShader: 'varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float k, f; uniform vec3 c; varying vec2 p; void main(){ float a = atan(p.x, -p.y) / 6.28318 + .5, on = step(a, k), e = smoothstep(1.5, 1.55, length(p)) * smoothstep(1.8, 1.75, length(p)); gl_FragColor = vec4(mix(vec3(.10, .16, .14), c, on) * (on > .5 ? f : 1.), e * mix(.55, .96, on)); }` })); m.renderOrder = 1; m.visible = false; root.add(m); return { m, u }; });
  // Trait de visée de l'écran : où va partir le boulet.
  const gv = new THREE.PlaneGeometry(0.2, 1).rotateX(-PI / 2).translate(0, 0, 0.5), visees = Array.from({ length: NB }, () => { const m = new THREE.Mesh(gv, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { c: C('#ffffff'), l: { value: 5 }, a: { value: 1 } }, vertexShader: 'varying vec2 p; void main(){ p = vec2(position.x, position.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 c; uniform float l, a; varying vec2 p; void main(){ float s = step(.45, fract(p.y * l * 1.6)); gl_FragColor = vec4(c, s * a * (1. - p.y) * .8); }' })); m.renderOrder = 2; m.visible = false; root.add(m); return m; });
  const lots = { socles: lot('socle', NB), plateaux: lot('plateau', NB), plateauxc: lot('plateauc', NB), affuts: lot('affut', NB), boucliers: lot('bouclier', NB), boucliersc: lot('bouclierc', NB), canons: lot('canon', NB), canonsc: lot('canonc', NB), brules: lot('brule', NB), boulets: lot('boulet', 60), bulles: lot('eclat', 620, false), planches: lot('planche', 90), vies: lot('vie', 48, false), ailes: lot('aile', 16, false), mouettes: lot('mouette', 8, false) }, series = Object.values(lots);
  const pancarte = () => { const c = document.createElement('canvas'); c.width = 420; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: c.getContext('2d'), t, cle: '', vie: 0 }; };
  const mots = Array.from({ length: 10 }, pancarte), ecris = (e, texte, fond, encre = '#ffffff') => { const cle = texte + fond + encre; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, 420, 160); c.font = '78px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = fond; c.strokeText(texte, 210, 84); c.fillStyle = encre; c.fillText(texte, 210, 84); e.t.needsUpdate = true; };
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, met, lots, cercles, visees, mots, ecris,
    raz() { for (const l of series) for (const m of l) m.count = 0; for (const c of cercles) c.m.visible = false; for (const v of visees) v.visible = false; },
    montre() { for (const l of series) for (const m of l) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } },
    // Un plateau entier : place, angle du canon, recul (0 à 1), levée du boulet qui recharge (0 à 1, ou -1), couleur ; blanc : il clignote.
    plateau(x, z, ang, recul, charge, c, blanchi) {
      met(lots.socles, x, 0, z); base.compose(at.set(x, 0, z), q.setFromEuler(e3.set(0, ang, 0)), un.setScalar(1)); const t = blanchi ? '#ffffff' : c;
      sur(lots.plateaux); sur(lots.plateauxc, 0, 0, 0, 0, 1, t); sur(lots.affuts, 0, 0, -0.16 * recul); sur(lots.boucliers); sur(lots.boucliersc, 0, 0, 0, 0, 1, t); sur(lots.canons, 0, 0.95, 0.46 - 0.42 * recul, -0.1 * recul); sur(lots.canonsc, 0, 0.95, 0.46 - 0.42 * recul, -0.1 * recul, 1, t);
      if (charge >= 0) { const k = charge, h = Math.min(1, k * 1.8), g = Math.max(0, (k - 0.55) / 0.45); sur(lots.boulets, 0, 0.3 + h * 0.68, -0.52 + g * 0.5, 0, 0.9 * Math.min(1, k * 6)); }
    },
    anime(t) {
      uT.value = t; eau.position.y = MER + Math.sin(t * 0.7) * 0.08; navires.forEach((n, i) => { n.position.y = MER + Math.sin(t * 0.8 + i * 2) * 0.18; n.rotation.z = Math.sin(t * 0.7 + i) * 0.035; n.rotation.x = Math.sin(t * 0.55 + i * 3) * 0.045; });
      const p = gd.attributes.position; for (let i = 0; i < p.count; i++) { const x = dep[i * 3]; p.array[i * 3 + 2] = Math.sin(x * 4.2 - t * 6.5) * 0.14 * x; p.array[i * 3 + 1] = dep[i * 3 + 1] - x * x * 0.05 + Math.sin(x * 3 - t * 5) * 0.03 * x; } p.needsUpdate = true; gd.computeVertexNormals(); drapeaux.forEach((d, i) => { d.rotation.y = -0.25 + Math.sin(t * 0.5 + i) * 0.15; });
      for (let i = 0; i < 6; i++) { const a = t * (0.13 + alea(i) * 0.07) * (i % 2 ? 1 : -1) + i * 1.9, r = 15 + alea(i, 1) * 9, x = Math.sin(a) * r, z = -17 + Math.cos(a) * r * 0.4, y = 3 + alea(i, 2) * 4, cap = a + (i % 2 ? PI / 2 : -PI / 2), bat = Math.sin(t * (6 + i) + i) * (Math.sin(t * 0.7 + i) > -0.2 ? 0.55 : 0.12); met(lots.mouettes, x, y, z, 0, cap, 0, 0.75); for (const s of [1, -1]) { base.compose(at.set(x, y, z), q.setFromEuler(e3.set(0, cap, 0)), un.setScalar(0.75)); pousse(lots.ailes, m4.compose(at.set(s * 0.08, 0, 0), q.setFromEuler(e3.set(0, 0, s * bat + (s < 0 ? PI : 0))), un.set(1, s, 1)).premultiply(base)); } }
    } };
}
