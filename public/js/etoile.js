// L'étoile du jeu (modèle de CapS, rangé par outils/etoile.py) : une seule forme et une seule matière, partagées par toutes les étoiles affichées.
import * as THREE from 'three';
import { ECLAT, canvasTexture } from './geo.js';

const DIR = '/brume3d/', forme = new THREE.BufferGeometry(); let matiere = null, lueur = null;
async function lire() {
  const r = await fetch(`${DIR}etoile.bin`); if (!r.ok) throw new Error(`etoile.bin : ${r.status}`);
  const d = await r.arrayBuffer(), [n, m] = new Uint32Array(d, 0, 2), at = 8;
  forme.setAttribute('position', new THREE.BufferAttribute(new Int16Array(d, at, n * 4), 4, true)); forme.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(d, at + n * 8, n * 4), 4, true));
  forme.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(d, at + n * 12, n * 2), 2, true)); forme.setIndex(new THREE.BufferAttribute(new Uint16Array(d, at + n * 16, m), 1));
}
function preparer() {
  const map = new THREE.TextureLoader().load(`${DIR}etoile.webp`); map.flipY = false; map.anisotropy = 4; map.colorSpace = THREE.SRGBColorSpace;
  // Un peu de sa propre couleur en lumière : elle reste dorée la nuit et à l'ombre.
  matiere = new THREE.MeshStandardMaterial({ map, roughness: 0.22, metalness: 0, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.55 });
  forme.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.42); lire().catch((e) => console.warn('Étoile :', e));
}
/** L'étoile seule, face à +z, rayon 1. Ne pas détruire ni modifier sa matière : elle est commune. */
export function etoile() {
  if (!matiere) preparer();
  const m = new THREE.Mesh(forme, matiere); m.castShadow = true; m.userData.partage = true; return m;
}
/** L'étoile de la map, avec son halo ; userData.core tourne sur lui-même. */
export function makeComet() {
  lueur ??= new THREE.SpriteMaterial({ transparent: true, depthWrite: false, ...ECLAT, map: canvasTexture(128, 128, (c) => {
    const r = c.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,220,120,.9)'); r.addColorStop(1, 'rgba(255,180,60,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128);
  }) });
  const g = new THREE.Group(), core = new THREE.Group(), glow = new THREE.Sprite(lueur), corps = etoile(); corps.scale.setScalar(1.08); core.add(corps); glow.scale.setScalar(3.6); glow.userData.partage = true;
  g.add(core, glow); g.userData.core = core; return g;
}
