// Paris de poche au pied de la tour. Chaque immeuble sait quel prout l'emporte ; sa position dépend seulement du temps écoulé.
import * as THREE from 'three';
import { PROUT as K } from '/shared/prout.js';
import { bake } from '../../brume/paquet.js';
import { V, C, borne, hasard, CENDRE } from './effets.js';

const SOL = K.SOL, VIDE = new THREE.Matrix4().makeScale(0, 0, 0), TAU = Math.PI * 2;
export const seine = (x) => -78 - 16 * Math.sin(x * 0.022 + 0.4);
const berge = (x, z) => Math.abs(z - seine(x)) / Math.hypot(1, 16 * 0.022 * Math.cos(x * 0.022 + 0.4));
// Monuments : modèle, x, z, angle, taille, rayon laissé libre.
const LIEUX = [['arc', -46, -122, 0.35, 1.15, 13], ['sacre', 62, -168, -0.35, 1.25, 25], ['invalides', 44, -52, -0.6, 1, 12], ['notredame', 88, -112, -0.6, 1.05, 14], ['pyramide', -88, -104, 0.5, 1.2, 12], ['roue', 12, -118, 0.1, 1.3, 13], ['arc', 40, 118, Math.PI, 1, 12], ['invalides', -70, 60, 2.2, 1.1, 13]];
// Endroit d'où sort Poséidon : dans la Seine, un peu à gauche.
export const BAIN = V(-20, SOL, seine(-20));

export function ville(root, geo, model, uT) {
  const mat = bake(new THREE.MeshStandardMaterial({ roughness: 0.55 }));
  const sol = new THREE.Mesh(new THREE.CircleGeometry(420, 90).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ fog: false, uniforms: { t: uT, z: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, rk: { value: 0 }, loin: { value: C('#cdeaff') }, pave: { value: C('#f2dfc0') }, rue: { value: C('#d9c3a4') }, herbe: { value: C('#7fd05c') }, eau: { value: C('#35a9e8') }, eau2: { value: C('#7fd8f5') }, sale: { value: C('#6f7440') } },
    vertexShader: 'varying vec2 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float t, rk; uniform vec4 z[8]; uniform vec3 loin, pave, rue, herbe, eau, eau2, sale; varying vec2 p;
      float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
      float v(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){
        float r = length(p), a = atan(p.x, -p.y), px = fwidth(p.x) + fwidth(p.y);
        vec3 c = pave; float k = abs(fract((r - 27.) / 10. + .5) - .5) * 10.; c = mix(c, rue, smoothstep(3.4, 3.8, k) * step(22., r) * step(r, 197.) * .8);
        float av = abs(fract(a / ${(TAU / 12).toFixed(5)} + .5) - .5) * ${(TAU / 12).toFixed(5)} * r; c = mix(c, rue, smoothstep(3., 2.6, av) * step(24., r)); float champ = v(p * .035) * .6 + v(p * .09) * .4; c = mix(c, mix(herbe * .92, mix(herbe, vec3(1., .85, .35), .55), smoothstep(.45, .62, champ)), smoothstep(192., 204., r + champ * 8.));
        float mars = smoothstep(9.2, 8.8, abs(p.x)) * step(17., abs(p.y)) * step(-66., p.y) * step(p.y, 96.); vec3 pre = mix(herbe, herbe * 1.14, step(.5, fract(p.y / 9.))); pre = mix(pre, pave, smoothstep(1.5, 1.2, abs(p.x))); c = mix(c, pre, mars); c = mix(c, herbe, smoothstep(24., 23.4, r) * smoothstep(1.4, 1.8, abs(p.x)) * smoothstep(1.4, 1.8, abs(p.y)));
        float zr = -78. - 16. * sin(p.x * .022 + .4), s = abs(p.y - zr) / sqrt(1. + pow(.352 * cos(p.x * .022 + .4), 2.)); c = mix(c, vec3(1., .95, .85), smoothstep(11.2, 10.8, s));
        float w = sin(p.x * .5 + t * 1.2 + sin(p.y * .7) * 1.5) + sin(p.y * .9 - t + sin(p.x * .4) * 1.6); vec3 e = mix(eau, eau2, smoothstep(.6, 1.7, w) * .7 + smoothstep(7.6, 9., s) * .5); float mouille = smoothstep(9.2, 8.8, s); c = mix(c, e, mouille);
        float b = v(p * .16) * .6 + v(p * .5) * .4, m = 0.; for (int i = 0; i < 8; i++) if (z[i].w > 0.) { float d = abs(atan(sin(a - z[i].x), cos(a - z[i].x))); m = max(m, z[i].w * smoothstep(z[i].y * 1.15, z[i].y * .6, d + (b - .5) * .25) * smoothstep(z[i].z, z[i].z * .75, r + b * 14.) * smoothstep(14., 26., r)); }
        m = max(m, smoothstep(rk, rk * .85, r + b * 8.) * step(1., rk)); vec3 boue = mix(sale, sale * .55, smoothstep(.35, .7, b)); c = mix(c, mix(boue, vec3(.32, .5, .12), mouille * .7), m * .86);
        gl_FragColor = vec4(mix(c, loin, smoothstep(170., 380., r)), 1.); }` })); sol.position.y = SOL; sol.frustumCulled = false; root.add(sol);

  // Immeubles en couronnes autour de la tour, coupées par douze avenues, la Seine et le Champ-de-Mars.
  const L = { imm0: [], imm1: [], imm2: [], imm3: [], loin0: [], loin1: [] }, tous = [], arbres = []; let g = 0;
  for (let k = 0; k < 17; k++) {
    const r = 27 + k * 10, n = Math.floor(TAU * r / 9.1);
    for (let i = 0; i < n; i++) {
      const a = (i + (k % 2) / 2) / n * TAU, x = Math.sin(a) * r, z = -Math.cos(a) * r, av = Math.abs((((a / (TAU / 12)) + 0.5) % 1) - 0.5) * (TAU / 12) * r; g++;
      if (av < 6.4 || berge(x, z) < 15 || (Math.abs(x) < 13.5 && z > -70 && z < 100) || LIEUX.some(([, lx, lz, , , lr]) => Math.hypot(x - lx, z - lz) < lr + 3.5)) continue;
      const type = r < 95 ? `imm${Math.floor(hasard(g * 3) * 3.6)}` : `loin${g % 2}`, b = { x, z, r, a, ry: Math.PI - a, s: 0.92 + hasard(g) * 0.16, h: 0.85 + hasard(g + 77) * 0.35, g, qui: -1, etat: -1 }; L[type].push(b); tous.push(b);
    }
  }
  for (let i = 0; i < 12; i++) for (let r = 30; r < 180; r += r < 75 ? 8.5 : 15) for (const s of [-1, 1]) { const a = i / 12 * TAU, x = Math.sin(a) * r + Math.cos(a) * s * 3.4, z = -Math.cos(a) * r + Math.sin(a) * s * 3.4; if (berge(x, z) > 12 && !(z > 20 && z < 62 && Math.abs(x) < 20) && !LIEUX.some(([, lx, lz, , , lr]) => Math.hypot(x - lx, z - lz) < lr)) arbres.push({ x, z, r, a, ry: r, s: 0.9 + hasard(i + r) * 0.4, g: arbres.length + 5000, qui: -1, etat: -1 }); }
  const copies = (n, m) => { const i = new THREE.InstancedMesh(geo(n), mat, m); i.frustumCulled = false; root.add(i); return i; };
  const series = Object.entries(L).map(([n, l]) => ({ l, m: copies(n, l.length) })); series.push({ l: arbres, m: copies('arbre', arbres.length) });
  const ruines = copies('ruine', tous.length); tous.forEach((b, i) => { b.rang = i; ruines.setMatrixAt(i, VIDE); });
  const lieux = LIEUX.map(([n, x, z, ry, s], i) => { const m = model(n); m.position.set(x, SOL, z); m.rotation.y = ry; m.scale.setScalar(s); root.add(m); return { m, x, z, ry, s, r: Math.hypot(x, z), a: Math.atan2(x, -z), g: 9000 + i * 13, qui: -1, etat: -1, lourd: true }; });
  for (const x of [-62, 26, 120]) { const m = model('pont'); m.position.set(x, SOL, seine(x)); root.add(m); }
  const bateaux = [-44, 70, 8].map((x, i) => { const m = model('bateau'); root.add(m); return { m, x, i }; });
  const ballons = [[-34, 8, -92, 1.5], [46, 14, -128, 1.8], [84, 3, -84, 1.3], [-92, 18, -140, 2]].map(([x, y, z, s], i) => { const m = model('montgolfiere'); m.scale.setScalar(s); root.add(m); return { m, x, y, z, i, r: Math.hypot(x, z), a: Math.atan2(x, -z), qui: -1 }; });

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), axe = V(), e = new THREE.Euler(), at = V(), ech = V(), brule = []; let plan = [], cle = '';
  let large = 1, haut = 1; // écrasement de l'immeuble en cours
  const pose = (b, tau, f, style = 'souffle') => { // tau : secondes depuis que le souffle a touché l'immeuble ; style : façon dont il disparaît
    large = haut = 1; at.set(b.x, SOL, b.z); q.setFromEuler(e.set(0, b.ry, 0)); if (tau < 0) return true; const z = hasard(b.g + 1);
    if (style === 'monte') { const y = 3 * tau + (5 + 6 * z) * tau * tau; at.y += y; at.x += Math.sin(tau * 2 + b.g) * 2; q.setFromEuler(e.set(tau * (z - 0.5) * 2, b.ry + tau, tau * (z - 0.4))); return y < 95; }
    if (style === 'enfonce') { at.y -= tau * tau * 9; q.setFromEuler(e.set((z - 0.5) * tau, b.ry, (z - 0.4) * tau)); return tau < 1.5; }
    if (style === 'tombe') { const a = Math.min(1, tau * 1.1) ** 2 * Math.PI / 2; at.y -= Math.max(0, tau - 1) * 6; q.premultiply(q2.setFromAxisAngle(axe.set(-Math.cos(b.a), 0, -Math.sin(b.a)), a)); return tau < 2.2; }
    if (style === 'aplati') { haut = 1 - 0.94 * borne(tau * 4); large = 1 + 0.35 * borne(tau * 4); return tau < 2; }
    if (style === 'danse') { const s = Math.abs(Math.sin(tau * 7 + b.g)); at.y += s * 6; haut = 0.8 + s * 0.45; large = 1.12 - s * 0.2; q.setFromEuler(e.set(0, b.ry + tau, Math.sin(tau * 7) * 0.15)); return tau < 3.2; }
    if (style === 'fusee') { const v = Math.max(0, tau - z * 0.7), y = 20 * v * v; at.y += y; at.x += Math.sin(tau * 40) * 0.15; return y < 115; }
    if (style === 'gonfle') { large = 1 + 0.9 * borne(tau * 1.2); haut = 1 + 0.5 * borne(tau * 1.2) + Math.sin(tau * 14) * 0.05; return tau < 1 + z * 0.6; }
    if (style === 'spirale') { const u = tau / (1.8 + z * 0.8), s = plan.at(-1), c = b.qui >= 0 ? plan[b.qui] : s, X = Math.sin(c.a) * 72, Z = -Math.cos(c.a) * 72, w = u * 5, r = 1 - u * u, dx = b.x - X, dz = b.z - Z; at.set(X + (dx * Math.cos(w) - dz * Math.sin(w)) * r, SOL + u * u * 44, Z + (dx * Math.sin(w) + dz * Math.cos(w)) * r); q.setFromEuler(e.set(tau * 3, b.ry, tau * 2)); large = haut = 1 - u * 0.5; return u < 1; }
    const p = 0.55 + 0.7 * f, h = z, vy = (9 + h * 20) * p, v = (10 + hasard(b.g + 2) * 22) * p, y = vy * tau - 11 * tau * tau; if (y < -9) return false;
    const w = (hasard(b.g + 3) - 0.5) * 9 * tau; at.set(b.x + Math.sin(b.a) * v * tau, SOL + y, b.z - Math.cos(b.a) * v * tau); q.setFromEuler(e.set(w, b.ry + w * 0.6, (hasard(b.g + 4) - 0.5) * 9 * tau)); return true;
  };
  return {
    sol, plan: () => plan,
    // Répartit les dégâts : à chaque prout son secteur de la ville, d'autant plus large et profond qu'il est puissant.
    prepare(ordre, styles = []) {
      const k = ordre.map((o) => o[2]).join() + styles.join() + ordre.length; if (k === cle) return; cle = k; const n = ordre.length;
      plan = ordre.map(([, , f], i) => ({ f, style: styles[i], a: i === n - 1 ? 0.12 : (n > 2 ? -1 + 2 * ((i * 0.618 + 0.18) % 1) : -0.7), l: 0.13 + 0.55 * f * f + 0.12 * f, r: 48 + 145 * f, p: 0.3 + 0.68 * f, n: 0, lieux: 0 }));
      for (const b of [...tous, ...arbres, ...lieux, ...ballons]) { b.qui = plan.findIndex((s, i) => s.f > 0.1 && Math.abs(Math.atan2(Math.sin(b.a - s.a), Math.cos(b.a - s.a))) < s.l && b.r < s.r && (b.lourd ? s.f > 0.5 : hasard(b.g + 7 * i || b.i) < s.p)); if (b.qui >= 0 && b.rang !== undefined) plan[b.qui].n++; if (b.qui >= 0 && b.lourd) plan[b.qui].lieux++; b.etat = -1; }
    },
    // faits : prouts déjà terminés ; cours et tau : celui qui souffle ; fin : secondes depuis le souffle de la kill cam, qui rase tout.
    // lim : jusqu'où va le souffle de la kill cam.
    maj(time, faits, cours, tau, fin, lim = 999) {
      brule.length = 0; const u = sol.material.uniforms.z.value;
      for (let i = 0; i < 8; i++) { const s = plan[i], w = !s || s.f < 0.1 ? 0 : i < faits ? 1 : i === cours && tau > 0 ? borne(tau / (s.r / (60 + 50 * s.f))) : 0; if (s) u[i].set(s.a, s.l, s.r, w * (0.45 + 0.55 * s.f)); else u[i].w = 0; } sol.material.uniforms.rk.value = fin > 0 ? Math.min(fin * 62, lim) : 0;
      const temps = (b) => (b.qui >= 0 && b.qui < faits ? 99 : b.qui >= 0 && b.qui === cours && fin <= 0 ? tau - b.r / (60 + 50 * plan[cours].f) : fin > 0 && b.r < lim ? fin - b.r / 62 : -1), fdt = (b) => (fin > 0 || b.qui !== cours ? 'souffle' : plan[cours]?.style), fdb = (b) => (b.qui >= 0 && b.qui <= cours ? plan[b.qui]?.f ?? 1 : 1);
      for (const { l, m } of series) {
        let change = false;
        for (let i = 0; i < l.length; i++) {
          const b = l[i], tb = temps(b), etat = tb < 0 ? 0 : tb > 8 ? 2 : 1; if (etat === b.etat && etat !== 1) { if (etat === 2 && b.rang !== undefined && b.g % 9 === 0) brule.push(b); continue; }
          change = true; b.etat = etat; const la = pose(b, tb, fdb(b), fdt(b)); m.setMatrixAt(i, la ? m4.compose(at, q, ech.set(b.s * large, b.s * (b.h || 1) * haut, b.s * large)) : VIDE);
          if (b.rang !== undefined) { ruines.setMatrixAt(b.rang, tb < 0 ? VIDE : m4.compose(at.set(b.x, SOL, b.z), q.setFromEuler(e.set(0, b.g, 0)), ech.setScalar(b.s * borne(tb * 3)))); ruines.instanceMatrix.needsUpdate = true; if (tb > 0.3 && b.g % 9 === 0) brule.push(b); }
        }
        if (change) m.instanceMatrix.needsUpdate = true;
      }
      for (const b of lieux) { const tb = temps(b), la = pose(b, tb, fdb(b) * 1.1, fdt(b)); b.m.visible = la; if (la) { b.m.position.copy(at); b.m.quaternion.copy(q); b.m.scale.set(b.s * large, b.s * haut, b.s * large); } }
      for (const b of ballons) { const tb = temps(b), la = tb < 5; b.m.visible = la; if (la) { const k = Math.max(0, tb); b.m.position.set(b.x + Math.sin(time * 0.13 + b.i) * 4 + Math.sin(b.a) * k * 45, b.y + Math.sin(time * 0.3 + b.i * 2) * 1.6 + k * 16, b.z - Math.cos(b.a) * k * 45); b.m.rotation.set(k * 5, time * 0.1 + b.i, k * 3); } }
      for (const b of bateaux) { const x = ((b.x + time * 1.6 + 130) % 260) - 130; b.m.position.set(x, SOL + 0.25 + Math.sin(time * 1.4 + b.i) * 0.12 + Math.max(0, fin - 1) * 30, seine(x)); b.m.rotation.set(Math.max(0, fin - 1) * 4, Math.atan(16 * 0.022 * Math.cos(x * 0.022 + 0.4)), Math.sin(time + b.i) * 0.03); b.m.visible = fin < 4; }
    },
    // Feux et fumées des quartiers touchés.
    feux(E, time, force = 1) {
      const c = [C('#ffe07a', 1.5), C('#ff9a35', 1.5), C('#ff5a2b', 1.4)]; let k = 0;
      for (const b of brule) { if (k++ > 60) break; for (let i = 0; i < 3; i++) { const u = (time * (0.9 + hasard(b.g + i) * 0.5) + i / 3) % 1; E.flamme(b.x + Math.sin(b.g + i * 2) * 1.6, SOL + 0.6 + u * 4, b.z + Math.cos(b.g + i * 2) * 1.6, (1 - u) * 1.35 * force, 1.6, c[Math.min(2, Math.floor(u * 3))]); } if (k < 42) for (let i = 0; i < 5; i++) { const u = (time * 0.16 + i / 5 + hasard(b.g)) % 1; E.boule(b.x + u * 5 + Math.sin(u * 7 + b.g), SOL + 3 + u * 19, b.z + Math.cos(u * 5 + b.g), (0.8 + u * 2.4) * Math.min(1, (1 - u) * 3) * force, CENDRE[(b.g + i) % 4]); } }
    },
  };
}
