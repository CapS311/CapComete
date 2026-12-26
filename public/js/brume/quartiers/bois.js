// Le Bois aux lucioles : le vieux chêne ouvre l'œil et souffle, l'ours ronfle, les passerelles se balancent, la source coule, les lutins veillent.
import * as THREE from 'three';
import { ruban, bassin } from './eau.js';
import { PI, TAU, sin, cos, min, max, abs, floor, V, mix, doux, bras, nuee, sansOmbre, grain, hasard } from './outils.js';

export function bois(ctx) {
  const { mobiles: M, poser, points, table: { ancres: A } } = ctx; if (!A.chene) return null;
  const [cx, cy, cz] = A.chene[0], yeux = M.oeil_chene, paup = M.paupiere, [bouche] = M.bouche_chene, [ours] = M.ours, [ox, oy, oz] = A.ours[0], [siege] = M.siege, ecureuils = M.ecureuil, lutins = [M.lutin_v[0], M.lutin_b[0]];
  const bLu = lutins.map((g, i) => bras(ctx, g, i ? 'bras_bleu' : 'bras_vert', 0.72)), bulle = poser('bulle', ox, oy, oz), planches = M.planche_pont, tablier = nuee(ctx, planches);
  // ---------- Feuilles mortes ----------
  const feuilles = Array.from({ length: 22 }, (_, i) => ({ g: poser('feuille_morte', 0, 0, 0, i, 0.8 + hasard(i) * 0.6), x: -44 + hasard(i + 7) * 44, z: -42 + hasard(i + 31) * 14, d: 6 + hasard(i + 3) * 6, f: hasard(i + 60) * 20 })), chute = nuee(ctx, feuilles.map((o) => o.g));
  sansOmbre(bulle, ...bLu.flat(), ...yeux, ...paup);
  // ---------- Eau ----------
  ruban(ctx, A['bois-ruisseau'], (k) => 0.42 + 0.35 * k); ruban(ctx, A['bois-chute'], () => 0.3, true); { const [x, y, z, r] = A['bois-source'][0]; bassin(ctx, [x, y, z, r], [A['bois-chute'][2][0], A['bois-chute'][2][2]]); }
  // ---------- Lucioles autour des cabanes, spores des champignons ----------
  points(Array.from({ length: 90 }, (_, i) => [V(-42 + hasard(i) * 40, 1 + hasard(i + 100) * 4.5, -42 + hasard(i + 200) * 20), 0.16 + hasard(i + 5) * 0.14, i % 4 ? '#ffe27a' : '#9dffb0']), 'float a = pow(1. - d, 1.4) * pow(.5 + .5 * sin(uT * 2.6 + s * 70.), 2.); gl_FragColor = vec4(c * a * 2.4 * (.12 + .88 * uN), 1.);', { move: 'p += vec3(sin(uT * .5 + seed * 50.) * 1.4, sin(uT * .8 + seed * 90.) * .6, cos(uT * .43 + seed * 70.) * 1.4);' });
  let souffle = 0, eveil = 0, clin = 0, gonfle = 0, scene = 0;

  return {
    update(t, dt, nuit) {
      souffle = max(0, souffle - dt * 0.5); if (!scene) { eveil = mix(eveil, 0, min(1, dt * 2)); gonfle = mix(gonfle, 0, min(1, dt * 4)); }
      // chêne : il somnole, ouvre un œil de temps en temps, cligne
      const veille = sin(t * 0.23) > 0.55 ? 0.75 : 0.18, ouvert = max(veille, eveil), cli = (t % 5.3) < 0.16 ? 1 : 0; clin = mix(clin, cli ? 0 : ouvert, min(1, dt * (cli ? 30 : 6)));
      yeux.forEach((g, i) => { g.rotation.set(-0.05, sin(t * 0.7) * 0.45 * (1 - eveil) + eveil * 0.12, 0); g.scale.setScalar(1 + eveil * 0.14 * abs(sin(t * 9))); paup[i].rotation.x = mix(0, -1.5, clin * (i ? 1 : mix(0.75, 1, eveil))) + 0.15; });
      { const r = sin(t * 1.1) * 0.05, s = 1 + gonfle * 0.85; bouche.scale.set((0.82 + r) * s, (0.45 + r + gonfle * 0.4) * s, 1 + gonfle * 0.5); }
      // ours : il ronfle, la bulle gonfle et éclate
      { const u = (t % 4.2) / 4.2, r = sin(u * TAU); ours.scale.set(0.82 * (1 + r * 0.012), 0.82 * (1 + r * 0.045), 0.82 * (1 + r * 0.03)); const k = u < 0.72 ? doux(0, 0.7, u) : 0; bulle.visible = k > 0.02; bulle.scale.setScalar(k * 1.15 + 0.01); bulle.position.set(ox + 0.12 * k, oy + 0.24 * k + sin(t * 6) * 0.02, oz + 0.1 * k); }
      // passerelles : une onde lente court sur les planches
      planches.forEach((g, i) => { const o = g.userData; g.position.y = o.y + sin(t * 1.7 + i * 0.42) * (0.045 + souffle * 0.16); g.rotation.x = sin(t * 1.7 + i * 0.42 + 1) * (0.05 + souffle * 0.25); }); tablier.maj();
      siege.rotation.set(sin(t * 1.55) * (0.32 + souffle * 0.7), siege.userData.a, 0);
      // lutins : l'un salue, l'autre danse
      lutins.forEach((g, i) => { const s = sin(t * (i ? 4.4 : 2.1)); g.position.y = g.userData.y + abs(s) * (i ? 0.16 : 0.05); g.rotation.y = g.userData.a + sin(t * 0.8 + i) * (i ? 0.7 : 0.3); bLu[i][0].rotation.set(i ? -2.6 + s * 0.4 : -0.4, 0, -0.3); bLu[i][1].rotation.set(i ? -2.6 - s * 0.4 : -2.7, 0, 0.3 + (i ? 0 : sin(t * 7) * 0.35)); });
      ecureuils.forEach((g, i) => { const u = (t + i * 1.9) % 6, k = u < 1 ? abs(sin(u * PI * 2)) : 0; g.position.y = g.userData.y + k * 0.32; g.rotation.y = g.userData.a + floor((t + i * 1.9) / 6) * 1.9 + doux(0, 1, u) * 1.9; g.rotation.x = u > 2 ? max(0, sin(t * 13)) * 0.12 : 0; });
      for (const o of feuilles) { const u = ((t + o.f) % o.d) / o.d, y = 9 * (1 - u), s = min(1, u * 8, (1 - u) * 8); o.g.position.set(o.x + sin(u * 11 + o.f) * 1.1 + u * 2 + souffle * 3 * sin(t * 3 + o.f), y + 0.2, o.z + cos(u * 9 + o.f) * 0.8); o.g.rotation.set(t * 1.6 + o.f, t + o.f, sin(t * 2 + o.f)); o.g.scale.setScalar(max(0.01, s * o.g.userData.s)); } chute.maj();
    },
    lieux: {
      // Coup de vent : le vieux chêne se réveille, gonfle les joues et souffle le joueur au loin.
      rafale({ joueur: p, at, monde: w, regie: R, duree: D }) {
        if (at.x > -3 || at.z > -8) return null; // hors du bois, c'est le vent du moulin
        ctx.monde = w; const moi = scene = {}, B = V(cx, cy + 2.2, cz + 2.4), dir = at.clone().sub(B).setY(0), loin = dir.length(), teintes = ['#ff9a4a', '#ffc02e', '#8fdc6a', '#ffe9b0'], coup = 1.35; dir.normalize();
        return {
          reperes: [[0.05, () => R.sfx('gronde')], [0.45, () => R.sfx('charge')], [coup, () => { R.sfx('souffle'); souffle = 1; w.board.souffle = 1; w.shake = 0.3; }], [coup + 0.3, () => R.sfx('souffle')], [coup + 0.35, () => R.fait(p.pid, { sauts: [[0, 1.2, 1.6, 2]] })]],
          pas(t, dt) {
            if (scene !== moi) return; eveil = doux(0.05, 0.4, t); gonfle = doux(0.4, 1.2, t) * 0.55 + (t > coup ? 0.6 * Math.exp(-(t - coup) * 1.6) : 0);
            if (t < coup && t > 0.45) for (let i = 0; i < 2; i++) { const a = Math.random() * TAU, q = V(B.x + cos(a) * 3.2, B.y + sin(a) * 2, B.z + 3 + Math.random() * 2); grain(w, q, B.clone().sub(q).multiplyScalar(2.1), '#ffffff', 0.45, 0, 0.5); }
            if (t > coup) for (let i = 0; i < 5; i++) grain(w, V(at.x - dir.x * min(loin, 9) * Math.random() + (Math.random() - 0.5) * 3, at.y + 0.5 + Math.random() * 3.6, at.z - dir.z * min(loin, 9) * Math.random() + (Math.random() - 0.5) * 3), dir.clone().multiplyScalar(13 + Math.random() * 8).setY(1 + Math.random() * 2.5), teintes[floor(Math.random() * 4)], 1, 2, 0.5 + Math.random() * 0.5);
          },
          fin() { if (scene === moi) scene = 0; },
          oeil: (t) => { const k = doux(coup - 0.12, coup + 0.3, t); return V(mix(cx + 0.9, at.x + 1.2, k), mix(cy + 4.1 - t * 0.2, at.y + 5.2, k), mix(cz + 11.5 - t, at.z + 11.4, k)); }, vise: (t) => { const k = doux(coup - 0.12, coup + 0.3, t); return V(mix(cx, at.x, k), mix(cy + 3.1, at.y + 1.6, k), mix(cz + 1.5, at.z - 0.6, k)); },
        };
      },
    },
  };
}
