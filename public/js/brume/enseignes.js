// Pancartes flottantes des lieux de Brumebourg : dessin du lieu et valeur du moment (sac du moulin, prix du télescope, chances du puits).
import * as THREE from 'three';
import { PLACES } from '/shared/content.js';
import * as K from '/shared/rules.js';

const LIRE = { P: () => `1 sur ${K.WELL_ODDS}`, H: (l) => l?.prix ?? K.SCOPE_PRICE, M: (l) => l?.sac ?? 0, N: () => K.BOAT_PRICE }, TEINTE = { P: '#2f9fe0', H: '#7a52d6', M: '#e8704a', N: '#1fa7a0' }, UNITE = { P: false, H: true, M: true, N: true };

export function creerEnseignes(map, table) {
  const groupe = new THREE.Group(), L = [];
  for (const n of map.nodes) {
    if (!(n.place in LIRE)) continue; const cv = document.createElement('canvas'); cv.width = 320; cv.height = 176; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, color: new THREE.Color(1.5, 1.5, 1.5) })), p = table.ancres[`enseigne-${n.place}`]?.[0] ?? [n.x, n.y + 4.6, n.z - 2.2]; s.position.set(...p); s.scale.set(2.9, 1.6, 1); groupe.add(s); L.push({ s, p, cv, tex, place: n.place, n, lu: null, vif: 0 });
  }
  const dessiner = (e, texte) => {
    const g = e.cv.getContext('2d'), k = { glyph: PLACES[e.place].glyph, color: TEINTE[e.place] }; g.clearRect(0, 0, 320, 176); g.lineJoin = 'round'; g.fillStyle = 'rgba(38,24,74,.35)'; g.beginPath(); g.roundRect(10, 18, 300, 132, 44); g.fill(); g.fillStyle = '#fff8ea'; g.strokeStyle = k.color; g.lineWidth = 10; g.beginPath(); g.roundRect(12, 10, 296, 130, 42); g.fill(); g.stroke();
    g.fillStyle = k.color; g.beginPath(); g.arc(76, 75, 47, 0, 7); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = '58px "Lilita One", "Segoe UI Symbol", sans-serif'; g.fillText(k.glyph, 76, 79);
    const piece = UNITE[e.place], x = piece ? 190 : 214; g.fillStyle = '#3a2468'; g.font = `${piece ? 68 : 46}px "Lilita One", sans-serif`; g.fillText(texte, x, 79); if (piece) { const w = g.measureText(texte).width / 2 + 34; g.fillStyle = '#ffc62e'; g.strokeStyle = '#d98d12'; g.lineWidth = 6; g.beginPath(); g.arc(x + w, 75, 23, 0, 7); g.fill(); g.stroke(); }
    e.tex.needsUpdate = true;
  };
  return {
    groupe, maj(s) { for (const e of L) { const v = String(LIRE[e.place](s.lieux)); if (v !== e.lu) { e.vif = e.lu === null ? 0 : 1; e.lu = v; dessiner(e, v); } } },
    // Visible de près seulement : de loin, elles encombreraient l'image.
    update(t, regard) { for (const e of L) { const d = Math.hypot(e.p[0] - regard.x, e.p[2] - regard.z), k = Math.min(1, Math.max(0, (24 - d) / 4)); e.s.visible = k > 0 && e.lu !== null; e.s.material.opacity = k; e.vif = Math.max(0, e.vif - 0.012); const z = 1 + Math.sin(e.vif * 22) * e.vif * 0.25; e.s.scale.set(2.9 * z, 1.6 * z, 1); e.s.position.y = e.p[1] + Math.sin(t * 1.5 + e.n.id) * 0.1; } },
  };
}
