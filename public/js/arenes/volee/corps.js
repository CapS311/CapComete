// Poses de Pleine volée. Repère du personnage : z vers l'avant (vers le but), y vers le haut.
import { avec } from '../../brume/capture.js';
import { borne, doux, mix, TAU } from './decor.js';

const raz = (m) => { m.body.position.set(0, 0, 0); m.body.rotation.set(0, 0, 0); m.body.scale.setScalar(1); m.head.rotation.set(0, 0, 0); m.lL.rotation.set(0, 0, 0); m.lR.rotation.set(0, 0, 0); m.aL.rotation.set(0, 0, -0.25); m.aR.rotation.set(0, 0, 0.25); };
export const POSES = {
  // Prêt à frapper : petits appuis, bras écartés, regard vers le pélican. r : angle du regard ; k : tension quand le ballon est en l'air.
  attend: (T, i, r, k) => avec(k < 0.05 ? 'repos' : null, (m) => { raz(m); const w = T * (7 + k * 3) + i * 1.7, s = Math.sin(w); m.body.position.y = Math.abs(s) * 0.05 - k * 0.05; m.body.rotation.set(0.1 + k * 0.08, r * 0.25, s * 0.03); m.head.rotation.set(-0.12 - k * 0.12, r * 0.75, 0); m.lL.rotation.set(-0.12 * k + s * 0.14, 0, -0.14); m.lR.rotation.set(0.14 * k - s * 0.14, 0, 0.14); m.aL.rotation.set(-0.35, 0, -0.55 - k * 0.25); m.aR.rotation.set(-0.35, 0, 0.55 + k * 0.25); }),
  // Petite course pour avancer dans la file ou retourner au bout.
  court: (T, i) => avec('course', (m) => { raz(m); const s = Math.sin(T * 17 + i); m.body.position.y = Math.abs(s) * 0.1; m.body.rotation.x = 0.16; m.lL.rotation.x = s * 0.95; m.lR.rotation.x = -s * 0.95; m.aL.rotation.set(-s * 0.9, 0, -0.3); m.aR.rotation.set(s * 0.9, 0, 0.3); }),
  // La reprise : q, secondes depuis l'appui. Le corps bascule en arrière, la jambe droite fouette vers le haut.
  frappe: (q, T, parfait) => (m) => {
    raz(m); const a = borne(q / 0.07), b = doux(0.24, 0.6, q), f = a * (1 - b); m.body.position.y = Math.sin(borne(q / 0.55) * Math.PI) * (parfait ? 0.5 : 0.22); m.body.rotation.set(-0.5 * f, 0.35 * f, 0.18 * f); m.lR.rotation.set(mix(0.9, -1.75, a) * (1 - b), 0, 0.1); m.lL.rotation.set(0.35 * f, 0, -0.08); m.aL.rotation.set(-0.9 * f, 0, -0.5 - 1.1 * f); m.aR.rotation.set(0.7 * f, 0, 0.5 + 0.9 * f); m.head.rotation.x = 0.3 * f;
    if (parfait && q > 0.16) m.body.rotation.y = 0.35 * f + doux(0.16, 0.62, q) * TAU;
  },
  // Frappe dans le vide : la jambe part, puis tout le reste. On finit assis, les étoiles autour de la tête.
  tombe: (q, T) => (m) => {
    raz(m); const a = borne(q / 0.09), b = doux(0.12, 0.42, q), c = doux(1.35, 1.75, q), s = b * (1 - c); m.body.position.set(0, Math.sin(borne(q / 0.42) * Math.PI) * 0.45 - 0.4 * s, -0.25 * s); m.body.rotation.x = -0.65 * a * (1 - b) - 0.18 * s; m.lR.rotation.set(mix(-1.9 * a, -1.45, b) * (1 - c), 0, 0.25 * s); m.lL.rotation.set(mix(-0.5 * a, -1.4, b) * (1 - c), 0, -0.25 * s); m.aL.rotation.set(0.5 * s, 0, -0.5 - 1.7 * a * (1 - b)); m.aR.rotation.set(0.5 * s, 0, 0.5 + 1.7 * a * (1 - b)); m.head.rotation.set(0.15 * s, 0, Math.sin(T * 8) * 0.28 * s); },
  oublie: (q, T) => (m) => { raz(m); const k = borne(q * 5) * (1 - doux(1.3, 1.7, q)); m.head.rotation.set(0.1 * k, Math.sin(q * 7) * 0.7 * k, 0); m.aL.rotation.set(-0.5 * k, 0, -0.25 - 0.65 * k); m.aR.rotation.set(-0.5 * k, 0, 0.25 + 0.65 * k); m.body.scale.set(1, 1 + 0.03 * Math.sin(T * 10) * k, 1); },
  depite: (q, T) => (m) => { raz(m); m.aL.rotation.set(-2.5, 0, 0.55); m.aR.rotation.set(-2.5, 0, -0.55); m.head.rotation.set(-0.15, Math.sin(q * 9) * 0.3, 0); m.body.rotation.x = -0.12; m.lL.rotation.z = -0.1; m.lR.rotation.z = 0.1; },
  joie: (q, T, k = 1) => avec('danse', (m) => { raz(m); m.body.position.y = Math.abs(Math.sin(q * 8)) * 0.3 * k; m.aL.rotation.set(0, 0, -2.6 + Math.sin(q * 16) * 0.25); m.aR.rotation.set(0, 0, 2.6 - Math.sin(q * 16) * 0.25); m.head.rotation.x = -0.15; m.lL.rotation.z = -0.12; m.lR.rotation.z = 0.12; }),
  content: (q) => (m) => { raz(m); const p = Math.abs(Math.sin(q * 10)); m.aR.rotation.set(-2.7 + p * 0.5, 0, 0.1); m.aL.rotation.set(-0.5, 0, -0.35); m.body.rotation.y = 0.15; m.head.rotation.x = -0.1; },
  avion: (q) => (m) => { raz(m); const s = Math.sin(q * 15); m.body.rotation.set(0.28, 0, Math.sin(q * 4.5) * 0.3); m.body.position.y = Math.abs(s) * 0.1; m.lL.rotation.x = s * 1.05; m.lR.rotation.x = -s * 1.05; m.aL.rotation.set(0, 0, -1.6); m.aR.rotation.set(0, 0, 1.6); m.head.rotation.x = -0.25; },
  glisse: (q) => (m) => { raz(m); m.body.position.y = -0.3; m.body.rotation.x = -0.35; m.lL.rotation.set(1.5, 0, -0.2); m.lR.rotation.set(1.5, 0, 0.2); m.aL.rotation.set(0, 0, -2.1 + Math.sin(q * 20) * 0.08); m.aR.rotation.set(0, 0, 2.1 - Math.sin(q * 20) * 0.08); m.head.rotation.x = -0.35; },
  coupe: (q) => avec('danse', (m) => { raz(m); m.body.position.y = Math.abs(Math.sin(q * 7)) * 0.2; m.aL.rotation.set(-2.95, 0, 0.12); m.aR.rotation.set(-2.95, 0, -0.12); m.head.rotation.set(-0.2, 0, Math.sin(q * 7) * 0.1); m.lL.rotation.z = -0.14; m.lR.rotation.z = 0.14; }),
  applaudit: (T, i) => (m) => { raz(m); const c = Math.sin(T * 14 + i) * 0.22; m.aL.rotation.set(-1.45, 0, 0.35 + c); m.aR.rotation.set(-1.45, 0, -0.35 - c); m.body.rotation.z = Math.sin(T * 3 + i) * 0.05; m.head.rotation.z = Math.sin(T * 3 + i) * 0.08; },
};
