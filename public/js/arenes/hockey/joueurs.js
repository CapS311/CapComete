// Équipement et gestes des joueurs : casque à la couleur du joueur, maillot à celle de l'équipe, patins, gants et crosse tenue à deux mains.
import * as THREE from 'three';
import { COLORS, TEAM_COLORS } from '/shared/content.js';
import { bake } from '../../brume/paquet.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), CHEVEUX = new Set(['court', 'afro', 'long', 'chignon', 'pics', 'capuche']), BAS = V(0, -1, 0), v = V(), d = V(), q = new THREE.Quaternion(), mats = new Map();
const PIVOT = V(0.22, 0.93, 0.26), LAME = V(-0.07, -0.93, 0.5), MAINS = [V(-0.02, -0.33, 0.16), V(0.03, 0.02, 0)]; // crosse au repos : la lame touche la glace devant le joueur
export const teinte = (c) => { if (!mats.has(c)) mats.set(c, bake(new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 }))); return mats.get(c); };
const borne = (x, a, b) => Math.max(a, Math.min(b, x)), vers = (a, b, k) => a + (b - a) * k;

export function habiller(p, equipe, pieces, uni) {
  if (!p.h.membres) return null; if (p.hockey) { for (const m of p.hockey.maillots) m.material = teinte(TEAM_COLORS[equipe]); return p.hockey; }
  const m = p.h.membres, poses = [], maillots = [], caches = [], met = (nom, parent, mat = uni(nom)) => { const o = new THREE.Mesh(pieces[nom], mat); o.castShadow = o.receiveShadow = true; o.userData.partage = true; o.name = 'hockey'; parent.add(o); poses.push(o); return o; };
  const casque = met('casque', m.head, teinte(COLORS[p.color])); if (p.h.casque) { casque.scale.setScalar(p.h.casque[0]); casque.position.y = p.h.casque[1]; } // par-dessus la casquette d'un ami
  maillots.push(met('maillot_hockey', m.torse, teinte(TEAM_COLORS[equipe]))); met('maillot_bande', m.torse);
  for (const b of [m.aL, m.aR]) { maillots.push(met('epaule', b, teinte(TEAM_COLORS[equipe]))); met('gant_hockey', b); } for (const j of [m.lL, m.lR]) met('patin', j);
  p.h.root.traverse((o) => { if (o.isMesh && (CHEVEUX.has(o.name) || o.name === 'shoe') && o.visible) { o.visible = false; caches.push(o); } });
  const pivot = new THREE.Group(); pivot.rotation.order = 'YXZ'; pivot.position.copy(PIVOT); const c = met('crosse', pivot); c.position.copy(LAME); p.h.root.add(pivot);
  return p.hockey = { poses, maillots, caches, pivot, phase: Math.random() * 6, course: 0, arme: 0, frappe: 0, chute: 0, penche: 0, tourne: 0, cap: 0, pose: (membres, dt) => geste(p, membres, dt) };
}
export function rendre(p) {
  const k = p.hockey, m = p.h.membres; p.pose = null; if (!k) return; for (const o of k.poses) o.removeFromParent(); k.pivot.removeFromParent(); for (const o of k.caches) o.visible = true; p.hockey = null;
  m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.body.scale.setScalar(1); for (const b of [m.aL, m.aR, m.lL, m.lR]) { b.scale.setScalar(1); b.rotation.set(0, 0, 0); }
}
// Deux mains sur le manche, où qu'il soit : chaque bras vise sa prise et s'étire au besoin.
function tenir(m, k, bras, prise) {
  v.copy(prise).applyQuaternion(k.pivot.quaternion).add(k.pivot.position).sub(m.body.position).applyQuaternion(q.copy(m.body.quaternion).invert()); d.copy(v).sub(bras.position); const l = d.length(); bras.quaternion.setFromUnitVectors(BAS, d.divideScalar(l || 1)); bras.scale.y = borne(l / 0.44, 0.8, 1.75);
}
function geste(p, m, dt) {
  const k = p.hockey; if (!k) return; const vite = Math.min(1, k.v / 6.5), doux = (n, but, a) => { k[n] += (but - k[n]) * (1 - Math.exp(-dt * a)); };
  k.phase += dt * (1.5 + vite * 7); doux('course', p.stun ? 0 : vite, 9); doux('arme', k.veut, k.veut > k.arme ? 14 : 30); doux('chute', p.stun ? 1 : 0, p.stun ? 16 : 11); doux('penche', p.fonce ? 0.62 : 0.12 + k.course * 0.26, 14); k.frappe = Math.max(0, k.frappe - dt);
  const s = Math.sin(k.phase) * k.course, c = Math.cos(k.phase) * k.course, b = m.body, h = k.pivot;
  // Longues poussées de côté, une jambe après l'autre.
  m.lL.rotation.set(-0.18 * k.course + s * 0.42, 0, -Math.max(0, -s) * 0.55 - 0.08); m.lR.rotation.set(-0.18 * k.course - s * 0.42, 0, Math.max(0, s) * 0.55 + 0.08);
  b.position.set(s * 0.05, 0.035, 0); b.rotation.set(k.penche, s * 0.16 + k.arme * 0.5, -s * 0.1 - borne(k.tourne * 0.05, -0.3, 0.3)); m.head.rotation.set(-k.penche * 0.75, -k.arme * 0.45, 0);
  // Tir : la crosse s'arme derrière, puis fouette devant.
  const f = k.frappe > 0 ? Math.sin((1 - k.frappe / 0.32) * Math.PI) : 0; h.position.copy(PIVOT); h.position.z += k.penche * 0.25; h.rotation.set(-k.arme * 1.0 - f * 0.45, k.arme * 1.75 - f * 1.35 + c * 0.12 + (k.porte ? Math.sin(k.phase * 1.6) * 0.16 : 0), 0); if (f) { b.rotation.y -= f * 0.55; }
  if (p.joie) { // les gagnants sautent, crosse en l'air
    const j = Math.abs(Math.sin(k.phase * 1.9)); b.position.y = 0.035 + j * 0.34; b.rotation.set(-0.1, Math.sin(k.phase) * 0.2, 0); m.head.rotation.set(-0.15, 0, 0); m.lL.rotation.set(0, 0, -0.12 - j * 0.2); m.lR.rotation.set(0, 0, 0.12 + j * 0.2); h.position.set(0.12, 1.5 + j * 0.34, 0.22); h.rotation.set(2.75, 0, 0.25 + Math.sin(k.phase * 1.9) * 0.18);
  } else if (p.peine) { b.rotation.set(0.24, 0, 0); m.head.rotation.set(0.5, Math.sin(k.phase * 0.8) * 0.2, 0); }
  if (k.chute > 0.02) { // sur les fesses, jambes en l'air
    const e = k.chute; b.rotation.x = vers(b.rotation.x, -1.25, e); b.position.y = vers(b.position.y, 0.26, e); b.position.z = -0.25 * e; m.lL.rotation.set(-0.7 * e, 0, -0.45 * e); m.lR.rotation.set(-0.45 * e, 0, 0.45 * e); m.head.rotation.x = 0.45 * e; h.position.set(0.75 * e + 0.22, vers(PIVOT.y, 0.35, e), 0.1); h.rotation.set(-0.9 * e, 1.1 * e, 0.3 * e); m.aL.rotation.set(-0.5, 0, -1.7); m.aR.rotation.set(-0.5, 0, 1.7); m.aL.scale.y = m.aR.scale.y = 1; return;
  }
  h.updateMatrix(); tenir(m, k, m.aL, MAINS[0]); tenir(m, k, m.aR, MAINS[1]);
}
