"""Le Phare : la place du départ, son arche et ses drapeaux ; le phare sur son rocher, la maison du gardien accolée, la rampe à signaux, le petit amer.
Tout sert : on part et on revient sous l'arche, le gardien salue ceux qui bouclent la carte, son faisceau balaie l'île la nuit."""
from socle import *
import socle
from moulin import tube, poutre, bonhomme, muret, barriere, pile_planches
from quai import anneau, glene, bouee_mur, ancre, casier, dallage
from etang import etoile, lampion, guirlande, mat_lampion
from village import auvent, jardiniere, bonhomme_enfant
ALLEES = [(cases[a], cases[b]) for a, b in zip(socle.ALLEE, socle.ALLEE[1:])]
O = (0, 0, 0); PHARE = (9.6, 11.6); ARCHE = (-44.9, -20.4); BLANC, ROUGE_ = '#fffaf0', '#ff5f52'
VUES = dict(pre=((-19, 9, -20), (-19.5, .5, -32), 42), phare=((6, 10, 33), (5.5, 3.6, 14), 42), phare2=((2.5, 6, 22), (8.6, 3.4, 11), 42), gardien=((13.5, 5.6, 21), (8.8, 2.4, 11.6), 42), depart=((-48.5, 9.9, -3.4), (-48.5, 1.2, -17.4), 42), depart2=((-60, 11, -6), (-46.5, 1, -19), 42), depart3=((-34, 14, -4), (-45, 1, -19), 42), cap=((-19, 14, 52), (-19, .5, 31), 42), boutique=((-14, 7, 24), (-18, 1.4, 14), 42), boutique2=((31, 7, 9), (27.6, 1.4, -2.5), 42))
PLACE = [(*PHARE, 4.6), (2.0, 17.0, 4.2), (-48.5, -16.8, 7.4), (-48.5, -8.6, 3.0), (-45.4, -24.6, 1.6), (6.2, 15.4, 2.4), (13.0, 14.2, 1.4), (31.4, 17.0, 3.0), (-19.4, 28.6, 1.8)]
def relief(): socle.ADOUCI += [(-48.5, -16.8, 6.2, .16), (-44.7, -20.6, 2.6, .12), (*PHARE, 3.6, .35), (2.0, 17.0, 3.2, .03), (6.4, 14.6, 1.8, .15)]
def apres(W):
    for n, L in W.inst.items(): L[:] = [c for c in L if not any(math.hypot(c[0] - a, c[2] - b) < r for a, b, r in PLACE) and not (c[0] < -39.5 and dist(c[0], c[2], ALLEES) < (3.4 if n.startswith(('arbre', 'sapin')) else 2.5))]
    for x, z, k, n in ((-1.3, 16.0, 1, 'bouquetA'), (4.6, 13.0, 1, 'bouquetB'), (5.4, 17.6, .9, 'bouquetA'), (12.6, 12.4, 1, 'touffe'), (7.0, 16.2, 1, 'touffe'), (12.0, 9.0, 1, 'bouquetB'), (1.7, 18.0, 1.1, 'bouquetB'), (2.7, 17.3, 1.1, 'bouquetA'), (1.2, 16.9, 1, 'touffe'), (3.3, 18.4, 1, 'touffe'),
        (-41.9, -14.4, 1.1, 'bouquetA'), (-41.2, -17.4, 1.1, 'bouquetB'), (-41.0, -12.6, 1, 'touffe'), (-47.6, -23.7, 1, 'bouquetB'), (-43.0, -23.9, 1, 'touffe'), (-44.4, -10.4, 1, 'bouquetA')):
        if dist(x, z) > 2.4: W.copie(n, x, z, k, x, d=.03)
def rocher_phare(A): # enrochement en gros blocs ronds, sous le soubassement
    R = np.random.default_rng(4)
    for i in range(15): a = i / 15 * TAU; r = 2.75 + .35 * (i % 3); A.ball('uni', R.uniform(.55, .95), (math.sin(a) * r, .05, math.cos(a) * r), (1.2, .8, 1), 16, (0, a, 0), tint=('#c3b5e8', '#b3a4de', '#d0c4ee')[i % 3], jit=.03)
R_ = lambda y: 2.1 - (y - 1.5) * .1; BANDES = np.linspace(1.5, 8.3, 7)
def bande(A, i): A.lathe('platre' if i % 2 == 0 else 'uni', [(R_(BANDES[i]) + (.05 if i % 2 else 0), BANDES[i]), (R_(BANDES[i + 1]) + (.05 if i % 2 else 0), BANDES[i + 1])], 40, tint=BLANC if i % 2 == 0 else ROUGE_, jit=0)
def phare_neuf(A):
    """le pied : enrochement, soubassement, porte et perron ; le fût et la lanterne sont mobiles, le phare se replie quand il cacherait un joueur"""
    rocher_phare(A); A.lathe('mur', [(2.75, -.3), (2.65, .4), (2.45, 1.3)], 40, tint='#ffffff', jit=0); A.lathe('uni', [(2.4, 1.2), (2.62, 1.26), (2.62, 1.46), (2.0, 1.56)], 40, tint=PIERRE, sub=1, jit=0); bande(A, 0); A.lathe('uni', [(R_(BANDES[1]), BANDES[1]), (.0005, BANDES[1])], 40, tint=PIERRE, jit=0)
    with A.at((0, 1.42, 2.06)): porte(A, (0, 0, .05), 1.0, 1.15, '#4a8fe8'); etoile(A, (0, 1.95, .2), .2)
    for i in range(6): A.box('uni', 1.5 + .1 * i, .24, .42, (0, 1.32 - i * .22, 2.65 + i * .32), b=.08, seg=2, tint=(PIERRE, '#ddd0f4')[i % 2], jit=0)
    for s in (-1, 1): boudin(A, [(s * .85, 2.2, 2.6), (s * 1.1, 1.0, 4.3)], .07, NOIR, 1); [tube(A, (s * mix(.85, 1.1, t), mix(1.3, .1, t), mix(2.6, 4.3, t)), (s * mix(.85, 1.1, t), mix(2.2, 1.0, t), mix(2.6, 4.3, t)), .045, NOIR, 6) for t in (0, .5, 1)]
    A.light((0, 9.75, 1.6), 60, '#ffe49a', .4)
def phare_fut(A): # pivot en bas
    with A.at((0, -BANDES[1], 0)):
        [bande(A, i) for i in range(1, 6)]; [anneau(A, R_(b) + .03, .07, (0, b, 0), ('#ff8f7d', PIERRE)[k % 2], n=40) for k, b in enumerate(BANDES[1:-1])]
        for a, y in ((.0, 4.0), (.75, 5.6), (-.55, 6.7), (1.4, 3.6)): fenetre(A, (math.sin(a) * (R_(y + .3) - .03), y, math.cos(a) * (R_(y + .3) - .03)), a, .62, .6, power=9)
def phare_tete(A): # galerie, lanterne, coupole ; pivot sous la galerie
    y = 0; [A.box('uni', .2, .42, .5, (math.sin(a) * 1.55, y - .12, math.cos(a) * 1.55), (.35, a, 0), b=.07, seg=2, tint=ROUGE_, jit=0) for a in np.arange(12) / 12 * TAU]; A.lathe('uni', [(1.4, y), (2.05, y + .06), (2.1, y + .2), (2.0, y + .28), (1.7, y + .28), (1.4, y + .28), (1.16, y + .28), (.0005, y + .28)], 40, tint=PIERRE, jit=0)
    for i in range(18): a = i / 18 * TAU; tube(A, (math.sin(a) * 1.95, y + .25, math.cos(a) * 1.95), (math.sin(a) * 1.95, y + .95, math.cos(a) * 1.95), .035, NOIR, 6)
    [anneau(A, 1.95, r, (0, h, 0), NOIR, n=36) for h, r in ((y + .95, .05), (y + .6, .03))]; A.lathe('uni', [(1.12, y + .25), (1.12, y + .7), (1.2, y + .76), (.0005, y + .76)], 32, tint=ROUGE_, jit=0)
    [tube(A, (math.sin(a) * 1.05, y + .7, math.cos(a) * 1.05), (math.sin(a) * 1.05, y + 2.15, math.cos(a) * 1.05), .05, BLANC, 7) for a in np.arange(8) / 8 * TAU]; anneau(A, 1.05, .05, (0, y + 1.45, 0), BLANC, n=32)
    A.lathe('uni', [(1.05, y + 2.1), (1.32, y + 2.12), (1.34, y + 2.26), (1.12, y + 2.5), (.75, y + 2.95), (.3, y + 3.25), (.0005, y + 3.32)], 34, tint=ROUGE_, sub=2, jit=0); [A.tube('uni', [(math.sin(a) * r, h, math.cos(a) * r) for r, h in ((1.33, y + 2.28), (1.13, y + 2.54), (.76, y + 2.99), (.3, y + 3.28))], .045, 7, 2, OR, jit=0) for a in np.arange(8) / 8 * TAU]; epi(A, (0, y + 3.25, 0), .75)
def optique(A): # lentille à échelons ; tourne sur elle-même
    A.lathe('uni', [(.0005, -.75), (.5, -.75), (.3, -.55), (.0005, -.5)], 20, tint=OR, jit=0)
    for s in (-1, 1): A.cyl('lumiere', .5, .5, .12, (0, 0, s * .32), 26, (PI / 2, 0, 0), b=.04, tint='#fff2b0', jit=0); [anneau(A, r, .035, (0, 0, s * .4), OR if r > .4 else '#ffffff', (PI / 2, 0, 0), 24) for r in (.2, .35, .52)]
    A.ball('lumiere', .28, O, n=16, tint='#ffd45a', jit=0)
def maison_gardien(A):
    w, d = 3.5, 3.0; F = d / 2; A.box('mur', w + .35, 1.0, d + .35, (0, .1, 0), b=.15, seg=3, jit=0); bloc(A, w, 1.9, d, (0, .5, 0), '#fff4e4', 1.5); pignon(A, w, d, 1.8, 2.42, 0, .45, .4, '#4a8fe8', galbe=.1, r=.14)
    porte(A, (-.75, .5, F + .03), .85, 1.0, ROUGE_); fenetre(A, (.75, 1.1, F), 0, .85, .7, power=12); jardiniere(A, (.75, .92, F + .34), 1.05); bouee_mur(A, (0, 3.0, F + .06), 0); [A.box('uni', 1.4 - i * .3, .22, .7 - i * .2, (-.75, .1 + i * .18, F + .45 - i * .1), b=.09, seg=2, tint=PIERRE, jit=0) for i in (0, 1)]; fenetre(A, (w / 2, 1.2, 0), PI / 2, .75, .6, power=7); cheminee(A, (.9, 3.0, -.5), 1.9, .58); lanterne(A, (.05, 2.0, F + .3), .8, 20)
    A.box('uni', 1.5, .1, .42, (.6, .5, F + .75), b=.04, seg=1, tint='#d9a066', jit=0); [A.box('uni', .12, .4, .36, (x, .25, F + .75), b=.04, seg=1, tint=BOISF, jit=0) for x in (.05, 1.15)]
def arche(A):
    """grande arche du départ : deux tours carrées, un arc de comète, des fanions ; sans texte"""
    for s in (-1, 1):
        with A.at((s * 2.75, 0, 0)):
            A.box('uni', 1.7, .5, 1.6, (0, .15, 0), b=.15, seg=3, tint='#d9cdf0', jit=0); A.box('mur', 1.25, 3.0, 1.15, (0, 1.8, 0), b=.12, seg=3, jit=0); A.box('uni', 1.65, .3, 1.55, (0, 3.35, 0), b=.12, seg=3, tint=PIERRE, jit=0); [A.box('uni', .34, .42, .34, (x, 3.68, z), b=.09, seg=2, tint=PIERRE, jit=0) for x in (-.6, .6) for z in (-.55, .55)]
            A.box('uni', .72, 1.5, .1, (0, 1.95, .62), b=.04, seg=2, tint=(BLEU, ROUGE_)[s > 0], jit=0); A.prism('uni', [(-.36, 0), (.36, 0), (0, -.38)], .1, (0, 1.22, .62), tint=(BLEU, ROUGE_)[s > 0], jit=0); etoile(A, (0, 2.1, .7), .26); lanterne(A, (0, 4.05, 0), 1.35, 46); buisson(A, (s * .1, .3, 1.15), .42, '#ff6fa0')
    P_ = lambda R, w: [(math.cos(a) * R, 3.35 + math.sin(a) * (R - .75), 0) for a in np.linspace(PI, 0, 15)]; A.tube('uni', P_(2.5, 0), .3, 14, 2, PRUNE, jit=0); A.tube('uni', [(x, y + .3, z) for x, y, z in P_(2.55, 0)], .12, 10, 2, OR, jit=0); [A.ball('lumiere', .13, (x, y - .05, .3), n=10, tint=('#ffd45a', '#ff9ab0', '#8fe6ff')[i % 3], jit=0) for i, (x, y, z) in enumerate(P_(2.5, 0)[1:-1])]
    for x0, dy, c in ((.35, .28, '#6fd0ff'), (.35, 0, OR), (.35, -.28, '#ff8fb8')): A.tube('uni', [(x0, 5.75 + dy * .5, .05), (-.7, 5.8 + dy * .9, .05), (-1.7, 5.5 + dy * 1.2, .05)], [.18, .14, .04], 10, 4, c, jit=0)
    etoile(A, (.75, 5.75, .05), .62)
COULEURS = ('#ff5a5f', '#2f8fff', '#35c46a', '#ffc62e', '#a76bff', '#ff8a2b', '#22c7c9', '#ff7fc4') # celles des joueurs, dans l'ordre de COLORS (content.js)
def esplanade(A):
    """la place du départ : rond de pierre au-dessus de la plage, étoile au milieu, une dalle par joueur, garde-corps bas côté mer"""
    R = 5.35; A.lathe('mur', [(R + .3, -1.7), (R + .22, -.9), (R + .1, -.22)], 72, tint='#ffffff', jit=0); A.lathe('uni', [(R - .28, -.03), (R - .24, .05), (R + .05, .08), (R + .22, .02), (R + .26, -.12), (R + .1, -.26)][::-1], 72, tint=PIERRE, sub=1, jit=0)
    k = UV['paves']; V = []; U = []; nu, nv = 64, 9
    for j in range(nv + 1):
        for i in range(nu + 1): a = i / nu * TAU; r = max(.01, (R - .2) * j / nv); x, z = math.sin(a) * r, math.cos(a) * r; V.append((x, 0, z)); U.append((x / k, -z / k))
    F = [[j * (nu + 1) + i, (j + 1) * (nu + 1) + i, (j + 1) * (nu + 1) + i + 1, j * (nu + 1) + i + 1] for j in range(nv) for i in range(nu)]; U = np.array(U); A.add('paves', V, F, '#ffeec9', [U[q] for q in F], jit=0)
    disque = lambda r, y, c, p=(0, 0, 0), n=48, e=.05: A.lathe('uni', [(r, p[1] - .02), (r, y - e * .5), (r - e, y), (.0005, y)], n, (p[0], 0, p[2]), c, jit=0)
    disque(1.95, .035, '#8f6fe0'); disque(1.78, .05, '#fff4dc'); A.prism('uni', [(math.sin(i * PI / 5) * (1.62 if i % 2 == 0 else .74), math.cos(i * PI / 5) * (1.62 if i % 2 == 0 else .74)) for i in range(10)][::-1], .05, (0, .055, 0), (-PI / 2, 0, 0), tint=OR, jit=0)
    for i, c in enumerate(COULEURS): a = i / 8 * TAU + TAU / 16; p = (math.cos(a) * DEPART_R, 0, math.sin(a) * DEPART_R); disque(.86, .06, '#ffffff', p, 40); disque(.72, .1, c, p, 40)
    # garde-corps : ouvert au nord-est, sous l'arche
    n = 17; T = [mix(-.08 * PI, 1.58 * PI, i / (n - 1)) for i in range(n)]; pt = lambda a, y, r=R - .02: (-math.sin(a) * r, y, -math.cos(a) * r)
    for i, a in enumerate(T):
        x, _, z = pt(a, 0); g = i % 4 == 0; A.box('uni', .5 if g else .34, 1.0 if g else .82, .5 if g else .34, (x, .42 if g else .36, z), (0, a, 0), b=.12, seg=3, tint=PIERRE, jit=0); A.ball('uni', .24 if g else .17, (x, 1.08 if g else .86, z), n=16, tint=OR if g else COULEURS[i % 8], jit=0)
        if i: b = T[i - 1]; m = (a + b) / 2; [A.tube('uni', [pt(b, y0), pt(m, y1), pt(a, y0)], e, 9, 5, c, jit=0) for y0, y1, e, c in ((.68, .56, .07, CREME), (.36, .28, .05, '#8f6fe0'))]
def valise(A, p, ry, c, c2, s=1): # bagages des arrivants
    with A.at(p, ry, s): A.box('uni', .8, .56, .3, (0, .3, 0), b=.1, seg=3, tint=c, jit=0); [A.box('uni', .09, .59, .33, (x, .3, 0), b=.03, seg=1, tint=c2, jit=0) for x in (-.22, .22)]; A.tube('uni', [(-.14, .57, 0), (-.1, .7, 0), (.1, .7, 0), (.14, .57, 0)], .035, 7, 4, c2, jit=0)
def place_depart(W):
    global DEPART_R
    D = socle.DEPART; x, y, z = D['x'], D['y'], D['z']; DEPART_R = 3.3; W.pose(x, z, 0, 1, esplanade, 0, y=y)
    ax, az = ARCHE; W.pose(ax, az, -PI / 4, .84, arche, 0, y=.12); k = math.sqrt(.5); biais = lambda dx, dz: ((dx - dz) * k, (dx + dz) * k) # l'arche et ses abords sont tournés vers le nord-est
    A = W.A(x, z) # coins de la place : bagages, bancs, lanternes, longue-vue
    valise(A, (x - 4.55, y, z - 1.1), 1.35, '#ff8a5c', '#8a4f38'); valise(A, (x - 4.4, y, z - .35), 1.1, '#4fb4ff', '#fff0dc', .82); valise(A, (x + 4.6, y, z + .5), -1.5, '#62cf7a', '#fff0dc')
    with A.at((x - 2.7, y, z - 3.7), -2.4, .8): longue_vue(A)
    mats = [(x + a, z + b) for a, b in (biais(-4.6, -4.6), biais(4.6, -4.6))]
    for (mx, mz), (a, b), r in zip(mats, (biais(-6.4, -1.4), (6.6, -6.7)), (-PI / 4, PI)): W.pose(mx, mz, 0, 1, lambda A: mat_lampion(A, 3.0)); W.lampe(x + a, z + b, r)
    # fanions, des tours de l'arche aux mâts puis le long de la place
    W.ancres['fanions'] = [[ax + biais(s * 2.3, .3)[0], 3.4, az + biais(s * 2.3, .3)[1], mx, 3.0 + haut(mx, mz), mz] for s, (mx, mz) in zip((-1, 1), mats)]
    for i, (x0, y0, z0, x1, y1, z1) in enumerate(W.ancres['fanions']):
        L = math.dist((x0, z0), (x1, z1)); m = max(4, round(L / .5)); f = lambda t: (mix(x0, x1, t), mix(y0, y1, t) - .3 * math.sin(t * PI), mix(z0, z1, t)); W.A(x0, z0).tube('uni', [f(t) for t in np.linspace(0, 1, 8)], .022, 5, 2, '#fff4d8', jit=0); ry = -math.atan2(z1 - z0, x1 - x0); [W.mobiles['fanion_' + 'rjbv'[(j + i) % 4]].append((*f((j + .5) / m), ry, 1)) for j in range(m)]
def fanion(c): return lambda A: [A.add('uni', [(-.22, 0, 0), (.22, 0, 0), (0, -.5, 0)], [[0, 2, 1]] if q else [[0, 1, 2]], c, jit=0, smooth=False) for q in (0, 1)]
def mat_signal(A): # mât à drapeaux marins, ses haubans et sa cloche de brume
    A.lathe('uni', [(.5, -.1), (.5, .16), (.4, .24), (.0005, .24)], 20, tint=PIERRE, jit=0); A.tube('uni', [(0, .1, 0), (0, 5.4, 0)], [.13, .07], 10, 1, BLANC, jit=0); poutre(A, (-1.0, 4.0, 0), (1.0, 4.0, 0), .1); A.ball('uni', .16, (0, 5.5, 0), n=12, tint=OR, jit=0); [tube(A, (s * .95, 4.0, 0), (s * .35, .2, 0), .02, '#f0d9a6', 5) for s in (-1, 1)]; A.lathe('uni', [(.26, -.34), (.2, -.12), (.1, 0), (.0005, .02)], 16, (.0, 1.75, .3), OR, jit=0); poutre(A, (0, 1.8, 0), (0, 1.8, .4), .08)
def drapeau_marin(c, c2, k): # pivot au mât, flotte vers +x
    def f(A):
        g = lambda u, v: (u * .85, -v * .55, .06 * math.sin(u * 5)); [A.grid('uni', g, 6, 3, c, jit=0, flip=q) for q in (True, False)]
        for q in (.015, -.015):
            if k == 0: A.box('uni', .28, .28, .02, (.42, -.27, q + .05), b=.01, seg=1, tint=c2, jit=0)
            elif k == 1: A.box('uni', .85, .17, .02, (.42, -.27, q + .04), b=.01, seg=1, tint=c2, jit=0)
            else: A.ball('uni', .15, (.42, -.27, q + .05), (1, 1, .2), 12, tint=c2, jit=0)
    return f
def longue_vue(A): # sur pied, au bord de la place
    [tube(A, (0, 1.05, 0), (math.sin(a) * .42, 0, math.cos(a) * .42), .045) for a in (0, 2.1, 4.2)]; A.lathe('uni', [(.0005, -.6), (.1, -.6), (.12, .1), (.17, .16), (.17, .75), (.2, .8), (.0005, .82)], 16, (0, 1.2, 0), OR, r=(PI / 2 - .25, 0, 0), jit=0)
def gardien(A):
    bonhomme('#2f5fae', '#ffd45a', 'nu')(A); A.lathe('uni', [(.36, 1.74), (.41, 1.8), (.38, 1.98), (.0005, 2.02)], 20, tint='#ffffff', jit=0); A.lathe('uni', [(.0005, 0), (.26, 0), (.26, .05), (.0005, .06)], 14, (0, 1.77, .27), '#2f3f7a', jit=0); etoile(A, (0, 1.89, .39), .09); [A.ball('uni', r, (x, y, .2), n=13, tint='#ffffff', jit=0) for x, y, r in ((0, 1.27, .24), (-.18, 1.36, .17), (.18, 1.36, .17))]
def goeland_plongeur(A): pass
def boutique(c1, c2, motif):
    """étal en dur : socle, comptoir, étagères pleines, toit de toile, enseigne"""
    def f(A):
        A.box('uni', 3.6, .3, 2.5, (0, .02, 0), b=.1, seg=2, tint='#e2d8f0', jit=0); [poutre(A, (x, .1, z), (x, 2.55 if z < 0 else 2.2, z), .19, CREME) for x in (-1.55, 1.55) for z in (-.95, .95)]; A.box('uni', 3.1, 2.2, .14, (0, 1.25, -.98), b=.05, seg=2, tint=c2, jit=0)
        A.box('uni', 3.3, .85, .7, (0, .55, .85), b=.1, seg=2, tint='#d9a066', jit=0); A.box('uni', 3.55, .14, .9, (0, 1.02, .88), b=.06, seg=2, tint=BOISF, jit=0); [A.box('uni', .06, .8, .74, (x, .55, .85), b=.02, seg=1, tint='#b87a48', jit=0) for x in np.linspace(-1.3, 1.3, 7)]
        for y in (1.35, 1.95): A.box('uni', 2.9, .08, .42, (0, y, -.75), b=.03, seg=1, tint=BOISF, jit=0)
        for i in range(8): # bibelots : fioles, boîtes, dés
            x, y = -1.25 + (i % 4) * .82, (1.4, 2.0)[i // 4]; c = ('#ff7d9a', '#ffc02e', '#4fb4ff', '#62cf5a', '#c07bff')[i % 5]
            if i % 3 == 0: A.lathe('uni', [(.0005, 0), (.13, 0), (.16, .13), (.06, .28), (.06, .38), (.0005, .38)], 12, (x, y, -.7), c, jit=0)
            elif i % 3 == 1: A.box('uni', .28, .28, .28, (x, y + .14, -.7), (0, .4, 0), b=.05, seg=2, tint=c, jit=0); A.box('uni', .3, .07, .3, (x, y + .14, -.7), (0, .4, 0), b=.02, seg=1, tint='#ffffff', jit=0)
            else: A.ball('uni', .16, (x, y + .16, -.7), n=12, tint=c, jit=0)
        n = 9; g = lambda i: lambda u, v: (-1.95 + (i + u) * 3.9 / n, 2.75 - v * .62 - .1 * math.sin(v * PI), -1.25 + v * 2.85)
        for i in range(n): t = c1 if i % 2 == 0 else '#fffaf0'; [A.grid('uni', g(i), 2, 7, t, jit=0, flip=q) for q in (True, False)]; A.ball('uni', 1.95 / n, (-1.95 + (i + .5) * 3.9 / n, 2.07, 1.6), (1, 1.0, .3), 10, tint=t, jit=0)
        boudin(A, [(-1.95, 2.78, -1.25), (1.95, 2.78, -1.25)], .09, c1, 1); [lanterne(A, (s * 1.75, 1.75, 1.25), .85, 26) for s in (-1, 1)]; poutre(A, (0, 2.5, -1.0), (0, 3.4, -1.0), .13); A.cyl('uni', .52, .52, .14, (0, 3.45, -.95), 28, (PI / 2, 0, 0), b=.05, tint='#fff4e0', jit=0); anneau(A, .52, .06, (0, 3.45, -.88), OR, (PI / 2, 0, 0), 28); motif(A)
        for i in range(4): x = -1.1 + i * .7; A.lathe('uni', [(.0005, 0), (.2, 0), (.24, .16), (.0005, .16)], 14, (x, 1.09, .95), '#c98a55', jit=0); [A.ball('uni', .09, (x + dx, 1.28, .95 + dz), n=9, tint=('#ff6f5e', '#ffc02e', '#8fdc6a', '#c9a5ff')[i], jit=0) for dx, dz in ((-.08, 0), (.08, .05), (0, -.08), (.02, .1))]
        caisse(A, (-2.15, 0, .3), .62, .3); tonneau(A, (2.2, 0, .1), .8); caisse(A, (-2.05, .62, .3), .42, .8)
    return f
def m_de(A): A.box('uni', .42, .42, .1, (0, 3.45, -.83), (0, 0, .2), b=.08, seg=2, tint='#ff5f7a', jit=0); [A.ball('uni', .05, (x, 3.45 + y, -.76), n=8, tint='#ffffff', jit=0) for x, y in ((0, 0), (-.12, .1), (.12, -.1))]
def m_fiole(A): A.lathe('uni', [(.0005, -.26), (.2, -.26), (.24, -.08), (.08, .12), (.08, .28), (.0005, .28)], 14, (0, 3.45, -.82), '#c07bff', s=(1, 1, .4), jit=0)
def marchand(c, ch):
    def f(A): bonhomme(c, '#ffffff', ch)(A)
    return f

def construire(W):
    P = lambda x, z, ry, s, fn, y=None: W.pose(x, z, ry, s, fn, 0, y=y)
    for n, f in dict(phare_fut=phare_fut, phare_tete=phare_tete, optique=optique, gardien=gardien, fanion_r=fanion('#ff6f7d'), fanion_j=fanion('#ffc62e'), fanion_b=fanion('#5fa8ff'), fanion_v=fanion('#62cf7a'), pavillon1=drapeau_marin('#ffc62e', '#3a6fe0', 0), pavillon2=drapeau_marin('#ffffff', '#ff5f52', 1), pavillon3=drapeau_marin('#3a6fe0', '#ffffff', 2), marchand1=marchand('#8f5fd6', 'paille'), marchand2=marchand('#ff8a5c', 'beret')).items(): W.mobile(n, f)
    px, pz = PHARE; yp = haut(px, pz); P(px, pz, -.35, 1, phare_neuf); W.mobiles['optique'].append((px, yp + 9.75, pz, 0, 1)); W.mobiles['phare_fut'].append((px, yp + BANDES[1], pz, -.35, 1)); W.mobiles['phare_tete'].append((px, yp + 8.35, pz, -.35, 1)); W.ancres['phare'] = [(px, yp + 9.75, pz)]
    P(6.0, 11.4, -.12, 1, maison_gardien); W.mobiles['gardien'].append((6.2, haut(6.2, 15.4), 15.4, -.5, 1)); terre(W, 7.0, 14.9, 2.6, 1.0, '#f7deb0')
    place_depart(W)
    P(-1.6, 14.4, .5, 1, longue_vue) if dist(-1.6, 14.4) > 2.2 else None; P(5.6, 17.0, 0, 1, mat_signal) if dist(5.6, 17.0) > 2.1 else None; ym = haut(5.6, 17.0); [W.mobiles[f'pavillon{i + 1}'].append((5.6 + .08, ym + 5.2 - i * .68, 17.0, 0, 1)) for i in range(3)]
    P(9.4, 15.6, .3, 1, lambda A: ancre(A, (0, .1, 0), .3, .9)) if dist(9.4, 15.6) > 2.2 else None; glene(W.A(7.9, 14.4), (7.9, haut(7.9, 14.4), 14.4), .9); casier(W.A(4.2, 13.6), (4.2, haut(4.2, 13.6), 13.6), .4, .9)
    # Les deux boutiques, là où passent les cases Boutique
    for i, (k, dx, dz, ry, f, m) in enumerate(((6, 2.9, -3.0, -.35, boutique('#ff6f7d', '#ffe3b8', m_de), 'marchand1'), (33, -3.4, .4, .62, boutique('#8f5fd6', '#d8ecff', m_fiole), 'marchand2'))): c = cases[k]; x, z = c['x'] + dx, c['z'] + dz; P(x, z, ry, .95, f); W.mobiles[m].append((x + math.sin(ry) * .1, haut(x, z) + .16, z + math.cos(ry) * .1, ry, .92))
    for x, z, a in ((-7.4, 18.6, -1.4), (-16.4, 14.8, .4), (-32.6, 5.5, 0), (-26.2, -5.4, 3.1), (-21.3, -17, -1.2), (-9.4, -16.6, -1.8), (28.4, -4, .2), (24.4, 11.4, 1.8), (13.4, 13.0, .1)): W.lampe(x, z, a)
