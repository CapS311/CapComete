// Range les triangles des décors de la map dans l'ordre que préfère la carte graphique, et ajoute à chaque forme un contour allégé (« ombre ») qui ne sert qu'à dessiner son ombre.
// node ordre.mjs <dossier brume3d d'origine> <dossier de sortie> [erreur en unités]
// Outil de fabrication, inutile pour jouer : à relancer si la map est recuite. Demande « npm i meshoptimizer » à côté de ce fichier.
import fs from 'fs'; import path from 'path'; import zlib from 'zlib';
import { MeshoptEncoder as E, MeshoptSimplifier as S } from 'meshoptimizer';
await E.ready; await S.ready; const [, , ici, la, err = '0.03'] = process.argv; fs.mkdirSync(la, { recursive: true }); let A = 0, B = 0, V0 = 0, V1 = 0;
const acmr = (a, n) => { const st = new Int32Array(n).fill(-99); let m = 0; for (const v of a) if (m - st[v] >= 16) st[v] = m++; return m; };
for (const f of fs.readdirSync(ici).filter((f) => /^carte-.*\.json$/.test(f))) {
  const nom = f.slice(0, -5), t = JSON.parse(fs.readFileSync(path.join(ici, f))), d = fs.readFileSync(path.join(ici, `${nom}.bin`)), sorties = []; let at = 0; if (t.objets.some((o) => o.ombre !== undefined)) throw new Error(`${nom} : déjà rangé`);
  for (const o of t.objets) {
    const n = o.sommets; let m = o.indices, p = o.debut; const u16 = (k) => { const a = new Uint16Array(n * k); for (let i = 0; i < n * k; i++) a[i] = d.readUInt16LE(p + i * 2); p += n * k * 2; return a; };
    const somme = (a, k) => { const r = new Uint16Array(a.length); for (let c = 0; c < k; c++) for (let i = 0, v = 0; i < n; i++) r[c * n + i] = v = (v + a[c * n + i]) & 65535; return r; };
    const pos = somme(u16(3), 3), uv = o.u ? somme(u16(2), 2) : null, idx = new Uint32Array(m); for (let i = 0, v = 0; i < m; i++) { const z = d.readUInt16LE(p + i * 2) + d.readUInt16LE(p + m * 2 + i * 2) * 65536; v += z & 1 ? -(z + 1) / 2 : z / 2; idx[i] = v; } p += m * 4;
    const reste = []; for (let k = 0; k < 2 + t.cuissons.length; k++) { reste.push(d.subarray(p, p + n * 3)); p += n * 3; } A += p - o.debut;
    // Triangles invisibles à l'œil (moins d'un point à l'écran) retirés, en respectant arrondis, couleurs et lumière cuite. « loin » : version des quartiers éloignés.
    const nu = uv ? 2 : 0, k = 12 + nu, A3 = new Float32Array(n * k), P0 = new Float32Array(n * 3); for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { P0[i * 3 + c] = pos[c * n + i] * o.p[3] / 65535; A3[i * k + c] = reste[0].readInt8(c * n + i) / 127; for (let q = 0; q < 3; q++) A3[i * k + 3 + q * 3 + c] = reste[1 + q][c * n + i] / 255; } for (let c = 0; c < nu; c++) A3[i * k + 12 + c] = uv[c * n + i] / 65535 * o.u[2]; }
    const allege = (l, e, wn, wc) => S.simplifyWithAttributes(l, P0, 3, A3, k, [wn, wn, wn, ...Array(9).fill(wc), ...Array(nu).fill(0.5)], null, 3, e, ['ErrorAbsolute'])[0];
    V0 += acmr(idx, n); const ix = allege(idx, 0.006, 0.03, 0.1).slice(), loin0 = allege(ix, 0.02, 0.06, 0.2).slice(), m0 = m; m = ix.length;
    const [remap, uniq] = E.reorderMesh(ix, true, false), range = (l) => { const c = l.slice(), [rm] = E.reorderMesh(c, true, false), inv = []; rm.forEach((v, i) => { if (v !== 0xffffffff) inv[v] = i; }); return c.map((v) => inv[v]); }, loin = range(loin0.map((v) => remap[v])); V1 += acmr(ix, uniq);
    const vieux = new Uint32Array(uniq); for (let i = 0; i < n; i++) if (remap[i] < uniq) vieux[remap[i]] = i; // sommets inutilisés : retirés
    const P = new Float32Array(uniq * 3), ext = o.p[3] / 65535; for (let i = 0; i < uniq; i++) for (let c = 0; c < 3; c++) P[i * 3 + c] = pos[c * n + vieux[i]] * ext;
    let ombre = new Uint32Array(0); if (o.matiere !== 'lumiere' && o.matiere !== 'herbe') { // mêmes positions = même sommet : l'ombre se moque des couleurs
      const vus = new Map(), colle = new Uint32Array(uniq); for (let i = 0; i < uniq; i++) { const k = `${P[i * 3]},${P[i * 3 + 1]},${P[i * 3 + 2]}`; if (!vus.has(k)) vus.set(k, i); colle[i] = vus.get(k); }
      const but = Math.floor(m / 3 * 0.05) * 3, r = [ix, ix.map((v) => colle[v])].map((l) => S.simplify(l, P, 3, but, +err, ['ErrorAbsolute'])[0]).sort((a, b) => a.length - b.length)[0]; 
      ombre = range(r); if (ombre.length > m * 0.8) ombre = new Uint32Array(0); }
    const tout = new Uint32Array(m + loin.length + ombre.length); tout.set(ix); tout.set(loin, m); tout.set(ombre, m + loin.length); const M = tout.length;
    const l = n16(uniq * 2 * (3 + (uv ? 2 : 0)) + M * 4 + uniq * 3 * reste.length); let q = 0; const delta = (a, k) => { for (let c = 0; c < k; c++) for (let i = 0, v = 0; i < uniq; i++) { const x = a[c * n + vieux[i]]; l.writeUInt16LE((x - v) & 65535, q); v = x; q += 2; } };
    delta(pos, 3); if (uv) delta(uv, 2); for (let i = 0, v = 0; i < M; i++) { const e = tout[i] - v; v = tout[i]; const z = e < 0 ? -e * 2 - 1 : e * 2; l.writeUInt16LE(z & 65535, q + i * 2); l.writeUInt16LE(Math.floor(z / 65536), q + M * 2 + i * 2); } q += M * 4;
    for (const r of reste) for (let c = 0; c < 3; c++) for (let i = 0; i < uniq; i++) l[q++] = r[c * n + vieux[i]]; if (q !== l.length) throw new Error('taille');
    Object.assign(o, { sommets: uniq, indices: m, loin: loin.length, ombre: ombre.length, debut: at }); const pad = Buffer.alloc((4 - (l.length % 4)) % 4); sorties.push(l, pad); at += l.length + pad.length; B += l.length;
  }
  const bin = Buffer.concat(sorties); fs.writeFileSync(path.join(la, `${nom}.bin`), bin); fs.writeFileSync(path.join(la, f), JSON.stringify(t)); const z = (b) => zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }).length;
  const s = (k) => t.objets.reduce((a, o) => a + o[k], 0); console.log(nom, 'tri', s('indices') / 3 | 0, 'loin', s('loin') / 3 | 0, 'ombre', s('ombre') / 3 | 0, 'Mo', (d.length / 1e6).toFixed(1), (bin.length / 1e6).toFixed(1), 'comprimé', (z(d) / 1e6).toFixed(2), (z(bin) / 1e6).toFixed(2));
}
function n16(n) { return Buffer.alloc(n); }
console.log('sommets calculés', V0, V1);
