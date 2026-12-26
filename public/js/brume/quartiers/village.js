// Le Village : beffroi et sa cloche, facteur à vélo, lavoir, linge au vent, ronde des enfants, pigeons ; la cloche fait partir l’étoile.
import * as THREE from 'three';
import { ECLAT } from '../../geo.js';
import { PI, TAU, sin, cos, min, max, abs, floor, atan2, V, mix, doux, bras, chemin, nuee, sansOmbre, grain, hasard } from './outils.js';

export function village(ctx) {
  const { mobiles: M, poser, points, table: { ancres: A } } = ctx; if (!A.beffroi) return null;
  const [bx, by, bz, ba] = A.beffroi[0], [cloche] = M.cloche, [girouette] = M.girouette_v, battant = poser('battant', 0, 0, 0, 0, 1, cloche);
  // ---------- Horloge : quatre cadrans, l'heure suit la partie ----------
  const cadrans = [0, 1, 2, 3].map((i) => { const g = new THREE.Group(); g.position.set(bx, by, bz); g.rotation.y = ba + i * PI / 2; ctx.root.add(g); return [poser('petite_aiguille', 0, 0, 1.76, 0, 1, g), poser('grande_aiguille', 0, 0, 1.81, 0, 1, g)]; }); cadrans.flat().forEach((g) => sansOmbre(g));
  // ---------- Habitants ----------
  const [boulanger] = M.boulanger, bB = bras(ctx, boulanger, 'bras_blanc'), [lavandiere] = M.lavandiere, bL = bras(ctx, lavandiere, 'bras_rouge', 1, 0.3), [voisine] = M.voisine, bV = bras(ctx, voisine, 'bras_vert', 1, 0.3), [velo] = M.velo, facteur = poser('facteur', 0, 0.28, -0.3, 0, 0.82, velo), bF = bras(ctx, facteur, 'bras_bleu');
  const enfants = [M.gosse[0], M.gosse2[0]], bE = enfants.map((g, i) => bras(ctx, g, i ? 'bras_orange' : 'bras_jaune', 0.7, 0.36, 1.12)), [cerceau] = M.cerceau, ronde = chemin(A.ronde), [cle] = M.cle;
  sansOmbre(battant, cle, ...bB, ...bL, ...bV, ...bF, ...bE.flat());
  // Le facteur descend la rue, s'arrête, repart : le vélo reste devant les maisons, hors des cases
  const v0 = V(velo.userData.x, velo.userData.y, velo.userData.z);
  // ---------- Pigeons : posés sur la corniche, ils s'envolent au son de la cloche et reviennent ----------
  const pigeons = A.pigeons.map(([x, y, z], i) => { const g = poser('pigeon', x, y, z, i * 1.3, 1.15), ailes = [0, PI].map((a) => poser('aile_pigeon', 0, 0.24, 0, a, 1, g)); sansOmbre(g); return { g, ailes, x, y, z, i }; });
  // ---------- Linge ----------
  const linge = ['drap_blanc', 'drap_raye', 'drap_rose', 'chemise_r', 'chemise_v', 'chaussettes'].flatMap((n) => M[n] ?? []), enseignes = ['ens_pain', 'ens_ciseaux', 'ens_chope'].flatMap((n) => M[n] ?? []);
  // ---------- Bulles du lavoir, clé qui brille ----------
  const [lx, ly, lz] = A.lavoir[0];
  points(Array.from({ length: 16 }, (_, i) => [V(lx - 0.5 + (hasard(i) - 0.5) * 1.6, ly, lz + 0.3 + (hasard(i + 40) - 0.5) * 0.8), 0.24 + hasard(i + 9) * 0.22, i % 2 ? '#ffffff' : '#cfeaff']), 'float k = fract(uT * .22 + s); float r = smoothstep(.95, .78, d) * (.25 + .75 * smoothstep(.45, .85, d)) + smoothstep(.3, .1, length(gl_PointCoord - vec2(.35, .32))); gl_FragColor = vec4(mix(c, vec3(.6, .7, 1.), uN * .5), r * .85 * sin(k * 3.14));', { move: 'float k = fract(uT * .22 + seed); p += vec3(sin(uT * 1.1 + seed * 40.) * .3, k * 2.2, cos(uT * .9 + seed * 60.) * .25);', mat: { blending: THREE.NormalBlending } });
  points(Array.from({ length: 7 }, (_, i) => [V(cle.userData.x + cos(i * 2.4) * 0.5, cle.userData.y + sin(i * 2.4) * 0.5, cle.userData.z + 0.25), 0.42, '#ffe48a']), 'float k = max(0., sin(uT * 2.1 + s * 40.)); vec2 q = abs(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - q.x * q.y * 26. - d), 1.5) * k * k; gl_FragColor = vec4(c * a * 1.3, 1.);');
  let sonne = 0, envol = -99, temps = 0, scene = 0;

  return {
    update(t, dt, nuit) {
      temps = t; sonne = max(0, sonne - dt * 0.22); const bal = scene ? sin(t * 4.4) * 0.85 * min(1, sonne * 1.6) : sin(t * 0.9) * 0.035;
      cloche.rotation.x = 0; cloche.rotation.z = bal; battant.rotation.z = -sin(t * 4.4 - 0.7) * 0.5 * min(1, sonne * 1.6); girouette.rotation.y = sin(t * 0.37) * 1.1 + sin(t * 1.3) * 0.15;
      const h = t * (0.05 + (scene ? 6 * min(1, sonne) : 0)); for (const [p, g] of cadrans) { g.rotation.z = -h * 2.2; p.rotation.z = -h * 2.2 / 12 - 1; }
      // linge : chaque pièce tourne autour de sa corde
      linge.forEach((g, i) => { g.rotation.x = 0.16 + sin(t * 1.9 + i * 1.1) * 0.17 + sin(t * 3.7 + i * 2) * 0.05; g.rotation.z = sin(t * 1.4 + i) * 0.04; }); enseignes.forEach((g, i) => { g.rotation.z = sin(t * 1.6 + i * 2) * 0.09; });
      // boulanger : il appelle les clients ; lavandière : elle frotte ; voisine : elle secoue son linge
      { const u = doux(0.2, 0.6, sin(t * 0.7)); boulanger.rotation.y = boulanger.userData.a + sin(t * 0.5) * 0.35; boulanger.position.y = boulanger.userData.y + abs(sin(t * 3)) * 0.07 * u; bB[1].rotation.set(mix(-0.4, -2.7, u) + sin(t * 9) * 0.25 * u, 0, 0.25); bB[0].rotation.set(-0.35, 0, -0.75); }
      { const s = sin(t * 4.6); lavandiere.rotation.x = 0.2 + s * 0.07; bL[0].rotation.set(-1.15 + s * 0.3, 0, -0.1); bL[1].rotation.set(-1.15 - s * 0.3, 0, 0.1); }
      { const s = sin(t * 2.2); voisine.rotation.y = voisine.userData.a + s * 0.1; for (const [i, b] of bV.entries()) b.rotation.set(-2.0 + abs(s) * 0.45, 0, (i ? 1 : -1) * 0.15); }
      // facteur : aller et retour, il salue
      { const u = (t % 14) / 14, k = u < 0.4 ? doux(0, 0.4, u) : u < 0.55 ? 1 : 1 - doux(0.55, 0.95, u), va = (u < 0.4 || (u > 0.55 && u < 0.95)) ? 1 : 0; velo.position.set(v0.x, v0.y + va * abs(sin(t * 7)) * 0.03, v0.z); velo.rotation.set(0, velo.userData.a + (k - 0.5) * 0.25, sin(t * 3) * 0.035 * va); facteur.position.y = 0.28 + abs(sin(t * 5)) * 0.04 * va; bF[0].rotation.set(-1.15, 0, 0.1); const s = va ? 0 : 1; bF[1].rotation.set(mix(-1.15, -2.8, s), 0, s * (0.3 + sin(t * 8) * 0.35)); }
      // ronde des enfants : le premier pousse son cerceau, l'autre court après
      { const v = t * 2.1 / ronde.long; enfants.forEach((g, i) => { ronde.place(g, v - i * 0.11); g.position.y += abs(sin(t * 8 + i)) * 0.16; g.rotation.z = sin(t * 8 + i) * 0.07; bE[i].forEach((b, j) => b.rotation.set(i ? -2.4 + sin(t * 9 + j * PI) * 0.4 : j ? -1.25 + sin(t * 8) * 0.15 : sin(t * 8) * 0.8, 0, (j ? 1 : -1) * 0.2)); }); ronde.place(cerceau, v + 0.055); cerceau.position.y += 0.44 + abs(sin(t * 5)) * 0.05; cerceau.rotation.order = 'YXZ'; cerceau.rotation.x = t * 5; }
      cle.rotation.y = cle.userData.a + t * 1.2; cle.position.y = cle.userData.y + sin(t * 1.8) * 0.09;
      for (const o of pigeons) { const e = t - envol - o.i * 0.07, vol = e > 0 && e < 6.5, k = e / 6.5; let f = 0; if (vol) { const r = sin(k * PI) * (4.2 + o.i * 0.5), a = o.i * 1.3 + k * TAU * 1.5; o.g.position.set(o.x + cos(a) * r - cos(o.i * 1.3) * 0, o.y + sin(k * PI) * (3.2 + o.i * 0.35), o.z + sin(a) * r); o.g.rotation.set(-0.15, -a, 0.25); f = sin(t * 22 + o.i) * 1.0; } else { o.g.position.set(o.x, o.y, o.z); o.g.rotation.set(max(0, sin(t * 2.2 + o.i * 2)) * 0.35 * (sin(t * 0.6 + o.i) > 0.3 ? 1 : 0), o.i * 1.3 + floor(t * 0.4 + o.i * 0.37) % 3 * 0.5, 0); f = -0.95; } o.ailes[0].rotation.set(0, 0, vol ? f : -1.1); o.ailes[1].rotation.set(0, PI, vol ? f : -1.1); }
    },
    lieux: {
      // La cloche sonne : le beffroi s'ébranle, les pigeons fuient, l'onde dorée balaie le village ; l’étoile s'envole ensuite.
      cloche({ joueur: p, at, monde: w, regie: R, duree: D }) {
        ctx.monde = w; const moi = scene = {}, C = V(bx, 9.0, bz), ondes = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(ctx.anneau ??= new THREE.TorusGeometry(1, 0.045, 8, 64).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0, depthWrite: false, ...ECLAT })); ctx.root.add(m); return m; }), coups = [0.55, 1.26, 1.97, 2.68]; sonne = 1.4;
        return {
          reperes: [[0.02, () => R.sfx('gronde')], ...coups.map((x, i) => [x, () => { R.sfx(`cloche${i}`); w.shake = 0.22 - i * 0.03; w.burst(C.clone(), i % 2 ? '#fff2b0' : '#ffd23f', 22, 0.9); if (!i) { envol = temps; R.sfx('souffle'); } }]), [1.3, () => R.fait(p.pid, { sauts: [[0, 0.45, 0.6, 0]] })], [2.8, () => R.sfx('comet')]],
          pas(t) { if (scene !== moi) return; sonne = max(sonne, t < D - 0.8 ? 1 : 0); ondes.forEach((o, i) => { const k = (t - coups[i]) / 1.5; o.visible = k > 0 && k < 1; if (o.visible) { o.position.set(C.x, C.y - k * 0.6, C.z); o.scale.set(1 + k * 17, 1 + k * 3, 1 + k * 17); o.material.opacity = 0.9 * (1 - k) ** 1.5; } }); if (t > 0.5 && Math.random() < 0.4) grain(w, V(C.x + (Math.random() - 0.5) * 4, C.y - 1 + Math.random() * 2, C.z + 2), V((Math.random() - 0.5) * 3, 1.5, 2), '#ffe48a', 1, 0.8, 0.6); },
          fin() { for (const o of ondes) { ctx.root.remove(o); o.material.dispose(); } if (scene === moi) scene = 0; },
          oeil: (t) => { const k = doux(0.1, 1.5, t); return V(bx + mix(6.5, 3.6, k), mix(6.4, 8.4, k), bz + mix(15.5, 11.2, k)); }, vise: (t) => V(bx + 0.4, mix(5.4, 8.5, doux(0.1, 1.1, t)), bz),
        };
      },
    },
  };
}
