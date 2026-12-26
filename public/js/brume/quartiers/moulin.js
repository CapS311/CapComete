// Le Moulin : ailes, treuil à sacs, âne et sa charrette, grue et sac à pièces, moisson, basse-cour, scierie et cascade.
import * as THREE from 'three';
import { ruban, bassin } from './eau.js';

const { PI, sin, cos, min, max, abs, floor } = Math, TAU = PI * 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, doux = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, angle = (a, b, k) => a + Math.atan2(sin(b - a), cos(b - a)) * k;

export function moulin(ctx) {
  const { mobiles: M, poser, table: { ancres: A }, points, rand, etat } = ctx; if (!A['moulin-piste']) return null;
  const [ailes] = M.ailes, [coq] = M.coq, [sac] = M.gros_sac, [grue] = M.grue, [chat] = M.chat, [chariot] = M.chariot, [lame] = M.lame, [roue] = M.roue_eau; let tourne = 0, gonfle = 0, plein = etat.sac, choc = 0, vide = 0, vent = 0;

  // ---------- Treuil : un sac monte de la cour à la trappe ----------
  const [tx, ty, tz] = A['moulin-treuil'][0], corde = poser('corde', tx, ty, tz), colis = poser('sac_grue', tx, 1.6, tz);
  // ---------- Grue du quai : elle tourne sur son mât, sac au bout ----------
  const corde2 = poser('corde', 0, 2.4, 1.85, 0, 1, grue), croc = poser('crochet', 0, 1.2, 1.85, 0, 1, grue), colis2 = poser('sac_grue', 0, 1.0, 1.85, 0, 1, grue);

  // ---------- L'âne et sa charrette font la navette entre le moulin et le quai ----------
  const piste = new THREE.CatmullRomCurve3(A['moulin-piste'].map((p) => V(...p)), true), long = piste.getLength(), ane = poser('ane'), char = poser('charrette_grain', 0, 0, 0, 0, 1), charge = poser('chargement', 0, 0, 0, 0, 1, char), pattes = [[0.2, 0.4], [-0.2, 0.4], [0.2, -0.42], [-0.2, -0.42]].map(([x, z]) => poser('patte', x, 0.78, z, 0, 1, ane)), roues = [-0.98, 0.98].map((x) => { const g = new THREE.Group(); g.position.set(x, 0.62, -2.3); g.rotation.y = PI / 2; char.add(g); return poser('roue_charrette', 0, 0, 0, 0, 0.8, g); });
  const TOUR = 26; // secondes pour un tour, avec deux arrêts : à la porte du moulin, puis au quai
  const avance = (t) => { const roule = (TOUR - 7.5) / 2, u = t % TOUR; if (u < 3.5) return [0, 0]; if (u < 3.5 + roule) { const k = (u - 3.5) / roule; return [0.5 * (k * k * (3 - 2 * k)), 1]; } if (u < 7.5 + roule) return [0.5, 0]; const k = (u - 7.5 - roule) / roule; return [0.5 + 0.5 * (k * k * (3 - 2 * k)), 1]; };

  // ---------- Habitants ----------
  const gens = [['meunier', 'bras_blanc'], ['moissonneur', 'bras_vert'], ['bucheron', 'bras_rouge']].map(([n, b], i) => { const [x, y, z, a] = A['moulin-gens'][i], g = poser(n, x, y, z, a, 0.92); return { g, a, bras: [-1, 1].map((s) => poser(b, s * 0.36, 1.12, 0, 0, 1, g)) }; }), [meunier, faucheur, bucheron] = gens, faux = poser('faux', 0, -0.55, 0.2, 0, 1, faucheur.bras[1]);
  // ---------- Poules : elles vont d'un point à l'autre, s'arrêtent et picorent ----------
  const [cx, cy, cz] = A['moulin-cour'][0], poules = Array.from({ length: 7 }, (_, i) => { const p = () => V(cx + (rand() - 0.5) * 3.6, cy, cz + (rand() - 0.5) * 2.6); return { g: poser(i % 3 ? 'pouleA' : 'pouleB', cx, cy, cz, 0, i > 4 ? 0.55 : 1), de: p(), a: p(), t: rand() * 3, d: 2 + rand(), pause: 2 + rand() * 3, p }; });

  // ---------- Eau ----------
  const [ch, ba] = [A.cascade, A.bassin[0]]; ruban(ctx, ch, (k) => 1.15 + 0.35 * k, true); bassin(ctx, ba, [ch[4][0], ch[4][2]]); ruban(ctx, A.ruisseau, (k) => 0.95 + 0.7 * doux(0.75, 1, k));
  const blanc = { mat: { blending: THREE.NormalBlending } };
  points(Array.from({ length: 46 }, (_, i) => [V(ch[4][0] + (rand() - 0.5) * 2.6, ba[1], ch[4][2] + (rand() - 0.5) * 0.7), 0.35 + rand() * 0.5, '#ffffff']), 'float k = fract(uT * .9 + s * 7.); float a = smoothstep(1., .3, d) * .75 * (1. - k); gl_FragColor = vec4(mix(vec3(1.), vec3(.6,.7,1.), uN), a);', { move: 'float k = fract(uT * .9 + seed * 7.); p += vec3(sin(seed * 90.) * k * .9, k * (1.6 - k * 1.7) * (.6 + seed), k * (.4 + .6 * cos(seed * 50.)));', ...blanc });
  points(Array.from({ length: 12 }, () => [V(ch[4][0] + (rand() - 0.5) * 2.4, ba[1] + 0.4, ch[4][2]), 2.2, '#ffffff']), 'float k = fract(uT * .16 + s); float a = smoothstep(1., .1, d) * .22 * sin(k * 3.14); gl_FragColor = vec4(mix(vec3(1.), vec3(.5,.6,1.), uN), a);', { move: 'float k = fract(uT * .16 + seed); p += vec3(sin(seed * 60.) * k * 1.2, k * 1.7, k * 1.2);', ...blanc });
  // Sciure, farine, balle de blé, abeilles
  const lx = lame.userData.x, ly = lame.userData.y, lz = lame.userData.z, poudre = (n, x, y, z, e, c, taille, v) => points(Array.from({ length: n }, () => [V(x + (rand() - 0.5) * e, y, z + (rand() - 0.5) * e), taille * (0.6 + rand() * 0.8), c]), 'float k = fract(uT * .55 + s * 5.); float a = smoothstep(1., .5, d) * sin(k * 3.14) * .9; gl_FragColor = vec4(c * mix(1., .55, uN), a);', { move: `float k = fract(uT * .55 + seed * 5.); p += vec3(${v}) * k; p.y -= k * k * 1.1; p.xz += vec2(sin(seed * 80.), cos(seed * 80.)) * k * .5;`, ...blanc });
  poudre(26, lx, ly - 0.4, lz + 0.1, 0.25, '#ffd98a', 0.16, '-.9, .55, .5'); poudre(18, A['moulin-gens'][1][0] + 0.9, 1.5, A['moulin-gens'][1][2] + 0.4, 0.9, '#ffdf7a', 0.14, '.6, 1.2, .3'); poudre(14, tx - 1.0, ty - 0.2, tz, 0.5, '#ffffff', 0.3, '1.4, .9, .2');
  points(Array.from({ length: 14 }, () => [V(55.6 + (rand() - 0.5) * 2.4, 1.3 + rand() * 0.9, 9.6), 0.15, '#ffb52e']), 'if (d > .8) discard; gl_FragColor = vec4(mix(c, vec3(.25,.15,.2), step(.1, sin(gl_PointCoord.x * 14.))) * mix(1., .6, uN), 1.);', { move: 'p += vec3(sin(uT * 2.3 + seed * 60.) * .9, sin(uT * 3.7 + seed * 40.) * .35, cos(uT * 1.9 + seed * 80.) * .7);', ...blanc });

  const pas = (t, dt) => {
    vent = max(0, vent - dt * 0.4); tourne += dt * (0.55 + vent * 5); ailes.rotation.z = -tourne; coq.rotation.y = sin(t * 0.5) * 0.7 + sin(t * 1.7) * 0.2 + vent * sin(t * 14) * 1.2;
    // treuil
    { const k = (t * 0.075) % 1, bas = 1.75, y = k < 0.42 ? mix(bas, ty - 1.4, doux(0.02, 0.42, k)) : k < 0.5 ? ty - 1.4 : mix(ty - 1.4, bas, doux(0.6, 0.95, k)), plein = k < 0.46, b = sin(t * 1.9) * 0.05; colis.visible = plein; colis.position.set(tx + b * 2, y, tz); colis.rotation.z = b; corde.scale.set(1, ty - y, 1); corde.rotation.z = b * 0.3; }
    // grue
    { const k = (t * 0.06) % 1, tour = -1.0 + 1.5 * (doux(0.25, 0.45, k) - doux(0.75, 0.95, k)), l = 0.9 + 0.55 * (1 - doux(0.12, 0.25, k) + doux(0.45, 0.55, k) - doux(0.62, 0.72, k) + doux(0.95, 1, k)) + 0; grue.rotation.y = tour + sin(t * 2.2) * 0.02; corde2.scale.y = l; croc.position.y = 2.4 - l; colis2.position.y = 2.4 - l - 0.3; colis2.visible = k > 0.1 && k < 0.58; colis2.rotation.z = sin(t * 2.6) * 0.06; }
    // sac à pièces : sa taille suit son contenu
    plein = mix(plein, etat.sac, min(1, dt * 3)); choc = max(0, choc - dt); vide = max(0, vide - dt); { const s = 0.62 + 0.6 * min(1, Math.cbrt(plein / 40)), b = sin(choc * 24) * choc * 0.12, r = 1 + sin(t * 2.1) * 0.012; sac.scale.set(s * (1 + b) * r, s * (1 - b) / r, s * (1 + b) * r); sac.rotation.z = sin(vide * 20) * vide * 0.12; }
    // âne
    { const [u, va] = avance(t), p = piste.getPointAt(u % 1), q = piste.getPointAt((u + 0.035) % 1), r = piste.getPointAt((u - 0.13 + 1) % 1), a = Math.atan2(q.x - p.x, q.z - p.z), f = u * long * 2.1; ane.rotation.y = a; ane.position.copy(p); ane.position.y += va * abs(sin(f)) * 0.07; ane.rotation.z = va * sin(f) * 0.03; pattes.forEach((o, i) => { o.rotation.x = va * sin(f + (i % 3 ? PI : 0)) * 0.55; }); char.position.copy(p); char.rotation.y = Math.atan2(p.x - r.x, p.z - r.z); for (const o of roues) o.rotation.z = -u * long / 0.56; charge.visible = u < 0.5; ane.children[0].rotation.x = va ? 0 : sin(t * 1.3) * 0.025; }
    // habitants
    { const s = sin(t * 2.4); meunier.g.position.y = meunier.g.userData.y + abs(sin(t * 2.4)) * 0.05; meunier.g.rotation.y = meunier.a + sin(t * 0.6) * 0.35; meunier.bras[0].rotation.set(-2.7 + s * 0.12, 0, 0.35 + sin(t * 6) * 0.3 * doux(0.2, 0.6, sin(t * 0.5))); meunier.bras[1].rotation.set(-0.5 + s * 0.15, 0, 0.35);
      const c = sin(t * 1.9), k = c > 0 ? c ** 0.7 : -((-c) ** 0.7); faucheur.g.rotation.y = faucheur.a + k * 0.75; faucheur.g.rotation.x = 0.1; faucheur.bras[1].rotation.set(-1.0, 0, 0.15); faucheur.bras[0].rotation.set(-1.05, 0, -0.45); faucheur.g.position.y = faucheur.g.userData.y + abs(c) * 0.04;
      const m = sin(t * 0.9); bucheron.g.position.z = bucheron.g.userData.z + m * 0.35; bucheron.g.rotation.y = bucheron.a + 0.1 * m; for (const b of bucheron.bras) b.rotation.x = -1.35 + 0.15 * sin(t * 3); }
    for (const o of poules) { o.t += dt; if (o.t > o.d + o.pause) { o.t = 0; o.de = o.a; o.a = o.p(); o.d = 0.5 + o.de.distanceTo(o.a) / 1.1; o.pause = 1 + rand() * 4; } const k = min(1, o.t / o.d), g = o.g; g.position.lerpVectors(o.de, o.a, k); if (k < 1) { g.position.y += abs(sin(o.t * 13)) * 0.07; g.rotation.y = angle(g.rotation.y, Math.atan2(o.a.x - o.de.x, o.a.z - o.de.z), min(1, dt * 9)); g.rotation.x = 0; } else { const z = o.t - o.d; g.rotation.x = sin(z * 1.4) > 0.1 ? max(0, sin(z * 11)) * 0.75 : 0; } }
    chat.scale.set(1, 1 + sin(t * 1.6) * 0.05, 1); lame.position.y = ly + sin(t * 9) * 0.32; chariot.position.z = chariot.userData.z + sin(t * 0.9) * 1.05; roue.rotation.x = t * 0.95;
  };

  return {
    update(t, dt) { pas(t, dt); },
    etat() { if (etat.sac !== gonfle) { if (etat.sac > gonfle) choc = 0.6; gonfle = etat.sac; } },
    lieux: {
      // Le joueur vide le sac : il gigote, puis les pièces volent jusqu'à lui.
      moulin({ joueur: p, at, n = 5, monde: w, regie: R }) {
        const s = sac.position.clone().add(V(0, 1.7, 0)), nb = min(26, 6 + n), vol = Array.from({ length: nb }, (_, i) => ({ t: 0.7 + (i / nb) * 0.95, h: 2.2 + rand() * 1.8, d: (rand() - 0.5) * 1.4, o: null })), fabrique = () => { const m = new THREE.Mesh(ctx.piece ??= new THREE.CylinderGeometry(0.24, 0.24, 0.07, 20).rotateX(PI / 2), ctx.or ??= new THREE.MeshStandardMaterial({ color: '#ffc62e', emissive: '#c47a00', emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.2 })); m.castShadow = true; w.scene.add(m); return m; }, c = V((s.x + at.x) / 2, (s.y + at.y) / 2, (s.z + at.z) / 2);
        return {
          reperes: [[0.15, () => { vide = 0.9; R.sfx('pose2'); }], [0.65, () => { R.sfx('coin'); w.burst(s, '#ffd23f', 24, 0.7); }], ...[1.0, 1.3, 1.6].map((x) => [x, () => R.sfx('coin')]), [1.7, () => { R.fait(p.pid, { sauts: [[0, 0.5, 0.9, 1]], fete: [0.5, 2] }); w.burst(at.clone().add(V(0, 2, 0)), '#ffd23f', 20, 0.6); }]],
          pas(t) { for (const q of vol) { const k = (t - q.t) / 0.62; if (k > 0 && k < 1) { q.o ??= fabrique(); const o = q.o; o.position.lerpVectors(s, V(at.x, at.y + 1.5, at.z), k); o.position.y += sin(k * PI) * q.h; o.position.x += sin(k * PI) * q.d; o.rotation.y = t * 11 + q.d * 9; } else if (q.o) { w.scene.remove(q.o); q.o = null; q.t = 99; } } },
          fin() { for (const q of vol) if (q.o) w.scene.remove(q.o); },
          oeil: (t) => V(c.x + 0.8 + t * 0.35, c.y + 3.6, c.z + 10.2), vise: () => V(c.x, c.y + 0.5, c.z - 0.3),
        };
      },
      // Coup de vent : tout ploie, les ailes s'emballent, le joueur est soulevé.
      rafale({ joueur: p, at, monde: w, regie: R }) {
        const teintes = ['#ffb14a', '#8fdc6a', '#ff8fb0', '#ffe08a'];
        return { reperes: [[0.1, () => { R.sfx('souffle'); vent = 1; w.board.souffle = 1; }], [0.55, () => R.fait(p.pid, { sauts: [[0, 1.3, 1.5, 2]] })], [0.9, () => R.sfx('souffle')]], pas(t, dt) { for (let i = 0; i < 4 && w.parts.length < 360; i++) w.parts.push({ p: V(at.x - 11, at.y + 0.5 + Math.random() * 5, at.z - 5 + Math.random() * 9), v: V(15 + Math.random() * 7, 1 + Math.random() * 3, 2), life: 1.1, c: new THREE.Color(teintes[Math.floor(Math.random() * 4)]), g: 2, s: 0.55 + Math.random() * 0.4 }); }, oeil: V(at.x + 1.5, at.y + 5.6, at.z + 11.5), vise: V(at.x + 0.4, at.y + 1.8, at.z - 0.6) };
      },
    },
  };
}
