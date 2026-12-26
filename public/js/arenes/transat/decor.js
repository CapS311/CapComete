// La plage de Transat en commun : le crabe au parasol géant, les transats qui mordent, la mer (objets sculptés dans blender/transat.py et blender/plage.py). Construit une seule fois.
import * as THREE from 'three';
import { TRANSAT as K } from '/shared/transat.js';
import { packMaterials, packMeshes } from '../../brume/paquet.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
const PI = Math.PI, COULEURS = ['#ff5f95', '#ffd23f', '#29c4c9', '#ff8a3d', '#8f6df0', '#5fd06a'];

export function construire(pack, plage, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), geo = (n) => pack.find((p) => p.name === n).geo;
  const pose = (n, x = 0, y = 0, z = 0, ry = 0, s = 1, ombre = true, dans = root) => { const g = packMeshes(pack.filter((p) => p.name === n), M); if (!ombre) g.traverse((o) => { o.castShadow = false; }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); dans.add(g); return g; };
  const lot = (n, k, ombre = true) => { const m = new THREE.InstancedMesh(geo(n), M.uni, k); m.frustumCulled = false; m.castShadow = m.receiveShadow = ombre; m.count = 0; m.setColorAt(0, new THREE.Color('#ffffff')); root.add(m); return m; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), ton = new THREE.Color(), blanc = new THREE.Color('#ffffff');
  const met = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => { m.setMatrixAt(m.count, m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz))); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  const montre = (...l) => { for (const m of l) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
  // La plage : mêmes objets que Vent de face (blender/plage.py), rangés autrement
  const uT = { value: 0 }, MER = -0.25, doux = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, relief = (x, z) => doux(-9, -15, z) * (1 - doux(-19, -27, z)) * (1 + 0.7 * Math.sin(x * 0.35 + 1) + 0.35 * Math.sin(x * 0.83)) - 1.7 * doux(4.8, 10.5, z);
  const coin = (n, x, z, s = 1, ry = 0, y = relief(x, z), ombre = true) => { const g = packMeshes(plage.filter((p) => p.name === n), M); if (!ombre) g.traverse((o) => { o.castShadow = false; }); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = ry; root.add(g); return g; };
  coin('plage', 0, 0, 1, 0, 0, false); coin('cabine_a', -10.6, -11, 1.05, 0.2); coin('cabine_b', -6.8, -11.6, 1.05, 0.06); coin('cabine_c', 7, -11.6, 1.05, -0.06); coin('poste', 11, -9.4, 1.05, -0.35);
  const palmiers = [[-14.5, -8.5, 1.1, 0.4], [14.8, -11.5, 1.15, 2.1], [-3.2, -14, 1.05, 1.2], [3.4, -14.4, 1.1, 3], [-15, -1.8, 0.9, 5], [15, -3.4, 0.95, 3.4]].map(([x, z, s, a]) => coin('palmier', x, z, s, a));
  coin('glaciere', -11, -3.4, 1, 0.6); coin('radio', 11.2, -2.4, 1, -0.6); coin('chateau', -11.2, 2, 0.95, 0.4); coin('seau', -10.4, 4, 0.9, 0.8); coin('surf_a', -3.1, -9.7, 1.05, 0.15).rotation.z = 0.1; coin('surf_b', 3.2, -9.8, 1.05, -0.1).rotation.z = -0.08; coin('ballon', 11.2, 2.2, 1.5); const canard = coin('canard', 11.6, 8.4, 1, -0.7, MER);
  coin('ile', -34, -62, 1.9, 0.6, MER); coin('ile', 30, -78, 2.4, 2.2, MER); const voiliers = [[-10, -46, 1.1, 0.5], [16, -58, 1.3, -0.4]].map(([x, z, s, a]) => coin('voilier', x, z, s, a, MER)); pose('creme', 10.9, 0, 0.2, 0.3, 0.95); pose('creme', -11.8, 0, -0.7, 0.4, 0.8); pose('bouee', -12.2, 0, 4.6, 0.3, 0.9);
  const eau = new THREE.Mesh(new THREE.PlaneGeometry(700, 500, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { t: uT, fond: { value: new THREE.Color('#0f86d8') }, clair: { value: new THREE.Color('#2fd0dc') }, sable: { value: new THREE.Color('#a8f2dc') }, loin: { value: new THREE.Color('#7fd0ff') } },
    vertexShader: 'varying vec3 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float t; uniform vec3 fond, clair, sable, loin; varying vec3 p;
      vec2 h(vec2 q){ return fract(sin(vec2(dot(q, vec2(127.1, 311.7)), dot(q, vec2(269.5, 183.3)))) * 43758.5453); }
      float cell(vec2 q){ vec2 i = floor(q), f = fract(q); float a = 8., b = 8.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = h(i + g); o = .5 + .38 * sin(t * .55 + 6.283 * o); float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }
      void main(){
        float r = -1.7 * smoothstep(4.8, 10.5, p.z) - 3.2 * smoothstep(21., 31., -p.z) - 3.4 * smoothstep(25., 36., -p.x) - 3.4 * smoothstep(30., 42., p.x), d = p.y - r + sin(p.x * .8 + t * .5) * .02 + sin(p.x * 2.3 - t * .8) * .012;
        vec3 c = mix(sable, clair, smoothstep(.05, .9, d)); c = mix(c, fond, smoothstep(.8, 3.2, d) * .8 + .2 * smoothstep(14., 60., max(p.z, -p.z - 20.)));
        float m = 1. - smoothstep(.0, .15, cell(p.xz * .5 + vec2(t * .04, 0.) + .4 * vec2(sin(p.z * .9 + t * .4), sin(p.x * .8 - t * .35)))); c += m * .16 * smoothstep(90., 25., length(p.xz)) * smoothstep(.1, .5, d);
        float o = fract(d * 1.5 + t * .1); float e = smoothstep(.13, 0., abs(o - .5)) * smoothstep(1.4, .2, d) * .5; e = max(e, smoothstep(.12, .03, d)); c = mix(c, vec3(1.1), e);
        gl_FragColor = vec4(mix(c, loin, smoothstep(90., 230., -p.z)), clamp(max(e, .35 + d * .9), 0., 1.) * smoothstep(.0, .02, d)); }` })); eau.frustumCulled = false; root.add(eau);

  // Le crabe porte le parasol géant : c'est lui qui promène l'ombre
  const porteur = new THREE.Group(), crabe = packMeshes(plage.filter((p) => p.name === 'crabe'), M), fut = new THREE.Group(), mat = pose('mat', 0, 0, 0, 0, 1, false, fut), toile = pose('toile', 0, 0, 0, 0, 1, false, fut); crabe.scale.setScalar(2.5); fut.position.set(0, 1.1, 0); fut.scale.setScalar(0.66); mat.scale.y = 0.42; toile.position.y = -4.6; porteur.add(crabe, fut); root.add(porteur);
  const forme = new THREE.Shape(); for (let i = 0; i <= 144; i++) { const a = i / 144 * PI * 2, r = 1 + 0.05 * Math.abs(Math.sin(a * 6)) - 0.02; forme[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  const plate = (c, opacity, ordre) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(forme).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity, depthWrite: false, toneMapped: false })); m.renderOrder = ordre; root.add(m); return m; }, bord = plate('#ffffff', 0.7, 1), tache = plate('#4a3cc0', 0.68, 2);
  const lots = { basbois: lot('basbois', 8), bastoile: lot('bastoile', 8), hautbois: lot('hautbois', 8), hauttoile: lot('hauttoile', 8), pattes: lot('patte', 32), bouees: lot('bouee', 8), perles: lot('perle', 200, false), anneaux: lot('anneau', 40, false), bulles: lot('bulle', 520, false) }, cocktail = pose('cocktail', 0, 0, 0, 0, 0.62); cocktail.visible = false;
  // Un transat : base (place, sens, bascule), assise relevée de « bas », dossier penché en arrière de « haut », pas : marche des pattes
  const base = new THREE.Matrix4(), H = 0.5, HZ = -0.42;
  const met2 = (m, x, y, z, rx, ry, rz, s, c) => { m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.setScalar(s)).premultiply(base); m.setMatrixAt(m.count, m4); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  function transat(x, y, z, ang, bascule, s, bas, haut, pas, c) {
    base.compose(at.set(x, y, z), q.setFromEuler(e3.set(bascule, ang, 0, 'YXZ')), un.setScalar(s)); met2(lots.basbois, 0, H, HZ, -bas, 0, 0, 1); met2(lots.bastoile, 0, H, HZ, -bas, 0, 0, 1, c); met2(lots.hautbois, 0, H, HZ, -haut, 0, 0, 1); met2(lots.hauttoile, 0, H, HZ, -haut, 0, 0, 1, c);
    for (let i = 0; i < 4; i++) { const g = i % 2 ? 1 : -1, w = Math.sin(pas + i * 2.2); met2(lots.pattes, g * 0.6, H + Math.max(0, w) * 0.12, HZ + (i < 2 ? 0.12 : 0.95), 0, (g > 0 ? 0 : PI) + w * 0.3, 0, 0.95); }
  }
  const pancarte = () => { const c = document.createElement('canvas'); c.width = 420; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: c.getContext('2d'), t, cle: '', vie: 0 }; };
  const gains = Array.from({ length: 10 }, pancarte), ecris = (e, texte, fond, encre = '#ffffff') => { const cle = texte + fond + encre; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, 420, 160); c.font = '78px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = fond; c.strokeText(texte, 210, 84); c.fillStyle = encre; c.fillText(texte, 210, 84); e.t.needsUpdate = true; };
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, met, montre, ...lots, lots: Object.values(lots), transat, cocktail, porteur, gains, ecris, H, HZ, MER,
    // t : temps ; o : ombre [x, z, rayon] ; final : le crabe vient abriter le vainqueur ; entree : parasol brandi bien haut
    anime(t, dt, o, final, entree) {
      uT.value = t; eau.position.y = MER + Math.sin(t * 0.75) * 0.05; canard.position.y = eau.position.y + 0.1; canard.rotation.set(Math.sin(t * 1.1) * 0.06, -0.7 + Math.sin(t * 0.21) * 0.6, Math.sin(t * 1.4) * 0.07); palmiers.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.3 + i * 2) * 0.025; }); voiliers.forEach((v, i) => { v.rotation.z = Math.sin(t * 0.8 + i * 2) * 0.05; });
      const k = 1 - Math.exp(-dt * 7), ax = porteur.position.x, bx = final ? 0 : o[0] * 0.92, bz = final ? -2.3 : -7.7 + o[1] * 0.12; porteur.position.x += (bx - ax) * k; porteur.position.z += (bz - porteur.position.z) * k; const v = Math.min(4, Math.abs(porteur.position.x - ax) / Math.max(dt, 0.001)); porteur.position.y = Math.abs(Math.sin(t * 13)) * Math.min(0.16, v * 0.07); crabe.rotation.z = Math.sin(t * 13) * Math.min(0.09, v * 0.04);
      const h = mat.scale.y + ((final || entree ? 0.66 : 0.42) - mat.scale.y) * k; mat.scale.y = h; toile.position.y = -7.9 * (1 - h); fut.rotation.set(final ? 0.2 : 0.2 + o[1] * 0.02, 0, (final ? 0 : -(o[0] * 0.92 - porteur.position.x) * 0.2) + Math.sin(t * 1.7) * 0.02); const r = final ? 1.1 : Math.max(0.34, o[2] / 2.5); toile.scale.set(r, 1, r); const s = Math.max(0.001, final ? 2.6 : o[2]); for (const [m, e, y] of [[bord, 0.12, 0.05], [tache, 0, 0.06]]) { m.position.set(final ? 0 : o[0], y, final ? 0.3 : o[1]); m.scale.set(s + e, 1, s + e); m.rotation.y = t * 0.08; }
    } };
}
