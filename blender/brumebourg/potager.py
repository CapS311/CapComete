"""Le Potager : carrés de légumes clôturés, serre, cabanon, éolienne qui pompe l'eau vers les tourniquets, espaliers contre le mur du manoir, épouvantail et corbeaux.
Tout sert : le vent monte l'eau, l'eau arrose les rangs, le cabanon range les outils, la brouette part au marché."""
from socle import *
import socle, nature
from moulin import tube, poutre, bonhomme, barriere, sac, roue
from quai import anneau
from etang import etoile, lampion
O = (0, 0, 0); SERRE = (24.6, 3.2); CABANON = (16.4, 2.6); EOLIENNE = (12.6, -5.3); EPOUV = (18.2, -4.9); TERRE_, FEUILLE, FEUILLE2 = '#a8704e', '#4fc956', '#7fdc62'
VUES = dict(potager=((20, 12, 20), (20, 1.0, 0), 42), serre=((27, 6, 13), (24, 1.4, 3), 42), rangs=((20.5, 6, 10.5), (20, .8, 1.5), 42), epouvantail=((16.5, 6.5, 5), (17, 2.0, -5.5), 42), eolienne=((12, 7, 6), (12.8, 3, -5.5), 42))
RANGS = [(20.1, 1.6, 'choux'), (20.1, 2.9, 'carottes'), (20.1, 4.2, 'citrouilles'), (20.1, 5.5, 'salades'), (22.4, -5.0, 'tomates'), (15.4, -4.6, 'fraises')]
PLACE = [(20.4, 3.4, 5.0), (*SERRE, 3.4), (*CABANON, 2.6), (*EOLIENNE, 2.4), (*EPOUV, 2.2), (22.8, -5.0, 2.6), (15.2, -4.8, 2.0)]
def relief(): socle.ADOUCI += [(20.4, 3.4, 4.2, .08), (*SERRE, 2.6, .08), (*CABANON, 1.8, .08), (*EOLIENNE, 1.4, .1), (18.6, -4.8, 2.4, .15)]
nature_ = ('sapinA', 'sapinB', 'arbre', 'arbreV', 'arbreR', 'buisson', 'rocher', 'champignon', 'bouquetA', 'bouquetB', 'touffe')
def apres(W):
    for n, L in W.inst.items(): L[:] = [c for c in L if n not in nature_ or not any(math.hypot(c[0] - a, c[2] - b) < r for a, b, r in PLACE)]
    for x, z, k, n in ((14.4, 3.4, .9, 'bouquetA'), (27.2, 5.2, .9, 'bouquetB'), (10.6, -4.2, 1, 'touffe'), (25.4, -6.0, .9, 'bouquetA'), (18.4, .8, .8, 'bouquetB')):
        if dist(x, z) > 2.3 and not dedans(x, z): W.copie(n, x, z, k, x, d=.03)
# ---------- Légumes ----------
def chou(A): A.ball('uni', .2, (0, .2, 0), n=14, tint='#b6f08a', jit=0); [feuille(A, (0, .06, 0), (math.cos(a), .75, math.sin(a)), .4, .2, (FEUILLE, FEUILLE2)[i % 2], .3, .3, K=4) for i, a in enumerate(np.arange(7) / 7 * TAU)]
def carotte(A): A.lathe('uni', [(.0005, -.1), (.1, -.02), (.09, .1), (.0005, .13)], 11, tint='#ff8a3c', jit=0); [feuille(A, (0, .1, 0), (math.cos(a) * .6, 1, math.sin(a) * .6), .42, .06, FEUILLE, .15, K=3) for a in np.arange(5) / 5 * TAU]
def salade(A): [feuille(A, (0, .03, 0), (math.cos(a), .5 + .5 * (i % 2), math.sin(a)), .3, .16, ('#a8f078', '#8be060', '#d48af0')[i % 3], .2, .3, K=3) for i, a in enumerate(np.arange(9) / 9 * TAU)]
def tomate(A): tube(A, O, (0, 1.35, 0), .035, '#d9a066', 6); [A.ball('uni', .24, (math.sin(i * 2.4) * .12, .35 + i * .25, math.cos(i * 2.4) * .12), (1, .8, 1), 11, tint=(FEUILLE, '#3fb050')[i % 2], jit=.03) for i in range(4)]; [A.ball('uni', .105, (math.sin(a) * .3, .4 + (i % 4) * .22, math.cos(a) * .3), n=11, tint=('#ff5a4a', '#ff8a3c')[i % 5 == 0], jit=0) for i, a in enumerate(np.arange(8) * 2.0)]
def fraisier(A): [feuille(A, (0, .03, 0), (math.cos(a), .7, math.sin(a)), .26, .1, FEUILLE, .3, K=3) for a in np.arange(6) / 6 * TAU]; [A.lathe('uni', [(.0005, -.09), (.07, .0), (.05, .06), (.0005, .07)], 9, (math.cos(a) * .2, .13, math.sin(a) * .2), '#ff4f6a', jit=0) for a in (.4, 2.4, 4.5)]
def feuille_courge(A): [feuille(A, (0, .02, 0), (math.cos(a), .8, math.sin(a)), .42, .22, FEUILLE, .4, .3, K=4) for a in np.arange(4) / 4 * TAU]; A.tube('uni', [(0, .06, 0), (.4, .08, .2), (.7, .05, .0), (.95, .12, .15)], .03, 6, 4, '#3fae50', jit=0)
def carre(L, l): # planche de culture : coffrage de bois et terre bombée
    def f(A):
        A.grid('uni', lambda u, v: ((u - .5) * L, .16 + .12 * math.sin(v * PI) ** .5 * math.sin(u * PI) ** .25, (v - .5) * l), 12, 8, TERRE_, flip=True, jit=.05); [A.box('uni', L + .2, .3, .14, (0, .1, s * l / 2), b=.05, seg=2, tint='#c98a55', jit=0) for s in (-1, 1)]; [A.box('uni', .14, .3, l + .1, (s * L / 2, .1, 0), b=.05, seg=2, tint='#d9a066', jit=0) for s in (-1, 1)]; [A.box('uni', .2, .45, .2, (sx * L / 2, .14, sz * l / 2), b=.06, seg=2, tint=BOISF, jit=0) for sx in (-1, 1) for sz in (-1, 1)]
    return f
def ardoise(c): return lambda A: (tube(A, O, (0, .45, 0), .035, BOISF, 6), A.box('uni', .42, .3, .06, (0, .52, .03), (-.15, 0, 0), b=.03, seg=2, tint='#fff4e0', jit=0), A.ball('uni', .09, (0, .53, .08), (1, 1, .4), 10, tint=c, jit=0))
# ---------- Constructions ----------
def serre(A):
    """serre de fer blanc : soubassement de brique, arceaux, vitres claires, porte ouverte ; plantes et oranger dedans"""
    w, d, h = 3.9, 2.7, 1.35; F = d / 2; n = 6
    for s in (-1, 1): A.box('uni', w, .62, .22, (0, .28, s * F), b=.07, seg=2, tint='#f0906c', jit=0) if s < 0 else [A.box('uni', 1.4, .62, .22, (q * 1.25, .28, F), b=.07, seg=2, tint='#f0906c', jit=0) for q in (-1, 1)]; A.box('uni', .22, .62, d, (s * w / 2, .28, 0), b=.07, seg=2, tint='#f0906c', jit=0); A.box('uni', w + .1 if s < 0 else .01, .1, .32, (0, .62, s * F), b=.04, seg=1, tint=PIERRE, jit=0); A.box('uni', .32, .1, d + .1, (s * w / 2, .62, 0), b=.04, seg=1, tint=PIERRE, jit=0)
    arc_ = [(-F, .62), (-F, h), (-F * .8, h + .62), (-F * .4, h + 1.02), (0, h + 1.16), (F * .4, h + 1.02), (F * .8, h + .62), (F, h), (F, .62)]
    for i in range(n + 1): x = mix(-w / 2, w / 2, i / n); A.tube('uni', [(x, y, z) for z, y in arc_], .045 if 0 < i < n else .07, 7, 2, '#ffffff', jit=0)
    for z, y in arc_[1:-1]: tube(A, (-w / 2, y, z), (w / 2, y, z), .035, '#ffffff', 6)
    for i in range(n): # une vitre sur trois est posée, translucide de couleur : le reste est ouvert
        for j in range(1, 7):
            if (i * 2 + j) % 3: continue
            a, b = arc_[j], arc_[j + 1]; x0, x1 = mix(-w / 2, w / 2, i / n) + .05, mix(-w / 2, w / 2, (i + 1) / n) - .05; V = [(x0, a[1], a[0]), (x1, a[1], a[0]), (x1, b[1], b[0]), (x0, b[1], b[0])]; [A.add('uni', V, [q], '#cdf6ff', jit=0, smooth=False) for q in ([0, 1, 2, 3], [3, 2, 1, 0])]
    A.tube('uni', [(-w / 2, h + 1.2, 0), (w / 2, h + 1.2, 0)], .09, 9, 1, '#4fb8a8', jit=0); [epi(A, (s * w / 2, h + 1.18, 0), .42) for s in (-1, 1)]
    A.box('uni', w - .6, .1, .6, (0, .72, -.85), b=.03, seg=1, tint='#d9a066', jit=0); [(A.lathe('uni', [(.0005, 0), (.12, 0), (.16, .22), (.0005, .22)], 12, (-1.45 + i * .48, .77, -.85), '#ff8a5c', jit=0), A.ball('uni', .17, (-1.45 + i * .48, 1.12, -.85), (1, .9, 1), 10, tint=('#ff7f9f', FEUILLE, '#ffc02e', '#c07bff')[i % 4], jit=0)) for i in range(7)]
    A.lathe('uni', [(.0005, 0), (.3, 0), (.38, .5), (.0005, .5)], 16, (1.3, .05, .35), '#ff8a5c', jit=0); tube(A, (1.3, .5, .35), (1.3, 1.1, .35), .05, '#a86a45'); A.ball('uni', .46, (1.3, 1.5, .35), n=16, tint='#46b956', jit=.03); [A.ball('uni', .085, (1.3 + math.sin(a) * .42, 1.5 + .2 * math.sin(a * 3), .35 + math.cos(a) * .42), n=9, tint='#ffa02e', jit=0) for a in np.arange(7) / 7 * TAU]
    A.lathe('uni', [(.0005, 0), (.26, 0), (.32, .4), (.0005, .4)], 14, (-1.35, .05, .4), '#6f8cff', jit=0); [feuille(A, (-1.35, .4, .4), (math.cos(a), 1.3, math.sin(a)), .85, .13, FEUILLE, .4, K=5) for a in np.arange(7) / 7 * TAU]; lampion(A, (0, 1.75, 0), '#ffd98a', .8, 34)
def cabanon(A):
    A.box('mur', 2.4, .45, 2.0, (0, .05, 0), b=.12, seg=2, jit=0); A.box('uni', 2.1, 1.45, 1.7, (0, .95, 0), b=.07, seg=2, tint='#7fc8b8', jit=0); [A.box('uni', .05, 1.45, 1.74, (x, .95, 0), b=.02, seg=1, tint='#5aa898', jit=0) for x in np.linspace(-.85, .85, 6)]; fronton(A, 2.1, .9, 1.62, .84, '#7fc8b8'); pignon(A, 2.1, 1.7, .95, 1.68, 0, .35, .35, '#ff8a5c', galbe=.05, r=.1); porte(A, (-.35, .26, .88), .7, .75, '#fff0dc'); fenetre(A, (.6, .85, .87), 0, .45, .35, power=10); lanterne(A, (.15, 1.45, 1.1), .65, 18)
    for i, x in enumerate((1.15, 1.22, 1.2)): tube(A, (x, 0, -.5 + i * .35), (1.08, 1.45, -.5 + i * .35), .032, '#c98a55')
    A.box('uni', .07, .3, .24, (1.17, .12, -.5), b=.03, seg=1, tint='#8f9ad0', jit=0); arrosoir(A, (-1.35, 0, .75), .9); sac(A, (-1.4, 0, .1), .62, '#ffe3b0'); [A.lathe('uni', [(.0005, 0), (.13, 0), (.17, .2), (.0005, .2)], 11, (1.45, j * .1, .9), '#ff8a5c', jit=0) for j in range(4)]
def arrosoir(A, p, s=1):
    with A.at(p, .6, s): A.lathe('uni', [(.0005, 0), (.24, 0), (.22, .42), (.0005, .42)], 16, tint='#5fa8ff', jit=0); A.tube('uni', [(0, .12, .2), (0, .3, .45), (0, .5, .6)], .045, 7, 3, '#5fa8ff', jit=0); A.lathe('uni', [(.04, 0), (.11, .08), (.0005, .1)], 10, (0, .5, .6), OR, r=(.8, 0, 0), jit=0); A.tube('uni', [(0, .4, .1), (0, .68, 0), (0, .5, -.25), (0, .2, -.23)], .035, 7, 4, OR, jit=0)
def eolienne(A):
    """pylône à quatre pieds, cuve cerclée au milieu, tuyau vers la pompe ; la roue et la queue sont mobiles"""
    H = 5.0
    for x in (-1, 1):
        for z in (-1, 1): poutre(A, (x * .95, -.1, z * .95), (x * .22, H, z * .22), .13, CREME)
    for y in (1.1, 3.4, 4.3): r = mix(.95, .22, y / H); [poutre(A, (math.cos(a) * r * 1.41, y, math.sin(a) * r * 1.41), (math.cos(a + PI / 2) * r * 1.41, y, math.sin(a + PI / 2) * r * 1.41), .09, CREME) for a in np.arange(4) * PI / 2 + PI / 4]
    A.lathe('uni', [(.0005, 1.95), (.78, 1.95), (.84, 2.35), (.8, 2.95), (.0005, 2.98)], 24, tint='#d9a066', jit=.02); [anneau(A, .84, .045, (0, y, 0), NOIR, n=24) for y in (2.1, 2.45, 2.8)]; A.lathe('uni', [(.98, 2.95), (.0005, 3.4)], 24, tint=TURQ, jit=0); A.box('uni', 1.9, .1, 1.9, (0, 1.88, 0), b=.04, seg=1, tint=BOISF, jit=0)
    A.tube('uni', [(.6, 2.0, .5), (.7, 1.2, .9), (.72, .3, 1.0), (.9, .12, 1.4), (1.6, .1, 1.7)], .055, 7, 4, '#6f8cff', jit=0); A.lathe('uni', [(.0005, 0), (.2, 0), (.16, .7), (.2, .75), (.0005, .85)], 14, (.0, 0, 1.0), ROUGE, jit=0); A.tube('uni', [(0, .6, 1.1), (0, .62, 1.4), (0, .45, 1.45)], .06, 8, 3, ROUGE, jit=0); A.lathe('uni', [(.0005, 0), (.24, 0), (.3, .3), (.26, .3), (.2, .06), (.0005, .06)], 16, (0, 0, 1.5), '#c98a55', jit=0); A.ball('uni', .2, (0, H + .05, 0), n=12, tint=OR, jit=0)
def roue_vent(A): # dans le plan x-y, regarde +z ; douze pales
    for i in range(12):
        with A.at(O, 0, 1, 0, i / 12 * TAU): A.box('uni', .3, .95, .05, (0, .82, 0), (0, .45, 0), b=.03, seg=1, tint=('#ff7f6e', '#ffffff')[i % 2], jit=0); tube(A, O, (0, 1.25, 0), .022, '#ffffff', 5)
    anneau(A, .75, .03, O, '#ffffff', (PI / 2, 0, 0), 30); A.ball('uni', .15, (0, 0, .05), n=12, tint=OR, jit=0)
def queue_vent(A): tube(A, O, (0, 0, -1.2), .045, CREME); A.prism('uni', [(-1.75, -.32), (-1.05, -.1), (-1.05, .1), (-1.75, .42)], .06, O, (0, -PI / 2, 0), tint='#ff7f6e', jit=0)
def tourniquet(A): # tête d'arrosage : pied à part
    [A.tube('uni', [(0, 0, 0), (s * .28, .03, 0), (s * .34, .09, s * .06)], .03, 6, 2, OR, jit=0) for s in (-1, 1)]; A.ball('uni', .07, O, n=9, tint=OR, jit=0)
def espalier(c): # fruitier palissé contre le mur, dans le plan x-y
    def f(A):
        tube(A, (0, -.1, 0), (0, 1.95, 0), .085, '#a86a45', 9)
        for j, y in enumerate((.55, 1.1, 1.65)):
            for s in (-1, 1): A.tube('uni', [(0, y - .15, 0), (s * .4, y, 0), (s * 1.25, y + .04, 0)], [.06, .05, .03], 7, 3, '#a86a45', jit=0); [(A.ball('uni', .21, (s * x, y + .06, .04), (1.2, .85, .7), 11, tint=(FEUILLE, '#46b956')[(k + j) % 2], jit=.03), A.ball('uni', .095, (s * x + .06, y - .07, .2), n=10, tint=c, jit=0)) for k, x in enumerate((.35, .75, 1.15))]
        [tube(A, (-1.4, y, -.06), (1.4, y, -.06), .015, '#fff4d8', 4) for y in (.6, 1.14, 1.69)]; [poutre(A, (x, 0, -.06), (x, 2.0, -.06), .09, BOISF) for x in (-1.42, 1.42)]
    return f
def corps_epouvantail(A):
    poutre(A, (0, -.1, 0), (0, 2.3, 0), .16); poutre(A, (-1.4, 1.95, 0), (1.4, 1.95, 0), .13); A.lathe('uni', [(.0005, .55), (.72, .5), (.6, 1.1), (.42, 1.7), (.3, 2.05), (.0005, 2.1)], 22, tint='#4a8fe8', sub=2, jit=0); [A.box('uni', .26, .26, .06, p, (.1, 0, r), b=.03, seg=1, tint=c, jit=0) for p, r, c in (((.28, 1.0, .53), .2, '#ffc02e'), ((-.22, 1.35, .47), -.15, '#ff6fa0'))]; anneau(A, .5, .05, (0, 1.32, 0), '#ffd35a', n=20)
    for s in (-1, 1): A.tube('uni', [(s * .22, 1.95, 0), (s * .7, 2.0, 0), (s * 1.12, 1.9, 0)], [.19, .2, .24], 12, 3, '#4a8fe8', jit=0); [A.tube('uni', [(s * 1.12, 1.9, 0), (s * 1.5, 1.88 + k * .14, k * .07)], [.07, .025], 6, 1, '#ffd35a', jit=0) for k in (-1, 0, 1)]
    [A.tube('uni', [(math.cos(a) * .55, .6, math.sin(a) * .55), (math.cos(a) * .72, .3, math.sin(a) * .72)], [.06, .02], 6, 1, '#ffd35a', jit=0) for a in np.arange(9) / 9 * TAU]; anneau(A, .3, .11, (0, 2.12, 0), '#ff5a5a', n=18); A.box('uni', .2, .55, .1, (.24, 1.82, .36), (-.15, 0, -.15), b=.05, seg=2, tint='#ff5a5a', jit=0)
def tete_epouvantail(A):
    citrouille(A, (0, 0, 0), .56, True)
    with A.at((0, .68, 0), 0, .95, -.05, .1): A.lathe('uni', [(.0005, 0), (.85, 0), (.88, .08), (.5, .16), (.42, .5), (.2, 1.0), (.0005, 1.2)], 22, tint=PRUNE, sub=2, jit=0); A.lathe('uni', [(.46, .14), (.5, .22), (.46, .32), (.42, .22), (.46, .14)], 22, tint=OR, jit=0)
def corbeau_m(A): corbeau(A, O, 0, 1.15)
def citrouille_m(A): citrouille(A, O, .42, True)
def taupe(A): # sort de son trou, casque de mineur ; pivot au ras du sol
    A.lathe('uni', [(.27, -.4), (.29, .1), (.24, .42), (.0005, .58)], 18, tint='#6a5a9a', sub=1, jit=0); A.ball('uni', .13, (0, .28, .25), (1, .75, .9), 11, tint='#ffd2c0', jit=0); A.ball('uni', .06, (0, .33, .37), n=9, tint='#ff7f9f', jit=0); A.lathe('uni', [(.31, .42), (.29, .5), (.18, .64), (.0005, .7)], 18, tint='#ffc02e', jit=0); A.ball('lumiere', .07, (0, .55, .25), n=9, tint='#fff3b0', jit=0)
    for s in (-1, 1): A.ball('uni', .035, (s * .1, .4, .25), n=8, tint='#241c3c', jit=0); A.ball('uni', .09, (s * .26, .16, .17), (1, .7, 1.2), 9, tint='#ffd2c0', jit=0)
def taupiniere(A): A.lathe('uni', [(.72, -.05), (.52, .16), (.36, .2), (.3, .1), (.0005, .06)], 18, tint=TERRE_, wob=.12, jit=.06); [A.ball('uni', .09, (math.sin(a) * .62, .08, math.cos(a) * .62), n=8, tint=TERRE_, jit=.05) for a in np.arange(7) * 1.7]
def escargot(A): A.tube('uni', [(0, .06, -.28), (0, .07, 0), (0, .1, .25), (0, .24, .34)], [.04, .08, .075, .07], 9, 4, '#ffd9a0', jit=0); A.ball('uni', .19, (0, .24, -.04), (.7, 1, 1), 14, tint='#ff8f6e', jit=0); [A.tube('uni', [(s * .13, .24 + math.sin(t) * (.15 - t * .018), -.04 + math.cos(t) * (.15 - t * .018)) for t in np.linspace(0, 7, 14)], .025, 5, 1, '#ffd45a', jit=0) for s in (-1, 1)]; [(tube(A, (s * .035, .28, .36), (s * .07, .42, .42), .016, '#ffd9a0', 5), A.ball('uni', .03, (s * .07, .43, .42), n=7, tint='#241c3c', jit=0)) for s in (-1, 1)]
def brouette(A):
    with A.at((0, .32, 1.0), PI / 2): roue(A, .28, O, 5)
    A.add('uni', [(-.42, .4, -.5), (.42, .4, -.5), (.36, .4, .55), (-.36, .4, .55), (-.62, .9, -.65), (.62, .9, -.65), (.55, .9, .8), (-.55, .9, .8)], [[0, 1, 5, 4][::-1], [1, 2, 6, 5][::-1], [2, 3, 7, 6][::-1], [3, 0, 4, 7][::-1], [0, 1, 2, 3], [4, 5, 6, 7][::-1]], '#ff7f6e', jit=0, smooth=False); [tube(A, (s * .38, .42, .95), (s * .45, .75, -1.3), .045, '#c98a55') for s in (-1, 1)]; [tube(A, (s * .4, .5, -.45), (s * .42, 0, -.5), .04, '#c98a55') for s in (-1, 1)]; citrouille(A, (0, .82, .2), .36, ry=.5); [A.ball('uni', .14, p, n=11, tint=c, jit=0) for p, c in (((.3, .98, -.3), '#ff5a4a'), ((-.3, .98, -.35), '#ffc02e'), ((0, 1.0, -.45), '#ff5a4a'), ((-.36, .98, .1), '#8be060'))]

def construire(W):
    P = lambda x, z, ry, s, fn, y=None: W.pose(x, z, ry, s, fn, 0, y=y)
    for n, f in dict(roue_vent=roue_vent, queue_vent=queue_vent, tourniquet=tourniquet, tete_epouvantail=tete_epouvantail, corbeau_m=corbeau_m, citrouille_m=citrouille_m, taupe=taupe, escargot=escargot, jardiniere_p=__import__('village').dame('#ffc04a', '#ffffff', '#c96a3c')).items(): W.mobile(n, f)
    for n, f in dict(chou=chou, carotte=carotte, salade=salade, tomate=tomate, fraisier=fraisier, feuille_courge=feuille_courge).items(): W.modele(n, f)
    P(*SERRE, -.08, 1, serre); P(*CABANON, .3, 1, cabanon); nature.SANS += [(20.4, 3.4, 9, 4)]
    G = dict(choux=('chou', .66, 1.1, '#b6f08a'), carottes=('carotte', .4, 1.0, '#ff8a3c'), citrouilles=('feuille_courge', .85, 1, '#ff9a3c'), salades=('salade', .5, 1.15, '#a8f078'), tomates=('tomate', .62, 1, '#ff5a4a'), fraises=('fraisier', .42, 1.2, '#ff4f6a')); R = np.random.default_rng(8); W.ancres['citrouilles'] = []
    for x, z, t in RANGS:
        L = 3.3 if t not in ('tomates', 'fraises') else (3.0 if t == 'tomates' else 2.4); n, p, s, c = G[t]; y = haut(x, z); P(x, z, 0, 1, carre(L, .95), y); P(x + L / 2 + .25, z + .35, -.2, 1, ardoise(c)); k = int((L - .3) / p)
        for i in range(k):
            for q in ((-.24, .24) if p < .6 else (0,)): W.copie(n, x + (i - (k - 1) / 2) * p, z + q, s * R.uniform(.9, 1.1), R.uniform(0, 6), y=y + .22)
        if t == 'citrouilles': W.mobiles['citrouille_m'] += [(x + (i - 1) * 1.0, y + .24, z + .08, .3 * (i - 1), (1, .8, 1.1)[i]) for i in range(3)]
    terre(W, 18.0, 3.6, .8, 2.3, '#e8c08e'); terre(W, 22.2, 3.4, .55, 2.4, '#e8c08e'); barriere(W, [(14.6, 1.0), (14.9, 4.0), (17.6, 5.9)]); barriere(W, [(24.6, 6.1 - .3), (27.0, 4.9), (27.4, 2.0), (26.4, .7)])
    # Éolienne, tourniquets
    ex, ez = EOLIENNE; ye = haut(ex, ez); P(ex, ez, .1, 1, eolienne); W.mobiles['roue_vent'].append((ex, ye + 5.05, ez + .45, 0, 1)); W.mobiles['queue_vent'].append((ex, ye + 5.05, ez, 0, 1)); W.ancres['tourniquets'] = []
    for x, z in ((18.2, 1.2), (22.2, 4.9), (17.6, -4.0 - .3)):
        if dist(x, z) > 2.0: y = haut(x, z); W.A(x, z).tube('uni', [(x, y - .1, z), (x, y + .62, z)], .035, 7, 1, NOIR, jit=0); W.mobiles['tourniquet'].append((x, y + .66, z, 0, 1)); W.ancres['tourniquets'].append((x, y + .72, z))
    # Au pied du mur : espaliers, épouvantail, brouette ; bêtes
    for x, z, c in ((14.6, -6.35, '#ff5a4a'), (18.6, -6.15, '#ffc02e'), (21.6, -5.95 - .2, '#ff8a3c')): P(x, z, -.07, .95, espalier(c), .0)
    sx, sz = EPOUV; ys = haut(sx, sz); P(sx, sz, .1, 1.05, corps_epouvantail); W.mobiles['tete_epouvantail'].append((sx, ys + 2.3, sz, .1, 1)); W.mobiles['corbeau_m'] += [(sx - 1.3, ys + 2.16, sz, .4, 1), (24.2, haut(24.2, -4.6 - .4) + .02, -5.0, 1, 1), (20.2, .4, 6.4, 2, 1)]
    P(25.6, .6, 2.2, .9, brouette) if dist(25.6, .6) > 2.0 else None
    for x, z in ((18.1, 5.2), (15.2, 5.0), (25.8, -6.0 + .1)): dist(x, z) > 1.9 and (P(x, z, 0, 1, taupiniere), W.mobiles['taupe'].append((x, haut(x, z), z, 0, 1)))
    W.mobiles['escargot'].append((18.3, haut(18.3, 2.4) + .05, 2.4, 0, 1.1)); W.mobiles['jardiniere_p'].append((22.3, haut(22.3, 2.4), 2.4, -1.2, .85))
