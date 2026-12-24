# Petite scène d'essai : le manoir, sa terrasse et un bout de chemin.
# blender -b --factory-startup --python scene.py -- [rendu] [cuire]
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from decor import *
import decor
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['rendu']; T0 = time.time(); log = lambda *a: print(f'[{time.time() - T0:5.1f}s]', *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
cases = json.load(open(os.path.join(HERE, 'cases.json'))); TOP = 2.6; TERR = [(2.2, -14.2), (8.8, -7.7), (16, -6.8), (25, -6.2), (36.5, -10.6), (40, -18), (40, -37), (0, -37), (-1, -20)]
def dedans(x, z, P=TERR):
    r = False
    for i in range(len(P)): (a, b), (c, d) = P[i], P[i - 1]; r ^= (b > z) != (d > z) and x < (c - a) * (z - b) / (d - b) + a
    return r
E = [(cases[a['id']], cases[b]) for a in cases for b in a['next']]; bas = [(a, b) for a, b in E if max(a['y'], b['y']) < .1]
def dist(x, z, L=E):
    m = 1e9
    for a, b in L: dx, dz = b['x'] - a['x'], b['z'] - a['z']; t = min(1, max(0, ((x - a['x']) * dx + (z - a['z']) * dz) / (dx * dx + dz * dz))); m = min(m, (x - a['x'] - dx * t) ** 2 + (z - a['z'] - dz * t) ** 2)
    return math.sqrt(m)
def sol(x, z):
    d = dist(x, z); y = .55 * bruit(x * .16, z * .16) * ss(2, 6, d) + .1 * bruit(x * .7, z * .7) * ss(1.8, 3, d); p = math.hypot((x + 5.5) / 11.2, (z - 3.6) / 6.6); y = mix(y, -1.4, ss(1.12, .75, p)); y += 7 * ss(38, 75, math.hypot(x - 18, (z + 10) * 1.1)); return y
A = Atelier(7)
# Sol
c1, c2, c3 = lin('#ffffff'), lin('#9fb8a8'), lin('#c9a184')
gx = np.concatenate([np.arange(-34, -14, 1.), np.arange(-14, 44, .27), np.arange(44, 76, 1.)]); gz = np.concatenate([np.arange(-74, -18, 1.), np.arange(-18, 11, .27), np.arange(11, 16, 1.)]); V = []; C = []
for z in gz:
    for x in gx: d = dist(x, z); V.append((x, -.6 if dedans(x, z) else sol(x, z), z)); C.append(c1 + (c2 - c1) * ss(-.2, .5, bruit(x * .12, z * .12, 5)) + (c3 - c1) * .55 * ss(4.4, 1.9, d + bruit(x * .6, z * .6) * .8))
nx = len(gx); F = [[j * nx + i, (j + 1) * nx + i, (j + 1) * nx + i + 1, j * nx + i + 1] for j in range(len(gz) - 1) for i in range(nx - 1)]; U = np.array([(p[0], -p[2]) for p in V]) / UV['herbe']; A.add('herbe', V, F, np.array(C), [U[q] for q in F], jit=0)
# Chemin : courbe lissée passant par les cases, pavés et bordures taillées
def chemin(ids, y=.07):
    P = [np.array((cases[i]['x'], cases[i]['z'])) for i in ids]; Q = []
    for i in range(1, len(P) - 2):
        for s in range(12): t = s / 12; a, b, c, d = P[i - 1:i + 3]; Q.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    Q = np.array(Q); D = np.gradient(Q, axis=0); D /= np.linalg.norm(D, axis=1)[:, None]; N = np.stack([-D[:, 1], D[:, 0]], 1); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]); n = len(Q); m = 8; V = []; F = []; U = []; k = UV['paves']
    for i in range(n):
        for j in range(m + 1): w = (j / m * 2 - 1) * 1.8; q = Q[i] + N[i] * w; V.append((q[0], y + .05 * (1 - (w / 1.8) ** 2), q[1])); U.append((q[0] / k, -q[1] / k))
    F = [[i * (m + 1) + j, i * (m + 1) + j + 1, (i + 1) * (m + 1) + j + 1, (i + 1) * (m + 1) + j] for i in range(n - 1) for j in range(m)]; U = np.array(U)
    if np.cross(np.array(V[1]) - V[0], np.array(V[m + 1]) - V[0])[1] < 0: F = [q[::-1] for q in F]
    A.add('paves', V, F, '#fff6f0', [U[q] for q in F], jit=0)
    for s in (-1, 1):
        t = .2
        while t < L[-1] - .4:
            w = A.r.uniform(.62, 1.0); i = min(n - 1, np.searchsorted(L, t + w / 2)); q = Q[i] + N[i] * s * 1.95; t += w + .05
            if dist(*q, [e for e in E if e[0]['id'] not in ids or e[1]['id'] not in ids]) < 1.9: continue
            A.box('roche', w, .36, .42, (q[0], .06, q[1]), (A.r.normal(0, .04), -math.atan2(D[i][1], D[i][0]), A.r.normal(0, .03)), b=.11, tint=S3, jit=.14, warp=.03, seg=3)
chemin([19, 20, 21, 22, 23, 24]); chemin([31, 32, 33, 34, 35, 36, 37, 38, 39, 40])
# Terrasse : dalles, mur de soutènement, piliers et grilles
xs = [p[0] for p in TERR]; zs = [p[1] for p in TERR]; st = .3; V = []; F = []; U = []; I = {}
import mathutils.geometry as mg
_, _, _ = 0, 0, 0
pts = [Vector(p) for p in TERR] + [Vector((x + .01, z + .013)) for x in np.arange(min(xs), max(xs), st) for z in np.arange(min(zs), max(zs), st) if dedans(x, z)]; n = len(TERR); ov, _, of, *_ = mg.delaunay_2d_cdt(pts, [], [list(range(n))], 1, 1e-4)
V = [(p.x, TOP, p.y) for p in ov]; F = [list(q) for q in of]; F = [q if np.cross(np.array(V[q[1]]) - V[q[0]], np.array(V[q[2]]) - V[q[0]])[1] > 0 else q[::-1] for q in F]; U = np.array([(p.x, -p.y) for p in ov]) / (UV['paves'] * 1.05); A.add('paves', V, F, '#e6dcf0', [U[q] for q in F], jit=0)
trous = []
for a, b in E:
    ia, ib = dedans(a['x'], a['z']), dedans(b['x'], b['z'])
    if ia != ib:
        lo, hi = 0, 1
        for _ in range(16): t = (lo + hi) / 2; lo, hi = (t, hi) if dedans(mix(a['x'], b['x'], t), mix(a['z'], b['z'], t)) == ia else (lo, t)
        trous.append((mix(a['x'], b['x'], lo), mix(a['z'], b['z'], lo)))
for i in range(len(TERR)):
    (x, z), (X, Z) = TERR[i], TERR[(i + 1) % len(TERR)]; L = math.hypot(X - x, Z - z)
    if 4 <= i <= 7: continue
    with A.at(((x + X) / 2, 0, (z + Z) / 2), -math.atan2(Z - z, X - x)):
        paroi(A, 'mur', L + .1, TOP + .6, (0, -.6, .02), tint=S1, ao=.55, pas=.35); A.box('roche', L + .3, .3, .5, (0, .1, .1), tint=S2, b=.09)
        libre = lambda u, r=2.35: all(math.hypot(mix(x, X, u / L + .5) - g[0], mix(z, Z, u / L + .5) - g[1]) > r for g in trous)
        n = round(L / 1.1)
        for k in range(n): u = -L / 2 + (k + .5) * L / n; A.box('roche', L / n - .035, .3, .92, (u, TOP + .06, -.05), b=.09, tint=S3, jit=.12, warp=.012) if libre(u, 1.9) else 0
        n = max(2, round(L / 3.2))
        for k in range(n + 1):
            u = -L / 2 + k * L / n
            if libre(u):
                with A.at((u, TOP + .2, -.05)): A.box('mur', .72, 1.2, .72, (0, .6, 0), b=.06, tint=S3, uvs=1.6); A.box('roche', .98, .2, .98, (0, 1.24, 0), b=.07, tint=S1); A.lathe('roche', [(.0005, 0), (.3, 0), (.2, .12), (.34, .36), (.3, .62), (.1, .8), (.0005, .84)], 14, (0, 1.32, 0), S3, sub=2)
            if k < n:
                w = L / n; m = 8
                for j in range(1, m): v = u + j * w / m; h = .95 + .22 * math.sin(j / m * PI); (A.tube('metal', [(v, TOP + .2, -.05), (v, TOP + .2 + h, -.05)], .032, 6, 1, FER), A.lathe('metal', [(.0005, 0), (.045, 0), (.085, .08), (.03, .2), (.0005, .32)], 6, (v, TOP + .2 + h, -.05), LAITON)) if libre(v) else 0
                if libre(u + w / 2, 2.6): [A.box('metal', w - .6, .06, .06, (u + w / 2, TOP + y, -.05), tint=FER, seg=1, b=.015) for y in (.42, 1.0)]; [A.tube('metal', [(u + (j + .5) * w / m + math.cos(t) * .1, TOP + .7 + math.sin(t) * .1, -.05) for t in np.linspace(0, TAU, 9)], .017, 5, 1, FER, cap=False) for j in range(1, m - 1)]
        for q in range(int(L / 2.6)): # nappes de lierre qui débordent du mur
            u0 = A.r.uniform(-L / 2 + .5, L / 2 - .5); ww = A.r.uniform(.6, 1.5); hh = A.r.uniform(1, 2.5)
            if libre(u0, 2.8): lierre(A, lambda u, v: (u0 + (u - .5) * ww * 2 * (1 - v * .6), TOP + .22 - v ** .8 * hh, .3 - .2 * min(1, v * 4)), (0, .15, 1), int(150 * ww), .19)
# Escaliers
def escalier(lo, hi):
    a, b = cases[lo], cases[hi]; dx, dz = b['x'] - a['x'], b['z'] - a['z']; L = math.hypot(dx, dz); s0 = 1.2; ln = L - s0 - .9; n = round((b['y'] - a['y']) / .19); H = b['y'] - a['y']
    with A.at((a['x'], 0, a['z']), math.atan2(dx, dz)):
        for i in range(n): h = a['y'] + (i + 1) * H / n; A.box('roche', 3.3, h + .5, ln / n + .1, (0, h / 2 - .25, s0 + (i + .5) * ln / n), tint=S3 if i % 2 else S1, b=.055, jit=.06, uvs=.9)
        for s in (-1, 1):
            m = 4
            for i in range(m): t = (i + .5) / m; y = a['y'] + H * t; A.box('mur', .5, y + .55, ln / m + .02, (s * 1.88, (y + .55) / 2 - .1, s0 + t * ln), b=.05, tint=S1, uvs=1.5); A.box('roche', .66, .18, ln / m + .1, (s * 1.88, y + .5, s0 + t * ln), (-math.atan2(H, ln), 0, 0), b=.06, tint=S3)
            A.box('mur', .74, a['y'] + 1.3, .74, (s * 1.88, (a['y'] + 1.3) / 2 - .1, s0 - .2), b=.06, tint=S3, uvs=1.5); A.ball('roche', .34, (s * 1.88, a['y'] + 1.45, s0 - .2), tint=S3)
    if a['y'] > 1: [ (A.box('mur', 4.1, a['y'] + .5, 3.4, (0, a['y'] / 2 - .27, 0), b=.1, tint=S1), A.box('paves', 4.2, .14, 3.5, (0, a['y'] + .0, 0), b=.05, tint='#fff6f0')) for _ in [0] if not A.__dict__.setdefault('pal', set()).__contains__(lo)] if 0 else palier(a, dx, dz)
def palier(a, dx, dz):
    with A.at((a['x'], 0, a['z']), math.atan2(dx, dz)): A.box('mur', 4.2, a['y'] + .5, 3.3, (0, a['y'] / 2 - .27, 0), b=.1, tint=S1); A.box('paves', 4.3, .16, 3.4, (0, a['y'], 0), b=.05, tint='#fff6f0')
escalier(22, 23); escalier(23, 24); escalier(33, 32); escalier(32, 31)
# Constructions et mobilier
with A.at((18, TOP, -28.5), 0, 1.08): manoir(A)
log('manoir'); fontaine(A, (18.2, TOP, -11.4))
for x, z, a in ((9.2, -20.6, 0), (25.6, -20.8, 3.1), (32.2, -14.4, 2.4), (6.2, -17, .5), (13.6, -9.0, 1.2), (23.2, -8.9, 1.9)): reverbere(A, (x, TOP, z), a)
for x, z, a in ((-2.2, -10.8, -1.2), (28.2, -3.4, .2), (15.5, 1.9, 1.5)): reverbere(A, (x, sol(x, z), z), a)
for x, z, s in ((-1.5, -17.5, 1.05), (33.5, -21.5, 1.15), (5.2, -23.5, 1.1)): arbre_mort(A, (x, TOP if dedans(x, z) else sol(x, z), z), s, x)
pris = []
def libre(x, z, r):
    ok = dist(x, z) > 2.5 + r * .6 and not dedans(x, z) and math.hypot((x + 5.5) / 11.2, (z - 3.6) / 6.6) > 1.06 and all(math.hypot(x - a, z - b) > r + c for a, b, c in pris)
    if ok: pris.append((x, z, r))
    return ok
for i in range(200):
    x, z = 20.5 + A.r.normal(0, 3.6), .2 + A.r.normal(0, 2.1); s = A.r.uniform(.3, .78)
    if len(pris) < 26 and libre(x, z, s): citrouille(A, (x, sol(x, z) - .05, z), s, len(pris) % 5 == 0, A.r.normal(0, .4))
for i in range(400):
    x, z = A.r.uniform(-12, 44), A.r.uniform(-18, 8); t = A.r.random()
    if t < .16 and libre(x, z, .9): buisson(A, (x, sol(x, z) - .1, z), A.r.uniform(.6, 1.05))
    elif t > .84 and libre(x, z, .5): rocher(A, (x, sol(x, z) - .1, z), A.r.uniform(.3, .75))
for i in range(4200):
    x, z = A.r.uniform(-14, 46), A.r.uniform(-16, 9); d = dist(x, z)
    if d > 2.1 and not dedans(x, z) and math.hypot((x + 5.5) / 11.2, (z - 3.6) / 6.6) > 1.02 and bruit(x * .3, z * .3, 9) > -.12 - (.5 if d < 2.5 else 0): touffe(A, (x, sol(x, z) - .03, z), A.r.uniform(.6, 1.15), 7)
sap = []
for i in range(6000):
    x, z = A.r.uniform(-28, 66), A.r.uniform(-66, 2)
    if dedans(x, z) or dist(x, z) < 5 or (z > -15 and -14 < x < 41) or math.hypot(x - 18, z + 28) < 14 or any(math.hypot(x - a, z - b) < 3.1 for a, b in sap) or len(sap) > 120: continue
    sap.append((x, z)); far = z < -44 or x > 50 or x < -14; sapin(A, (x, sol(x, z) - .2, z), A.r.uniform(.9, 1.5), .72 if far else 1.0)
log('végétation')
# Pastilles des cases
for c in cases:
    if c['x'] > -6 and c['z'] < 12 and c['path'] == 'main':
        A.lathe('uni', [(1.02, .06), (1.3, .06), (1.31, .13), (1.24, .2), (1.1, .22), (1.02, .17)], 48, (c['x'], c['y'] + .03, c['z']), '#f2dcae', jit=0); A.lathe('uni', [(1.04, .15), (.95, .2), (.6, .25), (.0005, .265)], 48, (c['x'], c['y'] + .03, c['z']), dict(B='#2f7dea', R='#e2364c', C='#7fbf2f', G='#e2364c', E='#1f9f6c', K='#f0a92e', X='#f0912e', I='#1f9f6c', V='#8e42d8').get(c['type'], '#8e42d8'), jit=0)
json.dump([dict(p=[round(float(v), 3) for v in p], w=w, c=c) for p, w, c, r in A.lights], open(os.path.join(HERE, '..', 'public', 'brume3d', 'lumieres.json'), 'w'))
if 'lumieres' in args: sys.exit()
MAT = materials(); objs = A.build('scene', MAT); [setattr(o, 'visible_shadow', False) for o in objs if o.name.endswith('lumiere')]; log('triangles', sum(len(o.data.loops) - 2 * len(o.data.polygons) for o in objs))
S = cycles(96)
W = bpy.data.worlds.new('ciel'); S.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']
def ambiance(nuit):
    for o in [o for o in S.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o)
    bg.inputs[0].default_value = (*lin('#6a5ad8' if nuit else '#a9c8ff'), 1); bg.inputs[1].default_value = .5 if nuit else .95; MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 2.6 if nuit else 1.0
    if nuit:
        for p, w, c, r in A.lights: l = bpy.data.lights.new('l', 'POINT'); l.energy = w * 7; l.color = lin(c); l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = (p[0], -p[2], p[1]); S.collection.objects.link(o)
        return sun((-17, 28, 11), '#93a4ff', 2.0)
    return sun((15, 30, 17), '#ffdfae', 4.2)
if 'rendu' in args:
    cam = camera((13, 11.5, 14), (17.5, 5.2, -14), 44)
    for n, nom in ((1, 'nuit'), (0, 'jour')):
        ambiance(n); S.render.filepath = os.path.join(HERE, f'rendu-{nom}.png'); bpy.ops.render.render(write_still=True); log(nom)
if 'cuire' in args:
    for m in MAT.values(): # la lumière cuite ignore le grain, ajouté ensuite par le jeu
        n = m.node_tree.nodes.get('Principled BSDF').inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
    lum = MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; k = 384
    for nuit, nom in ((True, 'nuit'), (False, 'jour')):
        so = ambiance(nuit); so.hide_render = True; cuire(objs, nom + 'A', ('DIRECT', 'INDIRECT'), k); so.hide_render = False
        for o in [o for o in S.objects if o.type == 'LIGHT' and o != so]: bpy.data.objects.remove(o)
        bg.inputs[1].default_value = 0; e = lum.default_value; lum.default_value = 0; cuire(objs, nom + 'B', ('INDIRECT',), k); lum.default_value = e
        for o in objs:
            if o.name.endswith('lumiere'): continue
            me = o.data; t = me.color_attributes.new(nom, 'FLOAT_COLOR', 'POINT'); c = lire(me, nom + 'A') + lire(me, nom + 'B'); me.color_attributes[nom].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
        log('cuit', nom)
    dst = os.path.join(HERE, '..', 'public', 'brume3d'); os.makedirs(dst, exist_ok=True); exporter([o for o in objs if 'uni' or o], os.path.join(dst, 'manoir'), ('nuit', 'jour'), nom=lambda o: o.name.split('_', 1)[1]); textures_web(dst); log('exporté')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'scene.blend')) if 'garder' in args else None
