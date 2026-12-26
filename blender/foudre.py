# Arène du mini-jeu Coup de foudre : le toit d'un château-laboratoire, sous une grosse nuée d'orage, au-dessus d'un village tout de travers. Style pâte à modeler.
# blender -b --factory-startup --python foudre.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : le sol de la terrasse est à y = 0, la caméra est du côté +z. Places et antenne : mêmes valeurs que shared/foudre.js.
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pluie.py'), encoding='utf8').read().split('\nM = {}\n')[0])
LAIT = '#fff6e6'; CUIVRE = '#ff9a5a'; CUIVREF = '#d9693f'; ENCRE = '#2b2140'; JAUNE = '#ffd93b'; PIER = '#8fa3e8'; PIERC = '#b9c6ff'; PIERF = '#6a78cf'
b = lambda A, r, p, c, s=(1, 1, 1), n=20, rot=(0, 0, 0): A.ball('uni', r, p, s, n, rot, tint=c, jit=0)
bx = lambda A, w, h, d, p, c, r=(0, 0, 0), e=.12, seg=3: A.box('uni', w, h, d, p, r, e, c, seg, 0)
tb = lambda A, pts, r, c, n=14, sub=5: A.tube('uni', pts, r, n, sub, c, jit=0)
lt = lambda A, prof, c, p=(0, 0, 0), n=40, sub=3, r=(0, 0, 0), s=1: A.lathe('uni', prof, n, p, c, r=r, sub=sub, s=s, jit=0)
tore = lambda A, R, r, p, c, k=1.0, n=36, rot=(0, 0, 0), s=1: A.lathe('uni', [(R + math.cos(a) * r, math.sin(a) * r * k) for a in np.linspace(-PI, PI, 11)], n, p, tint=c, r=rot, s=s, jit=0)
rond = lambda t, k=8: np.linspace(0, 1, k)
def gonfle(A, F, d, c, p=(0, 0, 0), n=48, m=12, rot=(0, 0, 0), mat='uni'): # forme plate et dodue : F(t) = contour, dans le sens des aiguilles depuis le haut
    with A.at(p, rot[1], 1, rot[0], rot[2]): A.grid(mat, lambda u, v: (lambda q, t: (q[0] * math.sin(t) ** .75, q[1] * math.sin(t) ** .75, -math.cos(t) * d))(F(u * TAU), .001 + v * (PI - .002)), n, m, tint=c, flip=True, jit=0)
COEUR = lambda t: (.98 * math.sin(t) ** 3, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16.5)
ECLAIR = [(.28, 1.3), (-.62, .02), (-.1, .02), (-.38, -1.3), (.66, .3), (.12, .3), (.72, 1.3)]
def eclair(A, p, s, c, d=.12, rot=(0, 0, 0)):
    with A.at(p, rot[1], s, rot[0], rot[2]): A.prism('uni', ECLAIR, d, tint=c, jit=0)
def roue(A, R, dents, e, c, p=(0, 0, 0), rot=(0, 0, 0)): # engrenage dodu, face vers +z
    with A.at(p, rot[1], 1, rot[0], rot[2]):
        lt(A, [(.0005, -e), (R * .86, -e), (R * .95, -e * .6), (R * .95, e * .6), (R * .86, e), (.0005, e)], c, n=44, sub=1, r=(PI / 2, 0, 0)); tore(A, R * .62, e * .5, (0, 0, e), LAIT, 1, 36, (PI / 2, 0, 0)); b(A, R * .24, (0, 0, e), JAUNE, (1, 1, .7), 18)
        for i in range(dents): a = i / dents * TAU; bx(A, R * .3, R * .3, e * 1.7, (math.sin(a) * R, math.cos(a) * R, 0), c, (0, 0, -a), .09)

M = {}
# ---------- La terrasse : dalles en couronnes, grand éclair de cuivre incrusté, créneaux ronds ----------
A = M['terrasse'] = Atelier(601); RT = 11.2
def sol(u, v):
    a = u * TAU; r = RT * v; k = 0; n = 1
    for i, (R, m) in enumerate(((3.6, 1), (5.9, 14), (8.2, 20), (10.4, 28))):
        if r > R: k = i + 1; n = (14, 20, 28, 34)[min(i, 3)]
    bord_ = min(abs(r - R) for R in (3.6, 5.9, 8.2, 10.4)); jo = abs(math.sin(a * n / 2 + k * .9)) * r * 2 / n if k else 9; j = min(bord_, jo); i = int((a * n / TAU) + k * .9 / PI) if k else 0
    return a, r, j, k, i
def teinte(u, v):
    a, r, j, k, i = sol(u, v); c = lin(('#ffe6b8', '#7fd4dc', '#9fc0ff', '#7fd4dc', '#9fb0f5')[k]); c = c * (.93 + .14 * ((i * 7 + k * 3) % 5) / 4)
    return mix(lin('#4f7fc4'), c, ss(.03, .15, j))
A.grid('uni', lambda u, v: (lambda a, r, j, k, i: (math.sin(a) * r, -.06 + .06 * ss(.0, .16, j), math.cos(a) * r))(*sol(u, v)), 360, 74, col=teinte, flip=True, jit=0)
for R in (3.6, 10.4): tore(A, R, .1, (0, .0, 0), CUIVRE, .5, 90)
lt(A, [(9.2, -14), (9.4, -6), (10.2, -2.4), (11.3, -1.2), (11.75, -.9), (11.8, -.1), (11.5, .02), (11.15, -.02)], PIER, n=80, sub=2); tore(A, 11.6, .22, (0, -1.15, 0), CUIVRE, 1, 80)
for i in range(44): # créneaux, ouverts devant
    a = i / 44 * TAU
    if abs((a + PI) % TAU - PI) < 1.12: continue
    x, z = math.sin(a) * 11.45, math.cos(a) * 11.45; h = 1.05 if i % 2 else .55; bx(A, 1.5, h, .75, (x, h / 2 - .05, z), PIERC if i % 2 else PIER, (0, a, 0), .2)
for i in range(7): a = (i - 3) * .3; b(A, .3, (math.sin(a) * 11.4, .18, math.cos(a) * 11.4), JAUNE if i % 2 else CUIVRE, n=16); lt(A, [(.34, -.1), (.3, .02), (.0005, .05)], PIERF, (math.sin(a) * 11.4, .0, math.cos(a) * 11.4), 16, 1)
eclair(A, (0, .02, 6.6), 1.5, CUIVRE, .05, (-PI / 2, 0, 0)); eclair(A, (0, .035, 6.6), 1.22, JAUNE, .05, (-PI / 2, 0, 0))
# Tuyaux de cuivre : de chaque côté de l'antenne vers les socles et les machines
for s in (-1, 1): tb(A, [(s * .6, .1, 2.4), (s * 3.4, .1, 4.2), (s * 7.4, .1, 4.9), (s * 10.2, .1, 2.2), (s * 10.4, .12, -3)], .13, CUIVRE, 10, 8); [tore(A, .18, .06, p, LAIT, 1, 16, (0, r, PI / 2)) for p, r in (((s * 3.4, .1, 4.2), -.2 * s), ((s * 7.4, .1, 4.9), .25 * s), ((s * 10.2, .1, 2.2), PI / 2))]
# ---------- L'antenne du milieu, où tombe la foudre ----------
A = M['antenne'] = Atelier(610); lt(A, [(1.15, 0), (1.12, .2), (.85, .3), (.6, .42), (.0005, .45)], PIERF, n=44); [b(A, .1, (math.sin(a) * .98, .24, math.cos(a) * .98), JAUNE, n=10) for a in np.arange(10) / 10 * TAU]
lt(A, [(.34, .35), (.24, .6), (.2, 1.3)], LAIT, n=24, sub=1); [tore(A, .37 - i * .02, .085, (0, .52 + i * .16, 0), CUIVRE, 1, 26) for i in range(5)]
for i in range(4): a = i / 4 * TAU + .4; tb(A, [(math.sin(a) * .2, 1.35, math.cos(a) * .2), (math.sin(a) * .55, 1.45, math.cos(a) * .55), (math.sin(a) * .62, 1.72, math.cos(a) * .62)], .05, CUIVRE, 8, 4); b(A, .1, (math.sin(a) * .62, 1.78, math.cos(a) * .62), JAUNE, n=10)
b(A, .36, (0, 1.6, 0), JAUNE, n=28)
# ---------- Socle d'un joueur : il monte avec les points ; écran devant, posé en (0, -.42, 1.095) ----------
A = M['socle'] = Atelier(615) # le dessus est à y = 0
lt(A, [(.62, -4), (.62, -.75), (.8, -.68), (.98, -.6), (1.0, -.14), (.96, -.04), (.86, .0), (.0005, .0)], PIERC, n=48, sub=1); tore(A, .98, .07, (0, -.62, 0), CUIVRE, 1, 40); [tore(A, .64, .075, (0, -1.0 - i * .42, 0), CUIVRE if i % 2 else CUIVREF, 1, 28) for i in range(6)]
bx(A, 1.86, .94, .2, (0, -.42, .98), CUIVRE, e=.12)
A = M['cercle'] = Atelier(616); tore(A, .8, .075, (0, .0, 0), '#ffffff', .8, 44)
A = M['trappe'] = Atelier(617); lt(A, [(.0005, .012), (.66, .012), (.78, .05), (1.05, .06), (1.12, .0)][::-1], PIERF, n=40, sub=1); tore(A, 1.02, .07, (0, .05, 0), CUIVRE, .8, 40)
# ---------- La canne : la main est en (0, 0, 0), la fourche en haut, la boule en (0, 1.32, 0) ----------
A = M['canne'] = Atelier(620); tb(A, [(0, -.3, 0), (0, .4, 0), (0, .92, 0)], .042, '#8a5fd0', 10, 2); b(A, .07, (0, -.3, 0), JAUNE, n=10); tore(A, .07, .035, (0, .22, 0), CUIVRE, 1, 14); [tore(A, .085, .035, (0, .74 + i * .075, 0), CUIVRE, 1, 14) for i in range(3)]
for s in (-1, 1): tb(A, [(0, .92, 0), (s * .2, 1.02, 0), (s * .22, 1.3, 0)], .04, CUIVRE, 8, 5); b(A, .065, (s * .22, 1.34, 0), JAUNE, n=9)
b(A, .13, (0, 1.12, 0), JAUNE, n=16)
# ---------- La Nuée : corps, œil, pupille, paupière, sourcil, bouche ----------
A = M['nuee'] = Atelier(630); G = lambda y: mix(mix(lin('#5b55cf'), lin('#8f86f2'), ss(-2.4, .2, y)), lin('#ffd0ea'), ss(.6, 3.6, y))
def boule_(A, r, p, s=(1, .9, 1)): # dégradé selon la hauteur dans la nuée
    x, y, z = p; A.grid('uni', lambda u, v: (x + math.sin(u * TAU) * math.sin(v * PI) * r * s[0], y - math.cos(v * PI) * r * s[1], z + math.cos(u * TAU) * math.sin(v * PI) * r * s[2]), 40, 22, col=lambda u, v: G(y - math.cos(v * PI) * r * s[1]), jit=0)
for p, r in (((0, .3, 0), 3.0), ((-2.7, -.1, .1), 2.35), ((2.7, -.1, .1), 2.35), ((-1.5, 1.9, -.2), 2.1), ((1.35, 2.15, -.3), 2.25), ((-4.9, -.5, -.2), 1.7), ((4.9, -.45, -.2), 1.75), ((-3.6, 1.2, -.5), 1.7), ((3.7, 1.35, -.5), 1.65), ((0, -1.1, .4), 1.9), ((-2.1, -1.35, .2), 1.35), ((2.2, -1.3, .2), 1.4), ((6.3, -.7, -.3), 1.05), ((-6.3, -.75, -.3), 1.0)): boule_(A, r, p)
for s in (-1, 1): b(A, .62, (s * 3.0, -.45, 2.32), '#ff8fc4', (1, .7, .4), 20, (0, s * .35, 0))
tb(A, [(.1, 3.9, .1), (.5, 5.0, .2), (1.2, 4.9, .4), (1.05, 4.35, .5)], [.6, .42, .28, .12], '#ffd0ea', 16, 6) # sa mèche
A = M['oeil'] = Atelier(631); b(A, 1, (0, 0, 0), '#ffffff', n=30)
A = M['pupille'] = Atelier(632); b(A, .5, (0, 0, 0), '#3a2a9a', (1, 1.12, .3), 24); b(A, .34, (0, 0, .07), ENCRE, (1, 1.12, .3), 20); b(A, .14, (-.16, .22, .14), '#ffffff', (1, 1, .5), 12); b(A, .07, (.15, -.16, .15), '#ffffff', (1, 1, .5), 8)
A = M['paupiere'] = Atelier(633); lt(A, [(1.07, 0), (1.05, .2), (.9, .58), (.58, .9), (.0005, 1.07)], '#7a70e6', n=36)
for i in range(5): a = (i - 2) * .32; tb(A, [(math.sin(a) * 1.05, .02, math.cos(a) * 1.05), (math.sin(a) * 1.28, .06, math.cos(a) * 1.28), (math.sin(a) * 1.4, .22, math.cos(a) * 1.4)], [.06, .05, .02], ENCRE, 8, 3)
A = M['sourcil'] = Atelier(634); tb(A, [(-.75, -.05, 0), (0, .12, .05), (.75, -.02, 0)], [.13, .2, .12], '#3f38a8', 12, 5)
A = M['bouche'] = Atelier(635); tore(A, .62, .15, (0, 0, .04), '#ff7fb5', 1, 36, (PI / 2, 0, 0)); b(A, .62, (0, 0, -.02), '#4a1f5e', (1, 1, .2), 28); b(A, .36, (0, -.3, .06), '#ff8fa8', (1.1, .6, .3), 18)
A = M['larme'] = Atelier(636); b(A, .5, (0, 0, 0), '#6fd0ff', (.7, 1.1, .7), 14)
# ---------- Les leurres ----------
A = M['leurre0'] = Atelier(640) # banane, courbée comme un éclair
tb(A, [(.55, 1.15, 0), (.1, .85, 0), (-.28, .25, 0), (-.3, -.35, 0), (.0, -.85, 0), (.45, -1.15, 0)], [.13, .3, .4, .4, .3, .12], '#ffd93b', 18, 6); b(A, .13, (.58, 1.2, 0), '#8a5a2a', (1, 1.5, 1), 10); b(A, .12, (.5, -1.18, 0), '#8a5a2a', n=10); [b(A, .1, (-.22 + s * .14, .1, .38), ENCRE, n=10) for s in (-1, 1)]; tb(A, [(-.4, -.12, .36), (-.24, -.2, .4), (-.08, -.12, .36)], .03, ENCRE, 6, 4)
A = M['leurre1'] = Atelier(641); b(A, .8, (0, -.3, 0), '#ffd93b', (1, .8, 1.25), 26); b(A, .56, (0, .55, .45), '#ffd93b', n=24); b(A, .26, (0, .45, .98), '#ff8a3d', (1.2, .5, 1.1), 16); [b(A, .1, (s * .24, .7, .88), ENCRE, n=10) for s in (-1, 1)]; [b(A, .42, (s * .75, -.2, -.1), '#ffbf2e', (.4, .7, 1.1), 16) for s in (-1, 1)]; b(A, .3, (0, .1, -1.0), '#ffbf2e', (.9, 1, .8), 14)
A = M['leurre2'] = Atelier(642); b(A, 1.0, (0, 0, 0), '#ff8fc4', n=34); [b(A, r, p, '#f06aa8', (1, 1, .35), 14) for p, r in (((.5, .5, .72), .2), ((-.62, -.4, .7), .18), ((.55, -.5, .7), .13), ((-.35, .72, .62), .12))]; [tb(A, [(s * .44, .08, .9), (s * .28, .0, .97), (s * .12, .08, 1.0)], .035, ENCRE, 7, 4) for s in (-1, 1)]; b(A, .1, (0, -.28, .97), '#7a2a5e', n=10)
A = M['leurre3'] = Atelier(643); tb(A, [(-.1, 1.0, 0), (-.1, .3, 0), (-.05, -.45, 0), (.35, -.72, 0), (.8, -.72, 0)], [.42, .4, .44, .42, .36], '#35c9c0', 22, 6); b(A, .36, (.82, -.72, 0), LAIT, n=18); b(A, .43, (-.1, -.52, 0), '#ff6f61', n=20); [tore(A, .42, .09, (-.1, y, 0), c, 1, 26) for y, c in ((1.0, LAIT), (.68, '#ff6f61'), (.4, LAIT))]; b(A, .36, (-.1, 1.0, 0), '#1f7f86', (1, .15, 1), 18)
A = M['leurre4'] = Atelier(644); b(A, .72, (0, 0, 0), '#ff8a4a', (1.35, .85, .6), 26); gonfle(A, lambda t: (.5 * math.sin(t) * (1 + .35 * abs(math.cos(t))), .62 * math.cos(t)), .14, '#ffb52e', (-1.12, 0, 0)); gonfle(A, lambda t: (.4 * math.sin(t), .3 * math.cos(t)), .1, '#ffb52e', (0, .62, 0)); [b(A, .19, (.52, .16, s * .36), '#ffffff', n=14) for s in (-1, 1)]; [b(A, .1, (.58, .17, s * .5), ENCRE, n=10) for s in (-1, 1)]; [tb(A, [(x, .42, .33), (x - .1, 0, .46), (x, -.42, .33)], .04, LAIT, 7, 4) for x in (-.05, -.4)]
A = M['leurre5'] = Atelier(645); gonfle(A, COEUR, .42, '#ff5f9e'); b(A, .16, (-.45, .4, .32), '#ffc2da', (1, 1.3, .4), 12, (0, 0, .5))
A = M['coeur'] = Atelier(646); gonfle(A, COEUR, .36, '#ff5f9e', n=32, m=8)
A = M['eclat'] = Atelier(647); b(A, .5, (0, 0, 0), '#ffffff', n=10)
A = M['nuelle'] = Atelier(648); [b(A, r, p, '#8f9af0', (1, .85, 1), 16) for p, r in (((0, .05, 0), .42), ((-.4, -.04, 0), .3), ((.4, -.04, 0), .32), ((.12, .22, -.05), .32))]; [b(A, .05, (s * .13, .06, .4), ENCRE, n=8) for s in (-1, 1)]; tb(A, [(-.09, -.1, .4), (0, -.06, .42), (.09, -.1, .4)], .02, ENCRE, 6, 3)
# ---------- Machines du laboratoire ----------
A = M['bobine'] = Atelier(650) # grande bobine ; la boule est en (0, 6.2, 0)
lt(A, [(1.7, 0), (1.65, .4), (1.25, .55), (1.1, .9), (.0005, .95)], PIERF, n=44); lt(A, [(.75, .8), (.68, 2.8), (.6, 4.7)], LAIT, n=30, sub=2); [tore(A, .8 - i * .008, .1, (0, 1.15 + i * .24, 0), CUIVRE if i % 3 else CUIVREF, 1, 30) for i in range(15)]; tore(A, 1.05, .42, (0, 5.15, 0), CUIVRE, 1, 44); lt(A, [(.7, 4.75), (.9, 5.15), (.7, 5.5), (.2, 5.7), (.16, 6.1)], CUIVREF, n=30, sub=2); b(A, .42, (0, 6.2, 0), JAUNE, n=24); [b(A, .13, (math.sin(a) * 1.45, .46, math.cos(a) * 1.45), JAUNE, n=10) for a in np.arange(8) / 8 * TAU]
A = M['alambic'] = Atelier(651) # cornue verte et ses fioles
bx(A, 5.2, .3, 1.9, (0, 1.35, 0), '#c98a5e', e=.13); [bx(A, .34, 1.4, .34, (x, .65, z), '#a8693c', e=.1) for x in (-2.2, 2.2) for z in (-.6, .6)]
lt(A, [(.0005, 1.72), (.6, 1.78), (1.05, 2.3), (1.1, 2.85), (.75, 3.4), (.3, 3.75), (.26, 4.5), (.36, 4.62)], '#5fe6a0', (-1.2, 0, 0), 40); lt(A, [(1.09, 2.35), (1.17, 2.6), (1.14, 2.85)], '#b8ffd6', (-1.2, 0, 0), 40, 2); lt(A, [(.75, 1.48), (.6, 1.6), (.62, 1.8)], CUIVRE, (-1.2, 0, 0), 30, 1); tb(A, [(-1.2, 4.5, 0), (-1.1, 5.1, 0), (-.2, 5.2, 0), (.7, 4.3, 0), (1.1, 3.1, 0)], [.26, .25, .22, .18, .14], CUIVRE, 16, 7)
for x, c, r, h in ((1.1, '#ff74ad', .5, 1.4), (2.0, '#ffb52e', .36, 1.1), (.3, '#4f9dff', .3, .85)): lt(A, [(.0005, 1.5), (r, 1.52), (r * 1.02, 1.6), (r * .5, 1.5 + h * .65), (r * .36, 1.5 + h), (r * .5, 1.55 + h)], c, (x, 0, .3), 28); tore(A, r * .42, .05, (x, 1.55 + h, .3), LAIT, 1, 20)
for i in range(6): b(A, (.13, .09, .11)[i % 3], (-1.2 + math.sin(i * 2.1) * .5, 2.3 + i * .16, .92 - .03 * i), '#eafff2', n=10)
A = M['machine'] = Atelier(652) # armoire à cadran ; aiguille et roues animées par le jeu
bx(A, 3.4, 4.0, 1.8, (.6, 2, 0), '#ff7a6b', e=.4); bx(A, 3.8, .5, 2.1, (.6, .2, 0), CUIVREF, e=.2); bx(A, 3.7, .45, 2.0, (.6, 4.05, 0), CUIVRE, e=.2); tore(A, .95, .14, (.6, 2.75, .92), CUIVRE, 1, 40, (PI / 2, 0, 0)); b(A, .95, (.6, 2.75, .86), LAIT, (1, 1, .1), 32); [b(A, .07, (.6 + math.sin(a) * .72, 2.75 + math.cos(a) * .72, .97), c, n=8) for a, c in zip(np.linspace(-1.9, 1.9, 9), ['#35c46a'] * 3 + [JAUNE] * 3 + ['#ff4f5e'] * 3)]
[b(A, .17, (-.35 + i * .48, 1.15, .92), c, n=14) for i, c in enumerate(('#ffd93b', '#35c9c0', '#ff9fd0', '#ffffff', '#9a7bff'))]; tb(A, [(1.6, 4.2, 0), (1.6, 5.2, 0), (2.2, 5.5, 0)], .28, CUIVRE, 16, 5); lt(A, [(.28, 0), (.46, .25), (.42, .3)], CUIVREF, (2.2, 5.5, 0), 20, 1, (0, 0, -PI / 2))
A = M['aiguille'] = Atelier(653); tb(A, [(0, -.12, 0), (0, .62, 0)], [.07, .03], '#ff3f6e', 8, 2); b(A, .11, (0, 0, 0), ENCRE, n=12)
A = M['roue'] = Atelier(654); roue(A, 1.25, 11, .2, JAUNE)
A = M['roue2'] = Atelier(655); roue(A, .85, 8, .18, '#35c9c0')
# ---------- Les gargouilles spectatrices et leur parapluie ----------
A = M['gargouille'] = Atelier(660); b(A, .5, (0, .42, 0), '#ffffff', (1, .95, .9), 24); b(A, .36, (0, .36, .2), '#fff3dc', (1, 1, .75), 18); b(A, .46, (0, 1.05, .08), '#ffffff', (1.12, .9, 1), 26); [b(A, .13, (s * .19, 1.12, .46), '#ffffff', (1, 1.15, .6), 14) for s in (-1, 1)]; [b(A, .075, (s * .18, 1.12, .54), ENCRE, n=10) for s in (-1, 1)]; b(A, .16, (0, .92, .5), '#fff3dc', (1.3, .8, .8), 14); [lt(A, [(.05, 0), (.0005, .1)], '#ffffff', (s * .1, .9, .6), 8, 1, (PI, 0, 0)) for s in (-1, 1)]
for s in (-1, 1): lt(A, [(.11, 0), (.08, .16), (.0005, .32)], JAUNE, (s * .26, 1.38, .02), 14, 2, (0, 0, -s * .35)); gonfle(A, lambda t: (.34 * math.sin(t) * (1 + .25 * math.cos(3 * t)), .4 * math.cos(t)), .06, '#ffffff', (s * .66, .72, -.2), 30, 8, (0, s * .3, -s * .6)); b(A, .16, (s * .3, .06, .28), '#ffffff', (1, .6, 1.3), 12); b(A, .12, (s * .42, .5, .28), '#ffffff', n=12); b(A, .08, (s * .36, .98, .36), '#ff9fb0', (1, .7, .5), 10)
A = M['parapluie'] = Atelier(661); K = 8 # ouvert, la poignée est en (0, 0, 0)
A.grid('uni', lambda u, v: (lambda a, r: (math.sin(a) * r, 1.32 - .42 * v ** 2 + .05 * abs(math.sin(a * K / 2)) * v, math.cos(a) * r))(u * TAU, .82 * v * (1 - .07 * (1 - abs(math.cos(u * TAU * K / 2))) * v)), 48, 10, col=lambda u, v: lin('#ffffff') if int(u * K) % 2 else lin('#ffe9b8'), flip=True, jit=0); A.grid('uni', lambda u, v: (lambda a, r: (math.sin(a) * r, 1.28 - .42 * v ** 2, math.cos(a) * r))(u * TAU, .8 * v), 48, 6, tint='#e8dcff', jit=0); tb(A, [(0, 0, 0), (0, 1.42, 0)], .035, '#8a5fd0', 8, 2); b(A, .06, (0, 1.42, 0), JAUNE, n=8)
# ---------- Le village de travers : maisons-tours aux toits pointus, posées en bas ----------
def maison(A, w, h, toit, mur, k, pic): # (0, 0, 0) au pied ; elle penche
    q = .12 * (1 if k % 2 else -1); X = lambda y: q * y * y / h * .7
    A.grid('uni', lambda u, v: (lambda a, y: (X(y) + math.copysign(abs(math.sin(a)) ** .45, math.sin(a)) * w * (1 + .1 * v ** 3), y, math.copysign(abs(math.cos(a)) ** .45, math.cos(a)) * w * (1 + .1 * v ** 3)))(u * TAU, v * h), 40, 8, tint=mur, jit=0)
    lt(A, [(w * 1.05, -.3), (w * 1.62, -.12), (w * 1.6, .1), (w * 1.05, pic * .28), (w * .6, pic * .6), (w * .24, pic * .88), (.05, pic * 1.05)], toit, (X(h), h, 0), 36, 3); tore(A, w * 1.56, .1, (X(h), h - .06, 0), LAIT, 1, 36); tb(A, [(X(h), h + pic, 0), (X(h) + q, h + pic + .9, 0)], .06, CUIVRE, 8, 2); b(A, .16, (X(h) + q, h + pic + 1, 0), JAUNE, n=12)
    for y, x in ((h * .74, 0), (h * .42, -.42 * w), (h * .42, .42 * w)): A.ball('lumiere', .3, (X(y) + x, y, w * 1.03), (1, 1.4, .3), 16, tint='#ffd97a', jit=0); tore(A, .33, .08, (X(y) + x, y, w * 1.05), LAIT, 1, 22, (PI / 2, 0, 0), (1, 1, 1.4))
    if k % 2 == 0: x = X(h) + w * .8; bx(A, .6, 1.7, .6, (x, h + pic * .42, -.1), '#ff9a7a', e=.12); bx(A, .8, .28, .8, (x, h + pic * .42 + .9, -.1), LAIT, e=.1)
for k, a in enumerate(((1.7, 5.5, '#ff6f61', '#ffeccf', 0, 4.4), (1.4, 7.5, '#35c9c0', '#ffe0ea', 1, 5), (2.1, 4.6, '#9a7bff', '#e6f0ff', 2, 3.8), (1.5, 6.4, '#ffb52e', '#d9f5e6', 3, 5.6))): maison(M.setdefault(f'maison{k}', Atelier(670 + k)), *a)
A = M['vallee'] = Atelier(680)
def val(u, v): x = (2 * u - 1) * 130; z = 14 - 150 * v; h = 24 * ss(-55, -125, z) * (.75 + .3 * math.sin(x * .07 + 1) + .16 * math.sin(x * .19)) + 10 * ss(45, 100, abs(x)) * ss(10, -50, z) + 1.2 * math.sin(x * .13 + z * .1); return (x, -14 + h, z)
A.grid('uni', val, 100, 60, col=lambda u, v: mix(mix(lin('#7ad06a'), lin('#2fae8f'), ss(.15, .55, v)), lin('#4a78d8'), ss(.5, .95, v)), flip=False, jit=0)
for i in range(60): x = A.r.uniform(-75, 75); z = -A.r.uniform(8, 80); y = val(x / 260 + .5, (14 - z) / 150)[1]; q = A.r.uniform(1.0, 2.1); b(A, q, (x, y + q * .5, z), ('#4fc46a', '#8bdc5a', '#2fae7c')[i % 3], (1, 1.1, 1), 16)
A = M['nuage'] = Atelier(681); [b(A, r, p, '#ffffff', (1.15, .7, 1), 22) for p, r in (((0, 0, 0), 2.2), ((-2.4, -.3, .2), 1.6), ((2.5, -.25, 0), 1.7), ((-.9, .8, -.2), 1.5), ((1.2, .9, -.1), 1.4), ((4.2, -.5, 0), 1.0), ((-4.0, -.5, 0), .95))]

ESSAI = 'essai' in sys.argv; MAT = materials(); objs = []; Sc = cycles(48); N = 24 if ESSAI else 160
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 320, 0, 0); objs.append(o); o.visible_shadow = not o.name.endswith('lumiere')
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs if len(o.data.vertices) > 7000})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#ffe0b0'), 1); e[1].position = .75; e[1].color = (*lin('#bcd0ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-14, 26, 16), '#ffe6c8', 2.8); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), N); log('cuisson 1'); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), N); log('cuisson 2')
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in ('eclat', 'coeur', 'canne', 'roue', 'roue2', 'aiguille', 'paupiere', 'pupille', 'leurre0', 'leurre1', 'leurre2', 'leurre3', 'leurre4', 'leurre5', 'larme'): c = np.tile(c.mean(0), (len(c), 1)).astype(np.float32)  # ils tournent : lumière égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'foudre'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
