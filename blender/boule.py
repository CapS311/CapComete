# Arène du mini-jeu La Grande Boule : une rampe de temple perdu dans un désert au crépuscule. Style pâte à modeler.
# blender -b --factory-startup --python boule.py -- cuire
# Repère : la piste est à plat (y = 0), z descend la pente. Le jeu incline le tout ; ce qui est debout est donc penché de -PENTE pour rester vertical.
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pluie.py'), encoding='utf8').read().split('\nM = {}\n')[0])
PENTE = .21; L = 12.0  # mêmes valeurs que shared/boule.js et public/js/arenes/boule.js
SABLE = ('#e8b27a', '#d99a62', '#f0c68c'); PALE = ('#f6dcb0', '#eac48f', '#fbe8c6'); TURQUOISE = '#2fc4b5'; NUIT = '#4a3580'; SOMBRE = ('#8a74c4', '#7560b0', '#9f8ad6')
debout = lambda A, p=(0, 0, 0): A.at(p, 0, 1, -PENTE)
anneau = lambda A, R, r, y, c, p=(0, 0, 0), k=1.0, n=32: A.lathe('uni', [(R + math.cos(a) * r, y + math.sin(a) * r * k) for a in np.linspace(-PI, PI, 11)], n, p, tint=c, jit=0)

def colonne(A, p, h, r=.75, chapeau=True, ry=0):
    """tambours empilés, anneau turquoise, chapiteau carré"""
    with A.at(p, ry):
        A.box('uni', r * 3, .55, r * 3, (0, .2, 0), b=.16, seg=3, tint=SABLE[1], jit=0); y = .45; n = max(1, round((h - .5) / 1.25)); e = (h - .5) / n
        for i in range(n): q = r * (1 - .02 * i); A.lathe('uni', [(q * .9, 0), (q, .1), (q * 1.02, e * .5), (q, e - .1), (q * .9, e)], 28, (0, y, 0), PALE[i % 3], sub=2, jit=.02); y += e
        anneau(A, r * 1.03, .13, .45 + e * .5, TURQUOISE, k=1.6)
        if chapeau: anneau(A, r * 1.05, .17, y - .1, OR); A.box('uni', r * 3.1, .6, r * 3.1, (0, y + .25, 0), b=.17, seg=3, tint=SABLE[0], jit=0)
        else: A.lathe('uni', [(r * .97, -.05), (r * .8, .22), (r * .35, .1), (.0005, .3)], 14, (0, y, 0), SABLE[0], wob=.35, jit=0)
def brasero(A, p, h=1.6, s=1, power=60):
    x, y, z = p; A.lathe('uni', [(.5, 0), (.55, .12), (.26, .4), (.22, h - .3), (.34, h - .1)], 20, p, SABLE[1], sub=2, s=(s, 1, s), jit=0); A.lathe('uni', [(.0005, 0), (.3, .02), (.72, .3), (.8, .52), (.68, .54), (.5, .4), (.0005, .36)], 24, (x, y + h - .1, z), '#c9722f', sub=2, s=s, jit=0); anneau(A, .78 * s, .07, h + .42 * s, OR, p)
    for dx, dz, r, hh, c in ((0, 0, .42, 1.15, '#ff9a2e'), (.22, .1, .27, .75, '#ff7a1f'), (-.22, .08, .27, .8, '#ff7a1f'), (0, .2, .24, .75, '#ffe07a')): A.lathe('lumiere', [(.0005, 0), (r * .8, .06), (r, .26 * hh), (r * .6, .6 * hh), (.0005, hh)], 14, (x + dx * s, y + h + .3 * s, z + dz * s), c, sub=2, s=s, jit=0)
    A.light((x, y + h + 1.1, z), power, '#ff9a45', .4); A.light((x - 1.2, y + h * .6, z + .9), power * .4, '#ff9a45', .4)
def tete_chat(A, p, s=1, ry=0, c=PALE[1], yeux='#6ff5e4', coiffe=True):
    """tête de gardien : gros chat de pierre, coiffe rayée, yeux qui luisent. Regarde vers +z"""
    with A.at(p, ry, s):
        A.box('uni', 2.0, 1.7, 1.7, (0, .85, 0), b=.55, seg=3, tint=c, jit=0)
        for q in (-1, 1):
            A.lathe('uni', [(.42, 0), (.34, .4), (.0005, .85)], 4, (q * .66, 1.5, -.05), c, r=(0, PI / 4, -q * .14), sub=2, jit=0); A.ball('uni', .2, (q * .64, 1.78, .2), (.8, 1.3, .4), 12, tint='#c9722f', jit=0)
            A.ball('uni', .33, (q * .45, 1.02, .76), (1.05, .72, .4), 18, (0, 0, q * .22), tint=NUIT, jit=0); A.ball('lumiere', .21, (q * .43, 1.02, .87), (1.05, .72, .4), 14, (0, 0, q * .22), tint=yeux, jit=0)
            A.box('uni', .72, .16, .3, (q * .47, 1.34, .82), (0, 0, q * .3), b=.07, seg=2, tint=SABLE[1], jit=0); A.ball('uni', .3, (q * .2, .52, .84), (1.1, .8, .7), 16, tint=PALE[2], jit=0)
            [A.box('uni', .16, .24, .14, (q * .2, .3, 1.0), b=.05, seg=2, tint='#fff6e0', jit=0)]
            if coiffe: [A.box('uni', .5, .42, 1.2, (q * 1.15, 1.2 - i * .4, -.2), b=.15, seg=2, tint=(TURQUOISE, OR)[i % 2], jit=0) for i in range(4)]
        A.ball('uni', .13, (0, .72, 1.0), (1.3, .8, .8), 12, tint='#c9722f', jit=0)
        if coiffe: A.box('uni', 2.12, .3, 1.8, (0, 1.6, -.02), b=.13, seg=2, tint=OR, jit=0); A.ball('uni', .2, (0, 1.66, .9), (1, 1.2, .6), 14, tint='#ff5f57', jit=0)
def cactus(A, p, s=1, ry=0, bras=2):
    with A.at(p, ry, s):
        V1, V2 = '#3fae6a', '#58c47c'; A.tube('uni', [(0, -.2, 0), (0, 1.4, 0), (.03, 2.7, 0)], [.44, .48, .42], 16, 4, V1, jit=0); A.ball('uni', .43, (.03, 2.7, 0), (1, .9, 1), 16, tint=V1, jit=0)
        for q, y, h in ((1, 1.2, 1.1), (-1, 1.65, .85))[:bras]: A.tube('uni', [(q * .2, y, 0), (q * .85, y + .05, 0), (q * 1.02, y + .4, 0), (q * 1.02, y + h, 0)], .28, 14, 5, V2, jit=0); A.ball('uni', .285, (q * 1.02, y + h, 0), n=14, tint=V2, jit=0)
        for k in range(18): a = k * 2.4; y = .3 + k * .14; A.ball('uni', .055, (math.sin(a) * .47, y, math.cos(a) * .47), n=6, tint='#fff4d0', jit=0)
        A.ball('uni', .2, (.03, 3.1, 0), (1, .7, 1), 12, tint='#ff6fa0', jit=0); [A.ball('uni', .13, (.03 + math.sin(a) * .2, 3.06, math.cos(a) * .2), (1, .6, 1), 10, tint='#ff9ac0', jit=0) for a in np.arange(5) / 5 * TAU]
def jarre(A, p, s=1, c='#d96b3f'):
    A.lathe('uni', [(.0005, 0), (.3, 0), (.46, .25), (.5, .55), (.36, .9), (.22, 1.02), (.24, 1.12), (.33, 1.2), (.26, 1.22), (.0005, 1.1)], 26, p, c, sub=2, s=s, jit=0); anneau(A, .5 * s, .035 * s, .5 * s, '#fff1d6', p, 1.8); anneau(A, .46 * s, .03 * s, .72 * s, TURQUOISE, p, 1.6)
def gravats(A, L, tint=SABLE): pierres(A, [(x, y * .5, z, r * 1.25, r, r * 1.1, x * 3.1, z * .2) for x, y, z, r in L], tint)

M = {}
# ---------- La rampe : grandes dalles de grès, ligne de signes au milieu ----------
A = M['piste'] = Atelier(71); A.add('uni', [(-9, -.14, 6), (9, -.14, 6), (9, -.14, -6), (-9, -.14, -6)], [[0, 1, 2, 3]], '#a86a48', jit=0)
for j in range(6):
    z0 = -6 + j * 2; xs = [-9.0] + [-9 + 2.57 * (i + (.5 if j % 2 else 1)) for i in range(7)]; xs = [x for x in xs if x < 8.6] + [9.0]
    for a, b in zip(xs[:-1], xs[1:]): e = .045; galet(A, [(a + e, -(z0 + 2 - e)), (b - e, -(z0 + 2 - e)), (b - e, -(z0 + e)), (a + e, -(z0 + e))], .13, .06, SABLE[A.r.integers(3)], .3)
for j, k in enumerate((0, 1, 2, 0, 1, 2)): # signes turquoise gravés, un par rangée
    z = -5 + j * 2
    if k == 0: A.prism('uni', ETOILE(.42), .03, (0, .0, z), (-PI / 2, 0, 0), tint=TURQUOISE, jit=0)
    elif k == 1: A.lathe('uni', [(.34 + math.cos(a) * .07, math.sin(a) * .02) for a in np.linspace(-PI, PI, 9)], 24, (0, .0, z), TURQUOISE, jit=0)
    else: [A.box('uni', .7, .03, .13, (0, 0, z + q * .26), b=.012, seg=1, tint=TURQUOISE, jit=0) for q in (-1, 0, 1)]
# ---------- Le bord, vers la droite à partir de x = 0 : muret, puis dunes ----------
A = M['bord'] = Atelier(72)
for i in range(6): z = -5 + i * 2; A.box('uni', 1.15, .95, 1.93, (.6, .32, z), b=.2, seg=3, tint=PALE[i % 3], jit=.02); A.box('uni', .1, .3, 1.3, (.03, .42, z), b=.04, seg=1, tint=(TURQUOISE, '#ff8a4a')[i % 2], jit=0)
dune = lambda x, z: -.05 + .75 * ss(.6, 5, x) + .05 * x + .45 * math.sin(z / L * TAU + x * .35) * ss(1.5, 7, x) + .8 * math.sin(x * .28 + .6) * ss(8, 16, x)
A.grid('uni', lambda u, v: (1.0 + 45 * u ** 1.35, dune(1.0 + 45 * u ** 1.35, 6 - 12 * v), 6 - 12 * v), 44, 14, col=lambda u, v: lin('#f0b56e') * (1 + .05 * math.sin((6 - 12 * v) / L * TAU * 4 + u * 40)), jit=0)
gravats(A, [(1.9, .5, -3.6, .55), (2.4, .4, 1.2, .4), (1.8, .4, 4.4, .45)]); touffe(A, (2.6, .2, -1.4), .6, 5)

# ---------- Décors des côtés : x de 0 à 13, posés à droite et en miroir à gauche ----------
def cote(n, seed): A = M['cote_' + n] = Atelier(seed); return A
A = cote('colonnes', 73)
with debout(A):
    colonne(A, (1.4, 0, -3), 6.6); colonne(A, (1.4, 0, 2.2), 6.6); A.box('uni', 1.9, 1.1, 7.6, (1.4, 7.6, -.4), b=.22, seg=3, tint=SABLE[1], jit=0); [A.box('uni', .12, .5, .8, (.42, 7.6, -3 + i * 1.3), b=.05, seg=1, tint=(TURQUOISE, OR)[i % 2], jit=0) for i in range(5)]
    colonne(A, (6.4, .8, -2.6), 4.0, .8, False); colonne(A, (6.8, .8, 2.8), 1.9, .8, False); brasero(A, (3.4, .5, 0), 1.5)
gravats(A, [(4.6, 1.2, 2.6, 1.0), (5.2, 1.2, -4.6, .8), (3.4, .9, -4.4, .6), (8.6, 1.8, 0, 1.2)])
A = cote('gardien', 74)
with debout(A):
    A.box('uni', 4.6, 1.5, 4.6, (3, .6, -.6), b=.28, seg=3, tint=SABLE[1], jit=0); [A.box('uni', .7, .7, .12, (1.5 + i * 1.0, .65, 1.72), b=.05, seg=1, tint=(TURQUOISE, OR)[i % 2], jit=0) for i in range(4)]
    A.box('uni', 3.0, 3.4, 2.6, (3, 2.9, -.9), b=.8, seg=3, tint=PALE[1], jit=0); A.ball('uni', 1.15, (3, 2.7, .25), (1, 1.15, .6), 24, tint=PALE[2], jit=0); anneau(A, 1.25, .2, 4.35, OR, (3, 0, -.75))
    for q in (-1, 1): A.tube('uni', [(3 + q * 1.35, 3.9, -.5), (3 + q * 1.55, 2.7, .3), (3 + q * .95, 1.75, 1.15)], [.42, .4, .38], 14, 4, PALE[1], jit=0); A.ball('uni', .5, (3 + q * .9, 1.6, 1.3), (1, .7, 1.2), 16, tint=PALE[2], jit=0)
    tete_chat(A, (3, 4.4, -.6), 1.55); brasero(A, (.3, .3, 2.6), 1.7, .95, 70); brasero(A, (5.9, .9, 2.4), 1.3, .85, 50)
A.light((3, 5.6, 2.2), 26, '#6ff5e4', .4)
A = cote('mur', 75)
with debout(A):
    for i in range(5):
        for j in range((4, 5, 5, 3, 2)[i]): A.box('uni', 1.9, 1.15, 1.3, (1.2 + i * 1.95 + (.25 if j % 2 else 0), .7 + j * 1.17, -1.4), (0, A.r.uniform(-.03, .03), 0), b=.2, seg=3, tint=SABLE[A.r.integers(3)], jit=.03)
    A.box('uni', 3.6, 3.4, .35, (4.3, 2.8, -.62), b=.12, seg=2, tint=NUIT, jit=0); A.lathe('uni', [(1.12 + math.cos(a) * .15, math.sin(a) * .12) for a in np.linspace(-PI, PI, 9)], 32, (4.3, 2.8, -.42), OR, r=(PI / 2, 0, 0), jit=0); A.ball('uni', .72, (4.3, 2.8, -.45), (1, 1, .22), 20, tint='#ff8a4a', jit=0); [A.prism('uni', [(-.13, 0), (.13, 0), (0, .42)], .14, (4.3 + math.sin(a) * 1.28, 2.8 + math.cos(a) * 1.28, -.42), (0, 0, -a), tint=OR, jit=0) for a in np.arange(10) / 10 * TAU]
    brasero(A, (1.2, .3, 1.0), 1.6, .95, 65); jarre(A, (7.4, .9, .6), 1.5); jarre(A, (8.6, 1.0, 1.0), 1.2, '#c9582f'); jarre(A, (8.0, .9, 1.9), 1.0, '#e08a4a')
gravats(A, [(2.9, .8, 1.4, .8), (10.2, 1.6, -.8, 1.4), (5.6, 1.1, 2.6, .6)])
A = cote('cactus', 76)
with debout(A): cactus(A, (2.0, .3, -2.4), 1.35, .3); cactus(A, (5.2, .8, 1.6), 1.0, 1.2); cactus(A, (8.8, 1.3, -2.6), 1.6, -.4); cactus(A, (3.0, .4, 3.8), .7, .8, 1)
pierres(A, [(3.9, .9, -3.2, 2.2, 1.7, 1.8, .4, .1), (1.6, .5, 1.0, 1.2, .9, 1.0, .9, 0), (7.4, 1.5, 3.6, 2.6, 2.0, 2.2, -.4, .05), (6.4, 1.2, -4.2, 1.4, 1.0, 1.2, .2, 0)], ('#c9764f', '#b5633f', '#dc8f63')); touffe(A, (1.4, .1, -4.6), .8); touffe(A, (4.4, .7, 4.4), .7)
A = cote('os', 77); OS = '#fff3dc'
with debout(A): # une carcasse géante à moitié ensablée
    A.tube('uni', [(4.4, .6, -5.4), (4.6, 1.5, -3), (4.6, 1.7, 0), (4.4, 1.3, 2.4)], [.25, .4, .42, .35], 12, 5, OS, jit=0)
    for i in range(5):
        z = -3.9 + i * 1.35; h = 3.4 + .8 * math.sin(i * .8)
        for q in (-1, 1): A.tube('uni', [(4.6, 1.6, z), (4.6 + q * 1.5, h, z), (4.6 + q * 2.4, h * .72, z + .1), (4.6 + q * 2.0, .5, z + .2)], [.26, .28, .24, .14], 12, 5, OS, jit=0)
    with A.at((4.3, .7, 4.1), -.35, 1.25):
        A.box('uni', 1.9, 1.5, 1.9, (0, .8, 0), b=.6, seg=3, tint=OS, jit=0); A.box('uni', 1.3, .8, 1.5, (0, .5, 1.1), b=.3, seg=3, tint=OS, jit=0)
        for q in (-1, 1): A.ball('uni', .36, (q * .48, 1.05, .85), (1, 1.1, .5), 16, tint=NUIT, jit=0); A.ball('uni', .1, (q * .25, .75, 1.82), (1, 1.4, .5), 10, tint=NUIT, jit=0); A.tube('uni', [(q * .7, 1.35, -.1), (q * 1.5, 1.9, 0), (q * 1.75, 2.7, .3)], [.26, .2, .05], 12, 5, SABLE[0], jit=0)
gravats(A, [(1.6, .6, -1.6, .7), (8.2, 1.6, 2.6, 1.0), (1.5, .5, 3.4, .5)]); cactus(A, (9.4, 1.2, -3.4), 1.1, .2)
A = cote('obelisque', 78)
with debout(A):
    A.box('uni', 3.4, 1.0, 3.4, (3, .5, -1), b=.22, seg=3, tint=SABLE[1], jit=0); A.box('uni', 2.6, .7, 2.6, (3, 1.3, -1), b=.18, seg=3, tint=PALE[0], jit=0)
    A.lathe('uni', [(1.35, 0), (1.3, .3), (.92, 6.4), (.85, 6.6)], 4, (3, 1.6, -1), PALE[1], r=(0, PI / 4, 0), jit=0); A.lathe('uni', [(.92, 0), (.86, .1), (.0005, 1.3)], 4, (3, 8.15, -1), OR, r=(0, PI / 4, 0), jit=0)
    for i in range(4): y = 2.6 + i * 1.4; w = .88 - i * .08; ((A.ball('lumiere', .24, (3, y, -.1 - i * .06), (1.4, .8, .3), 14, tint='#6ff5e4', jit=0)) if i % 2 == 0 else A.box('uni', w, .22, .12, (3, y, -.12 - i * .06), b=.05, seg=1, tint=TURQUOISE, jit=0))
    brasero(A, (.8, .3, 2.0), 1.6, .95, 65); jarre(A, (6.0, .9, 1.2), 1.4); jarre(A, (7.1, 1.0, .3), 1.1, '#e08a4a'); colonne(A, (8.6, 1.2, -2.6), 3.0, .75, False)
gravats(A, [(5.2, 1.0, 3.2, .9), (1.4, .6, -4.2, .8)])

# ---------- Obstacles : couleurs franches, bien séparées du grès ----------
A = M['rocher'] = Atelier(79); pierres(A, [(0, .62, 0, 1.5, 1.35, 1.3, .3, .08), (-.52, .3, .4, .75, .65, .7, .9, 0), (.55, .28, .36, .7, .6, .7, -.5, 0)], SOMBRE)
A = M['rocher2'] = Atelier(80); pierres(A, [(-.12, .8, -.05, 1.15, 1.7, 1.15, -.4, -.06), (.48, .42, .2, .8, .9, .85, .7, .05), (-.45, .24, .5, .55, .5, .5, .2, 0)], SOMBRE)
A = M['colonne'] = Atelier(81)
for i in range(3): A.lathe('uni', [(.5, -.6), (.56, -.52), (.58, 0), (.56, .52), (.5, .6)], 26, (-1.2 + i * 1.2, .55, (.05, -.04, .03)[i]), PALE[(i * 2) % 3], r=(0, 0, PI / 2), sub=2, jit=0)
for x in (-1.2, 1.2): A.lathe('uni', [(.58 + math.cos(a) * .09, math.sin(a) * .16) for a in np.linspace(-PI, PI, 9)], 26, (x, .55, 0), TURQUOISE, r=(0, 0, PI / 2), jit=0)
A.lathe('uni', [(.0005, 0), (.3, .05), (.5, 0)], 20, (-1.8, .55, .05), SABLE[1], r=(0, 0, PI / 2), jit=0); A.lathe('uni', [(.5, 0), (.3, .05), (.0005, .02)], 20, (1.8, .55, .03), SABLE[1], r=(0, 0, -PI / 2), jit=0)
A = M['jarre'] = Atelier(82); jarre(A, (0, 0, 0), 1.08)
A = M['tete'] = Atelier(83)
with A.at((0, -.12, 0), 0, 1, -.16, .13): tete_chat(A, (0, 0, 0), .92, 0, '#56b9b0', '#ffd45a')

# ---------- La boule : pierre gravée, deux visages furieux, rayon 1, elle roule autour de x ----------
A = M['boule'] = Atelier(84); nu, nv = 168, 84
def sillon(d, l=.028): return 1 - ss(l * .45, l * 1.6, abs(d))
def relief(u, v): # u : du pôle -x au pôle +x ; v : tour
    v = v % TAU; face = min(abs((v - PI / 2 + PI) % TAU - PI), abs((v + PI / 2 + PI) % TAU - PI)); s = max(sillon(abs(u) - .98), sillon(abs(u) - 1.3)); dedans = ss(.86, .72, face) if False else (1 - ss(.70, .84, face))
    s = max(s, sillon(abs(u) - .62) * 1.0)
    if abs(u) < .62: s = max(s, sillon(face - .78))
    n = 10; dv = (v / TAU * n + (.5 if abs(u) > .98 else 0)) % 1; dv = min(dv, 1 - dv) * TAU / n * max(.25, math.cos(u))
    if .62 < abs(u) < 1.3: s = max(s, sillon(dv))
    return s
V = []; C = []
for j in range(nv + 1):
    u = -PI / 2 + PI * j / nv
    for i in range(nu):
        v = i / nu * TAU; d = np.array((math.sin(u), math.cos(u) * math.cos(v), math.cos(u) * math.sin(v))); s = relief(u, v); q = .012 * bruit(*(d * 3.2)) + .006 * bruit(*(d * 8)); V.append(d * (1 + q - .035 * s))
        base = lin('#c98d5e') if .62 < abs(u) < .98 else lin('#b57848') if abs(u) >= .98 else lin('#d8a272'); C.append(base * (1 + .5 * q / .012 * .16) * mix(1, .42, s))
A.add('uni', V, [[j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i] for j in range(nv) for i in range(nu)], np.array(C), jit=0)
for rx in (0, PI):
    with A.at((0, 0, 0), 0, 1, rx):
        for q in (-1, 1):
            A.ball('uni', .185, (q * .27, .17, .915), (1.15, .85, .4), 22, (-.15, q * .28, q * .25), tint='#3a2360', jit=0); A.ball('lumiere', .115, (q * .26, .165, .985), (1.1, .8, .35), 16, (-.15, q * .28, q * .25), tint='#ffb52e', jit=0)
            A.box('uni', .42, .1, .16, (q * .28, .35, .905), (-.3, q * .28, q * .38), b=.045, seg=2, tint='#9a5f3a', jit=0); A.box('uni', .12, .3, .07, (q * .52, -.06, .85), (0, q * .55, 0), b=.03, seg=2, tint=TURQUOISE, jit=0)
        A.ball('uni', .09, (0, .02, .985), (1.1, .9, .7), 14, tint='#b57848', jit=0); A.box('uni', .72, .24, .2, (0, -.27, .9), (.28, 0, 0), b=.09, seg=3, tint='#3a2360', jit=0)
        for k in range(5): x = -.26 + k * .13; A.box('uni', .11, .1, .1, (x, -.205 if k % 2 == 0 else -.215, 1.0 - x * x * .5), (.28, 0, 0), b=.03, seg=2, tint='#fff1d0', jit=0); A.box('uni', .11, .09, .1, (x, -.335, .965 - x * x * .5), (.28, 0, 0), b=.03, seg=2, tint='#ffe6b8', jit=0)
A = M['eclat'] = Atelier(85); A.box('uni', 1, .85, .9, (0, 0, 0), b=.26, seg=2, tint='#c98d5e', jit=0)

# ---------- L'horizon : le grand temple, les pyramides et les falaises ----------
A = M['temple'] = Atelier(86)
with debout(A):
    for i, (w, h, d) in enumerate(((60, 5, 16), (50, 4.5, 14), (40, 4, 12), (29, 3.5, 10))):
        y = (0, 5, 9.5, 13.5)[i]
        for q in (-1, 1): A.box('uni', (w - 19) / 2, h, d, (q * (w + 19) / 4, y + h / 2, -i * 1.2), b=.5, seg=3, tint=SABLE[i % 3], jit=0); A.box('uni', (w - 19) / 2 + .4, .7, d + .5, (q * (w + 19) / 4, y + h, -i * 1.2), b=.22, seg=2, tint=(TURQUOISE, PALE[0], OR, PALE[0])[i], jit=0)
    A.box('uni', 21, 5, 11, (0, 17.5, -3), b=.6, seg=3, tint=PALE[1], jit=0); A.box('uni', 19.6, 15.4, 1, (0, 7.6, -5), b=.1, seg=1, tint='#241440', jit=0); tete_chat(A, (0, 15.6, 2.6), 3.4)
    for q in (-1, 1): colonne(A, (q * 11.4, 0, 8.6), 12.6, 1.5); colonne(A, (q * 17.5, 0, 8.6), 9.6, 1.3); brasero(A, (q * 14.4, 0, 11), 3.4, 2.0, 420); brasero(A, (q * 24, 0, 11), 3.0, 1.8, 320)
    [tete_chat(A, (q * 22, 9.9, 5.4), 2.3) for q in (-1, 1)]
    for q in (-1, 1): [A.box('lumiere', 1.3, 2.2, .3, (q * x, y, 8.0 - k * 1.0), b=.12, seg=2, tint='#ff9a3d', jit=0) for x, y, k in ((28, 2.4, 0), (20.5, 2.4, 0))]
A.light((0, 6, 5), 700, '#ff8a3d', 1.5)
A = M['pyramide'] = Atelier(87)
with debout(A):
    for i in range(7): w = 26 - i * 3.6; A.box('uni', w, 2.5, w, (0, 1.2 + i * 2.4, 0), (0, .4, 0), b=.35, seg=2, tint=SABLE[i % 3], jit=0)
    A.lathe('uni', [(2.2, 0), (2.0, .2), (.0005, 3)], 4, (0, 17.6, 0), OR, r=(0, PI / 4 + .4, 0), jit=0)
A = M['falaise'] = Atelier(88); ROUX = ('#c9683f', '#b5552f', '#dc8250')
with debout(A): pierres(A, [(0, 5, 0, 14, 13, 11, .2, 0), (9, 3.5, 1.5, 9, 9, 8, -.3, 0), (-10, 4, 1, 10, 10, 9, .5, 0), (3, 12, -1, 8, 7, 7, .1, 0), (-8, 9.5, 0, 6, 5, 6, .3, 0), (15, 1.5, 3, 6, 5, 6, .6, 0)], ROUX)

MAT = materials(); objs = []; Sc = cycles(48); tot = {}
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 130, 0, 0); objs.append(o); tot[n] = tot.get(n, 0) + sum(len(p.vertices) - 2 for p in o.data.polygons); o.visible_shadow = not o.name.endswith('lumiere')
    for p, w, c, r in A.lights: l = bpy.data.lights.new('l', 'POINT'); l.energy = w * 5; l.color = lin(c); l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = (p[0] + i * 130, -p[2], p[1]); Sc.collection.objects.link(o)
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('triangles', tot)
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = .8
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .42; e[0].color = (*lin('#ff9a66'), 1); e[1].position = .85; e[1].color = (*lin('#9a86f0'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
MAT['lumiere'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0
so = sun((-16, 15, 14), '#ffb27a', 2.6); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), 192); log('cuisson 1')
lampes = [o for o in bpy.data.objects if o.type == 'LIGHT' and o != so]
for o in lampes: o.hide_render = True
so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), 192); log('cuisson 2')
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in ('boule', 'eclat'): c = np.tile(c.mean(0), (len(c), 1)).astype(np.float32)  # ils tournent : lumière égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'boule'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
