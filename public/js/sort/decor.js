// Plateau télé du Coup du sort : estrade ronde, tapis de rebond, trois blocs dorés, arche d'ampoules, socles des joueurs. Tout est modelé ici, sans fichier à charger.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ECLAT, canvasTexture, part, solid, toon } from '../geo.js';
import { makeComet } from '../etoile.js';

const { PI, sin, cos, min, max, abs } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const Y = 100, BLOCS = [-3.05, 0, 3.05], HAUT = 4.45, COTE = 2.1; // Y : hauteur de la scène au-dessus du monde ; le plateau est caché pendant ce temps
const OR = '#ffc02e', VIOLET = '#5a3fc4';
const tour = (pts, n = 72) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
// Disque épais aux bords ronds, dessus à y.
const disque = (r, y, h, b = 0.14) => tour([[0.001, y - h], [r - b, y - h], [r - b * 0.3, y - h + b * 0.3], [r, y - h + b], [r, y - b], [r - b * 0.3, y - b * 0.3], [r - b, y], [0.001, y]]);
const etoile = (r, k = 0.52) => new THREE.Shape(Array.from({ length: 10 }, (_, i) => { const a = (i * PI) / 5, q = i % 2 ? r * k : r; return new THREE.Vector2(sin(a) * q, cos(a) * q); }));
const relief = (s, d, b) => { const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 40 }); g.deleteAttribute('uv'); return g; };
const arc = (r, e, a0, a1) => { const s = new THREE.Shape(), t = 0.3; s.absarc(0, 0, r + e, a0, a1, false); s.lineTo(cos(a1) * (r + e * 2.1), sin(a1) * (r + e * 2.1)); s.lineTo(cos(a1 + t) * r, sin(a1 + t) * r); s.lineTo(cos(a1) * (r - e * 2.1), sin(a1) * (r - e * 2.1)); s.lineTo(cos(a1) * (r - e), sin(a1) * (r - e)); s.absarc(0, 0, r - e, a1, a0, true); s.closePath(); return s; };

// Socles : la place de chacun autour de l'estrade, la moitié de chaque côté, en deux rangs.
export function place(i, n) { const g = Math.ceil(n / 2), s = i < g ? -1 : 1, k = i < g ? i : i - g; return [[5.35, 0, 1.7], [5.95, 1.1, -1.5], [6.95, 0, 1.2], [7.6, 1.1, -1.9]][k].map((v, j) => (j ? v : v * s)); }

export function construire(F) {
  const root = new THREE.Group(), anim = {}, pose = (o, x = 0, y = 0, z = 0, p = root) => { o.position.set(x, y, z); p.add(o); return o; }; root.position.y = Y;
  // ---------- Fond : nuit violette, rayons qui tournent, étoiles ----------
  const uT = { value: 0 }, fond = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: uT }, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float t; varying vec3 p; float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){ vec2 q = p.xy - vec2(0., 7.); float r = length(q) / 34., a = atan(q.y, q.x); vec3 c = mix(vec3(.17, .07, .50), vec3(.022, .014, .13), smoothstep(.05, .95, r));
        float k = sin(a * 9. + t * .22); c += vec3(.17, .08, .42) * smoothstep(-.12, .12, k) * smoothstep(1.05, .1, r) * .55;
        vec2 g = p.xy * .42, f = fract(g) - .5; float s = h(floor(g)); f -= (vec2(h(floor(g) + 3.), h(floor(g) + 7.)) - .5) * .6; c += vec3(1., .86, .5) * step(.86, s) * smoothstep(.1, .02, length(f)) * (.45 + .55 * sin(t * 2.4 + s * 80.)) * smoothstep(.18, .4, r);
        gl_FragColor = vec4(c, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); fond.renderOrder = -1; root.add(fond);
  // Les deux flèches de la case, en très grand, qui se courent après derrière les blocs.
  const embleme = new THREE.Group(); for (const [c, a] of [['#efe6ff', 0], ['#e63e62', PI]]) { const m = new THREE.Mesh(relief(arc(6.3, 0.52, 0.22, 2.55), 0.3, 0.16), toon({ color: c, emissive: c, emissiveIntensity: 0.1 })); m.rotation.z = a; embleme.add(m); } pose(embleme, 0, 4.4, -7);

  // ---------- Estrade ----------
  const dessus = canvasTexture(1024, 1024, (g) => {
    g.translate(512, 512); for (let i = 0; i < 24; i++) { g.fillStyle = i % 2 ? '#6d50dc' : '#7f63ec'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 512, (i / 24) * 2 * PI, ((i + 1.02) / 24) * 2 * PI); g.fill(); }
    for (const [r, l, c] of [[486, 26, '#ffc93c'], [330, 14, '#a58cff'], [150, 300, 'rgba(70,46,170,.35)']]) { g.lineWidth = l; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } });
  const sol = pose(new THREE.Mesh(new THREE.CircleGeometry(5.05, 72).rotateX(-PI / 2), toon({ map: dessus, roughness: 0.55 })), 0, 0.006); sol.receiveShadow = true;
  root.add(solid([part(disque(5.2, 0, 0.62, 0.16), '#6d50dc'), part(new THREE.TorusGeometry(5.2, 0.1, 12, 96).rotateX(PI / 2), OR, { p: [0, -0.08, 0] }), part(disque(10.6, -0.6, 0.7, 0.2), '#46309f'), part(new THREE.TorusGeometry(10.55, 0.11, 12, 120).rotateX(PI / 2), OR, { p: [0, -0.7, 0] }), part(tour([[0.001, -5], [2.6, -4.6], [6.4, -3], [9.4, -1.35], [10, -1.2]]), '#33227d')]));
  // Tapis de rebond : cadre doré et toile turquoise qui s'enfonce sous les pieds.
  const pilule = (r, l) => { const s = new THREE.Shape(); s.absarc(l, 0, r, -PI / 2, PI / 2); s.absarc(-l, 0, r, PI / 2, PI * 1.5); s.closePath(); return s; };
  root.add(solid([part(relief(pilule(1.1, 3.35), 0.12, 0.08).rotateX(-PI / 2), OR, { p: [0, 0.04, 0.5] })], { roughness: 0.4, metalness: 0.15 }));
  const uTape = { value: V(0, 0, 0) }, toile = new THREE.Mesh(new THREE.ShapeGeometry(pilule(0.98, 3.35), 24).rotateX(-PI / 2), toon({ color: '#28c4c4', roughness: 0.6 })); toile.receiveShadow = true;
  toile.material.onBeforeCompile = (s) => { s.uniforms.uTape = uTape; s.vertexShader = `varying vec2 vQ;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n vQ = position.xz;'); s.fragmentShader = `uniform vec3 uTape; varying vec2 vQ;\n${s.fragmentShader}`.replace('#include <color_fragment>', '#include <color_fragment>\n float ch = abs(fract((vQ.x + abs(vQ.y) * .7) * .9) - .5); diffuseColor.rgb *= 1. + .28 * step(.33, ch); float on = length(vQ - vec2(uTape.x, 0.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .95, .7), uTape.y * smoothstep(.16, 0., abs(on - uTape.z)));'); };
  pose(toile, 0, 0.262, 0.5);

  // ---------- Arche et ampoules ----------
  const arche = new THREE.CatmullRomCurve3([[-9.2, -0.6], [-9.3, 3.4], [-7.6, 7.2], [-4, 9.3], [0, 10], [4, 9.3], [7.6, 7.2], [9.3, 3.4], [9.2, -0.6]].map(([x, y]) => V(x, y, -4.2))), tube = (r, dz) => { const g = new THREE.TubeGeometry(arche, 90, r, 14); g.deleteAttribute('uv'); return g.translate(0, 0, dz); };
  root.add(solid([part(tube(0.42, 0), VIOLET), part(tube(0.13, 0.42), OR)]));
  const lieux = [...Array.from({ length: 34 }, (_, i) => arche.getPointAt((i + 0.5) / 34).add(V(0, 0, 0.58))), ...Array.from({ length: 34 }, (_, i) => { const a = (i / 33) * PI; return V(cos(a) * 5.3, -0.3, sin(a) * 5.3); }), ...Array.from({ length: 40 }, (_, i) => { const a = (i / 39) * PI; return V(cos(a) * 10.68, -0.95, sin(a) * 10.68); })];
  const ampoules = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 14, 10), new THREE.MeshBasicMaterial(), lieux.length), m4 = new THREE.Matrix4(), col = new THREE.Color(); ampoules.frustumCulled = false; lieux.forEach((p, i) => { ampoules.setMatrixAt(i, m4.makeTranslation(p.x, p.y, p.z)); ampoules.setColorAt(i, col.set('#fff')); }); root.add(ampoules);
  // Étoiles et pièces en pâte qui flottent au loin.
  const flotte = [[-8.6, 7.4, -9, 0.9, '#ffc62e'], [8.8, 8.2, -10, 1.1, '#ff7fc4'], [-12, 3.6, -9, 0.8, '#22c7c9'], [12.4, 3.4, -9, 0.85, '#ffc62e'], [-4.6, 9.4, -11, 0.6, '#ff8a2b'], [5, 10, -12, 0.7, '#7fb8ff']].map(([x, y, z, r, c], i) => { const o = new THREE.Mesh(relief(etoile(r), r * 0.22, r * 0.14), toon({ color: c, emissive: c, emissiveIntensity: 0.18, roughness: 0.5 })); return { o: pose(o, x, y, z), y, i }; });

  // ---------- Projecteurs ----------
  const degrade = canvasTexture(8, 128, (g) => { const d = g.createLinearGradient(0, 0, 0, 128); d.addColorStop(0, '#fff'); d.addColorStop(0.55, '#777'); d.addColorStop(1, '#181818'); g.fillStyle = d; g.fillRect(0, 0, 8, 128); });
  const cone = (c, r) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.25, r, 11, 40, 1, true).translate(0, 5.5, 0), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, map: degrade, color: c, ...ECLAT })); m.visible = false; root.add(m); return m; };
  const spots = [cone('#6a4a10', 1.25), cone('#6a4a10', 1.25)], rond = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd86a', transparent: true, opacity: 0.5, depthWrite: false })); m.visible = false; root.add(m); return m; });

  // ---------- Blocs ----------
  const corps = new RoundedBoxGeometry(COTE, COTE, COTE, 6, 0.3), aura = new RoundedBoxGeometry(COTE + 0.26, COTE + 0.26, COTE + 0.1, 5, 0.38), carre = (t) => new THREE.PlaneGeometry(t, t), cote = F.cote();
  const coinRond = 'float bord(vec2 u, float r){ vec2 q = abs(u - .5) - .5 + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }';
  const blocs = BLOCS.map((x, i) => {
    const g = pose(new THREE.Group(), x, HAUT, 0.5), or = toon({ color: OR, roughness: 0.32, metalness: 0.35, emissive: '#ff9a1f', emissiveIntensity: 0.16 }), c = new THREE.Mesh(corps, or); c.castShadow = true; g.add(c);
    const u = { a: { value: F.attente() }, b: { value: F.attente() }, k: { value: 0 }, flou: { value: 0 }, eclat: { value: 0 }, jour: { value: 1 } };
    const face = new THREE.Mesh(carre(1.78), new THREE.ShaderMaterial({ transparent: true, uniforms: u, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D a, b; uniform float k, flou, eclat, jour; varying vec2 u; ${coinRond}
        // Flou de vitesse : plusieurs lectures le long du défilement, pour un mouvement continu.
        vec3 lit(float y, vec2 gx, vec2 gy){ return y > 1. ? textureGrad(b, vec2(u.x, y - 1.), gx, gy).rgb : textureGrad(a, vec2(u.x, y), gx, gy).rgb; }
        void main(){ float d = bord(u, .16), l = fwidth(d); if (d > l) discard; vec2 gx = dFdx(u), gy = dFdy(u); vec3 c = vec3(0.); for (int i = 0; i < 7; i++) c += lit(clamp(u.y + k + flou * (float(i) / 6. - .5), .002, 1.998), gx, gy) / 7.; c *= jour;
          c = mix(c, vec3(1.), .14 * smoothstep(.0, .02, u.y - .74 - u.x * .12) * (1. - eclat)); c = mix(c, vec3(1., .97, .85), eclat); c = mix(c, vec3(.024, .014, .16), smoothstep(-.045 - l, -.045, d));
          gl_FragColor = vec4(c, 1. - smoothstep(0., l, d));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); face.position.z = COTE / 2 + 0.012; g.add(face);
    const flanc = new THREE.ShapeGeometry((() => { const s = new THREE.Shape(), a = 0.84, r = 0.26; s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.absarc(a - r, -a + r, r, -PI / 2, 0); s.lineTo(a, a - r); s.absarc(a - r, a - r, r, 0, PI / 2); s.lineTo(-a + r, a); s.absarc(-a + r, a - r, r, PI / 2, PI); s.lineTo(-a, -a + r); s.absarc(-a + r, -a + r, r, PI, PI * 1.5); return s; })(), 10), P = flanc.attributes.position, UV = flanc.attributes.uv; for (let q = 0; q < P.count; q++) UV.setXY(q, P.getX(q) / 1.68 + 0.5, P.getY(q) / 1.68 + 0.5);
    const mf = toon({ map: cote, roughness: 0.55 }); for (const [r, p] of [[[0, PI / 2, 0], [1, 0, 0]], [[0, -PI / 2, 0], [-1, 0, 0]], [[PI / 2, 0, 0], [0, -1, 0]], [[-PI / 2, 0, 0], [0, 1, 0]]]) { const m = new THREE.Mesh(flanc, mf); m.rotation.set(...r); m.position.set(...p).multiplyScalar(COTE / 2 + 0.01); g.add(m); }
    const halo = new THREE.Mesh(aura, new THREE.MeshBasicMaterial({ color: '#ffe14d', side: THREE.BackSide, fog: false })); halo.visible = false; g.add(halo);
    const badge = new THREE.Mesh(carre(0.86), new THREE.MeshBasicMaterial({ transparent: true, map: F.pastille('ok'), depthWrite: false })); badge.position.set(0, -COTE / 2 - 0.02, COTE / 2 + 0.16); badge.renderOrder = 3; g.add(badge);
    const role = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.53), new THREE.MeshBasicMaterial({ transparent: true, map: F.role(['Donne', 'Sort', 'Reçoit'][i]), depthWrite: false })); role.position.copy(badge.position).y -= 0.2; role.renderOrder = 3; g.add(role);
    return { g, x, u, or, halo, badge, role, mf };
  });

  // ---------- Pièces et étoiles qui volent ----------
  const face2 = new THREE.CylinderGeometry(0.27, 0.27, 0.1, 28).rotateX(PI / 2), et = relief(etoile(0.15), 0.02, 0.012), piece = solid([part(new THREE.TorusGeometry(0.27, 0.05, 10, 28), '#ffb61f'), part(face2, '#ffd23f'), part(et, '#ff9f1c', { p: [0, 0, 0.045] }), part(et, '#ff9f1c', { p: [0, 0, -0.045], r: [0, PI, 0] })], { emissive: '#ff9a1f', emissiveIntensity: 0.35, roughness: 0.35 });
  const pieces = new THREE.InstancedMesh(piece.geometry, piece.material, 40); pieces.frustumCulled = false; pieces.count = 0; pieces.castShadow = true; root.add(pieces);
  const cometes = Array.from({ length: 8 }, () => { const c = makeComet(); c.visible = false; root.add(c); return c; });

  // ---------- Socles ----------
  const geoSocle = new Map(), socles = [];
  const socle = (couleur, h) => { const g = new THREE.Group(), k = h > 0 ? 'h' : 'b'; if (!geoSocle.has(k)) geoSocle.set(k, tour([[0.001, -0.62 - 0.02], [0.92, -0.62], [0.96, -0.5], [0.86, -0.3], [0.8, 0.12 + h], [0.74, 0.22 + h], [0.6, 0.26 + h], [0.001, 0.26 + h]], 48)); g.add(solid([part(geoSocle.get(k), couleur), part(new THREE.TorusGeometry(0.8, 0.055, 10, 48).rotateX(PI / 2), OR, { p: [0, 0.14 + h, 0] })])); return g; };
  function joueurs(liste) { // liste : [couleur] dans l'ordre des places
    for (const s of socles) { s.g.removeFromParent(); s.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); s.t.dispose(); } socles.length = 0;
    liste.forEach((c, i) => { const [x, y, z] = place(i, liste.length), g = socle(c, y), t = F.plaque(), m = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.54), new THREE.MeshBasicMaterial({ map: t, transparent: true })); pose(g, x, 0, z); m.position.set(0, y - 0.12, 0.98); m.rotation.x = -0.08; g.add(m); socles.push({ g, t, x, y: y + 0.26, z, lu: '' }); });
  }

  const dq = new THREE.Quaternion(), de = new THREE.Euler(), dv = V(), ds = V();
  return Object.assign(anim, { root, blocs, spots, rond, socles, joueurs, cometes, uTape,
    montrePieces(l) { pieces.count = min(40, l.length); l.slice(0, 40).forEach(([x, y, z, a, s], i) => pieces.setMatrixAt(i, m4.compose(dv.set(x, y, z), dq.setFromEuler(de.set(a * 0.4, a, 0)), ds.setScalar(s)))); pieces.instanceMatrix.needsUpdate = true; },
    bouge(t, fete) { // fete : ampoules qui clignotent plus vite
      uT.value = t; embleme.rotation.z = -t * 0.16; for (const { o, y, i } of flotte) { o.position.y = y + sin(t * 0.9 + i * 2) * 0.3; o.rotation.set(sin(t * 0.7 + i) * 0.2, sin(t * 0.5 + i * 1.7) * 0.5, sin(t * 0.6 + i) * 0.15); }
      const p = Math.floor(t * (fete ? 9 : 4)); lieux.forEach((_, i) => ampoules.setColorAt(i, col.set((i + p) % 3 ? '#ffb52e' : '#fffbe0').multiplyScalar((i + p) % 3 ? 0.8 : 1.25))); ampoules.instanceColor.needsUpdate = true;
    } });
}
