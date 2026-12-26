"""Le Cimetière : l'enclos et son portail de fer, l'allée d'ifs, la chapelle et son clocheton, les caveaux, le perchoir d'Olga la Pie et son trésor, la cabane du jardinier.
Un lieu farceur, jamais lugubre : les fantômes jouent à cache-cache, un squelette salue du crâne, Olga compte ce qu'elle a volé."""
from socle import *
import socle
from moulin import tube, poutre, bonhomme, muret, barriere
from quai import anneau
from etang import etoile, lampion
from village import jardiniere
O = (0, 0, 0); CHAPELLE = (-31.7, 13.0); PORTAIL = (-31.0, 20.9); PERCHOIR = (-35.3, 14.7); CAVEAU = (-25.0, 19.2); CABANE = (-44.3, 10.4); LILA, GRIS, MENTHE = '#cbbff0', '#c3cbe6', '#7ff0dc'
VUES = dict(cimetiere=((-32, 13, 38), (-31, 2, 13), 42), allee=((-27.5, 6.5, 29), (-31.4, 2.0, 15), 42), pie=((-39, 5.5, 24), (-35.4, 2.6, 14.5), 42), caveaux=((-21, 6, 28), (-26, 1.4, 18), 42), fossoyeur=((-40, 6, 20), (-44, 1.4, 10), 42))
PLACE = [(*CHAPELLE, 4.4), (*PORTAIL, 2.4), (-31.4, 17.4, 3.4), (*PERCHOIR, 1.8), (*CAVEAU, 3.6), (*CABANE, 2.4), (-32.5, 6.6, 2.4)]
TOMBES = [(-28.2, 17.4, .2, 0), (-28.0, 19.8, -.1, 1), (-34.2, 18.2, .15, 2), (-35.6, 17.2 + 1.2, -.2, 0), (-22.6, 20.8, .1, 3), (-27.2, 21.4, 0, 2), (-29.8, 8.0, -.1, 1), (-34.9, 8.8, .12, 0), (-35.4, 6.0, -.1, 3), (-32.7, 5.0, .1, 1), (-35.6, 11.2, .2, 2), (-43.6, 15.4, .3, 0), (-43.2, 17.8, .1, 1), (-44.4, 5.6, .2, 3), (-37.8, 24.6, .1, 0), (-35.6, 26.4, -.2, 2), (-31.6, 27.9, .1, 1), (-28.2, 28.2, .15, 0), (-24.6, 28.6, -.1, 3)]
def relief(): socle.ADOUCI += [(*CHAPELLE, 3.2, .1), (*PORTAIL, 1.6, .03), (*CAVEAU, 2.4, .08), (*CABANE, 1.8, .3), (*PERCHOIR, 1.0, .05)]
def apres(W):
    for n, L in W.inst.items(): L[:] = [c for c in L if not any(math.hypot(c[0] - a, c[2] - b) < r for a, b, r in PLACE + [(x, z, 1.1) for x, z, *_ in TOMBES])]
    for x, z, k, n in ((-29.3, 10.4, 1, 'touffe'), (-33.9, 16.6, 1, 'bouquetB'), (-29.2, 15.6, 1, 'bouquetB'), (-22.6, 18.4, 1, 'touffe'), (-34.0, 7.0, 1, 'touffe'), (-26.2, 27.4, 1, 'bouquetB'), (-42.8, 13.4, 1, 'touffe'), (-31.0, 6.4, 1, 'champignon'), (-36.8, 26.6, 1, 'champignon')):
        if dist(x, z) > 2.4: W.copie(n, x, z, k, x, d=.03)
def ogive(A, p, w, h, c=MENTHE, power=0, cadre=CREME): # vitrail en ogive
    with A.at(p):
        R = w / 2; C = [(-R, 0), (R, 0), (R, h), (R * .72, h + R * .75), (0, h + R * 1.45), (-R * .72, h + R * .75), (-R, h)]; A.add('lumiere', [(0, h * .55, .03)] + [(x, y, .03) for x, y in C], [[0, i + 1, (i + 1) % 7 + 1] for i in range(7)], np.array([lin(c)] + [lin(('#a98bf0', c, '#6fb8ff')[i % 3]) for i in range(7)]), jit=0)
        boudin(A, [(x * 1.12, y + (.02 if y else -.05), .07) for x, y in C + [C[0]]], .085, cadre, 3); tube(A, (0, 0, .06), (0, h + R * 1.4, .06), .035, cadre, 6); tube(A, (-R, h, .06), (R, h, .06), .035, cadre, 6)
        if power: A.light((0, h * .6, .8), power, c, .35)
def chapelle(A):
    w, d, h = 3.3, 4.2, 2.5; F = d / 2; A.box('mur', w + .5, .9, d + .5, (0, .15, 0), b=.17, seg=3, jit=0); bloc(A, w, h, d, (0, .5, 0), '#d9d4f6', 1.9); pignon(A, w, d, 2.2, h + .52, 0, .45, .4, TURQ, galbe=.06, r=.16)
    porte(A, (0, .55, F + .03), 1.05, 1.1, '#7a4ac0'); [A.box('uni', 2.0 - i * .35, .22, .9 - i * .25, (0, .06 + i * .19, F + .55 - i * .12), b=.09, seg=2, tint=PIERRE, jit=0) for i in range(3)]; ogive(A, (0, 2.75, F + .02), .75, .55, power=14)
    for s in (-1, 1): # contreforts, vitraux de côté, lanternes
        for z in (-1.3, .0, 1.3): A.prism('uni', [(0, 0), (.62, 0), (.5, 1.2), (0, 2.2)], .42, (s * (w / 2 + .02), .3, z), (0, 0 if s > 0 else PI, 0), tint='#c4bbe8', jit=0)
        for z in (-.65, .65):
            with A.at((s * (w / 2 + .02), 0, z), s * PI / 2): ogive(A, (0, 1.35, 0), .55, .75, power=8)
        lanterne(A, (s * 1.05, 1.95, F + .32), .9, 24)
    # clocheton : quatre poteaux, clochette, flèche ; il chevauche le faîte
    with A.at((0, h + 2.45, 1.0)):
        A.box('uni', 1.25, .55, 1.25, (0, .05, 0), b=.1, seg=2, tint='#d9d4f6', jit=0); A.box('uni', 1.45, .15, 1.45, (0, .36, 0), b=.06, seg=2, tint=PIERRE, jit=0); [A.box('uni', .17, .9, .17, (x, .85, z), b=.05, seg=2, tint=CREME, jit=0) for x in (-.5, .5) for z in (-.5, .5)]; A.box('uni', 1.45, .15, 1.45, (0, 1.35, 0), b=.06, seg=2, tint=PIERRE, jit=0)
        A.lathe('uni', [(1.05, 1.4), (.72, 1.85), (.34, 2.6), (.06, 3.4), (.0005, 3.42)], 4, tint=TURQ, r=(0, 0, 0), sub=2, jit=0); lune_(A, (0, 3.7, 0), .26)
def lune_(A, p, R): from colline import lune; lune(A, p, R)
def clochette(A): A.lathe('uni', [(.27, -.5), (.3, -.46), (.2, -.2), (.12, -.05), (.0005, 0)], 18, tint=OR, jit=0); A.ball('uni', .07, (0, -.52, 0), n=9, tint=NOIR, jit=0)
def portail_fer(A):
    """deux piles couronnées d'une citrouille-lanterne, arceau de fer ; les battants sont ouverts"""
    for s in (-1, 1):
        A.box('mur', .95, 2.3, .95, (s * 1.65, 1.0, 0), b=.1, seg=3, jit=0); A.box('uni', 1.2, .24, 1.2, (s * 1.65, 2.2, 0), b=.1, seg=2, tint=PIERRE, jit=0); citrouille(A, (s * 1.65, 2.3, 0), .42, True); A.light((s * 1.65, 2.6, .8), 26, '#ffb04c', .2)
        with A.at((s * 1.15, 0, .1), -s * 1.9): # battant ouvert
            [tube(A, (-s * x, .12, 0), (-s * x, 1.25 + .3 * math.sin(x * 2.4), 0), .04, NOIR, 7) for x in np.linspace(.05, 1.05, 6)]; [tube(A, (0, y, 0), (-s * 1.08, y, 0), .045, NOIR, 7) for y in (.25, 1.05)]; [A.ball('uni', .075, (-s * x, 1.3 + .3 * math.sin(x * 2.4), 0), n=8, tint=OR, jit=0) for x in np.linspace(.05, 1.05, 6)]
    A.tube('uni', [(-1.6, 2.35, -.1), (-1.1, 3.0, -.1), (0, 3.35, -.1), (1.1, 3.0, -.1), (1.6, 2.35, -.1)], .07, 8, 4, NOIR, jit=0); A.tube('uni', [(-1.2, 2.35, -.1), (-.8, 2.75, -.1), (0, 2.98, -.1), (.8, 2.75, -.1), (1.2, 2.35, -.1)], .05, 8, 4, NOIR, jit=0); lune_(A, (0, 3.55, -.1), .3); [A.tube('uni', [(s * .25, 3.02, -.1), (s * .5, 3.12, -.1), (s * .55, 2.95, -.1)], .035, 6, 3, OR, jit=0) for s in (-1, 1)]
def grille_mur(W, P): # muret bas et piques de fer
    for (x0, z0), (x1, z1) in zip(P, P[1:]):
        y0, y1 = haut(x0, z0), haut(x1, z1); L = math.hypot(x1 - x0, z1 - z0); ry = -math.atan2(z1 - z0, x1 - x0); A = W.A(x0, z0); A.box('mur', L, .55, .42, ((x0 + x1) / 2, (y0 + y1) / 2 + .18, (z0 + z1) / 2), (0, ry, 0), b=.08, seg=2, jit=0); A.box('uni', L + .05, .14, .56, ((x0 + x1) / 2, (y0 + y1) / 2 + .5, (z0 + z1) / 2), (0, ry, 0), b=.06, seg=2, tint=PIERRE, jit=0)
        n = max(2, round(L / .36)); [(tube(A, (mix(x0, x1, t), mix(y0, y1, t) + .5, mix(z0, z1, t)), (mix(x0, x1, t), mix(y0, y1, t) + 1.12, mix(z0, z1, t)), .032, NOIR, 5), A.lathe('uni', [(.06, 0), (.0005, .15)], 6, (mix(x0, x1, t), mix(y0, y1, t) + 1.1, mix(z0, z1, t)), OR, jit=0)) for t in (np.arange(n) + .5) / n]; tube(A, (x0, y0 + .98, z0), (x1, y1 + .98, z1), .035, NOIR, 6)
        A.box('uni', .5, 1.35, .5, (x0, y0 + .5, z0), (0, ry, 0), b=.1, seg=2, tint='#d9cdf0', jit=0); A.ball('uni', .2, (x0, y0 + 1.3, z0), n=12, tint=PIERRE, jit=0)
def if_taille(k): # if en pot de terre, taillé : cône, spirale ou boules
    def f(A):
        A.lathe('uni', [(.0005, -.05), (.4, -.05), (.52, .4), (.56, .48), (.0005, .44)], 18, tint='#ff8a5c', jit=0); G = ('#2fa060', '#46b970')
        if k == 0: A.lathe('uni', [(.0005, .4), (.52, .5), (.56, .75), (.38, 1.4), (.16, 2.1), (.0005, 2.25)], 20, tint=G[0], sub=2, jit=.03)
        elif k == 1: [A.ball('uni', r, (0, y, 0), (1, .9, 1), 18, tint=G[i % 2], jit=.03) for i, (y, r) in enumerate(((.85, .52), (1.55, .4), (2.08, .27)))]
        else: A.lathe('uni', [(.0005, .4), (.3, .5), (.22, 1.4), (.06, 2.2)], 14, tint=G[0], jit=0); A.tube('uni', [(math.cos(t * 13) * mix(.42, .08, t), .6 + 1.6 * t, math.sin(t * 13) * mix(.42, .08, t)) for t in np.linspace(0, 1, 30)], .17, 9, 1, G[1], jit=.03)
    return f
def caveau(c, k): # petit temple : trois marches, deux colonnes, fronton
    def f(A):
        [A.box('uni', 2.9 - i * .3, .2, 2.7 - i * .3, (0, .05 + i * .18, .1 - i * .05), b=.08, seg=2, tint=(PIERRE, '#ddd0f4')[i % 2], jit=0) for i in range(3)]; A.box('mur', 2.0, 1.7, 1.7, (0, 1.3, -.2), b=.1, seg=3, jit=0); [A.lathe('uni', [(.0005, 0), (.2, 0), (.2, .1), (.14, .2), (.13, 1.45), (.2, 1.55), (.2, 1.68), (.0005, 1.68)], 14, (s * .82, .5, .82), CREME, jit=0) for s in (-1, 1)]
        A.box('uni', 2.3, .22, 2.3, (0, 2.25, 0), b=.08, seg=2, tint=PIERRE, jit=0); pignon(A, 1.9, 2.0, .65, 2.35, 0, .3, .15, c, galbe=.02, r=.1); A.box('uni', .8, 1.25, .1, (0, 1.1, .68), b=.05, seg=2, tint='#5a4a8c', jit=0); [tube(A, (x, .5, .75), (x, 1.7, .75), .03, OR, 6) for x in (-.2, 0, .2)]; etoile(A, (0, 2.6, 1.17), .16) if k else lune_(A, (0, 2.6, 1.17), .16); [bougies(A, (s * .95, .45, 1.2), i) for i, s in enumerate((-1, 1))]
    return f
def bougies(A, p, k=0, power=9):
    with A.at(p, k * 2.1): [(A.cyl('uni', r, r * 1.05, h, (x, h / 2, z), 12, b=.02, tint='#fff4dc', jit=0), A.lathe('lumiere', [(.0005, 0), (.045, .05), (.03, .12), (.0005, .2)], 8, (x, h + .02, z), '#ffc64a', jit=0)) for x, z, h, r in ((0, 0, .34, .09), (.2, .1, .22, .08), (-.12, .18, .16, .08))]
    A.light((p[0], p[1] + .55, p[2]), power, '#ffb765', .12)
def perchoir(A):
    """vieux tronc mauve à deux branches ; le nid déborde de ce qu'Olga a volé, une échelle pour les curieux"""
    T = '#8d6bb0'; A.tube('uni', [(0, -.2, 0), (.16, .9, .05), (-.1, 1.8, 0), (.05, 2.5, 0)], [.48, .32, .28, .3], 14, 5, T, jit=0); [A.tube('uni', [(math.sin(a) * .2, .4, math.cos(a) * .2), (math.sin(a) * .6, .1, math.cos(a) * .6), (math.sin(a) * .95, -.12, math.cos(a) * .95)], [.2, .15, .06], 9, 3, T, jit=0) for a in np.arange(5) / 5 * TAU]
    A.tube('uni', [(0, 1.7, 0), (.7, 2.1, .1), (1.15, 2.7, .1)], [.2, .15, .07], 9, 4, T, jit=0); [A.ball('uni', r, p, (1.1, .85, 1), 13, tint=c, jit=.03) for p, r, c in (((1.2, 2.95, .1), .42, '#b98bf0'), ((1.55, 2.7, .2), .28, '#cfa8ff'), ((.95, 2.75, -.1), .3, '#a878e8'))]
    for j in range(3): [A.tube('uni', [(math.sin(a) * .72, 2.48 + j * .13, math.cos(a) * .72), (math.sin(a + .35) * .8, 2.53 + j * .13, math.cos(a + .35) * .8), (math.sin(a + .75) * .72, 2.47 + j * .13, math.cos(a + .75) * .72)], .055, 6, 2, ('#a0714a', '#8a5a3a', '#b98658')[(i + j) % 3], jit=0) for i, a in enumerate(np.arange(10) / 10 * TAU)]
    A.lathe('uni', [(.7, 2.75), (.45, 2.6), (.0005, 2.55)], 18, tint='#8a5a3a', jit=0); [A.cyl('uni', .15, .15, .05, (math.sin(a) * .42, 2.82 + .05 * (i % 3), math.cos(a) * .42), 14, (.6 * math.sin(i), 0, .7), b=.02, tint=OR, jit=0) for i, a in enumerate(np.arange(8) / 8 * TAU)]
    with A.at((-.42, 2.85, .35), .4, 1, -.2): anneau(A, .17, .045, O, '#ffffff', (PI / 2, 0, 0), 16); A.cyl('uni', .16, .16, .02, O, 16, (PI / 2, 0, 0), b=.005, tint='#bff2ff', jit=0) # miroir
    with A.at((.45, 2.86, .32), .2): A.lathe('uni', [(.17, 0), (.2, .05), (.18, .13)], 14, tint=OR, jit=0); [A.ball('uni', .045, (math.sin(a) * .19, .18, math.cos(a) * .19), n=7, tint='#ff6f8e', jit=0) for a in np.arange(5) / 5 * TAU] # couronne
    tube(A, (.0, 2.75, .62), (.15, 3.1, .75), .025, '#dfe6ff', 6); A.ball('uni', .08, (.17, 3.16, .77), (1, 1.3, .5), 9, tint='#dfe6ff', jit=0)
    [tube(A, (x, -.05, 1.05), (x, 2.5, .62), .045, '#c98a55') for x in (.34, .74)]; [tube(A, (.34, .3 + i * .32, .99 - i * .055), (.74, .3 + i * .32, .99 - i * .055), .035, '#e3b077', 6) for i in range(7)]; A.box('uni', 1.0, .36, .09, (-.55, 1.25, .42), (0, 0, .08), b=.05, seg=2, tint='#d9a066', jit=0); [A.cyl('uni', .11, .11, .04, (-.8 + i * .25, 1.24 + i * .02, .5), 14, (PI / 2, 0, 0), b=.015, tint=OR, jit=0) for i in range(3)]
def olga(A): # corps : ventre blanc, queue longue, chaussée de rayures
    N, B = '#2f3f86', '#4a78ea'; A.ball('uni', .4, (0, .52, 0), (.95, 1.05, 1.05), 22, tint=N, jit=0); A.ball('uni', .33, (0, .46, .15), (.9, 1, .9), 18, tint='#ffffff', jit=0); A.tube('uni', [(0, .42, -.3), (0, .32, -.7), (0, .42, -1.15)], [.13, .13, .06], 11, 3, B, jit=0); anneau(A, .24, .05, (0, .84, .04), '#ff6f8e', (.15, 0, 0), 18); A.cyl('uni', .09, .09, .04, (0, .74, .37), 12, (PI / 2, 0, 0), b=.01, tint=OR, jit=0)
    for s in (-1, 1): [A.tube('uni', [(s * .15, .22, .03), (s * .15, .02, .05)], .035, 6, 1, OR, jit=0), A.ball('uni', .07, (s * .15, .02, .1), (1, .5, 1.6), 8, tint=OR, jit=0)]
def tete_olga(A):
    N = '#2f3f86'; A.ball('uni', .3, (0, .2, .02), n=20, tint=N, jit=0); A.lathe('uni', [(.0005, 0), (.1, 0), (.07, .2), (.0005, .36)], 12, (0, .16, .25), OR, r=(PI / 2, 0, 0), sub=1, jit=0)
    for s in (-1, 1): A.ball('uni', .1, (s * .13, .28, .21), (1, 1.2, .6), 13, tint='#ffffff', jit=0); A.ball('uni', .05, (s * .12, .28, .275), (1, 1.2, .5), 9, tint='#14163a', jit=0); A.tube('uni', [(s * .05, .4, .24), (s * .2, .43, .2)], .025, 6, 1, N, jit=0)
    [A.tube('uni', [(0, .44, 0), (k * .07, .62, -.06)], [.05, .015], 6, 1, '#4a78ea', jit=0) for k in (-1, 0, 1)]
def aile_olga(s): return lambda A: (A.ball('uni', .3, (s * .06, -.12, -.04), (.33, .95, 1.15), 15, tint='#4a78ea', jit=0), A.ball('uni', .17, (s * .1, -.05, .04), (.3, .8, 1.1), 10, tint='#ffffff', jit=0))
def fantome(k): # goutte blanche, bas en vagues, joues roses
    def f(A):
        n = 28; V = []; prof = [(.0, 1.3), (.2, 1.27), (.38, 1.1), (.46, .85), (.48, .55), (.54, .25), (.6, .02)]; m = len(prof)
        for j, (r, y) in enumerate(prof):
            for i in range(n): a = i / n * TAU; o = (j / (m - 1)) ** 4; q = r * (1 + .1 * o * math.cos(a * 6)) + .001; V.append((math.sin(a) * q, y - .1 * o * math.cos(a * 6), math.cos(a) * q))
        F = [[(j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n, j * n + i] for j in range(m - 1) for i in range(n)]; c = ('#fbfaff', '#e8f6ff', '#fff0fa')[k]; A.add('uni', V, F, c, jit=0); A.lathe('uni', [(.56, .1), (.0005, .3)], 20, tint='#c9c4ee', jit=0)
        for s in (-1, 1): A.ball('uni', .065, (s * .15, .9, .4), (1, 1.5, .6), 11, tint='#3a3468', jit=0); A.ball('uni', .07, (s * .27, .76, .37), (1.2, .7, .4), 9, tint='#ffb0c8', jit=0); A.ball('uni', .13, (s * .5, .62, .12), (1.3, .8, .8), 11, (0, 0, s * .5), tint=c, jit=0)
        A.ball('uni', .06, (0, .74, .44), (1, 1.2 if k else .6, .5), 10, tint='#ff6f8e', jit=0)
        if k == 1: A.lathe('uni', [(.0005, 0), (.36, 0), (.36, .04), (.2, .05), (.2, .34), (.0005, .35)], 18, (.06, 1.24, 0), '#5a4a9a', r=(0, 0, -.18), jit=0); anneau(A, .21, .03, (.07, 1.32, 0), '#ff6f8e', (0, 0, -.18), 16)
        if k == 2: [A.ball('uni', .1, (s * .13, 1.3, .1), (1.2, .8, .5), 9, (0, 0, s * .4), tint='#ff6fa0', jit=0) for s in (-1, 1)]; A.ball('uni', .05, (0, 1.3, .14), n=8, tint='#ff9dba', jit=0)
    return f
OS = '#fff8ea'
def squelette(A): # assis sur sa tombe, nœud papillon
    A.tube('uni', [(0, .1, 0), (0, .5, -.03), (0, .82, 0)], .06, 8, 2, OS, jit=0); [anneau(A, r, .04, (0, y, .03), OS, n=16) for y, r in ((.36, .17), (.5, .21), (.64, .2))]; A.ball('uni', .17, (0, .1, 0), (1.3, .6, .9), 12, tint=OS, jit=0)
    for s in (-1, 1): A.tube('uni', [(s * .12, .08, .05), (s * .15, .08, .48), (s * .15, -.32, .52)], .05, 7, 1, OS, jit=0); A.ball('uni', .1, (s * .15, -.36, .6), (1, .6, 1.6), 9, tint='#ff6f5e', jit=0); A.ball('uni', .08, (s * .1, .78, .14), (1.3, .8, .5), 8, (0, 0, s * .3), tint='#ff6f8e', jit=0)
def crane(A): A.ball('uni', .27, (0, .24, 0), (1, .95, 1), 18, tint=OS, jit=0); A.box('uni', .26, .16, .24, (0, .05, .07), b=.05, seg=2, tint=OS, jit=0); [(A.ball('uni', .075, (s * .1, .24, .22), (1, 1.15, .6), 11, tint='#3a3468', jit=0), A.ball('uni', .022, (s * .09, .26, .27), n=6, tint=MENTHE, jit=0)) for s in (-1, 1)]; A.ball('uni', .03, (0, .15, .27), n=7, tint='#3a3468', jit=0); [A.box('uni', .012, .07, .02, (x, .05, .19), b=.004, seg=1, tint='#3a3468', jit=0) for x in (-.06, 0, .06)]; A.lathe('uni', [(.0005, 0), (.31, 0), (.31, .04), (.19, .05), (.19, .26), (.0005, .27)], 18, (0, .44, -.02), '#3a3468', r=(-.1, 0, .12), jit=0)
def bras_os(A): A.tube('uni', [(0, 0, 0), (0, -.25, .03), (0, -.44, .12)], .042, 7, 2, OS, jit=0); [A.ball('uni', .04, (x, -.5, .15), (1, 1.6, 1), 7, tint=OS, jit=0) for x in (-.05, 0, .05)]
def cabane_f(A): # cabane du jardinier : planches, toit de guingois, outils, brouette de citrouilles
    A.box('mur', 2.5, .5, 2.3, (0, .05, 0), b=.12, seg=2, jit=0); A.box('uni', 2.2, 1.7, 2.0, (0, 1.1, 0), (0, 0, .02), b=.08, seg=2, tint='#a98bd0', jit=0); [A.box('uni', .05, 1.7, 2.04, (x, 1.1, 0), (0, 0, .02), b=.02, seg=1, tint='#8468b0', jit=0) for x in np.linspace(-.9, .9, 7)]; fronton(A, 2.2, 1.12, 1.9, .98, '#a98bd0'); pignon(A, 2.2, 2.0, 1.2, 1.95, 0, .4, .35, '#ff9a4a', galbe=.12, r=.11); porte(A, (-.4, .28, 1.04), .75, .9, '#4fb8a8'); fenetre(A, (.62, .95, 1.02), 0, .5, .4, power=14); lanterne(A, (.2, 1.6, 1.3), .7, 18); cheminee(A, (.6, 2.2, -.4), 1.1, .4)
    [tube(A, (1.25, .0, z), (1.12, 1.6, z), .035, '#c98a55') for z in (.3, .6)]; A.box('uni', .06, .34, .26, (1.27, .1, .3), b=.03, seg=1, tint='#8f9ad0', jit=0); [tube(A, (1.27, 0, .5 + i * .07), (1.24, .3, .6), .015, NOIR, 4) for i in range(4)]; citrouille(A, (-1.5, 0, .9), .38, ry=.4); citrouille(A, (-1.75, 0, .3), .28, True, .6); citrouille(A, (1.5, 0, 1.2), .32, ry=1)
def statue(A): # ange joufflu à la trompette
    A.box('uni', 1.3, .4, 1.3, (0, .1, 0), b=.12, seg=2, tint='#c4bbe8', jit=0); A.lathe('uni', [(.0005, .3), (.46, .3), (.36, .55), (.34, 1.0), (.46, 1.15), (.0005, 1.18)], 20, tint=PIERRE, jit=0); A.lathe('uni', [(.0005, 1.15), (.34, 1.15), (.26, 1.6), (.15, 1.88), (.0005, 1.9)], 18, tint=GRIS, jit=0); A.ball('uni', .24, (0, 2.08, 0), n=16, tint=GRIS, jit=0); A.lathe('uni', [(.03, 0), (.05, .5), (.15, .68)], 12, (0, 2.03, .2), OR, r=(PI / 2 - .3, 0, 0), jit=0); [A.ball('uni', .3, (s * .36, 1.72, -.18), (1.1, 1.1, .3), 13, (0, 0, s * .5), tint='#ffffff', jit=0) for s in (-1, 1)]; anneau(A, .17, .03, (0, 2.42, 0), OR, n=18)

def construire(W):
    P = lambda x, z, ry, s, fn, y=None: W.pose(x, z, ry, s, fn, 0, y=y)
    for n, f in dict(fantomeA=fantome(0), fantomeB=fantome(1), fantomeC=fantome(2), olga=olga, tete_olga=tete_olga, aile_olga_g=aile_olga(-1), aile_olga_d=aile_olga(1), squelette=squelette, crane=crane, bras_os=bras_os, clochette=clochette, jardinier_c=bonhomme('#7a5ad0', '#ffd9a0', 'paille')).items(): W.mobile(n, f)
    x, z = CHAPELLE; P(x, z, .06, 1, chapelle); y = haut(x, z); W.mobiles['clochette'].append((x + .06, y + 2.45 + 2.5 + 1.25, z + 1.0, .06, 1)); W.ancres['clocheton'] = [(x, y + 7, z + 1.0)]
    px, pz = PORTAIL; P(px, pz, .3, 1, portail_fer)
    # allée : dalles et ifs taillés jusqu'à la chapelle
    n = 7
    for i in range(n): t = i / (n - 1); a, b = mix(px, x, t) , mix(pz + .6, z + 3.3, t); W.A(a, b).box('uni', 1.5 - .1 * (i % 2), .14, .62, (a, haut(a, b) + .03, b), (0, .1 * (-1) ** i, 0), b=.06, seg=2, tint=(PIERRE, '#ddd0f4', '#c9bfe6')[i % 3], jit=0)
    for i, (t, s) in enumerate((t, s) for t in (.25, .62, .98) for s in (-1, 1)): a, b = mix(px, x, t) + s * 1.45, mix(pz, z + 3.0, t); P(a, b, 0, .95, if_taille(i // 2))
    # enclos : le long de l'intérieur du chemin
    C = [cases[C0['cimetiere'] + i] for i in range(0, 7)]; cx, cz = -31.0, 13.5; Q = []
    for c in C: d = math.hypot(c['x'] - cx, c['z'] - cz); Q.append((c['x'] + (cx - c['x']) / d * 2.55, c['z'] + (cz - c['z']) / d * 2.55))
    grille_mur(W, [Q[0], (Q[1][0], Q[1][1]), (-27.6, 22.0), (px + 2.25, pz + .1)]); grille_mur(W, [(px - 2.25, pz - .25), Q[3], Q[4], (-36.4, 12.6)]); grille_mur(W, [(-36.6, 10.2), Q[6]])
    # Olga
    ox, oz = PERCHOIR; yo = haut(ox, oz); P(ox, oz, -.25, 1, perchoir); W.mobiles['olga'].append((ox, yo + 2.86, oz - .05, -.3, 1.25))
    # Caveaux, tombes, bougies, statue
    P(*CAVEAU, .12, 1, caveau(PRUNE, 0)); P(-22.4, 17.2 + .2, -.25, .85, caveau('#4a8fe8', 1)) if dist(-22.4, 17.4) > 3.2 else None; P(-32.5, 7.2, 0, .95, statue)
    for i, (a, b, ry, k) in enumerate(TOMBES):
        if dist(a, b) < 2.45: continue
        P(a, b, ry, 1.0, lambda A: tombe(A, k)); i % 2 or bougies(W.A(a, b), (a + .3, haut(a, b) + .02, b + .55), i, 10 if i % 4 == 0 else 5)
        if i % 3 == 0: [fleur(W.A(a, b), (a - .4 + j * .2, haut(a, b), b + .5), .6, c) for j, c in enumerate(('#c07bff', '#ffffff'))]
    P(-26.6, 16.4, .5, 1, lambda A: (tombe(A, 1))); W.mobiles['squelette'].append((-29.7 + .2, haut(-29.6, 18.6) + .62, 18.7, .3, 1)); P(-29.5, 18.6, .3, 1, lambda A: A.box('uni', 1.5, .62, .9, (0, .28, 0), b=.14, seg=3, tint=GRIS, jit=0))
    # Cabane du jardinier
    hx, hz = CABANE; P(hx, hz, .75, 1, cabane_f); W.ancres['fumee'] = W.ancres.get('fumee', []) + [(hx + .2, haut(hx, hz) + 3.8, hz - .7)]; W.mobiles['jardinier_c'].append((-42.5, haut(-42.5, 7.6), 7.6, .6, .88)) if dist(-42.5, 7.6) > 2.1 else None
    for a, b, r in ((-43.2, 3.4, 1), (-41.8, 21.4, 1.05), (-20.6, 27.6, .95)):
        if dist(a, b) > 2.6: arbre_mort(W.A(a, b), (a, haut(a, b), b), r, a)
    W.ancres['fantomes'] = [(a, haut(a, b), b) for a, b, *_ in TOMBES if dist(a, b) >= 2.45]
