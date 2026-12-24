# Personnage d'un ami : découpe un modèle Meshy (sans redessiner) en morceaux articulés, l'allège et l'exporte pour le jeu.
# python3 perso_meshy.py modele.glb sortie/perso_<id>     (module bpy ; les repères R se règlent pour chaque ami, en mètres du jeu)
import bpy, bmesh, sys, json, math, numpy as np
from mathutils import Vector, Matrix
SRC, OUT = sys.argv[1:3]
R = dict(haut=1.9, z=.03, cou=(1.3475, .18), bras_chute=30, cou_piv=1.42, aisselle=(.205, .93), epaule=(.150, 1.275), bras_piv=(.175, 1.145), entrejambe=.60, hanche=(.24, .71), jambe_piv=(.105, .70), pied=.20)
TRI = dict(tete=12000, reste=14000); MOTIF = (.03, .19, 1.04, 1.20)  # x et z du dessin sur le t-shirt, gardé en détail
SOUPLE = dict(bras=.14, jambe=.16)  # longueur de tissu qui se plie entre le tronc et le membre
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=SRC)
o = [x for x in bpy.data.objects if x.type == 'MESH'][0]; bpy.context.view_layer.objects.active = o; o.select_set(True)
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply()
img = o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Base Color'].links[0].from_node.image
W, H = img.size; px = np.empty(W * H * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(H, W, 4)[:, :, :3]
def couleur(uv): return px[int(uv[1] % 1 * H) % H, int(uv[0] % 1 * W) % W]
src = bmesh.new(); src.from_mesh(o.data); bmesh.ops.remove_doubles(src, verts=src.verts, dist=1e-6)
zs = [v.co.z for v in src.verts]; z0, e = min(zs), R['haut'] / (max(zs) - min(zs))
for v in src.verts: v.co = Vector((v.co.x * e, v.co.y * e + R['z'], (v.co.z - z0) * e))
# Petits morceaux détachés
vus = set(); iles = []
for v in src.verts:
    if v in vus: continue
    pile, ile = [v], []; vus.add(v)
    while pile:
        a = pile.pop(); ile.append(a)
        for l in a.link_edges:
            b = l.other_vert(a)
            if b not in vus: vus.add(b); pile.append(b)
    iles.append(ile)
uvl = src.loops.layers.uv.active; iles.sort(key=len, reverse=True)
for i in iles[:25]: c = np.mean([v.co[:] for v in i], 0); print('ILE', len(i), c.round(3), np.ptp([v.co[:] for v in i], 0).round(3), couleur(i[0].link_loops[0][uvl].uv).round(2))
def plan(a, b, s):  # plan vertical (parallèle à y) passant par deux points (x, z), normale tournée vers l'extérieur
    d = Vector((b[0] - a[0], 0, b[1] - a[1])); n = Vector((d.z, 0, -d.x)); n = n if n.x > 0 else -n; return Vector((a[0] * s, 0, a[1])), Vector((n.x * s, 0, n.z)).normalized()
def coupe(bm, co, no, dehors, ferme=False):  # garde le côté « dehors » (dans le sens de la normale) ou l'autre
    r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=not dehors, clear_inner=dehors)
    if ferme:
        uv = bm.loops.layers.uv.active; f = [q for q in bmesh.ops.holes_fill(bm, edges=[x for x in r['geom_cut'] if isinstance(x, bmesh.types.BMEdge) and x.is_boundary])['faces'] if q.is_valid]
        for q in f:
            m = q.verts[0].link_loops[0][uv].uv.copy()
            for l in q.loops: l[uv].uv = m
        bmesh.ops.triangulate(bm, faces=f)
    return bm
def alleger(bm, tri):  # avant les coupes, pour que les bords des morceaux restent identiques ; les normales d'origine sont gardées pour que les raccords ne se voient pas
    me = bpy.data.meshes.new('a'); bm.to_mesh(me); q = bpy.data.objects.new('a', me); bpy.context.scene.collection.objects.link(q); m = q.modifiers.new('d', 'DECIMATE'); g = q.vertex_groups.new(name='g'); fin = [v.index for v in me.vertices if MOTIF[0] < v.co.x < MOTIF[1] and MOTIF[2] < v.co.z < MOTIF[3] and v.co.y < -.05]; g.add(range(len(me.vertices)), 1, 'REPLACE'); g.add(fin, 0, 'REPLACE'); m.vertex_group = 'g'; m.vertex_group_factor = 1000; print('motif', len(fin)); m.ratio = min(1, tri / sum(len(f.vertices) - 2 for f in me.polygons))
    n = bmesh.new(); n.from_mesh(bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get()))); bpy.data.objects.remove(q); n.normal_update(); k = n.verts.layers.float_vector.new('nor')
    for v in n.verts: v[k] = v.normal
    return n
pi = Vector((0, 0, R['cou'][0])); up = Vector((0, -R['cou'][1], 1)).normalized(); P = {}  # le plan du cou passe au-dessus du col et sous le menton
P['tete'] = coupe(alleger(src, TRI['tete'] / .4), pi, up, True, True); reste = coupe(alleger(src, TRI['reste'] / .6), pi, up, False, True)
def manches(bm):  # sous les manches, Meshy laisse des taches de couleur invisibles au repos : on les remplace par le blanc du t-shirt
    uv = bm.loops.layers.uv.active; blanc = max((l for f in bm.faces if .8 < f.calc_center_median().z < 1.25 for l in f.loops), key=lambda l: couleur(l[uv].uv).min())[uv].uv.copy(); n = 0
    for f in bm.faces:
        c = f.calc_center_median(); s = 1 if c.x > 0 else -1; co, no = plan(R['aisselle'], R['epaule'], s); d = (c - co).dot(no)
        if not -.08 < d < .30 or not .72 < c.z < 1.3 or (d < 0 and c.z < .85) or (MOTIF[0] < c.x < MOTIF[1] and MOTIF[2] < c.z < MOTIF[3] and c.y < -.03): continue
        p = [np.array(l[uv].uv[:]) for l in f.loops]; k = [couleur(a * p[0] + b * p[1] + (1 - a - b) * p[2]) for a in np.linspace(0, 1, 7) for b in np.linspace(0, 1 - a, 7)]
        if sum(q[2] > q[0] + .06 or q.max() < .5 for q in k) >= 2:  # bleu ou sombre : ni le tissu, ni la peau
            n += 1
            for l in f.loops: l[uv].uv = blanc
    print('taches', n)
manches(reste); PLANS = {}
for s, k in ((-1, 'G'), (1, 'D')):
    PLANS['bras' + k] = plan(R['aisselle'], R['epaule'], s); b = coupe(reste.copy(), *PLANS['bras' + k], True)
    bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.z < .72 and abs(v.co.x) < .33], context='VERTS'); P['bras' + k] = b  # le plan attrape aussi le côté des jambes
    no = Vector(((R['entrejambe'] - R['hanche'][1]) * s, 0, R['hanche'][0])).normalized(); PLANS['jambe' + k] = (Vector((0, 0, R['entrejambe'])), -no)
    j = coupe(reste.copy(), *PLANS['jambe' + k], True); j = coupe(j, Vector((0, 0, 0)), Vector((s, 0, 0)), True); bmesh.ops.delete(j, geom=[v for v in j.verts if abs(v.co.x) > .33], context='VERTS'); P['jambe' + k] = j
c = coupe(coupe(reste.copy(), *PLANS['jambeG'], False), *PLANS['jambeD'], False)
for k in ('brasG', 'brasD'):  # au-dessus de l'ourlet seulement
    co, no = PLANS[k]; coupe(c, co, no, False)
P['corps'] = c
for k, bm in P.items(): print(k, len(bm.faces), np.min([v.co[:] for v in bm.verts], 0).round(3), np.max([v.co[:] for v in bm.verts], 0).round(3), 'bords', sum(x.is_boundary for x in bm.edges))
# ---------- Allègement et export ----------
PIV = dict(tete=(0, 0, R['cou_piv']), corps=(0, 0, 0), brasG=(-R['bras_piv'][0], 0, R['bras_piv'][1]), brasD=(R['bras_piv'][0], 0, R['bras_piv'][1]), jambeG=(-R['jambe_piv'][0], 0, R['jambe_piv'][1]), jambeD=(R['jambe_piv'][0], 0, R['jambe_piv'][1]))
head, blob = [], b''
def bloc16(A):
    lo = A.min(0); ext = max(1e-6, float((A.max(0) - lo).max())); q = np.round((A - lo) / ext * 65535).astype(np.int64); d = np.diff(q, axis=0, prepend=0) & 65535; return d.astype(np.uint16).T, [round(float(x), 5) for x in lo], round(ext, 6)
def ecrire(nom, me, tris, NV, poids):
    global blob
    n = len(me.loops); lv = np.empty(n, np.int32); me.loops.foreach_get('vertex_index', lv); A = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', A); A = A.reshape(-1, 3); A = np.stack([A[:, 0], A[:, 2], -A[:, 1]], 1).astype(np.float64)
    N = NV[lv]; N = np.round(np.stack([N[:, 0], N[:, 2], -N[:, 1]], 1) * 127).astype(np.int8); U = np.empty(n * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', U); U = np.round(U.reshape(-1, 2), 5)
    C = px[(U[:, 1] % 1 * H).astype(int) % H, (U[:, 0] % 1 * W).astype(int) % W]; peau = ((C[:, 0] > .5) & (C[:, 0] - C[:, 2] > .13) & (C[:, 0] > C[:, 1] * 1.08)).astype(np.float32)
    s = np.bincount(lv, peau, len(A)) / np.maximum(1, np.bincount(lv, minlength=len(A))); T8 = np.round(np.stack([s, poids, s * 0], 1)[lv] * 255).astype(np.uint8); T = np.asarray(tris).ravel()
    key = np.zeros(n, dtype=[('v', '>i4'), ('u', 'f4', 2), ('n', 'i1', 3)]); key['v'] = lv; key['u'] = U; key['n'] = N; used = np.zeros(n, bool); used[T] = True; ids = np.where(used)[0]
    _, first, inv = np.unique(key[ids].view(f'V{key.dtype.itemsize}'), return_index=True, return_inverse=True); inv = inv.ravel(); sel = ids[first]; m = np.full(n, -1); m[ids] = inv; idx = m[T].astype(np.int64)
    p, plo, pe = bloc16(A[lv[sel]]); u, ulo, ue = bloc16(U[sel].astype(np.float64)); d = np.diff(idx, prepend=0); z = np.where(d >= 0, d * 2, -d * 2 - 1).astype(np.uint32)
    h = dict(nom=nom, matiere='perso', sommets=len(sel), indices=len(idx), debut=len(blob), p=[*plo, pe], u=[*ulo, ue])
    b2 = b''.join(np.ascontiguousarray(x).tobytes() for x in (p, u, (z & 65535).astype(np.uint16), (z >> 16).astype(np.uint16), N[sel].T, T8[sel].T)); blob += b2 + b'\0' * (-len(b2) % 4); head.append(h); print('  ', nom, len(idx) // 3, 'triangles')
for k, bm in P.items():
    p = Vector(PIV[k]); poids = np.ones(len(bm.verts)); n = bm.verts.layers.float_vector['nor']; N = np.array([v[n].normalized()[:] for v in bm.verts]); bm.verts.index_update()
    if k in PLANS: d = np.array([(v.co - PLANS[k][0]).dot(PLANS[k][1]) for v in bm.verts]) / SOUPLE[k[:-1]]; d = np.clip(d, 0, 1); poids = d * d * (3 - 2 * d)
    r = bpy.data.meshes.new(k); bm.to_mesh(r); r.transform(Matrix.Translation(-p))
    if k.startswith('bras'): M = Matrix.Rotation(math.radians(R['bras_chute']) * (1 if k[-1] == 'D' else -1), 4, 'Y'); r.transform(M); N = N @ np.array(M.to_3x3()).T  # bras le long du corps
    r.update(); r.calc_loop_triangles(); L = np.empty(len(r.loop_triangles) * 3, np.int32); r.loop_triangles.foreach_get('loops', L); L = L.reshape(-1, 3)
    if k.startswith('jambe'):  # les chaussures à part : certaines tenues les cachent
        U = np.empty(len(r.loops) * 2, np.float32); r.uv_layers[0].data.foreach_get('uv', U); U = U.reshape(-1, 2)[L].mean(1); C = px[(U[:, 1] % 1 * H).astype(int) % H, (U[:, 0] % 1 * W).astype(int) % W].mean(1); lv = np.empty(len(r.loops), np.int32); r.loops.foreach_get('vertex_index', lv); Z = np.array([v.co.z for v in r.vertices])[lv[L]].mean(1) + p[2]
        s = (Z < .06) | ((Z < R['pied']) & (C > .35)); ecrire(k + '.pants', r, L[~s], N, poids); ecrire(k + '.shoe', r, L[s], N, poids)
    else: ecrire(k + {'tete': '.tete', 'corps': '.shirt'}.get(k, '.skin'), r, L, N, poids)
open(OUT + '.bin', 'wb').write(blob); json.dump(dict(cuissons=[], echelle=4.0, objets=head, pivots={k: [p[0], p[2], -p[1]] for k, p in PIV.items()}, chute=math.radians(R['bras_chute'])), open(OUT + '.json', 'w'), separators=(',', ':'))
from PIL import Image
Image.fromarray((np.clip(px[::-1], 0, 1) * 255).round().astype(np.uint8)).save(OUT + '.webp', quality=88, method=6); print('EXPORT', sum(h['indices'] for h in head) // 3, 'triangles', len(blob))
