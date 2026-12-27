// Nuages de prout de la map : de grosses boules vertes qui gonflent, ralentissent et se dissipent. Une seule pièce dessinée en plusieurs exemplaires.
import * as THREE from 'three';

const N = 110, VERTS = ['#b9e35a', '#97cf45', '#d3ec7c', '#7fb83a', '#a6d64e'].map((c) => new THREE.Color(c));
export function creerGaz(root) {
  const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3), new THREE.MeshLambertMaterial({ emissive: '#4f7a1c', emissiveIntensity: 0.55 }), N), L = [], m4 = new THREE.Matrix4(), rnd = (a) => (Math.random() - 0.5) * a;
  m.frustumCulled = false; m.count = 0; m.visible = false; m.setColorAt(0, VERTS[0]); root.add(m);
  return {
    // p : départ ; v : élan ; taille finale ; vie en secondes ; frein : plus il est grand, plus le nuage s'arrête vite.
    lache(p, v, taille = 0.8, vie = 1.4, frein = 1.6, flou = 0.5) { if (L.length < N) L.push({ p: p.clone().add(new THREE.Vector3(rnd(flou), rnd(flou), rnd(flou))), v: v.clone(), taille: taille * (0.75 + Math.random() * 0.5), vie: vie * (0.8 + Math.random() * 0.4), t: 0, frein, c: VERTS[Math.floor(Math.random() * VERTS.length)] }); },
    maj(dt) {
      if (!L.length && !m.count) return;
      for (let i = L.length; i--;) if ((L[i].t += dt) >= L[i].vie) L.splice(i, 1);
      L.forEach((o, i) => { o.v.multiplyScalar(Math.exp(-dt * o.frein)); o.v.y += dt * 0.9; o.p.addScaledVector(o.v, dt); const u = o.t / o.vie, s = Math.max(0.001, o.taille * (0.25 + 0.75 * (1 - (1 - Math.min(1, u * 2.4)) ** 3)) * (u > 0.6 ? 1 - ((u - 0.6) / 0.4) ** 2 : 1)); m.setMatrixAt(i, m4.makeScale(s, s * 0.92, s).setPosition(o.p)); m.setColorAt(i, o.c); });
      m.count = L.length; m.visible = !!L.length; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
    },
  };
}
