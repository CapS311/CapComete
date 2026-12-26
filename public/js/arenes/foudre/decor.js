// Le toit du château-laboratoire : terrasse, machines, village et Nuée d'orage (objets sculptés dans blender/foudre.py). Construit une seule fois.
import * as THREE from 'three';
import { ANTENNE, OBJETS } from '/shared/foudre.js';
import { packMaterials, packMeshes } from '../../brume/paquet.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
export const BOBINES = [V(-8.1, 6.2, -5.8), V(8.1, 6.2, -5.8)], BOULE = V(ANTENNE[0], 1.65, ANTENNE[1]);
const PLUMES = ['#ff9f7a', '#7fd8c8', '#ffd23f', '#c5a0ff', '#8fc0ff', '#ff9fd0'], GARG = 15, PI = Math.PI, S = 9;

// Éclairs et étincelles : rubans en zigzag, blancs au milieu, toujours tournés vers la caméra.
function rubans(n) {
  const root = new THREE.Group(), a = V(), b = V(), d = V(), c = V(), p = V(), vue = V(), liste = Array.from({ length: n }, () => {
    const g = new THREE.BufferGeometry(), pos = new Float32Array((S + 1) * 4 * 3), idx = []; g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array((S + 1) * 4 * 3), 3));
    for (let l = 0; l < 2; l++) for (let i = 0; i < S; i++) { const o = l * (S + 1) * 2 + i * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, toneMapped: false })); m.frustumCulled = false; m.visible = false; root.add(m); return m;
  });
  let k = 0; const ton = new THREE.Color();
  return { root, debut() { k = 0; }, fin() { for (let i = k; i < n; i++) liste[i].visible = false; },
    // w : largeur, amp : ampleur du zigzag, g : graine (la forme change avec elle)
    trace(A, B, w, amp, couleur, g, camera) {
      if (k >= n) return; const m = liste[k++]; m.visible = true; const P = m.geometry.attributes.position, C = m.geometry.attributes.color; ton.set(couleur); d.copy(B).sub(A); vue.copy(camera.position).sub(a.copy(A).add(B).multiplyScalar(0.5)).normalize(); c.crossVectors(d, vue).normalize(); b.crossVectors(c, d).normalize();
      for (let i = 0; i <= S; i++) {
        const u = i / S, e = Math.sin(u * PI) ** 0.5, z = ((i % 2 ? 1 : -1) * (0.45 + alea(i, g) * 0.55) + (alea(i, g + 5) - 0.5)) * amp * e, lar = w * (1.05 - u * 0.4) * (0.75 + alea(i, g + 9) * 0.5) * (i === 0 || i === S ? 0.35 : 1);
        for (let l = 0; l < 2; l++) { const q = lar * (l ? 0.42 : 1), o = l * (S + 1) * 2 + i * 2; p.copy(A).addScaledVector(d, u).addScaledVector(c, z).addScaledVector(b, (alea(i, g + 3) - 0.5) * amp * e * 0.4).addScaledVector(vue, l * 0.06); P.setXYZ(o, p.x - c.x * q, p.y - c.y * q, p.z - c.z * q); P.setXYZ(o + 1, p.x + c.x * q, p.y + c.y * q, p.z + c.z * q); for (const j of [o, o + 1]) l ? C.setXYZ(j, 1, 1, 0.94) : C.setXYZ(j, ton.r, ton.g, ton.b); }
      }
      P.needsUpdate = C.needsUpdate = true;
    } };
}

// Deux leurres sans modèle Blender : l'éclair au chocolat et l'éclair en carton.
function patisserie() {
  const g = new THREE.Group(), pate = (c, r = 0.55) => new THREE.MeshStandardMaterial({ color: c, roughness: r, emissive: c, emissiveIntensity: 0.15 }), forme = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  const chou = forme(new THREE.CapsuleGeometry(0.36, 1.15, 10, 24), pate('#eda24e', 0.7), 0, 0, 0), choco = forme(new THREE.CapsuleGeometry(0.31, 1.08, 10, 24), pate('#5e2c17', 0.25), 0, 0.12, 0.16); chou.rotation.z = choco.rotation.z = PI / 2;
  const creme = pate('#fff3d6', 0.5), filet = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => V(-0.6 + i * 0.15, 0.17 + (i % 2 ? 0.1 : -0.1), 0.45))); forme(new THREE.TubeGeometry(filet, 48, 0.035, 8), creme, 0, 0, 0); for (const s of [-1, 1]) forme(new THREE.SphereGeometry(0.17, 18, 14), creme, s * 0.88, -0.04, 0.04);
  return g;
}
function carton() {
  const g = new THREE.Group(), zig = [[0.2, 1], [-0.52, -0.1], [-0.06, -0.1], [-0.24, -1], [0.54, 0.24], [0.08, 0.24], [0.56, 1]], decoupe = (k, z, ep, c) => { const f = new THREE.Shape(zig.map(([x, y]) => new THREE.Vector2(x * k, y * k))), m = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: ep, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.04, bevelSegments: 4 }), new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, emissive: c, emissiveIntensity: 0.3 })); m.position.z = z; m.castShadow = true; g.add(m); };
  decoupe(1.12, -0.12, 0.08, '#b57a45'); decoupe(0.94, 0.04, 0.05, '#ffd21f');
  const blanc = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 }), noir = new THREE.MeshStandardMaterial({ color: '#2b2140', roughness: 0.3 }); for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 14), blanc), p = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), noir); o.position.set(0.09 + s * 0.17, 0.4, 0.15); p.position.set(0.09 + s * 0.13, 0.36, 0.28); g.add(o, p); }
  return g;
}

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), geo = (n) => pack.find((p) => p.name === n).geo;
  const model = (n, ombre = true) => { const g = packMeshes(pack.filter((p) => p.name === n), M); g.traverse((o) => { if (!ombre) o.castShadow = false; }); return g; };
  const pose = (n, x, y, z, ry = 0, s = 1, ombre = true, dans = root) => { const g = model(n, ombre); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); dans.add(g); return g; };
  const lot = (n, k, ombre, mat = M.uni) => { const m = new THREE.InstancedMesh(geo(n), mat, k); m.frustumCulled = false; m.castShadow = ombre; m.receiveShadow = ombre; m.count = 0; root.add(m); return m; };
  pose('terrasse', 0, 0, 0); pose('antenne', ANTENNE[0], 0, ANTENNE[1]); for (const p of BOBINES) pose('bobine', p.x, 0, p.z);
  pose('alambic', -4.1, 0, -8.2, 0.25, 0.9); const machine = pose('machine', 3.4, 0, -8.5, -0.22, 0.85), aiguille = pose('aiguille', 0.6, 2.75, 1.0, 0, 1, false, machine), roues = [pose('roue', -1.75, 2.7, 0.5, 0, 1, false, machine), pose('roue2', -1.9, 0.95, 0.55, 0, 1, false, machine)];
  // Village et vallée, tout en bas
  pose('vallee', 0, 0, 0, 0, 1, false); for (let i = 0; i < 24; i++) { const k = i % 4, loin = i > 13, x = loin ? -58 + (i - 14) * 12.5 + alea(i, 1) * 5 : (i % 2 ? 1 : -1) * (15 + (i >> 1) * 4.6 + alea(i, 1) * 3), z = loin ? -48 - alea(i, 2) * 16 : -13 - alea(i, 2) * 24; pose(`maison${k}`, x, -14, z, (alea(i, 3) - 0.5) * 0.9 - x * 0.008, 1.35 + alea(i, 4) * 0.5, false); }
  // Plafond d'orage et nuages de l'horizon
  const ciel = Array.from({ length: 34 }, (_, i) => { const haut = i < 20; return [(alea(i, 5) - 0.5) * (haut ? 120 : 190), haut ? 23 + alea(i, 6) * 9 : 9 + alea(i, 6) * 6, haut ? -32 - alea(i, 7) * 40 : -105, (haut ? 1.9 : 2.2) + alea(i, 8) * 1.2, i]; }), nuages = lot('nuage', ciel.length, false); nuages.count = ciel.length; ciel.forEach((_, i) => nuages.setColorAt(i, new THREE.Color(i < 20 ? ['#8f86ee', '#a78cf0', '#7f8df0', '#c79af0'][i % 4] : ['#ffd9a8', '#ffc2c8', '#ffe6b0'][i % 3])));
  // Gargouilles et parapluies, sur les créneaux
  const gargouilles = lot('gargouille', GARG, true), parapluies = lot('parapluie', GARG, true); gargouilles.count = parapluies.count = GARG; for (let i = 0; i < GARG; i++) { gargouilles.setColorAt(i, new THREE.Color(['#b9c8ff', '#a8e0dc', '#d9c2ff', '#ffd6c2'][i % 4])); parapluies.setColorAt(i, new THREE.Color(PLUMES[i % 6])); }
  // La Nuée : corps, puis visage posé dessus
  const nuee = new THREE.Group(); root.add(nuee); const corps = pose('nuee', 0, 0, 0, 0, 1, false, nuee), visage = new THREE.Group(); nuee.add(visage);
  const yeux = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 1.32, 0.95, 2.35); g.scale.setScalar(0.98); visage.add(g); pose('oeil', 0, 0, 0, 0, 1, false, g); const pupille = pose('pupille', 0, 0, 0.98, 0, 1, false, g), coeur = pose('coeur', 0, 0, 1.08, 0, 0.95, false, g), paupiere = pose('paupiere', 0, 0, 0, 0, 1, false, g), sourcil = pose('sourcil', 0, 1.35, 0.75, 0, 1, false, g); return { s, g, pupille, coeur, paupiere, sourcil }; }), bouche = pose('bouche', 0, -0.62, 3.0, 0, 1, false, visage);
  const leurres = Array.from({ length: OBJETS }, (_, i) => { const g = i < 6 ? pose(`leurre${i}`, 0, 0, 0, 0, 1) : i === 6 ? patisserie() : carton(); if (i > 5) root.add(g); g.visible = false; return g; });
  // Socles, cercles de couleur, écrans, petits nuages des perdants
  const socles = lot('socle', 8, true), cercles = lot('cercle', 8, false), trappes = lot('trappe', 8, false), nuelles = lot('nuelle', 8, false), coeurs = lot('coeur', 60, false), eclats = lot('eclat', 300, false); eclats.setColorAt(0, new THREE.Color());
  const ecrans = Array.from({ length: 8 }, () => { const c = document.createElement('canvas'); c.width = 288; c.height = 134; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.75), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); root.add(m); return { m, c: c.getContext('2d'), t, cle: '' }; });
  const arcs = rubans(20); root.add(arcs.root); const lampe = new THREE.PointLight('#fff2b0', 0, 42, 1.7); lampe.position.set(0, 5, 3.4); root.add(lampe);
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(1, 1, 1);
  return { root, M, geo, nuee, corps, visage, yeux, bouche, leurres, socles, cercles, trappes, nuelles, coeurs, eclats, ecrans, arcs, lampe,
    // Texte d'un écran de socle : grand, petit, fond. Redessiné seulement s'il change.
    ecris(i, grand, petit, fond, encre = '#fff8e6') { const e = ecrans[i], cle = `${grand}|${petit}|${fond}`; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.fillStyle = fond; c.fillRect(0, 0, 288, 134); c.fillStyle = encre; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${petit ? 88 : 122}px "Lilita One", sans-serif`; c.fillText(grand, 144, petit ? 45 : 73); if (petit) { c.font = '46px "Lilita One", sans-serif'; c.fillText(petit, 144, 109); } e.t.needsUpdate = true; },
    // joie : 0 à 1, les gargouilles sautent ; abri : 0 à 1, elles ouvrent leur parapluie ; volts : 0 à 1, l'aiguille du cadran
    anime(t, dt, joie, abri, volts) {
      ciel.forEach(([x, y, z, s, i], k) => { nuages.setMatrixAt(k, m4.compose(at.set(x + Math.sin(t * 0.05 + i) * 4, y + Math.sin(t * 0.3 + i * 1.7) * 0.4, z), q.identity(), un.set(s, s * 0.85, s))); }); nuages.instanceMatrix.needsUpdate = true;
      roues[0].rotation.z = t * (0.7 + volts * 2); roues[1].rotation.z = -t * (1 + volts * 2.8); aiguille.rotation.z = 1.7 - 3.4 * volts + Math.sin(t * 23) * 0.05 * (0.4 + volts);
      for (let i = 0; i < GARG; i++) { const a = 1.32 + (i + 0.5) / GARG * (2 * PI - 2.64), h0 = 0.98, saut = Math.max(0, Math.sin(t * (5 + alea(i, 16) * 2) + i * 1.9)) * joie * 0.55, x = Math.sin(a) * 11.4, z = Math.cos(a) * 11.4, vers = Math.atan2(-x, 5 - z); gargouilles.setMatrixAt(i, m4.compose(at.set(x, h0 + saut, z), q.setFromEuler(e3.set(0, vers + Math.sin(t * 0.8 + i) * 0.2, Math.sin(t * 1.7 + i) * 0.05)), un.setScalar(0.92 + alea(i, 17) * 0.2))); const o = Math.max(0.12, abri); parapluies.setMatrixAt(i, m4.compose(at.set(x + Math.cos(vers) * 0.45, h0 + saut + 0.62 + 0.3 * abri, z - Math.sin(vers) * 0.45), q.setFromEuler(e3.set(0, 0, -0.12 + Math.sin(t * 2 + i) * 0.06)), un.set(0.25 + o, 1, 0.25 + o))); } gargouilles.instanceMatrix.needsUpdate = parapluies.instanceMatrix.needsUpdate = true;
    } };
}
