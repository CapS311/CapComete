// La dalle de béton frais : une image où l'on tamponne les empreintes, où l'on lisse et où le béton sèche par plaques.
import * as THREE from 'three';
import { BETON as K, NX, NZ, centre, seche } from '/shared/beton.js';

const T = 32, W = NX * T, H = NZ * T, N = NX * NZ, LETTRES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', toile = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; };
export function dalle() {
  const [fond, gf] = toile(), [secs, gs] = toile(), [vue, g] = toile(), etat = new Uint8Array(N), sec = new Uint8Array(N), angle = new Float32Array(N), chutes = []; let sale = true;
  gf.fillStyle = '#8c9ab8'; gf.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { const x = (i * 397) % W, y = (i * 211) % H, r = 30 + (i * 53) % 70, d = gf.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, i % 2 ? 'rgba(170,184,214,.16)' : 'rgba(108,122,156,.14)'); d.addColorStop(1, 'rgba(140,154,184,0)'); gf.fillStyle = d; gf.fillRect(x - r, y - r, r * 2, r * 2); }
  const tex = new THREE.CanvasTexture(vue); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; const mesh = new THREE.Mesh(new THREE.PlaneGeometry(K.DALLE[0] * 2, K.DALLE[1] * 2).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 2.4, roughness: 0.42, metalness: 0 })); mesh.receiveShadow = true; mesh.position.y = 0.03;
  const patte = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(-a); for (const [c, d, k] of [['rgba(214,226,250,.75)', 2.5, 1.12], ['#56638a', 0, 1]]) { g.fillStyle = c; g.beginPath(); g.ellipse(0, -4 + d, 10 * k, 8.5 * k, 0, 0, 7); for (const [u, v] of [[-10, 5], [-3.6, 11], [3.6, 11], [10, 5]]) { g.moveTo(u + 4, v + d); g.ellipse(u, v + d, 4 * k, 5 * k, 0, 0, 7); } g.fill(); } g.restore(); };
  const bonhomme = ([x, z, a]) => { g.save(); g.translate((x + K.DALLE[0]) / (2 * K.DALLE[0]) * W, (z + K.DALLE[1]) / (2 * K.DALLE[1]) * H); g.rotate(-a); for (const [c, l, d] of [['rgba(214,226,250,.8)', 6, 3], ['#56638a', 0, 0]]) { g.strokeStyle = g.fillStyle = c; g.lineCap = 'round'; g.translate(0, d); g.beginPath(); g.arc(0, 52, 24 + l / 2, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 4, 25 + l / 2, 34 + l / 2, 0, 0, 7); g.fill(); g.lineWidth = 17 + l; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 16, 24); g.lineTo(s * 46, 46); g.moveTo(s * 11, -22); g.lineTo(s * 20, -66); g.stroke(); } g.translate(0, -d); } g.restore(); };
  function peins(i) { // redessine la case et ses voisines
    const a = i % NX, b = Math.floor(i / NX), x = Math.max(0, (a - 1) * T), y = Math.max(0, (b - 1) * T), w = Math.min(W, (a + 2) * T) - x, h = Math.min(H, (b + 2) * T) - y; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(fond, x, y, w, h, x, y, w, h); g.drawImage(secs, x, y, w, h, x, y, w, h);
    for (let v = Math.max(0, b - 2); v <= Math.min(NZ - 1, b + 2); v++) for (let u = Math.max(0, a - 2); u <= Math.min(NX - 1, a + 2); u++) { const n = v * NX + u; if (etat[n] === 1) patte((u + 0.5) * T + Math.sin(n * 7.1) * 8, (v + 0.5) * T + Math.cos(n * 5.3) * 8, angle[n] + Math.sin(n * 3.7) * 0.35); }
    if (chutes.length) { g.beginPath(); let k = 0; for (let v = Math.max(0, b - 1); v <= Math.min(NZ - 1, b + 1); v++) for (let u = Math.max(0, a - 1); u <= Math.min(NX - 1, a + 1); u++) if (etat[v * NX + u] === 2) { g.rect(u * T, v * T, T, T); k++; } if (k) { g.clip(); chutes.forEach(bonhomme); } } g.restore(); sale = true;
  }
  return {
    mesh, chute(x, z, a) { chutes.push([x, z, a]); if (chutes.length > 6) chutes.shift(); for (let i = 0; i < N; i++) if (etat[i] === 2) peins(i); },
    vide() { etat.fill(0); sec.fill(0); chutes.length = 0; gs.clearRect(0, 0, W, H); g.drawImage(fond, 0, 0); sale = true; },
    // code : cases du serveur ; t, graine : séchage ; chiens : [x, z, angle] pour orienter les empreintes ; rend les cases marquées
    lis(code, t, graine, chiens) {
      let n = 0; for (let i = 0; i < N; i++) {
        if (!sec[i] && t > seche(i, graine)) { sec[i] = 1; const x = (i % NX + 0.5) * T, y = (Math.floor(i / NX) + 0.5) * T, d = gs.createRadialGradient(x, y, 0, x, y, T * 1.15); d.addColorStop(0, 'rgba(236,232,224,.95)'); d.addColorStop(0.55, 'rgba(236,232,224,.8)'); d.addColorStop(1, 'rgba(236,232,224,0)'); gs.fillStyle = d; gs.fillRect(x - T * 1.2, y - T * 1.2, T * 2.4, T * 2.4); peins(i); }
        const e = (LETTRES.indexOf(code[Math.floor(i / 3)]) >> (i % 3 * 2)) & 3; if (e === etat[i]) continue; if (e === 1) { n++; const [x, z] = centre(i); let m = 9; for (const c of chiens) { const d = Math.hypot(c[0] - x, c[1] - z); if (d < m) { m = d; angle[i] = c[2]; } } } etat[i] = e; peins(i);
      }
      if (sale) { tex.needsUpdate = true; sale = false; } return n;
    },
  };
}
