// Arène de Gare à la boule : une rampe de temple dans le désert, au crépuscule (blender/boule.py). On voit les coureurs de face, la boule derrière eux.
// Tout est posé dans un repère couché sur la pente, centré sur la boule : le décor défile, la caméra ne bouge pas. Le groupe entier est ensuite incliné.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { BOULE as B, HAUTEUR, OBSTACLES, front, largeur, rayon } from '/shared/boule.js';
import { loadPack, packMaterials, packMeshes, uN } from '../brume/paquet.js';
import { simple } from '../brume/matieres.js';
import { pastille } from './bousculade.js';
import { sfx } from '../audio.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, L = 12, N = 11, FOND = -80, FOV = 58, GROS = 1.35, SOL = 2 * B.SAUT / B.GRAVITE, COTES = ['colonnes', 'gardien', 'mur', 'cactus', 'os', 'obelisque'];
const co = Math.cos(B.PENTE), si = Math.sin(B.PENTE), monde = (x, y, z, out = V()) => out.set(x, y * co - z * si, y * si + z * co); // du repère de la pente vers le monde
const alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; // hasard fixe : même décor pour tous
const incline = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), B.PENTE);
let pack = null, decor = null;
export const loadBoule = async () => { pack ??= await loadPack('boule'); };
export const bouleReady = () => !!pack;

function build(renderer) {
  const root = new THREE.Group(), pente = new THREE.Group(), M = packMaterials(renderer); pente.rotation.x = B.PENTE; root.add(pente);
  const model = (n, ombre = false, recoit = true) => { const g = packMeshes(pack.filter((p) => p.name === n), M); g.traverse((o) => { o.castShadow = ombre && o.castShadow; o.receiveShadow = recoit && o.receiveShadow; }); return g; };
  // Horizon immobile : temple, pyramides, falaises, sable jusqu'au bout.
  const loin = (n, x, z, s, ry = 0, y = 0) => { const g = model(n, false, false); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = ry; pente.add(g); return g; };
  loin('temple', 0, -86, 1.05); loin('pyramide', -74, -128, 1.5, 0.2); loin('pyramide', 92, -150, 1.9, 0.5); loin('pyramide', 50, -118, 0.9, 0.1);
  loin('falaise', -56, -74, 1.5, 0.4, -1); loin('falaise', 60, -70, 1.4, -0.5, -1); loin('falaise', -112, -100, 2.3, 1, -2); loin('falaise', 122, -96, 2.2, -0.9, -2);
  const sable = new THREE.Mesh(new THREE.PlaneGeometry(900, 700).rotateX(-PI / 2), simple(renderer, 'sable', { color: '#dc9648' }, { monde: true, taille: 9 })); sable.position.set(0, -1.1, -150); pente.add(sable);
  // Tronçons de rampe, réutilisés sans fin.
  const troncons = Array.from({ length: N }, () => {
    const g = new THREE.Group(), piste = model('piste'); g.add(piste); const bords = [1, -1].map((s) => { const b = model('bord'); b.scale.x = s; b.position.y = 0.06; g.add(b); return b; });
    const cotes = [1, -1].map((s) => COTES.map((n) => { const m = model(`cote_${n}`, true); m.scale.x = s; m.visible = false; g.add(m); return m; })); pente.add(g); return { g, bords, cotes, i: null };
  });
  const roue = new THREE.Group(); roue.add(model('boule', true)); pente.add(roue);
  const eclat = pack.find((p) => p.name === 'eclat'), eclats = new THREE.InstancedMesh(eclat.geo, M[eclat.mat], 170); eclats.frustumCulled = false; eclats.castShadow = true; eclats.receiveShadow = true; pente.add(eclats);
  const bulle = new THREE.IcosahedronGeometry(1, 2), fumee = new THREE.InstancedMesh(bulle, new THREE.MeshStandardMaterial({ roughness: 1 }), 320), feu = new THREE.InstancedMesh(bulle, new THREE.MeshBasicMaterial({ fog: false }), 320);
  for (const m of [fumee, feu]) { m.frustumCulled = false; m.count = 0; m.setColorAt(0, new THREE.Color()); pente.add(m); }
  root.traverse((o) => { o.userData.partage = true; }); // jamais détruit entre deux manches
  return { root, pente, model, troncons, roue, eclats, fumee, feu };
}

export function buildBoule(renderer) {
  decor ??= build(renderer); decor.vide?.(); const root = new THREE.Group(), { pente, model, troncons, roue, eclats, fumee, feu } = decor; root.add(decor.root);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), at = V(), un = V(), X1 = V(), Y1 = V(), Z1 = V(), base = new THREE.Matrix4();
  const obstacles = new Map(), vus = new Map(), anneaux = new Map(), bouts = [], bulles = [], flammes = [];
  let x = null, c = 0, ecart = 0, age = 0, temps = 0, image = -1, tourne = 0, arret = 0, gronde = 0, X = 5.4, R = 5.7, chaud = 0, reste = 0;

  // Une fois par image : reprend les nouvelles du serveur et prolonge le mouvement entre deux.
  function suivre(world, dt) {
    if (image === world.time) return; image = world.time; temps += dt; const s = world.snap?.x; if (!s) return;
    if (s !== x) { const neuf = !x || s.t !== x.t; if (!x || Math.abs(s.c - c) > 6) { c = s.c; ecart = 0; } else if (neuf && !s.g) ecart = c - s.c; if (neuf) age = 0; if (s.g && !x?.g) arret = s.v; X = s.X; R = rayon(X); x = s; } else age += dt;
    const avant = c;
    if (x.g) { arret *= Math.exp(-dt * 1.9); c += arret * dt; } else if (x.t > 0 && age < 0.25) c = x.c + x.v * age + (ecart *= Math.exp(-dt * 12));
    tourne += (c - avant) / R; const k = (X / 5) ** 0.75, H = 9.4 * k, zc = 28 * k, bas = 23 * PI / 180, o = monde(Math.sin(temps * 0.3) * 0.25, H, zc), v = monde(0, H - Math.sin(bas) * 19 * k, zc - Math.cos(bas) * 19 * k); arena.cam = [o.x, o.y, o.z]; arena.vise = [v.x, v.y, v.z];
    // La boule fait trembler l'image, de plus en plus.
    if (x.t > 0 && !x.g) { world.shake = Math.max(world.shake, 0.05 + 0.07 * Math.min(1, x.t / 60)); if ((gronde -= dt) <= 0) { gronde = 0.26; sfx('gronde'); } }
  }
  const poussiere = (px, py, pz, n, taille = 0.4, force = 1, couleur = '#e8b57c') => { for (let i = 0; i < n && bulles.length < 320; i++) { const a = Math.random() * PI * 2, f = (0.5 + Math.random()) * force; bulles.push({ x: px + (Math.random() - 0.5) * 0.6, y: py, z: pz, vx: Math.cos(a) * 2 * f, vy: 1.2 * f + Math.random() * 1.5, vz: Math.sin(a) * 1.4 * f, s: taille * (0.6 + Math.random() * 0.8), t: 0, d: 0.45 + Math.random() * 0.4, c: new THREE.Color(couleur).multiplyScalar(0.85 + Math.random() * 0.3) }); } };
  const debris = (px, py, pz, n, teinte = '#ffffff', taille = 0.3, force = 1) => { for (let i = 0; i < n && bouts.length < 130; i++) { const a = Math.random() * PI * 2, f = (2 + Math.random() * 4) * force; bouts.push({ x: px, y: py, z: pz, vx: Math.cos(a) * f, vy: 3.5 + Math.random() * 5 * force, vz: Math.sin(a) * f + 2, r: Math.random() * 6, w: 5 + Math.random() * 9, s: taille * (0.5 + Math.random()), t: 1.1, c: new THREE.Color(teinte) }); } };
  const TEINTES = ['#9d8fe0', '#fff0d0', '#ff9a6a', '#7fe0d8'];

  const partir = (s) => { s.saut = 0; s.attente = 0.4; s.voulu = 0; };
  const arena = {
    id: 'boule', root, modele: true, sansAnneau: true, musique: 'temple', mist: new THREE.Group(), fov: FOV, recul: 1.22, cam: [0, 4, 26], vise: [0, 0, 8],
    mood: { sun: '#ffbe8a', sunI: 2.9, dir: [-15, 19, 16], sky: '#b9a2ff', ground: '#e8785f', hemi: 1.5, env: 0.28, expo: 1, bloom: 0.16, fog: '#b8607c', near: 40, far: 210, top: '#241458', low: '#ff7d55' },
    reset() {
      x = null; c = ecart = age = arret = gronde = chaud = 0; tourne = 0; image = -1; for (const o of obstacles.values()) pente.remove(o.m); obstacles.clear(); vus.clear(); bouts.length = bulles.length = flammes.length = 0;
      for (const a of anneaux.values()) { pente.remove(a); a.material.dispose(); } anneaux.clear(); for (const t of troncons) t.i = null;
    },
    appui(p) { const s = vus.get(p.pid); if (!s || !p.alive || p.stun || !x?.t || x.g) return; if (s.saut === null) partir(s); else s.voulu = B.APPUI; }, // le saut part à l'appui, le serveur confirme ensuite
    place(p, dt, o, world) {
      suivre(world, dt); if (!x || !p.goal) return { speed: 0 }; o.visible = true;
      let s = vus.get(p.pid); if (!s) vus.set(p.pid, s = { x: p.goal.x, z: p.goal.z, y: 0, vx: 0, pas: 0, saut: null, attente: 0, voulu: 0, prise: 0 });
      if (!p.alive) { // aplati : il reste collé à la boule et tourne avec elle
        if (!s.colle) s.colle = { u: Math.asin(Math.max(-0.75, Math.min(0.75, s.x / R))), t: -0.55, a: tourne };
        const u = s.colle.u, t = s.colle.t - (tourne - s.colle.a), n = Z1.set(Math.sin(u), Math.cos(u) * Math.sin(t), Math.cos(u) * Math.cos(t)); Y1.set(0, Math.cos(t), -Math.sin(t)); X1.crossVectors(Y1, n).normalize();
        at.copy(n).multiplyScalar(R * 0.995).addScaledVector(Y1, -0.95); at.y += R * HAUTEUR; monde(at.x, at.y, at.z, o.position); Z1.crossVectors(X1, Y1); o.quaternion.setFromRotationMatrix(base.makeBasis(X1, Y1, Z1)).premultiply(incline); o.scale.set(1.35 * GROS, 1.1 * GROS, 0.13); p.stun = false; return { air: true, speed: 0 };
      }
      const e = x.e.find((l) => l[0] === p.pid), k = 1 - Math.exp(-dt * 20), avance = x.g ? 1.6 : 0; s.vx = e?.[1] ?? 0; s.prise = e?.[3] ?? 0; const depuis = e?.[2] ?? -1; s.voulu = Math.max(0, s.voulu - dt); if (depuis >= 0) { s.attente = 0; if (s.saut === null && depuis < SOL * 0.75) s.saut = depuis; }
      if (s.saut !== null) { s.saut += dt; if (s.attente > 0 && (s.attente -= dt) <= 0) s.saut = null; else if (s.saut >= SOL) { if (s.voulu > 0) partir(s); else { s.saut = null; poussiere(s.x, 0.12, s.z, 4, 0.22, 0.8); } } } const haut = s.saut === null ? 0 : Math.max(0, B.SAUT * s.saut - B.GRAVITE * s.saut * s.saut / 2);
      s.x += (p.goal.x + s.vx * Math.min(age, 0.1) - s.x) * k; s.z += (p.goal.z + avance - s.z) * (x.g ? 1 - Math.exp(-dt * 2) : k); s.y = haut;
      monde(s.x, s.y, s.z, o.position); o.scale.setScalar(GROS); o.rotation.x = 0; o.rotation.z += ((p.stun ? 0 : -s.vx * 0.025) - o.rotation.z) * Math.min(1, dt * 12);
      const court = x.t > 0 && !p.stun, allure = x.g ? Math.max(0, arret - 1) : 6.5; if (court && s.y < 0.1 && allure > 2 && (s.pas -= dt) <= 0) { s.pas = 0.1; poussiere(s.x, 0.12, s.z - 0.35, 1, 0.17, 0.45); }
      return { air: false, saut: s.saut === null ? null : s.saut / SOL, face: x.g || x.t === 0 ? 0 : p.ang, speed: court ? allure : 0 };
    },
    fx([kind, fx, fz, a, b], world) {
      const p = world.people.get(a), mien = world.mine?.has(a), nom = p?.name ?? '';
      if (kind === 'embrase') { chaud = 1; world.shake = Math.max(world.shake, 0.6); world.note?.('La boule s’enflamme !', '#ff7a1f'); return true; }
      if (kind === 'coup') { // coup de poing : le voisin part sur le côté
        const v = world.people.get(b); if (p) p.coup = 0.3; if (!v?.goal) return true; monde(v.goal.x, 1.4, v.goal.z, at); world.burst(at.clone(), '#ffffff', 6, 0.7); world.burst(at.clone(), '#ffd23f', 8, 0.8); sfx('ko'); if (mien || world.mine?.has(b)) world.shake = Math.max(world.shake, 0.3); return true;
      }
      if (kind === 'cogne') { poussiere(fx, 0.8, fz + 0.4, 9, 0.3, 1.2); debris(fx, 0.9, fz + 0.5, 12, TEINTES[b] ?? TEINTES[0], 0.32, 1); if (mien) world.shake = Math.max(world.shake, 0.4); return true; }
      if (kind === 'jarre') { debris(fx, 0.6, fz + 0.5, 14, '#ff9a6a', 0.26, 0.9); if (mien) world.shake = Math.max(world.shake, 0.18); return true; }
      if (kind === 'ecrase') { poussiere(fx, 0.5, fz + 0.4, 22, 0.55, 1.8); debris(fx, 0.6, fz + 0.4, 6, '#ffffff', 0.22); world.burst(monde(fx, 1, fz + 0.6), COLORS[p?.color ?? 0], 16, 0.9); world.shake = Math.max(world.shake, mien ? 0.8 : 0.4); if (p) world.note?.(`${nom} se fait aplatir !`, COLORS[p.color]); return true; }
      return false;
    },
    update(_, dt, people, world) {
      suivre(world, dt); uN.value = 0; if (!x) return; const t = temps, k = (X / 5) ** 0.75, v = x.g ? arret : x.t > 0 ? x.v : 0;
      // Tronçons de rampe
      const i0 = Math.floor((c + 31 * k) / L); for (let j = 0; j < N; j++) {
        const i = i0 - j, tr = troncons[((i % N) + N) % N]; if (tr.i !== i) { tr.i = i; [0, 1].forEach((s) => { const n = (((i * 5 + s * 3 + Math.floor(alea(i, s) * 2)) % 6) + 6) % 6; tr.cotes[s].forEach((m, u) => { m.visible = u === n; }); }); }
        const W = largeur(i * L, X); tr.g.position.z = i * L - c; tr.bords.forEach((b, s) => { b.position.x = s ? -W : W; }); tr.cotes.forEach((l, s) => l.forEach((m) => { m.position.x = (s ? -1 : 1) * (R + 1.1); }));
      }
      // La boule, qui sautille un peu ; à l'arrêt elle se balance.
      const saute = Math.abs(Math.sin(c * 0.55)) * 0.02 * Math.min(1, v / 8) * R, frein = x.g ? Math.sin(t * 5) * 0.03 * Math.exp(-age * 0.8) : x.t === 0 ? Math.sin(t * 9) * 0.012 : 0;
      roue.position.set(0, R * HAUTEUR + saute, 0); roue.scale.setScalar(R); roue.rotation.x = tourne + frein;
      // Bourrelet de pierres poussé par la boule
      let ne = 0; const mets = (px, py, pz, r, s, col) => { if (ne >= 170) return; eclats.setMatrixAt(ne, m4.compose(at.set(px, py, pz), q.setFromEuler(e3.set(r, r * 0.6 + 1, r * 0.35)), un.setScalar(s))); eclats.setColorAt(ne++, col); };
      for (let i = 0; i < 34; i++) { const px = ((i + 0.5) / 34 * 2 - 1) * X * 1.16, s = 0.45 + alea(i, 1) * 0.6 + Math.abs(px / X) ** 3 * 0.6; mets(px, s * 0.32 + Math.abs(Math.sin(c * (0.7 + alea(i, 2) * 0.5) + i * 2)) * 0.3 * Math.min(1, v / 7), front(px, X) - 0.75 - alea(i, 3) * 0.7, c * (0.8 + alea(i, 4)) + i, s, BLANC); }
      if (v > 1) { reste += dt * v * 2.4; while (reste > 1) { reste--; const px = (Math.random() * 2 - 1) * X * 1.1; poussiere(px, 0.2, front(px, X) - 0.5, 1, 0.55, 0.9); } }
      // Obstacles : ils montent vers les coureurs, puis la boule les broie.
      const ici = new Set(); for (const [id, sorte, ox, oz] of x.o) {
        const z = oz - c; let o = obstacles.get(id); ici.add(id); if (o === undefined) { const m = model(OBSTACLES[sorte].nom, true); m.scale.set(...TAILLES[sorte]); m.position.set(ox, 0, z); m.rotation.y = sorte === 0 ? alea(id, 1) * 6 : sorte === 1 ? (alea(id, 1) - 0.5) * 0.16 : (alea(id, 1) - 0.5) * 0.5; pente.add(m); obstacles.set(id, o = { m, x: ox, sorte, fini: false }); }
        o.m.position.z = o.z = z; if (!o.fini && z < front(ox, X) - 0.3) { o.fini = true; o.m.visible = false; debris(ox, 0.7, z + 0.7, sorte === 2 ? 5 : 9, TEINTES[sorte], 0.34, 1.1); poussiere(ox, 0.4, z + 0.6, 5, 0.45, 1.2); }
      }
      for (const [id, o] of obstacles) if (!ici.has(id)) { pente.remove(o.m); obstacles.delete(id); }
      // Anneau de chacun : il se remplit quand le coup se recharge.
      for (const [pid, p] of people) {
        const s = vus.get(pid); let a = anneaux.get(pid); const on = !!s && !!p.goal && !!p.alive; if (!a) { if (!on) continue; a = pastille(COLORS[p.color]); a.material.uniforms.bord.value = 0.75; a.userData.partage = false; pente.add(a); anneaux.set(pid, a); }
        a.visible = on; if (!on) continue; const u = a.material.uniforms; a.position.set(s.x, 0.075, s.z); a.scale.setScalar(0.95 - s.y * 0.15); u.full.value = x.g ? 1 : 1 - s.prise; u.pulse.value = 0; u.mine.value = world.mine?.has(pid) ? 1 : 0;
      }
      // Flammes de la boule
      chaud += ((x.f && !x.g ? 1 : 0) - chaud) * Math.min(1, dt * 2.5); if (chaud > 0.1) for (let i = 0; i < 5 && flammes.length < 320; i++) { const u = (Math.random() - 0.5) * 2.2, w = PI * (0.3 + Math.random() * 0.6); flammes.push({ x: Math.sin(u) * R, y: R * HAUTEUR + Math.cos(u) * Math.sin(w) * R, z: Math.cos(u) * Math.cos(w) * R, vy: 2 + Math.random() * 3, vz: -4 - Math.random() * 3, s: (0.3 + Math.random() * 0.55) * chaud * R / 5.7, t: 0, d: 0.4 + Math.random() * 0.35 }); }
      // Particules : poussière, débris, feu
      for (let i = bouts.length - 1; i >= 0; i--) { const b = bouts[i]; if ((b.t -= dt) <= 0) { bouts.splice(i, 1); continue; } b.vy -= 20 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += (b.vz - v * 0.6) * dt; b.r += b.w * dt; if (b.y < 0.1) { b.y = 0.1; b.vy = Math.abs(b.vy) * 0.4; } mets(b.x, b.y, b.z, b.r, b.s * Math.min(1, b.t * 3), b.c); }
      eclats.count = ne; eclats.instanceMatrix.needsUpdate = true; eclats.instanceColor.needsUpdate = true;
      q.identity(); fumee.count = 0; for (let i = bulles.length - 1; i >= 0; i--) { const b = bulles[i]; b.t += dt / b.d; if (b.t >= 1) { bulles.splice(i, 1); continue; } b.x += b.vx * dt; b.y += b.vy * dt; b.z += (b.vz - v * 0.45) * dt; b.vx *= Math.exp(-dt * 3); b.vz *= Math.exp(-dt * 3); fumee.setMatrixAt(fumee.count, m4.compose(at.set(b.x, b.y, b.z), q, un.setScalar(b.s * Math.sin(Math.min(1, b.t * 1.15 + 0.12) * PI) ** 0.7))); fumee.setColorAt(fumee.count++, b.c); } fumee.instanceMatrix.needsUpdate = fumee.instanceColor.needsUpdate = true;
      feu.count = 0; for (let i = flammes.length - 1; i >= 0; i--) { const b = flammes[i]; b.t += dt / b.d; if (b.t >= 1) { flammes.splice(i, 1); continue; } b.y += b.vy * dt; b.z += b.vz * dt; feu.setMatrixAt(feu.count, m4.compose(at.set(b.x, b.y, b.z), q, un.set(b.s * 0.75, b.s * 1.7, b.s * 0.75).multiplyScalar((1 - b.t) ** 0.7))); feu.setColorAt(feu.count++, TON.set('#ffb21f').lerp(ROUGE, Math.min(1, b.t * 1.4))); } feu.instanceMatrix.needsUpdate = feu.instanceColor.needsUpdate = true;
    },
  };
  decor.vide = arena.reset; // le décor est partagé : la manche suivante enlève les anneaux et obstacles de celle-ci
  return arena;
}
const TAILLES = [[1, 0.8, 1], [1, 0.95, 1], [1, 0.9, 1], [1.2, 1.35, 1.1]]; // tout ce qui se saute est bas, la tête est haute
const BLANC = new THREE.Color('#ffffff'), TON = new THREE.Color(), ROUGE = new THREE.Color('#ff3d14');
