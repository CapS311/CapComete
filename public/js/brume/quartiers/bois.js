// Le Bois aux lucioles : l'arbre fesses se dandine et pète, l'ours ronfle, les passerelles se balancent, la source coule, les lutins veillent.
import * as THREE from 'three';
import { ruban, bassin } from './eau.js';
import { creerGaz } from '../gaz.js';
import { prout, sons } from '../../arenes/prout/sons.js';
import { PI, TAU, sin, cos, min, max, abs, floor, V, mix, doux, bras, nuee, sansOmbre, grain, hasard, proche } from './outils.js';

export function bois(ctx) {
  const { mobiles: M, poser, points, table: { ancres: A } } = ctx; if (!A.chene) return null;
  const [cx, cy, cz] = A.chene[0], fesses = [M.fesse_g[0], M.fesse_d[0]], repos = fesses.map((g) => g.position.clone()), gaz = ctx.gaz = creerGaz(ctx.root), trou = V(cx, cy + 2.35, cz + 2.7), [ours] = M.ours, [ox, oy, oz] = A.ours[0], [siege] = M.siege, ecureuils = M.ecureuil, lutins = [M.lutin_v[0], M.lutin_b[0]];
  const bLu = lutins.map((g, i) => bras(ctx, g, i ? 'bras_bleu' : 'bras_vert', 0.72)), bulle = poser('bulle', ox, oy, oz), planches = M.planche_pont, tablier = nuee(ctx, planches);
  // ---------- Feuilles mortes ----------
  const feuilles = Array.from({ length: 22 }, (_, i) => ({ g: poser('feuille_morte', 0, 0, 0, i, 0.8 + hasard(i) * 0.6), x: -44 + hasard(i + 7) * 44, z: -42 + hasard(i + 31) * 14, d: 6 + hasard(i + 3) * 6, f: hasard(i + 60) * 20 })), chute = nuee(ctx, feuilles.map((o) => o.g));
  sansOmbre(bulle, ...bLu.flat());
  // ---------- Eau ----------
  ruban(ctx, A['bois-ruisseau'], (k) => 0.42 + 0.35 * k); ruban(ctx, A['bois-chute'], () => 0.3, true); { const [x, y, z, r] = A['bois-source'][0]; bassin(ctx, [x, y, z, r], [A['bois-chute'][2][0], A['bois-chute'][2][2]]); }
  // ---------- Lucioles autour des cabanes, spores des champignons ----------
  points(Array.from({ length: 90 }, (_, i) => [V(-42 + hasard(i) * 40, 1 + hasard(i + 100) * 4.5, -42 + hasard(i + 200) * 20), 0.16 + hasard(i + 5) * 0.14, i % 4 ? '#ffe27a' : '#9dffb0']), 'float a = pow(1. - d, 1.4) * pow(.5 + .5 * sin(uT * 2.6 + s * 70.), 2.); gl_FragColor = vec4(c * a * 2.4 * (.12 + .88 * uN), 1.);', { move: 'p += vec3(sin(uT * .5 + seed * 50.) * 1.4, sin(uT * .8 + seed * 90.) * .6, cos(uT * .43 + seed * 70.) * 1.4);' });
  let souffle = 0, serre = 0, gonfle = 0, claque = 0, petit = 0, scene = 0;

  return {
    update(t, dt, nuit) {
      souffle = max(0, souffle - dt * 0.5); if (!scene) { serre = mix(serre, 0, min(1, dt * 4)); gonfle = mix(gonfle, 0, min(1, dt * 4)); claque = mix(claque, 0, min(1, dt * 2.2)); }
      // arbre fesses : il se dandine d'une fesse sur l'autre et lâche un petit nuage de temps en temps
      { const tour = floor(t / 11); if (tour !== petit) { petit = tour; if (!scene && proche(ctx, cx, cz, 26)) { claque = 0.3; for (let i = 0; i < 4; i++) gaz.lache(trou, V((Math.random() - 0.5) * 1.5, 0.4, 2.5 + Math.random() * 1.5), 0.4, 1.3); } } }
      fesses.forEach((g, i) => { const c = i ? 1 : -1, d = sin(t * 1.5) * c * (1 - serre), v = sin(t * 47 + i * 0.7) * claque, s = 1 + gonfle * 0.24 + sin(t * 1.1) * 0.008; // claque : elles battent l'une contre l'autre
        g.position.set(repos[i].x + c * (gonfle * 0.13 - serre * 0.05 + abs(v) * 0.26), repos[i].y + d * 0.055 + v * c * 0.1 + gonfle * 0.05, repos[i].z + gonfle * 0.16 + v * 0.08 - serre * 0.06); g.rotation.z = -d * 0.035 + v * c * 0.12; g.scale.set(s * (1 - serre * 0.07 - v * 0.09), s * (1 + serre * 0.05 + v * 0.07), s * (1 - serre * 0.05 + v * 0.08)); });
      gaz.maj(dt);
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
      // L'arbre fesses se retient, serre, gonfle, puis lâche un énorme prout sur le joueur (game/room.js le fait ensuite reculer).
      prout({ joueur: p, at, monde: w, regie: R, cri }) {
        ctx.monde = w; const moi = scene = {}, dir = at.clone().sub(trou).setY(0), loin = dir.length(), teintes = ['#ff9a4a', '#ffc02e', '#8fdc6a', '#c9e265'], coup = 1.75, fini = 3.7, vise = V(cx, cy + 2.9, cz + 1.2); dir.normalize(); let reste = 0;
        return {
          reperes: [[0.05, () => sons.gargouille(1.2)], [0.75, () => sons.tension(0.95)],
            [coup, () => { prout(1, 2.1, { graine: 5 }); R.sfx('impact'); souffle = 1; w.board.souffle = 1; w.shake = 0.7; claque = 1; if (cri) R.ecran.titre('PROUUUT !', null, 'geant'); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; gaz.lache(trou, V(cos(a) * 6.5, sin(a) * 5, 3), 0.5, 1.1, 2.2); } }],
            [coup + 0.75, () => { w.shake = 0.45; R.fait(p.pid, { sauts: [[0, 2.1, 1.7, 3]] }); }], [coup + 1.5, () => { if (cri) R.ecran.titreSort(); }]],
          pas(t, dt) {
            if (scene !== moi) return; const force = t > coup ? 1 - doux(fini - 0.7, fini, t) : 0;
            serre = doux(0.1, 0.6, t) * (1 - doux(coup - 0.35, coup - 0.05, t)); gonfle = doux(0.7, coup, t) * (t > coup ? 0.35 + 0.65 * Math.exp(-(t - coup) * 5) : 1) * (1 - doux(fini - 0.6, fini, t)); claque = t < coup ? doux(0.5, coup, t) * 0.13 : 0.12 + 0.88 * force * (1 - 0.3 * doux(coup, fini, t));
            if (!force) return;
            for (reste += dt * 34 * force; reste > 1; reste--) gaz.lache(trou, dir.clone().multiplyScalar(loin * (1.5 + Math.random() * 1.3)).add(V((Math.random() - 0.5) * 3.4, -1.6 + Math.random() * 1.8, (Math.random() - 0.5) * 3.4)), 0.72, 1.6, 0.95, 0.5);
            for (let i = 0; i < 2; i++) { const k = Math.random() * min(loin, 9); grain(w, V(trou.x + dir.x * k + (Math.random() - 0.5) * 3, at.y + 0.5 + Math.random() * 3, trou.z + dir.z * k + (Math.random() - 0.5) * 3), dir.clone().multiplyScalar(12 + Math.random() * 7).setY(1 + Math.random() * 2.5), teintes[floor(Math.random() * 4)], 0.8, 2, 0.45 + Math.random() * 0.4); }
          },
          fin() { if (scene === moi) scene = 0; },
          oeil: (t) => { const z = doux(0, coup, t), k = doux(coup + 0.55, coup + 1.25, t); return V(mix(cx + 1.4, at.x + 1.6, k), mix(cy + 4.3 - z * 0.6, at.y + 5.6, k), mix(cz + 11.8 - z * 1.6, at.z + 11.6, k)); }, vise: (t) => { const k = doux(coup + 0.55, coup + 1.25, t); return V(mix(vise.x, at.x, k), mix(vise.y, at.y + 1.5, k), mix(vise.z, at.z - 0.8, k)); },
        };
      },
    },
  };
}
