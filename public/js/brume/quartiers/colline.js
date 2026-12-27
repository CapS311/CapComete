// La Colline aux étoiles : coupole, planétaire, fusée de l'apprenti, moutons, cerf-volant, étoiles filantes ; le télescope attrape une étoile.
import * as THREE from 'three';
import { ECLAT } from '../../geo.js';
import { makeComet } from '../../etoile.js';

const { PI, sin, cos, min, max, abs, floor } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, doux = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, angle = (a, b, k) => a + Math.atan2(sin(b - a), cos(b - a)) * k;

export function colline(ctx) {
  const { mobiles: M, poser, table: { ancres: A }, points, root } = ctx; if (!A.colline) return null;
  const [dome] = M.coupole, [manivelle] = M.manivelle_obs, [savant] = M.astronome, [apprenti] = M.apprenti, [fusee] = M.fusee, [gamin] = M.gamin, [gamine] = M.gamine, [hibou] = M.hibou, [dx, dy, dz] = A.colline[0], [ox, oy, oz] = A.oculaire[0];
  const bras = (g, nom, s = 1, h = 1.12) => [-1, 1].map((c) => poser(nom, c * 0.36 * s, h * s, 0, 0, s, g)), bSavant = bras(savant, 'bras_bleu'), bApp = bras(apprenti, 'bras_orange'), bGamin = bras(gamin, 'bras_rouge', 0.72), bGamine = bras(gamine, 'bras_vert', 0.72);
  // ---------- Coupole : volets, grand télescope et son tube coulissant ----------
  const volets = [poser('volet_g', 0, 0, 0, 0, 1, dome), poser('volet_d', 0, 0, 0, 0, 1, dome)], lunette = poser('lunette', 0, 0.45, 0, 0, 1, dome), tube = poser('lunette2', 0, 0, 0.2, 0, 1, lunette), tete = poser('tete_hibou', 0, 0.66, 0.02, 0, 1, hibou);
  const pose = { a: 0, e: 0.7, sorti: 0.35, ouvert: 1 }; // azimut, élévation, tube sorti, fente ouverte
  const regler = () => { dome.rotation.y = pose.a; lunette.rotation.x = -pose.e; tube.position.z = 0.1 + pose.sorti * 1.15; volets.forEach((v, i) => { v.position.x = (i ? 1 : -1) * 0.56 * pose.ouvert; }); };
  // ---------- Fusée ----------
  const voile = poser('parachute', 0, 2.75, 0, 0, 1, fusee), fu = fusee.userData; let nuage = 0;
  const fumee = (w, x, y, z, n, v = 1) => { for (let i = 0; i < n && w.parts.length < 300; i++) { const a = Math.random() * 6.28; w.parts.push({ p: V(x + cos(a) * 0.2, y, z + sin(a) * 0.2), v: V(cos(a) * 2.2 * v, Math.random() * 0.8, sin(a) * 2.2 * v), life: 0.8, c: new THREE.Color(['#ffffff', '#ffe0b0', '#d9d0f5'][i % 3]), g: -0.6, s: 1 + Math.random() }); } };
  // ---------- Cerf-volant et sa ficelle ----------
  const cerf = poser('cerf_volant', 0, 0, 0, 0, 1.5), noeuds = Array.from({ length: 5 }, () => poser('noeud_volant', 0, 0, 0, 0, 1.3)), geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(36), 3)), fil = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: '#fff8ea' })), traine = noeuds.map(() => V()); fil.frustumCulled = false; root.add(fil);
  // ---------- Étoiles filantes, étincelles du planétaire, vapeur de la météorite ----------
  const filantes = Array.from({ length: 3 }, (_, i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.13, 5.5, 8, 1, true).translate(0, 2.75, 0), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, ...ECLAT })); root.add(m); return { m, f: i * 4.3, d: 7 + i * 2.7 }; });
  points(Array.from({ length: 16 }, (_, i) => [V(54.6 + cos(i * 2.4) * 0.8, dy - 5.3, -26.4 + sin(i * 2.4) * 0.8), 0.5, i % 2 ? '#7ff5e0' : '#b8a5ff']), 'float k = fract(uT * .25 + s); float a = pow(1. - d, 2.) * sin(k * 3.14) * near; gl_FragColor = vec4(c * a * mix(.7, 1.5, uN), 1.);', { move: 'float k = fract(uT * .25 + seed); p += vec3(sin(uT + seed * 40.) * .3, k * 2.4, cos(uT * .8 + seed * 30.) * .3);' });
  for (const g of [...noeuds, manivelle, tete, ...bSavant, ...bApp, ...bGamin, ...bGamine]) g.traverse((o) => { o.castShadow = false; });
  const ronde = new THREE.CatmullRomCurve3(A.moutons.map((p) => V(...p)), true), q = V(), tg = V(); let scene = 0;

  const pas = (t, dt, nuit) => {
    const w = ctx.monde, r = ctx.monde?.look, loin = r ? Math.hypot(r.x - dx, r.z - dz) : 0;
    // coupole : elle cherche, s'arrête, observe
    if (!scene) { const u = t / 9, i = floor(u), k = doux(0, 0.42, u - i), P = (n) => [sin(n * 2.4) * 0.95, 0.62 + 0.3 * sin(n * 1.7), 0.35 + 0.4 * abs(sin(n * 3.1))], a = P(i), b = P(i + 1); pose.a = mix(a[0], b[0], k); pose.e = mix(a[1], b[1], k); pose.sorti = mix(a[2], b[2], doux(0.4, 0.6, u - i)); pose.ouvert = 1; manivelle.rotation.x = k * 12; } regler();
    // savant : il note, puis montre le ciel ; hibou : la tête tourne
    { const m = doux(0.1, 0.5, sin(t * 0.5)); savant.rotation.y = savant.userData.a + sin(t * 0.4) * 0.35; savant.position.y = savant.userData.y + abs(sin(t * 2.6)) * 0.04 * m; bSavant[1].rotation.set(mix(-1.0, -2.75, m) + sin(t * 5) * 0.08, 0, 0.15); bSavant[0].rotation.set(-1.0 + sin(t * 9) * 0.12 * (1 - m), 0, -0.2); savant.rotation.x = -0.12 * m; }
    { const k = floor(t / 2.7), c = doux(0, 0.12, t / 2.7 - k); tete.rotation.y = mix(sin(k * 5.3) * 1.5, sin((k + 1) * 5.3) * 1.5, c); hibou.scale.y = 1 + sin(t * 1.7) * 0.025; }
    M.planete1[0].rotation.y = t * 0.75; M.planete2[0].rotation.y = 1.7 + t * 0.48; M.planete3[0].rotation.y = 3.4 + t * 0.3; M.planete4[0].rotation.y = 5.1 + t * 0.2;
    // fusée : elle tremble, part, et revient sous son parachute
    { const u = t % 32, vib = doux(11, 12, u) * (u < 14.4 ? 1 : 0), mont = max(0, u - 14.4), vol = u > 14.4 && u < 29; let y = 0, x = 0, z = 0, rz = 0, visible = true, toile = 0;
      if (u > 14.4 && u < 18.6) y = mont * mont * 1.9; else if (u >= 18.6 && u < 20) visible = false; else if (u >= 20 && u < 29) { const k = (u - 20) / 9, m = 1 - k; y = 26 * m; x = sin(u * 1.3) * 1.6 * m; z = cos(u * 1.05) * 1.2 * m; rz = sin(u * 1.6) * 0.22 * min(1, m * 5); toile = doux(20, 20.6, u); } else if (u >= 29 && u < 30) toile = 1 - doux(29, 29.8, u);
      fusee.visible = visible; fusee.position.set(fu.x + x + sin(t * 61) * 0.03 * vib, fu.y + y, fu.z + z); fusee.rotation.set(0, fu.a + (u > 14.4 && u < 18.6 ? mont * 1.5 : 0), rz + sin(t * 47) * 0.025 * vib); const e = u > 29 && u < 29.5 ? sin((u - 29) * 2 * PI) * 0.12 : 0; fusee.scale.set(1 + e, 1 - e, 1 + e); voile.visible = toile > 0.01; voile.scale.set(toile, mix(0.35, 1, toile), toile);
      if (w && loin < 42 && (nuage -= dt) < 0) { nuage = 0.07; if (vib > 0.3) fumee(w, fu.x, fu.y + 0.2, fu.z, 2); else if (u > 14.4 && u < 17.6) fumee(w, fu.x, fu.y + y + 0.1, fu.z, 3, 0.35); }
      const joie = u > 14.2 && u < 19, peur = vib > 0; apprenti.position.y = apprenti.userData.y + (joie ? abs(sin(t * 8)) * 0.35 : 0); bApp.forEach((b, i) => b.rotation.set(joie ? -2.9 + sin(t * 14 + i * 2) * 0.25 : peur ? -2.2 : -0.5 + sin(t * 1.5 + i) * 0.25, 0, (i ? -1 : 1) * (peur ? 0.5 : 0.1))); apprenti.rotation.x = vol ? -0.22 : peur ? 0.12 : sin(t * 0.8) * 0.06; }
    // moutons : ils sautent la barrière l'un après l'autre
    M.mouton.forEach((g, i) => { const v = (t * 0.075 + i / 4) % 1; ronde.getPointAt(v, q); ronde.getTangentAt(v, tg); const d = Math.atan2(sin((v - 0.26) * 2 * PI), cos((v - 0.26) * 2 * PI)) / (2 * PI), s = abs(d) < 0.085 ? cos((d / 0.085) * PI / 2) : 0; g.position.set(q.x, q.y + s * 1.35 + (s ? 0 : abs(sin(t * 6 + i)) * 0.07), q.z); g.rotation.set(s ? (d * 7) : sin(t * 6 + i) * 0.05, Math.atan2(tg.x, tg.z), 0); });
    // enfants : l'un regarde le ciel, l'autre tient son cerf-volant
    { gamin.rotation.set(-0.18, gamin.userData.a + sin(t * 0.6) * 0.25, 0); bGamin[1].rotation.set(-2.6 + sin(t * 2.2) * 0.15, 0, 0.1); bGamin[0].rotation.set(-0.5, 0, -0.3);
      const u = gamine.userData, cx = u.x + 2.6 + sin(t * 0.55) * 2.6, cy = u.y + 7.4 + sin(t * 1.1) * 1.1, cz = u.z - 5 + cos(t * 0.43) * 1.2; cerf.position.set(cx, cy, cz); cerf.rotation.set(-0.35, 0, -cos(t * 0.55) * 0.5 + sin(t * 3) * 0.07); gamine.rotation.y = Math.atan2(cx - u.x, cz - u.z); gamine.position.y = u.y + abs(sin(t * 3.3)) * 0.05; bGamine.forEach((b, i) => b.rotation.set(-2.2 + sin(t * 3.3 + i) * 0.16, 0, (i ? -1 : 1) * 0.18));
      const a = V(sin(gamine.rotation.y) * 0.5 + u.x, u.y + 1.25, cos(gamine.rotation.y) * 0.5 + u.z), P = geo.attributes.position; for (let i = 0; i < 12; i++) { const k = i / 11; P.setXYZ(i, mix(a.x, cx, k), mix(a.y, cy, k) - sin(k * PI) * 0.7, mix(a.z, cz, k)); } P.needsUpdate = true;
      noeuds.forEach((g, i) => { const c = i ? traine[i - 1] : V(cx - sin(cerf.rotation.z) * -0.9, cy - 0.95, cz), o = traine[i]; const but = V(c.x + sin(t * 2.4 - i * 0.8) * 0.22 + 0.12, c.y - 0.42, c.z - 0.1); if (o.lengthSq() === 0) o.copy(but); o.lerp(but, min(1, dt * 7)); g.position.copy(o); g.rotation.z = sin(t * 3 - i) * 0.4; }); }
    for (const o of filantes) { const u = (t + o.f) % o.d, k = u / 1.1, n = floor((t + o.f) / o.d); o.m.visible = k < 1; if (k < 1) { const x0 = dx - 22 + abs(sin(n * 12.9 + o.f)) * 36, y0 = 27 + sin(n * 7.7) * 4; o.m.position.set(x0 + k * 13, y0 - k * 7, -52); o.m.rotation.z = 1.08; o.m.material.opacity = sin(k * PI) * mix(0.35, 0.95, nuit); } }
  };

  return {
    update: pas,
    lieux: {
      // L'achat au télescope : le joueur monte à l'oculaire, la coupole vire, le tube sort, un rayon accroche une étoile et la ramène.
      telescope({ joueur: p, at, monde: w, regie: R, duree: D }) {
        ctx.monde = w; const ici = at.clone(), la = V(ox, oy, oz), marche = V(dx, oy - 0.2, oz + 0.75), moi = scene = {}, pancartes = ctx.enseignes.groupe, C = V(35.2, 20.6, -26.5), centre = V(dx, dy + 0.45, dz), d = C.clone().sub(centre), A1 = Math.atan2(d.x, d.z), E1 = Math.atan2(d.y, Math.hypot(d.x, d.z)), a0 = pose.a, e0 = pose.e, s0 = pose.sorti, comete = makeComet(), tir = 2.75, prise = 3.05, bas = V(la.x, la.y + 3.3, la.z);
        comete.visible = pancartes.visible = false; w.scene.add(comete); const rayon = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.2, 1, 18, 1, true).translate(0, 0.5, 0).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: '#9ff0ff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, ...ECLAT })); root.add(rayon);
        const eclat = poser('etoile_or', C.x, C.y, C.z, 0, 0.01), lent = V(); eclat.traverse((o) => { o.castShadow = false; }); let trace = 0;
        const course = new THREE.CatmullRomCurve3([C, V(37, 20.6, -23), V(41.2, 16.2, -20), V(44, 11.6, -20.6), bas]);
        p.moves = [{ to: marche, dur: 0.45, hop: 1.4 }, { to: la, dur: 0.42, hop: 1.4 }, { from: la, to: la, dur: D - 1.9, hop: 0, cap: () => -2.8 }, { to: marche, dur: 0.42, hop: 1.4 }, { to: ici, dur: 0.45, hop: 1.4 }];
        return {
          reperes: [[0.02, () => R.sfx('hop')], [0.46, () => R.sfx('hop')], [0.95, () => R.sfx('charge')], [1.35, () => R.sfx('cran')], [1.6, () => R.sfx('cran')], [1.85, () => R.sfx('cran')], [2.1, () => R.sfx('scintille')], [tir, () => { R.sfx('rayon'); w.shake = 0.18; }], [prise, () => { R.sfx('choc'); w.burst(C.clone(), '#ffd23f', 40, 1.1); }], [prise + 0.2, () => R.sfx('file')], [4.35, () => { R.sfx('comet'); w.burst(bas.clone(), '#ffd23f', 34, 0.9); R.fait(p.pid, { sauts: [[0, 0.5, 0.9, 1]], fete: [0.1, 0.55] }); }]],
          pas(t, dt) {
            if (scene !== moi) return; const k = doux(0.95, 2.05, t); pose.a = angle(a0, A1, k); pose.e = mix(mix(e0, 0.5, doux(0.9, 1.2, t)), E1, doux(1.2, 2.1, t)); pose.sorti = mix(s0, 0, doux(0.9, 1.2, t)) + doux(1.9, 2.45, t) * 1.65 - (t > tir ? 0.45 * Math.exp(-(t - tir) * 5) : 0) - doux(4.4, 5, t) * 0.95; pose.ouvert = 1 - sin(doux(0.9, 1.7, t) * PI) * 0.9; manivelle.rotation.x += dt * 13 * (t > 0.95 && t < 2.1 ? 1 : 0); regler();
            dome.updateMatrixWorld(true); lent.set(0, 0, 1.95).applyMatrix4(tube.matrixWorld); const tire = doux(tir, prise, t), lache = doux(3.85, 4.15, t), v = doux(prise + 0.1, 4.35, t), pos = course.getPointAt(min(1, v));
            eclat.visible = t > 1.2 && t < prise + 0.05; eclat.scale.setScalar(0.01 + 2.5 * doux(1.2, 2.2, t) * (1 + sin(t * 12) * 0.18)); eclat.rotation.z = t * 1.5;
            comete.visible = t > prise && t < 5.35; if (comete.visible) { comete.position.copy(pos); if (t > 4.5) comete.position.y += 12 * doux(4.5, 5.35, t) ** 1.5; comete.rotation.y = t * 5; if ((trace -= dt) < 0 && w.parts.length < 330) { trace = 0.025; w.parts.push({ p: comete.position.clone(), v: V((Math.random() - 0.5) * 1.6, 0.4, (Math.random() - 0.5) * 1.6), life: 0.7, c: new THREE.Color(['#ffd23f', '#ff9ad0', '#9ff0ff'][floor(Math.random() * 3)]), g: 1.5, s: 0.8 }); } }
            rayon.visible = t > tir && lache < 1; if (rayon.visible) { const b = t < prise ? lent.clone().lerp(C, tire) : pos; rayon.position.copy(lent); rayon.lookAt(b); rayon.scale.set(1 + sin(t * 40) * 0.12, 1 + sin(t * 40) * 0.12, max(0.01, lent.distanceTo(b))); rayon.material.opacity = 0.75 * (1 - lache); }
          },
          fin() { w.scene.remove(comete); root.remove(rayon, eclat); rayon.geometry.dispose(); rayon.material.dispose(); if (scene === moi) { scene = 0; pancartes.visible = true; } if (p.moves.length) p.moves = [{ to: ici, dur: 0.4, hop: 1.5 }]; },
          oeil: (t) => { const k = doux(1.0, 2.3, t), f = doux(3.55, 4.4, t); return V(mix(mix(45.6, 49.2, k), 45.4, f), mix(mix(9.8, 9.6, k), 10.0, f), mix(mix(-13.2, -8.2, k), -12.2, f)); }, vise: (t) => { const k = doux(1.0, 2.3, t), f = doux(3.55, 4.4, t); return V(mix(mix(43.6, 41.2, k), 43.4, f), mix(mix(8.6, 14.6, k), 8.8, f), mix(-24.5, -23.8, f)); },
        };
      },
    },
  };
}
