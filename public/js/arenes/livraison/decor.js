// L'usine de Livraison Express : machines, colis, robots et tapis roulants (objets sculptés dans blender/livraison.py). Construite une seule fois.
import * as THREE from 'three';
import { TEAM_COLORS } from '/shared/content.js';
import { LIVRAISON as K, COTE, sens } from '/shared/livraison.js';
import { packMaterials, packMeshes } from '../../brume/paquet.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI; export const BOUTONS = ['#ffd23f', '#b07aff', '#ff4f6a'], RUBANS = ['#4fd06a', '#ffc21f', '#ff3b3b'];

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), geo = (n) => pack.find((p) => p.name === n).geo;
  const pose = (n, x = 0, y = 0, z = 0, ry = 0, s = 1, ombre = true) => { const g = packMeshes(pack.filter((p) => p.name === n), M); if (!ombre) g.traverse((o) => { o.castShadow = false; }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); root.add(g); return g; };
  const lot = (n, k, ombre = true) => { const m = new THREE.InstancedMesh(geo(n), M.uni, k); m.frustumCulled = false; m.castShadow = m.receiveShadow = ombre; m.count = 0; m.setColorAt(0, new THREE.Color('#ffffff')); root.add(m); return m; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), ton = new THREE.Color(), blanc = new THREE.Color('#ffffff'), base = new THREE.Matrix4();
  const range = (m, c) => { if (m.count >= m.instanceMatrix.count) return; m.setMatrixAt(m.count, m4); m.setColorAt(m.count++, c ? ton.set(c) : blanc); };
  const met = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => { m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz)); range(m, c); };
  const repere = (x, y, z, rx, ry, rz, s = 1) => base.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.setScalar(s)), met2 = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null) => { m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz)).premultiply(base); range(m, c); };
  const montre = (l) => { for (const m of l) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
  // Décor fixe
  pose('sol', 0, 0, 0, 0, 1, false); pose('mur', 0, 0, -10.2, 0, 1, false); for (const x of [-13.4, -8.9, -4.4, 4.4, 8.9, 13.4]) pose('etagere', x, -0.32, -8.3); pose('gyro', 0, -0.32, -7.7, 0, 1.15);
  pose('chariot', -15, -0.32, -4.4, 0.5, 1.15); pose('palette', -14.6, -0.32, 0.4, 0.15, 1.1); pose('palette', -13.9, -0.32, 6.4, -0.3); pose('palette', 14.6, -0.32, -5.6, 0.3, 1.05); pose('chariot', 13.6, -0.32, 6.9, PI - 0.4); for (const [x, z] of [[-13.6, -2], [-13.6, 3.2], [2.3, -7.4], [-2.3, -7.4], [-13.4, -6.6]]) pose('cone', x, -0.32, z);
  for (const x of K.PLACES) pose('sable', x, 0.02, 0, 0, 0.9); pose('ventilo', 6.9, 0.2, 0, 0, 1.3);
  for (const t of [0, 1]) { const s = COTE[t]; pose('bati', K.PISTON[0], 0.02, s * 3.95, s > 0 ? PI : 0); pose('panier', 12.7, -0.1, s * 4.7, 0, 1.05); for (const [x, z] of K.BOUTONS) pose('socle', x, 0.12, s * z); }
  const L = { portes: lot('porte', 4), poteaux: lot('poteau', 8), boutons: lot('bouton', 6), rouleaux: lot('rouleau', 2), tetes: lot('tete', 2), tiges: lot('tige', 2), pales: lot('pale', 3), domes: lot('dome', 1, false), camions: lot('camion', 2), cartons: lot('colis', 90), rubans: lot('ruban', 90), etoiles: lot('etoile', 20), meches: lot('meche', 30), gouttes: lot('goutte', 12, false), caisses: lot('caissef', 8), robots: lot('robot', 4), robotes: lot('robote', 4), roues: lot('roue', 4), bras: lot('brasr', 8), casquettes: lot('casquette', 4), anneaux: lot('anneau', 40, false), bulles: lot('bulle', 520, false) };
  // Tapis roulants : une image de lattes et de flèches qui défile, verte vers le camion, corail vers le départ
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#6d7290'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#5a5f7c'; for (let i = 0; i < 4; i++) g.fillRect(i * 32, 0, 5, 128); const c2 = document.createElement('canvas'); c2.width = c2.height = 128; const g2 = c2.getContext('2d'); g2.strokeStyle = '#ffffff'; g2.lineWidth = 20; g2.lineCap = g2.lineJoin = 'round'; g2.beginPath(); g2.moveTo(42, 28); g2.lineTo(82, 64); g2.lineTo(42, 100); g2.stroke();
  const image = (cv) => { const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(4, 1); return t; }, lattes = image(c), fleches = image(c2), lg = K.TAPIS[1] - K.TAPIS[0], files = [];
  const plaque = new THREE.PlaneGeometry(lg, 1).rotateX(-PI / 2), sol = new THREE.MeshStandardMaterial({ map: lattes, roughness: 0.75 }); for (const t of [0, 1]) for (const f of [0, 1]) { const [a, b] = f ? [2.17, 3.48] : [0.56, 2.03], o = new THREE.Group(), m = new THREE.MeshBasicMaterial({ map: fleches, transparent: true, depthWrite: false }), bas = new THREE.Mesh(plaque, sol), haut = new THREE.Mesh(plaque, m); bas.receiveShadow = true; haut.position.y = 0.015; o.add(bas, haut); o.scale.z = b - a; o.position.set((K.TAPIS[0] + K.TAPIS[1]) / 2, -0.03, COTE[t] * (a + b) / 2); root.add(o); files.push({ o, m, f }); }
  const VA = new THREE.Color('#7dffa0'), VIENT = new THREE.Color('#ff8a7a');
  // Lumière tournante du gyrophare
  const faisceaux = new THREE.Group(), lueur = new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }); for (const s of [0, PI]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.9, 4.2, 24, 1, true).translate(0, -2.1, 0).rotateZ(PI / 2), lueur); f.rotation.y = s; faisceaux.add(f); } faisceaux.position.set(0, 0.9, -7.7); root.add(faisceaux);
  const pancarte = () => { const k = document.createElement('canvas'); k.width = 420; k.height = 160; const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: k.getContext('2d'), t, cle: '', vie: 0 }; };
  const gains = Array.from({ length: 10 }, pancarte), ecris = (e, texte, fond, encre = '#ffffff') => { const cle = texte + fond + encre; if (e.cle === cle) return; e.cle = cle; const k = e.c; k.clearRect(0, 0, 420, 160); k.font = '74px "Lilita One", sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round'; k.lineWidth = 26; k.strokeStyle = fond; k.strokeText(texte, 210, 84); k.fillStyle = encre; k.fillText(texte, 210, 84); e.t.needsUpdate = true; };
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  // Un colis : k sorte ; angles : penche en x et en z, puis tourne
  const colis = (k, x, y, z, lx = 0, lz = 0, ry = 0, s = 1, t = 0) => { base.makeRotationFromEuler(e3.set(lz, 0, -lx, 'XYZ')).setPosition(x, y, z); const feu = k === 2 && Math.sin(t * 13) > 0; met2(L.cartons, 0, 0, 0, 0, ry, 0, s, s, s, k === 1 ? '#ffe28a' : feu ? '#ff9a8a' : null); met2(L.rubans, 0, 0, 0, 0, ry, 0, s, s, s, feu ? '#ffe14a' : RUBANS[k]); if (k === 1) met2(L.etoiles, 0, 0, 0, 0, ry, 0, s); if (k === 2) met2(L.meches, 0, 0, 0, 0, ry, 0, s); };
  let pale = 0; const vire = [0, 0];
  return {
    root, met, met2, repere, montre, colis, ...L, lots: Object.values(L), gains, ecris,
    // Machines : x : état du serveur ; o : portes lissées ; h : tour des machines ; alerte : gyrophare rouge
    machines(x, t, dt, { portes, zr, pi, enfonce, alerte }) {
      lattes.offset.x = -(t * K.TAPIS[2] / lg * 4) % 1; fleches.offset.x = lattes.offset.x; const reste = K.TAPIS[3] - x.t % K.TAPIS[3], clignote = reste < 1.2 && Math.sin(t * 22) > 0; for (const { o, m, f } of files) { const s = sens(x.t, f); o.rotation.y = s > 0 ? 0 : PI; m.color.copy(s > 0 ? VA : VIENT); m.opacity = clignote ? 0.15 : 0.95; }
      for (const e of [0, 1]) {
        const s = COTE[e]; K.PORTES.forEach((d, i) => { met(L.portes, d, 0.02 - 1.22 * portes[e][i], s * 2.03, 0, 0, 0, 1, 1, 1, null); for (const z of [0.36, 3.66]) met(L.poteaux, d, 0.02, s * z, 0, 0, 0, 1, 1, 1, BOUTONS[i]); });
        K.BOUTONS.forEach(([bx, bz], i) => { const pret = i < 2 || x.s[e] <= 0; met(L.boutons, bx, 0.3 - 0.2 * enfonce[e][i] - (pret ? 0 : 0.14 * Math.min(1, x.s[e])), s * bz, 0, 0, 0, pret ? 1.12 : 1, undefined, undefined, i < 2 ? (portes[e][i] > 0.5 ? '#6dff8a' : BOUTONS[i]) : pret ? BOUTONS[2] : '#9a94b0'); if (i === 2 && pret) { const y = 1.15 + Math.sin(t * 4) * 0.1; if (x.k[e]) met(L.caisses, bx, y, s * bz, 0, t, 0, 0.5); else met(L.pales, bx, y + 0.15, s * bz, -0.7, 0, t * 5, 0.7, 0.7, 0.7, '#8ff5ff'); } });
        met(L.rouleaux, K.ROULEAU[0], 0.42, s * zr, s * zr / 0.42, 0, 0, 1, 1, 1); const z = 3.62 - K.PISTON[1] * pi; met(L.tetes, K.PISTON[0], 0.02, s * z, 0, s > 0 ? 0 : PI, 0); met(L.tiges, K.PISTON[0], 0.02, s * (z + 0.2), 0, s > 0 ? 0 : PI, 0, 1, 1, Math.max(0.05, 3.7 - z)); met(L.camions, 12.25, -0.32, s * 2.02, 0, 0, 0, 1, 1, 1, ['#ffb48c', '#8fdcf0'][e]); vire[e] = x.v[e];
      }
      const souffle = Math.max(...vire); pale += dt * (souffle > 0 ? 34 : 3); const cote = x.v[0] > 0 ? 1 : x.v[1] > 0 ? -1 : 0; met(L.pales, 6.9, 1.63, cote * 0.1, 0, 0, pale, 1.95, 1.95, 1.95, cote ? TEAM_COLORS[cote > 0 ? 1 : 0] : '#ffffff');
      met(L.domes, 0, 0.13, -7.7, 0, 0, 0, 1.15, undefined, undefined, alerte ? '#ff3344' : '#ffc04a'); lueur.color.set(alerte ? '#ff2a3c' : '#ffb347'); lueur.opacity = alerte ? 0.55 : 0.2; faisceaux.rotation.y = t * (alerte ? 9 : 2.4);
    },
  };
}
