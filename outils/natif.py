# Skin Meshy importé tel quel (« natif ») : python3 outils/natif.py <modele_Meshy.glb> <id>
# Écrit public/brume3d/perso_<id>.glb : points, poids, squelette et animations d'origine ; seules les images sont compressées.
# Les animations de shared/captures.js absentes du modèle sont reprises de Costume : mêmes gestes, sur les os de ce skin (squelette Mixamo des deux côtés). Le modèle garde celles qu'il a déjà.
# Avec --decolle : pour un modèle dont les manches sont soudées aux flancs. Sous l'aisselle, chaque point suit soit le bras, soit le corps, et les triangles qui les reliaient sont retirés et les trous refermés ; sans cela, une toile s'étire quand les bras se lèvent.
# Avec --mains : pour un modèle aux mains dans les poches, donc sans mains. Il reçoit celles de Lenny, à sa couleur de peau, ce qui dépassait des poches est retiré, et toutes ses animations viennent de Costume.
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

# Maillage d'un modèle, en tableaux modifiables.
TYPES = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NOMS = {'P': 'POSITION', 'N': 'NORMAL', 'U': 'TEXCOORD_0', 'J': 'JOINTS_0', 'W': 'WEIGHTS_0'}
def maillage(g):
    p = g.j['meshes'][0]['primitives'][0]; rang = {**{c: p['attributes'][n] for c, n in NOMS.items()}, 'I': p['indices']}; acc = g.j['accessors']
    m = {c: np.frombuffer(g.vue(acc[i]['bufferView']), TYPES[acc[i]['componentType']]).reshape(-1, 3 if c == 'I' else TAILLES[acc[i]['type']]).copy() for c, i in rang.items()}
    de = {i: n for n, i in g.num.items()}; m['rang'] = rang; m['os'] = [de[o] for o in g.j['skins'][0]['joints']]; m['haut'] = float(m['P'][:, 1].max()); return m
def part(m, motif): return (m['W'] * np.array([bool(re.match(motif, n)) for n in m['os']])[m['J']]).sum(1)  # part de chaque point tenue par ces os
def images_de(g):  # couleur, relief, brillance
    mat = g.j['materials'][0]; t = lambda x: next(iter(g.j['textures'][x['index']].get('extensions', {}).values()), g.j['textures'][x['index']])['source']
    return {'couleur': t(mat['pbrMetallicRoughness']['baseColorTexture']), 'relief': t(mat['normalTexture']), 'brillance': t(mat['pbrMetallicRoughness']['metallicRoughnessTexture'])}
ouvre = lambda g, i: Image.open(io.BytesIO(g.vue(g.j['images'][i]['bufferView']))).convert('RGB')
lineaire = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def est_peau(m, image):  # triangles couleur peau, lus au centre
    c = m['U'][m['I']].mean(1); h, l = image.shape[:2]; x = lineaire(image[np.clip((c[:, 1] * h).astype(int), 0, h - 1), np.clip((c[:, 0] * l).astype(int), 0, l - 1)] / 255.); return (x[:, 0] > 0.12) & (x[:, 0] / np.maximum(x[:, 2], 0.01) > 1.5), x
G = maillage(M); neuves = {}  # neuves : images refaites

# Manches soudées aux flancs. Hauteurs en part de la taille du modèle, sous l'épaule.
def decolle():
    P, W, I = G['P'], G['W'], G['I']; bras = np.array([bool(re.match('(Left|Right)(Arm|ForeArm|Hand)', n)) for n in G['os']])[G['J']]; w = (W * bras).sum(1); bas = M.ou('LeftArm')[1] - P[:, 1]
    t = np.clip((bas / G['haut'] - 0.06) / 0.03, 0, 1); but = w + (np.where(w > 0.5, 1.0, 0.0) - w) * t  # part du bras voulue pour chaque point
    W = W * np.where(bras, (but / np.maximum(w, 1e-6))[:, None], ((1 - but) / np.maximum(1 - w, 1e-6))[:, None]); G['W'] = (W / W.sum(1, keepdims=True)).astype('<f4')
    garde = ~((np.ptp(but[I], axis=1) > 0.5) & (t[I].max(1) > 0)); G['I'] = I[garde]; print(f'manches décollées : {int((~garde).sum())} triangles retirés sur {len(I)}')

# Bouts de main qui dépassaient des poches.
def vide_poches():
    peau, _ = est_peau(G, np.asarray(ouvre(M, images_de(M)['couleur']))); y = G['P'][G['I'], 1].mean(1) / G['haut']; corps = part(G, '(Left|Right)(Arm|ForeArm)')[G['I']].max(1) < 0.5
    G['I'] = G['I'][~(peau & (y > 0.35) & (y < 0.62) & (corps | (y < 0.6)))]

# Mains de Lenny, posées au bout des avant-bras, tenues par le seul os de la main. Leurs morceaux d'image sont ajoutés sous ceux du modèle.
def mains():
    D = Glb(JEU / 'public/brume3d/perso_lenny.glb'); d = maillage(D); ech = G['haut'] / d['haut']; di, mi = images_de(D), images_de(M); src = {k: np.asarray(ouvre(D, i)) for k, i in di.items()}; dst = {k: ouvre(M, i) for k, i in mi.items()}
    peauD, xd = est_peau(d, src['couleur']); peauM, xm = est_peau(G, np.asarray(dst['couleur'])); gain = np.median(xm[peauM], 0) / np.median(xd[peauD], 0)
    blocs = []
    for c in ('Left', 'Right'):
        bout = (part(d, f'{c}(Hand|ForeArm)') > 0.5); t = d['I'][peauD & bout[d['I']].all(1) & (part(d, f'{c}(Hand|ForeArm)')[d['I']].max(1) > 0.5)]; m = morceaux_de(t, d['P']); t = t[m == np.bincount(m).argmax()]; ids, t = np.unique(t, return_inverse=True); t = t.reshape(-1, 3)
        sens = lambda g: entre(norme(g.ou(f'{c}Hand') - g.ou(f'{c}ForeArm')), np.array([0, -1., 0])); R = mul(inv(sens(M)), sens(D)); aligne[f'{c}Hand'] = mul(entre(norme(D.ou(f'{c}Hand') - D.ou(f'{c}HandMiddle1')), norme(C.ou(f'{c}Hand') - C.ou(f'{c}HandMiddle1'))), inv(R))
        for n in noms:
            if n.startswith(f'{c}Hand'): aligne[n] = aligne[f'{c}Hand']
        axe = norme(M.ou(f'{c}Hand') - M.ou(f'{c}ForeArm')); P = tourne(R, (d['P'][ids] - D.ou(f'{c}Hand')) * ech) + M.ou(f'{c}Hand') - axe * 0.006 * G['haut']
        blocs.append((P, tourne(R, d['N'][ids].astype(float)), d['U'][ids].copy(), G['os'].index(f'{c}Hand'), t)); print(f'main {c} : {len(t)} triangles')
    # Îlots d'image des mains, rangés dans une bande ajoutée en bas de chaque image.
    L = src['couleur'].shape[1]; ilots = []
    for b, (_, _, U, _, t) in enumerate(blocs):
        chef = np.arange(len(U))
        while True:
            bas = chef.copy(); m = chef[t].min(1)
            for k in range(3): np.minimum.at(bas, t[:, k], m)
            if (bas == chef).all(): break
            chef = bas
        for r in np.unique(chef): v = np.where(chef == r)[0]; a, z = np.floor(U[v].min(0) * L).astype(int) - 6, np.ceil(U[v].max(0) * L).astype(int) + 6; ilots.append((b, v, np.maximum(a, 0), np.minimum(z, L)))
    ilots.sort(key=lambda i: -(i[3] - i[2])[1]); x = y0 = rangee = 0; places = []
    for i in ilots:
        l, h = i[3] - i[2]
        if x + l > L: x = 0; y0 += rangee; rangee = 0
        places.append((x, y0)); x += l; rangee = max(rangee, h)
    H = -(-(y0 + rangee) // 64) * 64; f = L / (L + H)
    for k, im in dst.items():
        n = im.size[0]; e = n / L; s = Image.fromarray(src[k]); toile = Image.new('RGB', (n, n + round(H * e)), (128, 128, 255) if k == 'relief' else (0, 0, 0)); toile.paste(im, (0, 0))
        for (b, v, a, z), (px, py) in zip(ilots, places):
            q = s.size[0] / L; bout = s.crop((round(a[0] * q), round(a[1] * q), round(z[0] * q), round(z[1] * q)))
            if k == 'couleur': c = lineaire(np.asarray(bout) / 255.) * gain; bout = Image.fromarray((np.clip(np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055), 0, 1) * 255).round().astype('uint8'))
            l, h = (max(1, round(x * e)) for x in z - a); toile.paste(bout.resize((l, h), Image.LANCZOS), (round(px * e), n + round(py * e)))
        neuves[mi[k]] = toile
    G['U'][:, 1] *= f
    for (b, v, a, z), (px, py) in zip(ilots, places): U = blocs[b][2]; U[v] = np.stack([(U[v, 0] * L - a[0] + px) / L, (U[v, 1] * L - a[1] + py + L) / (L + H)], -1)
    for P, N, U, o, t in blocs:
        n = len(P); J, W = np.zeros((n, 4), G['J'].dtype), np.zeros((n, 4), '<f4'); J[:, 0] = o; W[:, 0] = 1; G['I'] = np.concatenate([G['I'], (t + len(G['P'])).astype(G['I'].dtype)])
        for c, x in zip('PNUJW', (P, N, U, J, W)): G[c] = np.concatenate([G[c], x.astype(G[c].dtype)])
    assert len(G['P']) < 65536 or G['I'].dtype != np.dtype('<u2')
# Miettes laissées par les coupes : petits morceaux de moins de 40 triangles qui n'existaient pas à part dans le modèle.
def morceaux_de(I, P=None):
    _, soude = np.unique(np.round(G['P'] if P is None else P, 5), axis=0, return_inverse=True); t = soude.reshape(-1)[I]; chef = np.arange(soude.max() + 1)
    while True:
        bas = chef.copy(); m = chef[t].min(1)
        for k in range(3): np.minimum.at(bas, t[:, k], m)
        bas = bas[bas]
        if (bas == chef).all(): return chef[t[:, 0]]
        chef = bas
def balaie(avant):
    a, b = morceaux_de(avant), morceaux_de(G['I']); taille = np.bincount(b); entier = {tuple(x): n for x, n in zip(avant.tolist(), np.bincount(a)[a])}
    garde = np.array([taille[c] >= 40 or entier.get(tuple(x), 0) == taille[c] for x, c in zip(G['I'].tolist(), b)]); print(f'miettes : {int((~garde).sum())} triangles retirés'); G['I'] = G['I'][garde]
# Bords ouverts, points confondus réunis : (de, vers) -> triangle.
def bords(I, soude):
    t = soude[I]; a = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]).tolist(); tri = np.tile(np.arange(len(I)), 3).tolist(); vus = {}
    for (x, y), k in zip(a, tri):
        if x != y: vus.setdefault((x, y), []).append(k)
    return {e: l[0] for e, l in vus.items() if len(vus.get((e[1], e[0]), [])) < len(l)}
# Triangles les plus petits possibles pour fermer un contour.
def ferme(X):
    n = len(X); cout, choix = np.zeros((n, n)), np.zeros((n, n), int)
    for d in range(2, n):
        i = np.arange(n - d); k = i[:, None] + np.arange(1, d); a, b, c = X[i][:, None], X[k], X[i + d][:, None]
        aire = np.linalg.norm(np.cross(b - a, c - a), axis=-1); v = cout[i[:, None], k] + cout[k, (i + d)[:, None]] + aire; m = v.argmin(1); cout[i, i + d] = v[i, m]; choix[i, i + d] = k[i, m]
    pile, t = [(0, n - 1)], []
    while pile:
        i, l = pile.pop()
        if l - i >= 2: k = choix[i, l]; t.append((i, k, l)); pile += [(i, k), (k, l)]
    return t
# Trous laissés par les coupes : la manche d'un côté, le flanc de l'autre, refermés séparément, dans la couleur du tissu voisin.
def rebouche(avant):
    _, premier, soude = np.unique(np.round(G['P'], 5), axis=0, return_index=True, return_inverse=True); soude = soude.reshape(-1); anciens = bords(avant, soude); ouverts = bords(G['I'], soude); suite = {}
    for (a, b), k in ouverts.items(): suite.setdefault(a, []).append((b, k))
    boucles = []
    while suite:
        chemin, tris = [next(iter(suite))], []
        while True:
            a = chemin[-1]
            if a not in suite: break
            b, k = suite[a].pop()
            if not suite[a]: del suite[a]
            tris.append(k)
            if b in chemin: i = chemin.index(b); boucles.append((chemin[i:], tris[i:])); chemin, tris = chemin[:i + 1], tris[:i]; continue
            chemin.append(b)
    couleur = np.asarray(ouvre(M, images_de(M)['couleur'])).astype(float); bras = part(G, '(Left|Right)(Arm|ForeArm|Hand)')[premier] > 0.5; P0 = G['P'][premier]; n0 = len(G['I']); nb = 0
    relief = np.asarray(ouvre(M, images_de(M)['relief']).resize(couleur.shape[1::-1])).astype(float); h, l = couleur.shape[:2]; R = 20; toutes = G['U'][G['I']].mean(1); toutes = toutes[:: max(1, len(toutes) // 1500)]
    carre = lambda im, u: im[max(0, int(u[1] * h) - R):int(u[1] * h) + R, max(0, int(u[0] * l) - R):int(u[0] * l) + R].reshape(-1, 3)
    unis = [(u, carre(couleur, u).mean(0), carre(couleur, u).std(0).max() + abs(carre(relief, u) - [128, 128, 255]).mean(0).max()) for u in toutes if R < u[0] * l < l - R and R < u[1] * h < h - R]
    def tissu(uv, X): # un coin uni de l'image, de la couleur du bord, assez large pour y poser toute la pièce
        ton = np.median([couleur[int(u[1] * h) % h, int(u[0] * l) % l] for u in uv], 0); u = min(unis, key=lambda x: np.abs(x[1] - ton).sum() + 2 * x[2])[0]; _, _, axes = np.linalg.svd(X - X.mean(0)); q = (X - X.mean(0)) @ axes[:2].T; return u, q / np.abs(q).max() * (R - 4) / l
    normales = np.zeros((len(premier), 3)); np.add.at(normales, soude, G['N']); normales = normales / np.maximum(np.linalg.norm(normales, axis=1, keepdims=True), 1e-9)
    for v, tris in boucles:
        aretes = [(a, v[(i + 1) % len(v)]) for i, a in enumerate(v)]
        if len(v) < 3 or all(e in anciens for e in aretes): continue
        v = np.array(v)[::-1]; cote = bras[v]; change = cote != np.roll(cote, 1); tours = [v]
        if change.any(): tours = [v[cote], v[~cote], v[change | np.roll(change, -1)]] # les bouts de chaque côté ferment l'aisselle
        voisins = G['I'][tris]; uv = G['U'][voisins].mean(1); lieu = P0[soude[voisins[:, 0]]]
        for rang, c in enumerate(tours):
            if len(c) < 3: continue
            X = P0[c].astype(float); t = np.array(ferme(X)); proches = np.argsort(np.linalg.norm(lieu[:, None] - X[None], axis=-1).min(1))[:max(5, len(c))]; centre, plan = tissu(uv[proches], X)
            plat = np.zeros((len(c), 3)); g = np.cross(X[t[:, 1]] - X[t[:, 0]], X[t[:, 2]] - X[t[:, 0]])
            for q in range(3): np.add.at(plat, t[:, q], g)
            plat /= np.maximum(np.linalg.norm(plat, axis=1, keepdims=True), 1e-12); N = (0.1 if rang == 2 else 0.7) * plat + normales[c]; N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); o = premier[c]; base = len(G['P'])
            for q, x in (('P', G['P'][o]), ('N', N), ('U', centre + plan), ('J', G['J'][o]), ('W', G['W'][o])): G[q] = np.concatenate([G[q], x.astype(G[q].dtype)])
            G['I'] = np.concatenate([G['I'], (t + base).astype(G['I'].dtype)]); nb += 1
    print(f'trous refermés : {nb} pièces, {len(G["I"]) - n0} triangles')
refait, depart = {}, G['I']
if '--decolle' in sys.argv: decolle()
if '--mains' in sys.argv: vide_poches()
if '--decolle' in sys.argv or '--mains' in sys.argv: balaie(depart); rebouche(depart)
if '--mains' in sys.argv: mains()
if '--decolle' in sys.argv or '--mains' in sys.argv:
    for c, i in G['rang'].items():
        a = M.j['accessors'][i]; x = G[c]; a['count'] = x.size if c == 'I' else len(x); refait[a['bufferView']] = x.tobytes()
        if c == 'P': a['min'], a['max'] = x.min(0).tolist(), x.max(0).tolist()

# Réécriture : images compressées, puis animations manquantes.
j, morceaux, place = M.j, [], 0
def ajoute(donnees):
    global place
    morceaux.append(donnees + b'\0' * (-len(donnees) % 4)); o = place; place += len(morceaux[-1]); return {'buffer': 0, 'byteOffset': o, 'byteLength': len(donnees)}
relief = {j['textures'][m['normalTexture']['index']]['source'] for m in j['materials'] if 'normalTexture' in m}; images = {im['bufferView']: i for i, im in enumerate(j['images'])}; vues = []
for i, v in enumerate(j['bufferViews']):
    if i in images:
        f = io.BytesIO(); (neuves.get(images[i]) or ouvre(M, images[i])).save(f, 'WEBP', quality=88 if images[i] in relief else 90, method=6); vues.append({**{k: x for k, x in v.items() if k not in ('byteOffset', 'byteLength', 'buffer')}, **ajoute(f.getvalue())}); j['images'][images[i]]['mimeType'] = 'image/webp'
    else: vues.append({**v, **ajoute(refait.get(i) or M.vue(i))})
j['bufferViews'] = vues
for t in j['textures']: t['extensions'] = {'EXT_texture_webp': {'source': t.pop('source')}}
for k in ('extensionsUsed', 'extensionsRequired'): j[k] = sorted({*j.get(k, []), 'EXT_texture_webp'})
def accesseur(x, genre):
    x = np.asarray(x, '<f4'); vues.append(ajoute(x.tobytes())); j['accessors'].append({'bufferView': len(vues) - 1, 'componentType': 5126, 'count': len(x), 'type': genre, **({'min': [float(x.min())], 'max': [float(x.max())]} if genre == 'SCALAR' else {})}); return len(j['accessors']) - 1
if '--mains' in sys.argv: j['animations'] = []  # sa marche et sa course étaient calées sur des mains dans les poches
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
