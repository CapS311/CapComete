# Boîte à outils de modelage. On travaille en repère du jeu (x, y vers le haut, z vers la caméra), converti à la création des maillages.
import bpy, bmesh, math, os, json
import numpy as np
from mathutils import Matrix, Vector, Euler, noise as mn

HERE = os.path.dirname(os.path.abspath(__file__)); TEX = os.path.join(HERE, 'textures-douces'); PI = math.pi; TAU = PI * 2
UV = dict(paves=4.6, mur=3.4, tuiles=2.9, bois=1.7, platre=4.2, roche=3.0, herbe=5.2)  # taille d'une tuile de texture, en unités du jeu
def lin(c):
    if not isinstance(c, str): return np.array(c, float)
    c = c.lstrip('#'); v = np.array([int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]); return np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
def ss(a, b, x): t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * t
def bruit(x, y=0, z=0): return mn.noise(Vector((x, y, z)))

def _template(seg):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.5, segments=seg, profile=.5, affect='EDGES')
    v = np.array([p.co[:] for p in bm.verts]); s = np.sign(np.round(v, 5)); core = s * .5; n = (v - core) / .5; f = [[p.index for p in q.verts] for q in bm.faces]; bm.free(); return s, n, f

def decoupe(s, n, f, dims, pas=.55):
    """redécoupe les longues faces : la lumière est cuite par sommet, il en faut assez"""
    for ax in range(3):
        k = min(40, math.ceil(dims[ax] / pas))
        if dims[ax] < .9 or k < 2: continue
        S, N, G, arete = list(s), list(n), [], {}
        def coupe(i, j):
            if (i, j) not in arete:
                ids = [i]
                for q in range(1, k): ids.append(len(S)); S.append(s[i] + (s[j] - s[i]) * q / k); N.append(n[i] + (n[j] - n[i]) * q / k)
                ids.append(j); arete[(i, j)] = ids; arete[(j, i)] = ids[::-1]
            return arete[(i, j)]
        for q in f:
            c = [s[i][ax] for i in q]
            if len(q) != 4 or min(c) > -.99 or max(c) < .99: G.append(q); continue
            r = next(t for t in range(4) if c[t] < 0 and c[(t + 1) % 4] > 0); a, b, e, g = [q[(r + t) % 4] for t in range(4)]; A, B = coupe(a, b), coupe(g, e); G += [[A[t], A[t + 1], B[t + 1], B[t]] for t in range(k)]
        s, n, f = np.array(S), np.array(N), G
    return s, n, f
def combler(me, c, tours=10):
    """les sommets enfouis dans un autre volume sont noirs : ils reprennent la lumière de leurs voisins"""
    e = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get('vertices', e); e = e.reshape(-1, 2); l = c.mean(1); bad = l < .14 * np.median(l); c = c.copy()
    for _ in range(tours):
        S = np.zeros_like(c); W = np.zeros(len(c), np.float32)
        for a, b in ((0, 1), (1, 0)): ok = ~bad[e[:, b]]; np.add.at(S, e[ok, a], c[e[ok, b]]); np.add.at(W, e[ok, a], 1)
        m = bad & (W > 0); c[m] = S[m] / W[m, None]; bad = bad & ~m
    return c

class Atelier:
    def __init__(self, seed=1): self.parts = {}; self.M = Matrix(); self.r = np.random.default_rng(seed); self.lights = []; self.tpl = {k: _template(k) for k in (1, 2, 3)}
    # Repère local : with A.at((x,y,z), ry) : ...
    def at(self, p=(0, 0, 0), ry=0, s=1, rx=0, rz=0):
        A = self
        class C:
            def __enter__(c): c.m = A.M; A.M = A.M @ Matrix.Translation(p) @ Euler((rx, ry, rz), 'YXZ').to_matrix().to_4x4() @ Matrix.Diagonal((*((s,) * 3 if np.isscalar(s) else s), 1))
            def __exit__(c, *_): A.M = c.m
        return C()
    def add(self, mat, v, f, tint='#ffffff', uv=None, smooth=True, jit=.06, ao=None):
        """v (n,3), f listes d'indices, uv par coin (liste parallèle à f) ou None pour une projection cubique"""
        v = np.asarray(v, float); k = UV.get(mat, 1)
        if uv is None and mat in UV:
            o = self.r.random(2) * 7; uv = []
            for q in f:
                p = v[q]; n = np.cross(p[1] - p[0], p[-1] - p[0]); a = np.abs(n); c = [p[:, [2, 1]], p[:, [0, 2]], p[:, [0, 1]]][int(np.argmax(a))]; uv.append(c / k + o)
        m = np.array(self.M); w = v @ m[:3, :3].T + m[:3, 3]; c = lin(tint) * (1 + (self.r.random() - .5) * 2 * jit); C = np.tile(c, (len(v), 1)) if c.ndim == 1 else c
        if ao: C = C * np.array([mix(ao[2], 1, ss(ao[0], ao[1], y)) for y in v[:, 1]])[:, None]
        if np.linalg.det(m[:3, :3]) < 0: f = [list(q)[::-1] for q in f]; uv = [u[::-1] for u in uv] if uv is not None else None
        self.parts.setdefault(mat, []).append((w, [list(q) for q in f], C, uv, smooth))
    def box(self, mat, w, h, d, p=(0, 0, 0), r=(0, 0, 0), b=.05, tint='#ffffff', seg=2, jit=.06, warp=0, ao=None, turn=False, uvs=1):
        s, n, f = decoupe(*self.tpl[seg], (w, h, d)); half = np.array([w, h, d]) / 2; b = min(b, half.min() * .9); v = s * (half - b) + n * b
        if warp: v = v * (1 + s * self.r.normal(0, warp, (1, 3))) + s[:, [1, 2, 0]] * self.r.normal(0, warp, (1, 3)) * half.min()
        uv = None
        if mat in UV:
            k = UV[mat] / uvs; o = self.r.random(2) * 7; uv = []
            for q in f:
                pt = v[q]; a = np.abs(n[q].mean(0) * 1.0); i = int(np.argmax(a)); c = [pt[:, [2, 1]], pt[:, [0, 2]], pt[:, [0, 1]]][i]
                if mat == 'bois' and (turn or (i != 0 and w > h and w > d) or (i == 0 and d > h)): c = c[:, ::-1]
                uv.append(c / k + o)
        with self.at(p, r[1], 1, r[0], r[2]): self.add(mat, v, f, tint, uv, jit=jit, ao=ao)
    def grid(self, mat, fn, nu, nv, tint='#ffffff', uv=None, uvs=None, closed=False, jit=.04, flip=False, double=False, col=None):
        """surface fn(u,v)->(x,y,z), u,v dans [0,1] ; uvs = taille réelle (largeur, hauteur) pour la texture"""
        v = np.array([fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)], float); I = lambda i, j: j * (nu + 1) + (i % (nu + 1)); f = [[I(i, j), I(i + 1, j), I(i + 1, j + 1), I(i, j + 1)] for j in range(nv) for i in range(nu)]
        if flip: f = [q[::-1] for q in f]
        U = None
        if mat in UV:
            k = UV[mat]; o = self.r.random(2) * 7
            if uvs is None: g = v.reshape(nv + 1, nu + 1, 3); uvs = (np.linalg.norm(np.diff(g, axis=1), axis=2).sum(1).max(), np.linalg.norm(np.diff(g, axis=0), axis=2).sum(0).max())
            q = np.array([(i / nu * uvs[0] / k, j / nv * uvs[1] / k) for j in range(nv + 1) for i in range(nu + 1)]) + o; U = [q[x] for x in f]
        t = tint
        if col is not None: t = np.array([col(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)])
        self.add(mat, v, f, t, U, jit=jit)
    def lathe(self, mat, prof, n=24, p=(0, 0, 0), tint='#ffffff', sub=0, jit=.04, wob=0, r=(0, 0, 0), s=1, ao=None):
        P = np.array(prof, float)
        if sub: # courbe lissée
            t = np.linspace(0, len(P) - 1, (len(P) - 1) * sub + 1); Q = []
            for x in t:
                i = min(int(x), len(P) - 2); q = x - i; a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]; Q.append(.5 * (2 * b + (c - a) * q + (2 * a - 5 * b + 4 * c - d) * q * q + (3 * b - a - 3 * c + d) * q ** 3))
            P = np.array(Q); P[:, 0] = np.maximum(P[:, 0], .0005)
        L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); R = P[:, 0].max(); k = UV.get(mat, 1); reps = max(1, round(TAU * R / k)); m = len(P); v = []; f = []; uv = []
        for j in range(m):
            for i in range(n): a = i / n * TAU; w = 1 + wob * bruit(math.sin(a) * 2, P[j][1], math.cos(a) * 2); v.append((math.sin(a) * P[j][0] * w, P[j][1], math.cos(a) * P[j][0] * w))
        for j in range(m - 1):
            for i in range(n): f.append([j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i]); uv.append(np.array([(i / n * reps, L[j] / k), ((i + 1) / n * reps, L[j] / k), ((i + 1) / n * reps, L[j + 1] / k), (i / n * reps, L[j + 1] / k)]))
        with self.at(p, r[1], s, r[0], r[2]): self.add(mat, v, f, tint, uv if mat in UV else None, jit=jit, ao=ao)
    def cyl(self, mat, r0, r1, h, p=(0, 0, 0), n=12, r=(0, 0, 0), b=.03, **k):
        b = min(b, h * .4, max(r0, r1) * .5); self.lathe(mat, [(.0005, -h / 2), (r0 - b, -h / 2), (r0 - b * .3, -h / 2 + b * .3), (r0, -h / 2 + b), (r1, h / 2 - b), (max(.0005, r1 - b * .3), h / 2 - b * .3), (max(.0005, r1 - b), h / 2), (.0005, h / 2)], n, p, r=r, **k)
    def ball(self, mat, r, p=(0, 0, 0), s=(1, 1, 1), n=16, rot=(0, 0, 0), **k):
        m = max(5, n // 2); self.lathe(mat, [(max(.0005, math.sin(j / m * PI)) * r, -math.cos(j / m * PI) * r) for j in range(m + 1)], n, p, s=s, r=rot, **k)
    def tube(self, mat, pts, rad, n=8, sub=6, tint='#ffffff', wob=0, cap=True, jit=.05):
        P = [Vector(p) for p in pts]; R = rad if hasattr(rad, '__len__') else [rad] * len(P); C = []; W = []
        for i in range(len(P) - 1):
            a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
            for s in range(sub): q = s / sub; C.append(.5 * (2 * b + (c - a) * q + (2 * a - 5 * b + 4 * c - d) * q * q + (3 * b - a - 3 * c + d) * q ** 3)); W.append(mix(R[i], R[i + 1], q))
        C.append(P[-1]); W.append(R[-1]); up = Vector((0, 0, 1)); v = []; f = []; m = len(C); T0 = (C[1] - C[0]).normalized(); up = Vector((0, 0, 1)) if abs(T0.z) < .9 else Vector((1, 0, 0)); L = 0; uv = []; Ls = []
        for j, c in enumerate(C):
            T = (C[min(j + 1, m - 1)] - C[max(j - 1, 0)]).normalized(); X = up.cross(T).normalized(); up = T.cross(X); L += (c - C[j - 1]).length if j else 0; Ls.append(L)
            for i in range(n): a = i / n * TAU; w = W[j] * (1 + wob * bruit(math.cos(a) * 1.3 + c.x, math.sin(a) * 1.3 + c.y, c.z + L)); v.append(c + X * math.cos(a) * w + up * math.sin(a) * w)
        k = UV.get(mat, 1)
        for j in range(m - 1):
            for i in range(n): f.append([j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i]); uv.append(np.array([(i / n, Ls[j] / k), ((i + 1) / n, Ls[j] / k), ((i + 1) / n, Ls[j + 1] / k), (i / n, Ls[j + 1] / k)]))
        if cap: f.append(list(range(n))[::-1]); f.append([(m - 1) * n + i for i in range(n)]); uv += [np.zeros((n, 2))] * 2
        self.add(mat, [tuple(x) for x in v], f, tint, uv if mat in UV else None, jit=jit)
    def prism(self, mat, shape, d, p=(0, 0, 0), r=(0, 0, 0), **k):
        n = len(shape); v = [(x, y, z) for z in (d / 2, -d / 2) for x, y in shape]; f = [list(range(n)), list(range(n, 2 * n))[::-1]] + [[i, i + n, (i + 1) % n + n, (i + 1) % n] for i in range(n)]
        # sommets séparés par face : arêtes nettes
        V = []; F = []
        for q in f: F.append(list(range(len(V), len(V) + len(q)))); V += [v[i] for i in q]
        with self.at(p, r[1], 1, r[0], r[2]): self.add(mat, V, F, k.pop('tint', '#ffffff'), **k)
    def leaves(self, pts, nrm, size, cols, fold=.25, mat='feuille', asp=.55):
        """nuage de feuilles pliées, orientées autour des normales données"""
        v = []; f = []; c = []; R = self.r; cols = [lin(x) for x in cols]
        for p, n in zip(pts, nrm):
            n = Vector(n).normalized(); t = Vector(R.normal(size=3)); t = (t - n * t.dot(n) * .8 + Vector((0, -.35, 0))).normalized(); b = n.cross(t); b = b.normalized() if b.length > 1e-3 else Vector((1, 0, 0)); s = size * R.uniform(.7, 1.3); p = Vector(p); i = len(v); L = t * s; w = b * s * asp * .5; up = n * s * fold
            v += [tuple(p - L * .5), tuple(p - L * .05 + w + up * .4), tuple(p + L * .5 - up * .5), tuple(p - L * .05 - w + up * .4), tuple(p)]; f += [[i, i + 4, i + 1], [i + 1, i + 4, i + 2], [i + 2, i + 4, i + 3], [i + 3, i + 4, i]]; col = cols[R.integers(len(cols))] * R.uniform(.8, 1.2); c += [col * .75, col, col * 1.25, col, col]
        self.add(mat, v, f, np.array(c), jit=0)
    def light(self, p, power, color='#ffb25a', r=.12): self.lights.append((tuple(self.M @ Vector(p)), power, color, r))

    def build(self, name, mats):
        """un objet Blender par matière"""
        out = []
        for mat, parts in self.parts.items():
            off = 0; V = []; F = []; C = []; U = []
            for w, f, c, uv, _ in parts: V.append(w); F += [[i + off for i in q] for q in f]; C.append(c); off += len(w); U += list(uv) if uv is not None else [np.zeros((len(q), 2)) for q in f]
            V = np.concatenate(V); V = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1); C = np.concatenate(C); me = bpy.data.meshes.new(f'{name}_{mat}'); me.from_pydata(V.tolist(), [], F); me.polygons.foreach_set('use_smooth', [True] * len(F))
            uvl = me.uv_layers.new(name='UVMap'); uvl.data.foreach_set('uv', np.concatenate(U).astype(np.float32).ravel()); a = me.color_attributes.new('teinte', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([C, np.ones((len(C), 1))], 1).astype(np.float32).ravel())
            me.materials.append(mats[mat]); o = bpy.data.objects.new(me.name, me); bpy.context.scene.collection.objects.link(o)
            if mat not in ('feuille',): # arêtes vives au-delà de 40 degrés
                me.set_sharp_from_angle(angle=math.radians(42))
            me.update(); out.append(o)
        return out

def materials(normal=True):
    out = {}
    for k in list(UV) + ['uni', 'metal', 'lumiere', 'feuille']:
        m = bpy.data.materials.new(k); m.use_nodes = True; T = m.node_tree; N = T.nodes; L = T.links; b = N['Principled BSDF']; a = N.new('ShaderNodeVertexColor'); a.layer_name = 'teinte'
        if k in UV:
            t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, f'{k}_couleur.png'), check_existing=True); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; L.new(t.outputs[0], x.inputs[6]); L.new(a.outputs[0], x.inputs[7]); L.new(x.outputs[2], b.inputs['Base Color'])
            if normal: i = N.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(os.path.join(TEX, f'{k}_normale.png'), check_existing=True); i.image.colorspace_settings.name = 'Non-Color'; n = N.new('ShaderNodeNormalMap'); L.new(i.outputs[0], n.inputs[1]); L.new(n.outputs[0], b.inputs['Normal'])
            b.inputs['Roughness'].default_value = .8
        else: L.new(a.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .55 if k != 'metal' else .35
        if k == 'metal': b.inputs['Metallic'].default_value = .6
        if k == 'lumiere': L.new(a.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 5; b.inputs['Base Color'].default_value = (0, 0, 0, 1)
        out[k] = m
    return out
def sun(d, color, power, angle=.03):
    l = bpy.data.lights.new('soleil', 'SUN'); l.energy = power; l.color = lin(color); l.angle = angle; o = bpy.data.objects.new('soleil', l); v = Vector((d[0], -d[2], d[1])); o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def camera(p, t, fov=50, res=(1600, 900)):
    c = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', c); c.sensor_fit = 'VERTICAL'; c.angle = math.radians(fov); P = Vector((p[0], -p[2], p[1])); T = Vector((t[0], -t[2], t[1])); o.location = P; o.rotation_euler = (T - P).to_track_quat('-Z', 'Y').to_euler(); S = bpy.context.scene; S.collection.objects.link(o); S.camera = o; S.render.resolution_x, S.render.resolution_y = res; return o
def cycles(samples=64):
    S = bpy.context.scene; S.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences; gpu = None
    for t in ('OPTIX', 'METAL'):  # carte NVIDIA sur PC, puce Apple sur Mac, sinon processeur
        try: p.compute_device_type = t
        except TypeError: continue
        p.get_devices()
        if any(d.type == t for d in p.devices): gpu = t; break
    for d in p.devices: d.use = d.type == gpu
    print('CALCUL', gpu or 'CPU', flush=True); S.cycles.device = 'GPU' if gpu else 'CPU'; S.cycles.samples = samples; S.cycles.use_denoising = True; S.cycles.max_bounces = 5; S.cycles.sample_clamp_indirect = 4; S.view_settings.view_transform = 'Khronos PBR Neutral'; return S

# ---------- Cuisson de la lumière par sommet et export compact ----------
def reunir(objs):
    """une seule pièce avec toutes les autres : Blender ne prépare la scène qu'une fois par cuisson au lieu d'une fois par objet. « rang » garde l'ordre des points"""
    S = bpy.context.scene; objs = [o for o in objs if not o.name.endswith('lumiere')]; bpy.ops.object.select_all(action='DESELECT'); at = 0; L = []
    for o in objs:
        c = o.copy(); c.data = o.data.copy(); S.collection.objects.link(c); n = len(c.data.vertices); a = c.data.attributes.new('rang', 'INT', 'POINT'); a.data.foreach_set('value', np.arange(at, at + n, dtype=np.int32)); at += n; c.select_set(True); L.append(c); o.hide_render = True
    bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.join(); J = bpy.context.view_layer.objects.active; r = np.empty(at, np.int32); J.data.attributes['rang'].data.foreach_get('value', r); return J, objs, r
def cuire_reuni(tout, attr, passes, samples=256):
    J, objs, r = tout; S = bpy.context.scene; S.cycles.samples = samples; S.cycles.use_adaptive_sampling = False; bpy.ops.object.select_all(action='DESELECT'); me = J.data
    me.color_attributes.active_color = me.color_attributes.get('cuisson') or me.color_attributes.new('cuisson', 'FLOAT_COLOR', 'POINT'); J.select_set(True); bpy.context.view_layer.objects.active = J
    bpy.ops.object.bake(type='DIFFUSE', pass_filter=set(passes), target='VERTEX_COLORS', use_clear=True)
    v = np.empty(len(r) * 4, np.float32); me.color_attributes['cuisson'].data.foreach_get('color', v); w = np.empty((len(r), 4), np.float32); w[r] = v.reshape(-1, 4); at = 0
    for o in objs: n = len(o.data.vertices); a = o.data.color_attributes.get(attr) or o.data.color_attributes.new(attr, 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', w[at:at + n].ravel()); at += n
def cuire(objs, attr, passes, samples=256):
    S = bpy.context.scene; S.cycles.samples = samples; S.cycles.use_adaptive_sampling = False; objs = [o for o in objs if not o.name.endswith('lumiere')]; bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        me = o.data; a = me.color_attributes.get(attr) or me.color_attributes.new(attr, 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = me.color_attributes[attr]; o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.bake(type='DIFFUSE', pass_filter=set(passes), target='VERTEX_COLORS', use_clear=True)
def lire(me, n):
    a = me.color_attributes.get(n)
    if a is None: return np.zeros((len(me.vertices), 3), np.float32)
    v = np.empty(len(me.vertices) * 4, np.float32); a.data.foreach_get('color', v); return v.reshape(-1, 4)[:, :3]
def exporter(objs, path, bakes=(), scale=4.0, nom=lambda o: o.name, extra=None):
    """json (table) + binaire. Par objet : position u16x3, uv u16x2, normale i8x3, teinte u8x3, lumières u8x3 (racine carrée), indices ; colonnes séparées, en différences"""
    head = []; blob = b''
    def bloc16(P):
        lo = P.min(0); ext = max(1e-6, float((P.max(0) - lo).max())); q = np.round((P - lo) / ext * 65535).astype(np.int64); d = np.diff(q, axis=0, prepend=0) & 65535; return d.astype(np.uint16).T, [round(float(x), 5) for x in lo], round(ext, 6)
    for o in objs:
        me = o.data; me.calc_loop_triangles(); n = len(me.loops); lv = np.empty(n, np.int32); me.loops.foreach_get('vertex_index', lv); P = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); P = np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1).astype(np.float64)
        mat = me.materials[0].name if me.materials else ''; N = np.empty(n * 3, np.float32); me.corner_normals.foreach_get('vector', N); N = N.reshape(-1, 3); N = np.round(np.stack([N[:, 0], N[:, 2], -N[:, 1]], 1) * 127).astype(np.int8); U = np.zeros(n * 2, np.float32); tex = mat in UV
        if tex: me.uv_layers[0].data.foreach_get('uv', U)
        U = np.round(U.reshape(-1, 2), 4); q = lambda c, k: np.round(np.sqrt(np.clip(c / k, 0, 1)) * 255).astype(np.uint8)
        cols = [q(lire(me, 'teinte'), 2.0)] + [q(lire(me, b), scale) for b in bakes]; T = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', T)
        key = np.zeros(n, dtype=[('v', '>i4'), ('u', 'f4', 2), ('n', 'i1', 3)]); key['v'] = lv; key['u'] = U; key['n'] = N; _, first, inv = np.unique(key.view(f'V{key.dtype.itemsize}'), return_index=True, return_inverse=True); vi = lv[first]; idx = inv.ravel()[T].astype(np.int64)
        p, plo, pe = bloc16(P[vi]); d = np.diff(idx, prepend=0); z = np.where(d >= 0, d * 2, -d * 2 - 1).astype(np.uint32); chunks = [p]; h = dict(nom=nom(o), matiere=mat, sommets=len(vi), indices=len(idx), debut=len(blob), p=[*plo, pe])
        if tex: u, ulo, ue = bloc16(U[first].astype(np.float64)); chunks.append(u); h['u'] = [*ulo, ue]
        chunks += [(z & 65535).astype(np.uint16), (z >> 16).astype(np.uint16), N[first].T] + [c[vi].T for c in cols]; b2 = b''.join(np.ascontiguousarray(c).tobytes() for c in chunks); blob += b2 + b'\0' * (-len(b2) % 4); head.append(h)
    open(path + '.bin', 'wb').write(blob); json.dump(dict(cuissons=list(bakes), echelle=scale, objets=head, **(extra or {})), open(path + '.json', 'w'), separators=(',', ':')); print('EXPORT', path, sum(h['sommets'] for h in head), 'sommets', sum(h['indices'] for h in head) // 3, 'triangles', round(len(blob) / 1e6, 1), 'Mo', flush=True)
def textures_web(dst):
    os.makedirs(dst, exist_ok=True); S = bpy.context.scene; S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'
    for k in UV:
        for sfx, size, q in (('couleur', 2048, 86), ('normale', 1024, 90), ('creux', 1024, 82)):
            im = bpy.data.images.load(os.path.join(TEX, f'{k}_{sfx}.png')); im.scale(size, size); im.filepath_raw = os.path.join(dst, f'{k}_{sfx}.webp'); im.file_format = 'WEBP'; im.save(quality=q); bpy.data.images.remove(im)
