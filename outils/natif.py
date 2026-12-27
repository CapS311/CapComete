# Skin Meshy importé tel quel (« natif ») : python3 outils/natif.py <modele_Meshy.glb> <id>
# Écrit public/brume3d/perso_<id>.glb : points, poids, squelette et animations d'origine ; seules les images sont compressées.
# Les animations de shared/captures.js absentes du modèle sont reprises de Costume : mêmes gestes, sur les os de ce skin (squelette Mixamo des deux côtés). Le modèle garde celles qu'il a déjà.
# Avec --decolle : pour un modèle dont les manches sont soudées aux flancs. Sous l'aisselle, chaque point suit soit le bras, soit le corps, et les triangles qui les reliaient sont retirés ; sans cela, une toile s'étire quand les bras se lèvent.
# Demande numpy et Pillow.
import io, json, re, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image

JEU = Path(__file__).resolve().parent.parent
modele, ident = Path(sys.argv[1]), sys.argv[2]
sortie, donneur = JEU / f'public/brume3d/perso_{ident}.glb', JEU / 'public/brume3d/perso_costume.glb'
if sortie == donneur: sys.exit('Costume est le modèle qui donne ses animations : il ne se refait pas avec cet outil.')
TAILLES = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}

# Quaternions (x, y, z, w), une ligne par image.
def mul(a, b):
    a, b = np.broadcast_arrays(a, b); x, y, z, w = np.moveaxis(a, -1, 0); X, Y, Z, W = np.moveaxis(b, -1, 0)
    return np.stack([w * X + x * W + y * Z - z * Y, w * Y - x * Z + y * W + z * X, w * Z + x * Y - y * X + z * W, w * W - x * X - y * Y - z * Z], -1)
inv = lambda q: q * np.array([-1, -1, -1, 1.])
norme = lambda v: v / np.linalg.norm(v, axis=-1, keepdims=True)
def tourne(q, v): return mul(mul(q, np.concatenate([v, np.zeros((*v.shape[:-1], 1))], -1)), inv(q))[..., :3]
def entre(a, b): return norme(np.append(np.cross(a, b), 1 + a @ b))  # plus petite rotation de a vers b
def de_matrice(m):
    m = m[:3, :3] / np.linalg.norm(m[:3, :3], axis=0); k = np.array([[m[0, 0] - m[1, 1] - m[2, 2], 0, 0, 0], [m[0, 1] + m[1, 0], m[1, 1] - m[0, 0] - m[2, 2], 0, 0], [m[0, 2] + m[2, 0], m[1, 2] + m[2, 1], m[2, 2] - m[0, 0] - m[1, 1], 0], [m[2, 1] - m[1, 2], m[0, 2] - m[2, 0], m[1, 0] - m[0, 1], np.trace(m)]]) / 3
    return np.linalg.eigh(k)[1][:, -1]

class Glb:
    def __init__(self, chemin):
        d = Path(chemin).read_bytes(); n = struct.unpack_from('<I', d, 12)[0]; self.j = json.loads(d[20:20 + n]); self.b = d[28 + n:]
        noeuds = self.j['nodes']; self.parent = {c: i for i, x in enumerate(noeuds) for c in x.get('children', [])}; self.num = {re.sub('^mixamorig:?', '', x.get('name', '')): i for i, x in enumerate(noeuds)}
        s = self.j['skins'][0]; self.lie = {o: np.linalg.inv(m.reshape(4, 4).T.astype(float)) for o, m in zip(s['joints'], self.lire(s['inverseBindMatrices']))}
    def vue(self, i):
        v = self.j['bufferViews'][i]; o = v.get('byteOffset', 0); return self.b[o:o + v['byteLength']]
    def lire(self, i):
        a = self.j['accessors'][i]; assert a['componentType'] == 5126; n = TAILLES[a['type']]; return np.frombuffer(self.vue(a['bufferView']), '<f4', a['count'] * n, a.get('byteOffset', 0)).reshape(-1, n)
    def ou(self, nom): return self.lie[self.num[nom]][:3, 3]
    def dehors(self, i):  # rotation et échelle des noeuds au-dessus du squelette
        q, k = np.array([0, 0, 0, 1.]), 1.0
        while i in self.parent: i = self.parent[i]; x = self.j['nodes'][i]; q = mul(np.array(x.get('rotation', [0, 0, 0, 1.])), q); k *= x.get('scale', [1])[0]
        return q, k

M, C = Glb(modele), Glb(donneur)
noms = [n for n, i in M.num.items() if i in M.lie]; ordre = sorted(noms, key=lambda n: sum(1 for _ in iter(lambda c=[M.num[n]]: c.__setitem__(0, M.parent.get(c[0])) or c[0], None)))
# Chaque segment du modèle au repos est ramené dans la direction de celui de Costume : les bras écartés d'un modèle ne décalent pas les gestes.
SEGMENTS = {f'{c}{a}': f'{c}{b}' for c in ('Left', 'Right') for a, b in (('Arm', 'ForeArm'), ('ForeArm', 'Hand'), ('Hand', 'HandMiddle1'), ('UpLeg', 'Leg'), ('Leg', 'Foot'))}
aligne = {n: entre(norme(M.ou(n) - M.ou(b)), norme(C.ou(n) - C.ou(b))) if b in M.num and b in C.num else np.array([0, 0, 0, 1.]) for n, b in SEGMENTS.items()}
RIEN = np.array([0, 0, 0, 1.]); hanche = M.ou('Hips')[1] / C.ou('Hips')[1]
jambes = lambda g: np.linalg.norm(g.ou('LeftUpLeg') - g.ou('LeftLeg')) + np.linalg.norm(g.ou('LeftLeg') - g.ou('LeftFoot'))

def reprend(anim):
    pistes = {}
    for c in anim['channels']: s = anim['samplers'][c['sampler']]; pistes[c['target']['node'], c['target']['path']] = (C.lire(s['input'])[:, 0], C.lire(s['output']))
    debut, fin = min(t[0] for t, _ in pistes.values()), max(t[-1] for t, _ in pistes.values()); T = np.linspace(debut, fin, round((fin - debut) * 30) + 1)
    def suit(i, quoi, base):
        if (i, quoi) not in pistes: return np.tile(np.array(C.j['nodes'][i].get(quoi, base), float), (len(T), 1))
        t, x = pistes[i, quoi]; x = x.astype(float).copy()
        if quoi == 'rotation':
            for k in range(1, len(x)):
                if x[k] @ x[k - 1] < 0: x[k] *= -1
        r = np.stack([np.interp(T, t, x[:, c]) for c in range(x.shape[1])], -1); return norme(r) if quoi == 'rotation' else r
    monde = {}
    def rot(i):  # rotation de l'os dans l'espace du modèle
        if i not in monde: r = suit(i, 'rotation', [0, 0, 0, 1]); monde[i] = mul(rot(C.parent[i]), r) if i in C.parent else r
        return monde[i]
    geste, res = {}, {}
    for n in ordre:
        i, p = M.num[n], M.parent.get(M.num[n]); np_ = next((k for k, v in M.num.items() if v == p), None); repos = de_matrice(M.lie[i])
        if n in C.num and C.num[n] in C.lie: geste[n] = mul(mul(rot(C.num[n]), inv(de_matrice(C.lie[C.num[n]]))), aligne.get(n, RIEN))
        else: geste[n] = geste[np_]
        dessus = mul(geste[np_], de_matrice(M.lie[p])) if p in M.lie else M.dehors(i)[0]
        r = norme(mul(inv(dessus), mul(geste[n], repos)))
        for k in range(1, len(r)):
            if r[k] @ r[k - 1] < 0: r[k] *= -1
        res[i, 'rotation'] = r
    # Bassin : même trajet, à l'échelle des jambes de ce skin.
    h, qc, kc = C.num['Hips'], *C.dehors(C.num['Hips']); p = tourne(qc, suit(h, 'translation', [0, 0, 0])) * kc; k = jambes(M) / jambes(C); d = p - C.ou('Hips')
    qm, km = M.dehors(M.num['Hips']); res[M.num['Hips'], 'translation'] = tourne(inv(qm), M.ou('Hips') + d * k) / km
    return T - T[0], res

# Manches soudées aux flancs. Hauteurs en part de la taille du modèle, sous l'épaule.
def decolle():
    p = M.j['meshes'][0]['primitives'][0]; a = p['attributes']; acc = M.j['accessors']; brut = lambda i, t: np.frombuffer(M.vue(acc[i]['bufferView']), {5121: 'u1', 5123: '<u2', 5125: '<u4'}[acc[i]['componentType']]).reshape(-1, t)
    P, W, J, I = M.lire(a['POSITION']), M.lire(a['WEIGHTS_0']).copy(), brut(a['JOINTS_0'], 4), brut(p['indices'], 3); de = {i: n for n, i in M.num.items()}
    bras = np.array([bool(re.match('(Left|Right)(Arm|ForeArm|Hand)', de[o])) for o in M.j['skins'][0]['joints']])[J]; w = (W * bras).sum(1); taille = P[:, 1].max(); bas = M.ou('LeftArm')[1] - P[:, 1]
    t = np.clip((bas / taille - 0.08) / 0.03, 0, 1); but = w + (np.where(w > 0.5, 1.0, 0.0) - w) * t  # part du bras voulue pour chaque point
    W *= np.where(bras, (but / np.maximum(w, 1e-6))[:, None], ((1 - but) / np.maximum(1 - w, 1e-6))[:, None]); W /= W.sum(1, keepdims=True)
    garde = ~((np.ptp(but[I], axis=1) > 0.5) & (t[I].max(1) > 0)); v = {a['WEIGHTS_0']: W.astype('<f4').tobytes(), p['indices']: I[garde].tobytes()}; acc[p['indices']]['count'] = int(garde.sum() * 3)
    print(f'manches décollées : {int((~garde).sum())} triangles retirés sur {len(I)}'); return {acc[i]['bufferView']: x for i, x in v.items()}
refait = decolle() if '--decolle' in sys.argv else {}

# Réécriture : images compressées, puis animations manquantes.
j, morceaux, place = M.j, [], 0
def ajoute(donnees):
    global place
    morceaux.append(donnees + b'\0' * (-len(donnees) % 4)); o = place; place += len(morceaux[-1]); return {'buffer': 0, 'byteOffset': o, 'byteLength': len(donnees)}
relief = {j['textures'][m['normalTexture']['index']]['source'] for m in j['materials'] if 'normalTexture' in m}; images = {im['bufferView']: i for i, im in enumerate(j['images'])}; vues = []
for i, v in enumerate(j['bufferViews']):
    if i in images:
        f = io.BytesIO(); Image.open(io.BytesIO(M.vue(i))).convert('RGB').save(f, 'WEBP', quality=88 if images[i] in relief else 90, method=6); vues.append({**{k: x for k, x in v.items() if k not in ('byteOffset', 'byteLength', 'buffer')}, **ajoute(f.getvalue())}); j['images'][images[i]]['mimeType'] = 'image/webp'
    else: vues.append({**v, **ajoute(refait.get(i) or M.vue(i))})
j['bufferViews'] = vues
for t in j['textures']: t['extensions'] = {'EXT_texture_webp': {'source': t.pop('source')}}
for k in ('extensionsUsed', 'extensionsRequired'): j[k] = sorted({*j.get(k, []), 'EXT_texture_webp'})
def accesseur(x, genre):
    x = np.asarray(x, '<f4'); vues.append(ajoute(x.tobytes())); j['accessors'].append({'bufferView': len(vues) - 1, 'componentType': 5126, 'count': len(x), 'type': genre, **({'min': [float(x.min())], 'max': [float(x.max())]} if genre == 'SCALAR' else {})}); return len(j['accessors']) - 1
a_lui = {a['name'] for a in j['animations']}; reprises = []
for source in re.findall(r"source: '([^']+)'", (JEU / 'shared/captures.js').read_text('utf-8')):
    if source in a_lui: continue
    T, res = reprend(next(a for a in C.j['animations'] if a['name'] == source)); t = accesseur(T, 'SCALAR'); a = {'name': source, 'channels': [], 'samplers': []}
    for (i, quoi), x in res.items():
        a['channels'].append({'sampler': len(a['samplers']), 'target': {'node': i, 'path': quoi}}); a['samplers'].append({'input': t, 'output': accesseur(x, 'VEC4' if quoi == 'rotation' else 'VEC3'), 'interpolation': 'LINEAR'})
    j['animations'].append(a); reprises.append(source)
j['buffers'] = [{'byteLength': place}]; texte = json.dumps(j, separators=(',', ':')).encode(); texte += b' ' * (-len(texte) % 4); corps = b''.join(morceaux)
sortie.write_bytes(struct.pack('<4sII', b'glTF', 2, 28 + len(texte) + len(corps)) + struct.pack('<I4s', len(texte), b'JSON') + texte + struct.pack('<I4s', len(corps), b'BIN\0') + corps)
print(f'{sortie.name} : {sortie.stat().st_size / 1e6:.1f} Mo ; animations du modèle : {sorted(a_lui)} ; reprises de Costume : {reprises}')
