// Fabrique public/brume3d/main-dtc.bin, la main de la case DTC vue de dos : un volume modelé (os, articulations, ongle, plis) dont on garde le relief vu de dessus. Deux morceaux : le poing, et le majeur, que cases.js plie et déplie. Outil de fabrication, inutile pour jouer.
// node outils/main-dtc.mjs
import fs from 'node:fs'; import * as THREE from 'three';

const { max, min, hypot, exp, abs, sqrt } = Math, doux = (a, b, x) => { const k = min(1, max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, bosse = (x, y, X, Y, a, b = a) => exp(-(((x - X) / a) ** 2) - ((y - Y) / b) ** 2);
// Os : deux bouts [x, y, z, rayon], peau tendue de l'un à l'autre.
const os = (a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, e = b[3] - a[3]; return (x, y, z) => { const X = x - a[0], Y = y - a[1], Z = z - a[2], t = min(1, max(0, (X * d[0] + Y * d[1] + Z * d[2]) / n)); return hypot(X - d[0] * t, Y - d[1] * t, Z - d[2] * t) - a[3] - e * t; }; };
const chaine = (...p) => { const l = p.slice(1).map((b, i) => os(p[i], b)); return (x, y, z) => { let d = 9; for (const f of l) d = union(d, f(x, y, z), 0.03); return d; }; };
const union = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };

const paume = [chaine([-0.045, -0.55, 0, 0.135], [-0.25, 0.0, 0.03, 0.125]), chaine([0.005, -0.56, 0.01, 0.14], [-0.06, 0.05, 0.075, 0.135]), chaine([0.05, -0.56, 0.01, 0.14], [0.13, 0.02, 0.045, 0.122]), chaine([0.095, -0.54, 0, 0.13], [0.3, -0.07, 0.015, 0.112])];
const plies = [chaine([-0.25, 0.0, 0.05, 0.126], [-0.268, 0.19, 0.02, 0.116], [-0.262, 0.25, -0.08, 0.1]), chaine([0.13, 0.02, 0.06, 0.122], [0.15, 0.2, 0.025, 0.113], [0.15, 0.255, -0.08, 0.1]), chaine([0.3, -0.07, 0.03, 0.11], [0.35, 0.09, 0.005, 0.099], [0.352, 0.13, -0.08, 0.085])];
const majeur = chaine([-0.06, 0.05, 0.075, 0.128], [-0.058, 0.25, 0.075, 0.112], [-0.056, 0.43, 0.085, 0.117], [-0.054, 0.54, 0.075, 0.102], [-0.052, 0.65, 0.07, 0.103], [-0.05, 0.765, 0.05, 0.09]);
const pouce = chaine([-0.1, -0.5, 0, 0.13], [-0.34, -0.33, 0.03, 0.12], [-0.46, -0.13, 0.055, 0.103], [-0.478, 0.03, 0.065, 0.1], [-0.448, 0.14, 0.055, 0.08]);
const poignet = chaine([0.025, -0.58, 0.0, 0.15], [0.03, -0.74, -0.01, 0.146], [0.035, -0.95, -0.03, 0.165], [0.035, -1.3, -0.1, 0.185]);
const poing = (x, y, z) => { let d = poignet(x, y, z); for (const f of paume) d = union(d, f(x, y, z), 0.14); for (const f of plies) d = union(d, f(x, y, z), 0.028); return union(d, pouce(x, y, z), 0.045); };
const entier = (x, y, z) => union(poing(x, y, z), majeur(x, y, z), 0.045);
const morceaux = [];

for (const doigt of [false, true]) { const tout = doigt ? entier : poing, contour = doigt ? (x, y, z) => max(majeur(x, y, z), 0.02 - y) : poing, pas = 0.0105;
  const X0 = -0.66, Y0 = -1.02, nx = Math.ceil(1.2 / pas), ny = Math.ceil(1.92 / pas), bord = (x, y) => { let d = 9; for (let z = -0.12; z < 0.13; z += 0.012) d = min(d, contour(x, y, z)); return d; };
  const N = (nx + 1) * (ny + 1), px = new Float32Array(N), py = new Float32Array(N), s = new Float32Array(N), id = (i, j) => j * (nx + 1) + i;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = id(i, j); px[k] = X0 + i * pas; py[k] = Y0 + j * pas; s[k] = bord(px[k], py[k]); }
  const faces = [], vus = new Uint8Array(N); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = [id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)]; if (q.filter((k) => s[k] < 0).length < 2) continue; for (const k of q) vus[k] = 1; faces.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
  // Contour net : les points juste dehors reviennent sur le bord.
  for (let k = 0; k < N; k++) if (vus[k] && s[k] > -pas * 0.35) for (let n = 0; n < 3; n++) { const e = 0.004, d = bord(px[k], py[k]), gx = (bord(px[k] + e, py[k]) - d) / e, gy = (bord(px[k], py[k] + e) - d) / e, g = max(0.3, gx * gx + gy * gy); px[k] -= (d + 0.001) * gx / g; py[k] -= (d + 0.001) * gy / g; }
  const haut = (x, y) => { let z = 0.34; for (let n = 0; n < 40; n++) { const d = tout(x, y, z); if (d < 0.0006) break; z -= max(d * 0.9, 0.0008); if (z < -0.14) break; } return z; };
  // Détails : plis des articulations, tendons, contour de l'ongle.
  const ongle = (x, y) => { const u = (x + 0.0505) / 0.058, v = (y - 0.757) / 0.075; return (u ** 4 + abs(v) ** 3) - 1; };
  const ongles = (x, y) => (doigt ? ongle(x, y) : 9);
  const pli = (x, y, X, Y, l) => { let r = 0; for (const d of [-0.024, 0, 0.024]) r += exp(-(((y - Y - d - 3 * (x - X) ** 2 * Math.sign(d)) / 0.0062) ** 2)) * (d ? 0.65 : 1); return r * doux(l, l * 0.35, abs(x - X)); };
  const creux = (x, y) => (doigt ? pli(x, y, -0.056, 0.43, 0.095) + 0.75 * pli(x, y, -0.052, 0.65, 0.08) : 0.7 * pli(x, y, -0.47, -0.1, 0.075)) + 0.4 * (pli(x, y, -0.258, 0.075, 0.07) + pli(x, y, 0.14, 0.09, 0.07) + pli(x, y, 0.325, 0.0, 0.06) + pli(x, y, -0.058, 0.1, 0.07));
  const tendon = (x, y) => { let r = 0; for (const [a, b] of [[-0.25, 0.0], [-0.06, 0.03], [0.13, 0.03], [0.3, 0.09]]) { const t = (y + 0.62) / 0.6; if (t > 0 && t < 1) r += exp(-(((x - (0.05 + (a - 0.05) * t)) / 0.022) ** 2)) * doux(0.2, 0.7, t) * doux(1.02, 0.85, t); } return r; };
  const relief = (x, y) => { const o = ongles(x, y); return haut(x, y) - 0.006 * creux(x, y) + 0.009 * tendon(x, y) + 0.007 * doux(0.1, -0.35, o) - 0.007 * exp(-((o - 0.25) ** 2) / 0.03); };
  const pos = [], nor = [], col = [], C = (h) => new THREE.Color(h), base = C('#f6bd80'), ombre = C('#94381c'), rose = C('#f39060'), clair = C('#ffeec2'), kO = C('#ffd9d0'), kB = C('#fffaf4'), c = C('#fff'), n = new THREE.Vector3(), ordre = new Int32Array(N).fill(-1), V = [];
  for (let k = 0; k < N; k++) if (vus[k]) {
    const x = px[k], y = py[k], e = 0.007, h = relief(x, y), dehors = s[k] > -pas * 0.35; ordre[k] = V.length / 9;
    let gx = (relief(x + e, y) - relief(x - e, y)) / (2 * e), gy = (relief(x, y + e) - relief(x, y - e)) / (2 * e); const pente = hypot(gx, gy), lum = (gx * 0.45 - gy * 0.55 + 0.72) / Math.sqrt(gx * gx + gy * gy + 1), q = min(1, 1.7 / max(pente, 1e-4)); gx *= q; gy *= q; n.set(-gx, 1, gy).normalize();
    // Creux entre les doigts : la hauteur moyenne autour dépasse celle du point.
    let m = 0; for (let a = 0; a < 8; a++) { const X = x + Math.cos(a * 0.785) * 0.05, Y = y + Math.sin(a * 0.785) * 0.05; m += max(haut(X, Y), 0) / 8; } const fond = doux(0.004, 0.06, m - h), arete = doux(0.0, 0.045, h - m);
    {
      const o = ongles(x, y); c.copy(base).lerp(clair, arete * 0.45);
      c.lerp(rose, min(0.6, 0.5 * (bosse(x, y, -0.06, 0.07, 0.08) + bosse(x, y, -0.25, 0.03, 0.08) + bosse(x, y, 0.13, 0.05, 0.08) + bosse(x, y, 0.3, -0.04, 0.07) + bosse(x, y, -0.056, 0.42, 0.07, 0.05)) + 0.55 * bosse(x, y, -0.05, 0.82, 0.12, 0.07) + 0.3 * bosse(x, y, -0.48, 0.17, 0.08)));
      c.lerp(ombre, min(0.85, fond * 0.8 + creux(x, y) * 0.26 + doux(1.2, 3, pente) * 0.12));
      c.lerp(ombre, doux(0.62, -0.1, lum) * 0.72).lerp(clair, doux(0.76, 0.98, lum) * 0.6);
      if (o < 0.12) c.lerp(doigt && y > 0.815 ? kB : kO, doux(0.12, -0.1, o)).lerp(kB, doigt ? 0.55 * bosse(x, y, -0.05, 0.688, 0.035, 0.016) + 0.5 * bosse(x, y, -0.075, 0.76, 0.012, 0.035) : 0); else c.lerp(ombre, exp(-((o - 0.35) ** 2) / 0.05) * 0.4);
    }
    V.push(x, 0.193 + max(0, dehors ? min(h, 0.02) : h) * 0.6 + (doigt ? 0.0015 : 0) - 0.17 * (1 - doux(-0.96, -0.68, y)), -y, n.x, n.y, n.z, c.r, c.g, c.b);
  }
  { let q = 0; for (let i = 0; i < V.length; i += 9) if (V[i + 1] > V[q + 1]) q = i; console.log('point le plus haut', V.slice(q, q + 9).map((v) => v.toFixed(3)).join(' ')); }
  const n0 = V.length / 9, f = Uint16Array.from(faces, (k) => ordre[k]), P = new Float32Array(n0 * 3), Q = new Int8Array(n0 * 3), K = new Uint8Array(n0 * 3); for (let i = 0; i < n0; i++) for (let q = 0; q < 3; q++) { P[i * 3 + q] = V[i * 9 + q]; Q[i * 3 + q] = Math.round(V[i * 9 + 3 + q] * 127); K[i * 3 + q] = Math.round(sqrt(min(1, max(0, V[i * 9 + 6 + q]))) * 255); }
  const o = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength), cale = (b) => Buffer.concat([b, Buffer.alloc((4 - b.length % 4) % 4)]); if (n0 > 65535) throw new Error('trop de points');
  morceaux.push(cale(Buffer.concat([o(Uint32Array.of(n0, f.length)), o(P), o(f), o(Q), o(K)]))); console.log(doigt ? 'doigt' : 'poing', n0, 'points', f.length / 3, 'triangles');
}
const sortie = Buffer.concat(morceaux); fs.writeFileSync(new URL('../public/brume3d/main-dtc.bin', import.meta.url), sortie); console.log(sortie.length, 'octets');
