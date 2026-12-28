# Décor du mini-jeu Monte ou crève : un canyon de roche orange au-dessus de la mer, avec ses morceaux de terre qui flottent, ses tremplins à ressort et ses vieilles planches.
# python reel.py page      (les matières « r-… » sont expliquées dans matieres.js ; les îles et les montgolfières du fond viennent de dalles.py)
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from doux import *
T0 = time.time(); log = lambda *a: print(f'[{time.time() - T0:5.1f}s]', *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
M = {}; HERBES = ('#7cc838', '#96dc48', '#aee85a', '#68b432')

def dehors(V, F):
    """faces tournées vers l'extérieur d'une forme fermée"""
    P = np.asarray(V, float); c = P.mean(0); v = sum(np.dot(P[f[0]] - c, np.cross(P[f[i]] - c, P[f[i + 1]] - c)) for f in F for i in range(1, len(f) - 1)); return [f[::-1] for f in F] if v < 0 else F
def brins(A, L, h=.17, n=3):
    """brins d'herbe fins, plantés aux points (x, y, z, dx, dz) et couchés vers (dx, dz)"""
    V = []; F = []; C = []; R = A.r
    for x, y, z, dx, dz in L:
        for _ in range(n):
            a = R.random() * TAU; H = h * R.uniform(.6, 1.3); l = .02 * R.uniform(.8, 1.4); ex, ez = dx * H * R.uniform(.5, 1.2) + R.normal(0, .035), dz * H * R.uniform(.5, 1.2) + R.normal(0, .035); x0, z0 = x + R.normal(0, .035), z + R.normal(0, .035); k = len(V); c = lin(HERBES[R.integers(4)]) * R.uniform(.85, 1.35); s = math.hypot(dx, dz)
            V += [(x0 - math.cos(a) * l, y - .02, z0 - math.sin(a) * l), (x0 + math.cos(a) * l, y - .02, z0 + math.sin(a) * l), (x0 + ex * .5 + math.cos(a) * l * .7, y + H * .55, z0 + ez * .5), (x0 + ex * .5 - math.cos(a) * l * .7, y + H * .55, z0 + ez * .5), (x0 + ex, y + H * (1 - .75 * s), z0 + ez)]; F += [[k, k + 1, k + 2, k + 3], [k + 3, k + 2, k + 4]]; C += [c * .8, c * .8, c * 1.1, c * 1.1, c * 1.45]
    A.add('r-peau', V, F, np.array(C), jit=0)
def motte(A, l, d, h, graine=0):
    """morceau de terre arraché : dessus d'herbe qui déborde, dessous de roche en strates. Dessus à la hauteur 0"""
    n = 56; dirs = []
    for i in range(n): a = i / n * TAU; c, s = math.cos(a), math.sin(a); q = (abs(c) ** 4.5 + abs(s) ** 4.5) ** (-1 / 4.5); dirs.append((c * q, s * q))
    def anneaux(prof, bosse, col, mat, fr=2.2):
        V = []; C = []
        for k, y, am in prof:
            for i, (c, s) in enumerate(dirs):
                x, z = c * k * l / 2, s * k * d / 2; b = bruit(x * fr + graine, y * fr * 1.6, z * fr) + .5 * bruit(x * fr * 2.6 + 9, y * 5 + graine, z * fr * 2.6); e = bosse * am * b; V.append((x + c * e, y + am * bosse * .5 * bruit(x * 3 + 40, z * 3, graine), z + s * e)); C.append(col(y, b))
        m = len(prof); A.add(mat, V, [[(j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n, j * n + i] for j in range(m - 1) for i in range(n)], np.array(C), jit=0)
    g = lin('#8fd53f'); anneaux([(.93, -.3, .4), (1.0, -.27, 1.5), (1.02, -.15, 1), (.99, -.04, .5), (.94, 0, 0), (.6, 0, 0), (.3, 0, 0), (.0005, 0, 0)], .1, lambda y, b: g * (.95 + .35 * ss(-.28, -.02, y)) * (1 + .3 * b), 'r-gazon')
    r1, r2 = lin('#f0a868'), lin('#d07a48'); prof = [(.0005, -h, 0), (.2, -h * .97, .7), (.42, -h * .86, 1), (.6, -h * .76, 1), (.7, -h * .74, .8), (.74, -h * .56, 1), (.86, -h * .52, .8), (.88, -h * .34, .9), (.95, -h * .3, .6), (.94, -.1, .4)]
    anneaux(prof, .2, lambda y, b: (r2 + (r1 - r2) * ss(-h, -.15, y)) * (1 + .45 * b) * (1.12 if int(y * 9) % 2 else .92), 'r-rocaille')
    L = []
    for i in range(int(l * 34)): a = A.r.random() * TAU; c, s = dirs[int(a / TAU * n) % n]; L.append((c * l * .49, -.05, s * d * .49, c * .9, s * .9))
    for i in range(int(l * 16)): L.append((A.r.uniform(-.46, .46) * l, 0, -A.r.uniform(.1, .47) * d, 0, 0))
    brins(A, L, .15)
    for i in range(5): x = A.r.uniform(-.4, .4) * l; y = -h * .8; A.tube('r-ecorce', [(x, y + .3, .1), (x + .04, y, .16), (x - .05 + A.r.normal(0, .06), y - .2, .12)], [.022, .015, .006], 5, 3, '#8a5a38')
def fleurs(A, L):
    for x, z, c in L:
        A.tube('r-peau', [(x, 0, z), (x + .02, .12, z)], .01, 4, 1, '#4f9427')
        for k in range(6): a = k / 6 * TAU; A.ball('r-peau', .036, (x + .02 + math.cos(a) * .038, .13, z + math.sin(a) * .038), (1, .4, 1), 6, tint=c)
        A.ball('r-peau', .026, (x + .02, .14, z), n=6, tint='#ffc52e')

# ---------- Plateformes ----------
A = M['simple'] = Atelier(3); motte(A, 2.62, 1.24, .82); fleurs(A, [(-.95, -.3, '#ffffff'), (.62, -.42, '#ffd9f0'), (.78, -.3, '#ffffff'), (-.2, -.45, '#ffe27a')])
A = M['ressort'] = Atelier(4)
A.box('r-tissu', 1.96, .2, 1.18, (0, -.1, 0), b=.09, seg=3, tint='#ff4f6e', jit=0); A.box('r-metal', 2.02, .07, 1.24, (0, -.215, 0), b=.03, tint='#c9d3e0', jit=0)
for s in (-1, 1): A.box('r-tissu', .16, .206, 1.186, (s * .62, -.1, 0), b=.09, seg=3, tint='#fff3e6', jit=0)
for x in (-.48, .48): A.tube('r-metal', [(x + math.cos(t * TAU) * .27, -.27 - .62 * t / 5, math.sin(t * TAU) * .3) for t in np.linspace(0, 5, 61)], .045, 8, 1, '#5b8cff', jit=0); A.tube('r-metal', [(x, -.25, 0), (x, -.92, 0)], .07, 10, 1, '#dfe5ec', jit=0)
A.box('r-metal', 1.6, .09, .95, (0, -.93, 0), b=.03, tint='#8d99a8', jit=0); [A.cyl('r-metal', .045, .045, .05, (x, -.875, z), 8, tint='#f3d27a') for x in (-.72, .72) for z in (-.38, .38)]
with A.at((0, -.96, 0)): motte(A, 1.7, 1.02, .42, 5)
A = M['glisse'] = Atelier(5)  # planche volante à deux hélices : elle avance vers la droite
A.box('r-laque', 2.12, .17, 1.18, (0, -.085, 0), b=.07, seg=3, tint='#fff3d8', jit=0); A.box('r-laque', 2.06, .36, 1.08, (0, -.33, 0), b=.08, seg=3, tint='#ffc81f', jit=0)
for x in (-.78, -.28, .22): A.prism('r-laque', [(x + .22, -.33), (x, -.46), (x + .2, -.46), (x + .42, -.33), (x + .2, -.2), (x, -.2)], .06, (0, 0, .545), tint='#ff5a1f', jit=0)
for x in (-.62, .62):
    A.lathe('r-metal', [(.3, -.1), (.36, -.12), (.38, 0), (.36, .1), (.3, .08), (.3, -.1)], 26, (x, -.66, .02), '#7d8a9c', jit=0); A.cyl('r-metal', .07, .09, .2, (x, -.58, .02), 12, tint='#5a6474'); [A.box('r-metal', .27, .02, .09, (x + math.cos(a) * .16, -.66, .02 + math.sin(a) * .16), (.35, -a, 0), b=.008, tint='#aeb8c6') for a in np.arange(4) / 4 * TAU]; A.box('r-metal', .1, .14, .5, (x, -.5, 0), b=.02, tint='#5a6474')
A.box('r-metal', .05, .09, .8, (1.07, -.09, 0), b=.02, tint='#f5f7fa'); [A.ball('r-laque', .055, (-1.07, -.1, z), n=10, tint='#ff3b30') for z in (-.4, .4)]
def planches(A, s):
    """moitié de passerelle cassée, du bord (x = s * 1.34) jusqu'à la cassure du milieu"""
    for i, z in enumerate((-.44, -.15, .15, .44)):
        q = (.05, .16, -.04, .1)[i] * (1 if s > 0 else -1) - s * .02; x0, x1 = s * (1.34 - .05 * (i % 2)), q + s * .05; m = 9; V = []; c = lin(('#f0bb80', '#e0a768', '#f7cb94', '#d59c62')[i]); w = .135
        for j in range(m + 1):
            t = j / m; x = x0 + (x1 - x0) * t; e = .05 * ss(.7, 1, t)
            for y, zz in ((0, -w), (0, w), (-.13, w), (-.13, -w)): V.append((x + (A.r.uniform(-.1, .1) if j == m else 0), y - e * (y == 0) * A.r.random() + .012 * bruit(x * 3, i * 9, zz), z + zz + .012 * bruit(x * 2, i * 5 + 3)))
        F = [[j * 4 + k, j * 4 + (k + 1) % 4, j * 4 + 4 + (k + 1) % 4, j * 4 + 4 + k] for j in range(m) for k in range(4)] + [[0, 3, 2, 1], [m * 4 + k for k in range(4)]]
        F = dehors(V, F); W = []; G2 = []  # arêtes nettes : un point par face
        for f in F: G2.append(list(range(len(W), len(W) + 4))); W += [V[k] for k in f]
        A.add('r-bois', W, G2, np.array([c * (.55 if abs(p[0]) < .25 else 1) * (1 + .15 * bruit(p[0] * 2, i * 7)) for p in W]), jit=0)
        for x in (1.22, .5): A.cyl('r-metal', .022, .022, .02, (s * x, .004, z), 6, tint='#6b6660', b=.004)
    for x in (1.18, .5): A.box('r-bois-z', .16, .15, 1.1, (s * x, -.2, 0), b=.02, tint='#8a5a34', jit=.05)
    for z in (-.5, .5): A.tube('r-paille', [(s * 1.3, -.05, z), (s * 1.0, -.3, z * 1.06), (s * .6, -.34, z * 1.06), (s * .28, -.16, z * 1.04)], .032, 7, 5, '#d9b36a'); A.tube('r-paille', [(s * .28, -.16, z * 1.04), (s * .2, -.36, z * 1.05), (s * .23, -.52, z * 1.02)], [.032, .026, .012], 6, 3, '#d9b36a')
for n, s in (('moitie0', -1), ('moitie1', 1)): planches(M.setdefault(n, Atelier(7 + s)), s)
A = M['casse'] = Atelier(8)
for s in (-1, 1):
    with A.at((0, 0, 0), rz=-s * .06): planches(A, s)
A = M['ponton'] = Atelier(9)  # grand ponton du départ, d'un bord à l'autre
for k in range(69): A.box('r-bois-z', .37, .13, 1.62, (-13.4 + k * .394, -.065 - .012 * A.r.random(), .02 * A.r.normal()), (0, A.r.normal(0, .006), 0), b=.02, tint=('#d9a066', '#c78a50', '#e2ae74', '#b87d47')[A.r.integers(4)], jit=.08)
for z in (-.6, .62): A.box('r-bois', 27, .3, .22, (0, -.29, z), b=.04, tint='#9a6538')
for x in np.arange(-12, 12.1, 3):
    A.box('r-bois-z', .26, .22, 1.7, (x, -.53, 0), b=.03, tint='#86552e'); A.tube('r-paille', [(x - .13, -.17, .75), (x + .13, -.42, .76)], .035, 6, 2, '#e0bd78'); A.tube('r-paille', [(x + .13, -.17, .76), (x - .13, -.42, .77)], .035, 6, 2, '#e0bd78')
    A.tube('r-paille', [(x, -.45, .74)] + [(x + 3 * t, -.45 - 1.1 * t * (1 - t), .74) for t in (.25, .5, .75)] + [(x + 3, -.45, .74)], .03, 6, 4, '#d9b36a') if x < 11 else None
    fanal_ = (x + 1.5, -.92, .74); A.lathe('r-laque', [(.0005, .16), (.12, .1), (.13, .06), (.0005, .06)], 12, fanal_, '#2c3040'); A.lathe('lumiere', [(.0005, -.1), (.08, -.08), (.1, 0), (.08, .06), (.0005, .07)], 12, fanal_, '#ffc64a') if x < 11 else None
A = M['socle'] = Atelier(10)
A.lathe('r-pierre', [(.0005, -.62), (1.62, -.62), (1.66, -.56), (1.6, -.48), (1.6, -.14), (1.68, -.1), (1.7, -.03), (1.66, 0), (.0005, 0)], 56, tint='#f6efe4', s=(1, 1, .5), jit=0); A.lathe('r-metal', [(1.61, -.4), (1.68, -.37), (1.68, -.24), (1.61, -.2)], 56, tint='#ffc52e', s=(1, 1, .5), jit=0)
A.prism('r-metal', [(math.cos(PI / 2 + i * PI / 5) * (.42 if i % 2 == 0 else .19), math.sin(PI / 2 + i * PI / 5) * (.42 if i % 2 == 0 else .19)) for i in range(10)], .12, (0, -.31, .88), tint='#ffd24a', jit=0)
# ---------- Falaise : seize unités de haut, le haut rejoint le bas ; x = 0 au bord du passage, la roche part vers la droite ----------
H = 16.; ROCHE = [lin(c) for c in ('#f0a060', '#e08850', '#ffc890', '#ea9558', '#d27a4c', '#f6b474')]
def per(f, y): t = y % H; k = ss(0, 1, t / H) if 0 else t / H; return f(t) * (1 - k) + f(t - H) * k
def strate(x, y): return per(lambda t: 1.5 * bruit(x * .12, t * .16, 5) + .6 * bruit(x * .4, t * .4, 9), y) + (y % H)
BANCS = np.sort(np.random.default_rng(12).uniform(0, H, 13)); SAILLIE = np.random.default_rng(5).uniform(-1, 1, 14)
def banc(q): q %= H; i = int(np.searchsorted(BANCS, q)); d = min(abs(q - b) for b in list(BANCS) + [BANCS[0] + H, BANCS[-1] - H]); return i % 13, SAILLIE[i % 13] * ss(0, .16, d) - .5 * (1 - ss(0, .1, d))
def falaise(A):
    nu, nv = 96, 128; P = np.zeros((nv + 1, nu + 1, 3)); C = np.zeros((nv + 1, nu + 1, 3))
    for j in range(nv + 1):
        y = j / nv * H; bord = .22 * math.sin(y / 8 * PI * 2) + .12 * math.sin(y / 4 * PI * 2 + 1)
        for i in range(nu + 1):
            u = i / nu; t = max(0, (u - .3) / .7)
            if u < .3: a = u / .3; x, z, nx, nz = 2.0 * (1 - a) ** 1.4, -7.5 + 6.9 * a, -1, .15
            else: x, z = 15 * t ** 1.35, -.6 + 1.35 * ss(0, .16, t) + .5 * t; w = ss(0, .14, t); nx, nz = -(1 - w), w
            i_, s = banc(strate(x + z * .5, y)); f = per(lambda q: bruit(x * .55 + 3, q * .5, z * .5) + .55 * bruit(x * 1.5, q * 1.3, z * 1.4 + 7) + .3 * bruit(x * 3.6, q * 2.4, z * 3.4), y); fis = per(lambda q: abs(bruit(x * .5 + z * .4 + 20, q * .13, 3)), y); r = .3 * s + .5 * f - .7 * (1 - ss(0, .07, fis)); k = .55 if u < .42 else 1.15
            e = min(.18, r * k) if u < .42 else r * k; P[j, i] = (x + bord * (1 - ss(0, .5, t)) + nx * e, y, z + nz * e); C[j, i] = ROCHE[i_ % 6] * (1 + .22 * f) * (.62 + .38 * ss(0, .09, fis))
    P[nv] = P[0]; P[nv, :, 1] = H; C[nv] = C[0]
    N = np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0)); N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-9; m = np.clip((N[..., 1] - .42) * 3, 0, 1)[..., None]; m[0] = m[nv] = (m[1] + m[nv - 1]) / 2; C = C * (1 - m) + lin('#7dae3a') * m
    return P, C, N
P, C, N = falaise(A)
def poser(A, dy):
    nv, nu = P.shape[0] - 1, P.shape[1] - 1; V = P.reshape(-1, 3) + (0, dy, 0); A.add('r-rocaille', V, [[j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i] for j in range(nv) for i in range(nu)], C.reshape(-1, 3), jit=0)
def touffes(A):
    """buissons et rideaux de feuilles sur les corniches"""
    R = A.r; feu = globals()['feuiller']; pris = []; cand = [(j, i) for j in range(3, 125) for i in range(30, 97) if N[j, i, 1] > .38]; R.shuffle(cand)
    for j, i in cand:
        p = P[j, i]
        if len(pris) > 21: break
        if any(np.linalg.norm(p - q) < 1.9 for q in pris) or p[0] < .35 or not 1.2 < p[1] < 14.8: continue
        pris.append(p); r = R.uniform(.32, .72); c = lin(('#4f9a34', '#6cb53c', '#3f8a3c', '#8cc548')[len(pris) % 4]); B = Atelier(len(pris)); B.ball('x', r, tuple(p + (0, r * .4, .12)), (1.25, .8, .8), 14, tint='#ffffff', jit=0); w, f, _, _, _ = B.parts['x'][0]; K = np.tile(c, (len(w), 1)); v = feu(A, w, f, K, r * .5, .75); A.parts.setdefault('feuilles', []).append((*v, True)); A.add('r-feuillage', w * .8 + w.mean(0) * .2, f, K * .45, jit=0)
        if len(pris) % 3 == 0:
            for k in range(4):  # lianes qui pendent
                x = p[0] + R.uniform(-.5, .5); L = R.uniform(.9, 2.2); q = [(x, p[1] + .1, p[2] + .3), (x + .05, p[1] - L * .5, p[2] + .42), (x + R.normal(0, .1), p[1] - L, p[2] + .38)]; A.tube('r-ecorce', q, .02, 5, 4, '#5c7a34')
                for t in np.linspace(.1, 1, int(L * 6)): feuille(A, (x, p[1] + .1 - L * t, p[2] + .4), (R.normal(0, .8), -.5, .6), .22, .07, ('#5fb53c', '#7cc84a')[k % 2], .4, mat='r-peau', K=3)
A = M['falaise'] = Atelier(20); poser(A, 0); touffes(A)
for n, dy in (('_bas', -H), ('_haut', H)): poser(M.setdefault(n, Atelier(21)), dy)  # voisines, seulement pour la lumière
# ---------- Rive du départ : collines, chaumières et arbres au bord de l'eau (devant : z = 0, vers le fond : z négatif) ----------
A = M['rive'] = Atelier(30)
def sol(x, z): d = ss(0, 5, -z) * .9 + ss(3, 17, -z) * 5.2 * (1 + .6 * bruit(x * .09, z * .1, 2)); return -.7 + d * (1 + .35 * bruit(x * .16 + 7, z * .16)) + .16 * bruit(x * .7, z * .7, 4)
def coul(u, v): x, z = -30 + 60 * u, 1.5 - 19 * v; h = sol(x, z); b = bruit(x * .3, z * .3, 8); return lin('#f0d39a') * (1 + .1 * b) if h < .02 + .12 * b else lin('#79bb3e') * (1 + .35 * b)
for mat, garde in (('r-gazon', 0), ):
    A.grid(mat, lambda u, v: (-30 + 60 * u, sol(-30 + 60 * u, 1.5 - 19 * v), 1.5 - 19 * v), 150, 48, col=coul, jit=0)
def arbre(A, x, z, s):
    with A.at((x, sol(x, z), z), A.r.random() * 6, s):
        A.tube('uni', [(0, -.2, 0), (.06, .8, 0), (0, 1.7, 0)], [.3, .2, .15], 12, 5, '#a06a42', jit=0)
        for px, y, pz, r, c in ((0, 2.7, 0, 1.0, '#6cc04a'), (.8, 2.15, .2, .72, '#5bb043'), (-.78, 2.2, .15, .74, '#7ccb46'), (.1, 2.15, .75, .68, '#8ad450'), (.3, 3.3, .1, .62, '#86d45c')): A.ball('uni', r, (px, y, pz), (1.05, .9, 1.05), 18, tint=c, jit=0)
for x, z, ry, s, t in ((-9.6, -6.6, .35, .82, ROUGE), (1.6, -8.4, -.12, .9, '#e8703a'), (11.2, -6.8, -.4, .8, BLEU)):
    with A.at((x, sol(x, z) + .1, z), ry, s): chaumiere(A, t)
for x, z, s in ((-14.5, -7, 1.2), (-12.8, -10.5, 1.4), (-5.6, -9.6, 1.35), (-4.4, -6.4, .85), (-3, -12.5, 1.5), (5.8, -7.2, 1.0), (7, -11.5, 1.5), (15, -9.5, 1.45), (16.5, -6.4, 1.1), (-18, -9, 1.5), (20, -8.5, 1.4), (-22.5, -6, 1.2), (24, -11, 1.5)): arbre(A, x, z, s)
for x, z, r in ((-7.4, -1.6, .8), (-6.3, -1.1, .5), (4.6, -1.9, .9), (8.2, -1.3, .6), (-13, -1.7, .9), (14.2, -1.8, .8), (-1.8, -1.2, .45)): A.ball('uni', r, (x, sol(x, z) + r * .2, z), (1.25, .8, 1), 20, tint='#c9bfae', jit=.05)
L = []
for _ in range(700): x, z = A.r.uniform(-26, 26), -A.r.uniform(3.2, 13); L.append((x, sol(x, z), z, 0, 0))
brins(A, L, .45)
# ---------- Mouette ----------
A = M['mouette'] = Atelier(31); A.lathe('r-plume', [(.0005, -.55), (.07, -.5), (.15, -.2), (.16, .05), (.11, .3), (.1, .42), (.06, .5), (.0005, .52)], 14, r=(PI / 2, 0, 0), tint='#ffffff', sub=2); A.cyl('r-lisse', .035, .004, .16, (0, -.02, .58), 8, (PI / 2, 0, 0), tint='#ffab2e'); [A.ball('r-lisse', .018, (s * .075, .05, .42), n=6, tint='#20242c') for s in (-1, 1)]
A = M['aile'] = Atelier(32); A.grid('r-plume', lambda u, v: (1.25 * u, .1 * math.sin(u * PI) * 1.2 + .03 * math.sin(v * PI), (.2 - .42 * v) * (1 - .82 * u ** 1.6) - .22 * u * u), 14, 6, col=lambda u, v: lin('#ffffff') * (1 - .1 * v) if u < .82 else lin('#3a4048'), double=True)

MAT = materials(); objs = []; voisins = []
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = ((0 if n.startswith('_') else i) * 70, 0, 0); (voisins if n.startswith('_') else objs).append(o)
fx = next(o for o in objs if o.name.startswith('falaise')).location.x
for o in voisins: o.location.x = fx
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs))
cycles(48); Sc = bpy.context.scene; W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.45
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .25; e[0].color = (*lin('#7fb0d8'), 1); e[1].position = .75; e[1].color = (*lin('#f2f7ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-7, 13, 20), '#fff0d0', 3.4); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), 256); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), 256)
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB')); me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'page'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
