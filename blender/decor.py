# Les constructions de Brumebourg, façade vers +z, posées au sol. Tout est original.
from atelier import *

S1, S2, S3 = '#c9c0d8', '#a9a0c4', '#e2dae6'   # pierres claires, sombres, d'angle
MAUVE, POUTRE, FER, LAITON, AMBRE = '#cdb2d8', '#8b6a5c', '#2c2b45', '#d99a3c', '#ffb54a'

def lanterne(A, p, s=1, power=26):
    with A.at(p, 0, s):
        A.lathe('metal', [(.0005, .46), (.03, .44), (.05, .36), (.1, .33), (.24, .2), (.26, .17), (.2, .16), (.0005, .16)], 6, tint=FER, jit=0); A.lathe('metal', [(.0005, -.24), (.08, -.24), (.17, -.18), (.18, -.13), (.0005, -.13)], 6, tint=FER, jit=0)
        A.lathe('lumiere', [(.0005, -.13), (.12, -.13), (.16, .16), (.0005, .16)], 6, tint='#ffb347', jit=0)
        for i in range(6): a = i / 6 * TAU; A.tube('metal', [(math.sin(a) * .15, -.15, math.cos(a) * .15), (math.sin(a) * .2, .17, math.cos(a) * .2)], .016, 5, 1, FER)
        A.tube('metal', [(-.05, .45, 0), (-.05, .55, 0), (.05, .55, 0), (.05, .45, 0)], .015, 5, 3, FER)
    A.light((p[0], p[1], p[2]), power * s, r=.16 * s)

def arc(w, h, n=10): # contour d'une baie en plein cintre, base en y=0
    return [(-w / 2, 0), (w / 2, 0)] + [(math.cos(i / n * PI) * w / 2, h + math.sin(i / n * PI) * w / 2) for i in range(n + 1)]
def fenetre(A, p, ry=0, w=1, h=1.5, rond=True, jamb='#e2dae6', croix=(1, 3), appui=True, volets=None, bal=False, power=0):
    """fenêtre lumineuse : vitrage en retrait, petits bois, encadrement de pierres taillées, appui mouluré"""
    with A.at(p, ry):
        n = 14; H = h + (w / 2 if rond else 0); g = lin('#ff8420'); y2 = lin('#ffc65a')
        sh = arc(w, h, n) if rond else [(-w / 2, 0), (w / 2, 0), (w / 2, h), (-w / 2, h)]; c = (0, H * .42); V = [(c[0], c[1], .02)] + [(x, y, .02) for x, y in sh]; col = np.array([y2 * 1.15] + [g * .85] * len(sh)); A.add('lumiere', V, [[0, i + 1, (i + 1) % len(sh) + 1] for i in range(len(sh))], col, jit=0)
        for i in range(1, croix[0] + 1): x = -w / 2 + w * i / (croix[0] + 1); top = h + (math.sqrt(max(0, (w / 2) ** 2 - x * x)) if rond else 0); A.box('uni', .055, top, .07, (x, top / 2, .06), tint='#4a3338', seg=1, b=.015)
        for j in range(1, croix[1] + 1): A.box('uni', w, .05, .065, (0, H * j / (croix[1] + 1) * (.98 if rond else 1), .06), tint='#4a3338', seg=1, b=.015)
        A.box('uni', .09, h, .1, (-w / 2 + .03, h / 2, .07), tint='#5a3d40', seg=1, b=.02); A.box('uni', .09, h, .1, (w / 2 - .03, h / 2, .07), tint='#5a3d40', seg=1, b=.02)
        k = max(2, round(h / .42)); D = .3
        for x in (-1, 1):
            for i in range(k): e = .1 if i % 2 else 0; A.box('roche', .26 + e, h / k - .02, D, (x * (w / 2 + .12 + e / 2), (i + .5) * h / k, .1), b=.045, tint=jamb, jit=.1, warp=.02)
        if rond:
            m = max(5, round(PI * (w / 2 + .15) / .36)) | 1
            for i in range(m): a = (i + .5) / m * PI; key = i == m // 2; R = w / 2 + (.19 if key else .13); A.box('roche', .38 if key else .27, PI * R / m - .015, D + (.14 if key else 0), (math.cos(a) * R, h + math.sin(a) * R, .1), (0, 0, a), b=.045, tint=jamb, jit=.1)
        else: A.box('roche', w + .7, .27, D + .06, (0, h + .13, .1), b=.05, tint=jamb)
        if appui: A.box('roche', w + .72, .17, .52, (0, -.09, .17), b=.05, tint=jamb); [A.box('roche', .16, .2, .3, (x * w * .38, -.25, .1), b=.05, tint=S2) for x in (-1, 1)]
        if volets:
            for x in (-1, 1):
                with A.at((x * (w / 2 + .3), h / 2, .24), -x * .35):
                    for i in range(3): A.box('bois', w * .5 / 3 - .01, h * 1.02, .06, (x * (w * .25) + (i - 1) * w * .5 / 3, 0, 0), b=.02, tint=volets, seg=1)
                    for y in (-.32, .32): A.box('bois', w * .5, .1, .05, (x * w * .25, y * h, .05), b=.02, tint=volets, seg=1)
        if power: A.light((0, H * .5, .7), power, r=.35)

def pan(A, a, b, c, d, ep=.16, tint='#ffffff', creux=.0, rang=.32, mousse=True):
    """pan de toit en rangs de tuiles superposés. a,b : bas gauche et droite ; c,d : haut droite et gauche ; creux : galbe"""
    a, b, c, d = (np.array(x, float) for x in (a, b, c, d)); L = np.linalg.norm((a + b) / 2 - (c + d) / 2); n = np.cross(b - a, d - a); n /= np.linalg.norm(n); R = max(3, round(L / rang)); W = max(np.linalg.norm(b - a), np.linalg.norm(c - d)); nu = max(2, round(W / .45)); k = UV['tuiles']; o = A.r.integers(0, 9, 2) / 9.
    pt = lambda u, v: (a + (b - a) * u) * (1 - v) + (d + (c - d) * u) * v + n * (-creux * math.sin(v * PI) - .05 * math.sin(u * PI) * W / 8 + .018 * bruit(u * W * .8, v * L * .8, W))
    V = []; F = []; U = []
    for r in range(R):
        i0 = len(V)
        for lv, up in ((0, 0), (0, 1), (1, 0)): # chant, bord bas relevé, haut rentré
            for i in range(nu + 1): v = (r + lv) / R; q = pt(i / nu, v); w = np.linalg.norm((a + (b - a) * i / nu) * (1 - v) + (d + (c - d) * i / nu) * v - (a * (1 - v) + d * v)); V.append(q + n * (.075 * up * (1 + .5 * bruit(i * .9, r * 3.1)))); U.append((w / k + o[0], (r + (.02 if lv == 0 else 1)) / 9 + o[1]))
        s = nu + 1
        for i in range(nu): F += [[i0 + i, i0 + i + 1, i0 + s + i + 1, i0 + s + i], [i0 + s + i, i0 + s + i + 1, i0 + 2 * s + i + 1, i0 + 2 * s + i]]
    U = np.array(U); A.add('tuiles', V, F, tint, [U[q] for q in F], jit=.03)
    m = 8; w0 = lambda u, v: pt(u, v) - n * .02; w1 = lambda u, v: pt(u, v) - n * ep # sous-face et chants suivent le galbe
    A.grid('bois', w1, nu, m, POUTRE, flip=True); [A.grid('bois', lambda u, v, x=x: w0(x, v) * (1 - u) + w1(x, v) * u, 1, m, POUTRE, flip=x == 1) for x in (0, 1)]; A.grid('bois', lambda u, v: w1(u, 0) * (1 - v) + w0(u, 0) * v, nu, 1, POUTRE)
def faitage(A, p, q, r=.16, tint='#7f7fae'):
    p, q = Vector(p), Vector(q); L = (q - p).length; n = max(2, round(L / .5)); d = (q - p).normalized(); e = d.to_track_quat('Y', 'Z')
    for i in range(n):
        c = p.lerp(q, (i + .5) / n); m = A.M; A.M = A.M @ Matrix.Translation(c) @ e.to_matrix().to_4x4(); A.lathe('uni', [(.0005, -L / n * .52), (r * .9, -L / n * .52), (r * 1.15, -L / n * .5), (r * 1.18, -L / n * .36), (r * .92, L / n * .5), (.0005, L / n * .5)], 10, tint=tint, jit=.14); A.M = m
def pignon(A, w, d, h, y, z=0, over=.5, avant=.45, rive=POUTRE, tint='#ffffff', galbe=.12, bas=.45):
    """toit à deux pans, faîtage selon z, avec planches de rive sculptées"""
    W = w / 2 + over; y0 = y - over * h / (w / 2) * .8; f, b = z + d / 2 + avant, z - d / 2 - avant; top = y + h
    pan(A, (W, y0, f), (W, y0, b), (0, top, b), (0, top, f), creux=galbe, tint=tint); pan(A, (-W, y0, b), (-W, y0, f), (0, top, f), (0, top, b), creux=galbe, tint=tint); faitage(A, (0, top + .05, b), (0, top + .05, f))
    for s in (-1, 1):
        for zz in (f + .03, b - .03):
            L = math.hypot(W, top - y0); a = math.atan2(top - y0, W); A.box('bois', L + .1, .26, .13, (s * W / 2, (y0 + top) / 2 - .16, zz), (0, 0, -s * a), tint=rive, b=.04); A.box('bois', L * .96, .1, .1, (s * W / 2, (y0 + top) / 2 + .0, zz + (.05 if zz > z else -.05)), (0, 0, -s * a), tint='#b08a74', b=.03)
def epi(A, p, h=1.2):
    A.lathe('metal', [(.0005, 0), (.16, 0), (.18, .06), (.07, .14), (.05, .3), (.13, .4), (.14, .48), (.05, .58), (.03, .8), (.0005, 1.1)], 12, p, LAITON, sub=3, s=h)
def cheminee(A, p, h=2.6, w=.85):
    with A.at(p):
        A.box('mur', w, h, w, (0, h / 2, 0), b=.05, uvs=1.7, ao=(0, .5, .7)); A.box('roche', w + .26, .18, w + .26, (0, h - .28, 0), tint=S1, b=.05); A.box('roche', w + .38, .2, w + .38, (0, h, 0), tint=S3, b=.06)
        for x in (-.2, .2): A.lathe('uni', [(.0005, 0), (.15, 0), (.12, .3), (.16, .34), (.16, .42), (.1, .42), (.09, .2), (.0005, .2)], 12, (x, h + .1, 0), '#c0664a', jit=.12)
def paroi(A, mat, w, h, p=(0, 0, 0), ry=0, tint='#ffffff', pas=.4, pig=0, ao=None):
    """mur plein, maillé finement pour que la lumière s'y dessine ; pig = hauteur du pignon"""
    nu, nv = max(2, round(w / pas)), max(2, round((h + pig) / pas)); top = lambda u: h + pig * (1 - abs(u * 2 - 1)); t = lin(tint)
    if pig and nu % 2: nu += 1
    with A.at(p, ry): A.grid(mat, lambda u, v: ((u - .5) * w, v * top(u), .012 * bruit(u * w * .7, v * h * .7, w)), nu, nv, uvs=(w, h + pig), jit=.02, col=(lambda u, v: t * (mix(ao, 1, ss(0, 1.4, v * top(u))) if ao else 1)))
def bloc(A, mat, w, h, d, p, tint='#ffffff', ao=.6, pig=0, back=False):
    x, y, z = p; paroi(A, mat, w, h, (x, y, z + d / 2), 0, tint, pig=pig, ao=ao); [paroi(A, mat, d, h, (x + s * w / 2, y, z), s * PI / 2, tint, ao=ao) for s in (-1, 1)]
    if back: paroi(A, mat, w, h, (x, y, z - d / 2), PI, tint, pig=pig)
def chaines(A, x, z, y0, y1, sx, dz=.34, tint=S3): # chaînage d'angle
    n = round((y1 - y0) / .5)
    for i in range(n): L = .85 if i % 2 else .52; A.box('roche', L, (y1 - y0) / n - .025, .36, (x - sx * (L / 2 - .1), y0 + (i + .5) * (y1 - y0) / n, z), b=.055, tint=tint, jit=.12, warp=.012); A.box('roche', .36, (y1 - y0) / n - .025, 1.35 - L, (x - sx * .08, y0 + (i + .5) * (y1 - y0) / n, z - .55 + L * .3), b=.055, tint=tint, jit=.12)
def corniche(A, w, d, p, h=.3, corb=True):
    x, y, z = p; A.box('roche', w + .3, h * .5, d + .3, (x, y, z), tint=S2, b=.04); A.box('roche', w + .55, h * .55, d + .55, (x, y + h * .45, z), tint=S3, b=.06)
    if corb:
        for i in range(n := round(w / .75)): A.box('roche', .2, .3, .3, (x - w / 2 + (i + .5) * w / n, y - .22, z + d / 2 + .1), tint=S1, b=.06)
def porte(A, p, w=1.5, h=2.1, tint='#a85a62'):
    with A.at(p):
        n = 5
        for i in range(n): x = -w / 2 + (i + .5) * w / n; top = h + math.sqrt(max(0, (w / 2) ** 2 - x * x)); A.box('bois', w / n - .015, top, .1, (x, top / 2, .02), b=.025, tint=tint, jit=.14)
        for y in (.5, 1.75):
            A.box('metal', w * .9, .11, .05, (0, y, .09), tint=FER, b=.02); [A.ball('metal', .045, (x * w, y, .13), tint=LAITON, n=8) for x in (-.36, -.12, .12, .36)]
        A.lathe('metal', [(.11, -.02), (.13, 0), (.11, .02), (.09, 0), (.11, -.02)], 14, (w * .28, h * .52, .14), LAITON, r=(PI / 2, 0, 0)); k = 5
        for x in (-1, 1):
            for i in range(k): e = .13 if i % 2 else 0; A.box('roche', .32 + e, h / k - .02, .42, (x * (w / 2 + .15 + e / 2), (i + .5) * h / k, .06), b=.06, tint=S3, jit=.1, warp=.02)
        for i in range(9): a = (i + .5) / 9 * PI; key = i == 4; R = w / 2 + (.26 if key else .18); A.box('roche', .55 if key else .38, PI * R / 9 - .02, .5 if key else .42, (math.cos(a) * R, h + math.sin(a) * R, .06), (0, 0, a), b=.06, tint=S3, jit=.1)
def lierre(A, fn, nrm, n, size=.2): # fn(u,v)-> point sur le mur, densité décroissante vers le haut
    P = []; N = []
    for _ in range(n): u, v = A.r.random(2); P.append(np.array(fn(u, v)) + np.array(nrm) * A.r.uniform(.02, .16)); N.append(np.array(nrm) + A.r.normal(0, .45, 3))
    A.leaves(P, N, size, ['#3f7a4e', '#54925a', '#6fa85f', '#356a55', '#8a5a78'])

def manoir(A):
    W, D, H = 14, 6.4, 6.9; F = D / 2
    A.box('mur', W + .7, 1.2, D + .7, (0, .4, 0), b=.1, tint=S2); bloc(A, 'mur', W, 3.5, D, (0, .8, 0), S1); corniche(A, W, D, (0, 4.25, 0)); bloc(A, 'platre', W, H - 3.6, D, (0, 4.5, 0), MAUVE, .85); corniche(A, W + .1, D + .1, (0, H + .85, 0), .36)
    for s in (-1, 1): chaines(A, s * W / 2, F + .02, 1, H + .7, s)
    # Colombages de l'étage
    for x in (-6, -3.65, -1.25, 1.25, 3.65): A.box('bois', .24, H - 3.9, .2, (x, 4.5 + (H - 3.7) / 2, F + .04), tint=POUTRE, b=.04, warp=.01)
    for x0, x1 in ((-6, -3.65), (1.25, 3.65), (-3.65, -1.25)):
        for y in (4.72, 7.45): A.box('bois', x1 - x0, .22, .18, ((x0 + x1) / 2, y, F + .04), tint=POUTRE, b=.04)
    # Grand toit à quatre pans, terrasse sommitale à crête de fer
    X, Z, y0, xt, zt, yt = W / 2 + .95, F + .95, H + .62, W / 2 - 2.7, .55, H + 5.0
    P = [(-X, y0, Z), (X, y0, Z), (X, y0, -Z), (-X, y0, -Z)]; Q = [(-xt, yt, zt), (xt, yt, zt), (xt, yt, -zt), (-xt, yt, -zt)]
    for i in range(4): j = (i + 1) % 4; pan(A, P[i], P[j], Q[j], Q[i], creux=.5); faitage(A, np.array(P[i]) + (0, .1, 0) - np.array([0, 0, 0]), np.array(Q[i]) + (0, .1, 0), .14) if 0 else None
    for i in range(4): # arêtiers galbés
        a, b = np.array(P[i], float), np.array(Q[i], float); pts = [a + (b - a) * t + np.array([-np.sign(a[0]) * .30, -.32, -np.sign(a[2]) * .30]) * math.sin(t * PI) * 1.0 + (0, .1, 0) for t in np.linspace(0, 1, 7)]; [faitage(A, pts[k], pts[k + 1], .13) for k in range(6)]
    A.box('metal', xt * 2 + .3, .16, zt * 2 + .3, (0, yt + .05, 0), tint='#4b7f7c', b=.05)
    for i in range(25): x = -xt + i * xt / 12; b = i % 6 == 0; A.lathe('metal', [(.0005, 0), (.05, 0), (.03, .3), (.075, .38), (.02, .5), (.0005, .7)], 6, (x, yt + .12, zt), FER, s=1.5 if b else 1)
    A.tube('metal', [(-xt, yt + .4, zt), (xt, yt + .4, zt)], .03, 5, 1, FER); [epi(A, (s * xt, yt + .1, 0), 1.7) for s in (-1, 1)]
    for x in (-4.85, -2.45, 2.45): fenetre(A, (x, 1.75, F), 0, 1.05, 1.35, croix=(1, 3), power=26); fenetre(A, (x, 5.15, F), 0, 1.05, 1.5, False, croix=(1, 2), power=10)
    # Balcon au-dessus du porche
    fenetre(A, (0, 4.85, F), 0, 1.5, 1.65, croix=(2, 3), appui=False, power=16)
    for x in (-3.55, 1.6, 4.5): # lucarnes
        with A.at((x, H + 1.35, F - .15)):
            bloc(A, 'platre', 1.5, 1.25, 1.9, (0, 0, -.7), MAUVE, None, pig=.95); pignon(A, 1.5, 1.9, 1.2, 1.2, -.7, .32, .28, galbe=.05); fenetre(A, (0, .18, .26), 0, .72, .75, croix=(1, 2), power=6); epi(A, (0, 2.4, .5), .75)
            for s in (-1, 1): A.box('bois', .16, 1.3, .16, (s * .72, .62, .28), tint=POUTRE, b=.03)
    cheminee(A, (-5.6, H + 1.4, -.9), 4.3); cheminee(A, (3.2, H + 2, -1.7), 4.2, 1)
    # Porche
    with A.at((0, 0, F + 1.15)):
        for i in range(5): A.box('roche', 4.6 - i * .3, .25, 2.9 - i * .42, (0, .06 + i * .2, .35 - i * .21), tint=S3 if i % 2 else S1, b=.06, uvs=.8)
        for s in (-1, 1):
            A.lathe('roche', [(.0005, 0), (.42, 0), (.42, .12), (.34, .16), (.36, .26), (.26, .34), (.24, 1.3), (.21, 2.3), (.28, 2.4), (.25, 2.46), (.38, 2.66), (.4, 2.8), (.0005, 2.8)], 18, (s * 1.5, .95, .7), S3); lanterne(A, (s * 1.5, 2.85, 1.32), 1.25, 42); A.tube('metal', [(s * 1.5, 3.3, .9), (s * 1.5, 3.65, 1.15), (s * 1.5, 3.5, 1.32)], .035, 6, 4, FER)
            A.lathe('roche', [(.0005, 0), (.32, 0), (.4, .1), (.24, .2), (.5, .5), (.56, .66), (.48, .7), (.0005, .66)], 16, (s * 2.55, .1, 1.1), S1); P2 = []; [P2.append(v / np.linalg.norm(v)) for v in A.r.normal(size=(240, 3))]; A.leaves([np.array((s * 2.55, 1.2, 1.1)) + v * .52 for v in P2], P2, .2, ['#4f8f58', '#3f7a52', '#74aa62'])
        A.box('roche', 4.3, .42, 2.5, (0, 3.92, -.1), tint=S1, b=.07); A.box('roche', 4.6, .16, 2.75, (0, 4.17, -.1), tint=S3, b=.05)
        for i in range(13): x = -2.1 + i * .35; A.lathe('roche', [(.0005, 0), (.09, 0), (.05, .1), (.1, .25), (.05, .42), (.09, .5), (.0005, .5)], 10, (x, 4.24, 1.05), S3)
        for s in (-1, 1): [A.lathe('roche', [(.0005, 0), (.09, 0), (.05, .1), (.1, .25), (.05, .42), (.09, .5), (.0005, .5)], 10, (s * 2.1, 4.24, 1.05 - i * .35), S3) for i in range(1, 6)]
        A.box('roche', 4.5, .13, .3, (0, 4.8, 1.05), tint=S3, b=.05); [A.box('roche', .3, .13, 2.1, (s * 2.1, 4.8, .1), tint=S3, b=.05) for s in (-1, 1)]; [A.box('roche', .36, .8, .36, (s * 2.1, 4.6, 1.05), tint=S1, b=.05) for s in (-1, 1)]; [A.ball('roche', .2, (s * 2.1, 5.16, 1.05), tint=S3) for s in (-1, 1)]
        # comète de laiton au fronton
        A.ball('metal', .24, (.35, 3.95, 1.24), (1, 1, .6), tint='#f0b64a'); [A.lathe('metal', [(.0005, -.75), (.03, -.6), (.1, 0), (.0005, .05)], 8, (-.05 - i * .02, 3.95 + (i - 1) * .13, 1.22), '#f0b64a', r=(0, 0, -1.57 + (i - 1) * .14)) for i in range(3)]
    porte(A, (0, 1.0, F + .02), 1.6, 1.75)
    # Aile du planétarium : grand vitrail à comète
    with A.at((W / 2 + .75, 0, 1.5)):
        w, d, h = 5.8, 7.6, 5.4; f = d / 2; A.box('mur', w + .7, 1.2, d + .7, (0, .4, 0), b=.1, tint=S2); bloc(A, 'mur', w, h, d, (0, .8, 0), S1, pig=4.1); pignon(A, w, d, 4.5, h + .75, 0, .7, .5, S2, galbe=.3); epi(A, (0, h + 5.3, f + .3), 1.5)
        for s in (-1, 1):
            for k in (0, 1): A.box('mur', .85 - k * .2, 2.6 - k * .2, .95 - k * .35, (s * (w / 2 - .1), 1.5 + k * 2.2, f + .35 - k * .16), b=.08, tint=S1, uvs=1.4); A.box('roche', .98 - k * .2, .24, 1.05 - k * .35, (s * (w / 2 - .1), 2.88 + k * 2.1, f + .35 - k * .16), (.35, 0, 0), b=.06, tint=S3)
        vitrail(A, (0, 1.85, f + .03), 3.1, 2.3); fenetre(A, (0, 7.1, f), 0, .75, .7, croix=(1, 1), power=6); A.light((0, 3.4, f + 1.6), 90, '#ffc070', .8)
        for z in (-1.7, .4): fenetre(A, (w / 2, 2.2, z), PI / 2, .95, 2, power=20)
        lierre(A, lambda u, v: (-w / 2 + .3 + u * 1.1, .7 + v * v * 4.2, f + .02), (0, 0, 1), 330)
    # Tour de l'observatoire
    with A.at((-W / 2 - 1.2, 0, 1.3)):
        A.lathe('mur', [(3.35, -.2), (3.3, .4), (3.05, 1.6), (2.88, 2.6)] , 36, tint=S1, sub=2); A.lathe('mur', [(2.75, 2.7)] + [(2.75 - i * .02, 2.7 + i * .55) for i in range(1, 17)], 40, tint=S1)
        for y, r in ((2.6, 2.95), (6.9, 2.78), (11.35, 2.95)): A.lathe('roche', [(r - .4, -.2), (r - .05, -.2), (r + .02, -.1), (r + .12, 0), (r + .12, .14), (r, .22), (r - .4, .22)], 36, (0, y, 0), S3)
        for i in range(18): a = i / 18 * TAU; A.box('roche', .32, .62, .5, (math.sin(a) * 2.68, 10.85, math.cos(a) * 2.68), (0, a, 0), b=.08, tint=S1)
        for a, y in ((.05, 3.9), (.8, 5.2), (-.7, 8.1), (.45, 8.4), (-.95, 3.9)): fenetre(A, (math.sin(a) * 2.6, y, math.cos(a) * 2.6), a, .82, 1.3, power=15)
        for i in range(24): a = i / 24 * TAU; A.lathe('metal', [(.0005, 0), (.035, 0), (.03, .6), (.0005, .62)], 6, (math.sin(a) * 2.98, 11.55, math.cos(a) * 2.98), LAITON)
        A.lathe('metal', [(2.93, 0), (3.03, 0), (3.03, .08), (2.93, .08), (2.93, 0)], 36, (0, 12.15, 0), LAITON)
        # coupole de cuivre patiné
        A.lathe('uni', [(2.62, 0), (2.66, .3), (2.6, .9), (2.3, 1.75), (1.65, 2.45), (.85, 2.85), (.0005, 2.98)], 40, (0, 11.6, 0), '#4fa08c', sub=4)
        for i in range(12): a = i / 12 * TAU + .13; A.tube('metal', [(math.sin(a) * r, 11.6 + y, math.cos(a) * r) for r, y in ((2.68, .05), (2.7, .4), (2.63, .95), (2.32, 1.8), (1.67, 2.5), (.86, 2.9), (.1, 3.02))], .065, 6, 3, LAITON)
        A.lathe('metal', [(2.6, 0), (2.8, 0), (2.84, .1), (2.8, .2), (2.6, .22)], 40, (0, 11.55, 0), LAITON); epi(A, (0, 14.5, 0), 1.5)
        with A.at((0, 12.2, 0), .5): # fente et lunette
            A.add('lumiere', [(-.5, .1, 2.68), (.5, .1, 2.68), (.45, 1.2, 2.45), (-.45, 1.2, 2.45), (.4, 2.0, 1.75), (-.4, 2.0, 1.75)], [[0, 1, 2, 3], [3, 2, 4, 5]], '#ffb54a', jit=0)
            for s in (-1, 1): A.tube('metal', [(s * .55, 0, 2.72), (s * .5, 1.2, 2.5), (s * .43, 2.05, 1.78)], .08, 6, 4, LAITON)
            with A.at((0, .95, 1.9), 0, 1.15, -.62): A.lathe('metal', [(.0005, -.6), (.3, -.6), (.3, .9), (.36, .95), (.36, 1.1), (.33, 1.15), (.36, 1.9), (.46, 2), (.48, 2.35), (.4, 2.36), (.38, 2.2), (.0005, 2.2)], 22, tint='#dba048', r=(PI / 2, 0, 0)); A.ball('lumiere', .37, (0, 0, 2.22), (1, 1, .25), tint='#7fdcff')
        A.light((1.3, 13, 3.5), 25, '#ffc070', .3); lierre(A, lambda u, v: (math.sin(.2 + u * .9) * 2.95, .3 + v * v * 6, math.cos(.2 + u * .9) * 2.95 - .15 * v), (math.sin(.6), 0, math.cos(.6)), 420)
    lierre(A, lambda u, v: (-W / 2 + .8 + u * 1.2 * (1 - v), .9 + v * 3.2, F + .03), (0, 0, 1), 240)
def vitrail(A, p, w, h):
    """rosace en verre de couleur : ciel, étoiles et comète"""
    with A.at(p):
        R = w / 2; night, deep, gold, ice = (lin(c) for c in ('#5a6fe0', '#8c4fd0', '#ffc04a', '#8fe6ff')); nu, nv = 26, 38; H = h + R; cx, cy = .55, 3.0
        def col(x, y):
            dx, dy = x - cx, y - cy; d = math.hypot(dx, dy); t = (-dx - dy * .9) / 1.345; s = abs(dx * .9 - dy) / 1.345; c = night * (1 - y / H * .5) + deep * (y / H * .5)
            c = c + lin('#ff8f3c') * .9 * ss(1.4, 0, y)
            if t > 0: k = ss(.55 * (1 - t / 3.2) + .05, 0, s) * ss(3.2, .2, t); c = c * (1 - k) + ice * 1.5 * k
            k = ss(.62, .4, d); return c * (1 - k) + gold * 2.1 * k
        V = []; C = []; I = {}
        cells = []
        for j in range(nv):
            for i in range(nu):
                x0, x1 = -R + w * i / nu, -R + w * (i + 1) / nu; y0, y1 = H * j / nv, H * (j + 1) / nv; xm, ym = (x0 + x1) / 2, (y0 + y1) / 2
                if ym > h and math.hypot(xm, ym - h) > R: continue
                b = len(V); q = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]; k = A.r.uniform(.8, 1.2)
                for x, y in q:
                    if y > h: e = math.hypot(x, y - h); x, y = (x, y) if e <= R else (x * R / e, h + (y - h) * R / e)
                    V.append((x, y, 0)); C.append(col(xm, ym) * k)
                cells.append([b, b + 1, b + 2, b + 3])
        A.add('lumiere', V, cells, np.array(C) * .75, jit=0); L = '#3a3048'
        for x in (-R / 3, R / 3): A.box('roche', .13, h + math.sqrt(R * R - x * x), .2, (x, (h + math.sqrt(R * R - x * x)) / 2, .06), tint=S2, b=.04)
        for y in (h * .5, h): A.box('roche', w, .12, .18, (0, y, .06), tint=S2, b=.04)
        for r in (.62, 1.1): A.tube('metal', [(cx + math.cos(a) * r, cy + math.sin(a) * r, .05) for a in np.linspace(0, TAU, 25) if math.hypot(cx + math.cos(a) * r, max(0, cy + math.sin(a) * r - h)) < R], .025, 5, 1, L, cap=False)
        for i in range(1, 9): A.box('metal', .025, H * .98 if abs(i - 4.5) < 3 else h, .03, (-R + w * i / 9, H * .49 if abs(i - 4.5) < 3 else h / 2, .02), tint=L, seg=1, b=.005)
        for i in range(1, 11): A.box('metal', w if i * .36 < h else 2 * math.sqrt(max(.05, R * R - (i * .36 - h) ** 2)), .025, .03, (0, i * .36, .02), tint=L, seg=1, b=.005)
        for s in (-1, 1):
            for i in range(6): e = .14 if i % 2 else 0; A.box('roche', .38 + e, h / 6 - .02, .5, (s * (R + .18 + e / 2), (i + .5) * h / 6, .1), b=.06, tint=S3, jit=.1)
        for i in range(15): a = (i + .5) / 15 * PI; k = i == 7; q = R + (.3 if k else .22); A.box('roche', .6 if k else .44, PI * q / 15 - .02, .62 if k else .5, (math.cos(a) * q, h + math.sin(a) * q, .1), (0, 0, a), b=.06, tint=S3, jit=.1)
        A.box('roche', w + 1.1, .24, .72, (0, -.12, .2), b=.07, tint=S3)

def reverbere(A, p, ry=0, power=55):
    with A.at(p, ry):
        A.lathe('roche', [(.0005, 0), (.36, 0), (.38, .1), (.3, .2), (.28, .34), (.0005, .36)], 10, tint=S1); A.lathe('metal', [(.0005, .3), (.2, .3), (.2, .4), (.11, .5), (.13, .62), (.075, .75), (.06, 1.7), (.1, 1.76), (.1, 1.84), (.055, 1.9), (.045, 3.0), (.09, 3.06), (.0005, 3.2)], 10, tint=FER)
        A.tube('metal', [(0, 2.95, 0), (.1, 3.45, 0), (.5, 3.6, 0), (.82, 3.4, 0), (.8, 3.2, 0)], .045, 7, 5, FER); A.tube('metal', [(0, 2.6, 0), (.3, 2.75, 0), (.42, 3.0, 0), (.3, 3.12, 0), (.2, 3.02, 0)], .025, 6, 5, FER); lanterne(A, (.8, 2.7, 0), 1.35, power)
def citrouille(A, p, s=.5, face=False, ry=0):
    with A.at(p, ry, s):
        n = 9; m = 64; q = 22; V = []; C = []; c1, c2 = lin('#f08a2c'), lin('#c4541c')
        for j in range(q + 1):
            t = j / q * PI
            for i in range(m): a = i / m * TAU; g = abs(math.sin(a * n / 2)) ** .55; r = math.sin(t) ** .85 * (.86 + .16 * g) + .0005; V.append((math.sin(a) * r, .62 - .66 * math.cos(t) - .12 * math.exp(-r * 6) * (1 if j > q / 2 else -1), math.cos(a) * r)); C.append(c2 + (c1 - c2) * g)
        A.add('uni', V, [[j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i] for j in range(q) for i in range(m)], np.array(C), jit=.08); A.tube('uni', [(0, 1.1, 0), (.03, 1.35, 0), (.16, 1.62, .04), (.3, 1.68, .05)], [.17, .1, .08, .1], 7, 4, '#6f8a45', wob=.3)
        if face:
            for x in (-1, 1): A.prism('lumiere', [(-.17, -.1), (.17, -.1), (.02, .2)], .14, (x * .36, .78, .9), (-.1, x * .38, 0), tint='#ffc54a', jit=0)
            for i in range(-3, 4): A.box('lumiere', .15, .13 + .07 * (i % 2), .16, (i * .15, .4 + abs(i) * .045, .985 - abs(i) * .035), (0, i * .15, 0), tint='#ffc54a', b=.01, seg=1, jit=0)
    if face: A.light((p[0] + math.sin(ry) * s * 1.5, p[1] + s * .8, p[2] + math.cos(ry) * s * 1.5), 14 * s * 2, '#ff9a3d', .1)
def buisson(A, p, r=.8, cols=('#3f7d52', '#4f9058', '#6aa65e', '#35694f')):
    P = []; N = []; B = [(0, .5, 0, 1)] + [(math.cos(a) * .7, .32 + A.r.random() * .2, math.sin(a) * .6, .62 + A.r.random() * .2) for a in np.linspace(0, TAU, 6)[:-1]]
    for x, y, z, k in B:
        for v in A.r.normal(size=(int(150 * k), 3)):
            v /= np.linalg.norm(v)
            if v[1] > -.5: P.append(np.array((x, y, z)) + v * k * .62); N.append(v)
        A.ball('uni', k * .56 * r, (p[0] + x * r, p[1] + y * r, p[2] + z * r), tint='#24483c', n=10)
    with A.at(p, A.r.random() * 6, r): A.leaves(P, N, .27, cols)
def sapin(A, p, s=1, q=1.0):
    """étages serrés de palmes retombantes, plus claires au bout"""
    R = A.r; V = []; F = []; C = []; a0, a1, a2 = lin('#16403f'), lin('#2f7060'), lin('#74ad84'); H = 8.4; T = int(15 * q); g = R.uniform(.85, 1.12)
    with A.at(p, R.random() * 6, s, R.normal(0, .025), R.normal(0, .025)):
        A.tube('bois', [(0, -.3, 0), (.04, 1.2, 0), (0, H * .8, 0)], [.36, .27, .05], 8, 3, '#a08078', wob=.2)
        for t in range(T):
            u = t / (T - 1); y = 1.0 + u * (H - 1.25); L = (2.5 * (1 - u) ** .9 + .2) * (1.06 if t % 2 else .92); n = max(5, int((25 - 18 * u) * q))
            for i in range(n):
                a = i / n * TAU + t * 1.3 + R.normal(0, .1); l = L * R.uniform(.78, 1.12); dr = l * (.52 + .5 * u) + R.normal(0, .06); w = l * .15 + .075; sh = R.uniform(.78, 1.2) * g; ca, sa = math.cos(a), math.sin(a); b = len(V); K = 7
                for j in range(K + 1):
                    x = j / K; rr = l * x; yy = y + .16 * math.sin(x * 2.6) * l * .5 - dr * x * x + .2 * l * x ** 5; ww = w * (.35 + .65 * math.sin(min(1, x * 1.15 + .1) * PI * .8)) * (1.35 if j % 2 else .62) * (1 - x ** 4 * .92); c = (a0 + (a1 - a0) * min(1, x * 1.35) + (a2 - a1) * max(0, x - .55) * 2.0) * sh
                    for k in (-1, 0, 1): V.append((ca * (rr + (.1 * l if j % 2 and k else 0)) - sa * k * ww, yy - abs(k) * ww * .55, sa * (rr + (.1 * l if j % 2 and k else 0)) + ca * k * ww)); C.append(c * (.72 if k else 1.18))
                F += [[b + j * 3 + k, b + j * 3 + 3 + k, b + j * 3 + 4 + k, b + j * 3 + 1 + k] for j in range(K) for k in (0, 1)]
        A.add('feuille', V, F, np.array(C), jit=.06)
def arbre_mort(A, p, s=1, ry=0):
    R = A.r
    def br(a, d, L, r, k):
        pts = [Vector(a)]; dd = Vector(d).normalized()
        for i in range(4): dd = (dd + Vector((R.normal(0, .28), R.normal(.07, .2), R.normal(0, .28)))).normalized(); pts.append(pts[-1] + dd * L / 4)
        A.tube('bois', [tuple(q) for q in pts], [r, r * .8, r * .62, r * .46, r * (.3 if k else .06)], 12 if r > .2 else 7, 4, '#a78fa6', wob=.35)
        if k:
            for i in range(4 if k > 1 else 3): a2 = i * 2.2 + R.random(); q = pts[2 + i % 3]; br(q, Vector((math.cos(a2), .55 + R.random() * .5, math.sin(a2))), L * .68, r * .45, k - 1)
    with A.at(p, ry, s):
        br((0, -.1, 0), (.12, 1, .04), 3.1, .42, 2)
        for i in range(6): a = i / 6 * TAU + .3; A.tube('bois', [(math.cos(a) * .15, .75, math.sin(a) * .15), (math.cos(a) * .42, .26, math.sin(a) * .42), (math.cos(a + .2) * .95, .0, math.sin(a + .2) * .95), (math.cos(a + .3) * 1.3, -.12, math.sin(a + .3) * 1.3)], [.24, .2, .11, .03], 7, 4, '#a78fa6', wob=.3)
def rocher(A, p, r=.7):
    """bloc arrondi par le temps, mousse au sommet"""
    n, m = 28, 16; o = A.r.random(3) * 50; sc = A.r.uniform(.8, 1.2, 3) * (1.15, .72, 1); V = []; C = []; pl = [np.append(v / np.linalg.norm(v), A.r.uniform(.68, .92)) for v in A.r.normal(size=(9, 3))]; g, mo = lin('#b9b0cc'), lin('#6f9a66')
    for j in range(m + 1):
        for i in range(n):
            t, a = j / m * PI, i / n * TAU; d = np.array((math.sin(t) * math.sin(a), -math.cos(t), math.sin(t) * math.cos(a))); q = 1.0
            for P in pl: c = d @ P[:3]; q = min(q, P[3] / c) if c > .3 else q
            q += .06 * bruit(*(d * 2.2 + o)); V.append(d * q * sc * r + (0, .3 * r, 0)); C.append(g + (mo - g) * ss(.35, .8, d[1] + .3 * bruit(*(d * 3 + o))))
    with A.at(p, A.r.random() * 6): A.add('roche', V, [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(m) for i in range(n)], np.array(C))
def touffe(A, p, s=1, n=9):
    V = []; F = []; C = []; R = A.r; a0, a1 = lin('#33604a'), lin(['#7fb068', '#94b96a', '#6aa36a'][R.integers(3)])
    for i in range(n):
        a = R.random() * TAU; h = R.uniform(.35, .75); w = .035 + .02 * R.random(); l = R.uniform(.1, .42); x, z = R.normal(0, .1, 2); ca, sa = math.cos(a), math.sin(a); b = len(V)
        for t in (0, .4, .75): ww = w * (1 - t * .6); V += [(x + ca * l * t * t - sa * ww, h * t, z + sa * l * t * t + ca * ww), (x + ca * l * t * t + sa * ww, h * t, z + sa * l * t * t - ca * ww)]; C += [a0 + (a1 - a0) * t] * 2
        V.append((x + ca * l, h * .95, z + sa * l)); C.append(a1 * 1.15); F += [[b, b + 1, b + 3, b + 2], [b + 2, b + 3, b + 5, b + 4], [b + 4, b + 5, b + 6]]
    with A.at(p, 0, s): A.add('feuille', V, F, np.array(C), jit=.12)
def fontaine(A, p):
    with A.at(p):
        for i in range(12): a = (i + .5) / 12 * TAU; A.box('roche', 1.28, .62, .45, (math.sin(a) * 2.25, .3, math.cos(a) * 2.25), (0, a, 0), tint=S1, b=.08, jit=.1); A.box('roche', 1.34, .16, .62, (math.sin(a) * 2.25, .66, math.cos(a) * 2.25), (0, a, 0), tint=S3, b=.06, jit=.1)
        A.lathe('uni', [(.0005, .48), (2.1, .48)], 32, tint='#1c4a6a'); A.lathe('roche', [(.0005, .3), (.7, .3), (.72, .5), (.45, .7), (.28, 1.1), (.34, 1.5), (.62, 1.75), (.66, 1.9), (.0005, 1.92)], 20, tint=S3, sub=2)
        with A.at((0, 3.25, 0)):
            for r, rx, rz in ((1.3, .3, 0), (1.18, 1.3, .3), (1.06, .5, 1.2)): A.lathe('metal', [(r - .05, -.05), (r + .05, -.05), (r + .05, .05), (r - .05, .05), (r - .05, -.05)], 48, tint='#e0a648', r=(rx, 0, rz))
            A.tube('metal', [(0, -1.4, 0), (0, 1.55, 0)], .04, 8, 1, LAITON); A.ball('lumiere', .36, tint='#ffcf6a'); A.light((0, 0, .6), 45, '#ffc866', .3)
            for i, c in enumerate(('#6fb0ff', '#ff8860', '#8fe0a0')): a = i * 2.1; A.ball('uni', .14 + .03 * i, (math.cos(a) * 1.2, math.sin(i * 1.4) * .3, math.sin(a) * 1.15), tint=c)
