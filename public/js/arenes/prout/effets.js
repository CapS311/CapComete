// Gaz, fumée, champignon, éclairs et ondes. Tout est calculé à partir du temps écoulé : on peut donc rejouer, ralentir ou rembobiner une scène.
import * as THREE from 'three';

const TAU = Math.PI * 2, R = new Float32Array(8192); { let a = 4242; for (let i = 0; i < R.length; i++) { a = (a * 16807) % 2147483647; R[i] = a / 2147483647; } }
export const hasard = (i) => R[((i % 8192) + 8192) & 8191];
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const C = (c, k = 1) => new THREE.Color(c).multiplyScalar(k);
export const borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const doux = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const GAZ = ['#d8e84a', '#a9cf3a', '#7fae35', '#c9a83e', '#8f7a35'].map((c) => C(c)), CHAUD = ['#fff3b8', '#ffc14d', '#ff8436', '#e8604a', '#b98a9c', '#e9cfc4'].map((c) => C(c)), ECUME = ['#ffffff', '#d8f6ff', '#8fdcf0', '#5ec1e4'].map((c) => C(c)), CENDRE = ['#8d8492', '#6f6878', '#a89ba2', '#575064'].map((c) => C(c));

export function effets(root, uT) {
  // Volutes de gaz : des boules gonflées par un bruit, creusées et ombrées comme une vraie fumée épaisse. Les grandes, à l'échelle de la ville, sont opaques ; les petites, sur le toit, sont translucides à bords fondus et triées de la plus lointaine à la plus proche.
  const bosse = (detail) => { const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i), k = 1 + 0.05 * (Math.sin(v.x * 5.1 + 1) + Math.sin(v.y * 4.7 + 2) + Math.sin(v.z * 5.3)); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { const v = V().fromBufferAttribute(p, i).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g; };
  const MAX = 1700, matGaz = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: 0 }), [petites, grosses] = [3, 9].map((d) => { const b = new THREE.InstancedMesh(bosse(d), matGaz, MAX); b.setColorAt(0, C('#fff')); b.frustumCulled = false; root.add(b); return b; }), oeil = V(); // les boules vues de près ont plus de facettes
  const BRUIT = `float hv(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float nv(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hv(i), hv(i + vec3(1, 0, 0)), f.x), mix(hv(i + vec3(0, 1, 0)), hv(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hv(i + vec3(0, 0, 1)), hv(i + vec3(1, 0, 1)), f.x), mix(hv(i + vec3(0, 1, 1)), hv(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
    float choux(vec3 p){ return 1. - abs(nv(p) * 2. - 1.) * .62 - abs(nv(p * 2.3 + 5.) * 2. - 1.) * .3; }\n`; // bosses rondes séparées par des plis fins, comme un chou-fleur
  const FIN = 0.8, volutes = (doux) => (s) => { // FIN : taille à partir de laquelle une volute est opaque
    s.uniforms.uT = uT; s.vertexShader = `uniform float uT; varying vec3 vD; varying float vS;\n${BRUIT}${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      { float t0 = length(instanceMatrix[0].xyz), gr = float(gl_InstanceID % 97) * 3.7; vec3 dirB = normalize(mat3(instanceMatrix) * position); vD = dirB * 1.35 + vec3(gr, gr * .6 + uT * .12, uT * .16); vS = t0; transformed *= ${doux ? '1.12 + .5 * choux(vD)' : '.8 + .42 * choux(vD)'}; }
      #endif`);
    s.fragmentShader = `varying vec3 vD; varying float vS;\n${BRUIT}${s.fragmentShader}`.replace('#include <normal_fragment_maps>', `float relief = choux(vD); { float e = .07; vec3 gr = vec3(choux(vD + vec3(e, 0, 0)), choux(vD + vec3(0, e, 0)), choux(vD + vec3(0, 0, e))) - relief; gr = mat3(viewMatrix) * gr / e; normal = normalize(normal - ${doux ? '.45' : '.75'} * (gr - normal * dot(gr, normal))); }`)
      .replace('#include <opaque_fragment>', `{ float bord = 1. - saturate(dot(normalize(vNormal), normalize(vViewPosition))); vec3 g = diffuseColor.rgb; g = mix(g, vec3(dot(g, vec3(.3, .6, .1))), .12); outgoingLight = outgoingLight * mix(.42, .95, smoothstep(.15, .85, relief)) + g * (.10 + .22 * bord * bord + .12 * relief); ${doux ? `float dur = smoothstep(.45, ${FIN.toFixed(2)}, vS); diffuseColor.a = mix(smoothstep(1., .25, bord) * (.5 + .35 * relief), smoothstep(1., .86, bord), dur);` : ''} }\n#include <opaque_fragment>`);
  }; matGaz.onBeforeCompile = volutes(false); matGaz.customProgramCacheKey = () => 'volutes';
  const matDoux = matGaz.clone(); matDoux.transparent = true; matDoux.depthWrite = false; matDoux.onBeforeCompile = volutes(true); matDoux.customProgramCacheKey = () => 'volutes-douces';
  const douces = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 6), matDoux, MAX), rangs = [], D5 = new Float32Array(MAX * 7); let nDoux = 0; douces.setColorAt(0, C('#fff')); douces.frustumCulled = false; douces.renderOrder = 3; root.add(douces);
  const FEU = 260, feux = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ fog: false }), FEU); feux.setColorAt(0, C('#fff')); feux.frustumCulled = false; root.add(feux);
  const TRAITS = 420, traits = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 6, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: C('#f4f1ff', 2.2), fog: false }), TRAITS); traits.frustumCulled = false; root.add(traits);
  const halo = (couleur, face) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: face, blending: THREE.AdditiveBlending, uniforms: { c: { value: C(couleur) }, a: { value: 1 } }, vertexShader: 'varying vec3 n, v; void main(){ n = normalize(normalMatrix * normal); vec4 q = modelViewMatrix * vec4(position, 1.); v = normalize(-q.xyz); gl_Position = projectionMatrix * q; }', fragmentShader: 'uniform vec3 c; uniform float a; varying vec3 n, v; void main(){ float k = 1. - abs(dot(n, v)); gl_FragColor = vec4(c * (pow(k, 2.5) * 1.3 + .05) * a, 1.); }' })); m.visible = false; m.frustumCulled = false; root.add(m); return m; };
  const domes = [halo('#c8ff4a', THREE.DoubleSide), halo('#ffc27a', THREE.DoubleSide)], anneaux = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.055, 8, 72).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.visible = false; m.frustumCulled = false; root.add(m); return m; });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = V(), ech = V(), tint = C('#fff'), haut = V(0, 1, 0), dir = V(), px = V(), pz = V();
  let nAnneau = 0, nDome = 0;
  const E = {
    debut(camera) { oeil.copy(camera); petites.count = grosses.count = feux.count = traits.count = nDoux = 0; nAnneau = nDome = 0; for (const m of [...domes, ...anneaux]) m.visible = false; },
    fin() {
      rangs.length = nDoux; for (let i = 0; i < nDoux; i++) rangs[i] = i; const loin = (i) => (D5[i * 7] - oeil.x) ** 2 + (D5[i * 7 + 1] - oeil.y) ** 2 + (D5[i * 7 + 2] - oeil.z) ** 2; rangs.sort((a, b) => loin(b) - loin(a)); douces.count = nDoux;
      rangs.forEach((i, k) => { const o = i * 7; douces.setMatrixAt(k, m4.compose(pos.set(D5[o], D5[o + 1], D5[o + 2]), q.setFromAxisAngle(haut, i * 1.7), ech.setScalar(D5[o + 3]))); douces.setColorAt(k, tint.setRGB(D5[o + 4], D5[o + 5], D5[o + 6])); }); douces.instanceMatrix.needsUpdate = douces.instanceColor.needsUpdate = true;
      for (const m of [petites, grosses, feux]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } traits.instanceMatrix.needsUpdate = true; },
    boule(x, y, z, s, c, c2 = null, k = 0) { if (s < 0.004) return; if (s < FIN) { if (nDoux >= MAX) return; const o = nDoux++ * 7; if (c2) c = tint.copy(c).lerp(c2, k); D5[o] = x; D5[o + 1] = y; D5[o + 2] = z; D5[o + 3] = s; D5[o + 4] = c.r; D5[o + 5] = c.g; D5[o + 6] = c.b; return; } const boules = s * s > 0.0009 * ((x - oeil.x) ** 2 + (y - oeil.y) ** 2 + (z - oeil.z) ** 2) ? grosses : petites; if (boules.count >= MAX) return; const i = boules.count++; q.setFromAxisAngle(haut, i * 1.7); boules.setMatrixAt(i, m4.compose(pos.set(x, y, z), q, ech.setScalar(s))); boules.setColorAt(i, c2 ? tint.copy(c).lerp(c2, k) : c); },
    flamme(x, y, z, s, h, c) { if (feux.count >= FEU) return; const i = feux.count++; feux.setMatrixAt(i, m4.compose(pos.set(x, y, z), q.identity(), ech.set(s, s * h, s))); feux.setColorAt(i, c); },
    // Jet : n boules lâchées pendant « duree », qui partent dans la direction d, s'écartent, grossissent puis s'effacent.
    jet(t, o, d, { n: nb, duree, portee, vit, ecart, s0, s1, vie, montee = 0, cols = GAZ, graine = 0 }) {
      if (t < 0) return; dir.copy(d).normalize(); px.crossVectors(dir, haut).normalize(); if (!px.lengthSq()) px.set(1, 0, 0); pz.crossVectors(px, dir);
      for (let i = 0; i < nb; i++) {
        const j = graine + i * 7, a = t - (i / nb) * duree, L = vie * (0.7 + 0.6 * R[(j + 5) & 8191]); if (a < 0 || a > L) continue;
        const u = a / L, k = portee * (0.35 + 0.75 * R[j & 8191]), l = k * (1 - Math.exp(-vit * a / k)), an = R[(j + 1) & 8191] * TAU, e = ecart * l * Math.sqrt(R[(j + 2) & 8191]), w = Math.sin(a * 2 + i) * 0.05 * l * ecart;
        const s = (s0 + (s1 - s0) * Math.min(1, l / portee) ** 0.8 + s1 * 0.25 * u) * (0.55 + 0.75 * R[(j + 3) & 8191]) * Math.min(1, a * 14 + 0.2) * Math.min(1, (1 - u) * 3.2);
        E.boule(o.x + dir.x * l + (px.x * Math.cos(an) + pz.x * Math.sin(an)) * e + w, o.y + dir.y * l + (px.y * Math.cos(an) + pz.y * Math.sin(an)) * e + montee * u * u, o.z + dir.z * l + (px.z * Math.cos(an) + pz.z * Math.sin(an)) * e, s, cols[Math.floor(R[(j + 4) & 8191] * cols.length)], cols[0], Math.max(0, 0.7 - u * 2));
      }
    },
    // Nappe de gaz qui stagne sur un disque.
    nappe(t, o, r, { n: nb, s, cols = GAZ, graine = 0, k = 1, trou = 0, plat = 0.7 }) { for (let i = 0; i < nb; i++) { const j = graine + i * 5, a = R[j & 8191] * TAU + t * 0.08 * (i % 2 ? 1 : -1), l = trou + (r - trou) * Math.sqrt(R[(j + 1) & 8191]); E.boule(o.x + Math.cos(a) * l, o.y + Math.sin(t * 0.9 + i) * s * 0.12 + R[(j + 2) & 8191] * s * plat, o.z + Math.sin(a) * l, s * (0.6 + 0.7 * R[(j + 3) & 8191]) * k * (1 + 0.06 * Math.sin(t * 1.6 + i * 2)), cols[i % cols.length]); } },
    // Champignon nucléaire : pied, chapeau qui roule sur lui-même, anneau de poussière au sol.
    champignon(t, o, S, cols = CHAUD) {
      if (t < 0) return; const g1 = 1 - Math.exp(-t * 1.5), froid = doux(0.3, 3.2, t), H = S * 0.95 * g1, R1 = S * 0.27 * g1, r1 = S * 0.2 * g1, c = (i, u) => cols[Math.min(5, Math.floor(u * 2.6 + froid * 3.2))];
      for (let i = 0; i < 90; i++) { const u = R[i], a = R[i + 100] * TAU + t * 0.3, l = S * (0.075 + 0.09 * (1 - u) ** 3 + 0.05 * u ** 4) * g1; E.boule(o.x + Math.cos(a) * l, o.y + u * H, o.z + Math.sin(a) * l, S * 0.07 * g1 * (0.8 + 0.6 * R[i + 200]), c(i, R[i + 300])); }
      for (let i = 0; i < 210; i++) { const a = R[i + 400] * TAU, b = R[i + 700] * TAU + t * 1.5, l = R1 + Math.cos(b) * r1 * 0.85; E.boule(o.x + Math.cos(a) * l, o.y + H + Math.sin(b) * r1 * 0.75, o.z + Math.sin(a) * l, S * 0.095 * g1 * (0.75 + 0.6 * R[i + 900]), c(i, (Math.sin(b) < 0 ? 0.1 : 0.55) + R[i + 1000] * 0.4)); }
      for (let i = 0; i < 26; i++) { const a = R[i + 1300] * TAU, l = R1 * 0.8 * Math.sqrt(R[i + 1330]); E.boule(o.x + Math.cos(a) * l, o.y + H + r1 * 0.55, o.z + Math.sin(a) * l, S * 0.12 * g1, c(i, 0.8)); }
      for (let i = 0; i < 80; i++) { const a = i / 80 * TAU, l = S * 0.75 * (1 - Math.exp(-t * 0.9)) * (0.85 + 0.25 * R[i + 1100]); E.boule(o.x + Math.cos(a) * l, o.y + S * 0.03, o.z + Math.sin(a) * l, S * 0.07 * Math.min(1, t * 3) * (0.6 + R[i + 1200]), cols[5]); }
    },
    eclair(a, b, graine, r = 0.35, casse = 0.16, branches = 2) {
      const K = 9, d = b.clone().sub(a), L = d.length(); let p0 = a.clone();
      for (let i = 1; i <= K; i++) { const p1 = a.clone().addScaledVector(d, i / K); if (i < K) p1.add(V(hasard(graine * 31 + i) - 0.5, (hasard(graine * 37 + i) - 0.5) * 0.4, hasard(graine * 41 + i) - 0.5).multiplyScalar(L * casse)); E.trait(p0, p1, r * (1.15 - i / K * 0.6)); if (branches && (i === 3 || i === 5)) E.eclair(p1, p1.clone().add(V(hasard(graine + i) - 0.5, -0.45, hasard(graine + i * 3) - 0.5).multiplyScalar(L * 0.45)), graine + i, r * 0.5, casse, 0); p0 = p1; }
    },
    trait(a, b, r) { if (traits.count >= TRAITS) return; dir.copy(b).sub(a); const l = dir.length(); q.setFromUnitVectors(haut, dir.divideScalar(l || 1)); traits.setMatrixAt(traits.count++, m4.compose(pos.copy(a), q, ech.set(r, l * 1.02, r))); },
    onde(x, y, z, r, a, c = '#efff9a') { if (a <= 0.01 || nAnneau >= anneaux.length) return; const m = anneaux[nAnneau++]; m.visible = true; m.position.set(x, y, z); m.quaternion.identity(); m.scale.set(r, r * 0.6, r); m.material.opacity = Math.min(1, a); m.material.color.set(c); return m; },
    dome(o, r, a, i = 0) { if (a <= 0.01) return; const m = domes[i]; m.visible = true; m.position.copy(o); m.scale.setScalar(r); m.material.uniforms.a.value = a; },
  };
  return E;
}
