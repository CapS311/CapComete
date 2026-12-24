# Arène du mini-jeu Chasse aux lucioles : une feuille de nénuphar géante, sur un étang au crépuscule, avec ses grenouilles et son village de champignons. Style pâte à modeler.
# blender -b --factory-startup --python lucioles.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : le dessus de la feuille est à y = 0, l'eau à y = -0.9, la caméra est du côté +z. Places : mêmes valeurs que shared/lucioles.js.
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pluie.py'), encoding='utf8').read().split('\nM = {}\n')[0])
LAIT = '#fff6e6'; LAITON = '#ffc24a'; ENCRE = '#2b2140'; FEUILLE = '#4cc870'; CLAIR = '#8be88c'; ROSEV = '#ff8fc0'; TIGE = '#2fae7c'; EQUIPES = ('#ff7a3d', '#2fb8d8'); EAU = -.9
b = lambda A, r, p, c, s=(1, 1, 1), n=20, rot=(0, 0, 0): A.ball('uni', r, p, s, n, rot, tint=c, jit=0)
bx = lambda A, w, h, d, p, c, r=(0, 0, 0), e=.12, seg=3: A.box('uni', w, h, d, p, r, e, c, seg, 0)
tb = lambda A, pts, r, c, n=14, sub=5: A.tube('uni', pts, r, n, sub, c, jit=0)
lt = lambda A, prof, c, p=(0, 0, 0), n=40, sub=3, r=(0, 0, 0), s=1: A.lathe('uni', prof, n, p, c, r=r, sub=sub, s=s, jit=0)
tore = lambda A, R, r, p, c, k=1.0, n=36, rot=(0, 0, 0), s=1: A.lathe('uni', [(R + math.cos(a) * r, math.sin(a) * r * k) for a in np.linspace(-PI, PI, 11)], n, p, tint=c, r=rot, s=s, jit=0)

def petale(A, L, w, creux, c0, c1, ep=.09, p=(0, 0, 0), ry=0, rx=0):
    """pétale dodu : base en (0, 0, 0), pointe vers le haut, creux tourné vers -z"""
    def f(u, v, k):
        t = v; l = w * math.sin(PI * min(1, .12 + .88 * t) ** .8) ** .8 * (1 if t < .999 else 0); s = 2 * u - 1; e = ep * (1 - s * s) ** .5 * math.sin(PI * min(1, .1 + .9 * t)) ** .5
        return (s * l, t * L, -creux * (t * t) * L * .35 + creux * math.sin(t * PI) * L * .25 - (s * s) * l * .55 + k * e)
    with A.at(p, ry), A.at((0, 0, 0), 0, 1, rx): [A.grid('uni', lambda u, v, k=k: f(u, v, k), 12, 14, col=lambda u, v: mix(lin(c0), lin(c1), ss(.05, .95, v)), flip=k < 0, jit=0) for k in (1, -1)]
def roseau(A, p, h, c=TIGE, penche=.3, r=.08, epi_=True):
    x, y, z = p; q = A.r.uniform(-1, 1) * penche; P = [(x, y, z), (x + q * .3, y + h * .5, z), (x + q, y + h, z)]; tb(A, P, [r, r, r * .8], c, 10, 4)
    if epi_: tb(A, [(x + q * 1.02, y + h * .98, z), (x + q * 1.1, y + h * 1.12, z), (x + q * 1.18, y + h * 1.27, z)], [r * 2.6, r * 3.1, r * 2.4], '#a8633c', 14, 4); b(A, r * 2.35, (x + q * 1.19, y + h * 1.28, z), '#a8633c', n=12); tb(A, [(x + q * 1.19, y + h * 1.28, z), (x + q * 1.26, y + h * 1.42, z)], [r * .6, r * .35], LAITON, 8, 2)
def lame(A, p, h, a, c, w=.3): feuille(A, p, (math.cos(a) * .35, 1, math.sin(a) * .35), h, w, c, .18, K=8)
def lotus(A, p, s, c0, c1, n=8, ouvert=.75):
    with A.at(p, A.r.random() * 6, s):
        for j, (m, o, L) in enumerate(((n, ouvert, 1.0), (n - 2, ouvert * .55, .9), (5, ouvert * .2, .72))): [petale(A, L, .3, .8, c1, c0, .07, (math.sin(a) * .16, .02 + j * .05, math.cos(a) * .16), a, o) for a in (np.arange(m) / m * TAU + j * .4)]
        b(A, .2, (0, .3, 0), LAITON, (1, .8, 1), 14)
def feuille_ronde(A, p, r, ry=0, c=FEUILLE, bord='#ffb3cf'): # petite feuille à l'encoche, bord relevé
    with A.at(p, ry):
        g = lambda u, v: (lambda a, q: (math.sin(a) * r * q, .05 + .13 * ss(.86, 1, q) - .03 * math.cos(q * 9), math.cos(a) * r * q))(.2 + u * (TAU - .4), v)
        A.grid('uni', g, 40, 10, col=lambda u, v: mix(lin(c), lin(bord), ss(.86, .97, v)) * (1.12 if abs(math.sin(u * PI * 9)) < .13 else 1), flip=True, jit=0); A.grid('uni', lambda u, v: (lambda t: (t[0] * 1.01, t[1] - .14 * v, t[2] * 1.01))(g(u, 1)), 40, 2, tint=bord, flip=True, jit=0)

M = {}
# ---------- La grande feuille où l'on court ----------
A = M['feuille'] = Atelier(501); NV = 22; R0 = 10.05
def sol(u, v):
    a = u * TAU; r = R0 * v ** .85; n = abs(math.sin(a * NV / 2)); vein = math.exp(-(n * r / 1.45) ** 2 * 9) * ss(1.2, 2.6, r); cercle = math.exp(-((r - 5.1) / .1) ** 2)
    return a, r, max(vein, 0), cercle
A.grid('uni', lambda u, v: (lambda a, r, k, q: (math.sin(a) * r, -.05 + .05 * k, math.cos(a) * r))(*sol(u, v)), 22 * 12, 26, col=lambda u, v: (lambda a, r, k, q: mix(mix(mix(lin('#a5ea6a'), lin(FEUILLE), ss(1.5, 5.2, r)), lin('#22a673'), ss(5, 10, r)) * (1.12 if int(a / TAU * NV + .5) % 2 else .92), lin(CLAIR), k * .85))(*sol(u, v)), flip=True, jit=0)
for k in range(NV): # nervures secondaires, en fourche
    a = (k + .5) / NV * TAU
    for s in (-1, 1): tb(A, [(math.sin(a - s * .143 * t0) * r, -.045, math.cos(a - s * .143 * t0) * r) for r, t0 in ((5.4, 1), (7.2, .55), (9.8, .25))], [.05, .06, .03], CLAIR, 8, 5)
def ourlet(u, v): # bord relevé et rond, rose dehors
    a = u * TAU; t = v; R = 10.0 + .055 * math.sin(a * 11); P = ((0, -.05), (.32, .02), (.52, .24), (.6, .5), (.74, .56), (.86, .46), (.82, .1), (.62, -.35), (.1, -.75), (-1.2, -.95)); q = t * (len(P) - 1); i = min(int(q), len(P) - 2); f = q - i; f = f * f * (3 - 2 * f); h = 1 + .12 * math.sin(a * 7 + 1)
    x = mix(P[i][0], P[i + 1][0], f); y = mix(P[i][1], P[i + 1][1], f); y = y * h if y > 0 else y; return (math.sin(a) * (R + x), y, math.cos(a) * (R + x))
A.grid('uni', ourlet, 176, 27, col=lambda u, v: mix(mix(lin('#2fb56d'), lin('#ffc2da'), ss(.12, .36, v)), lin('#e8569a'), ss(.45, .75, v)), flip=True, jit=0)
# Les deux tapis de pétales, devant chaque lanterne
for t, s in ((0, -1), (1, 1)):
    A = M[f'tapis{t}'] = Atelier(505 + t); c = EQUIPES[t]
    with A.at((s * 7.4, 0, 0)):
        lt(A, [(1.62, .0), (1.6, .05), (.0005, .06)], c, n=48, sub=1); tore(A, 1.28, .05, (0, .06, 0), LAIT, .6, 48)
        for i in range(14): a = i / 14 * TAU; b(A, .33, (math.sin(a) * 1.68, .0, math.cos(a) * 1.68), LAIT if i % 2 else c, (.95, .2, 1.25), 16, (0, a, 0))
        A.prism('uni', [(-.5, -.22), (.12, -.22), (.12, -.52), (.8, 0), (.12, .52), (.12, .22), (-.5, .22)] if s > 0 else [(-.8, 0), (-.12, -.52), (-.12, -.22), (.5, -.22), (.5, .22), (-.12, .22), (-.12, .52)], .05, (0, .07, 0), (-PI / 2, 0, 0), tint=LAIT, jit=0)
# ---------- Le lotus du milieu : cœur doré, pétales animés par le jeu ----------
A = M['coeur'] = Atelier(510); lt(A, [(1.35, -.04), (1.3, .1), (1.0, .2), (.75, .24), (.0005, .26)], '#ffc2da', n=48); lt(A, [(.42, .2), (.5, .5), (.62, .74), (.6, .84), (.5, .88), (.0005, .9)], '#ffd23f', n=36); [b(A, .055, (math.sin(i * 2.4) * .12 * math.sqrt(i), .9, math.cos(i * 2.4) * .12 * math.sqrt(i)), '#ff9f2c', n=8) for i in range(15)]
for i in range(22): a = i / 22 * TAU; tb(A, [(math.sin(a) * .55, .3, math.cos(a) * .55), (math.sin(a) * .74, .72, math.cos(a) * .74), (math.sin(a) * .8, .95, math.cos(a) * .8)], .03, '#ffe48a', 7, 3); b(A, .062, (math.sin(a) * .8, .97, math.cos(a) * .8), '#ffb02e', n=8)
A = M['petale'] = Atelier(511); petale(A, 1.6, .5, .75, '#ffffff', '#ff7fb5', .1)
# ---------- Les lanternes des équipes : socle, monture ; le globe de verre est fait en code ----------
for t in (0, 1):
    A = M[f'lanterne{t}'] = Atelier(515 + t); c = EQUIPES[t]; feuille_ronde(A, (0, EAU, 0), 2.5, 1.2 * PI, '#3dbf76'); tb(A, [(0, -1.2, 0), (0, -.3, 0), (0, .5, 0)], [.42, .3, .34], TIGE, 18, 4)
    for i in range(9): a = i / 9 * TAU; petale(A, 1.9, .5, .3, '#fff1d6', c, .12, (math.sin(a) * .5, .3, math.cos(a) * .5), a, 1.12)
    lt(A, [(.3, .3), (.8, .42), (1.0, .62), (.98, .76), (.8, .8), (.0005, .8)], LAITON, n=40, sub=2)
    A = M[f'chapeau{t}'] = Atelier(517 + t); lt(A, [(.0005, -.02), (.95, -.02), (1.02, .06), (.8, .3), (.4, .46), (.3, .6), (.0005, .64)], c, n=40, sub=2); tore(A, .96, .08, (0, .03, 0), LAITON, 1, 40); tore(A, .3, .07, (0, .9, 0), LAITON, 1, 28, (PI / 2, 0, 0)); [b(A, .08, (math.sin(a) * .7, .37, math.cos(a) * .7), LAIT, n=10) for a in np.arange(8) / 8 * TAU]
# ---------- Les grenouilles gourmandes : corps, et tête qui s'ouvre (charnière en (0, .95, -.55)) ----------
for k, (c, v, d) in enumerate((('#ff9a3d', '#ffe9b8', '#e8662a'), ('#b77bff', '#f0dcff', '#8a4fe0'), ('#ff74ad', '#ffe0ea', '#e2478a'), ('#4f9dff', '#d9ecff', '#2d6fe0'))):
    A = M[f'crapaud{k}'] = Atelier(520 + k); b(A, 1.15, (0, .55, -.05), c, (1.12, .78, 1.02), 34); b(A, .98, (0, .48, .32), v, (1, .72, .9), 28)
    lt(A, [(.0005, .0), (.8, .0), (1.02, .1), (1.04, .22), (.9, .26), (.0005, .2)], '#d83a66', (0, .82, .02), 36, 2, s=(1.08, 1, 1.0)); tore(A, 1.0, .1, (0, 1.0, .02), c, .9, 40, s=(1.1, 1, 1.02))
    for s in (-1, 1): b(A, .55, (s * 1.0, .28, -.35), c, (.8, .75, 1.2), 22, (0, s * .3, 0)); tb(A, [(s * .85, .6, .55), (s * 1.12, .25, .85), (s * 1.0, .02, 1.05)], [.24, .2, .17], c, 14, 4); [b(A, .13, (s * 1.0 + math.sin(q) * .24, .0, 1.08 + math.cos(q) * .24), c, (1, .6, 1), 10) for q in (-.8, 0, .8)]; [b(A, .15, (s * 1.25 + math.sin(q) * .3, .0, .2 + math.cos(q) * .3), c, (1, .6, 1), 10) for q in (-.7, 0, .7)]
    A = M[f'tete{k}'] = Atelier(525 + k)  # posée à la charnière
    lt(A, [(1.03, 0), (1.12, .1), (1.06, .34), (.78, .6), (.35, .73), (.0005, .75)], c, (0, .08, .57), 38, 3, s=(1.1, 1, 1.02)); lt(A, [(.0005, .1), (.9, .04), (1.03, .0)], '#ff9ab5', (0, .08, .57), 36, 2, s=(1.1, 1, 1.02))
    for s in (-1, 1):
        b(A, .4, (s * .56, .78, .62), c, n=24); b(A, .31, (s * .58, .85, .8), '#ffffff', (1, 1, .75), 20); b(A, .19, (s * .54, .86, .97), ENCRE, (1, 1.15, .5), 18); b(A, .065, (s * .54 - .06, .94, 1.05), '#ffffff', n=8); b(A, .055, (s * .13, .52, 1.57), d, n=8); b(A, .17, (s * .85, .32, 1.4), '#ff8fa8', (1, .7, .5), 14)
    [b(A, q, p, d, (1, .4, 1), 14) for p, q in (((.05, .82, .35), .2), ((-.42, .7, .0), .16), ((.45, .66, -.02), .19), ((.0, .72, -.12), .12))]
# Spectatrice : claire, le jeu la colore
A = M['rainette'] = Atelier(530); b(A, .5, (0, .36, 0), '#ffffff', (1.1, .8, 1), 24); b(A, .4, (0, .3, .2), '#fff6e0', (1, .75, .8), 18); b(A, .42, (0, .74, .08), '#ffffff', (1.2, .72, 1), 24); tb(A, [(-.3, .7, .45), (0, .62, .53), (.3, .7, .45)], .025, ENCRE, 8, 5)
for s in (-1, 1): b(A, .17, (s * .26, 1.0, .16), '#ffffff', n=16); b(A, .1, (s * .26, 1.02, .28), ENCRE, (1, 1.1, .5), 12); b(A, .035, (s * .26 - .03, 1.06, .33), '#ffffff', n=8); b(A, .24, (s * .46, .2, -.1), '#ffffff', (.7, .8, 1.2), 14); b(A, .12, (s * .32, .05, .42), '#ffffff', (1.2, .5, 1.2), 12); b(A, .08, (s * .38, .68, .4), '#ff9fb0', (1, .7, .5), 10)
# ---------- Lucioles, filet, petites pièces ----------
A = M['luciole'] = Atelier(535) # regard vers +z ; le ventre lumineux est ajouté en code, en (0, -.02, -.2)
b(A, .15, (0, .04, .16), '#5b3f8f', n=18); b(A, .13, (0, .02, 0), '#8a5fd0', (1, .9, 1.1), 16)
for s in (-1, 1): b(A, .055, (s * .07, .09, .27), '#ffffff', n=10); b(A, .032, (s * .068, .095, .315), ENCRE, n=8); tb(A, [(s * .05, .16, .2), (s * .1, .28, .26), (s * .15, .31, .33)], .016, '#5b3f8f', 6, 3); b(A, .032, (s * .15, .31, .33), LAITON, n=8)
A = M['aile'] = Atelier(536); b(A, .16, (.15, 0, -.02), '#eafcff', (1.15, .12, .62), 14)
A = M['couronne'] = Atelier(537); lt(A, [(.11, 0), (.12, .06), (.1, .07)], LAITON, n=20, sub=1); [lt(A, [(.035, 0), (.0005, .11)], LAITON, (math.sin(a) * .11, .05, math.cos(a) * .11), 8, 1) for a in np.arange(5) / 5 * TAU]
for t in (0, 1): # filet à papillons : la main est en (0, 0, 0), le manche monte, l'ouverture regarde +z
    A = M[f'filet{t}'] = Atelier(538 + t); tb(A, [(0, -.22, 0), (0, .4, 0), (0, .98, 0)], .035, '#c98a4e', 10, 2); b(A, .055, (0, -.22, 0), LAITON, n=10); tore(A, .36, .04, (0, 1.32, 0), EQUIPES[t], 1, 30, (PI / 2, 0, 0))
    B = lambda a, v: (math.cos(a) * .35 * (1 - v ** 2.2) ** .5, 1.32 + math.sin(a) * .35 * (1 - v ** 2.2) ** .5 - .1 * v, -.62 * v)
    [tb(A, [B(a, v) for v in (0, .35, .7, .97)], .014, LAIT, 6, 3) for a in np.arange(12) / 12 * TAU]; [tb(A, [B(a, v) for a in np.linspace(0, TAU, 13)], .014, LAIT, 6, 2) for v in (.3, .6, .84)]
A = M['eclat'] = Atelier(540); b(A, .5, (0, 0, 0), '#ffffff', n=10)
A = M['etoile'] = Atelier(541); A.grid('uni', lambda u, v: (lambda a, t: (math.sin(a) * math.sin(t) * .24 * (.74 + .26 * math.cos(5 * a)), math.cos(a) * math.sin(t) * .24 * (.74 + .26 * math.cos(5 * a)), -math.cos(t) * .11))(u * TAU, .001 + v * (PI - .002)), 40, 10, tint='#fff0a0', flip=True, jit=0)
A = M['libellule'] = Atelier(542); tb(A, [(0, 0, .3), (0, .02, -.2), (0, .0, -1.1)], [.12, .1, .05], '#ff6f61', 12, 5); b(A, .16, (0, .02, .36), '#ff6f61', n=14); [b(A, .1, (s * .1, .07, .44), ENCRE, n=12) for s in (-1, 1)]
A = M['aile2'] = Atelier(543); [b(A, .5, (.55, 0, z), '#e2fbff', (1.1, .05, .26), 16, (0, q, 0)) for z, q in ((.16, -.2), (-.1, .2))]
# ---------- L'étang : feuilles, lotus, roseaux ----------
A = M['nenu'] = Atelier(550); feuille_ronde(A, (0, 0, 0), 1.5)
A = M['lotus'] = Atelier(551); lotus(A, (0, 0, 0), 1.3, '#ff7fb5', '#ffe6f0')
A = M['lotus2'] = Atelier(552); lotus(A, (0, 0, 0), 1.3, '#ffd76a', '#fffbe6', 8, .6)
A = M['joncs'] = Atelier(553); [roseau(A, (A.r.uniform(-1.3, 1.3), -.4, A.r.uniform(-.7, .7)), A.r.uniform(2.6, 4.6)) for _ in range(7)]; [lame(A, (A.r.uniform(-1.5, 1.5), -.3, A.r.uniform(-.8, .8)), A.r.uniform(2.2, 4.2), A.r.uniform(0, 6), ('#63dc92', '#8af0a0', '#4fd08c')[i % 3]) for i in range(11)]
# ---------- La rive du fond : collines de mousse, village de champignons, grand saule ----------
def vitre(A, r, p, a):
    with A.at(p, a): A.ball('lumiere', r * .12, (0, 0, 0), (1, 1.15, .5), 18, tint='#ffd97a', jit=0); tore(A, r * .13, .06, (0, 0, 0), LAITON, 1, 24, (PI / 2, 0, 0))
def champi(A, p, h, r, c, pied='#fff1de', points='#fff6e6', ry=0, maison=False, seuil='#ff7a3d'):
    with A.at(p, ry):
        lt(A, [(r * .5, -.5), (r * .52, 0), (r * .4, h * .35), (r * .34, h * .75), (r * .4, h * 1.02)], pied, n=36)
        prof = [(r * .34, h * .98), (r * .8, h * .9), (r * 1.02, h * .93), (r * 1.06, h * 1.02), (r * .95, h + r * .32), (r * .66, h + r * .58), (r * .3, h + r * .7), (.0005, h + r * .72)]; lt(A, prof, c, n=52); g = lambda t: tuple(np.interp(t, np.linspace(0, 1, 8), [q[i] for q in prof]) for i in (0, 1))
        for i in range(13): t = (.62, .74, .87)[i % 3]; a = i * 2.4; x, y = g(t); b(A, r * (.14, .1, .12)[i % 3], (math.sin(a) * x, y - .02 * r, math.cos(a) * x), points, (1, .5, 1), 14, (0, 0, 0))
        for i in range(18): a = i / 18 * TAU; tb(A, [(math.sin(a) * r * .36, h * .99, math.cos(a) * r * .36), (math.sin(a) * r * .9, h * .915, math.cos(a) * r * .9)], .035 * r, '#ffe0c0', 6, 2)
        if maison:
            z = r * .5; bx(A, r * .36, h * .36, .3, (0, h * .17, z - .06), seuil, e=.12); tb(A, [(-r * .2, 0, z + .05), (-r * .2, h * .3, z + .02), (0, h * .41, z), (r * .2, h * .3, z + .02), (r * .2, 0, z + .05)], .1, LAITON, 10, 5)
            for s in (-1, 1): a = s * .95; q = r * .4; vitre(A, r, (math.sin(a) * q, h * .45, math.cos(a) * q + .06), a)
            A.ball('lumiere', r * .11, (0, h * .66, r * .37), (1, 1, .5), 18, tint='#ffd97a', jit=0); tb(A, [(r * .45, h + r * .35, 0), (r * .5, h + r * .75, 0), (r * .5, h + r * .95, 0)], [.2, .18, .22], '#c98a5e', 12, 3)
A = M['rive'] = Atelier(560)
def butte(x, z): return max(0, 5.2 * ss(-20, -40, z + .12 * abs(x) * .5) * (1 + .3 * math.sin(x * .16 + 1.2) + .16 * math.sin(x * .37 + z * .1)) + 3 * ss(34, 62, abs(x)) * ss(6, -20, z))
def rive(u, v): x = (2 * u - 1) * 92; z = -17 - 60 * v - 4 * math.sin(x * .13) - .006 * x * x * 0; y = EAU - .5 + butte(x, z) + .5 * ss(0, .06, v); return (x, y, z)
A.grid('uni', rive, 110, 40, col=lambda u, v: mix(mix(lin('#46c98a'), lin('#2fa58a'), ss(.1, .5, v)), lin('#4a7fd0'), ss(.45, 1, v)), flip=False, jit=0)
haut = lambda x, z: EAU + butte(x, z) - .15
for x, z, h, r, c, ry, m, s in ((-13, -27, 4.6, 3.6, '#ff6f61', .35, 1, '#2fb8a8'), (-4.6, -31, 6.4, 4.4, '#ffb52e', .1, 1, '#ff6f61'), (6.6, -28.5, 4.4, 3.4, '#b77bff', -.2, 1, '#ffb52e'), (15.5, -32, 7.2, 4.6, '#ff74ad', -.4, 1, '#4f9dff'), (-23, -31, 6.2, 4.2, '#35c9c0', .5, 1, '#ffb52e')): champi(A, (x, haut(x, z), z), h, r, c, ry=ry, maison=True, seuil=s)
for i in range(16): # petits champignons lumineux dans la mousse
    x = -34 + i * 4.6 + A.r.uniform(-1, 1); z = -21.5 - A.r.uniform(0, 3); champi(A, (x, haut(x, z), z), A.r.uniform(.9, 1.7), A.r.uniform(.7, 1.1), ('#7fe6da', '#ff9fc8', '#ffd76a')[i % 3])
for i in range(34): x = A.r.uniform(-60, 60); z = -A.r.uniform(23, 46); q = A.r.uniform(1.1, 2.3); b(A, q, (x, haut(x, z) + .2, z), ('#3fbf80', '#56d58c', '#34ad8c')[i % 3], (1.25, .8, 1.1), 18)
A = M['saule'] = Atelier(561) # grand saule rond, rideaux de feuilles et lanternes
tb(A, [(0, -1, 0), (.5, 2.5, 0), (-.2, 5.5, .2), (.6, 8.4, 0)], [1.9, 1.15, .95, .7], '#9a6fc0', 22, 7)
for a, L in ((.4, 3.8), (2.4, 4), (4.3, 3.4), (5.5, 3.2)): tb(A, [(.2, 6.6, 0), (math.sin(a) * L * .6, 8.8, math.cos(a) * L * .6), (math.sin(a) * L, 9.8, math.cos(a) * L)], [.55, .4, .25], '#9a6fc0', 12, 4)
for x, y, z, q in ((0, 11, 0, 4.2), (3.6, 9.8, 1, 3.1), (-3.6, 10, .8, 3.2), (.4, 9.9, 3.2, 3), (0, 10, -3, 3)): b(A, q, (x, y, z), '#45c99a', (1.15, .74, 1.1), 28)
for i in range(46):
    a = i / 46 * TAU + A.r.uniform(-.05, .05); R = 5.7 + 1.1 * math.sin(i * 2.7); x, z = math.sin(a) * R, math.cos(a) * R * .95; h = A.r.uniform(3.4, 6.2); tb(A, [(x * .86, 11, z * .86), (x * 1.04, 9.6, z * 1.04), (x * 1.08, 9.4 - h * .5, z * 1.08), (x * 1.06, 9.4 - h, z * 1.06)], [.34, .42, .3, .1], ('#5ddca6', '#3fc593', '#7be8b0')[i % 3], 9, 4)
for a, y, c in ((.5, 4.2, '#ffd76a'), (-.6, 3.6, '#ff9a7a'), (1.5, 3.9, '#ff9fd0'), (-1.6, 4.3, '#9fe8ff'), (0, 5, '#ffe9a0')): x, z = math.sin(a) * 5.2, math.cos(a) * 5.2; tb(A, [(x, 9.4, z), (x, y + .5, z)], .04, LAIT, 6, 1); A.ball('lumiere', .55, (x, y, z), (1, 1.15, 1), 20, tint=c, jit=0); lt(A, [(.0005, 0), (.3, 0), (.24, .16), (.0005, .2)], LAITON, (x, y + .55, z), 16, 1); lt(A, [(.0005, -.12), (.2, -.1), (.26, .02), (.0005, .04)], LAITON, (x, y - .62, z), 16, 1)
# Un escargot qui porte sa lanterne, à traverser l'étang sur sa feuille
A = M['escargot'] = Atelier(562); feuille_ronde(A, (0, 0, 0), 1.9, .4, '#6fdc8a'); tb(A, [(0, .3, -1.2), (0, .32, 0), (0, .5, .9), (0, 1.15, 1.25)], [.12, .4, .36, .3], '#ffd0a0', 18, 5); b(A, .36, (0, 1.25, 1.28), '#ffd0a0', n=20)
b(A, .78, (0, 1.1, -.25), '#ff8a5c', (.72, 1, 1), 28); [tore(A, q, .09, (0, 1.1, -.25), '#ffd9a0', 1, 30, (0, 0, PI / 2), (1, 1, 1)) for q in (.8,)]
for s in (-1, 1): tb(A, [(s * .14, 1.45, 1.35), (s * .22, 1.85, 1.45)], .05, '#ffd0a0', 8, 2); b(A, .13, (s * .22, 1.92, 1.46), '#ffffff', n=12); b(A, .07, (s * .21, 1.93, 1.57), ENCRE, n=10); b(A, .035, (s * .27, 1.1, 1.58), ENCRE, n=8)
tb(A, [(0, 1.8, -.25), (0, 2.6, -.3), (0, 2.75, .3)], .06, LAITON, 8, 4); A.ball('lumiere', .26, (0, 2.35, .32), n=16, tint='#ffe48a', jit=0)

ESSAI = 'essai' in sys.argv; MAT = materials(); objs = []; Sc = cycles(48); N = 24 if ESSAI else 160
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 120, 0, 0); objs.append(o); o.visible_shadow = not o.name.endswith('lumiere')
[setattr(o, 'location', (0, 0, 0)) for o in objs if o.name.startswith(('coeur',))] # le lotus ombre la feuille
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs if len(o.data.vertices) > 7000})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#b4e6e0'), 1); e[1].position = .75; e[1].color = (*lin('#b9c4ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-14, 26, 16), '#ffe0d0', 2.8); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), N); log('cuisson 1'); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), N); log('cuisson 2')
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in ('luciole', 'aile', 'couronne', 'etoile', 'eclat', 'filet0', 'filet1', 'libellule', 'aile2'): c = np.tile(c.mean(0), (len(c), 1)).astype(np.float32)  # elles tournent : lumière égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'lucioles'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
