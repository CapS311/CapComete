// L'observatoire des nuages : terrasse, planètes, étoile, hiboux et sommets au crépuscule (objets sculptés dans blender/chat.py). Construit une seule fois.
import * as THREE from 'three';
import { PLANETES } from '/shared/chat.js';
import { packMaterials, packMeshes } from '../../brume/paquet.js';
import { etoile } from '../../etoile.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
const PLUMES = ['#ffd0a8', '#c9d4ff', '#ffc2da', '#fff2d8', '#b9ead9', '#e2c8ff', '#ffe08a'], MER = -10.5, HIBOUX = 26;
export const LUNETTE = V(11.5, -1.5, -29); // la lentille du télescope, pour l'ouverture

const lueur = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer);
  const model = (n, ombre = true) => { const g = packMeshes(pack.filter((p) => p.name === n), M); g.traverse((o) => { if (!ombre) o.castShadow = false; }); return g; };
  const pose = (n, x, y, z, ry = 0, s = 1, ombre = false, dans = root) => { const g = model(n, ombre); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); dans.add(g); return g; };
  pose('terrasse', 0, 0, 0, 0, 1, true); pose('mont', 0, 0, 0); const soleil = pose('soleil', 0, 0, 0, 0, 1, true);
  pose('piton', 12, -11.5, -38); pose('observatoire', 12, -11.5, -38, -0.3);
  for (const [k, x, y, z, s, a] of [[0, -31, -13, -46, 1.05, 0.4], [1, -17, -13, -58, 1.2, 2], [0, 46, -14, -56, 1.3, 2.6], [1, -52, -13, -40, 1, 1], [1, 36, -13, -30, 0.7, 4], [0, -6, -15, -108, 1.7, 1.5], [1, -70, -13, -80, 1.8, 3], [0, 82, -14, -95, 1.7, 5], [1, 30, -13, -100, 1.8, 0.4], [1, -30, -14, -16, 0.55, 5.2], [1, 31, -14, -9, 0.5, 2.2]]) pose(`pic${k}`, x, y, z, a, s);
  for (const [i, s] of [[2, 1], [4, 1], [6, 1], [8, 1], [9, 1], [1, 1]]) { const a = (i + 0.5) / 12 * Math.PI * 2; pose('fanion', Math.sin(a) * 10.85, 0.25, Math.cos(a) * 10.85, Math.sin(a) > 0 ? Math.PI : 0, s); }
  pose('coin', -6.3, 0.08, -8.0, 0.62, 0.62, true);
  // Mer de nuages : une nappe rose et des nuages ronds posés dessus.
  const nappe = new THREE.Mesh(new THREE.PlaneGeometry(900, 700).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#f3c4ea' })); nappe.position.set(0, MER - 0.6, -150); root.add(nappe);
  const geo = (n) => pack.find((p) => p.name === n).geo, lot = (n, k, ombre, mat = M.uni) => { const m = new THREE.InstancedMesh(geo(n), mat, k); m.frustumCulled = false; m.castShadow = ombre; m.receiveShadow = ombre; m.count = 0; root.add(m); return m; };
  const mer = [], N = 120; for (let i = 0; i < N; i++) { const loin = i > 64, z = loin ? -40 - alea(i, 1) * 110 : 22 - alea(i, 1) * 66, x = (alea(i, 2) - 0.5) * (loin ? 230 : 84); if (Math.hypot(x, z) < 15 || Math.hypot(x - 12, z + 38) < 13) continue; mer.push([x, MER + alea(i, 3) * 1.3, z, (loin ? 1.7 : 0.95) + alea(i, 4) * 0.8, i]); }
  const nuages = lot('nuage', mer.length, false); nuages.count = mer.length; mer.forEach((_, i) => nuages.setColorAt(i, new THREE.Color(['#ffd3e8', '#efc4ff', '#cfc0ff', '#ffc9d2'][i % 4])));
  const haut = Array.from({ length: 6 }, (_, i) => { const g = pose('nuage', -80 + i * 32, 15 + alea(i, 5) * 16, -120 - alea(i, 6) * 20, 0, 1.3 + alea(i, 7)); return g; });
  // Étoiles du ciel et croissant de lune, dessinés derrière tout.
  const sp = [], ss = []; for (let i = 0; i < 700; i++) { const a = (alea(i, 8) - 0.5) * 2.6, h = 0.12 + alea(i, 9) * 1.1; sp.push(Math.sin(a) * Math.cos(h) * 240, Math.sin(h) * 240, -Math.cos(a) * Math.cos(h) * 240); ss.push(i % 9 ? 1.6 + alea(i, 10) * 1.6 : 4.5, alea(i, 11) * 6.28); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('s', new THREE.Float32BufferAttribute(ss, 2)); const uT = { value: 0 }, uPx = { value: renderer.getPixelRatio() };
  const ciel = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { t: uT, px: uPx }, vertexShader: 'attribute vec2 s; uniform float t, px; varying float k; void main(){ k = (.65 + .35 * sin(t * 1.8 + s.y)) * smoothstep(20., 110., position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = s.x * px * 1.3; }', fragmentShader: 'varying float k; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(1., .97, .86, smoothstep(1., .4, d) * k); }' })); ciel.frustumCulled = false; root.add(ciel);
  // Téléphérique entre l'observatoire et le grand pic.
  const A = V(4, 2.5, -40), B = V(-31, 6, -45), cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, A.clone().lerp(B, 0.5).setY(1.6), B), 24, 0.07, 6), new THREE.MeshBasicMaterial({ color: '#4a4fb0' })); root.add(cable); const cabine = pose('cabine', 0, 0, 0, 0.12, 0.9);
  // Planètes, grande étoile (celle du jeu), petites étoiles et particules.
  const planetes = PLANETES.map((_, i) => pose(`planete${i}`, 0, -0.1, 0, 0, 1, true)), comete = new THREE.Group(), etoiles = lot('etoile', 12, true), eclats = lot('eclat', 300, false), traine = lot('eclat', 40, false, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85 })), hiboux = lot('hibou', HIBOUX, true), tournis = lot('etoile', 40, false);
  { const e = etoile(); e.material = e.material.clone(); e.material.emissiveIntensity = 0.12; /* sinon le halo de ce décor la blanchit */ e.scale.setScalar(0.8); comete.add(e); root.add(comete); }
  for (const m of [eclats, traine]) m.setColorAt(0, new THREE.Color()); hiboux.count = HIBOUX; for (let i = 0; i < HIBOUX; i++) hiboux.setColorAt(i, new THREE.Color(PLUMES[Math.floor(alea(i, 13) * 7)]));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: lueur(), color: '#ffc23f', transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); root.add(halo);
  const bulle = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: 0 } }, vertexShader: 'varying float f; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); f = 1. - abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz))); gl_Position = projectionMatrix * p; }', fragmentShader: 'uniform float a; varying float f; void main(){ gl_FragColor = vec4(1., .86, .38, a * (.08 + pow(f, 2.2) * .85)); }' })); root.add(bulle);
  const ondes = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.075, 8, 64).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe48a', transparent: true, depthWrite: false })); m.visible = false; m.userData.t = 9; root.add(m); return m; });
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), axe = V(0, 1, 0), at = V(), un = V(1, 1, 1);
  return { root, M, soleil, planetes, comete, etoiles, eclats, traine, tournis, halo, bulle, ondes,
    // joie : 0 à 1, les hiboux sautent plus haut ; but : ce qu'ils regardent
    anime(t, dt, but, joie) {
      uT.value = t; const p = (Math.sin(t * 0.13) + 1) / 2; at.lerpVectors(A, B, p); cabine.position.set(at.x, at.y - Math.sin(p * Math.PI) * 1.35, at.z); cabine.rotation.z = Math.sin(t * 1.3) * 0.05;
      mer.forEach(([x, y, z, s, i], k) => { nuages.setMatrixAt(k, m4.compose(at.set(x + Math.sin(t * 0.07 + i) * 2.2, y + Math.sin(t * 0.5 + i * 1.7) * 0.22, z), q.setFromAxisAngle(axe, i), un.set(s, s * 0.8, s))); }); nuages.instanceMatrix.needsUpdate = true; haut.forEach((g, i) => { g.position.x += dt * (0.4 + alea(i, 14) * 0.5); if (g.position.x > 110) g.position.x = -110; });
      for (let i = 0; i < HIBOUX; i++) { const a = 0.98 + (i + 0.5) / HIBOUX * (Math.PI * 2 - 1.96), x = Math.sin(a) * 10.85, z = Math.cos(a) * 10.85, saut = Math.max(0, Math.sin(t * (4 + alea(i, 16) * 2) + i * 1.9)), h = saut * (0.05 + joie * 0.55), k = 1 + (0.4 - saut) * 0.08 * (0.4 + joie), s = 0.78 + alea(i, 17) * 0.3, vise = Math.atan2(but.x - x, but.z - z); hiboux.setMatrixAt(i, m4.compose(at.set(x, 0.74 + h, z), q.setFromAxisAngle(axe, vise + Math.sin(t * 0.8 + i) * 0.15), un.set(s / k, s * k, s / k))); } hiboux.instanceMatrix.needsUpdate = true;
    } };
}
