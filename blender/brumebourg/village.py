"""Le Village : une rue de maisons à colombages mitoyennes, le beffroi et sa cloche, la ruelle fermée à clé et son échoppe secrète, le lavoir au bord du ruisseau.
Tout sert : la boulangerie nourrit la rue, le linge du lavoir sèche dans la cour, le beffroi sonne quand la comète change de place."""
from socle import *
import socle
from moulin import tube, poutre, bonhomme, muret, barriere, sac, pile_planches
from quai import anneau
from etang import etoile, lampion, guirlande, mat_lampion
O = (0, 0, 0); BEFFROI = (-26.2, -18.5); LAVOIR = (-17.6, -8.1); ROULOTTE = (-8.7, -26.6); COUR = (-25.4, -28.6)
MIEL, SAUGE, CIELV, CORAIL, ARDOISE, BOISC = '#ffe6b8', '#cdeccb', '#cfe6ff', '#ff8a72', '#6f86d8', '#7d4a38'
VUES = dict(village=((-23, 17, 7), (-22, 3.4, -20), 42), rue=((-33, 7, -7), (-26, 3.6, -21), 42), cour=((-14, 11, -14), (-22, 1.5, -28), 42), lavoir=((-14, 7, 2), (-18, 1.4, -9.5), 42), ruelle=((-9, 9, -11), (-10, 2.2, -26), 42))
PLACE = [(*BEFFROI, 4.2), (-31.8, -20.4, 3.6), (-20.9, -20.6, 4.2), (*LAVOIR, 4.0), (*ROULOTTE, 2.6), (-8.6, -20.2, 3.6), (*COUR, 5.0), (-20.2, -26.6, 2.4), (-32.2, -26.6, 2.4), (-13.8, -8.6, 1.8), (-22.2, -8.0, 2.0)]
def relief(): socle.ADOUCI += [(*BEFFROI, 3.4, .05), (-31.8, -20.4, 2.9, .05), (-21.0, -20.6, 3.6, .05), (*LAVOIR, 3.0, .05), (*ROULOTTE, 2.0, .05), (-8.6, -20.4, 3.0, .05), (*COUR, 3.6, .05)]
def apres(W):
    for n, L in W.inst.items(): L[:] = [c for c in L if not any(math.hypot(c[0] - a, c[2] - b) < r for a, b, r in PLACE)]
    for x, z, k, n in ((-29.0, -17.3, 1, 'bouquetA'), (-23.6, -17.4, 1, 'bouquetB'), (-18.0, -17.7, .9, 'bouquetA'), (-28.9, -30.6, 1, 'touffe'), (-20.4, -30.6, 1.1, 'bouquetB'), (-10.9, -28.7, 1, 'bouquetA'), (-7.0, -23.4, 1, 'bouquetB'), (-20.6, -6.4, 1.1, 'bouquetA'), (-14.6, -6.6, 1, 'bouquetB'), (-34.4, -23.4, .8, 'buisson'), (-17.6, -23.6, .75, 'buisson')):
        if dist(x, z) > 2.5: W.copie(n, x, z, k, x, d=.03)

# ---------- Maisons à colombages ----------
def pans(A, w, h, k=0, c=BOISC, e=.17):
    """colombage d'une façade w x h, dans le plan z=0, base en y=0 ; k choisit le dessin"""
    for y in (0, h): poutre(A, (-w / 2, y, 0), (w / 2, y, 0), e * 1.15, c)
    for x in (-w / 2, w / 2): poutre(A, (x, 0, 0), (x, h, 0), e * 1.2, c)
    m = w * .24
    if k == 0: [poutre(A, (s * w / 2 * .96, .08, 0), (s * m, h * .92, 0), e * .8, c) for s in (-1, 1)]
    elif k == 1: [(poutre(A, (s * m, 0, 0), (s * m, h, 0), e * .85, c), poutre(A, (s * m, h * .5, 0), (s * w / 2, h * .5, 0), e * .75, c), poutre(A, (s * m, .05, 0), (s * w / 2, h * .48, 0), e * .7, c)) for s in (-1, 1)]
    else: [(poutre(A, (s * m, .05, 0), (s * w / 2, h * .95, 0), e * .75, c), poutre(A, (s * w / 2, .05, 0), (s * m, h * .95, 0), e * .75, c)) for s in (-1, 1)]
def jardiniere(A, p, w, ry=0, C=('#ff6fa0', '#ffc02e', '#ffffff')):
    with A.at(p, ry): A.box('uni', w, .24, .3, (0, 0, 0), b=.08, seg=2, tint=BOISC, jit=0); n = max(3, round(w / .22)); [A.ball('uni', .13, (-w / 2 + (i + .5) * w / n, .2 + .05 * (i % 2), .05), n=9, tint=C[i % len(C)], jit=0) for i in range(n)]; [A.ball('uni', .12, (-w / 2 + (i + .2) * w / n, .12, .13), n=8, tint='#4fc956', jit=0) for i in range(n)]
def maison(w=4.2, d=4.0, et=1, pic=2.3, toit=ROUGE, bas='#ffe9cc', mur=MIEL, vol=TURQ, pt='#d9704f', ch=1, k=0, porte_x=-.24, vitrine=None, arr=True):
    """rez-de-chaussée de pierre, étages en encorbellement portés par des corbeaux, pignon sur rue"""
    def f(A):
        F = d / 2; h0 = 2.3; A.box('mur', w + .35, .8, d + .35, (0, .1, 0), b=.16, seg=3, jit=0); bloc(A, w, h0 - .35, d, (0, .4, 0), bas); y = h0
        porte(A, (w * porte_x, .42, F + .03), .95, 1.12, pt); [A.box('uni', 1.6 - i * .35, .24, .75 - i * .22, (w * porte_x, .06 + i * .18, F + .45 - i * .1), b=.1, seg=2, tint=PIERRE, jit=0) for i in (0, 1)]
        if vitrine: vitrine(A, w, F)
        else: fenetre(A, (w * .23, 1.1, F), 0, .85, .75, False, power=10); [A.box('uni', .34, .95, .1, (w * .23 + s * .72, 1.45, F + .1), (0, -s * .2, 0), b=.05, seg=2, tint=vol, jit=0) for s in (-1, 1)]; jardiniere(A, (w * .23, .92, F + .34), 1.0)
        for e in range(et):
            av = .3 * (e + 1); ff = F + av; h1 = 1.95; [poutre(A, (x, y - .42, ff - av - .05 + .3 * e * 0), (x, y - .04, ff + .02), .18, BOISC) for x in np.linspace(-w / 2 + .15, w / 2 - .15, 5)]; A.box('uni', w + .12, .22, d + av + .1, (0, y, av / 2), b=.07, seg=2, tint=BOISC, jit=0)
            bloc(A, w, h1, d + av, (0, y + .1, av / 2), mur, pic if e == et - 1 else 0)
            with A.at((0, y + .16, ff + .05)): pans(A, w, h1 - .1, (k + e) % 3); fenetre(A, (0, .5, .0), 0, .95, .78, False, power=9); jardiniere(A, (0, .36, .36), 1.15, C=(('#ff6fa0', '#ffffff'), ('#ffc02e', '#ff7d5a'), ('#c07bff', '#ffffff'))[k % 3])
            for s in (-1, 1):
                with A.at((s * (w / 2 + .04), y + .16, av / 2), s * PI / 2): pans(A, d + av, h1 - .5, (k + 2) % 3)
            y += h1 + .1
        dd = d + .3 * et; zc = .15 * et; ff = F + .3 * et; pignon(A, w, dd, pic + .3, y + .02, zc, .5, .42, toit, galbe=.13, r=.15)
        with A.at((0, y, ff + .05)): poutre(A, (0, .9, 0), (0, pic * .92, 0), .15, BOISC); poutre(A, (-w * .27, pic * .4, 0), (w * .27, pic * .4, 0), .15, BOISC); fenetre(A, (0, .28, 0), 0, .55, .3, power=5, appui=False)
        cheminee(A, (ch * w * .27, y + .7, -d * .2), 2.4, .68); lanterne(A, (w * porte_x + .85, 1.85, F + .3), .85, 22)
        if arr: fenetre(A, (0, 1.2, -F), PI, .85, .75, False)
    return f
def enseigne(motif): # potence de fer, plaque ronde ; pivot de la plaque à l'origine
    def f(A): [tube(A, (0, 0, z), (0, -.18, z), .022, NOIR, 5) for z in (.3, .7)]; A.cyl('uni', .4, .4, .1, (0, -.55, .5), 24, (0, 0, PI / 2), b=.04, tint='#fff4e0', jit=0); [anneau(A, .4, .05, (x, -.55, .5), OR, (0, 0, PI / 2), 24) for x in (0,)]; [motif(A, s) for s in (-1, 1)]
    return f
def bretzel(A, s): A.tube('uni', [(s * .07, -.72 + .0, .5), (s * .09, -.5, .32), (s * .09, -.38, .42), (s * .09, -.55, .55), (s * .09, -.72, .64), (s * .09, -.5, .7), (s * .09, -.38, .58), (s * .09, -.55, .45), (s * .09, -.72, .36)], .045, 7, 3, '#d98a3c', jit=0)
def ciseaux(A, s): [(tube(A, (s * .08, -.34, .5 - k * .12), (s * .08, -.62, .5 + k * .05), .03, '#8f9ad0', 6), anneau(A, .07, .025, (s * .08, -.7, .5 + k * .09), '#ff6f5e', (0, 0, PI / 2), 12)) for k in (-1, 1)]
def chope(A, s): A.box('uni', .08, .32, .26, (s * .07, -.58, .47), b=.04, seg=2, tint='#ffb52e', jit=0); [A.ball('uni', .08, (s * .08, -.4, z), n=8, tint='#ffffff', jit=0) for z in (.38, .47, .56)]; A.tube('uni', [(s * .08, -.48, .6), (s * .08, -.55, .72), (s * .08, -.68, .6)], .03, 6, 3, '#ffb52e', jit=0)
def potence(A): tube(A, (0, 0, 0), (0, 0, .95), .04, NOIR, 7); A.tube('uni', [(0, -.35, 0), (0, -.1, .25), (0, 0, .6)], .03, 6, 4, NOIR, jit=0); A.ball('uni', .06, (0, 0, .98), n=8, tint=OR, jit=0)
def etal_pains(A, w, F): # vitrine de la boulangerie
    x = w * .23; A.box('uni', 1.8, .14, .75, (x, .95, F + .35), b=.05, seg=2, tint='#d9a066', jit=0); [poutre(A, (x + s * .78, .1, F + .6), (x + s * .78, .92, F + .6), .1) for s in (-1, 1)]; fenetre(A, (x, 1.15, F), 0, 1.3, .62, False, power=16, appui=False)
    for i in range(5): A.ball('uni', .15, (x - .65 + i * .32, 1.1, F + .45), (1.15, .75, 1.5) if i % 2 else (1, .8, 1), 11, tint=('#e09a4a', '#c97f38', '#f0b060')[i % 3], jit=0)
    [tube(A, (x + .3 + i * .1, 1.05, F + .15), (x + .36 + i * .12, 1.65, F + .1), .05, '#e8a850', 7) for i in range(3)]; auvent(A, (x, 2.12, F), 1.95, .95, ROUGE)
def etal_tissus(A, w, F):
    x = w * .23; fenetre(A, (x, 1.0, F), 0, 1.25, .75, False, power=14); auvent(A, (x, 2.12, F), 1.85, .85, PRUNE); [A.cyl('uni', .11, .11, .8, (x - .45 + i * .3, .5, F + .4), 10, (.12, 0, .06 * i), b=.03, tint=c, jit=0) for i, c in enumerate(('#ff6fa0', '#4fb4ff', '#ffc02e', '#62cf5a'))]
def auvent(A, p, w, l, c):
    with A.at(p):
        n = max(4, round(w / .3)); f = lambda i: lambda u, v: (-w / 2 + (i + u) * w / n, -v * .5 - .05 * math.sin(v * PI), v * l)
        for i in range(n): t = c if i % 2 else '#fffaf0'; [A.grid('uni', f(i), 2, 4, t, jit=0, flip=q) for q in (True, False)]; A.ball('uni', w / n * .5, (-w / 2 + (i + .5) * w / n, -.55, l), (1, .7, .25), 9, tint=t, jit=0)
        boudin(A, [(-w / 2, .02, 0), (w / 2, .02, 0)], .07, BOISC, 1)

# ---------- Le beffroi ----------
def beffroi(A):
    s = 1.55; A.box('mur', 4.0, 1.0, 4.0, (0, .1, 0), b=.18, seg=3, jit=0); A.box('mur', 3.3, 4.6, 3.3, (0, 2.6, 0), b=.12, seg=3, jit=0); A.box('uni', 3.75, .28, 3.75, (0, 4.95, 0), b=.12, seg=3, tint=PIERRE, jit=0)
    for a in range(4): # chaînes d'angle, contreforts
        x, z = ((1, 1), (1, -1), (-1, -1), (-1, 1))[a]; [A.box('uni', .62 - .14 * (j % 2), .42, .62 - .14 * ((j + 1) % 2), (x * 1.5, .75 + j * .44, z * 1.5), b=.1, seg=2, tint=(PIERRE, '#d9cdf0')[j % 2], jit=0) for j in range(10)]
    porte(A, (0, .55, 1.7), 1.2, 1.3, '#4a78ea'); [A.box('uni', 2.4 - i * .4, .22, 1.1 - i * .3, (0, .05 + i * .2, 2.1 - i * .12), b=.09, seg=2, tint=PIERRE, jit=0) for i in range(3)]; [lanterne(A, (q * 1.05, 2.0, 1.95), .95, 24) for q in (-1, 1)]; fenetre(A, (0, 3.35, 1.66), 0, .6, .6, power=8); [fenetre(A, (q * 1.66, 2.6, 0), q * PI / 2, .6, .8, power=6) for q in (-1, 1)]
    # étage de l'horloge
    bloc(A, 3.1, 2.3, 3.1, (0, 5.05, 0), '#ffe0ea')
    for a in range(4):
        with A.at((0, 0, 0), a * PI / 2):
            with A.at((0, 5.1, 1.6)): pans(A, 3.1, 2.15, 9 if 0 else 0) if a % 2 else [poutre(A, p, q, .2, BOISC) for p, q in (((-1.55, 0, 0), (1.55, 0, 0)), ((-1.55, 2.15, 0), (1.55, 2.15, 0)), ((-1.55, 0, 0), (-1.55, 2.15, 0)), ((1.55, 0, 0), (1.55, 2.15, 0)))]
    for a in (0, PI / 2, -PI / 2):
        with A.at((0, 6.2, 0), a), A.at((0, 0, 1.66)):
            A.cyl('uni', .98, .98, .16, O, 36, (PI / 2, 0, 0), b=.05, tint=NUIT_, jit=0); A.cyl('lumiere', .82, .82, .06, (0, 0, .08), 36, (PI / 2, 0, 0), b=.02, tint='#fff3cf', jit=0); anneau(A, .95, .09, (0, 0, .08), OR, (PI / 2, 0, 0), 36); [A.ball('uni', .075 if i % 3 else .11, (math.sin(i / 12 * TAU) * .68, math.cos(i / 12 * TAU) * .68, .13), (1, 1, .5), 8, tint=NUIT_, jit=0) for i in range(12)]
            A.light((0, 0, .9), 14, '#fff0c0', .4)
    # corbeaux, chambre des cloches ouverte, flèche
    [A.box('uni', .22, .36, .34, (math.sin(a) * 1.72 if abs(math.sin(a)) > .5 else q * 1.0, 7.3, math.cos(a) * 1.72 if abs(math.cos(a)) > .5 else q * 1.0), (0, a, 0), b=.07, seg=2, tint=BOISC, jit=0) for a in np.arange(4) * PI / 2 for q in (-1, 0, 1)]; A.box('uni', 4.0, .26, 4.0, (0, 7.55, 0), b=.11, seg=3, tint=PIERRE, jit=0)
    for x in (-1.4, 1.4):
        for z in (-1.4, 1.4): A.box('uni', .4, 2.1, .4, (x, 8.7, z), b=.1, seg=2, tint=CREME, jit=0)
    for a in range(4):
        with A.at(O, a * PI / 2): boudin(A, [(-1.3, 9.1, 1.4), (-.85, 9.6, 1.4), (0, 9.8, 1.4), (.85, 9.6, 1.4), (1.3, 9.1, 1.4)], .13, CREME, 4); [A.lathe('uni', [(.05, 7.7), (.1, 7.85), (.05, 8.0), (.08, 8.15), (.05, 8.25)], 8, (x, 0, 1.45), '#ffffff', jit=0) for x in (-.8, -.4, 0, .4, .8)]; boudin(A, [(-1.3, 8.3, 1.45), (1.3, 8.3, 1.45)], .08, CREME, 1)
    A.box('uni', 3.7, .26, 3.7, (0, 9.85, 0), b=.11, seg=3, tint=PIERRE, jit=0); poutre(A, (-1.5, 9.6, 0), (1.5, 9.6, 0), .24, BOISC)
    P = [(-2.15, 9.9, 2.15), (2.15, 9.9, 2.15), (2.15, 9.9, -2.15), (-2.15, 9.9, -2.15)]
    for i in range(4): a, b = np.array(P[i]), np.array(P[(i + 1) % 4]); q = lambda v: v * np.array((.05, 1, .05)) + np.array((0, 3.6 , 0)); pan(A, a, b, q(b), q(a), creux=.35, tint=BLEU); boudin(A, [a, b], .15, CREME, 3)
    for i in range(4): a = np.array(P[i]); b = np.array((a[0] * .04, 13.45, a[2] * .04)); boudin(A, [a + (b - a) * t - np.array((np.sign(a[0]), 0, np.sign(a[2]))) * .33 * math.sin(t * PI) - (0, .1 * math.sin(t * PI), 0) for t in np.linspace(0, 1, 7)], .13, fonce(BLEU), 2)
    A.light((0, 8.6, 1.2), 34, '#ffcf70', .4); tube(A, (0, 13.3, 0), (0, 14.7, 0), .06, OR); A.ball('uni', .18, (0, 13.6, 0), n=12, tint=OR, jit=0)
NUIT_ = '#4a4fb8'
def cloche(A): # pivot en haut
    A.box('uni', 1.15, .2, .24, (0, 0, 0), b=.07, seg=2, tint=BOISC, jit=0); A.lathe('uni', [(.74, -1.22), (.8, -1.16), (.72, -1.02), (.52, -.72), (.46, -.4), (.32, -.18), (.0005, -.12)], 28, tint=OR, sub=2, jit=0); A.lathe('uni', [(.0005, -.3), (.62, -1.1), (.74, -1.22)], 24, tint='#b87a1a', jit=0); anneau(A, .6, .035, (0, -.86, 0), '#e09a1a', n=26); etoile(A, (0, -.62, .53), .13, 0, '#fff0a0')
def battant(A): tube(A, (0, -.2, 0), (0, -1.15, 0), .035, NOIR, 6); A.ball('uni', .15, (0, -1.22, 0), n=12, tint=NOIR, jit=0)
def aiguille(L, e): return lambda A: (A.box('uni', e, L, .05, (0, L * .4, 0), b=.02, seg=1, tint=NUIT_, jit=0), A.ball('uni', e * 1.2, (0, 0, .02), (1, 1, .5), 10, tint=OR, jit=0))
def coq(A): # girouette : une comète
    etoile(A, (.35, .3, 0), .34); [A.tube('uni', [(.15, .3 + k * .13, 0), (-.4, .34 + k * .2, 0), (-.95, .3 + k * .26, 0)], [.07, .06, .02], 7, 3, ('#ff8fb8', OR, '#6fd0ff')[k + 1], jit=0) for k in (-1, 0, 1)]

# ---------- Lavoir ----------
def lavoir(A):
    """bassin de pierre à margelle inclinée, charpente sur six poteaux, toit de tuiles ; l'eau coule vers l'étang"""
    A.box('uni', 5.4, .3, 4.3, (0, -.02, 0), b=.1, seg=2, tint='#e2d8f0', jit=0)
    for x, z, w, d in ((0, 1.15, 3.7, .42), (0, -1.15, 3.7, .42), (1.75, 0, .42, 2.5), (-1.75, 0, .42, 2.5)): A.box('uni', w, .78, d, (x, .38, z), (0, 0, 0), b=.12, seg=3, tint=PIERRE, jit=0)
    for i in range(4): A.box('uni', .72, .1, .6, (-1.2 + i * .8, .8, 1.3), (.3, 0, 0), b=.04, seg=1, tint='#d9a066', jit=.03) # planches à laver
    A.box('uni', 3.2, .05, 2.0, (0, .56, 0), b=.02, seg=1, tint='#4fd0ee', jit=0); A.box('uni', .55, 1.5, .5, (0, .9, -1.4), b=.14, seg=3, tint='#d9cdf0', jit=0); A.ball('uni', .2, (0, 1.72, -1.4), n=14, tint=OR, jit=0); A.tube('uni', [(0, 1.25, -1.2), (0, 1.3, -.95), (0, 1.15, -.8)], .07, 9, 3, NOIR, jit=0)
    for x in (-2.35, 0, 2.35): [(poutre(A, (x, .1, z), (x, 2.35, z), .22), A.box('uni', .42, .3, .42, (x, .2, z), b=.09, seg=2, tint=PIERRE, jit=0)) for z in (-1.85, 1.85) if x or z < 0]
    [poutre(A, (-2.6, 2.35, z), (2.6, 2.35, z), .22) for z in (-1.85, 1.85)]; [(poutre(A, (x, 2.35, -1.85), (x, 2.35, 1.85), .2), poutre(A, (x, 2.35, 0), (x, 3.2, 0), .16)) for x in (-2.35, 2.35)]; [poutre(A, (s * 2.35, 1.6, 1.85), (s * 1.65, 2.3, 1.85), .14, '#a0663f') for s in (-1, 1)]
    with A.at(O, PI / 2): pignon(A, 3.7, 4.7, 1.2, 2.62, 0, .5, .4, '#4fb8a8', galbe=.08, r=.13)
    lanterne(A, (0, 2.0, 1.75), .95, 26); A.lathe('uni', [(.0005, 0), (.34, 0), (.42, .4), (.36, .4), (.3, .1), (.0005, .1)], 18, (2.3, .12, .9), '#c98a55', jit=0); [A.ball('uni', .2, (2.3 + dx, .52, .9 + dz), n=10, tint=c, jit=0) for dx, dz, c in ((-.1, 0, '#ffffff'), (.12, .08, '#ff9dba'), (.05, -.12, '#8fd0ff'))]; tonneau(A, (-2.25, .12, -.9), .7)
def linge(W, a, b, C, h=2.15): # corde à linge : poteaux et fil fixes ; les pièces de linge sont mobiles
    for x, z in (a, b): W.pose(x, z, 0, 1, lambda A: (poutre(A, (0, -.1, 0), (0, h + .1, 0), .15), poutre(A, (-.0, h, -.35), (0, h, .35), .11)), 0)
    ya, yb = haut(*a) + h, haut(*b) + h; A = W.A(*a); A.tube('uni', [(mix(a[0], b[0], t), mix(ya, yb, t) - .2 * math.sin(t * PI), mix(a[1], b[1], t)) for t in np.linspace(0, 1, 7)], .025, 5, 2, '#fff4d8', jit=0); ry = -math.atan2(b[1] - a[1], b[0] - a[0])
    for i, n in enumerate(C): t = (i + .7) / (len(C) + .4); W.mobiles[n].append((mix(a[0], b[0], t), mix(ya, yb, t) - .2 * math.sin(t * PI), mix(a[1], b[1], t), ry, 1))
def drap(c, w=.8, h=.95, r=None): # pivot sur la corde
    def f(A): [A.grid('uni', lambda u, v: ((u - .5) * w, -v * h, .05 * math.sin(u * 7) * v), 8, 5, c, jit=0, flip=q) for q in (True, False)]; r and [A.box('uni', w, .1, .04, (0, -h * k, .03), b=.02, seg=1, tint=r, jit=0) for k in (.3, .55, .8)]; [A.box('uni', .06, .16, .07, (s * w * .4, 0, 0), b=.02, seg=1, tint='#ffc02e', jit=0) for s in (-1, 1)]
    return f
def chemise(c):
    def f(A): A.box('uni', .5, .62, .1, (0, -.36, 0), b=.05, seg=2, tint=c, jit=0); [A.box('uni', .2, .42, .1, (s * .34, -.24, 0), (0, 0, s * .55), b=.05, seg=2, tint=c, jit=0) for s in (-1, 1)]; [A.ball('uni', .03, (0, -.2 - .14 * i, .06), n=6, tint='#ffffff', jit=0) for i in range(3)]
    return f
def chaussettes(A): [(A.tube('uni', [(x, 0, 0), (x, -.34, 0), (x + .15, -.42, 0)], .075, 8, 3, c, jit=0), A.box('uni', .16, .08, .16, (x, -.04, 0), b=.03, seg=1, tint='#ffffff', jit=0)) for x, c in ((-.15, '#ff6f5e'), (.14, '#6f8cff'))]

# ---------- Échoppe secrète, cour ----------
def roulotte(A):
    """la voyante derrière la grille : roulotte à toit rond, comptoir ouvert, boule de cristal"""
    for x in (-1.15, 1.15):
        for z in (-.95, .95):
            with A.at((x, .55, z)): A.lathe('uni', [(.48 + math.cos(a) * .08, math.sin(a) * .08) for a in np.linspace(-PI, PI, 9)], 22, O, OR, r=(PI / 2, 0, 0), jit=0); [tube(A, O, (math.cos(a) * .46, math.sin(a) * .46, 0), .04, ROUGE, 6) for a in np.arange(8) / 8 * TAU]; A.ball('uni', .12, O, n=10, tint=OR, jit=0)
    A.box('uni', 3.3, .2, 1.8, (0, .95, 0), b=.07, seg=2, tint=BOISC, jit=0); A.box('uni', 3.1, .75, 1.6, (0, 1.4, 0), b=.08, seg=2, tint=PRUNE, jit=0); A.box('uni', 3.1, 1.1, .12, (0, 2.3, -.75), b=.04, seg=1, tint='#7a4ac0', jit=0); [A.box('uni', .12, 1.1, 1.6, (x, 2.3, 0), b=.04, seg=1, tint=PRUNE, jit=0) for x in (-1.5, 1.5)]
    for i in range(7): A.box('uni', .06, .62, .06, (-1.35 + i * .45, 1.4, .82), b=.02, seg=1, tint=OR, jit=0)
    A.box('uni', 3.4, .12, .75, (0, 1.82, 1.0), b=.05, seg=2, tint='#d9a066', jit=0); [boudin(A, [(x, 1.8, .82), (x, 2.85, .82)], .08, OR, 2) for x in (-1.5, 1.5)]
    g = lambda u, v: ((u - .5) * 3.9, 2.82 + math.cos((v - .5) * PI) * .78, math.sin((v - .5) * PI) * 1.12); A.grid('uni', g, 8, 14, TURQ, jit=0, flip=True); A.grid('uni', lambda u, v: tuple(np.array(g(u, v)) - (0, .1, 0)), 8, 14, '#1a8a90', jit=0)
    for x in (-1.95, 1.95): A.tube('uni', [g(x / 3.9 + .5, v) for v in np.linspace(0, 1, 9)], .1, 9, 2, OR, jit=0)
    [A.tube('uni', [g((x + 1.95) / 3.9, v) for v in np.linspace(.03, .97, 9)], .045, 7, 2, '#8ff0e0', jit=0) for x in (-1, 0, 1)]; [A.lathe('uni', [(.0005, -.24), (.09, -.12), (.14, 0)], 3, (-1.7 + i * .38, 2.86, 1.18), ('#ffc02e', '#ff6fa0')[i % 2], jit=0) for i in range(10)]
    A.lathe('uni', [(.0005, 0), (.22, 0), (.14, .12), (.2, .2), (.0005, .2)], 14, (0, 1.88, 1.05), OR, jit=0); A.ball('lumiere', .27, (0, 2.3, 1.05), n=18, tint='#c9a5ff', jit=0); A.light((0, 2.4, 1.7), 40, '#c08bff', .3)
    for x, c in ((-1.15, '#ff7d9a'), (-.75, '#7ff5e0'), (.75, '#ffd45a'), (1.15, '#8fdc6a')): A.lathe('uni', [(.0005, 0), (.12, 0), (.15, .12), (.06, .26), (.06, .36), (.0005, .36)], 12, (x, 1.88, 1.05), c, jit=0); A.ball('uni', .055, (x, 2.28, 1.05), n=7, tint=BOISC, jit=0)
    [lampion(A, (s * 1.75, 2.45, 1.15), c, .7, 20) for s, c in ((-1, '#ff8fb8'), (1, '#8fd6ff'))]; [A.box('uni', .7, .14, .3, (-1.95, .25 + i * .28, .0 + 0 * i), (0, PI / 2, 0), b=.05, seg=1, tint='#d9a066', jit=0) for i in range(3)]; A.lathe('uni', [(.05, 3.4), (.09, 3.45), (.09, 4.0), (.16, 4.05), (.0005, 4.2)], 10, (.9, 0, -.3), NOIR, jit=0)
def poulailler(A):
    [poutre(A, (x, 0, z), (x, .6, z), .12) for x in (-.7, .7) for z in (-.5, .5)]; A.box('uni', 1.7, .95, 1.3, (0, 1.05, 0), b=.08, seg=2, tint='#ffb06a', jit=0); [A.box('uni', .04, .95, 1.32, (x, 1.05, 0), b=.01, seg=1, tint='#d9803c', jit=0) for x in np.linspace(-.6, .6, 5)]; A.cyl('uni', .26, .26, .06, (0, 1.05, .66), 18, (PI / 2, 0, 0), tint='#5a3a4a', jit=0); fronton(A, 1.7, .66, 1.48, .64, '#ffb06a'); pignon(A, 1.7, 1.3, .7, 1.5, 0, .25, .2, ROUGE, galbe=.04, r=.08); A.box('uni', .4, .06, 1.1, (0, .32, 1.05), (.55, 0, 0), b=.02, seg=1, tint='#c98a55', jit=0); [A.box('uni', .4, .05, .06, (0, .1 + i * .15, 1.4 - i * .24), b=.01, seg=1, tint=BOISC, jit=0) for i in range(4)]
def four(A): # four à pain de la cour
    A.box('mur', 2.0, .9, 1.7, (0, .4, 0), b=.14, seg=3, jit=0); A.ball('uni', .95, (0, .85, 0), (1, .85, .9), 22, tint='#ffb08a', jit=0); A.cyl('uni', .4, .4, .3, (0, 1.1, .75), 18, (PI / 2, 0, 0), b=.05, tint='#5a3040', jit=0); A.ball('lumiere', .3, (0, 1.05, .82), (1, .7, .3), 12, tint='#ff9a3c', jit=0); [A.box('uni', .24, .28, .3, (math.cos(t) * .52, 1.1 + math.sin(t) * .52, .82), (0, 0, t - PI / 2), b=.06, seg=2, tint=PIERRE, jit=0) for t in np.linspace(0, PI, 7)]; cheminee(A, (0, 1.4, -.3), 1.3, .5); A.light((0, 1.1, 1.5), 22, '#ff9a4c', .3)
    [A.cyl('uni', .12, .12, .8, (1.45, .12 + j * .22, -.4 + i * .25 + j * .12), 8, (0, 0, PI / 2), b=.02, tint='#b87a48', jit=.05) for j in range(3) for i in range(4 - j)]
def panneau(A): # tableau d'affichage de la place
    [poutre(A, (x, -.1, 0), (x, 1.9, 0), .16) for x in (-.85, .85)]; A.box('uni', 1.75, 1.05, .1, (0, 1.25, 0), b=.04, seg=2, tint='#d9a066', jit=0); pignon(A, 2.0, .3, .4, 1.9, 0, .15, .2, BLEU, galbe=.02, r=.07); [A.box('uni', w, h, .03, (x, y, .07), (0, 0, r), b=.01, seg=1, tint=c, jit=0) for x, y, w, h, r, c in ((-.5, 1.4, .4, .5, .06, '#fff4e0'), (.0, 1.3, .42, .6, -.05, '#ffe08a'), (.52, 1.45, .36, .36, .1, '#cfe6ff'), (.5, 1.0, .4, .3, -.08, '#ffd0dc'))]; etoile(A, (.0, 1.36, .1), .13)
def velo(A): # vélo du facteur, avance vers +z
    for z in (-.62, .62): anneau(A, .4, .045, (0, .42, z), NOIR, (0, 0, PI / 2), 22); [tube(A, (0, .42 - math.cos(a) * .4, z - math.sin(a) * .4), (0, .42 + math.cos(a) * .4, z + math.sin(a) * .4), .012, '#dfe6ff', 4) for a in (0, PI / 3, PI / 1.5)]
    [tube(A, a, b, .045, '#ff6f5e', 7) for a, b in (((0, .42, -.62), (0, .95, -.25)), ((0, .42, -.62), (0, .4, 0)), ((0, .4, 0), (0, 1.0, -.27)), ((0, .4, 0), (0, .95, .45)), ((0, .95, -.25), (0, .98, .45)), ((0, .42, .62), (0, 1.2, .42)))]; tube(A, (-.3, 1.2, .38), (.3, 1.2, .38), .035, NOIR, 6); A.ball('uni', .13, (0, 1.04, -.28), (.8, .5, 1.3), 10, tint=BOISC, jit=0); A.box('uni', .5, .35, .35, (0, 1.0, .72), b=.06, seg=2, tint='#d9a066', jit=0); [A.box('uni', .2, .03, .14, (x, 1.2, .7 + .05 * x), (.2, x, 0), b=.01, seg=1, tint='#ffffff', jit=0) for x in (-.1, .1)]
def facteur(A):
    A.lathe('uni', [(.0005, .38), (.32, .42), (.4, .7), (.34, 1.05), (.2, 1.25), (.0005, 1.28)], 20, tint='#4a78ea', sub=2, jit=0); A.ball('uni', .36, (0, 1.55, 0), (1, .95, .95), 20, tint='#ffd2a8', jit=0); A.ball('uni', .1, (0, 1.52, .36), n=12, tint='#ffb08a', jit=0); [(A.ball('uni', .05, (s * .13, 1.63, .32), (1, 1.3, .6), 10, tint='#2b2140', jit=0), A.ball('uni', .1, (s * .1, 1.4, .33), (1.2, .5, .6), 10, tint='#a86a45', jit=0)) for s in (-1, 1)]; A.lathe('uni', [(.36, 1.72), (.4, 1.78), (.36, 1.95), (.0005, 1.98)], 20, tint='#3a5ac8', jit=0); A.lathe('uni', [(.0005, 0), (.24, 0), (.24, .04), (.0005, .05)], 14, (0, 1.76, .28), '#2c3f98', jit=0); etoile(A, (0, 1.86, .39), .08); A.box('uni', .42, .36, .2, (.4, .75, -.1), b=.06, seg=2, tint='#c98a55', jit=0); tube(A, (.4, .9, -.1), (-.2, 1.2, .1), .03, '#c98a55')
def boulanger(A): # toque
    bonhomme('#fff6e4', '#ffffff', 'nu')(A); A.lathe('uni', [(.31, 1.74), (.31, 2.0), (.44, 2.12), (.44, 2.3), (.3, 2.42), (.0005, 2.44)], 20, (0, 0, -.03), '#ffffff', sub=2, jit=0)
def dame(c, c2, ch='#8a4f38'): # robe et chignon, visage doux
    def f(A):
        A.lathe('uni', [(.0005, .04), (.5, .04), (.44, .5), (.3, .95), (.2, 1.24), (.0005, 1.28)], 22, tint=c, sub=2, jit=0); A.box('uni', .46, .7, .08, (0, .55, .42), (-.22, 0, 0), b=.05, seg=2, tint=c2, jit=0); A.ball('uni', .35, (0, 1.55, 0), (1, .95, .95), 20, tint='#ffd2a8', jit=0); A.ball('uni', .06, (0, 1.52, .35), n=10, tint='#ffb08a', jit=0); A.ball('uni', .385, (0, 1.63, -.07), (1, .9, .95), 18, tint=ch, jit=0); A.ball('uni', .2, (0, 2.0, -.1), n=12, tint=ch, jit=0); anneau(A, .14, .04, (0, 1.9, -.09), '#ff6fa0', n=12)
        for s in (-1, 1): A.ball('uni', .05, (s * .13, 1.6, .33), (1, 1.4, .6), 10, tint='#2b2140', jit=0); A.ball('uni', .07, (s * .22, 1.47, .28), (1, .6, .4), 9, tint='#ff9f9a', jit=0)
    return f
def enfant(c, ch):
    def f(A):
        with A.at(O, 0, .7): bonhomme_enfant(A, c, ch)
    return f
def bonhomme_enfant(A, c, ch):
    for s in (-1, 1): A.tube('uni', [(s * .16, .5, 0), (s * .17, .12, 0)], .12, 9, 1, '#5a6ab8', jit=0); A.ball('uni', .16, (s * .17, .09, .06), (1, .7, 1.4), 10, tint='#ff6f5e', jit=0)
    A.lathe('uni', [(.0005, .38), (.32, .42), (.38, .7), (.32, 1.05), (.18, 1.22), (.0005, 1.25)], 18, tint=c, sub=2, jit=0); A.ball('uni', .4, (0, 1.6, 0), (1, .95, .95), 20, tint='#ffd2a8', jit=0); A.ball('uni', .42, (0, 1.7, -.07), (1, .85, .95), 18, tint=ch, jit=0); A.ball('uni', .06, (0, 1.55, .4), n=9, tint='#ffb08a', jit=0)
    for s in (-1, 1): A.ball('uni', .055, (s * .14, 1.63, .37), (1, 1.4, .6), 9, tint='#2b2140', jit=0); A.ball('uni', .07, (s * .24, 1.5, .31), (1, .6, .4), 8, tint='#ff9f9a', jit=0)
def cerceau(A): anneau(A, .5, .05, (0, 0, 0), '#ffc02e', (0, 0, PI / 2), 26)
def pigeon(A): # posé, bec vers +z
    A.ball('uni', .16, (0, .2, 0), (.9, .85, 1.35), 12, tint='#a9b4e8', jit=0); A.ball('uni', .1, (0, .38, .13), n=10, tint='#7f8cd0', jit=0); A.lathe('uni', [(.035, 0), (.0005, .1)], 6, (0, .37, .21), OR, r=(PI / 2, 0, 0), jit=0); A.ball('uni', .1, (0, .2, -.2), (.7, .3, 1.5), 8, tint='#8f9ada', jit=0); [A.ball('uni', .02, (s * .06, .41, .2), n=6, tint='#2b2140', jit=0) for s in (-1, 1)]
def aile_pigeon(A): A.ball('uni', .16, (.17, 0, -.02), (1.4, .2, .85), 10, tint='#c4ccf4', jit=0)
def grille2(A): # les piliers se raccordent à deux murets de pierre, l'arche porte une clé dorée
    grille(A)
    for s in (-1, 1): lanterne(A, (s * 1.95, 2.35, 0), 1.0, 24)
def cle(A): anneau(A, .24, .07, (0, .3, 0), OR, (PI / 2, 0, 0), 18); tube(A, (0, .06, 0), (0, -.6, 0), .06, OR, 9); [A.box('uni', .22, .1, .1, (.13, y, 0), b=.03, seg=1, tint=OR, jit=0) for y in (-.4, -.56)]

def construire(W):
    P = lambda x, z, ry, s, fn, y=None: W.pose(x, z, ry, s, fn, 0, y=y)
    L = dict(cloche=cloche, battant=battant, petite_aiguille=aiguille(.5, .1), grande_aiguille=aiguille(.74, .07), girouette_v=coq, drap_blanc=drap('#ffffff', .95, 1.05), drap_raye=drap('#cfe6ff', .85, .95, '#6f8cff'), drap_rose=drap('#ffc1d2', .8, .9), chemise_r=chemise('#ff8f7d'), chemise_v=chemise('#7fd89a'), chaussettes=chaussettes, ens_pain=enseigne(bretzel), ens_ciseaux=enseigne(ciseaux), ens_chope=enseigne(chope), velo=velo, facteur=facteur, boulanger=boulanger, lavandiere=dame('#ff8fb0', '#ffffff'), voisine=dame('#6fc3b8', '#fff4e0', '#ffc04a'), gosse=enfant('#ffc02e', '#8a4f38'), gosse2=enfant('#ff8a72', '#ff9a3c'), cerceau=cerceau, pigeon=pigeon, aile_pigeon=aile_pigeon, cle=cle)
    [W.mobile(n, f) for n, f in L.items()]
    # Rue : boulangerie, beffroi, deux maisons mitoyennes, auberge
    bx, bz = BEFFROI; P(bx, bz, .1, 1, beffroi); terre(W, bx + .3, bz + 3.4, 2.0, 1.4)
    maisons = ((-32.0, -20.6, .5, maison(4.6, 4.0, 1, 2.3, ROUGE, '#ffe9cc', MIEL, TURQ, '#d9704f', -1, 0, -.27, etal_pains), 'ens_pain', 4.6, 4.0), (-21.95, -20.7, -.02, maison(3.7, 4.2, 2, 2.0, '#4fb8a8', '#ffe3ee', CIELV, CORAIL, '#3fae9a', -1, 1), None, 3.7, 4.2), (-18.45, -20.9, -.02, maison(3.2, 4.0, 1, 1.9, PRUNE, '#fff0d4', '#ffd9e2', VERT, '#8a5fd6', 1, 2, -.27, etal_tissus), 'ens_ciseaux', 3.2, 4.0), (-8.55, -20.6, -.2, maison(4.3, 3.7, 1, 1.9, VERT, '#fff2d8', '#fff2b8', PRUNE, '#d9704f', -1, 2), 'ens_chope', 4.3, 3.7))
    for x, z, ry, f, ens, w, d in maisons:
        P(x, z, ry, 1, f); q = lambda a, b: (x + math.cos(ry) * a + math.sin(ry) * b, z - math.sin(ry) * a + math.cos(ry) * b); fx, fz = q(-w * .25, d / 2 + 1.0); dist(fx, fz) > 1.5 and terre(W, fx, fz, .95, .8)
        if ens: e = q(w / 2 - .1, d / 2 + .3); P(*e, ry, 1, potence, 3.55); W.mobiles[ens].append((*(e[0], 3.55, e[1]), ry, 1))
    W.ancres['fumee'] = W.ancres.get('fumee', []) + [(-7.4, 7.6, -21.6), (-22.9, 9.6, -21.6)]
    c, s_ = math.cos(.1), math.sin(.1); W.mobiles['cloche'].append((bx, 9.5, bz, .1, 1)); W.mobiles['girouette_v'].append((bx, 14.65, bz, 0, 1.1)); W.ancres['beffroi'] = [(bx, 6.2, bz, .1)]
    # Ruelle fermée, échoppe
    a, b = case('main', 17), case('ruelle', 0); gx, gz, gr = mix(a['x'], b['x'], .5), mix(a['z'], b['z'], .5), math.atan2(b['x'] - a['x'], b['z'] - a['z']); P(gx, gz, gr, 1, grille2); W.mobiles['cle'].append((gx, 2.45, gz + .1, gr, .9))
    P(*ROULOTTE, -.35, 1, roulotte); terre(W, ROULOTTE[0] - .3, ROULOTTE[1] + 1.8, 2.0, 1.1)
    # Pré entre la cour et le bois : pique-nique, marelle, carré de fleurs (tout est bas : la caméra du bois passe au-dessus)
    def nappe_(A):
        A.box('uni', 2.6, .05, 1.9, (0, .03, 0), b=.02, seg=1, tint='#ffffff', jit=0); [A.box('uni', .32, .03, .32, (-1.12 + i * .32, .06, -.8 + j * .32), b=.008, seg=1, tint='#ff7f7d', jit=0) for i in range(8) for j in range(6) if (i + j) % 2]
        A.box('uni', .75, .42, .5, (-.6, .28, -.3), (0, .3, 0), b=.1, seg=2, tint='#d9a066', jit=0); tube(A, (-.9, .45, -.3), (-.6, .85, -.3), .035, '#a86a45', 6); tube(A, (-.6, .85, -.3), (-.3, .45, -.3), .035, '#a86a45', 6); A.lathe('uni', [(.0005, .06), (.34, .06), (.4, .14), (.0005, .16)], 18, (.35, 0, .2), '#ffd98a', jit=0); [A.ball('uni', .09, (.35 + .15 * math.cos(a), .2, .2 + .15 * math.sin(a)), n=9, tint='#ff5a6a', jit=0) for a in (0, 2, 4)]; A.cyl('uni', .13, .1, .26, (.95, .2, -.35), 12, b=.03, tint='#8fd0ff', jit=0); [A.ball('uni', .3, (x, .16, z), (1.2, .5, 1.2), 12, tint=c, jit=0) for x, z, c in ((1.0, .55, '#ffc02e'), (-.95, .6, '#c07bff'))]
    def marelle(A):
        for i, (x, z) in enumerate(((0, 0), (0, .62), (-.32, 1.24), (.32, 1.24), (0, 1.86), (-.32, 2.48), (.32, 2.48), (0, 3.1))): A.box('uni', .58, .07, .56, (x, .03, z), b=.05, seg=2, tint=('#ffd98a', '#ffb0c0', '#a8e4ff', '#c8f0a0')[i % 4], jit=0)
    P(-20.6, -31.6, .25, 1, nappe_); P(-16.9, -32.6, -.5, 1, marelle)
    for i, (x, z) in enumerate(((-23.2, -32.6), (-22.4, -33.5), (-18.6, -29.2), (-27.4, -32.9), (-28.6, -32.0), (-16.6, -29.2), (-24.6, -33.4), (-19.0, -33.4))): W.copie(('bouquetA', 'bouquetB', 'touffe')[i % 3], x, z, 1.05, i, d=.03) if dist(x, z) > 2.4 else None
    # Cour : linge, poulailler, four, barrières
    cx, cz = COUR; linge(W, (cx - 4.4, cz + .8), (cx - .4, cz + .2), ('drap_blanc', 'chemise_r', 'drap_raye', 'chaussettes')); linge(W, (cx + 0.2, cz + 1.7), (cx + 3.9, cz + .9), ('drap_rose', 'chemise_v', 'drap_blanc')); P(-20.4, -27.3, -.5, 1, four); P(-31.9, -26.6, .7, 1, poulailler)
    terre(W, cx, cz + 1.0, 3.4, 1.5); [barriere(W, p) for p in ([(-33.6, -24.8), (-34.4, -27.2), (-33.2, -29.4)], [(-18.3, -29.6), (-17.6, -27.2)])]; tonneau(W.A(-28.9, -24.6), (-28.9, haut(-28.9, -24.6), -24.6), .85)
    # Lavoir, ruisseau vers l'étang, place
    lx, lz = LAVOIR; P(lx, lz, -.12, 1, lavoir, .12); W.ancres['lavoir'] = [(lx, .72, lz)]; P(-22.6, -8.4, .45, 1, panneau) if dist(-22.6, -8.4) > 2.2 else None; W.modele('saule', __import__('etang').saule); P(-13.7, -8.4, -.4, 1, lambda A: (A.box('uni', 1.9, .12, .55, (0, .5, 0), b=.05, seg=2, tint='#d9a066', jit=0), [A.box('uni', .2, .5, .45, (x, .22, 0), b=.07, seg=2, tint=PIERRE, jit=0) for x in (-.7, .7)]))
    linge(W, (lx - 4.6, lz + 2.2), (lx - 1.0, lz + 3.0), ('drap_raye', 'drap_blanc', 'chaussettes'), 1.9)
    # Guirlandes de la rue, d'une façade à l'autre
    guirlande(W, (-29.8, 4.4, -18.2), (-28.0, 4.9, -18.6), 3, .3, 18); guirlande(W, (-24.4, 4.9, -18.4), (-23.6, 4.3, -18.3), 2, .25, 18)
    # Habitants
    G = lambda n, x, z, a, s=.9: W.mobiles[n].append((x, haut(x, z), z, a, s)); G('boulanger', -29.7, -17.75, .7); G('lavandiere', lx - .5, lz + 1.75, PI - .1); W.mobiles['lavandiere'][0] = (lx - .5, .27, lz + 1.8, PI - .1, .85); G('voisine', cx - 1.9, cz + 1.5, 2.6); G('gosse', -28.5, -25.2, 0, 1); G('gosse2', -26, -25.2, 0, 1); W.mobiles['cerceau'].append((-28.5, .45, -25.2, 0, .8))
    W.ancres['ronde'] = [(x, haut(x, z), z) for x, z in ((-29.6, -25.6), (-26.4, -26.2), (-23.2, -25.6), (-22.4, -27.8), (-24.6, -30.4), (-28.2, -30.6), (-30.0, -28.4))]
    W.ancres['pigeons'] = [(bx + dx, 7.72, bz + dz) for dx, dz in ((-1.75, 1.75), (1.75, 1.75), (.6, 1.85), (-.5, 1.85), (1.85, .3))]; W.mobiles['velo'].append((-20.2, haut(-20.2, -17.2), -17.2, 1.45, .85))
