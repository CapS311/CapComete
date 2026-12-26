// Humains basiques. Pour de futurs skins, il suffit de changer LOOKS ou de remplacer makeHuman.
import * as THREE from 'three';
import { COLORS } from '/shared/content.js';
import { allure } from '/shared/personnages.js';
import { part, solid } from './geo.js';

const LOOKS = [
  { skin: '#f0c09a', hair: '#5b3420', cut: 'court' }, { skin: '#8a5a3c', hair: '#1d1616', cut: 'afro' },
  { skin: '#f6d2b3', hair: '#d9a441', cut: 'long' }, { skin: '#c98d62', hair: '#2a1c18', cut: 'chignon' },
  { skin: '#5f3d2b', hair: '#120e0e', cut: 'court' }, { skin: '#f3c7a5', hair: '#b5482a', cut: 'long' },
  { skin: '#e0ac80', hair: '#20242e', cut: 'pics' }, { skin: '#fadcc6', hair: '#6a4b8a', cut: 'chignon' },
];
const S = (r, w = 18, h = 14) => new THREE.SphereGeometry(r, w, h);
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 5, 14);

function hair(cut, c) {
  const top = part(new THREE.SphereGeometry(0.345, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), c, { p: [0, 0.03, -0.03], r: [-0.28, 0, 0] });
  if (cut === 'afro') return [part(S(0.42), c, { p: [0, 0.13, -0.08] })];
  if (cut === 'long') return [top, part(cap(0.2, 0.3), c, { p: [0, -0.15, -0.2], s: [1.45, 1, 0.65] })];
  if (cut === 'chignon') return [top, part(S(0.16), c, { p: [0, 0.38, -0.12] })];
  if (cut === 'pics') return [top, ...[-0.2, -0.07, 0.07, 0.2].map((x) => part(new THREE.ConeGeometry(0.1, 0.26, 7), c, { p: [x, 0.36, 0.02], r: [0.35, 0, -x * 2] }))];
  return [top, part(S(0.13), c, { p: [0.1, 0.24, 0.2], s: [1.5, 0.6, 0.8] })];
}

export function makeHuman(color, perso = null) {
  const look = LOOKS[allure(perso, color)], shirt = COLORS[color % 8], root = new THREE.Group(), body = new THREE.Group();
  const dark = new THREE.Color(shirt).multiplyScalar(0.55), pants = '#2c3560';
  root.add(body);
  body.add(solid([
    part(cap(0.25, 0.26), shirt, { p: [0, 0.82, 0], s: [1.05, 1, 0.8] }),
    part(new THREE.CylinderGeometry(0.255, 0.25, 0.14, 18), pants, { p: [0, 0.55, 0], s: [1.03, 1, 0.82] }),
    part(new THREE.TorusGeometry(0.13, 0.045, 8, 18), dark, { p: [0, 1.13, 0], r: [Math.PI / 2, 0, 0] }),
  ]));
  const head = new THREE.Group(); head.position.y = 1.42; body.add(head);
  head.add(solid([
    part(S(0.32, 22, 16), look.skin), part(S(0.05), look.skin, { p: [0, -0.03, 0.32] }),
    part(S(0.07), look.skin, { p: [0.31, -0.02, 0] }), part(S(0.07), look.skin, { p: [-0.31, -0.02, 0] }),
    part(S(0.045), '#1b1b2a', { p: [0.115, 0.04, 0.295], s: [1, 1.35, 0.5] }), part(S(0.045), '#1b1b2a', { p: [-0.115, 0.04, 0.295], s: [1, 1.35, 0.5] }),
    part(new THREE.TorusGeometry(0.075, 0.016, 6, 12, Math.PI), '#8c3b34', { p: [0, -0.1, 0.295], r: [0, 0, Math.PI] }),
    ...hair(look.cut, look.hair),
  ]));
  const limb = (x, y, parts) => { const g = new THREE.Group(); g.position.set(x, y, 0); g.add(solid(parts)); body.add(g); return g; };
  const arm = (x) => limb(x, 1.02, [part(cap(0.085, 0.12), shirt, { p: [0, -0.1, 0] }), part(cap(0.068, 0.18), look.skin, { p: [0, -0.28, 0] }), part(S(0.09), look.skin, { p: [0, -0.42, 0] })]);
  const leg = (x) => limb(x, 0.52, [part(cap(0.105, 0.22), pants, { p: [0, -0.2, 0] }), part(S(0.13), '#f7f4ee', { p: [0, -0.43, 0.05], s: [0.95, 0.65, 1.4] })]);
  const aL = arm(-0.33), aR = arm(0.33), lL = leg(-0.13), lR = leg(0.13);
  let phase = Math.random() * 6, run = 0;

  return {
    root,
    update(dt, { speed = 0, air = false, stun = false, cheer = false } = {}) {
      run += (Math.min(1, speed / 4) - run) * Math.min(1, dt * 12);
      phase += dt * (3 + run * 11);
      const s = Math.sin(phase) * run, breathe = Math.sin(phase * 0.8) * 0.02 * (1 - run);
      lL.rotation.x = s * 0.95; lR.rotation.x = -s * 0.95;
      aL.rotation.set(-s * 1.1, 0, -0.16 - breathe * 3); aR.rotation.set(s * 1.1, 0, 0.16 + breathe * 3);
      body.position.y = Math.abs(Math.cos(phase)) * 0.09 * run + breathe;
      body.rotation.set(run * 0.16, 0, 0); head.rotation.set(0, 0, 0);
      if (air) { aL.rotation.z = -2.3; aR.rotation.z = 2.3; lL.rotation.x = -0.6; lR.rotation.x = 0.5; }
      if (cheer) { aL.rotation.set(0, 0, -2.6 + Math.sin(phase * 3) * 0.25); aR.rotation.set(0, 0, 2.6 - Math.sin(phase * 3) * 0.25); body.position.y = Math.abs(Math.sin(phase * 2)) * 0.28; }
      if (stun) { body.rotation.z = Math.sin(phase * 5) * 0.22; head.rotation.z = Math.sin(phase * 4) * 0.4; } else body.rotation.z = 0;
    },
  };
}
