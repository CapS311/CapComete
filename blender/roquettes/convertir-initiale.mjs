// Version de référence, sans optimisation : la ville brute, seulement compressée sans perte (meshopt), images d'origine. Sert aux comparaisons avant/après.
//   node convertir-initiale.mjs <ville brute .glb>
import { statSync } from 'node:fs';
import path from 'node:path';
import { EXTMeshoptCompression } from '@gltf-transform/extensions';
import { RACINE, io, lire, morceaux, ensembles } from './ville.mjs';
const doc = await lire(process.argv[2]), liste = morceaux(doc), { S, n, corps } = ensembles(liste), buf = doc.getRoot().listBuffers()[0], partages = new Map();
for (const o of liste) partages.set(o.p, (partages.get(o.p) || 0) + 1);
for (const [o, ids] of S) { if (partages.get(o.p) > 1) { const m = Math.max(...ids); if (m) o.n.setExtras({ b: m }); } else if (ids.some((x) => x)) o.p.setAttribute('_BAT', doc.createAccessor().setType('SCALAR').setArray(ids).setBuffer(buf)); }
doc.getRoot().setExtras({ ensembles: n });
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
const f = path.join(RACINE, 'public', 'brume3d', 'roquettes-initiale.glb'); await io.write(f, doc); console.log(`${corps} corps, ${n} ensembles qui peuvent s'effacer, ${(statSync(f).size / 1e6).toFixed(1)} Mo`);
