// L'Étang aux vœux : grenouilles musiciennes, cygnes, canards, libellules, le Baron et sa barrière ; le puits aux vœux et le feu follet.
import * as THREE from 'three';
import { LUEUR, ETEINT } from '../paquet.js';
import { makeComet } from '../../etoile.js';

const { PI, sin, cos, min, max, abs, floor } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, doux = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, NAPPE = -0.42;

export function etang(ctx) {
  const { mobiles: M, poser, table: { ancres: A }, points, root } = ctx; if (!A.kiosque) return null;
  const [bassiste] = M.bassiste, [trompette] = M.trompettiste, [batteur] = M.batteur, [toit] = M.toit_puits, [seau] = M.seau, [manivelle] = M.manivelle, [baron] = M.grisou, [eclair] = M.eclair, [lisse] = M.lisse, [amarre] = M.pedalo, [couple] = M.pedalo_duo, [cane] = M.cane, [kx, ky, kz, ka] = A.kiosque[0], pads = A['etang-pads'], [px, py, pz] = A.puits[0];
  const tenu = (g, f) => { const u = g.userData; g.position.y = u.y + f; }, gouttes = (w, x, y, z, n, f = 1, c = '#8fe6ff') => { for (let i = 0; i < n && w.parts.length < 360; i++) { const a = Math.random() * 6.28, v = (0.6 + Math.random() * 1.3) * f; w.parts.push({ p: V(x + cos(a) * 0.3, y, z + sin(a) * 0.3), v: V(cos(a) * v, (3 + Math.random() * 2.4) * f, sin(a) * v), life: 0.6 + Math.random() * 0.3, c: new THREE.Color(i % 3 ? '#ffffff' : c), g: 11, s: 0.45 + Math.random() * 0.5 }); } };

  // ---------- Orchestre ----------
  const baguettes = [-1, 1].map((s) => poser('baguette', s * 0.3, 0.52, 0.12, 0, 1, batteur)), notes = Array.from({ length: 7 }, (_, i) => poser(i % 2 ? 'note2' : 'note', kx, ky, kz, 0, 0.8));
  // ---------- Ronds dans l'eau : sous les canards, les cygnes et les sauts ----------
  const anneau = new THREE.RingGeometry(0.86, 1, 40).rotateX(-PI / 2), ronds = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(anneau, new THREE.MeshBasicMaterial({ color: '#dffaff', transparent: true, opacity: 0, depthWrite: false })); m.position.y = NAPPE + 0.02; m.userData = { t: 9, r: 1 }; root.add(m); return m; }); let tour = 0;
  const rond = (x, z, r = 1) => { const m = ronds[tour++ % ronds.length]; m.position.x = x; m.position.z = z; m.userData = { t: 0, r }; };
  // ---------- Bêtes ----------
  const libs = Array.from({ length: 6 }, (_, i) => { const g = poser('libellule', 0, 0, 0, 0, 1.15); return { g, ailes: [1, -1].map((s) => { const p = new THREE.Group(); p.scale.x = s; p.position.y = 0.04; g.add(p); poser('aile_lib', 0, 0, 0, 0, 1, p); return p; }), p: pads[i % pads.length], f: i * 2.3 }; });
  const rainettes = [{ g: poser('rainette', 0, 0, 0, 0, 0.72), de: [5, 0, 1, 0], f: 0 }, { g: poser('rainette', 0, 0, 0, 0, 0.6), de: [3, 3], f: 2 }, { g: poser('rainette', 0, 0, 0, 0, 0.66), de: [4, 4], f: 3.4 }];
  const kois = [[2.6, 6.2], [-11.6, 8.0], [-0.2, 9.2]].map(([x, z], i) => ({ g: poser('koi', x, -5, z), x, z, d: 8 + i * 3.7, f: i * 3.1, k: 1 }));
  // Étincelles de vœux au-dessus du puits, brume basse sur l'eau
  points(Array.from({ length: 22 }, (_, i) => [V(px + cos(i * 2.4) * 0.75 * ((i * 0.618) % 1), py, pz + sin(i * 2.4) * 0.75 * ((i * 0.618) % 1)), 0.34, i % 3 ? '#ffd76a' : '#8ff5ff']), 'float k = fract(uT * .22 + s), e = max(0., 1. - abs(gl_PointCoord.x - .5) * abs(gl_PointCoord.y - .5) * 90.) * (1. - d); float a = max(e, pow(1. - d, 5.)) * sin(k * 3.14) * near; gl_FragColor = vec4(c * a * mix(1.1, .75, uN), 1.);', { move: 'float k = fract(uT * .22 + seed); p += vec3(sin(uT + seed * 40.) * .14, k * 1.7, cos(uT * .8 + seed * 30.) * .14);' });
  points(Array.from({ length: 12 }, (_, i) => [V(-16 + i * 1.9, NAPPE + 0.5, 3.6 + sin(i * 2.4) * 4.2), 4.6, '#ffffff']), 'float k = fract(uT * .03 + s); float a = smoothstep(1., .0, d) * mix(.07, .2, uN) * sin(k * 3.14); gl_FragColor = vec4(mix(vec3(1.), vec3(.5,.75,1.), uN), a);', { move: 'float k = fract(uT * .03 + seed); p += vec3((k - .5) * 6., 0., sin(seed * 40.));', mat: { blending: THREE.NormalBlending } });

  // Les toutes petites pièces ne portent pas d'ombre : on ne la verrait pas, et chacune coûte un dessin de plus.
  for (const g of [...notes, ...baguettes, ...M.voeu, ...kois.map((o) => o.g), ...libs.map((o) => o.g), ...M.caneton, manivelle, eclair]) g.traverse((o) => { o.castShadow = false; });

  let voeu = 0, bas = 0, eclat = 0, trace = 0; // voeu : le puits joue sa scène ; bas : barrière baissée (0 à 1)
  const pas = (t, dt) => {
    const w = ctx.monde, b = t * 2 * PI * 0.95; // une mesure par seconde environ
    // orchestre : chacun son geste, en rythme
    tenu(bassiste, abs(sin(b)) * 0.05); bassiste.rotation.set(0, bassiste.userData.a + sin(b / 2) * 0.16, sin(b / 2) * 0.07); const joue = doux(-0.2, 0.3, sin(t * 0.7)); trompette.rotation.set(-0.22 * joue + sin(b * 2) * 0.03 * joue, trompette.userData.a + sin(t * 0.9) * 0.2, 0); tenu(trompette, joue * abs(sin(b)) * 0.09); trompette.scale.setScalar(1.4 * (1 + sin(b * 2) * 0.02 * joue));
    batteur.rotation.z = sin(b / 2) * 0.05; baguettes.forEach((g, i) => { const s = i ? 1 : -1, c = max(0, sin(b * 2 + i * PI)); g.rotation.set(0.15 - c * 0.95, s * 0.25, 0); });
    notes.forEach((g, i) => { const k = (t * 0.17 + i / 7) % 1, a = i * 2.4 + t * 0.3; g.position.set(kx + sin(ka) * (1.6 + k * 1.6) + cos(a) * 0.5 * (1 + k), ky + 1.3 + k * 3.4, kz + cos(ka) * (1.6 + k * 1.6) + sin(a) * 0.4); g.rotation.set(0, 0, sin(t * 2.2 + i) * 0.3); g.scale.setScalar(0.85 * doux(0, 0.15, k) * (1 - doux(0.75, 1, k)) + 0.001); });
    // cygnes : l'un promène un couple, l'autre attend au ponton
    { const a = t * 0.16, x = 0.35 + cos(a) * 2.0, z = 7.55 + sin(a) * 0.95; couple.position.set(x, couple.userData.y + sin(t * 1.4) * 0.035, z); couple.rotation.set(sin(t * 1.1) * 0.03, -Math.atan2(cos(a) * 0.95, -sin(a) * 2.0), sin(t * 1.7) * 0.025); amarre.position.y = amarre.userData.y + sin(t * 1.2) * 0.04; amarre.rotation.set(sin(t * 0.9) * 0.04, amarre.userData.a + sin(t * 0.35) * 0.08, 0);
      // canards à la queue leu leu, autour du grand nénuphar
      [cane, ...M.caneton].forEach((g, i) => { const c = t * 0.3 - i * 0.42 - (i ? 0.12 : 0), k = -c; g.position.set(-15.45 + cos(k) * 1.8, NAPPE - 0.02 + sin(t * 3 + i * 1.7) * 0.025, 1.45 + sin(k) * 1.75); g.rotation.set(sin(t * 3 + i) * 0.05, Math.atan2(sin(k) * 1.8, -cos(k) * 1.75), sin(t * 5 + i * 2) * 0.07); });
      if ((trace -= dt) < 0) { trace = 0.7; rond(x, z, 1.5); rond(cane.position.x, cane.position.z, 0.8); } }
    for (const m of ronds) { const u = m.userData; u.t += dt / 1.5; const k = min(1, u.t); m.visible = k < 1; m.scale.setScalar(u.r * (0.25 + k * 0.9)); m.material.opacity = (1 - k) * 0.5; }
    // libellules : elles filent, s'arrêtent, repartent
    for (const o of libs) { const u = t * 0.4 + o.f, i = floor(u), k = doux(0, 0.35, u - i), P = (n) => V(o.p[0] + sin(n * 12.9 + o.f) * 1.9, NAPPE + 1.1 + sin(n * 7.7 + o.f) * 0.45, o.p[2] + cos(n * 9.1 + o.f) * 1.3), a = P(i), q = P(i + 1); o.g.position.lerpVectors(a, q, k); o.g.position.y += sin(t * 3 + o.f) * 0.06; o.g.rotation.set(0.25 * sin(k * PI), Math.atan2(q.x - a.x, q.z - a.z), 0); o.ailes.forEach((p, j) => { p.rotation.z = sin(t * 60 + j) * 0.35 * (j ? -1 : 1); }); }
    // rainettes : de nénuphar en nénuphar
    for (const o of rainettes) { const T = 4.6, u = t / T + o.f, i = floor(u), v = (u - i) * T, n = o.de.length, a = pads[o.de[i % n]], q = pads[o.de[(i + 1) % n]], k = min(1, max(0, (v - 3.5) / 0.75)), loin = Math.hypot(q[0] - a[0], q[2] - a[2]), h = loin > 0.1 ? 1.9 : 0.55, pre = doux(3.15, 3.45, v) - doux(3.5, 3.6, v), post = doux(4.24, 4.3, v) - doux(4.3, 4.6, v), gonfle = v < 3 ? max(0, sin(v * 4.2)) * 0.05 : 0; o.g.position.set(mix(a[0], q[0], k), a[1] + sin(k * PI) * h, mix(a[2], q[2], k)); o.g.rotation.set(-sin(k * 2 * PI) * 0.25, loin > 0.1 ? Math.atan2(q[0] - a[0], q[2] - a[2]) * doux(2.6, 3.2, v) * (1 - doux(4.3, 4.6, v)) : sin(t * 0.5 + o.f) * 0.5, 0); const s = o.s ??= o.g.userData.s, e = 1 - 0.24 * (pre + post); o.g.scale.set(s * (2 - e + gonfle), s * e, s * (2 - e + gonfle)); }
    // carpes
    for (const o of kois) { const u = (t + o.f) % o.d, k = u / 1.0; o.g.visible = k < 1; if (k < 1) { o.g.position.set(o.x + k * 1.6, NAPPE - 0.35 + sin(k * PI) * 1.45, o.z); o.g.rotation.set(0, 0, mix(1.1, -1.1, k)); if (o.k >= 1) { rond(o.x, o.z, 1.3); if (w) gouttes(w, o.x, NAPPE + 0.1, o.z, 7, 0.6); } } else if (o.k < 1) { rond(o.x + 1.6, o.z, 1.5); if (w) gouttes(w, o.x + 1.6, NAPPE + 0.1, o.z, 8, 0.65); } o.k = min(1, k); }
    // Baron : il suit des yeux ceux qui approchent, gonfle et gronde ; la barrière s'ouvre pour eux
    { let pres = null, d0 = 6.2; if (w && !w.arena) for (const p of w.people.values()) { const q = p.h.root.position, d = Math.hypot(q.x - 1.2, q.z - 3); if (d < d0) { d0 = d; pres = q; } } const vif = pres ? 1 : 0; eclat += (vif - eclat) * min(1, dt * 4); bas += ((pres ? 0 : 1) - bas) * min(1, dt * (pres ? 6 : 1.6)); lisse.rotation.x = mix(-1.42, 0, bas) + sin(t * 1.3) * 0.012;
      const u = baron.userData, vers = pres ? Math.atan2(pres.x - u.x, pres.z - u.z) : u.a + sin(t * 0.5) * 0.25, k = vers - baron.rotation.y; baron.rotation.y += Math.atan2(sin(k), cos(k)) * min(1, dt * 3); baron.rotation.z = sin(t * (2 + eclat * 9)) * (0.03 + eclat * 0.025); baron.position.y = u.y + 0.06 + sin(t * 1.6) * 0.07; const g = u.s * (1 + eclat * 0.1), r = sin(t * 2.1) * 0.02; baron.scale.set(g * (1 + r), g * (1 - r), g * (1 + r)); eclair.position.y = eclair.userData.y + sin(t * 2) * 0.12; eclair.rotation.set(0, sin(t * 1.1) * 0.5, sin(t * 3) * 0.12); eclair.scale.setScalar(eclair.userData.s * (1 + eclat * 0.3 * abs(sin(t * 9)))); }
    // puits et vœux pendus au saule
    if (!voeu) { seau.rotation.z = sin(t * 1.4) * 0.07; manivelle.rotation.x = sin(t * 0.7) * 0.12; }
    M.voeu.forEach((g, i) => { g.rotation.z = sin(t * 1.7 + i * 1.3) * 0.2; g.rotation.y = g.userData.a + sin(t * 0.9 + i * 2.1) * 0.7; });
  };

  return {
    update: pas,
    lieux: {
      // Le vœu : la pièce tombe, le puits réfléchit… puis le roi grenouille la garde, ou l’étoile jaillit et le toit saute.
      puits({ joueur: p, at, monde: w, regie: R, gagne, duree: D }) {
        ctx.monde = w; const ici = at.clone(), la = V(px - 2.55, 0.32, pz + 0.55), cap = () => Math.atan2(px - la.x, pz - la.z), roi = poser('roi_grenouille', px, -4, pz, 0, 1.15), moi = voeu = {}, pancartes = ctx.enseignes.groupe, O = V(px, py, pz); roi.visible = pancartes.visible = false;
        const lueur = new THREE.Mesh(new THREE.CircleGeometry(1.06, 32).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#8ff5ff', transparent: true, opacity: 0, depthWrite: false })); lueur.position.set(px, py + 0.03, pz); root.add(lueur);
        const colonne = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 0.95, 16, 32, 1, true).translate(0, 8, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, ...LUEUR, uniforms: { k: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 v; uniform float k, t; void main(){ float r = .65 + .35 * sin(v.x * 50. + sin(v.y * 9. - t * 7.) * 2.); gl_FragColor = vec4(vec3(1., .78, .32) * r * (1. - v.y) * k * .8, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n' + ETEINT + '}' })); colonne.position.copy(O); colonne.visible = false; root.add(colonne);
        const piece = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 22).rotateX(PI / 2), new THREE.MeshStandardMaterial({ color: '#ffc62e', emissive: '#c47a00', emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.2 })); piece.castShadow = true; piece.visible = false; w.scene.add(piece);
        const etoile = gagne ? makeComet() : null; if (etoile) { etoile.visible = false; w.scene.add(etoile); } const S = 2.75; let mousse = 0;
        p.moves = [{ to: la, dur: 0.55, hop: 1.4 }, { from: la, to: la, dur: D - 1.35, hop: 0, cap }, { to: ici, dur: 0.5, hop: 1.4 }];
        return {
          reperes: [[0.02, () => R.sfx('hop')], [0.75, () => { R.sfx('souffle'); R.fait(p.pid, { sauts: [[0, 0.45, 0.5, 0]] }); }], [1.62, () => { R.sfx('goutte'); R.sfx('coin'); gouttes(w, px, py + 0.2, pz, 12, 0.7); }], [1.95, () => R.sfx('charge')], [2.35, () => R.sfx('charge')],
            [S, () => { w.shake = gagne ? 0.45 : 0.12; gouttes(w, px, py + 0.3, pz, gagne ? 34 : 24, gagne ? 1.5 : 1.1); if (gagne) { R.sfx('comet'); R.sfx('gerbe'); w.burst(V(px, py + 2, pz), '#ffd23f', 46, 1.1); R.fait(p.pid, { sauts: [[0.1, 0.55, 1.1, 0], [0.8, 0.55, 1.1, 1]], fete: [0.2, 2] }); } else { R.sfx('plouf'); R.sfx('trombone'); } }],
            ...(gagne ? [[S + 0.45, () => R.sfx('scintille')], [S + 1.35, () => { R.sfx('choc'); w.shake = 0.3; w.burst(V(px, 3.6, pz), '#fff3c4', 16, 0.6); }]] : [[S + 0.62, () => R.sfx('pose2')], [S + 1.05, () => R.sfx('sac')], [S + 1.95, () => { R.sfx('plouf'); gouttes(w, px, py + 0.3, pz, 16, 0.9); }]])],
          pas(t, dt) {
            const c = (t - 0.95) / 0.67; piece.visible = c > 0 && c < 1; if (piece.visible) { piece.position.set(mix(la.x + 0.45, px, c), mix(1.9, py, c) + sin(c * PI) * 1.5, mix(la.z, pz + 0.1, c)); piece.rotation.set(t * 13, t * 4, 0); }
            const attente = doux(1.7, 2.7, t), tremble = attente * (t < S ? 1 : 0); lueur.material.opacity = (0.25 + 0.75 * abs(sin(t * 9))) * attente * (1 - doux(S + 1.2, S + 2, t)) * 0.85; lueur.material.color.set(gagne || t < 2.3 ? '#fff0a8' : '#8ff5ff'); toit.position.x = toit.userData.x + sin(t * 47) * 0.05 * tremble; toit.rotation.z = sin(t * 39) * 0.035 * tremble; seau.rotation.z = sin(t * 15) * 0.3 * tremble; manivelle.rotation.x += dt * 14 * tremble; if (tremble > 0.1 && (mousse -= dt) < 0) { mousse = 0.09; gouttes(w, px, py + 0.1, pz, 2, 0.45); }
            const k = (t - S) / 1.35;
            if (gagne) { // le toit saute comme un couvercle, l’étoile file vers le ciel
              if (k > 0) { const h = k < 1 ? sin(k * PI) * 4.6 : abs(sin((k - 1) * 9)) * 0.28 * max(0, 1 - (k - 1) * 2.2); toit.position.y = toit.userData.y + h; toit.rotation.y = k < 1 ? doux(0, 1, k) * PI * 2 : 0; toit.rotation.z = k < 1 ? sin(k * PI) * 0.35 : 0; toit.position.x = toit.userData.x + (k < 1 ? sin(k * PI) * 1.5 : 0); }
              colonne.visible = k > 0; colonne.material.uniforms.k.value = doux(0, 0.12, k) * (1 - doux(1.0, 1.7, k)); colonne.material.uniforms.t.value = t; const m = (t - S - 0.05) / 2.1; etoile.visible = m > 0 && m < 1; if (etoile.visible) { const r = 0.9 * sin(min(1, m * 1.5) * PI); etoile.position.set(px + cos(t * 7) * r, py + 0.6 + mix(0, 2.6, doux(0, 0.45, m)) + 13 * doux(0.45, 1, m) ** 1.6, pz + 0.5 + sin(t * 7) * r); etoile.rotation.y = t * 5; if (w.parts.length < 330) w.parts.push({ p: etoile.position.clone(), v: V((Math.random() - 0.5) * 2, -1, (Math.random() - 0.5) * 2), life: 0.6, c: new THREE.Color(Math.random() < 0.5 ? '#ffd23f' : '#ff9ad0'), g: 2, s: 0.7 }); }
            } else { // il surgit, se pose sur la margelle, garde la pièce, replonge
              const u = t - S; roi.visible = u > 0 && u < 2.3; if (roi.visible) { const a = min(1, u / 0.62), b = min(1, max(0, (u - 1.62) / 0.5)), bx = px - 0.35, bz = pz + 1.2; roi.position.set(mix(mix(px, bx, a), px, b), mix(mix(py - 0.9, 1.42, a) + sin(a * PI) * 0.45, py - 1.0, b) + sin(b * PI) * 0.5, mix(mix(pz + 0.35, bz, sin(a * PI / 2)), pz + 0.3, b * b)); roi.rotation.set(b * 1.1, (1 - a) * 6.28 - 0.35, u > 0.62 && b === 0 ? sin(t * 11) * 0.09 : 0); const e = 1 + (u > 0.62 && b === 0 ? sin((u - 0.62) * 12) * 0.16 * max(0, 1 - (u - 0.62) * 1.6) : 0); roi.scale.set(1.15 * (2 - e), 1.15 * e, 1.15 * (2 - e)); }
            }
          },
          fin() { for (const o of [roi, lueur, colonne]) root.remove(o); for (const o of [lueur, colonne]) { o.geometry.dispose(); o.material.dispose(); } w.scene.remove(piece); if (etoile) w.scene.remove(etoile); if (voeu !== moi) return; voeu = 0; pancartes.visible = true; toit.position.set(toit.userData.x, toit.userData.y, toit.userData.z); toit.rotation.set(0, 0, 0); if (p.moves.length) p.moves = [{ to: ici, dur: 0.3, hop: 1 }]; },
          oeil: (t) => { const k = doux(S - 0.1, S + 0.5, t) * (gagne ? 1 : 0); return V(mix(-3.5, -3.9, k), mix(4.1, 3.4, k), mix(20.2, 22.2, k) - doux(1.3, 2.7, t) * (gagne ? 1.4 : 2.0)); }, vise: (t) => V(px - 0.95 + doux(1.2, 2, t) * 0.4, gagne ? mix(2.0, 4.8, doux(S, S + 0.8, t) - doux(S + 1.4, D - 0.4, t) * 0.7) : 1.95, pz),
        };
      },
      // Le feu follet : douze lueurs sortent de l'eau, tournent autour du joueur et le soulèvent ; le vol qui suit part de là-haut.
      feufollet({ joueur: p, at, monde: w, regie: R, duree: D }) {
        ctx.monde = w; const ici = at.clone(), haut = V(ici.x, ici.y + 3.1, ici.z), n = 12, forme = new THREE.LatheGeometry([[0.001, -0.3], [0.17, -0.25], [0.27, -0.08], [0.25, 0.1], [0.14, 0.34], [0.05, 0.56], [0.001, 0.64]].map((q) => new THREE.Vector2(...q)), 18), feux = Array.from({ length: n }, (_, i) => { const g = new THREE.Group(), m = new THREE.Mesh(forme, new THREE.MeshBasicMaterial({ color: ['#7ff5e0', '#a5ffd8', '#8fd6ff'][i % 3] })); g.add(m); for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: '#234a6a' })); o.position.set(s * 0.09, 0.03, 0.25); g.add(o); } const h = new THREE.Sprite(new THREE.SpriteMaterial({ color: '#38e0c4', map: ctx.halo ??= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); h.scale.setScalar(1.9); g.add(h); root.add(g); g.visible = false; return g; });
        p.moves = [{ from: ici, to: ici, dur: 1.45, hop: 0, cap: () => 0 }, { to: haut, dur: 1.3, hop: 0, cap: () => 0, spin: true }, { from: haut, to: haut, dur: 3, hop: 0, cap: () => 0, spin: true }]; let sil = 0;
        return {
          reperes: [[0.05, () => R.sfx('scintille')], [0.5, () => R.sfx('goutte')], [0.8, () => R.sfx('goutte')], [1.1, () => { R.sfx('souffle'); R.fait(p.pid, { sauts: [[0, 0.32, 0.5, 0]] }); }], [1.5, () => R.sfx('warp')], [2.4, () => R.sfx('scintille')], [D - 0.45, () => { w.burst(haut.clone().setY(haut.y + 1), '#7ff5e0', 40, 0.9); R.sfx('dissipe'); }]],
          pas(t, dt) {
            feux.forEach((g, i) => { const d = i * 0.055, k = doux(0.05 + d, 1.25 + d, t), a = i / n * 2 * PI + t * mix(0.5, 5.2, doux(0.6, 2.2, t)), r = mix(6.2, 1.25, k) + 2.6 * doux(D - 0.5, D, t), m = doux(1.45, 2.75, t), y = mix(NAPPE - 0.5, ici.y + 0.5 + (i % 4) * 0.55, k) + m * 3.1 + sin(t * 6 + i) * 0.14 + sin(k * PI) * 1.2; g.visible = t > d; g.position.set(ici.x + cos(a) * r, y, ici.z + sin(a) * r); g.rotation.y = -a + (k < 1 ? -PI / 2 : PI); const s = 1.15 * doux(0.02 + d, 0.35 + d, t) * (1 - doux(D - 0.3, D, t)); g.scale.set(s, s * (1 + sin(t * 9 + i) * 0.1), s); });
            if ((sil -= dt) < 0 && t > 1.2 && w.parts.length < 330) { sil = 0.05; const a = t * 9; w.parts.push({ p: V(ici.x + cos(a), ici.y + 0.2 + 3 * doux(1.45, 2.75, t), ici.z + sin(a)), v: V(0, 1.6, 0), life: 0.8, c: new THREE.Color('#a5ffe8'), g: -1, s: 0.7 }); }
          },
          fin() { for (const g of feux) { root.remove(g); g.children.forEach((c) => c.material.dispose()); } forme.dispose(); if (p.moves.length && p.moves[0].spin && !p.moves[0].boom) p.moves = [{ from: haut, to: haut, dur: 0.6, hop: 0, cap: () => 0 }]; },
          oeil: (t) => V(ici.x + 2.2 - t * 0.5, ici.y + 4.2 + doux(1.4, 2.8, t) * 1.2, ici.z + 10.4), vise: (t) => V(ici.x, ici.y + 1.3 + doux(1.4, 2.8, t) * 2.4, ici.z),
        };
      },
    },
  };
}
