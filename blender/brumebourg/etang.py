"""L'Étang aux vœux : l'îlot et son kiosque à grenouilles, le puits couvert, le péage du Baron, la location de cygnes, saules et nénuphars géants.
Rien ici ne tire dans le hasard commun (socle.uni, socle.rnd) : le reste de l'île garde ses arbres et sa lumière déjà cuite."""
from socle import *
import socle
from moulin import tube, poutre, bonhomme, muret
from quai import poisson, anneau, coque, ponton, bouee_mur
O = (0, 0, 0); NAPPE = -.42; KIOSQUE = (-10.1, .1); PUITS = (-.9, 12.5); BARON = (-1.0, -.7); LOCATION = (6.4, 10.3); SAULES = ((-17.6, -2.4, 1.12, .4), (3.7, 12.9, .92, 2.1)); VERTG, VERTC, ROSE = '#5cc94f', '#d9f5a6', '#ff8fb8'
VUES = dict(etang=((-5, 15, 25), (-5.5, .4, 4), 42), kiosque=((-6.5, 4.6, 10.5), (-10, 2.0, .2), 42), puits=((-1.5, 5.0, 20.5), (-.9, 1.6, 12.4), 42), peage=((1.5, 4.8, 10.5), (.4, 1.6, .3), 42), location=((3, 6, 18), (5.4, .6, 9), 42))
PLACE = [(*KIOSQUE, 3.1), (*PUITS, 2.7), (*LOCATION, 2.4), (4.7, 8.2, 1.6), (-3.4, 14.3, 1.4), (-12.4, 11.9, 1.5)] + [(x, z, 1.5) for x, z, *_ in SAULES] # ce qui pousse ici s'efface
GEANTS = [(-13.2, 8.7, 1.0, .3), (-10.4, 9.1, .8, 2), (-15.0, 1.4, .95, 1), (-3.2, 7.0, .85, 4), (4.9, .1, .8, 5), (-15.6, 8.6, .7, 3)] # nénuphars géants
def relief():
    socle.ILOTS += [(KIOSQUE[0], KIOSQUE[1], 4.0, .76), (.4, -.9, 3.5, .34)]; socle.ADOUCI += [(*PUITS, 2.4, .1), (*LOCATION, 1.8, .08)]
def apres(W):
    ici = lambda x, z: any(math.hypot(x - a, z - b) < r for a, b, r in PLACE); eau = lambda x, z: ici(x, z) or math.hypot(x - .6, z + .4) < 3.4 or math.hypot((x - .2) / 3.4, (z - 7.5) / 2.0) < 1 or any(math.hypot(x - a, z - b) < 1.75 * s + .5 for a, b, s, _ in GEANTS) or math.hypot(x - KIOSQUE[0], z - KIOSQUE[1]) < 4.2
    for n, L in W.inst.items(): n in ('saule', 'geant', 'lotus') or L.__setitem__(slice(None), [c for c in L if not (eau if n in ('nenuphar', 'roseau') else ici)(c[0], c[2])])
    for x, z, k in ((-12.0, 7.6, 1.2), (-14.2, 9.6, .9), (-9.0, 10.1, 1), (-17.0, 7.9, .9), (-13.4, 3.4, 1), (-16.7, 3.6, 1.2), (3.9, 6.3, 1.1), (-1.9, 8.9, 1), (6.6, 5.4, .9), (5.6, 1.0, 1), (3.6, -1.6, 1)): W.copie('nenuphar', x, z, k, x * z, y=-.43)

# ---------- Outils ----------
def lampion(A, p, c='#ffb347', s=1, power=0):
    """lanterne de papier, ronde et côtelée"""
    with A.at(p, 0, s): A.lathe('lumiere', [(.0005, -.24), (.13, -.24), (.24, -.14), (.27, 0), (.24, .14), (.13, .24), (.0005, .24)], 14, tint=c, sub=1, jit=0); [A.cyl('uni', .14, .14, .06, (0, y, 0), 12, tint=OR, jit=0) for y in (-.25, .25)]; tube(A, (0, -.27, 0), (0, -.5, 0), .035, '#ff6f5e', 6)
    if power: A.light((p[0], p[1], p[2]), power, r=.25)
LUEURS = ('#ffc64a', '#ff8f7d', '#7fe6d8', '#ffd98a')
def guirlande(W, a, b, n=8, creux=.9, lum=0):
    """lampions en file entre deux points du monde"""
    a, b = np.array(a, float), np.array(b, float); f = lambda t: a + (b - a) * t - np.array((0, math.sin(t * PI) * creux, 0)); A = W.A((a[0] + b[0]) / 2, (a[2] + b[2]) / 2); A.tube('uni', [tuple(f(t)) for t in np.linspace(0, 1, 9)], .03, 5, 2, '#5a4a7a', jit=0)
    for i in range(n): q = f((i + .5) / n); lampion(A, (q[0], q[1] - .3, q[2]), LUEURS[i % 4], .72, lum if i % 3 == 1 else 0)
def mat_lampion(A, h=3.4): # mât de guirlande
    A.lathe('uni', [(.0005, -.3), (.26, -.3), (.24, .1), (.12, .3), (.09, h), (.0005, h)], 14, tint=PRUNE, sub=1, jit=0); [anneau(A, .13 - .008 * i, .035, (0, .7 + i * .8, 0), OR, n=12) for i in range(3)]; A.ball('uni', .16, (0, h + .08, 0), n=12, tint=OR, jit=0)
def grenouille(A, c=VERTG, v=VERTC, noeud='#ff5f6d', bras=True):
    """assise bien droite, yeux sur le dessus, grand sourire ; 1 unité de haut"""
    A.ball('uni', .34, (0, .34, 0), (1.05, 1, .95), 18, tint=c, jit=0); A.ball('uni', .28, (0, .32, .1), (.95, 1, .9), 16, tint=v, jit=0); A.ball('uni', .34, (0, .74, .03), (1.22, .78, 1), 20, tint=c, jit=0); A.ball('uni', .3, (0, .67, .1), (1.18, .6, .92), 16, tint=v, jit=0)
    for s in (-1, 1):
        A.ball('uni', .145, (s * .21, .98, .08), n=14, tint=c, jit=0); A.ball('uni', .115, (s * .215, 1.0, .15), n=14, tint='#ffffff', jit=0); A.ball('uni', .065, (s * .205, 1.01, .235), (1, 1.15, .6), 10, tint='#241c3c', jit=0); A.ball('uni', .022, (s * .19, 1.045, .272), n=6, tint='#ffffff', jit=0); A.ball('uni', .06, (s * .3, .72, .25), (1.2, .7, .5), 9, tint='#ff9fb0', jit=0)
        A.ball('uni', .2, (s * .3, .17, .02), (.8, .9, 1.35), 12, tint=c, jit=0); A.ball('uni', .12, (s * .34, .05, .26), (1.25, .4, 1.3), 10, tint=fonce(c, .82), jit=0)
        if bras: A.tube('uni', [(s * .28, .5, .05), (s * .4, .34, .18), (s * .26, .22, .32)], .062, 8, 4, c, jit=0)
    A.tube('uni', [(-.27, .76, .24), (-.14, .69, .345), (0, .67, .375), (.14, .69, .345), (.27, .76, .24)], .024, 6, 3, '#3a6b3a', jit=0)
    if noeud: [A.ball('uni', .085, (s * .085, .5, .33), (1.2, .85, .5), 9, (0, 0, s * .35), tint=noeud, jit=0) for s in (-1, 1)]; A.ball('uni', .04, (0, .5, .37), n=8, tint=OR, jit=0)

# ---------- Kiosque ----------
def kiosque(A):
    N = 8; P = lambda i, r, y: (math.sin((i + .5) / N * TAU) * r, y, math.cos((i + .5) / N * TAU) * r); d8 = lambda prof, c, mat='uni', y=0: A.lathe(mat, prof, N, (0, y, 0), c, r=(0, PI / N, 0), jit=0)
    d8([(2.62, -.5), (2.62, .3), (2.55, .36), (.0005, .36)], '#d8cff0'); d8([(2.42, .36), (2.42, .5), (2.36, .55), (.0005, .55)], '#fff0dc')
    for i in range(N): # soubassement treillagé, lames du plancher
        a, b = P(i, 2.63, .08), P(i + 1, 2.63, .08); [tube(A, tuple(mix(np.array(a), np.array(b), t) + (0, -.2, 0)), tuple(mix(np.array(a), np.array(b), t + .16) + (0, .2, 0)), .035, '#ffffff', 5) for t in (.08, .24, .4, .56, .72)]
        boudin(A, [P(i, 2.5, .45), P(i + 1, 2.5, .45)], .085, OR, 1)
    for i in range(9): x = -2 + i * .5; l = 2 * math.sqrt(max(.1, 2.25 ** 2 - x * x)); A.box('uni', .46, .05, l, (x, .57, 0), b=.02, seg=1, tint=('#e3b077', '#f0c48c')[i % 2], jit=.03)
    for i in range(3): A.box('uni', 1.7 - .0 * i, .2, .42, (0, .08 + i * .17, 3.2 - i * .33), b=.07, seg=2, tint=('#e6dcf5', '#d6caec')[i % 2], jit=0)
    for i in range(N): # colonnes torsadées, consoles, balustrade
        x, y, z = P(i, 2.15, 0); A.lathe('uni', [(.0005, .55), (.21, .55), (.21, .72), (.12, .82), (.1, 2.2), (.12, 2.72), (.22, 2.86), (.22, 3.0), (.0005, 3.0)], 14, (x, 0, z), CREME, sub=1, jit=0); A.tube('uni', [(x + math.cos(t * 2.2) * .115, .85 + t * .3, z + math.sin(t * 2.2) * .115) for t in np.linspace(0, 6.2, 16)], .035, 6, 2, ROSE, jit=0)
        Q = [np.array(P(i + j, 2.15, 0)) for j in (-1, 1)]; [A.tube('uni', [(x, 2.3, z), tuple(np.array((x, 2.72, z)) + (q - (x, 0, z)) * .17), tuple(np.array((x, 2.92, z)) + (q - (x, 0, z)) * .42)], .05, 8, 5, OR, jit=0) for q in Q]
        a, b = np.array(P(i, 2.15, 0)), np.array(P(i + 1, 2.15, 0))
        boudin(A, [tuple(a + (0, 2.95, 0)), tuple(b + (0, 2.95, 0))], .13, TURQ, 1)
        if i != N - 1: # l'entrée reste ouverte
            for y in (.8, 1.32): boudin(A, [tuple(a + (0, y, 0)), tuple(b + (0, y, 0))], .055, '#ffffff', 1)
            [A.lathe('uni', [(.03, .8), (.075, .95), (.04, 1.08), (.075, 1.2), (.03, 1.32)], 8, tuple(mix(a, b, t)), (ROSE, '#ffffff')[k % 2], jit=0) for k, t in enumerate((.2, .4, .6, .8))]
    # toit en pointe qui s'évase, tuiles alternées par pan, arêtes dodues
    prof = [(2.95, 2.92), (2.3, 3.28), (1.55, 3.82), (.85, 4.55), (.3, 5.25)]; prof2 = [(r * 1.0, y) for r, y in prof]
    for i in range(N):
        a0, a1 = (i + .5) / N * TAU, (i + 1.5) / N * TAU; f = lambda u, v: tuple(mix(np.array((math.sin(a0) * R(v), 0, math.cos(a0) * R(v))), np.array((math.sin(a1) * R(v), 0, math.cos(a1) * R(v))), u) + np.array((0, Y(v), 0))); ys = [q[1] for q in prof]; rs = [q[0] for q in prof]; R = lambda v: float(np.interp(v * 4, range(5), rs)); Y = lambda v: float(np.interp(v * 4, range(5), ys))
        A.grid('tuiles', f, 6, 12, (TURQ, CREME)[i % 2], uvs=(2.2, 3.4), jit=0); boudin(A, [P(i, r + .02, y + .03) for r, y in prof], .085, OR, 4); boudin(A, [P(i, 2.95, 2.92), P(i + 1, 2.95, 2.92)], .12, CREME, 1)
        for k in range(3): t = (k + .5) / 3; q = mix(np.array(P(i, 2.95, 2.78)), np.array(P(i + 1, 2.95, 2.78)), t); A.ball('uni', .2, tuple(q), (1, .9, .4), 10, (0, (i + 1) / N * TAU, 0), tint=(ROSE, '#ffffff')[(k + i) % 2], jit=0)
    A.lathe('uni', [(2.6, 2.96), (.0005, 3.5)], 8, tint='#fff4dc', r=(PI, 0, 0), p=(0, 6.2, 0), jit=0) if 0 else A.add('uni', [(0, 3.4, 0)] + [P(i, 2.7, 2.98) for i in range(N)], [[0, 1 + (i + 1) % N, 1 + i] for i in range(N)], '#fff4dc', jit=0)
    A.lathe('uni', [(.34, 5.18), (.4, 5.28), (.2, 5.42), (.1, 5.6), (.0005, 5.62)], 16, tint=OR, sub=2, jit=0)
    with A.at((0, 5.6, 0)): # une lyre dorée en girouette
        A.tube('uni', [(-.12, .05, 0), (-.36, .35, 0), (-.2, .75, 0), (-.34, 1.0, 0)], .065, 8, 5, OR, jit=0); A.tube('uni', [(.12, .05, 0), (.36, .35, 0), (.2, .75, 0), (.34, 1.0, 0)], .065, 8, 5, OR, jit=0); tube(A, (-.24, .8, 0), (.24, .8, 0), .05, OR); [tube(A, (x, .08, 0), (x, .8, 0), .022, '#ffffff', 5) for x in (-.1, 0, .1)]; A.ball('uni', .16, (0, .06, 0), (1.3, .7, .8), 10, tint=OR, jit=0)
    tube(A, (0, 3.35, 0), (0, 2.75, 0), .03, NOIR, 6); lampion(A, (0, 2.6, 0), '#ffc64a', 1.1, 75); A.light((0, 1.9, 1.6), 30, '#ffe0b0', .4); [lampion(A, P(i, 1.95, 2.45), LUEURS[i % 4], .62) for i in range(N)]
def estrade(A): A.lathe('uni', [(1.15, 0), (1.15, .24), (1.08, .3), (.0005, .3)], 20, tint='#ff8fb8', jit=0); anneau(A, 1.15, .05, (0, .24, 0), OR, n=24)
def pupitre(A): tube(A, O, (0, .62, 0), .035, NOIR, 6); A.box('uni', .5, .36, .05, (0, .72, 0), (-.5, 0, 0), b=.02, seg=1, tint=OR, jit=0); A.box('uni', .4, .28, .03, (0, .74, .035), (-.5, 0, 0), b=.01, seg=1, tint='#ffffff', jit=0)
def bassiste(A):
    grenouille(A, '#5cc94f', VERTC, '#ff5f6d', False)
    with A.at((.36, .03, .3), -.25, 1, 0, .1): # contrebasse
        A.ball('uni', .3, (0, .36, 0), (1, .95, .42), 16, tint='#d9743f', jit=0); A.ball('uni', .23, (0, .72, 0), (1, .9, .42), 14, tint='#d9743f', jit=0); tube(A, (0, .8, .05), (0, 1.5, .05), .045, '#6b3a2a'); A.ball('uni', .075, (0, 1.55, .05), n=9, tint='#6b3a2a', jit=0); [tube(A, (x, .25, .15), (x, 1.45, .1), .01, '#ffffff', 4) for x in (-.03, .03)]; A.box('uni', .2, .05, .06, (0, .36, .14), b=.02, seg=1, tint='#6b3a2a', jit=0)
    A.tube('uni', [(.24, .52, .1), (.42, .74, .2), (.42, .98, .33)], .06, 8, 4, '#5cc94f', jit=0)
def trompettiste(A):
    grenouille(A, '#7fd65a', '#f0fbb8', '#4fb4ff', False)
    with A.at((0, .68, .36), 0, 1, -.12): tube(A, (0, 0, 0), (0, 0, .5), .035, OR); A.lathe('uni', [(.04, 0), (.06, .12), (.12, .22), (.2, .27), (.17, .26), (.0005, .15)], 14, (0, 0, .5), OR, r=(PI / 2, 0, 0), jit=0); A.tube('uni', [(0, 0, .12), (0, -.13, .16), (0, -.13, .38), (0, 0, .42)], .03, 7, 4, OR, jit=0); [tube(A, (0, 0, .2 + i * .07), (0, .1, .2 + i * .07), .02, '#ffffff', 5) for i in range(3)]
    [A.tube('uni', [(s * .26, .5, .06), (s * .3, .5, .34), (s * .05, .6, .58)], .058, 8, 4, '#7fd65a', jit=0) for s in (-1, 1)]
def batteur(A):
    grenouille(A, '#43b86a', '#c9f5c0', '#ffc62e', False)
    for x, z, r, h, c in ((-.42, .5, .2, .4, '#ff6f5e'), (.42, .5, .2, .4, '#ff6f5e')): A.cyl('uni', r, r, .26, (x, h, z), 16, tint=c, jit=0); A.cyl('uni', r * .96, r * .96, .03, (x, h + .14, z), 16, tint='#fff8ea', jit=0); anneau(A, r, .025, (x, h + .13, z), OR, n=16); [tube(A, (x + a * .12, h, z), (x + a * .18, 0, z + .04), .02, NOIR, 5) for a in (-1, 1)]
    A.cyl('uni', .3, .3, .26, (0, .3, .56), 20, (PI / 2, 0, 0), tint='#ff6f5e', jit=0); A.cyl('uni', .28, .28, .03, (0, .3, .7), 20, (PI / 2, 0, 0), tint='#fff8ea', jit=0); tube(A, (.66, 0, .3), (.66, .78, .3), .02, NOIR, 5); A.lathe('uni', [(.22, .78), (.05, .83), (.0005, .83)], 14, (.66, 0, .3), OR, jit=0)
def baguette(A): A.tube('uni', [(0, 0, 0), (0, -.02, .2)], .055, 8, 2, '#43b86a', jit=0); tube(A, (0, 0, .15), (0, .06, .5), .022, '#ffe0b0', 5); A.ball('uni', .04, (0, .06, .5), n=7, tint='#ffffff', jit=0)
def note(double): # note de musique en pâte
    def f(A):
        c = ('#ff6fa0', '#4fb4ff')[double]
        for x in ((-.16, .16) if double else (0,)): A.ball('uni', .13, (x, 0, 0), (1.25, .9, .6), 10, (0, 0, .4), tint=c, jit=0); tube(A, (x + .11, .03, 0), (x + .11, .55, 0), .035, c, 6)
        if double: A.box('uni', .4, .11, .09, (.11, .55, 0), (0, 0, .0), b=.04, seg=1, tint=c, jit=0)
        else: A.tube('uni', [(.11, .55, 0), (.24, .45, 0), (.26, .28, 0)], [.06, .05, .025], 7, 4, c, jit=0)
    return f

# ---------- Puits aux vœux ----------
def puits_voeux(A):
    A.lathe('uni', [(2.35, -.2), (2.35, .1), (2.28, .17), (1.9, .17), (1.88, .3), (1.8, .36), (.0005, .36)], 36, tint='#e6dcf5', jit=0)
    for i in range(20): a = i / 20 * TAU; A.box('uni', .62, .1, .42, (math.sin(a) * 2.08, .16, math.cos(a) * 2.08), (0, a, 0), b=.04, seg=1, tint=('#fff4e2', '#f0e2f7')[i % 2], jit=0)
    for j in range(3): # margelle en pierres rondes croisées
        for i in range(12): a = (i + .5 * (j % 2)) / 12 * TAU; A.box('uni', .67, .29, .4, (math.sin(a) * 1.2, .5 + j * .28, math.cos(a) * 1.2), (0, a, 0), b=.12, seg=2, tint=('#c9bfe6', '#bdb1de', '#d8cff0', '#cfc3ea')[(i * 7 + j * 3) % 4], jit=.03)
    A.lathe('uni', [(1.08, .4), (1.08, 1.2)], 24, tint='#8f80c4', r=(0, 0, 0), jit=0); A.lathe('uni', [(1.2 + math.cos(a) * .3, math.sin(a) * .14) for a in np.linspace(-PI, PI, 13)], 30, (0, 1.3, 0), '#fff4e2', jit=0); A.lathe('uni', [(1.1, .98), (.0005, .98)], 24, tint='#35c4e8', jit=0)
    for i in range(12): a = i / 12 * TAU; A.ball('uni', .085, (math.sin(a) * 1.2, 1.44, math.cos(a) * 1.2), (1, .5, 1), 9, tint=OR, jit=0)
    for s in (-1, 1): poutre(A, (s * 1.28, .3, 0), (s * 1.28, 3.3, 0), .28, '#a0663f'); [poutre(A, (s * 1.28, 2.6, 0), (s * 1.28, 3.1, z), .15, '#a0663f') for z in (-.55, .55)]; A.box('uni', .5, .3, .5, (s * 1.28, .5, 0), b=.1, seg=2, tint=PIERRE, jit=0); lanterne(A, (s * 1.28, 2.35, .42), 1.0, 24)
    tube(A, (-1.35, 2.55, 0), (1.5, 2.55, 0), .11, '#c98a55', 12); [anneau(A, .14, .045, (x, 2.55, 0), CORDE_, (0, 0, PI / 2), 12) for x in np.arange(-.3, .31, .1)]
    # offrandes : pièces, bougies, fleurs, petit moulin à vœux
    for a, r, s in ((.7, 1.65, 1), (1.0, 1.7, .8), (-.8, 1.62, .9), (2.4, 1.6, 1), (-2.2, 1.66, .8)): A.cyl('lumiere', .085 * s, .085 * s, .26 * s, (math.sin(a) * r, .49, math.cos(a) * r), 10, tint='#fff0c8', jit=0); A.ball('lumiere', .05, (math.sin(a) * r, .36 + .33 * s, math.cos(a) * r), (.8, 1.6, .8), 8, tint='#ffa93a', jit=0)
    for i, (a, r) in enumerate(((.2, 1.62), (.35, 1.7), (-.35, 1.66), (1.4, 1.66), (-1.35, 1.7), (.05, 1.75))): [A.cyl('uni', .13, .13, .05, (math.sin(a) * r + .02 * (k % 2), .39 + k * .05, math.cos(a) * r), 14, tint=OR, jit=0) for k in range(1 + (i * 3) % 4)]
    for a, c in ((-.55, '#ff6fa0'), (.95, '#ffffff'), (1.7, '#4fb4ff'), (-1.75, '#ffc02e')): fleur(A, (math.sin(a) * 1.95, .3, math.cos(a) * 1.95), 1.0, c)
    A.light((0, 1.2, 1.6), 22, '#7fe6ff', .4)
CORDE_ = '#f0d9a6'
def toit_puits(A): # saute comme un couvercle quand un vœu est exaucé
    with A.at((0, -3.1, 0), PI / 2): pignon(A, 2.2, 2.9, 1.35, 3.15, 0, .4, .3, PRUNE, galbe=.12, r=.13)
    for s in (-1, 1): A.prism('uni', [(-1.05, .1), (1.05, .1), (0, 1.25)], .1, (s * 1.42, 0, 0), (0, PI / 2, 0), tint='#fff0d4', jit=0); etoile(A, (s * 1.5, .52, 0), .3, PI / 2 * s)
    etoile(A, (0, 1.95, 0), .42, 0); tube(A, (0, 1.2, 0), (0, 1.7, 0), .06, OR)
def etoile(A, p, R=.3, ry=0, c=OR): # dodue, à cinq branches
    with A.at(p, ry): V = [(0, 0, .3 * R), (0, 0, -.3 * R)] + [(math.sin(i * PI / 5) * (R if i % 2 == 0 else R * .5), math.cos(i * PI / 5) * (R if i % 2 == 0 else R * .5), 0) for i in range(10)]; A.add('uni', V, [[0, 2 + (i + 1) % 10, 2 + i] for i in range(10)] + [[1, 2 + i, 2 + (i + 1) % 10] for i in range(10)], c, jit=0, smooth=False); [A.ball('uni', R * .13, V[2 + i], n=7, tint=c, jit=0) for i in range(0, 10, 2)]
def seau(A): tube(A, (0, 0, 0), (0, -.75, 0), .03, CORDE_, 6); A.lathe('uni', [(.0005, -1.35), (.2, -1.35), (.28, -.95), (.24, -.95), (.18, -1.28), (.0005, -1.28)], 16, tint='#c98a55', jit=0); [anneau(A, r, .025, (0, y, 0), NOIR, n=16) for r, y in ((.22, -1.27), (.275, -1.03))]; A.tube('uni', [(-.27, -.97, 0), (-.18, -.76, 0), (.18, -.76, 0), (.27, -.97, 0)], .022, 6, 4, NOIR, jit=0)
def manivelle(A): tube(A, O, (.3, 0, 0), .06, NOIR); tube(A, (.3, 0, 0), (.3, -.42, 0), .055, NOIR); tube(A, (.3, -.42, 0), (.62, -.42, 0), .07, '#ff6f5e', 10)
def roi_grenouille(A):
    grenouille(A, '#4fc06a', '#e2f8a8', None, False); A.lathe('uni', [(.2, 0), (.24, .02), (.25, .16), (.2, .16), (.2, 0)], 16, (0, 1.03, -.02), OR, jit=0); [A.lathe('uni', [(.06, 0), (.0005, .16)], 7, (math.sin(a) * .225, 1.17, math.cos(a) * .225 - .02), OR, jit=0) for a in np.arange(6) / 6 * TAU]; [A.ball('uni', .035, (math.sin(a) * .25, 1.12, math.cos(a) * .25 - .02), n=7, tint='#ff5f6d', jit=0) for a in np.arange(3) / 3 * TAU]
    for s in (-1, 1): A.tube('uni', [(s * .3, .5, .02), (s * .52, .68, .1), (s * .56, .95, .14)], .06, 8, 4, '#4fc06a', jit=0); [A.ball('uni', .045, (s * .56 + d * .06, 1.0, .15), n=7, tint='#4fc06a', jit=0) for d in (-1, 0, 1)]
    A.cyl('uni', .17, .17, .06, (0, .66, .4), 18, (PI / 2, 0, 0), tint=OR, jit=0)

# ---------- Péage du Baron ----------
def trone(A):
    A.lathe('uni', [(1.75, -.7), (1.7, .1), (1.6, .2), (.0005, .2)], 8, tint='#8f80c4', r=(0, PI / 8, 0), jit=0); A.lathe('uni', [(1.4, .2), (1.36, .42), (.0005, .42)], 8, tint='#d8cff0', r=(0, PI / 8, 0), jit=0); A.box('uni', 1.9, .5, 1.4, (0, .65, -.05), b=.18, seg=3, tint=PRUNE, jit=0); A.box('uni', 1.6, .2, 1.2, (0, .95, 0), b=.1, seg=3, tint='#ff7fa8', jit=0)
    A.box('uni', 2.0, 2.6, .42, (0, 2.0, -.8), b=.2, seg=3, tint=PRUNE, jit=0); A.box('uni', 1.45, 1.9, .2, (0, 2.0, -.6), b=.1, seg=3, tint='#ff7fa8', jit=0); [A.ball('uni', .075, (x, y, -.49), n=9, tint=OR, jit=0) for x in (-.4, 0, .4) for y in (1.6, 2.1, 2.6)]; boudin(A, [(-.98, .9, -.6), (-.98, 3.2, -.62), (0, 3.62, -.62), (.98, 3.2, -.62), (.98, .9, -.6)], .1, OR, 6); [A.ball('uni', .24, (s * .98, 3.35, -.7), n=16, tint=OR, jit=0) for s in (-1, 1)]; etoile(A, (0, 3.95, -.62), .36)
    for s in (-1, 1): boudin(A, [(s * .98, 1.35, -.6), (s * 1.0, 1.4, .55)], .15, OR, 3); poutre(A, (s * 1.0, .8, .5), (s * 1.0, 1.35, .5), .16, PRUNE); [A.cyl('uni', .16, .16, .06, (s * 1.35 + .02 * (k % 2), .46 + k * .06, .7), 14, tint=OR, jit=0) for k in range(5 if s > 0 else 3)]
    A.light((0, 2.2, 1.8), 36, '#c7a8ff', .5)
def grisou(A): # le Baron lui-même, posé sur son trône ; il flotte et gronde
    for x, y, z, r in ((0, .75, .05, .8), (-.72, .5, .1, .54), (.72, .5, .1, .54), (-.38, 1.28, 0, .52), (.42, 1.24, 0, .55), (0, .3, .25, .58)): A.ball('uni', r, (x, y, z), n=24, tint='#8f7fe0', jit=0)
    for s in (-1, 1): A.ball('uni', .2, (s * .3, .9, .77), (1, 1.15, .5), 16, tint='#ffffff', jit=0); A.ball('uni', .1, (s * .26, .87, .87), (1, 1.2, .4), 12, tint='#1c1a3a', jit=0); A.tube('uni', [(s * .1, 1.1, .87), (s * .32, 1.19, .85), (s * .55, 1.26, .75)], [.05, .075, .04], 8, 3, '#3a2f7a', jit=0); A.tube('uni', [(s * .03, .57, .95), (s * .22, .5, .98), (s * .42, .62, .86)], [.07, .055, .02], 8, 4, '#3a2f7a', jit=0)
    A.tube('uni', [(-.2, .34, .86), (0, .42, .9), (.2, .34, .86)], .045, 8, 4, '#3a2f7a', jit=0); A.lathe('uni', [(.42, 0), (.5, .1), (.46, .3), (.36, .3), (.42, 0)], 18, (0, 1.68, 0), OR, jit=0); [A.ball('uni', .12, (math.sin(a) * .42, 2.05, math.cos(a) * .42), (1, 1.5, 1), 10, tint=OR, jit=0) for a in np.arange(5) / 5 * TAU]
def eclair(A): A.prism('lumiere', [(-.2, -.6), (.32, .12), (.08, .12), (.26, .6), (-.16, .6), (-.32, -.04), (-.04, -.04)], .16, tint='#ffe14d', jit=0)
def guerite(A): # guérite rayée du péagiste et pied de la barrière
    for ry in (PI / 2, PI, -PI / 2, 0):
        with A.at((0, .1, 0), ry): [A.box('uni', .215, 2.0 if ry else (2.0 if abs(i - 2) > 1 else .85), .1, (-.44 + i * .22, 1.0 if ry or abs(i - 2) > 1 else .42, .5), b=.03, seg=1, tint=(PRUNE, '#fff4e2')[i % 2], jit=0) for i in range(5)]
    A.box('uni', 1.3, .16, .4, (0, 1.0, .62), b=.06, seg=2, tint='#c98a55', jit=0); A.box('uni', 1.3, .2, 1.3, (0, 2.15, 0), b=.08, seg=2, tint=OR, jit=0); A.lathe('tuiles', [(1.05, 2.22), (.6, 2.6), (.06, 3.2)], 4, tint=PRUNE, r=(0, PI / 4, 0), jit=0); A.ball('uni', .14, (0, 3.25, 0), n=12, tint=OR, jit=0); [A.cyl('uni', .11, .11, .05, (.3, 1.1 + k * .05, .66), 12, tint=OR, jit=0) for k in range(4)]; lanterne(A, (-.35, 1.8, .72), .8, 20)
def borne(A): A.box('uni', .55, 1.5, .55, (0, .35, 0), b=.14, seg=3, tint=PRUNE, jit=0); A.box('uni', .68, .2, .68, (0, 1.12, 0), b=.08, seg=2, tint=OR, jit=0); [poutre(A, (0, 1.1, z), (0, 1.75, z), .12, OR) for z in (-.17, .17)]; A.cyl('uni', .1, .1, .5, (0, 1.6, 0), 12, (PI / 2, 0, 0), tint=NOIR, jit=0)
def lisse(A): # barrière rayée ; pivot à l'origine, couchée vers +z
    n = 9; [A.box('uni', .15, .2, .5, (0, 0, .2 + i * .48), b=.05, seg=1, tint=('#ff5f6d', '#ffffff')[i % 2], jit=0) for i in range(n)]; A.box('uni', .4, .5, .55, (0, 0, -.5), b=.12, seg=2, tint=NOIR, jit=0); A.cyl('uni', .32, .32, .08, (0, .0, 2.3), 20, (0, 0, PI / 2), tint='#ffffff', jit=0); A.cyl('uni', .24, .24, .1, (0, .0, 2.3), 20, (0, 0, PI / 2), tint=OR, jit=0)

# ---------- Cygnes, canards et petites bêtes ----------
def pedalo(A): # bateau-cygne, tête vers +x, ligne d'eau à 0,22
    A.ball('uni', .75, (0, .32, 0), (1.55, .62, .85), 26, tint='#ffffff', jit=0); A.ball('uni', .5, (-1.0, .55, 0), (1.1, .6, .8), 16, (0, 0, -.5), tint='#ffffff', jit=0); A.lathe('uni', [(.72, 0), (.76, .06), (.7, .12), (.0005, .1)], 24, (0, .66, 0), '#ffd6e4', s=(1.15, 1, .72), jit=0)
    A.tube('uni', [(.85, .4, 0), (1.25, .85, 0), (1.1, 1.4, 0), (1.12, 1.85, 0), (1.42, 2.0, 0)], [.34, .22, .16, .15, .17], 14, 6, '#ffffff', jit=0); A.ball('uni', .24, (1.45, 1.98, 0), (1.15, .95, .95), 16, tint='#ffffff', jit=0); A.lathe('uni', [(.13, 0), (.11, .14), (.05, .3), (.0005, .33)], 12, (1.62, 1.95, 0), '#ff9a3e', r=(0, 0, -PI / 2 - .15), jit=0); A.ball('uni', .1, (1.63, 2.03, 0), n=9, tint='#3a2f5a', jit=0)
    for s in (-1, 1):
        A.ball('uni', .035, (1.56, 2.07, s * .17), n=8, tint='#241c3c', jit=0); [A.ball('uni', .42 - .07 * i, (-.15 - i * .3, .58 + i * .12, s * (.66 - i * .03)), (1.5, .62, .28), 14, (0, 0, -.35), tint=('#ffffff', '#f0eaff', '#e2dbf7')[i], jit=0) for i in range(3)]
    A.lathe('uni', [(.14, 0), (.19, .1), (.14, .1)], 12, (1.42, 2.17, 0), OR, jit=0); [A.ball('uni', .035, (1.42 + math.cos(a) * .15, 2.3, math.sin(a) * .15), (1, 1.4, 1), 7, tint=OR, jit=0) for a in np.arange(5) / 5 * TAU]
    A.box('uni', .16, .6, 1.0, (-.62, 1.0, 0), (0, 0, .15), b=.07, seg=2, tint=ROSE, jit=0)
def pedalo_duo(A):
    pedalo(A)
    for z, c, ch in ((-.24, '#4fb4ff', 'paille'), (.24, '#ffc62e', 'beret')):
        with A.at((-.2, .42, z), PI / 2, .62): bonhomme(c, c, ch)(A); [A.tube('uni', [(s * .36, 1.1, 0), (s * .42, .85, .25), (s * .2, .75, .5)], .09, 8, 3, c, jit=0) for s in (-1, 1)]
def cane(c, tete, s=1.0): # canard, bec vers +z
    def f(A):
        with A.at(O, 0, s):
            A.ball('uni', .3, (0, .12, 0), (.88, .72, 1.3), 16, tint=c, jit=0); A.ball('uni', .13, (0, .24, -.38), (.8, .6, 1.2), 9, (.6, 0, 0), tint=c, jit=0); A.tube('uni', [(0, .2, .24), (0, .42, .3)], .11, 10, 2, tete, jit=0); A.ball('uni', .17, (0, .52, .32), n=14, tint=tete, jit=0); A.ball('uni', .08, (0, .48, .5), (1.15, .45, 1.2), 9, tint='#ff9a3e', jit=0)
            for k in (-1, 1): A.ball('uni', .028, (k * .1, .57, .44), n=7, tint='#241c3c', jit=0); A.ball('uni', .2, (k * .22, .17, -.06), (.35, .65, 1.25), 11, tint=fonce(c, .86), jit=0)
            if s > .8: anneau(A, .115, .022, (0, .34, .28), '#ffffff', n=12)
    return f
def libellule(A): A.tube('uni', [(0, 0, .16), (0, 0, 0), (0, -.02, -.5)], [.06, .055, .025], 8, 3, '#2fb8d8', jit=0); A.ball('uni', .075, (0, .01, .22), n=10, tint='#2fb8d8', jit=0); [A.ball('uni', .05, (s * .055, .035, .26), n=8, tint='#ff6f8e', jit=0) for s in (-1, 1)]
def aile_lib(A): A.ball('uni', .16, (.26, 0, .06), (1.7, .06, .42), 9, (0, -.15, 0), tint='#dff8ff', jit=0); A.ball('uni', .15, (.23, 0, -.1), (1.6, .06, .42), 9, (0, .25, 0), tint='#c4efff', jit=0)
def koi(A): poisson(A, O, 0, 1.25, '#ff8a4a', '#ffffff'); A.ball('uni', .12, (-.1, .1, .1), (1.4, .8, .6), 9, tint='#ffffff', jit=0)
def geant(A): # nénuphar géant à bord relevé
    n = 30; prof = [(1.2, -.02), (1.42, .04), (1.5, .34), (1.45, .32), (1.36, .12), (1.2, .06), (.7, .05), (.0005, .06)]; A.lathe('uni', prof, n, tint='#4fc05a', jit=0); [A.tube('uni', [(math.cos(a) * .15, .07, math.sin(a) * .15), (math.cos(a) * 1.3, .1, math.sin(a) * 1.3)], [.035, .02], 5, 2, '#8fe07a', cap=False, jit=0) for a in np.arange(9) / 9 * TAU]; A.lathe('uni', [(1.44, .31), (1.5, .35), (1.47, .37), (1.42, .33)], n, tint='#ff9fb8', jit=0)
def lotus(A):
    for k, (r, h, m, c) in enumerate(((.42, .1, 9, '#ff8fb8'), (.3, .2, 8, '#ffb3cf'), (.17, .28, 6, '#ffd9e6'))):
        for i in range(m): a = (i + .5 * (k % 2)) / m * TAU; A.ball('uni', .17, (math.sin(a) * r, .12 + h * .6, math.cos(a) * r), (.62, .28, 1.35), 8, (-.55 - .3 * k, a, 0), tint=c, jit=0)
    A.ball('uni', .13, (0, .26, 0), (1, .8, 1), 10, tint=OR, jit=0)
def saule(A): # saule pleureur : dôme de feuilles et longues mèches
    T = '#9a6a4a'; A.tube('uni', [(0, -.3, 0), (.18, .9, .05), (-.1, 1.9, 0), (.1, 3.0, 0)], [.62, .38, .32, .26], 14, 5, T, jit=0); [A.tube('uni', [(math.cos(a) * .2, .5, math.sin(a) * .2), (math.cos(a) * .75, .08, math.sin(a) * .75), (math.cos(a) * 1.15, -.15, math.sin(a) * 1.15)], [.26, .17, .06], 8, 3, T, jit=0) for a in np.arange(6) / 6 * TAU]; [A.tube('uni', [(0, 2.4, 0), (math.cos(a) * .8, 3.3, math.sin(a) * .8), (math.cos(a) * 1.5, 3.7, math.sin(a) * 1.5)], [.2, .13, .07], 8, 3, T, jit=0) for a in np.arange(5) / 5 * TAU + .4]
    cs = ('#7ed35a', '#62c457', '#a0e06a', '#53b55c')
    for x, y, z, r, k in ((0, 4.1, 0, 1.5, 0), (1.1, 3.8, .3, 1.05, 1), (-1.1, 3.85, .2, 1.1, 2), (.2, 3.75, 1.15, 1.05, 0), (0, 3.8, -1.1, 1.05, 3), (.4, 4.9, 0, .95, 2), (-.6, 4.7, .3, .85, 0)): A.ball('uni', r, (x, y, z), (1.05, .8, 1.05), 18, tint=cs[k], jit=.03)
    B = ((0, 4.1, 0, 1.5), (1.1, 3.8, .3, 1.05), (-1.1, 3.85, .2, 1.1), (.2, 3.75, 1.15, 1.05), (0, 3.8, -1.1, 1.05), (.4, 4.9, 0, .95), (-.6, 4.7, .3, .85))
    for b, (x, y, z, r) in enumerate(B): # touffes rondes posées sur les boules
        for i in range(16):
            a = i * 2.39996 + b; t = math.acos(1 - .95 * (i + .5) / 16); n = Vector((math.sin(t) * math.cos(a), math.cos(t), math.sin(t) * math.sin(a))); q = (x + n.x * r * 1.1, y + n.y * r * .86, z + n.z * r * 1.1)
            if all(math.hypot((q[0] - u) / 1.05, (q[1] - v) / .8, (q[2] - w) / 1.05) > e * 1.03 for u, v, w, e in B): A.ball('uni', .34 + .08 * (i % 3), tuple(mix(np.array(q), np.array((x, y, z)), .16)), (1.05, .8, 1.05), 20, tint=cs[(i + b) % 4], jit=.03)
    for i in range(54):
        a = i * 2.39996; q = .45 + .55 * ((i * .618) % 1); r0 = 1.55 * q + .25; r1 = 2.55 * q + .25; y0 = 4.5 - .9 * q ** 2; bas = .75 + 1.25 * ((i * .377) % 1); c = cs[i % 4]; X = lambda r, y, w=0: (math.cos(a + w) * r, y, math.sin(a + w) * r); L = [X(r0, y0), X(mix(r0, r1, .75), y0 - .25), X(r1, mix(y0, bas, .4), .03), X(r1 + .05, bas, -.04)]
        A.tube('uni', L, [.13, .15, .13, .05], 6, 3, c, jit=.04)
        for k in range(5): t = .28 + k * .16; j = min(2, int(t * 3)); p = mix(np.array(L[j]), np.array(L[j + 1]), t * 3 - j); A.ball('uni', .16, (p[0] + math.cos(a + 1.6) * .09 * (-1) ** k, p[1], p[2] + math.sin(a + 1.6) * .09 * (-1) ** k), (.8, 1.5, .8), 6, tint=cs[(i + k) % 4], jit=.04)
def voeu(A): # étiquette de vœu et son ruban, pendue à une mèche
    tube(A, O, (0, -.3, 0), .014, '#ffffff', 4); A.box('uni', .2, .4, .035, (0, -.5, 0), b=.015, seg=1, tint='#fff4d8', jit=0); etoile(A, (0, -.47, .03), .075); A.box('uni', .2, .07, .045, (0, -.34, 0), b=.02, seg=1, tint='#ff6fa0', jit=0)
def cahute(A): # location de cygnes : comptoir, auvent rayé, bouées
    A.box('uni', 2.2, .16, 1.9, (0, .1, 0), b=.06, seg=2, tint='#e3b077', jit=0); [A.box('uni', .26, 1.0, .12, (-.91 + i * .26, .66, .62), b=.04, seg=1, tint=('#8fd8f4', '#ffffff')[i % 2], jit=0) for i in range(8)]; A.box('uni', 2.3, .13, .5, (0, 1.2, .66), b=.05, seg=2, tint='#c98a55', jit=0); [A.box('uni', .26, 1.95, .1, (-.91 + i * .26, 1.1, -.75), b=.04, seg=1, tint=('#8fd8f4', '#ffffff')[i % 2], jit=0) for i in range(8)]
    [poutre(A, (x, .1, z), (x, 2.3 if z > 0 else 2.65, z), .14, CREME) for x in (-1.0, 1.0) for z in (-.7, .75)]
    for i in range(8): x = -1.12 + i * .32; c = ('#ff8fb8', '#ffffff')[i % 2]; A.grid('uni', lambda u, v: (x - .16 + u * .32, mix(2.85, 2.2, v) + .07 * math.sin(v * PI), mix(-1.0, 1.15, v)), 1, 6, c, jit=0, double=False); A.grid('uni', lambda u, v: (x - .16 + u * .32, mix(2.8, 2.15, v) + .07 * math.sin(v * PI), mix(-1.0, 1.15, v)), 1, 6, c, jit=0, flip=True); A.ball('uni', .16, (x, 2.14, 1.16), (1, .95, .3), 10, tint=c, jit=0)
    with A.at((0, 2.95, .1), 0, .5): A.ball('uni', .5, (0, .2, 0), (1.3, .65, .7), 14, tint='#ffffff', jit=0); A.tube('uni', [(.45, .25, 0), (.8, .65, 0), (.6, 1.1, 0), (.85, 1.35, 0)], [.2, .14, .12, .13], 10, 5, '#ffffff', jit=0); A.ball('uni', .17, (.88, 1.35, 0), n=12, tint='#ffffff', jit=0); A.lathe('uni', [(.09, 0), (.0005, .26)], 9, (1.0, 1.32, 0), '#ff9a3e', r=(0, 0, -PI / 2), jit=0)
    bouee_mur(A, (1.12, 1.35, 0), PI / 2, '#ff8fb8', .3); bouee_mur(A, (-1.12, 1.35, 0), PI / 2, '#4fb4ff', .3); lampion(A, (-.7, 1.85, .95), '#ffc64a', .8, 24); lampion(A, (.7, 1.85, .95), '#ff8f7d', .8); [A.cyl('uni', .1, .1, .05, (.55, 1.3 + k * .05, .7), 12, tint=OR, jit=0) for k in range(3)]
def banc_ami(A): # banc à dossier en cœur, face à l'eau
    [A.box('uni', 1.9, .09, .17, (0, .5, -.2 + i * .19), b=.04, seg=1, tint=('#ff9fb8', '#ffb8cb')[i % 2], jit=0) for i in range(3)]; [boudin(A, [(s * .85, 0, .22), (s * .85, .48, .2), (s * .85, .5, -.25), (s * .92, 1.15, -.38)], .06, CREME, 4) for s in (-1, 1)]; [A.box('uni', 1.9, .16, .08, (0, y, -.33), b=.04, seg=1, tint='#ff9fb8', jit=0) for y in (.82, 1.06)]

def construire(W):
    P = lambda x, z, ry, s, fn, y=None: W.pose(x, z, ry, s, fn, 0, y=y); c = case('sud', 1); W.pris.append((c['x'] + 3.0, c['z'] - 1.6, 1.8)); c = case('pont', 4); W.pris.append((c['x'] + .4, c['z'] - 3.2, 2.2)) # mêmes réserves qu'avant pour la végétation
    for n, f in (('bassiste', bassiste), ('trompettiste', trompettiste), ('batteur', batteur), ('baguette', baguette), ('note', note(0)), ('note2', note(1)), ('toit_puits', toit_puits), ('seau', seau), ('manivelle', manivelle), ('roi_grenouille', roi_grenouille), ('grisou', grisou), ('eclair', eclair), ('lisse', lisse), ('pedalo', pedalo), ('pedalo_duo', pedalo_duo), ('cane', cane('#c98a55', '#2f9f6a')), ('caneton', cane('#ffd84a', '#ffd84a', .55)), ('libellule', libellule), ('aile_lib', aile_lib), ('koi', koi), ('rainette', lambda A: grenouille(A, '#5cc94f', VERTC, None)), ('voeu', voeu)): W.mobile(n, f)
    # Kiosque, tourné vers la case de l'îlot
    kx, kz = KIOSQUE; ry = .66; L = lambda x, z: (kx + math.cos(ry) * x + math.sin(ry) * z, kz - math.sin(ry) * x + math.cos(ry) * z); yk = .7; P(kx, kz, ry, 1, kiosque, yk); sc = yk + .6
    for n, x, z, a in (('bassiste', -1.0, .3, .3), ('trompettiste', .95, .45, -.3), ('batteur', 0, -.7, 0)): W.mobiles[n].append((*(round(v, 3) for v in (L(x, z)[0], sc + (.3 if n == 'batteur' else 0), L(x, z)[1])), ry + a, 1.4))
    [P(*L(x, z), ry + a, 1, pupitre, sc) for x, z, a in ((-.7, 1.35, .3),)]
    P(*L(0, -.6), ry, 1, estrade, sc)
    for i, t in enumerate((.0, .5, 1.0)): x, z = L(-.1 + .25 * (i % 2), 3.75 + t * .95); W.A(x, z).lathe('uni', [(.42, -.1), (.42, .06), (.36, .11), (.0005, .12)], 14, (x, sol(x, z), z), '#e6dcf5', wob=.15, jit=0) # pas japonais
    # Puits aux vœux, arbre à vœux, banc
    x, z = PUITS; P(x, z, 0, 1, puits_voeux, .1); W.mobiles['toit_puits'].append((x, .1 + 3.1, z, 0, .9)); W.mobiles['seau'].append((x + .1, 2.65, z, 0, 1)); W.mobiles['manivelle'].append((x + 1.5, 2.65, z, 0, 1)); W.ancres['enseigne-P'] = [(x + 2.7, 3.7, z + .4)]; W.ancres['puits'] = [(x, 1.08, z)]
    terre(W, x - .6, z + 1.0, 3.2, 2.3); W.modele('saule', saule); W.modele('geant', geant); W.modele('lotus', lotus); [W.copie('saule', a, b, s, r, d=.1) for a, b, s, r in SAULES]
    for i in range(12): a = i * 2.4 + .5; r = 1.6 + .85 * ((i * .618) % 1); s = SAULES[1]; W.mobiles['voeu'].append((round(s[0] + math.cos(a) * r * s[2], 3), round(1.75 + .8 * ((i * .37) % 1), 3), round(s[1] + math.sin(a) * r * s[2], 3), round(-a + PI / 2, 3), 1.15))
    s = SAULES[1]; [lampion(W.A(s[0], s[1]), (s[0] + math.cos(a) * 2.0, h, s[1] + math.sin(a) * 2.0), LUEURS[i], .85, 26 if i < 2 else 0) for i, (a, h) in enumerate(((2.3, 2.35), (.9, 2.1), (1.6, 2.7)))]; P(1.0, 15.0, .15, 1, banc_ami) if dist(1.0, 15.0) > 2.6 else None
    # Péage : rocher, trône, guérite, barrière du pont
    bx, bz = BARON; P(bx, bz, .1, .95, trone, .38); W.mobiles['grisou'].append((bx, .38 + .98, bz - .05, .1, .95)); W.mobiles['eclair'].append((bx + 1.55, 2.9, bz + .4, 0, .9)); P(2.15, -.95, -.12, 1, guerite, .3); P(1.15, .62, 0, 1, borne, .35); W.mobiles['lisse'].append((1.15, 1.95, .62, 0, 1))
    A = W.A(bx, bz); [rocher(A, (a, sol(a, b) - .1, b), r) for a, b, r in ((-3.0, -.4, .5), (-2.6, -2.2, .65), (.4, -3.2, .6), (3.2, -2.0, .55), (3.5, -.3, .4), (.5, 1.35, .3))]
    # Location de cygnes
    lx, lz = LOCATION; P(lx, lz, -.35, 1, cahute); terre(W, lx - .5, lz + .9, 2.1, 1.5); P(4.7, 9.9, PI, 1, lambda A: ponton(A, 3.4, 1.7, False), .02); W.mobiles['pedalo'].append((6.6, NAPPE - .22, 7.1, 2.2, .9)); W.mobiles['pedalo_duo'].append((.4, NAPPE - .22, 7.5, 0, .95)); P(3.75, 9.7, 0, 1, lambda A: mat_lampion(A, 2.9)); P(5.65, 9.7, 0, 1, lambda A: mat_lampion(A, 2.9)); guirlande(W, (3.75, 2.9, 9.7), (5.65, 2.9, 9.7), 3, .35, 18)
    # Guirlandes : du kiosque aux berges
    for (a, b), h, n in (((-15.6, .6), 3.3, 5), ((-9.0, -5.1), 3.3, 5)): P(a, b, 0, 1, lambda A: mat_lampion(A, h)); y = haut(a, b); d = np.array((a - kx, 0, b - kz)); d = d / np.linalg.norm(d) * 2.95; guirlande(W, (kx + d[0], yk + 2.95, kz + d[2]), (a, y + h, b), n, .55, 22)
    for x, z in ((-19.6, 3.4), (-3.3, 15.9 - .3)): dist(x, z) > 2.2 and P(x, z, 0, 1, lambda A: reverbere(A, O, 0, 45))
    # Nénuphars géants, lotus, rochers et galets de berge
    [W.copie('geant', x, z, s, r, y=NAPPE + .02) for x, z, s, r in GEANTS]; R = np.random.default_rng(5)
    for x, z, s in ((-13.7, 8.4, 1.0), (-15.4, 1.0, .9), (4.6, -.2, .8), (-2.8, 7.4, .8), (-11.3, 7.7, .8), (-16.6, 3.2, .9), (2.6, 9.6, .7), (-8.9, 8.2, .7), (-16.2, 8.0, .8)): W.copie('lotus', x, z, s, x, y=NAPPE + .06)
    for i in range(46):
        a = i / 46 * TAU + R.uniform(-.05, .05); x, z = ETANG[0] + math.cos(a) * ETANG[2] * 1.0, ETANG[1] + math.sin(a) * ETANG[3] * 1.0
        if dist(x, z) > 2.35 and not any(math.hypot(x - q, z - w) < r for q, w, r in ((4.7, 9, 2.2), (6.6, 7.1, 1.8))): rocher(W.A(x, z), (x, sol(x, z) - .08, z), R.uniform(.22, .55))
    # Bêtes posées et parcours
    W.mobiles['cane'].append((-12.6, NAPPE, -1.9, 0, 1.15)); W.mobiles['caneton'] += [(-12.6, NAPPE, -1.9 - .7 * i, 0, 1.15) for i in (1, 2, 3)]; W.ancres['etang-pads'] = [(x, NAPPE + .1, z, s) for x, z, s, _ in GEANTS]; W.ancres['kiosque'] = [(kx, sc, kz, ry)]
