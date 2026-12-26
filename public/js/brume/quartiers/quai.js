// Le Quai des brumes : chalutiers, grue, pêcheur, docker, criée, chantier, mouettes ; la traversée en barque et la pêche miraculeuse.
import * as THREE from 'three';

const { PI, sin, cos, min, max, abs } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, doux = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, angle = (a, b, k) => a + Math.atan2(sin(b - a), cos(b - a)) * k;

export function quai(ctx) {
  const { mobiles: M, poser, table: { ancres: A, eau: EAU }, points, rand, root } = ctx; if (!A['quai-gens']) return null;
  const bateaux = [...M.chalutier_rouge, ...M.chalutier_vert], [canot] = M.canot, [grue] = M.grue_quai, base = { x: canot.position.x, y: canot.position.y, z: canot.position.z, a: canot.rotation.y }, blanc = { mat: { blending: THREE.NormalBlending } };
  // Fil tendu entre deux points : ligne de pêche
  const fil = () => { const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(39), 3)), l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#fff8ea' })); l.frustumCulled = false; root.add(l); return (a, b, mou) => { l.visible = !!a; if (!a) return; const P = g.attributes.position; for (let i = 0; i < 13; i++) { const k = i / 12; P.setXYZ(i, mix(a.x, b.x, k), mix(a.y, b.y, k) - sin(k * PI) * mou, mix(a.z, b.z, k)); } P.needsUpdate = true; }; };

  // ---------- Habitants ----------
  const gens = [['poissonnier', 'bras_bleu'], ['loup_de_mer', 'bras_jaune'], ['charpentier', 'bras_violet'], ['docker', 'bras_orange']].map(([n, b], i) => { const [x, y, z, a] = A['quai-gens'][i], g = poser(n, x, y, z, a, 0.92); return { g, a, bras: [-1, 1].map((s) => poser(b, s * 0.36, 1.12, 0, 0, 1, g)) }; }), [marchand, pecheur, charpentier, docker] = gens;
  const vente = poser('poisson_bleu', 0, -0.62, 0.2, 0, 0.8, marchand.bras[1]), marteau = poser('marteau', 0, -0.55, 0.15, 0, 1, charpentier.bras[1]), charge = poser('caisse_docker', 0, 0.75, 0.62, 0, 1, docker.g), route = A['quai-docker'].map((p) => V(...p));
  // Le vieux pêcheur et sa ligne : de temps en temps, un poisson mord
  const canne = poser('canne', 0, 1.0, 0.35, 0, 1, pecheur.g), bout = V(), flot = poser('flotteur'), ligne = fil(), prise = poser('poisson_bleu', 0, 0, 0, 0, 0.8), fx = pecheur.g.position.x + 0.1, fz = pecheur.g.position.z + 3.2;
  // Le passeur et ses rames
  const passeur = poser('passeur', -0.55, 0.42, 0, PI / 2, 0.9, canot), brasP = [-1, 1].map((s) => poser('bras_blanc', s * 0.36, 1.12, 0, 0, 1, passeur)), rames = [1, -1].map((s) => { const g = new THREE.Group(); g.position.set(0.65, 1.02, s * 0.82); if (s < 0) g.rotation.y = PI; canot.add(g); return poser('rame', 0, 0, 0, 0, 1, g); });

  // ---------- Grue : un colis passe du chalutier au quai ----------
  const corde = poser('corde', 0, 4.0, 4.25, 0, 1, grue), colis = poser('colis_grue', 0, 2, 4.25, 0, 1, grue);
  // ---------- Palan de l'entrepôt ----------
  const [tx, ty, tz] = A['quai-treuil'][0], corde2 = poser('corde', tx, ty, tz), sac = poser('sac_grue', tx, 1.6, tz);
  // ---------- Bêtes ----------
  const [chat] = M.chat_gris, queue = poser('queue_chat', 0, 0.12, -0.25, 0, 1, chat), vols = Array.from({ length: 6 }, (_, i) => { const g = poser('mouette', 0, 0, 0, 0, 1.25); return { g, ailes: [1, -1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.1, 0.06, 0); if (s < 0) p.scale.x = -1; g.add(p); poser('aile_mouette', 0, 0, 0, 0, 1, p); return p; }), ...(i < 4 ? { cx: 2 + i * 6, cz: 61 + (i % 2) * 4, r: 7 + i * 1.6, h: 5 + i * 0.9 } : { cx: 11, cz: 26, r: 4 + i, h: 7.6 + (i % 2) * 1.2 }), v: (0.32 + i * 0.03) * (i % 2 ? 1 : -1), f: i * 1.9 }; });
  const crabes = [[-6.4, 37.6], [-11.2, 35.6], [30.6, 30.4]].map(([x, z]) => ({ g: poser('crabe', x, 0, z, 0, 0.8), x, z, y: null })), sauteurs = [[-6, 46.5], [27, 45], [6, 53]].map(([x, z], i) => ({ g: poser('poisson_bleu', x, -5, z), x, z, d: 7 + i * 3.1, f: i * 2.7 }));
  // Écume au pied des pieux, brume du matin sur l'eau
  points(Array.from({ length: 16 }, () => [V(-10 + rand() * 38, EAU + 0.7, 46 + rand() * 9), 5.5, '#ffffff']), 'float k = fract(uT * .035 + s); float a = smoothstep(1., .0, d) * .16 * sin(k * 3.14); gl_FragColor = vec4(mix(vec3(1.), vec3(.55,.62,1.), uN), a);', { move: 'float k = fract(uT * .035 + seed); p += vec3((k - .5) * 9., sin(k * 3.14) * .5, sin(seed * 40.) * 1.5);', ...blanc });
  const gerbes = []; // éclaboussures demandées par les scènes et les poissons
  const eclabousse = (w, x, z, n = 14, f = 1) => { for (let i = 0; i < n && w.parts.length < 360; i++) { const a = Math.random() * 6.28, v = (0.8 + Math.random() * 1.6) * f; w.parts.push({ p: V(x + cos(a) * 0.3, EAU + 0.1, z + sin(a) * 0.3), v: V(cos(a) * v, (3 + Math.random() * 2.6) * f, sin(a) * v), life: 0.6 + Math.random() * 0.3, c: new THREE.Color(i % 3 ? '#ffffff' : '#8fe6ff'), g: 11, s: 0.5 + Math.random() * 0.5 }); } };

  let voyage = null; // position imposée de la barque pendant la traversée
  const nage = (o, t, f, a = 0.07) => { const u = o.userData; o.position.y = u.y + sin(t * 1.1 + f) * a; o.rotation.set(sin(t * 0.9 + f) * 0.03, u.a + sin(t * 0.4 + f) * 0.015, sin(t * 0.75 + f * 2) * 0.022); };
  const pas = (t, dt) => {
    bateaux.forEach((o, i) => nage(o, t, i * 2.3)); M.bouee_mer.forEach((o, i) => { nage(o, t, i * 1.7, 0.12); o.rotation.z *= 5; o.rotation.x *= 4; });
    // barque du passeur : elle attend, ou suit la traversée
    if (voyage) { canot.position.copy(voyage.p); canot.rotation.set(0, voyage.a, voyage.tangue); } else { canot.position.set(base.x, base.y + sin(t * 1.3) * 0.06, base.z); canot.rotation.set(sin(t * 0.9) * 0.035, base.a, sin(t * 1.1) * 0.02); }
    { const f = voyage ? voyage.coup : t * 0.9, k = voyage ? 1 : 0.18; rames.forEach((o, i) => { const s = i ? -1 : 1; o.rotation.set(0.42 + sin(f) * 0.24 * k, cos(f) * 0.6 * k * s, 0); }); brasP.forEach((b) => b.rotation.set(-1.15 + cos(f) * 0.45 * k, 0, 0)); passeur.rotation.x = voyage ? cos(f) * 0.16 : 0; if (!voyage) brasP[1].rotation.set(-2.6 + sin(t * 5) * 0.12, 0, 0.3 + sin(t * 5) * 0.28); }
    // grue : prend au bateau, pose sur le quai
    { const k = (t * 0.05) % 1, quai = doux(0.2, 0.4, k) - doux(0.78, 0.97, k), l = 3.0 - 1.9 * (doux(0.08, 0.2, k) - doux(0.42, 0.52, k)) - 1.9 * (doux(0.62, 0.74, k) - doux(0.97, 1, k)) * 1, L = max(0.9, l); grue.rotation.y = 0.12 - 2.05 * quai + sin(t * 1.9) * 0.012; corde.scale.y = L; colis.position.y = 4.0 - L; colis.rotation.set(0, 0.4 * quai, sin(t * 2.1) * 0.05); colis.visible = k < 0.56; }
    { const k = (t * 0.07 + 0.3) % 1, y = k < 0.42 ? mix(1.75, ty - 1.2, doux(0.02, 0.42, k)) : k < 0.5 ? ty - 1.2 : mix(ty - 1.2, 1.75, doux(0.6, 0.95, k)), b = sin(t * 1.8) * 0.04; sac.visible = k < 0.46; sac.position.set(tx + b, y, tz); sac.rotation.z = b; corde2.scale.set(1, ty - y, 1); }
    // marchand : il vante son poisson
    { const s = sin(t * 3.1), cri = doux(0.1, 0.5, sin(t * 0.45)); marchand.g.position.y = marchand.g.userData.y + abs(s) * 0.05 * (0.4 + cri); marchand.g.rotation.y = sin(t * 0.7) * 0.4; marchand.bras[1].rotation.set(mix(-1.1, -2.7, cri) + s * 0.12 * cri, 0, 0.2); marchand.bras[0].rotation.set(-0.6 - 0.8 * cri, 0, -0.35 - sin(t * 6) * 0.15 * cri); vente.rotation.set(0, PI / 2, sin(t * 7) * 0.25 * cri); }
    // charpentier : trois coups de marteau, une pause
    { const u = (t * 1.15) % 4, c = u < 3 ? (u % 1) : 0.2, k = c < 0.6 ? doux(0, 0.6, c) : 1 - doux(0.6, 0.72, c); charpentier.bras[1].rotation.set(-0.9 - 1.3 * k, 0, 0.1); charpentier.bras[0].rotation.set(-1.0, 0, -0.1); charpentier.g.rotation.x = 0.1 - 0.08 * k; marteau.rotation.x = -0.4 - 0.5 * k; }
    // docker : il porte une cagette d'un bout à l'autre du quai, et revient les mains vides
    { const T = 15, u = t % T, aller = u < T / 2, v = (u % (T / 2)) / (T / 2), k = doux(0.12, 0.88, v), [p, q] = aller ? route : [route[1], route[0]], g = docker.g, marche = v > 0.12 && v < 0.88; g.position.lerpVectors(p, q, k); if (marche) g.position.y += abs(sin(t * 7)) * 0.09; g.rotation.y = angle(g.rotation.y, marche ? Math.atan2(q.x - p.x, q.z - p.z) : aller === v < 0.5 ? 0.9 : -0.9, min(1, dt * 7)); g.rotation.z = marche ? sin(t * 7) * 0.05 : 0; charge.visible = aller ? v > 0.08 : v < 0.08; docker.bras.forEach((b, i) => b.rotation.set(charge.visible ? -1.15 : sin(t * 7 + i * PI) * 0.6 * marche, 0, 0)); }
    // pêcheur : 16 s par prise
    { const u = t % 16, mord = u > 11 && u < 12.6, sort = u >= 12.6 && u < 14.2, k = (u - 12.6) / 1.6, tire = mord ? 0.12 * sin(t * 22) : sort ? 0.55 * sin(min(1, k * 1.4) * PI) : 0; canne.rotation.x = -0.35 - tire; pecheur.g.rotation.x = -tire * 0.25; pecheur.bras.forEach((b, i) => b.rotation.set(-1.2 - tire * 0.6, 0, i ? -0.3 : 0.3)); canne.updateWorldMatrix(true, false); bout.set(0, 1.75, 1.85).applyMatrix4(canne.matrixWorld); const y = EAU + 0.06 + sin(t * 2) * 0.03 - (mord ? 0.12 + 0.1 * sin(t * 17) : 0);
      if (sort) { prise.visible = true; prise.position.set(mix(fx, pecheur.g.position.x + 1.1, k), mix(EAU, 0.5, k) + sin(k * PI) * 2.6, mix(fz, pecheur.g.position.z - 0.5, k)); prise.rotation.set(0, t * 5, sin(t * 20) * 0.6); flot.position.copy(prise.position).y += 0.35; } else { prise.visible = false; flot.position.set(fx, y, fz); } ligne(bout, flot.position, sort || mord ? 0.05 : 0.45); }
    // chat, mouettes, crabes, poissons
    chat.scale.y = 1 + sin(t * 1.8) * 0.03; chat.rotation.y = chat.userData.a + sin(t * 0.5) * 0.5 * doux(0, 0.4, sin(t * 0.33)); queue.rotation.set(0, sin(t * 1.6) * 0.6, 0);
    for (const o of vols) { const a = t * o.v + o.f, plane = doux(-0.2, 0.5, sin(t * 0.6 + o.f * 2)), b = sin(t * 8.5 + o.f) * 0.75 * (1 - plane * 0.85); o.g.position.set(o.cx + cos(a) * o.r, o.h + sin(t * 0.8 + o.f) * 0.7, o.cz + sin(a) * o.r * 0.6); o.g.rotation.set(0, Math.atan2(-sin(a) * o.v, cos(a) * 0.6 * o.v), -0.28 * Math.sign(o.v)); o.ailes[0].rotation.z = b + 0.1; o.ailes[1].rotation.z = -b - 0.1; }
    M.mouette_posee.forEach((o, i) => { const s = sin(t * 0.6 + i * 2.1); o.rotation.y = o.userData.a + (s > 0.3 ? 0.7 : s < -0.5 ? -0.6 : 0) * doux(0, 0.2, abs(s) - 0.3); o.position.y = o.userData.y + max(0, sin(t * 0.9 + i * 1.7) - 0.94) * 5; });
    for (const o of crabes) { o.y ??= sable(o.x, o.z); const k = sin(t * 0.5 + o.x), v = cos(t * 0.5 + o.x); o.g.position.set(o.x + k * 1.0, o.y + abs(sin(t * 13)) * 0.04 * min(1, abs(v) * 2), o.z); o.g.rotation.z = sin(t * 13) * 0.08 * abs(v); }
    for (const o of sauteurs) { const u = (t + o.f) % o.d, k = u / 1.1; o.g.visible = k < 1; if (k < 1) { o.g.position.set(o.x + k * 2.2, EAU - 0.35 + sin(k * PI) * 1.7, o.z); o.g.rotation.set(0, 0, mix(1.1, -1.1, k)); if (ctx.monde && (o.k ?? 1) > k) eclabousse(ctx.monde, o.x, o.z, 8, 0.7); } else if ((o.k ?? 1) < 1 && ctx.monde) eclabousse(ctx.monde, o.x + 2.2, o.z, 9, 0.7); o.k = min(1, k); }
  };
  // hauteur du sable : relevée une fois sur le décor
  const ray = new THREE.Raycaster(), sable = (x, z) => { ray.set(V(x, 6, z), V(0, -1, 0)); let y = -0.1; const L = []; root.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.geometry.boundingSphere && o.matrixAutoUpdate === false) L.push(o); }); const h = ray.intersectObjects(L, false)[0]; if (h) y = h.point.y; return y; };

  return {
    update(t, dt) { pas(t, dt); },
    lieux: {
      // La traversée : ponton, barque, tour de l'île par la mer, puis le ponton du bois.
      barque({ joueur: p, node, monde: w, regie: R, duree: D }) {
        ctx.monde = w; const n = ctx.nodes[node], [px, py, pz] = A.ponton[0], [E, F] = A.accoste, T0 = 1.5, T1 = 6.7, siege = V(), arrivee = V(n.x, n.y + w.lift(0), n.z);
        const route = new THREE.CatmullRomCurve3([[base.x, base.z], [-0.4, 52.5], [-14, 51.5], [-33, 45], [-49, 35.5], [-57, 18], [-60.5, 0], [-63, -14], [-59, -25.5], [E[0], E[2]]].map(([x, z]) => V(x, base.y, z)), false, 'centripetal'), q = V(), tg = V(), assis = () => voyage ? Math.atan2(tg.x, tg.z) : 0; const moi = voyage = { p: V(base.x, base.y, base.z), a: base.a, tangue: 0, coup: 0 }; let fini = false, bruit = 0;
        const place = (t) => { if (voyage !== moi) return 0; const k = doux(T0, T1, t); route.getPointAt(k, q); route.getTangentAt(min(0.999, k), tg); const v = sin(min(1, max(0, (t - T0) / (T1 - T0))) * PI); q.y = base.y + sin(t * 5) * 0.09 * v; voyage.p.copy(q); voyage.a = -Math.atan2(tg.z, tg.x); voyage.tangue = 0.1 * v + sin(t * 6) * 0.04 * v; siege.set(q.x + tg.x * 0.45, q.y + 0.62, q.z + tg.z * 0.45); return v; };
        place(0); p.node = node; p.moves = [{ to: V(px, 0.2, 41.6), dur: 0.5, hop: 1.3 }, { to: V(px, py, pz), dur: 0.5, hop: 1.3 }, { to: siege, dur: 0.4, hop: 1.4 }, { from: siege, to: siege, dur: T1 - 1.4, hop: 0, cap: assis }, { to: V(...F), dur: 0.4, hop: 1.4 }, { to: arrivee, dur: 0.55, hop: 2.4 }];
        return {
          traversee: true,
          reperes: [[0.02, () => R.sfx('hop')], [0.5, () => R.sfx('hop')], [1.35, () => { R.sfx('plouf'); eclabousse(w, base.x, base.z, 12, 0.8); }], [1.5, () => R.sfx('coin')], [T1, () => { R.sfx('plouf'); eclabousse(w, E[0] + 1.5, E[2], 16); }], [T1 + 0.95, () => { fini = true; R.sfx('pose2'); w.burst(arrivee.clone().setY(arrivee.y + 1.4), '#7ff5e0', 26, 0.7); R.fait(p.pid, { sauts: [], fete: [0.05, 0.9] }); }]],
          pas(t, dt) { const v = place(t); voyage.coup += dt * (1.5 + v * 15); if (v > 0.12) for (const s of [-1, 1]) for (let i = 0; i < 2 && w.parts.length < 360; i++) w.parts.push({ p: V(q.x - tg.x * (i * 1.2 - 1.2) - tg.z * s * 0.85, EAU + 0.15, q.z - tg.z * (i * 1.2 - 1.2) + tg.x * s * 0.85), v: V(-tg.z * s * (2 + Math.random() * 2), 1.6 + Math.random() * 2.4 * v, tg.x * s * (2 + Math.random() * 2)), life: 0.7, c: new THREE.Color(Math.random() < 0.7 ? '#ffffff' : '#9beaff'), g: 8, s: 0.6 + Math.random() * 0.7 }); if ((bruit -= dt) < 0 && v > 0.1) { bruit = 0.42; R.sfx('rame'); } },
          fin() { if (voyage !== moi) return; voyage = null; if (!fini) p.moves = [{ to: arrivee, dur: 0.5, hop: 5 }]; },
          oeil: (t) => { const d = V(q.x - 8, 0, q.z).normalize(), k = doux(T0, T0 + 1.6, t), f = doux(T1 - 1.5, T1 + 0.2, t); const l = V(q.x + d.x * mix(8, 11.5, k) + tg.x * mix(1.5, -5.5, k), q.y + mix(4.4, 5.4, k), q.z + d.z * mix(8, 11.5, k) + tg.z * mix(0, -5.5, k)); return l.lerp(V(E[0] - 8.5, 8.6, E[2] + 3.5), f); },
          vise: (t) => { const f = doux(T1 - 0.6, D - 0.6, t); return V(mix(q.x + tg.x * 1.4, arrivee.x, f * 0.7), mix(q.y + 1.3, arrivee.y + 1.2, f), mix(q.z + tg.z * 1.4, arrivee.z, f * 0.7)); },
        };
      },
      // La pêche miraculeuse : du bord du quai, entre les deux chalutiers, un gros poisson doré saute avec les pièces.
      peche({ joueur: p, at, monde: w, regie: R }) {
        ctx.monde = w; const [bx, by, bz] = A['quai-bord'][0], B = V(bx, by, bz), ici = at.clone(), c2 = poser('canne', bx + 0.35, by + 0.85, bz + 0.3), f2 = poser('flotteur', bx, EAU, bz + 3.6), or = poser('poisson_or', bx, -6, bz + 3.6), l2 = fil(), b2 = V(), O = V(bx, EAU, bz + 3.6); c2.visible = f2.visible = or.visible = false; l2(null);
        p.moves = [{ to: V(mix(ici.x, bx, 0.5), 0.2, mix(ici.z, bz, 0.5)), dur: 0.42, hop: 1.4 }, { to: B, dur: 0.42, hop: 1.4 }, { from: B, to: B, dur: 2.75, hop: 0, cap: () => 0 }, { to: V(mix(ici.x, bx, 0.5), 0.2, mix(ici.z, bz, 0.5)), dur: 0.42, hop: 1.4 }, { to: ici, dur: 0.42, hop: 1.4 }];
        const pieces = Array.from({ length: 14 }, (_, i) => ({ a: i * 2.4, v: 0.7 + (i % 5) * 0.28, o: null })), sort = 2.15;
        return {
          reperes: [[0.02, () => R.sfx('hop')], [0.44, () => R.sfx('hop')], [1.0, () => R.sfx('souffle')], [1.3, () => { R.sfx('goutte'); eclabousse(w, O.x, O.z, 6, 0.5); }], [1.75, () => { R.sfx('plouf'); eclabousse(w, O.x, O.z, 10, 0.7); }], [sort, () => { R.sfx('plouf'); R.sfx('scintille'); eclabousse(w, O.x, O.z, 34, 1.4); w.shake = 0.15; R.fait(p.pid, { sauts: [[0, 0.5, 0.8, 0]], fete: [0.5, 1.35] }); }], [2.6, () => { R.sfx('coin'); w.burst(V(bx, 4.6, bz + 1.6), '#ffd23f', 34, 0.9); }], [2.85, () => R.sfx('coin')], [3.1, () => { R.sfx('coin'); }], [3.3, () => { R.sfx('plouf'); eclabousse(w, O.x + 0.6, O.z + 0.8, 22, 1.1); }]],
          pas(t) {
            c2.visible = t > 0.86 && t < 3.55; f2.visible = c2.visible; const lance = doux(0.95, 1.3, t), mord = t > 1.7 && t < sort, tire = mord ? 0.25 + sin(t * 40) * 0.08 : t >= sort ? 0.75 * (1 - doux(sort + 0.5, 3.4, t)) : 0; c2.rotation.x = -0.35 - 0.9 * sin(doux(0.88, 1.15, t) * PI) - tire; c2.updateWorldMatrix(true, false); b2.set(0, 1.75, 1.85).applyMatrix4(c2.matrixWorld);
            const k = (t - sort) / 1.15; or.visible = k > 0 && k < 1; if (or.visible) { or.position.set(mix(O.x - 0.5, O.x + 0.6, k), EAU - 0.6 + sin(k * PI) * 5.6, mix(O.z, bz + 1.5, sin(k * PI)) + k * 0.8); or.rotation.set(0, sin(k * PI) * 0.5, mix(1.25, -1.35, k) + sin(t * 26) * 0.12); }
            if (or.visible && k < 0.5) f2.position.copy(or.position).y += 0.5; else { f2.position.lerpVectors(b2, O, lance); f2.position.y += sin(lance * PI) * 1.2 + (lance >= 1 ? sin(t * 5) * 0.04 - (mord ? 0.18 : 0) : 0); } if (c2.visible) l2(b2, f2.position, mord || k > 0 ? 0.03 : 0.35); else l2(null);
            for (const q of pieces) { const u = (t - sort - 0.35 - (q.v - 0.7) * 0.25) / 0.85; if (u > 0 && u < 1) { if (!q.o) { q.o = new THREE.Mesh(ctx.piece ??= new THREE.CylinderGeometry(0.24, 0.24, 0.07, 20).rotateX(PI / 2), ctx.or ??= new THREE.MeshStandardMaterial({ color: '#ffc62e', emissive: '#c47a00', emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.2 })); q.o.castShadow = true; w.scene.add(q.o); } q.o.position.set(bx + cos(q.a) * q.v * 1.6 * sin(u * PI), mix(4.8, by + 1.2, u) + sin(u * PI) * 1.3, bz + mix(1.6, 0, u) + sin(q.a) * q.v * sin(u * PI) * 0.8); q.o.rotation.y = t * 11 + q.a; } else if (q.o) { w.scene.remove(q.o); q.o = null; } }
          },
          fin() { for (const o of [c2, f2, or]) root.remove(o); l2(null); for (const q of pieces) if (q.o) w.scene.remove(q.o); if (p.moves.length) p.moves = [{ to: ici, dur: 0.3, hop: 1 }]; },
          oeil: (t) => V(bx - 1.6 + t * 0.35, 4.4, bz + 12), vise: (t) => V(bx, mix(1.5, 2.9, doux(sort, sort + 0.4, t)), bz + 0.6),
        };
      },
    },
  };
}
