# Range le modèle de l'étoile (Meshy, .glb) pour le jeu : public/brume3d/etoile.bin (forme) et etoile.webp (couleur).
# La texture de relief du modèle n'est pas reprise : elle dessine des éclats noirs le long des arêtes.
# python3 etoile.py <modele.glb> <dossier brume3d>
import io, json, struct, sys
import numpy as np
from PIL import Image

d = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[28 + n:]; OUT = sys.argv[2]
vue = lambda i: (lambda v: b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])(j['bufferViews'][i])
prim = j['meshes'][0]['primitives'][0]; lit = lambda i, t, k: np.frombuffer(vue(j['accessors'][i]['bufferView']), t).reshape(-1, k)
A = prim['attributes']; P, N, U, I = lit(A['POSITION'], '<f4', 3), lit(A['NORMAL'], '<f4', 3), lit(A['TEXCOORD_0'], '<f4', 2), lit(prim['indices'], '<u2', 1)
P = P - (P.max(0) + P.min(0)) / 2; P = P / np.abs(P).max() # centrée, rayon 1
assert U.min() >= 0 and U.max() <= 1
with open(f'{OUT}/etoile.bin', 'wb') as f: # nombre de sommets, d'indices ; positions et normales sur 4 colonnes, textures, indices
    f.write(struct.pack('<II', len(P), len(I))); z = np.zeros((len(P), 1))
    f.write(np.round(np.hstack([P, z]) * 32767).astype('<i2').tobytes()); f.write(np.round(np.hstack([N, z]) * 127).astype('i1').tobytes()); f.write(np.round(U * 65535).astype('<u2').tobytes()); f.write(I.astype('<u2').tobytes())
M = j['materials'][0]; image = lambda t: Image.open(io.BytesIO(vue(j['images'][j['textures'][t['index']]['source']]['bufferView']))).convert('RGB')
image(M['pbrMetallicRoughness']['baseColorTexture']).resize((1024, 1024), Image.LANCZOS).save(f'{OUT}/etoile.webp', quality=88, method=6)
print(len(P), 'sommets', len(I) // 3, 'triangles')
