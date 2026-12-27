"""Le Bois aux lucioles : l'arbre fesses qui pète, trois cabanes perchées reliées par des passerelles, le cercle de champignons, l'ours qui ronfle dans le tronc creux, la source.
Tout sert : le prout géant part de l'arbre fesses, les cabanes guettent le chemin, les lampions le jalonnent."""
from socle import *
import socle
from moulin import tube, poutre, bonhomme, tronc
from quai import anneau
from etang import etoile, lampion, guirlande, LUEURS
O = (0, 0, 0); CHENE = (-26.3, -43.4); CABANES = [(-34.6, -40.2, 4.5, .35), (-16.6, -43.2, 4.7, -.05), (-8.2, -40.4, 4.1, -.35)]; OURS = (-41.4, -9.4); CERCLE = (-42.4, -26.2); SOURCE = (-39.2, -35.6); CLAIRIERE = (-3.6, -35.0)
EC, EC2, MOUSSE, F1, F2, F3 = '#a3663f', '#8a5236', '#7fd662', '#3fae58', '#58c45e', '#8bdc68'
VUES = dict(fesses=((-26.3, 5.6, -30), (-26.3, 3.6, -43), 42), profil=((-19, 5, -34), (-26.3, 3.2, -43), 42), bois=((-20, 16, -17), (-22, 4.5, -40), 42), chene=((-25, 7.5, -29), (-26, 4.2, -43), 42), perchee=((-13, 9, -30), (-13, 4.5, -42), 42), ours=((-35, 6, -1), (-41, 1.2, -10), 42), cercle=((-37, 7.5, -17), (-42, 1, -27), 42), source=((-35, 7, -27), (-39, 1.0, -36.5), 42))
PLACE = [(*CHENE, 4.6), (-26.3, -39.6, 3.8), (-31.6, -38.4, 1.8), (-21.6, -40.8, 1.8), (-34.6, -37.6, 2.2), (-16.6, -40.8, 2.4), (-8.4, -38.4, 2.2), (-37.6, -33.0, 2.2), (-42.6, -29.8, 2.0)] + [(x, z, 3.0) for x, z, *_ in CABANES] + [(-30.6, -41.8, 1.6), (-21.4, -43.4, 1.6), (-12.4, -41.8, 1.6), (*OURS, 3.6), (*CERCLE, 3.4), (*SOURCE, 3.0), (-42.2, -37.6, 2.0), (*CLAIRIERE, 2.6)]
def relief(): socle.RELIEF += [(-26, -44, 1.2, 4), (-37.5, -39, 1.0, 2)]; socle.ADOUCI += [(*CHENE, 3.4, .5), (*OURS, 2.6, .25), (*CERCLE, 2.6, .25), (*SOURCE, 1.7, -.15), (-41.4, -37.0, .9, -.4), (-43.6, -38.6, .9, -.8), (*CLAIRIERE, 2.0, .1)]
def apres(W):
    for n, L in W.inst.items(): L[:] = [c for c in L if not any(math.hypot(c[0] - a, c[2] - b) < r for a, b, r in PLACE)]
    for x, z, s, n in ((-45.0, -30.6, 1.0, 'sapinA'), (-40.6, -31.6, .0, 'sapinB'), (-20.6, -46.2, 1.0, 'sapinA'), (-31.0, -45.6, 1.1, 'sapinB'), (-12.4, -45.8, 1.0, 'sapinB'), (-2.2, -44.6, 1.0, 'sapinA'), (-37.6, -44.0, 1.0, 'sapinA'), (1.2, -40.4, 1.0, 'sapinB')):
        if s and cote(x, z) > 1.2 and all(math.hypot(c[0] - x, c[2] - z) > 2.2 for k in ('sapinA', 'sapinB', 'arbreV') for c in W.inst.get(k, ())): W.copie(n, x, z, s, x, d=.15)
    for x, z, k, n in ((-29.4, -39.4, 1, 'champignon'), (-23.0, -40.3, 1.3, 'champignon'), (-41.0, -21.8, 1.2, 'champignon'), (-41.4, -30.6, 1.2, 'champignon'), (-14.0, -38.6, 1.2, 'champignon'), (-1.2, -25.4, 1.1, 'champignon'), (-35.6, -36.4, 1, 'touffe'), (-20.0, -40.0, 1.1, 'touffe'), (-6.6, -37.2, 1, 'touffe'), (-41.0, -17.8, 1, 'bouquetB'), (-31.4, -38.4, 1, 'bouquetB'), (-9.8, -38.0, 1, 'bouquetA'), (-1.0, -31.2, 1, 'bouquetB'), (-38.2, -7.6, 1, 'touffe')):
        if dist(x, z) > 2.5: W.copie(n, x, z, k, x, d=.03)

# ---------- Grands arbres ----------
def racines(A, n, r, R, c=EC, o=0): [A.tube('uni', [(math.sin(a) * r * .6, 1.0, math.cos(a) * r * .6), (math.sin(a) * r * 1.15, .3, math.cos(a) * r * 1.15), (math.sin(a + .15) * R * .8, .05, math.cos(a + .15) * R * .8), (math.sin(a + .3) * R, -.25, math.cos(a + .3) * R)], [r * .42, r * .36, r * .22, .06], 11, 4, c, jit=.03) for a in o + np.arange(n) / n * TAU]
def feuillage(A, B, n=22): # grosses boules, chacune semée de touffes rondes plus claires
    for i, (x, y, z, r) in enumerate(B):
        A.ball('uni', r, (x, y, z), (1.08, .86, 1), n, tint=(F1, F2, F1)[i % 3], jit=.03)
        for k in range(9): a = k * 2.4 + i; t = .25 + 1.05 * k / 9; q = (math.sin(t) * math.cos(a), math.cos(t), math.sin(t) * math.sin(a)); A.ball('uni', r * .3, (x + q[0] * r * .92, y + q[1] * r * .74, z + q[2] * r * .85), (1.1, .8, 1.1), 11, tint=(F2, F3)[k % 2], jit=.03)
FESSE = (.84, 2.72, 1.1) # centre de chaque fesse, de part et d'autre de la raie
def chene(A):
    """l'arbre fesses : taille fine, larges hanches, la raie au milieu et deux grosses racines en guise de jambes ; il montre son derrière vers +z"""
    [A.tube('uni', [(math.sin(a) * 1.1, 1.0, math.cos(a) * 1.1), (math.sin(a) * 2.2, .3, math.cos(a) * 2.2), (math.sin(a + .15) * 3.4, .05, math.cos(a + .15) * 3.4), (math.sin(a + .3) * 4.2, -.25, math.cos(a + .3) * 4.2)], [.8, .68, .42, .06], 11, 4, EC, jit=.03) for a in np.linspace(1.35, TAU - 1.65, 6)]
    [A.tube('uni', [(s * .9, 2.7, .7), (s * .92, 1.7, 1.0), (s * .98, .75, 1.25), (s * 1.25, .22, 2.0), (s * 1.7, -.02, 3.1), (s * 1.95, -.25, 3.9)], [1.0, .93, .82, .62, .38, .06], 20, 6, EC, jit=0) for s in (-1, 1)] # les jambes
    A.lathe('uni', [(2.2, -.3), (1.75, .5), (1.75, 1.5), (2.0, 2.7), (1.5, 4.3), (1.8, 5.4), (1.5, 6.2), (.0005, 6.4)], 40, tint=EC, sub=4, wob=.03, s=(1, 1, .8), jit=0)
    for i in range(15): # sillons d'écorce, sauf dans le dos
        a = (i + .5) / 15 * TAU
        if math.cos(a) > .3: continue
        A.tube('uni', [(math.sin(a + .05 * math.sin(j * 2 + i)) * r, y, math.cos(a + .05 * math.sin(j * 2 + i)) * r * .8) for j, (y, r) in enumerate(((.5, 1.77), (1.5, 1.77), (2.7, 2.02), (4.3, 1.52), (5.2, 1.76)))], [.05, .11, .1, .11, .05], 7, 3, EC2, jit=0)
    _, y, z = FESSE; A.tube('uni', [(0, y + 1.72, z + .02), (0, y + 1.35, z + .16), (0, y + .8, z + .6), (0, y, z + .83), (0, y - .6, z + .8), (0, y - 1.1, z + .42), (0, y - 1.7, z + .15)], [.015, .07, .1, .11, .12, .16, .16], 10, 5, '#54242a', jit=0) # la raie, qui remonte un peu dans le dos
    for a, y, L, h in ((2.0, 5.2, 3.6, 1.7), (-2.0, 5.3, 3.5, 1.9), (.5, 5.6, 2.6, 2.2), (-.6, 5.7, 2.6, 2.1), (3.1, 5.4, 3.0, 2.0)): A.tube('uni', [(math.sin(a) * .9, y - .6, math.cos(a) * (.3 if abs(a) < 1 else .9)), (math.sin(a) * L * .55, y + .5, math.cos(a) * L * .55), (math.sin(a) * L, y + h, math.cos(a) * L)], [.75, .5, .28], 12, 4, EC, jit=.02)
    feuillage(A, [(0, 9.2, -.4, 2.6), (2.9, 7.9, 0, 2.0), (-2.9, 8.1, 0, 2.05), (1.6, 7.6, 1.8, 1.45), (-1.6, 7.7, 1.8, 1.45), (0, 7.8, -2.4, 2.0), (3.6, 6.6, .6, 1.2), (-3.7, 6.8, .5, 1.2), (1.4, 10.2, .4, 1.5), (-1.5, 10.1, .5, 1.5)])
    for i in range(8): a = i * 2.4; lampion(A, (math.sin(a) * 2.9, 5.9 - .3 * (i % 3), 1.0 + math.cos(a) * 1.7), LUEURS[i % len(LUEURS)], .75, 24 if i in (0, 3) else 0)
    [A.tube('uni', [(x, 6.9, 1.2 + z), (x + .1, 5.9, 1.3 + z), (x, 4.9 - k, 1.2 + z)], .04, 6, 3, '#58c45e', jit=0) for x, z, k in ((2.3, .6, 0), (-2.4, .5, .4), (3.0, .2, .6), (-3.1, .1, 0))]; [A.ball('uni', .5, (math.sin(a) * 2.6, .12, math.cos(a) * 2.6), (1.4, .4, 1), 12, tint=MOUSSE, jit=0) for a in (.9, 2.4, 4.0, 5.5)]
def fesse(s):
    """une fesse, modelée autour de son centre : bien ronde, plus lourde en bas, serrée contre l'autre ; couleur du tronc au bord, plus claire et rosée au milieu, sombre dans la raie"""
    def f(A):
        n, m = 40, 28; bord, clair, rose, ombre = lin(EC), lin('#c98257'), lin('#ee9478'), lin('#6a3028')
        def d(u, v): a, b = PI + u * TAU, (-PI / 2 + v * PI) * .997; return math.sin(a) * math.cos(b), math.sin(b), math.cos(a) * math.cos(b)
        def p(u, v): x, y, z = d(u, v); g = 1 + .1 * max(0, -y) - .16 * max(0, y); return (x * g * (1.3 if x * s > 0 else 1.1), y * (1.42 if y > 0 else 1.22), z * g * 1.34)
        def c(u, v): x, y, z = d(u, v); return mix(mix(mix(bord, clair, ss(.05, .8, z)), rose, ss(.8, .995, x * s * .3 + z * .94 - y * .14) * .75), ombre, ss(.55, .95, -x * s))
        A.grid('uni', p, n, m, col=c, jit=0)
    return f
def arbre_cabane(H):
    """arbre porteur : tronc droit, fourche sous le plancher, houppier au-dessus et derrière"""
    def f(A):
        racines(A, 7, 1.0, 2.4); A.lathe('uni', [(1.15, -.3), (.95, .8), (.82, 2.2), (.8, H), (.72, H + 2.2), (.5, H + 3.6)], 20, tint=EC, sub=2, wob=.04, jit=.02); [A.tube('uni', [(math.sin(a) * .7, y, math.cos(a) * .7), (math.sin(a) * 1.6, y + 1.1, math.cos(a) * 1.6), (math.sin(a) * 2.2, y + 2.3, math.cos(a) * 2.2)], [.34, .24, .14], 10, 3, EC, jit=0) for a, y in ((2.4, H + 1.4), (-2.3, H + 1.5), (PI, H + 1.8))]
        feuillage(A, [(0, H + 5.3, -.5, 1.9), (2.0, H + 4.4, -1.0, 1.4), (-2.0, H + 4.5, -1.0, 1.45), (0, H + 4.0, -2.2, 1.5)], 20)
    return f
def cabane(c, toit, k=0):
    """plancher rond sur jambes de force, garde-corps de branches, maisonnette, échelle ; origine au niveau du plancher"""
    def f(A):
        R = 2.35
        for i in range(8): a = i / 8 * TAU + .2; poutre(A, (math.sin(a) * .7, -1.7, math.cos(a) * .7), (math.sin(a) * (R - .2), -.12, math.cos(a) * (R - .2)), .17, EC2)
        for i in range(15): x = -R + (i + .5) * 2 * R / 15; h = math.sqrt(R * R - x * x); A.box('uni', 2 * R / 15 - .02, .13, 2 * h, (x, 0, 0), b=.04, seg=1, tint=('#d9a066', '#c98a55', '#e3b077')[i % 3], jit=.03)
        n = 18
        for i in range(n):
            a = i / n * TAU + PI / n; p = lambda a, y: (math.sin(a) * (R - .1), y, math.cos(a) * (R - .1)); b = a + TAU / n
            A.tube('uni', [p(a, 0), p(a, .82)], .065, 7, 1, EC, jit=.03)
            if not (abs(math.sin(a + PI / n)) > .93 or i in (n - 1,)): [A.tube('uni', [p(a, y), p(b, y)], .05, 7, 1, '#e3b077', jit=0) for y in (.78, .42)] # passages : passerelles à l'est et à l'ouest, échelle devant
        with A.at((0, .05, -.35)):
            A.box('uni', 2.5, 1.75, 2.0, (0, .85, 0), b=.12, seg=2, tint=c, jit=0); [A.box('uni', 2.54, .05, 2.04, (0, y, 0), b=.02, seg=1, tint=tuple(lin(c) * .72), jit=0) for y in (.45, .85, 1.25)]; [A.tube('uni', [(x, 0, z), (x, 1.75, z)], .12, 9, 1, EC, jit=0) for x in (-1.25, 1.25) for z in (-1.0, 1.0)]
            pignon(A, 2.5, 2.0, 1.15, 1.75, 0, .45, .45, toit, galbe=.08, r=.12); porte(A, (-.45, 0, 1.02), .7, .85, '#ffb347'); fenetre(A, (.62, .7, 1.02), 0, .55, .4, power=14, appui=False); fenetre(A, (0, 2.0, 1.02), 0, .42, .2, power=0, appui=False); [fenetre(A, (s * 1.26, .7, 0), s * PI / 2, .6, .5, False, power=8, appui=False) for s in (-1, 1)]
            if k == 1: A.lathe('uni', [(.0005, 0), (.1, 0), (.12, .5), (.16, .9), (.0005, .9)], 12, (1.0, 2.6, .4), OR, r=(.9, .5, 0), jit=0) # longue-vue
            if k == 2: tube(A, (.9, 2.0, 0), (.9, 3.4, 0), .05); A.prism('uni', [(0, 0), (.8, .2), (0, .4)], .04, (.95, 2.95, 0), tint='#ff6f5e', jit=0)
            if k == 0: cheminee(A, (.8, 2.0, -.4), 1.1, .42)
        for x in (-.3, .3): tube(A, (x, .1, R - .05), (x, -4.6, R + .85), .06) # échelle
        for i in range(12): t = (i + .5) / 12; tube(A, (-.3, mix(0, -4.6, t), R - .05 + .9 * t), (.3, mix(0, -4.6, t), R - .05 + .9 * t), .045, '#e3b077', 6)
        lampion(A, (1.7, 1.45, 1.4), LUEURS[k], .8, 26); lampion(A, (-1.7, 1.45, 1.4), LUEURS[(k + 2) % 4], .8, 20); [tube(A, (s * 1.7, 0, 1.4), (s * 1.7, 1.75, 1.4), .05, EC) for s in (-1, 1)]; jard = [A.ball('uni', .13, (.62 - .3 + i * .2, .62, .82), n=8, tint=('#ff6fa0', '#ffc02e')[i % 2], jit=0) for i in range(4)]
        A.lathe('uni', [(.0005, 0), (.2, 0), (.26, .35), (.0005, .35)], 14, (1.45, .06, .6), '#c98a55', jit=0); [A.ball('uni', .1, (1.45 + dx, .42, .6 + dz), n=8, tint='#c97f38', jit=0) for dx, dz in ((-.08, 0), (.09, .04), (0, -.1))] # seau de glands
    return f
def arbre_relais(A): racines(A, 6, .7, 1.7); A.lathe('uni', [(.85, -.3), (.65, .8), (.55, 2.4), (.5, 5.0), (.36, 6.6)], 16, tint=EC, sub=2, wob=.04, jit=.02); feuillage(A, [(0, 7.6, 0, 1.6), (1.1, 6.9, .1, 1.05), (-1.1, 7.0, 0, 1.05), (0, 6.8, -1.0, 1.1)], 18); A.lathe('uni', [(.6, 0), (.95, .06), (.95, .16), (.6, .18)], 20, (0, 4.0, 0), '#d9a066', jit=0)
def planche_pont(A): A.box('uni', .34, .09, .95, O, b=.03, seg=1, tint='#d9a066', jit=0) # une planche de passerelle : le jeu la balance
def escalier_corde(A): pass

# ---------- Sol du bois ----------
def tronc_creux(A):
    """tronc couché et creux, axe x, la bouche vers +x ; l'ours dort dedans"""
    n, m = 28, 10; g = lambda r, u, v: (-2.4 + 4.8 * u, .95 + math.sin(v * TAU) * r * (1 + .05 * math.sin(v * 25 + u * 3)), math.cos(v * TAU) * r * (1 + .05 * math.sin(v * 25 + u * 3))); A.grid('uni', lambda u, v: g(1.32, u, v), m, n, EC, jit=.03, flip=True); A.grid('uni', lambda u, v: g(1.08, u, v), m, n, '#7a4a3a', jit=0)
    for x in (-2.4, 2.4): A.tube('uni', [(x, .95 + math.sin(a) * 1.2, math.cos(a) * 1.2) for a in np.linspace(0, TAU, 25)], .15, 8, 1, '#ffd9a0', jit=0)
    A.cyl('uni', 1.1, 1.1, .1, (-1.9, .95, 0), 24, (0, 0, PI / 2), tint='#4a2c30', jit=0); A.tube('uni', [(-.6, 2.0, .5), (-.8, 2.8, .8), (-1.1, 3.3, .8)], [.36, .26, .15], 10, 3, EC, jit=0); A.ball('uni', .55, (-1.15, 3.6, .8), (1.1, .85, 1), 14, tint=F2, jit=0); A.ball('uni', .35, (-.75, 3.45, 1.0), (1.1, .85, 1), 11, tint=F3, jit=0)
    [A.ball('uni', .55, (x, 2.2, z), (1.5, .3, 1.0), 12, tint=MOUSSE, jit=0) for x, z in ((.9, -.2), (-1.6, -.1), (.1, .3))]; [champignon(A, (x, y, z), s) for x, y, z, s in ((1.4, 2.2, .2, .8), (.4, .1, 1.7, 1.0), (-1.2, .05, 1.75, .8))]
    for i in range(4): a = i * .5; A.lathe('uni', [(.0005, 0), (.34, 0), (.36, .06), (.0005, .14)], 12, (-1.4 + i * .5, .7 + .3 * (i % 2), 1.28), '#ffb35a', s=(1, 1, .8), jit=0) # polypores
def ours(A): # couché sur le ventre, museau vers +x
    P = '#b5794f'; A.ball('uni', .8, (-.8, .62, 0), (1.25, .85, 1.0), 20, tint=P, jit=0); A.ball('uni', .55, (.35, .55, 0), (1, .92, 1.05), 18, tint=P, jit=0); A.ball('uni', .3, (.8, .42, 0), (1, .8, 1), 14, tint='#ffe0bd', jit=0); A.ball('uni', .12, (1.05, .52, 0), (.8, .8, 1.2), 10, tint='#4a2c30', jit=0)
    for s in (-1, 1): A.ball('uni', .19, (.2, 1.0, s * .42), (.6, 1, 1), 12, tint=P, jit=0); A.ball('uni', .11, (.27, 1.0, s * .42), (.5, 1, 1), 9, tint='#ffc9a0', jit=0); A.tube('uni', [(.72, .72, s * .3), (.8, .68, s * .22), (.84, .72, s * .13)], .03, 6, 3, '#4a2c30', jit=0); A.ball('uni', .25, (.75, .14, s * .6), (1.5, .7, .9), 12, tint=P, jit=0)
def bulle(A): A.ball('uni', .3, O, n=16, tint='#d8f4ff', jit=0); A.ball('uni', .07, (.1, .13, .22), n=8, tint='#ffffff', jit=0)
def geant(c, h=1.8, r=1.1): # champignon géant
    def f(A):
        A.lathe('uni', [(.0005, -.1), (r * .38, -.1), (r * .28, h * .3), (r * .26, h), (.0005, h)], 18, tint=CREME, sub=2, jit=0); anneau(A, r * .33, .07, (0, h * .62, 0), '#fff8ea', n=18); A.lathe('uni', [(.0005, h * .92), (r * .9, h * .9), (r * 1.02, h), (r * .9, h + r * .42), (r * .5, h + r * .72), (.0005, h + r * .8)], 26, tint=c, sub=2, jit=0)
        [A.ball('uni', r * k, (math.sin(a) * r * d, h + r * y, math.cos(a) * r * d), (1, .5, 1), 11, tint='#ffffff', jit=0) for a, d, y, k in ((.3, .72, .5, .15), (1.7, .75, .46, .12), (3.0, .7, .5, .14), (4.3, .74, .47, .13), (5.4, .5, .66, .11), (.9, .25, .77, .12))]
    return f
def maison_champi(A): geant('#ff6f7d', 1.9, 1.5)(A); porte(A, (0, 0, .5), .5, .62, '#4fb8e8'); fenetre(A, (0, 1.95, 1.18), 0, .36, .16, power=12, appui=False); A.lathe('uni', [(.1, 2.7), (.1, 3.5), (.16, 3.55), (.0005, 3.7)], 10, (.7, 0, 0), '#b9a6e2', jit=0); [A.lathe('uni', [(.0005, -.02), (.25, -.02), (.25, .05), (.0005, .06)], 12, (.1 * (i % 2), 0, .95 + i * .5), PIERRE, jit=0) for i in range(3)]
def source(A):
    """petite source : l'eau sort d'un rocher moussu dans une vasque"""
    for x, y, z, r in ((0, .5, -1.5, 1.0), (-1.2, .3, -1.1, .8), (1.2, .3, -1.1, .75), (.2, 1.4, -1.7, .7)): A.ball('uni', r, (x, y, z), (1.1, .95, .9), 18, tint=('#c3b5e8', '#b3a4de')[int(x > 0)], jit=.03)
    [A.ball('uni', .5, (x, y, z), (1.3, .35, .9), 12, tint=MOUSSE, jit=0) for x, y, z in ((.2, 2.0, -1.6), (-1.2, .95, -1.0), (1.25, .9, -1.0))]; A.tube('uni', [(.1, 1.35, -1.2), (.1, 1.3, -.8), (.1, 1.15, -.55)], [.2, .19, .17], 10, 3, '#a86a45', jit=0)
    for i in range(12): a = i / 12 * TAU; (abs(a - PI * 1.25) > .4) and rocher(A, (math.sin(a) * 1.75, .0, math.cos(a) * 1.55), .36)
def balancoire(A): poutre(A, (-1.25, 0, 0), (-1.25, 2.5, 0), .2, EC); poutre(A, (1.25, 0, 0), (1.25, 2.5, 0), .2, EC); poutre(A, (-1.5, 2.5, 0), (1.5, 2.5, 0), .22, EC); [poutre(A, (s * 1.25, .1, k * .7), (s * 1.25, 1.5, 0), .13, EC2) for s in (-1, 1) for k in (-1, 1)]
def siege(A): [tube(A, (s * .34, 0, 0), (s * .34, -1.65, 0), .025, '#f0d9a6', 5) for s in (-1, 1)]; A.box('uni', .9, .09, .42, (0, -1.68, 0), b=.04, seg=2, tint='#ff8a72', jit=0)
def ecureuil(A): # assis, queue en panache, vers +z
    c = '#e8824a'; A.ball('uni', .2, (0, .22, 0), (.9, 1.15, .9), 14, tint=c, jit=0); A.ball('uni', .13, (0, .22, .1), (.9, 1.2, .8), 10, tint='#fff0dc', jit=0); A.ball('uni', .16, (0, .52, .08), (1, .95, 1), 13, tint=c, jit=0); A.ball('uni', .07, (0, .48, .22), n=9, tint='#fff0dc', jit=0); A.ball('uni', .03, (0, .51, .29), n=7, tint='#4a2c30', jit=0); A.tube('uni', [(0, .1, -.16), (0, .3, -.34), (0, .6, -.36), (0, .78, -.2)], [.07, .15, .19, .1], 11, 4, '#ff9a5c', jit=0)
    for s in (-1, 1): A.lathe('uni', [(.06, 0), (.0005, .14)], 7, (s * .09, .64, .05), c, jit=0); A.ball('uni', .03, (s * .08, .56, .2), n=7, tint='#241c3c', jit=0); A.ball('uni', .07, (s * .12, .05, .1), (1, .6, 1.5), 8, tint=c, jit=0); A.ball('uni', .04, (s * .06, .33, .2), n=7, tint=c, jit=0)
    A.ball('uni', .055, (0, .33, .25), (1, 1.2, 1), 8, tint='#a8643c', jit=0)
def lutin(c, ch): # habitant des cabanes : bonnet pointu
    def f(A):
        with A.at(O, 0, .72): bonhomme(c, '#fff4e0', 'nu')(A); A.lathe('uni', [(.4, 1.66), (.43, 1.72), (.32, 1.95), (.18, 2.35), (.05, 2.65), (.0005, 2.68)], 18, (0, 0, -.04), ch, sub=2, jit=0); A.ball('uni', .11, (0, 2.7, -.04), n=10, tint='#ffffff', jit=0)
    return f
def feuille_morte(A): feuille(A, (0, 0, -.18), (0, .15, 1), .4, .14, '#ff9a4a', .3, K=3)
def pancarte_bois(A): poutre(A, (0, -.1, 0), (0, 1.9, 0), .2, EC); A.box('uni', 1.4, .48, .12, (.2, 1.5, .08), (0, 0, -.05), b=.08, seg=2, tint='#d9a066', jit=0); [A.ball('lumiere', .08, (x, 1.52 + y, .17), n=9, tint='#ffe46a', jit=0) for x, y in ((-.2, .05), (.15, -.06), (.5, .04))]; champignon(A, (.35, 0, .2), .8)

def construire(W):
    P = lambda x, z, ry, s, fn, y=None: W.pose(x, z, ry, s, fn, 0, y=y)
    for n, f in dict(fesse_g=fesse(-1), fesse_d=fesse(1), planche_pont=planche_pont, ours=ours, bulle=bulle, siege=siege, ecureuil=ecureuil, lutin_v=lutin('#4fb861', '#ff6f5e'), lutin_b=lutin('#6f8cff', '#ffc02e'), feuille_morte=feuille_morte).items(): W.mobile(n, f)
    cx, cz = CHENE; yc = haut(cx, cz); P(cx, cz, 0, 1, chene); W.ancres['chene'] = [(cx, yc, cz)]; [W.mobiles[n].append((cx + k * FESSE[0], yc + FESSE[1], cz + FESSE[2], 0, 1)) for n, k in (('fesse_g', -1), ('fesse_d', 1))]; terre(W, cx, cz + 3.3, 2.6, 1.3, '#dcb98a')
    # Cabanes, relais, passerelles
    K = []
    for k, (x, z, h, ry) in enumerate(CABANES): y = haut(x, z); P(x, z, 0, 1, arbre_cabane(h)); P(x, z, ry, 1, cabane(('#ffd08a', '#cfe6ff', '#ffc4d0')[k], (ROUGE, '#4fb8a8', PRUNE)[k], k), y + h); K.append((x, y + h, z, ry))
    R_ = [(-30.6, -41.9), (-21.4, -43.6), (-12.4, -41.9)]; W.ancres['passerelles'] = []
    for x, z in R_: P(x, z, 0, 1, arbre_relais)
    bord = lambda c, x, z, r=2.3: (lambda d: (c[0] + (x - c[0]) / d * r, c[1] + .02, c[2] + (z - c[2]) / d * r))(math.hypot(x - c[0], z - c[2])); rel = lambda i, o, r=.9: (lambda x, z: (lambda d: (x + (o[0] - x) / d * r, haut(x, z) + 4.1, z + (o[1] - z) / d * r))(math.hypot(o[0] - x, o[1] - z)))(*R_[i]); ch = (cx, cz + .3)
    for a, b in ((bord(K[0], *R_[0]), rel(0, (K[0][0], K[0][2]))), (rel(1, (K[1][0], K[1][2])), bord(K[1], *R_[1])), (bord(K[1], *R_[2]), rel(2, (K[1][0], K[1][2]))), (rel(2, (K[2][0], K[2][2])), bord(K[2], *R_[2])), (rel(0, ch), (cx - 2.0, yc + 4.9, cz + .6)), ((cx + 2.0, yc + 4.9, cz + .6), rel(1, ch))): # planches mobiles, cordes fixes
        W.ancres['passerelles'].append([*a, *b]); L = math.dist(a, b); T = np.array((b[0] - a[0], 0, b[2] - a[2])); N = np.array((-T[2], 0, T[0])) / np.linalg.norm(T); A = W.A(a[0], a[2])
        for s in (-1, 1): f = lambda t, h, q: tuple(mix(np.array(a), np.array(b), t) + N * s * .46 + (0, h - q * math.sin(t * PI), 0)); A.tube('uni', [f(t, .78, .3) for t in np.linspace(0, 1, 8)], .05, 7, 2, '#f0d9a6', jit=0); n = max(2, round(L / .7)); [A.tube('uni', [f(i / n, .0, .3), f(i / n, .78, .3)], .025, 5, 1, '#f0d9a6', jit=0) for i in range(n + 1)]
        n = max(3, round(L / .4)); ry = -math.atan2(T[2], T[0]); [W.mobiles['planche_pont'].append((*(mix(np.array(a), np.array(b), (i + .5) / n) - (0, .3 * math.sin((i + .5) / n * PI), 0)), ry, 1)) for i in range(n)]
    W.mobiles['lutin_v'].append((K[0][0] + 1.0, K[0][1] + .07, K[0][2] + 1.55, .5, 1)); W.mobiles['lutin_b'].append((K[1][0] - .5, K[1][1] + .07, K[1][2] + 1.6, 0, 1))
    # Ours dans son tronc, cercle de champignons, source, clairière à la balançoire
    ox, oz = OURS; yo = haut(ox, oz); P(ox, oz, -.45, 1, tronc_creux); c, s_ = math.cos(-.45), math.sin(-.45); W.mobiles['ours'].append((ox + c * 1.0, yo + .02, oz - s_ * 1.0, -.45, .82)); W.ancres['ours'] = [(ox + c * 2.35, yo + .62, oz - s_ * 2.35)]
    ex, ez = CERCLE; P(ex - .6, ez - 1.0, .5, 1, maison_champi)
    for i, a in enumerate(np.arange(8) / 8 * TAU + .3):
        x, z = ex + math.sin(a) * 2.4, ez + math.cos(a) * 2.4
        if math.hypot(x - ex + .6, z - ez + 1.0) > 1.7 and dist(x, z) > 2.2: P(x, z, a, 1, geant(('#25c9b0', '#ff9a4a', '#a98bf0', '#ff7d9a')[i % 4], .55 + .3 * (i % 3), .5 + .1 * (i % 2)))
    P(-44.8, -28.9, 0, 1, geant('#a98bf0', 2.4, 1.3)); P(-.9 + .6, -34.6, 0, 1, geant('#25c9b0', 1.7, 1.0)) if dist(-.3, -34.6) > 2.6 else None
    fx, fz = SOURCE; ys = haut(fx, fz); P(fx, fz, .35, 1, source); W.ancres['bois-ruisseau'] = [(fx - .3, ys + .12, fz + .4), (-40.6, -.2, -36.2), (-42.2, -.42, -37.4), (-43.8, -.75, -38.7), (-45.8, -1.0, -40.2)]; W.ancres['bois-source'] = [(fx + .1, ys + .2, fz, 1.45)]; W.ancres['bois-chute'] = [(fx - .12, ys + 1.15, fz - .55), (fx - .02, ys + 1.0, fz - .3), (fx + .02, ys + .25, fz - .1)]
    qx, qz = CLAIRIERE; P(qx, qz, .5, 1, balancoire); W.mobiles['siege'].append((qx, haut(qx, qz) + 2.45, qz, .5, 1)); terre(W, qx, qz + .1, 1.3, 1.0, '#dcb98a')
    # Écureuils, lampions sur poteaux le long du chemin, troncs coupés
    W.ancres['ecureuils'] = [(K[0][0] - .5, K[0][1] + .07, K[0][2] + 1.9), (-31.2, haut(-31.2, -39.2), -39.2), (K[2][0] + .7, K[2][1] + .07, K[2][2] + 1.8), (-3.4, haut(-3.4, -36.4), -36.4)]; [W.mobiles['ecureuil'].append((*p, .2, 1)) for p in W.ancres['ecureuils']]
    for i, (x, z) in enumerate(((-41.0, -20.0), (-40.4, -28.8), (-35.6, -35.6), (-22.2, -39.4), (-14.6, -39.0), (-6.0, -34.2 - .6), (-1.0, -20.4), (-36.6, -11.0))):
        if dist(x, z) > 2.05: P(x, z, 0, 1, lambda A: (A.tube('uni', [(0, -.1, 0), (.06, 1.3, 0), (.0, 2.4, 0), (.35, 2.75, 0), (.7, 2.6, 0)], [.13, .1, .09, .07, .05], 9, 4, EC, jit=0), lampion(A, (.7, 2.25, 0), LUEURS[i % len(LUEURS)], .95, 40), A.ball('uni', .22, (0, .02, 0), (1.5, .6, 1.4), 10, tint=MOUSSE, jit=0)))
    P(-36.9, -10.2, .25, 1, pancarte_bois) if dist(-36.9, -10.2) > 2.2 else None; P(-3.0, -39.6, .5, 1, lambda A: (tronc(A, 2.4, .34, .3), champignon(A, (.1, .6, .3), .8))); P(-20.4, -39.9, .9, .8, lambda A: (A.cyl('uni', .5, .55, .6, (0, .25, 0), 18, b=.06, tint=EC, jit=0), A.cyl('uni', .46, .46, .04, (0, .57, 0), 18, b=.01, tint='#ffdca6', jit=0)))
