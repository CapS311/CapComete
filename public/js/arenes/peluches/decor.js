// La machine à pince géante et sa fête foraine (objets sculptés dans blender/peluches.py). Construit une seule fois.
import * as THREE from 'three';
import { PELUCHES as K } from '/shared/peluches.js';
import { packMaterials, packMeshes } from '../../brume/paquet.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
const PI = Math.PI, SOL = -6.8, X = 8.75, Z = 5.75, NEONS = ['#ff4fa0', '#ffd23f', '#3fe0e6', '#a77bff'].map((c) => new THREE.Color(c)), ETEINT = new THREE.Color('#5a4a80'), ORS = ['#ffd23f', '#ffffff'].map((c) => new THREE.Color(c));

export function construire(pack, renderer) {
  const root = new THREE.Group(), M = packMaterials(renderer), geo = (n) => pack.find((p) => p.name === n).geo;
  const pose = (n, x = 0, y = 0, z = 0, ry = 0, s = 1, ombre = true, dans = root) => { const g = packMeshes(pack.filter((p) => p.name === n), M); if (!ombre) g.traverse((o) => { o.castShadow = false; }); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); dans.add(g); return g; };
  const lot = (n, k, ombre = true, matiere = M.uni) => { const m = new THREE.InstancedMesh(typeof n === 'string' ? geo(n) : n, matiere, k); m.frustumCulled = false; m.castShadow = ombre; m.receiveShadow = ombre; m.count = 0; m.setColorAt(0, new THREE.Color('#ffffff')); root.add(m); return m; };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), ton = new THREE.Color(), blanc = new THREE.Color('#ffffff');
  // P : repère dans lequel l'objet est posé (la pince, qui se balance), sinon celui du décor.
  const met = (m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, c = null, P = null) => { if (m.count >= m.instanceMatrix.count) return; m4.compose(at.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), un.set(sx, sy, sz)); if (P) m4.premultiply(P); m.setMatrixAt(m.count, m4); m.setColorAt(m.count++, c ? (c.isColor ? c : ton.set(c)) : blanc); };
  const montre = (...l) => { for (const m of l) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
  pose('terre', 0, 0, 0, 0, 1, false); pose('balles', 0, 0, 0, 0, 1, false); pose('machine'); const enseigne = pose('enseigne', 0, 0, 0, 0, 1, false);
  { // le nom sur l'enseigne
    const c = document.createElement('canvas'); c.width = 1400; c.height = 220; const g = c.getContext('2d'); g.font = '136px "Lilita One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = '#6a2fa8'; g.strokeText('LA MACHINE À PINCE', 700, 118); g.fillStyle = '#fff3c4'; g.fillText('LA MACHINE À PINCE', 700, 118);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 1.886), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); m.position.set(0, 11, Z + 1.1); enseigne.add(m);
  }
  // Ampoules : bords de la machine, montants et enseigne
  const ampoules = [], ligne = (a, b, pas) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / pas)); for (let i = 0; i <= n; i++) ampoules.push([...a.map((v, k) => v + (b[k] - v) * i / n), 0]); };
  ligne([-X, 1.66, -Z - 0.5], [X, 1.66, -Z - 0.5], 0.72); for (const s of [-1, 1]) { ligne([s * (X + 0.5), 1.05, -Z + 0.2], [s * (X + 0.5), 1.05, Z - 0.2], 0.72); for (const z of [-1, 1]) ligne([s * (X + 0.55) - s * 0.32, 1.9, z * (Z + 0.5) + 0.18], [s * (X + 0.55) - s * 0.32, 9, z * (Z + 0.5) + 0.18], 0.72); }
  ligne([-X, 0.64, Z + 0.55], [X, 0.64, Z + 0.55], 0.72); ligne([-2.7, -0.55, Z + 1.24], [2.7, -0.55, Z + 1.24], 0.6); for (const s of [-1, 1]) ligne([s * 2.72, -1.1, Z + 1.24], [s * 2.72, -4.6, Z + 1.24], 0.6);
  const fixes = ampoules.length; for (const y of [9.75, 12.25]) ligne([-X - 1.1, y, Z + 1], [X + 1.1, y, Z + 1], 0.72); const boule = new THREE.SphereGeometry(0.15, 12, 9), neons = lot(boule, ampoules.length, false, new THREE.MeshBasicMaterial({ toneMapped: false, fog: false }));
  // Vitres : un reflet en biais, très léger, sur les bords
  { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); for (const [a, l, o] of [[20, 46, 0.55], [84, 16, 0.4], [170, 30, 0.32]]) { g.fillStyle = `rgba(255,255,255,${o})`; g.beginPath(); g.moveTo(a + 90, 0); g.lineTo(a + 90 + l, 0); g.lineTo(a - 50 + l, 256); g.lineTo(a - 50, 256); g.fill(); }
    const t = new THREE.CanvasTexture(c), m = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.17, depthWrite: false, side: THREE.DoubleSide, fog: false }); for (const s of [-1, 1]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(2 * Z + 0.6, 8.2), m); v.position.set(s * (X + 0.55), 5.1, 0); v.rotation.y = PI / 2; v.renderOrder = 3; root.add(v); } const f = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, 7.6), m); f.position.set(0, 5.4, -Z - 0.5); f.renderOrder = 3; root.add(f); }
  // Fête foraine
  const stands = [0, 1, 2, 3].map((k) => lot(`stand${k}`, 9)), arbres = lot('arbre', 40), ballons = lot('ballons', 14, false); let n = 0;
  for (const z of [4, -6, -17, -29, -42]) for (const x of [-46, -34, -22.5, 22.5, 34, 46, ...(z < -15 ? [-10, 1, 12] : [])]) { const i = n++; if (Math.abs(x + 13) < 11 && z === -29) continue; met(stands[(i * 3 + (i >> 2)) % 4], x + (alea(i, 1) - 0.5) * 3, SOL, z + (alea(i, 2) - 0.5) * 3, 0, alea(i, 3) * 6, 0, 1.05 + alea(i, 4) * 0.35); }
  for (let i = 0; i < 40; i++) { const c = i % 2 ? 1 : -1; met(arbres, c * (15.5 + alea(i, 5) * 40), SOL, 12 - alea(i, 6) * 66, 0, i, 0, 0.9 + alea(i, 7) * 0.6); } montre(...stands, arbres);
  const roue = pose('roue', -13, SOL + 10.8, -31); pose('pieds', -13, SOL + 10.8, -31); const nacelles = lot('nacelle', 12), COUL = ['#ff5f95', '#ffd23f', '#29c4c9', '#a88bff'];
  // Goulottes, pinces, prises
  const goulottes = lot('goulotte', 8), bords = lot('bord', 8), tetes = lot('tete', 8, false), moteurs = lot('moteur', 8, false), doigts = lot('doigt', 24, false), maillons = lot('maillon', 300, false), prises = ['ours', 'lapin', 'etoile', 'bombe'].map((k) => lot(k, 70)), tickets = lot('ticket', 90, false), piece = pose('piece'), couronnes = lot('couronne', 8), anneaux = lot('anneau', 40, false), bulles = lot('bulle', 640, false);
  const rond = new THREE.CircleGeometry(1, 40); rond.rotateX(-PI / 2); const ombres = lot(rond, 16, false, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.62, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2 })); ombres.renderOrder = 1;
  const pancarte = () => { const c = document.createElement('canvas'); c.width = 420; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, toneMapped: false, fog: false })); s.renderOrder = 5; s.visible = false; root.add(s); return { s, c: c.getContext('2d'), t, cle: '', vie: 0 }; };
  const gains = Array.from({ length: 12 }, pancarte), ecris = (e, texte, fond, encre = '#ffffff') => { const cle = texte + fond + encre; if (e.cle === cle) return; e.cle = cle; const c = e.c; c.clearRect(0, 0, 420, 160); c.font = '96px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = fond; c.strokeText(texte, 210, 84); c.fillStyle = encre; c.fillText(texte, 210, 84); e.t.needsUpdate = true; };
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, met, montre, goulottes, bords, tetes, moteurs, doigts, maillons, prises, tickets, piece, couronnes, anneaux, bulles, ombres, gains, ecris, enseigne,
    // t : temps qui passe ; vague : distance déjà allumée depuis le monnayeur ; or : dernières secondes, tout clignote doré ; monte : enseigne qui s'efface vers le haut (1 = partie)
    anime(t, vague, or, monte) {
      enseigne.visible = monte < 1; enseigne.position.y = monte * 9; neons.count = 0; const pas = Math.floor(t * (or ? 7 : 4)), total = monte < 1 ? ampoules.length : fixes;
      for (let i = 0; i < total; i++) { const [x, y, z] = ampoules[i], d = Math.hypot(x, y + 2, (z - 7) * 0.6), on = d < vague, front = on && d > vague - 1.6, c = !on ? ETEINT : or ? ORS[(i + pas) % 2] : NEONS[(i + pas) % 4]; met(neons, x, y + (i >= fixes ? monte * 9 : 0), z, 0, 0, 0, front ? 1.7 : on ? 1 + ((i + pas) % 4 === 0) * 0.25 : 0.85, undefined, undefined, c); } montre(neons);
      roue.rotation.z = t * 0.13; nacelles.count = 0; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2 - t * 0.13; met(nacelles, -13 + Math.sin(a) * 8, SOL + 10.8 + Math.cos(a) * 8, -31, 0, 0, Math.sin(t + i) * 0.06, 1.1, undefined, undefined, COUL[i % 4]); } montre(nacelles);
      ballons.count = 0; for (let i = 0; i < 14; i++) { const c = i % 2 ? 1 : -1; met(ballons, c * (13.5 + alea(i, 20) * 22), SOL + 1 + Math.sin(t * 0.8 + i) * 0.3, 8 - alea(i, 21) * 40, 0, i + Math.sin(t * 0.5 + i) * 0.3, Math.sin(t * 0.9 + i * 2) * 0.08, 1.15); } montre(ballons);
    } };
}
