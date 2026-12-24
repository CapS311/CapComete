// L'étang aux lucioles : grande feuille, lotus, lanternes, grenouilles, village de champignons (objets sculptés dans blender/lucioles.py). Construit une seule fois.
import * as THREE from 'three';
import { GRENOUILLES as G } from '/shared/lucioles.js';
import { packMaterials, packMeshes } from '../../brume/paquet.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
export const LANTERNE = 12.5, GLOBE = 2.05, EAU = -0.9; // place des lanternes, hauteur du globe, niveau de l'eau
const PEAUX = ['#8be86a', '#ffd34f', '#6fe0d0', '#ffa06a', '#c8a2ff', '#ff9cc4'], PI = Math.PI;

const lueur = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };
const FIN_FRAG = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), tache = lueur(), uT = { value: 0 }, uPx = { value: renderer.getPixelRatio() * innerHeight };
  const model = (n, ombre = true) => { const g = packMeshes(pack.filter((p) => p.name === n), M); g.traverse((o) => { if (!ombre) o.castShadow = false; }); return g; };
  const pose = (n, x, y, z, ry = 0, s = 1, ombre = false, dans = root) => { const g = model(n, ombre); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); dans.add(g); return g; };
  const geo = (n) => pack.find((p) => p.name === n).geo, lot = (n, k, ombre = false, mat = M.uni) => { const m = new THREE.InstancedMesh(typeof n === 'string' ? geo(n) : n, mat, k); m.frustumCulled = false; m.castShadow = ombre; m.receiveShadow = ombre; m.count = 0; root.add(m); return m; };
  const halo = (c, s, x, y, z, o = 0.6, dans = root) => { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: tache, color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); h.scale.setScalar(s); h.position.set(x, y, z); dans.add(h); return h; };
  pose('feuille', 0, 0, 0, 0, 1, true); pose('tapis0', 0, 0, 0); pose('tapis1', 0, 0, 0); pose('coeur', 0, 0, 0, 0, 1, true); pose('rive', 0, 0, 0); pose('saule', -27, 0.5, -18, 0.3, 1.05); pose('saule', 30, 0.5, -20, 2.4, 0.95);
  const petales = lot('petale', 18, true); petales.count = 18;

  // Lanternes : le globe et son chapeau s'envolent à la fin.
  const verre = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying float f; varying vec3 n; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); f = 1. - abs(dot(n, normalize(-p.xyz))); gl_Position = projectionMatrix * p; }', fragmentShader: `varying float f; varying vec3 n; void main(){ float e = smoothstep(.9, .97, dot(n, normalize(vec3(-.45, .55, .7)))); gl_FragColor = vec4(mix(vec3(.75, .97, 1.), vec3(1.), e), .1 + pow(f, 2.5) * .6 + e * .75);${FIN_FRAG}}` });
  const lanternes = [0, 1].map((t) => { const x = t ? LANTERNE : -LANTERNE; pose(`lanterne${t}`, x, 0, 0, 0, 1, true); const g = new THREE.Group(), v = new THREE.Mesh(new THREE.SphereGeometry(1.36, 36, 24), verre); v.renderOrder = 3; g.add(v); pose(`chapeau${t}`, 0, 1.2, 0, 0, 1, true, g); g.position.set(x, GLOBE, 0); root.add(g); return { g, halo: halo('#ffe27a', 1, 0, 0, 0, 0, g), base: V(x, GLOBE, 0) }; });

  // Grenouilles : tête à charnière, langue, et bande d'alerte au sol.
  const rose = new THREE.MeshStandardMaterial({ color: '#ff5f8f', roughness: 0.35 });
  const crapauds = G.A.map((a, k) => {
    const x = Math.sin(a) * G.R, z = Math.cos(a) * G.R, g = pose(`crapaud${k}`, x, -1.1, z, a + PI, 1, true), tete = pose(`tete${k}`, 0, 0.98, -0.55, 0, 1, true, g), langue = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 1, 14).translate(0, 0.5, 0).rotateX(PI / 2), rose), bout = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14).scale(1, 0.75, 1.1), rose);
    langue.castShadow = bout.castShadow = true; const bande = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2).translate(0, 0, 0.5), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, uniforms: { t: uT, k: { value: 0 }, l: { value: 1 }, vif: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = vec2(uv.x * 2. - 1., 1. - uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float t, k, l, vif; varying vec2 u; void main(){ float y = u.y * l, b = smoothstep(.45, .5, fract((y + abs(u.x) * .7) * .8 - t * (1.5 + vif * 3.))), bord = smoothstep(.84, .9, abs(u.x)); vec3 c = mix(vec3(1., .28, .5), vec3(1., .93, .96), max(bord, b * .8 * (1. - vif)) * (vif > .5 ? step(.5, fract(t * 7.)) : 1.)); gl_FragColor = vec4(c, k * mix(.72, 1., bord) * smoothstep(0., .6, y) * step(u.y, 1.));${FIN_FRAG}}` }));
    bande.visible = langue.visible = bout.visible = false; bande.renderOrder = 1; root.add(langue, bout, bande); return { g, tete, langue, bout, bande, x, z, a: a + PI, y: -1.1, ouvre: 0, vie: 0 };
  });

  // Eau : dégradé, reflets et ronds.
  const eau = new THREE.Mesh(new THREE.PlaneGeometry(420, 300).rotateX(-PI / 2), new THREE.ShaderMaterial({ uniforms: { t: uT }, vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `uniform float t; varying vec3 w;
      float rond(vec2 p, vec2 c, float d){ float a = fract(t * .16 + d), r = length(p - c); return smoothstep(.16, 0., abs(r - a * 5.)) * (1. - a) * smoothstep(0., .1, a); }
      void main(){ vec2 p = w.xz; float loin = smoothstep(14., -40., p.y), o = sin(p.x * .5 + sin(p.y * .45 + t * .5) * 1.6 + t * .3) + sin(p.y * .8 - t * .45 + sin(p.x * .35) * 2.);
        vec3 c = mix(vec3(.02, .36, .46), vec3(.12, .27, .66), loin); c = mix(c, vec3(.9, .42, .62), smoothstep(-8., -26., p.y) * .28); c += vec3(.05, .2, .2) * smoothstep(1., 1.12, o) * .8; c = mix(c, vec3(.01, .24, .36), smoothstep(13.5, 10.6, length(p)) * .6);
        float r = rond(p, vec2(-15., 6.), .0) + rond(p, vec2(16., -7.), .4) + rond(p, vec2(-13., -12.), .7) + rond(p, vec2(5., -15.5), .2) + rond(p, vec2(15., 9.), .85); c += vec3(.35, .75, .7) * r * .5;
        float s = pow(max(0., sin(p.x * 2.3 + t) * sin(p.y * 3.1 - t * 1.3)), 24.); c += vec3(1., .9, .6) * s * .5; gl_FragColor = vec4(c, 1.);${FIN_FRAG}}` })); eau.position.set(0, EAU, -60); root.add(eau);
  // Lune et étoiles.
  const lune = new THREE.Mesh(new THREE.CircleGeometry(15, 64), new THREE.MeshBasicMaterial({ color: '#fff3cf', fog: false })); lune.position.set(26, 44, -150); root.add(lune); halo('#ffe6b0', 70, 26, 44, -149, 0.55);
  for (const [x, y, r] of [[21, 48, 2.6], [31, 40, 3.4], [29, 51, 1.7], [22, 38, 1.5]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ color: '#f7dfae', fog: false })); m.position.set(x, y, -149.6); root.add(m); }

  // Autour : feuilles, lotus, joncs et rainettes spectatrices.
  const feuilles = [], fleurs = [[], []], rainettes = [], joncs = []; const libre = (x, z, r) => Math.hypot(x, z) > 11.3 + r && !(Math.abs(x) > 9.5 && Math.abs(z) < 3.4 + r) && Math.abs(x) < 34 && !crapauds.some((c) => Math.hypot(c.x - x, c.z - z) < 1.6 + r) && feuilles.every((f) => Math.hypot(f[0] - x, f[1] - z) > (f[2] + r) * 0.98);
  for (let i = 0; i < 420 && feuilles.length < 62; i++) { const a = alea(i, 1) * PI * 2, d = 12.8 + alea(i, 2) * (i < 160 ? 3.4 : 13), x = Math.sin(a) * d * 1.12, z = Math.cos(a) * d * 0.95, s = 0.75 + alea(i, 3) * 0.55; if (z < -18 || z > 13 || !libre(x, z, 1.5 * s)) continue; feuilles.push([x, z, 1.5 * s, i]); const k = alea(i, 4); if (z < 8 && k < 0.5 && rainettes.length < 28) rainettes.push([x, z, i]); else if (k > 0.72) fleurs[k > 0.86 ? 1 : 0].push([x, z, i]); }
  for (let i = 0; i < 24; i++) { const s = i % 2 ? 1 : -1, x = s * (17 + alea(i, 5) * 19), z = -17.5 + alea(i, 6) * 20 - Math.max(0, 22 - Math.abs(x)) * 0.3; joncs.push([x, z, i]); }
  for (let i = 0; i < 9; i++) joncs.push([-17 + i * 4.3 + alea(i, 7), -18.6 - alea(i, 8), i + 40]);
  const mN = lot('nenu', feuilles.length), mL = [lot('lotus', fleurs[0].length), lot('lotus2', fleurs[1].length)], mR = lot('rainette', rainettes.length), mJ = lot('joncs', joncs.length); mN.count = feuilles.length; mL.forEach((m, k) => { m.count = fleurs[k].length; }); mR.count = rainettes.length; mJ.count = joncs.length; rainettes.forEach((r, i) => mR.setColorAt(i, new THREE.Color(PEAUX[Math.floor(alea(r[2], 9) * 6)])));
  const escargot = pose('escargot', 0, EAU + 0.02, -15.4, PI / 2, 1);
  const libellules = [0, 1, 2].map((i) => { const g = pose('libellule', 0, 3, 0, 0, 0.9), d = pose('aile2', 0, 0.08, 0, 0, 1, false, g), c = pose('aile2', 0, 0.08, 0, PI, 1, false, g); return { g, d, c, i }; });

  // Lucioles : corps, ventre lumineux, ailes et halo.
  const N = 170, corps = lot('luciole', N, true), ailes = lot('aile', N * 2), ventre = lot(new THREE.SphereGeometry(0.17, 14, 10).scale(1, 0.92, 1.2), N, false, new THREE.MeshBasicMaterial({ color: '#fff27a' })), couronnes = lot('couronne', 12);
  const hg = new THREE.BufferGeometry(), hp = new THREE.BufferAttribute(new Float32Array((N + 100) * 3), 3), hs = new THREE.BufferAttribute(new Float32Array((N + 100) * 4), 4); hg.setAttribute('position', hp); hg.setAttribute('s', hs);
  const halos = new THREE.Points(hg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { px: uPx }, vertexShader: 'attribute vec4 s; uniform float px; varying vec3 c; void main(){ c = s.rgb; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = s.w * px * projectionMatrix[1][1] * .5 / -p.z; }', fragmentShader: 'varying vec3 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c, (pow(max(0., 1. - d), 2.2) * .75 + smoothstep(.2, .1, d) * .8)); }' })); halos.frustumCulled = false; halos.renderOrder = 4; root.add(halos);
  const eclats = lot('eclat', 300), etoiles = lot('etoile', 40); eclats.setColorAt(0, new THREE.Color());
  const ondes = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 48).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe48a', transparent: true, depthWrite: false })); m.visible = false; m.userData.t = 9; root.add(m); return m; });
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(0, 0, 0, 'YXZ'), at = V(), un = V(1, 1, 1), met = (m, i, x, y, z, ry, rx, s, sy = s) => m.setMatrixAt(i, m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, 0)), un.set(s, sy, s)));
  joncs.forEach(([x, z, i], k) => met(mJ, k, x, EAU, z, alea(i, 10) * 6, 0, 0.85 + alea(i, 11) * 0.4)); const flotte = (t, i) => EAU + 0.02 + Math.sin(t * 0.9 + i * 1.7) * 0.05;
  let nb = 0, nh = 0, nc = 0;
  return { root, M, geo, petales, lanternes, crapauds, eclats, etoiles, ondes, met,
    // Une image de lucioles : commence(), puis luciole(...) et point(...) pour chacune, puis finit().
    commence() { nb = nh = nc = 0; },
    luciole(x, y, z, ry, t, s = 1.3, reine = false) { if (nb >= N || s < 0.02) return; const c = Math.cos(ry), d = Math.sin(ry), b = Math.sin(t * 46) * 0.7; met(corps, nb, x, y, z, ry, 0, s); met(ventre, nb, x - d * 0.2 * s, y - 0.03 * s, z - c * 0.2 * s, ry, 0, s); for (const k of [0, 1]) ailes.setMatrixAt(nb * 2 + k, m4.compose(at.set(x, y + 0.13 * s, z), q.setFromEuler(e3.set(0, ry + k * PI, 0.35 + b)), un.setScalar(s * 1.15))); if (reine && nc < 12) met(couronnes, nc++, x + d * 0.16 * s, y + 0.17 * s, z + c * 0.16 * s, ry, 0, s * 1.1); nb++; this.point(x - d * 0.2 * s, y, z - c * 0.2 * s, (reine ? 3 : 1.75) * s * (0.88 + 0.16 * Math.sin(t * 5 + x)), reine); },
    point(x, y, z, s, reine = false) { if (nh >= N + 100) return; hp.setXYZ(nh, x, y, z); hs.setXYZW(nh++, 1, reine ? 0.62 : 0.86, reine ? 0.5 : 0.3, s); },
    finit() { corps.count = ventre.count = nb; ailes.count = nb * 2; couronnes.count = nc; for (const m of [corps, ventre, ailes, couronnes]) m.instanceMatrix.needsUpdate = true; hg.setDrawRange(0, nh); hp.needsUpdate = hs.needsUpdate = true; },
    // ouvre : 0 bouton fermé, 1 lotus ouvert
    lotus(ouvre) { for (let i = 0; i < 18; i++) { const dedans = i >= 10, n = dedans ? 8 : 10, a = i / n * PI * 2 + (dedans ? 0.35 : 0), r = dedans ? 0.42 : 0.6; m4.compose(at.set(Math.sin(a) * r, 0.12, Math.cos(a) * r), q.setFromEuler(e3.set(dedans ? -0.32 + ouvre * 0.95 : -0.28 + ouvre * 1.35, a, 0)), un.setScalar(dedans ? 0.78 : 0.86)); petales.setMatrixAt(i, m4); } petales.instanceMatrix.needsUpdate = true; },
    // joie : 0 à 1, les rainettes sautent plus haut ; but : ce qu'elles regardent
    anime(t, dt, but, joie) {
      uT.value = t; feuilles.forEach(([x, z, r, i], k) => met(mN, k, x, flotte(t, i), z, i, Math.sin(t * 0.8 + i) * 0.02, r / 1.5)); mN.instanceMatrix.needsUpdate = true; fleurs.forEach((l, j) => { l.forEach(([x, z, i], k) => met(mL[j], k, x, flotte(t, i) + 0.1, z, i, Math.sin(t * 0.8 + i) * 0.04, 0.8 + alea(i, 12) * 0.35)); mL[j].instanceMatrix.needsUpdate = true; });
      rainettes.forEach(([x, z, i], k) => { const saut = Math.max(0, Math.sin(t * (3.6 + alea(i, 13) * 2) + i * 1.9)), h = saut * (0.03 + joie * 0.7), w = 1 + (0.45 - saut) * 0.12 * (0.35 + joie), s = 0.95 + alea(i, 14) * 0.35; met(mR, k, x, flotte(t, i) + 0.08 + h, z, Math.atan2(but.x - x, but.z - z) + Math.sin(t * 0.7 + i) * 0.15, 0, s / w, s * w); }); mR.instanceMatrix.needsUpdate = true;
      const p = (t * 0.55) % 56 - 28; escargot.position.set(p, flotte(t, 3), -15.6); for (const { g, d, c, i } of libellules) { const a = t * (0.32 + i * 0.07) + i * 2.1; g.position.set(Math.sin(a) * (15 + i * 2), 3.4 + i + Math.sin(t * 1.3 + i) * 0.6, -15 + Math.cos(a) * 3.5); g.rotation.y = a + PI / 2; const b = Math.sin(t * 40 + i) * 0.35; d.rotation.z = b; c.rotation.z = b; }
      for (const l of lanternes) { l.g.rotation.z = Math.sin(t * 1.4 + l.base.x) * 0.02; }
    } };
}
