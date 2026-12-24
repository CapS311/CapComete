# Petite scène d'essai : le manoir, sa terrasse et un bout de chemin.
# blender -b --factory-startup --python scene.py -- [rendu] [cuire]
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from doux import *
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
c1, c2, c3 = lin('#e2ecd2'), lin('#b4dcae'), lin('#f5d696')
gx = np.concatenate([np.arange(-34, -14, 1.), np.arange(-14, 44, .27), np.arange(44, 76, 1.)]); gz = np.concatenate([np.arange(-74, -18, 1.), np.arange(-18, 11, .27), np.arange(11, 16, 1.)]); V = []; C = []
for z in gz:
    for x in gx: d = dist(x, z); V.append((x, -.6 if dedans(x, z) else sol(x, z), z)); C.append(c1 + (c2 - c1) * ss(-.2, .5, bruit(x * .12, z * .12, 5)) + (c3 - c1) * 1.0 * ss(3.1, 2.3, d + bruit(x * .6, z * .6) * .8))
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
    A.add('paves', V, F, '#ffffff', [U[q] for q in F], jit=0)
    for s in (-1, 1):
        t = .2
        while t < L[-1] - .4:
            w = A.r.uniform(1.0, 1.45); i = min(n - 1, np.searchsorted(L, t + w / 2)); q = Q[i] + N[i] * s * 1.95; t += w + .05
            if dist(*q, [e for e in E if e[0]['id'] not in ids or e[1]['id'] not in ids]) < 1.9: continue
            A.box('uni', w, .46, .52, (q[0], .06, q[1]), (0, -math.atan2(D[i][1], D[i][0]), 0), b=.2, tint=PIERRE, jit=.03, seg=3)
chemin([19, 20, 21, 22, 23, 24]); chemin([31, 32, 33, 34, 35, 36, 37, 38, 39, 40])
# Terrasse : dalles, mur de soutènement, piliers et grilles
xs = [p[0] for p in TERR]; zs = [p[1] for p in TERR]; st = .3; V = []; F = []; U = []; I = {}
import mathutils.geometry as mg
_, _, _ = 0, 0, 0
pts = [Vector(p) for p in TERR] + [Vector((x + .01, z + .013)) for x in np.arange(min(xs), max(xs), st) for z in np.arange(min(zs), max(zs), st) if dedans(x, z)]; n = len(TERR); ov, _, of, *_ = mg.delaunay_2d_cdt(pts, [], [list(range(n))], 1, 1e-4)
V = [(p.x, TOP, p.y) for p in ov]; F = [list(q) for q in of]; F = [q if np.cross(np.array(V[q[1]]) - V[q[0]], np.array(V[q[2]]) - V[q[0]])[1] > 0 else q[::-1] for q in F]; U = np.array([(p.x, -p.y) for p in ov]) / (UV['paves'] * 1.05); A.add('paves', V, F, '#f3e4ff', [U[q] for q in F], jit=0)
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
        paroi(A, 'mur', L + .1, TOP + .6, (0, -.6, .02), tint='#ffffff', ao=.8, pas=.35); A.box('uni', L + .3, .5, .6, (0, .05, .12), tint=OMBRE, b=.22, seg=3, jit=0)
        libre = lambda u, r=2.35: all(math.hypot(mix(x, X, u / L + .5) - g[0], mix(z, Z, u / L + .5) - g[1]) > r for g in trous)
        n = round(L / 1.7)
        for k in range(n): u = -L / 2 + (k + .5) * L / n; A.box('uni', L / n - .03, .46, 1.0, (u, TOP + .06, -.05), b=.2, seg=3, tint=PIERRE, jit=.02) if libre(u, 2.0) else 0
        n = max(2, round(L / 3.4))
        for k in range(n + 1):
            u = -L / 2 + k * L / n; w = L / n
            if libre(u): A.box('uni', .82, 1.35, .82, (u, TOP + .85, -.05), b=.2, seg=3, tint=PIERRE, jit=0); A.box('uni', 1.05, .3, 1.05, (u, TOP + 1.55, -.05), b=.14, seg=3, tint=OMBRE, jit=0); A.ball('uni', .4, (u, TOP + 1.98, -.05), n=22, tint=OR if k % 2 else PIERRE, jit=0)
            if k < n:
                for j in range(1, 5): v = u + j * w / 5; (A.tube('uni', [(v, TOP + .2, -.05), (v, TOP + 1.25, -.05)], .075, 10, 2, NOIR, jit=0), A.ball('uni', .13, (v, TOP + 1.36, -.05), n=12, tint=OR, jit=0)) if libre(v) else 0
                if libre(u + w / 2, 2.6): A.tube('uni', [(u + .35, TOP + .98, -.05), (u + w / 2, TOP + .9, -.05), (u + w - .35, TOP + .98, -.05)], .07, 10, 5, NOIR, jit=0)
        for q in range(int(L / 4)):
            u0 = A.r.uniform(-L / 2 + .8, L / 2 - .8); ww = A.r.uniform(.6, 1.1); hh = A.r.uniform(1, 2)
            if libre(u0, 2.8): lierre(A, lambda u, v: (u0 + (u - .5) * ww * 2 * (1 - v * .6), TOP + .1 - v * hh, .42 - .34 * min(1, v * 3)), (0, 0, 1), 260)
# Escaliers
def escalier(lo, hi):
    a, b = cases[lo], cases[hi]; dx, dz = b['x'] - a['x'], b['z'] - a['z']; L = math.hypot(dx, dz); s0 = 1.2; ln = L - s0 - .9; n = round((b['y'] - a['y']) / .19); H = b['y'] - a['y']
    with A.at((a['x'], 0, a['z']), math.atan2(dx, dz)):
        n = max(4, n - 2)
        for i in range(n): h = a['y'] + (i + 1) * H / n; A.box('uni', 3.4, h + .5, ln / n + .14, (0, h / 2 - .25, s0 + (i + .5) * ln / n), tint=PIERRE if i % 2 else '#ddd0f5', b=.1, seg=3, jit=0)
        for s in (-1, 1):
            y1, y2 = a['y'], a['y'] + H; A.prism('uni', [(0, -.3), (ln, y1 * 0 - .3), (ln, y2 + .35), (0, y1 + .35)], .55, (s * 1.95, 0, s0), (0, -PI / 2, 0), tint='#cdbdf0', jit=0); boudin(A, [(s * 1.95, y1 + .42, s0 - .05), (s * 1.95, y2 + .42, s0 + ln)], .33, PIERRE, 6); A.box('uni', .86, y1 + 1.35, .86, (s * 1.95, (y1 + 1.35) / 2 - .1, s0 - .2), b=.2, seg=3, tint=PIERRE, jit=0); A.ball('uni', .4, (s * 1.95, y1 + 1.5, s0 - .2), n=22, tint=OR, jit=0)
    if a['y'] > 1:
        with A.at((a['x'], 0, a['z']), math.atan2(dx, dz)): A.box('mur', 4.3, a['y'] + .5, 3.4, (0, a['y'] / 2 - .27, 0), b=.15, seg=3, tint='#ffffff', jit=0); A.box('paves', 4.4, .2, 3.5, (0, a['y'] - .01, 0), b=.09, tint='#ffffff', jit=0)
escalier(22, 23); escalier(23, 24); escalier(33, 32); escalier(32, 31)
# Constructions et mobilier
with A.at((18, TOP, -28.5), 0, 1.08): manoir(A)
log('manoir'); fontaine(A, (18.2, TOP, -11.4))
for x, z, a in ((9.2, -20.6, 0), (25.6, -20.8, 3.1), (32.2, -14.4, 2.4), (6.2, -17, .5), (13.6, -9.0, 1.2), (23.2, -8.9, 1.9)): reverbere(A, (x, TOP, z), a)
for x, z, a in ((-2.2, -10.8, -1.2), (28.2, -3.4, .2)): reverbere(A, (x, sol(x, z), z), a)
for x, z, s in ((-1.5, -17.5, 1.05), (33.5, -21.5, 1.15), (5.2, -23.5, 1.1)): arbre_mort(A, (x, TOP if dedans(x, z) else sol(x, z), z), s, x)
pris = []
def libre(x, z, r):
    ok = dist(x, z) > 2.5 + r * .6 and not dedans(x, z) and math.hypot((x + 5.5) / 11.2, (z - 3.6) / 6.6) > 1.06 and all(math.hypot(x - a, z - b) > r + c for a, b, c in pris)
    if ok: pris.append((x, z, r))
    return ok
for i in range(200):
    x, z = 20.5 + A.r.normal(0, 3.6), .2 + A.r.normal(0, 2.1); s = A.r.uniform(.5, .95)
    if len(pris) < 13 and libre(x, z, s): citrouille(A, (x, sol(x, z) - .05, z), s, len(pris) % 5 == 0, A.r.normal(0, .4))
for i in range(400):
    x, z = A.r.uniform(-12, 44), A.r.uniform(-18, 8); t = A.r.random()
    if t < .1 and libre(x, z, .9): buisson(A, (x, sol(x, z) - .1, z), A.r.uniform(.6, 1.05))
    elif t > .93 and libre(x, z, .5): rocher(A, (x, sol(x, z) - .1, z), A.r.uniform(.3, .75))
for i in range(700):
    x, z = A.r.uniform(-14, 46), A.r.uniform(-16, 9); d = dist(x, z)
    if d > 2.7 and not dedans(x, z) and math.hypot((x + 5.5) / 11.2, (z - 3.6) / 6.6) > 1.04 and all(math.hypot(x - a, z - b) > c * .9 + .35 for a, b, c in pris):
        if bruit(x * .3, z * .3, 9) > .06: [fleur(A, (x + math.cos(k * 2.4) * .5 * k ** .5, sol(x, z) - .02, z + math.sin(k * 2.4) * .5 * k ** .5), A.r.uniform(.85, 1.25), ('#ff6fa0', '#ffc02e', '#4fb4ff', '#ff7d5a', '#c07bff')[(i + k) % 5]) for k in range(2)]
        elif i % 3 == 0: touffe(A, (x, sol(x, z) - .03, z), A.r.uniform(.8, 1.25))
sap = []
for i in range(6000):
    x, z = A.r.uniform(-28, 66), A.r.uniform(-66, 2)
    if dedans(x, z) or dist(x, z) < 5 or (z > -15 and -14 < x < 41) or math.hypot(x - 18, z + 28) < 14 or any(math.hypot(x - a, z - b) < 3.7 for a, b in sap) or len(sap) > 120: continue
    sap.append((x, z)); far = z < -44 or x > 50 or x < -14; sapin(A, (x, sol(x, z) - .2, z), A.r.uniform(.9, 1.5), .72 if far else 1.0)
log('végétation')
# Pastilles des cases (dômes colorés : seulement pour les rendus, le jeu pose les siens)
D = Atelier(3)
for c in cases:
    if c['x'] > -6 and c['z'] < 12 and c['path'] == 'main':
        A.lathe('uni', [(1.1, .05), (1.27, .05), (1.33, .12), (1.28, .2), (1.17, .22), (1.1, .16)], 48, (c['x'], c['y'] + .03, c['z']), '#ffffff', sub=3, jit=0)
        D.lathe('uni', [(1.18, .12), (1.14, .2), (.95, .28), (.6, .335), (.0005, .36)], 48, (c['x'], c['y'] + .03, c['z']), dict(B='#1f7dff', R='#ff3b4e', C='#5fd02f', G='#ff3b4e', E='#17bf6c', K='#ffb11f', X='#ff8a1f', I='#17bf6c', V='#a042f0').get(c['type'], '#a042f0'), sub=3, jit=0)
json.dump([dict(p=[round(float(v), 3) for v in p], w=w, c=c) for p, w, c, r in A.lights], open(os.path.join(HERE, '..', 'public', 'brume3d', 'lumieres.json'), 'w'))
if 'lumieres' in args: sys.exit()
MAT = materials(); objs = A.build('scene', MAT); [setattr(o, 'visible_shadow', False) for o in objs if o.name.endswith('lumiere')]; log('triangles', sum(len(o.data.loops) - 2 * len(o.data.polygons) for o in objs))
domes = D.build('domes', MAT); S = cycles(96)
W = bpy.data.worlds.new('ciel'); S.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']
def ambiance(nuit):
    for o in [o for o in S.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o)
    bg.inputs[0].default_value = (*lin('#6f78ff' if nuit else '#bcdcff'), 1); bg.inputs[1].default_value = .85 if nuit else 1.15; MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 1.7 if nuit else 1.0
    if nuit:
        for p, w, c, r in A.lights: l = bpy.data.lights.new('l', 'POINT'); l.energy = w * 5; l.color = lin(c); l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = (p[0], -p[2], p[1]); S.collection.objects.link(o)
        return sun((-17, 28, 11), '#a9b8ff', 2.3)
    return sun((15, 30, 17), '#fff0d0', 3.6)
if 'rendu' in args:
    cam = camera((13, 11.5, 14), (17.5, 5.2, -14), 44)
    for n, nom in ((1, 'nuit'), (0, 'jour')):
        ambiance(n); S.render.filepath = os.path.join(HERE, f'rendu-{nom}.png'); bpy.ops.render.render(write_still=True); log(nom)
if 'cuire' in args:
    [bpy.data.objects.remove(o) for o in domes]
    for m in MAT.values(): # la lumière cuite ignore le grain, ajouté ensuite par le jeu
        n = m.node_tree.nodes.get('Principled BSDF').inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
    lum = MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; k = 384
    for nuit, nom in ((True, 'nuit'), (False, 'jour')):
        so = ambiance(nuit); so.hide_render = True; cuire(objs, nom + 'A', ('DIRECT', 'INDIRECT'), k); so.hide_render = False
        for o in [o for o in S.objects if o.type == 'LIGHT' and o != so]: bpy.data.objects.remove(o)
        bg.inputs[1].default_value = 0; e = lum.default_value; lum.default_value = 0; cuire(objs, nom + 'B', ('INDIRECT',), k); lum.default_value = e
        for o in objs:
            if o.name.endswith('lumiere'): continue
            me = o.data; t = me.color_attributes.new(nom, 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, nom + 'A') + lire(me, nom + 'B')); me.color_attributes[nom].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
        log('cuit', nom)
    dst = os.path.join(HERE, '..', 'public', 'brume3d'); os.makedirs(dst, exist_ok=True); exporter([o for o in objs if 'uni' or o], os.path.join(dst, 'manoir'), ('nuit', 'jour'), nom=lambda o: o.name.split('_', 1)[1]); textures_web(dst); log('exporté')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'scene.blend')) if 'garder' in args else None
