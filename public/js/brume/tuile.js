// Dessin plat des cases de Shibuya et de Roquettes (celui de Brumebourg avant les cases de verre).
import * as THREE from 'three';
import { canvasTexture } from '../geo.js';

export function tileTexture(color, glyph) {
  return canvasTexture(256, 256, (g) => {
    const c = new THREE.Color(color), hex = (k) => `#${k.getHexString()}`, dark = hex(c.clone().multiplyScalar(0.5)), r = g.createRadialGradient(104, 84, 10, 128, 128, 140);
    r.addColorStop(0, hex(c.clone().lerp(new THREE.Color('#fff'), 0.4))); r.addColorStop(0.6, color); r.addColorStop(1, hex(c.clone().multiplyScalar(0.66))); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    g.font = `${glyph.length > 1 ? 104 : 142}px "Lilita One", "Segoe UI Symbol", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = dark; g.strokeText(glyph, 128, 138); g.fillStyle = '#fff'; g.fillText(glyph, 128, 138);
  });
}
