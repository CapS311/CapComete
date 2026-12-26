# Arène du mini-jeu Ça va partir en slip : une cour d'immeubles ensoleillée, pleine de linge et de mamies aux fenêtres. Style pâte à modeler.
# blender -b --factory-startup --python slip.py -- cuire   (ajouter « essai » pour une cuisson rapide)
# Repère : le sol est à y = 0, les joueurs sont en z = 9 et volent vers z négatif. Tailles des cibles : mêmes valeurs que shared/slip.js.
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'foudre.py'), encoding='utf8').read().split('\nCOEUR = ')[0]) # mêmes raccourcis : b, bx, tb, lt, tore, gonfle
LINGE = '#ffffff'; ORC = '#ffe27a'; ORF = '#f2a51e'; BOIS = '#c98a55'; BOISC_ = '#e2ad72'; PEAU = ('#ffd9b8', '#f3b98d', '#c98a62'); VERTC = '#7fd65a'; VERTS_ = '#5cc04f'; GRIS = '#dfe3f0'
def plat(A, P, d, c, p=(0, 0, 0), rot=(0, 0, 0), centre=None, n=64, m=10): # vêtement dodu : contour dans le sens des aiguilles, vu d'un point central
    P = [np.array(q, float) for q in P]; L = [0]; [L.append(L[-1] + np.linalg.norm(P[(i + 1) % len(P)] - P[i])) for i in range(len(P))]; C = np.array(centre if centre is not None else np.mean(P, 0), float)
    def F(t):
        out = np.zeros(2)
        for q in (-.02, 0, .02): # coins adoucis
            s = ((t / TAU + q) % 1) * L[-1]; i = max(0, min(len(P) - 1, int(np.searchsorted(L, s, 'right')) - 1)); k = (s - L[i]) / max(1e-6, L[i + 1] - L[i]); out += P[i] + (P[(i + 1) % len(P)] - P[i]) * k
        return tuple(out / 3 - C)
    gonfle(A, F, d, c, (p[0] + C[0], p[1] + C[1], p[2]), n, m, rot)
def culotte(A, c, bord, sens=1, r=1.0, pli=None, T=None): # T : atelier des bordures, pour les garder blanches quand le tissu prend la couleur du joueur ; # la taille est à y = 0 ; le corps gonfle vers le bas (sens = -1) ou vers le haut (1)
    y = lambda v: v * sens * r; T = T or A; e = 1.35 if T is not A else 1
    P = [(.9, 0), (1.0, .12), (1.14, .42), (1.12, .8), (.86, 1.12), (.42, 1.28), (.0005, 1.3)]; P = [(a * r, y(h)) for a, h in P]
    A.lathe('uni', P if sens > 0 else P[::-1], 48, tint=c, sub=3, jit=0)
    tore(T, .93 * r, .12 * r * e, (0, y(.02), 0), bord, 1.1, 48); [tore(T, .97 * r, .03 * r, (0, y(.19 + i * .07), 0), pli or bord, 1, 48) for i in range(2)]
    for s in (-1, 1): # les deux jambes
        q = (s * .62 * r, y(1.12), 0); w = (s * .92 * r, y(1.62), 0); tb(A, [(s * .4 * r, y(.8), 0), q, w], [.62 * r, .56 * r, .5 * r], c, 26, 5); rot = (0, 0, -s * .54 * sens if sens > 0 else s * .54); tore(T, .49 * r, .1 * r * e, w, bord, 1.1, 32, rot); b(T, .46 * r, w, '#5a4a7a', (1, .16, 1), 24, rot)
    with A.at((0, 0, 0)): # la poche kangourou, côté caméra
        tb(T, [(-.3 * r, y(.18), 1.0 * r), (-.24 * r, y(.6), 1.15 * r), (0, y(.98), .97 * r)], .05 * r * e, bord, 9, 6); tb(T, [(.3 * r, y(.18), 1.0 * r), (.24 * r, y(.6), 1.15 * r), (0, y(.98), .97 * r)], .05 * r * e, bord, 9, 6)
M = {}
# ---------- Le sol : pelouse tondue en bandes, allée de dalles rondes tout autour ----------
A = M['sol'] = Atelier(701); LX, LZ0, LZ1 = 12.2, -22.6, 6.4 # la pelouse
def dedans(x, z): dx = max(abs(x) - (LX - 3), 0); dz = max(LZ0 + 3 - z, z - (LZ1 - 3), 0); return 3 - math.hypot(dx, dz)
def solc(u, v):
    x, z = (2 * u - 1) * 21, 26 - 56 * v; d = dedans(x, z)
    if d > 0: k = ss(-.25, .25, math.sin(z * PI / 2.6 + .25 * math.sin(x * .4))); return mix(lin('#6fce4e'), lin('#93e062'), k) * (1 + .05 * bruit(x * .8, z * .8))
    i, j = math.floor(x / 1.7 + .5 * (math.floor(z / 1.7) % 2)), math.floor(z / 1.7); fx, fz = (x / 1.7 + .5 * (j % 2)) % 1, (z / 1.7) % 1; e = min(fx, 1 - fx, fz, 1 - fz); return mix(lin('#d99a6a'), lin(('#ffd9a8', '#ffcf9a', '#ffe3bd')[(i * 7 + j * 3) % 3]), ss(.03, .11, e))
A.grid('uni', lambda u, v: (lambda x, z: (x, .1 * ss(0, .5, dedans(x, z)) - .1, z))((2 * u - 1) * 21, 26 - 56 * v), 190, 250, col=solc, flip=False, jit=0)
def tour(k): # bordure de galets autour de la pelouse
    P = []; [P.append((q[0] + math.cos(a) * 3, q[1] + math.sin(a) * 3)) for q, a0 in (((LX - 3, LZ1 - 3), 0), ((-LX + 3, LZ1 - 3), PI / 2), ((-LX + 3, LZ0 + 3), PI), ((LX - 3, LZ0 + 3), 1.5 * PI)) for a in np.linspace(a0, a0 + PI / 2, 9)]
    P.append(P[0]); P = np.array(P); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); return [(np.interp(s, L, P[:, 0]), np.interp(s, L, P[:, 1])) for s in np.linspace(0, L[-1], k, endpoint=False)]
for i, (x, z) in enumerate(tour(104)): b(A, .4, (x, -.04, z), ('#fff3e0', '#ffe0ea', '#e4ecff')[i % 3], (1, .55, 1), 12)
for i in range(46): # pâquerettes dans l'herbe
    x, z = A.r.uniform(-11, 11), A.r.uniform(-21.5, 5.5)
    if dedans(x, z) > .8: [b(A, .07, (x + math.cos(a) * .1, .07, z + math.sin(a) * .1), '#ffffff', (1, .5, 1), 7) for a in np.arange(5) / 5 * TAU]; b(A, .07, (x, .1, z), '#ffd23f', n=7)
# ---------- Immeubles : quatre façades, l'avant est à z = 0 et regarde vers +z. Fenêtres : mêmes places que public/js/arenes/slip/decor.js ----------
def fen(A, x, y, volet, w=1.5, h=1.9, fleurs=0):
    b(A, 1, (x, y + h / 2, -.02), '#3f6fb8', (w * .52, h * .54, .1), 20); bx(A, w * .94, h * .94, .16, (x, y + h / 2, .02), '#5fa8e8', e=.2); tb(A, [(x - w * .3, y + h * .5, .13), (x + w * .02, y + h * .86, .13)], .06, '#d9f4ff', 8, 2)
    tb(A, [(x - w / 2, y, .1), (x - w / 2, y + h * .9, .1), (x - w * .28, y + h * 1.06, .1), (x + w * .28, y + h * 1.06, .1), (x + w / 2, y + h * .9, .1), (x + w / 2, y, .1)], .12, CREME, 10, 4); bx(A, w + .6, .26, .6, (x, y - .06, .22), CREME, e=.12)
    for s in (-1, 1): bx(A, .74, h * 1.04, .16, (x + s * (w / 2 + .48), y + h / 2, .14), volet, (0, -s * .22, 0), .09); [bx(A, .5, .09, .1, (x + s * (w / 2 + .48), y + h * q, .25), fonce(volet, .78), (0, -s * .22, 0), .04, 2) for q in (.2, .4, .6, .8)]
    if fleurs: bx(A, w + .2, .36, .42, (x, y + .2, .5), '#e8764f', e=.14); [b(A, .2, (x + q * .3, y + .48 + .05 * (i % 2), .52), VERTS_, (1, .8, 1), 10) or b(A, .14, (x + q * .3, y + .64 + .07 * (i % 2), .58), ('#ff5f8f', '#ffd23f', '#ffffff')[(i + fleurs) % 3], n=9) for i, q in enumerate((-2, -1, 0, 1, 2))]
def immeuble(A, k, et, mur, volet, toit): # 8.4 de large, et étages de 3.6
    H = 4.4 + et * 3.6; bx(A, 8.3, H + 1, 3.2, (0, H / 2 - .5, -1.6), mur, e=.35); bx(A, 8.5, .8, 3.4, (0, .2, -1.6), fonce(mur, .75), e=.2); bx(A, 8.7, .34, 3.6, (0, 3.9, -1.6), CREME, e=.15); bx(A, 9.0, .55, 4.0, (0, H + .2, -1.6), CREME, e=.24)
    pan(A, (-4.5, H + .35, .4), (4.5, H + .35, .4), (4.1, H + 2.7, -2.4), (-4.1, H + 2.7, -2.4), creux=-.2, tint=toit); boudin(A, [(-4.2, H + 2.75, -2.4), (4.2, H + 2.75, -2.4)], .26, fonce(toit, .8))
    for i in range(et):
        for j, x in enumerate((-2.6, 0, 2.6)): fen(A, x, 5.0 + i * 3.6, volet, w=1.3, fleurs=(i * 3 + j + k) % 3 if (i + j + k) % 2 else 0)
    x = (-2.2, 2.2, 0, -2.2)[k]; porte(A, (x, 0, .06), 1.7, 1.9, volet); [bx(A, 2.6 - i * .5, .24, 1.2 - i * .4, (x, .1 + i * .2, .5), CREME, e=.1) for i in range(2)]
    for q in (-2.4, 2.4) if x == 0 else ((-x * .55 if abs(x) > 1 else 2.4),): # store rayé et vitrine
        w = 2.0 if x == 0 else 3.4; bx(A, w, 1.9, .2, (q, 1.75, .06), '#5fa8e8', e=.18); bx(A, w + .3, .25, .5, (q, .72, .2), CREME, e=.1); tb(A, [(q - w * .3, 1.4, .18), (q - w * .05, 2.3, .18)], .07, '#d9f4ff', 8, 2)
        nb = int(w / .42); [tb(A, [(q + (i - (nb - 1) / 2) * w * 1.12 / nb, 3.3, .1), (q + (i - (nb - 1) / 2) * w * 1.12 / nb, 3.1, .8), (q + (i - (nb - 1) / 2) * w * 1.12 / nb, 2.65, 1.25)], w * .6 / nb, volet if i % 2 else CREME, 12, 4) for i in range(nb)]
    cheminee(A, (2.6 if k % 2 else -2.6, H + 1.1, -1.7), 2.5, .9)
    tb(A, [(4.05, .2, .12), (4.05, H * .5, .12), (4.05, H, .12)], .13, volet, 10, 8)
for k, a in enumerate(((3, '#ffb59a', '#3fb7c9', '#e8604a'), (2, '#ffe08a', '#6f8df0', '#f08a3f'), (4, '#a9dcf5', '#ff8a5c', '#5a78e0'), (3, '#ffc4dc', '#4fc08a', '#9a5fd6'))): immeuble(M.setdefault(f'immeuble{k}', Atelier(710 + k)), k, *a)
# ---------- Le lance-slip ----------
A = M['poteau'] = Atelier(720); tb(A, [(0, -.3, 0), (0, 1.0, 0), (0, 2.05, 0)], [.24, .19, .2], BOIS, 18, 5); b(A, .27, (0, 2.12, 0), '#ffd23f', n=20); [tore(A, .21, .06, (0, y, 0), CREME, 1, 22) for y in (.35, 1.72)]; b(A, .5, (0, 0, 0), VERTS_, (1, .3, 1), 14)
A = M['slip'] = Atelier(721); culotte(A, LINGE, '#ffffff', -1, .82, '#dcdcea', M.setdefault('slipbord', Atelier(726))) # le tissu est teint à la couleur du joueur, pas les bordures
A = M['parachute'] = Atelier(722); culotte(A, LINGE, '#ffffff', 1, 1.15, '#dcdcea', M.setdefault('toilebord', Atelier(727)))
A = M['sangle'] = Atelier(723); tb(A, [(0, 0, 0), (0, 0, .5), (0, 0, 1)], .5, '#ffffff', 10, 3) # longueur 1 selon z, épaisseur 1
A = M['cape'] = Atelier(724); culotte(A, ORC, ORF, -1, .5, ORF)
A = M['anneau'] = Atelier(725); tore(A, 1, .09, (0, 0, 0), '#ffffff', .6, 48)
# ---------- Les cibles ----------
A = M['cible0'] = Atelier(730) # panier à linge : osier tressé
def osier(u, v): return lin('#e8b06a') * (.8 + .28 * abs(math.sin(u * PI * 26 + (PI / 2 if int(v * 7) % 2 else 0)))) * (.82 + .2 * abs(math.sin(v * 7 * PI)))
A.grid('uni', lambda u, v: (lambda a, r: (math.sin(a) * r, v * .92, math.cos(a) * r))(u * TAU, .86 + .26 * v ** .7 + .03 * abs(math.sin(v * 7 * PI))), 104, 28, col=osier, jit=0); tore(A, 1.13, .1, (0, .93, 0), '#d2934e', 1, 48); tore(A, .9, .1, (0, .06, 0), '#d2934e', 1, 40)
for s in (-1, 1): tb(A, [(s * 1.12, .86, -.32), (s * 1.42, 1.12, -.2), (s * 1.42, 1.12, .2), (s * 1.12, .86, .32)], .08, '#d2934e', 10, 6)
for i, (x, z, r, c) in enumerate(((0, 0, .6, '#ffffff'), (.5, .2, .45, '#ff8fb5'), (-.5, .15, .46, '#7fd0ff'), (.1, -.52, .45, '#ffe07a'), (-.12, .58, .4, '#b9a0ff'), (.55, -.4, .34, '#8fe0a0'), (-.55, -.42, .36, '#ffb27a'))): b(A, r, (x, .62, z), c, (1.1, .55, 1), 16, (0, i, .15))
A = M['corde'] = Atelier(731) # les deux poteaux et le fil ; le drap y est accroché à y = 2.85
for s in (-1, 1): tb(A, [(s * 2.15, -.3, 0), (s * 2.15, 1.5, 0), (s * 2.15, 3.15, 0)], .13, '#4f8df0', 14, 6); tb(A, [(s * 2.15, 3.0, -.55), (s * 2.15, 3.05, 0), (s * 2.15, 3.0, .55)], .09, '#4f8df0', 10, 4); b(A, .19, (s * 2.15, 3.2, 0), '#ffd23f', n=16); b(A, .42, (s * 2.15, 0, 0), VERTS_, (1, .3, 1), 12)
tb(A, [(-2.15, 3.02, 0), (0, 2.93, 0), (2.15, 3.02, 0)], .035, '#fff6e6', 8, 8)
A = M['drap'] = Atelier(732) # pend depuis y = 0
def tissu(u, v, z): x = (2 * u - 1) * 1.72; return (x, -2.5 * v, z + (.06 + .12 * v) * math.sin(u * 15) + .05 * v * math.sin(u * 6 + 1))
def motif(u, v): d = min(math.hypot((u - (i + .5 * (j % 2) + .25) / 5) * 3.44, (v - (j + .5) / 5) * 2.5) for i in range(5) for j in range(5)); return lin('#ff7fb0') if d < .15 else lin('#ffffff') if v < .93 and v > .05 else lin('#ffb3d0')
for z, f in ((.035, True), (-.035, False)): A.grid('uni', lambda u, v, z=z: tissu(u, v, z), 90, 60, col=motif, flip=f, jit=0)
tb(A, [tissu(u, 1, 0) for u in np.linspace(0, 1, 24)], .05, '#ff9cc4', 8, 2); [tb(A, [tissu(u, v, 0) for v in np.linspace(0, 1, 5)], .045, '#ffffff', 8, 2) for u in (0, 1)]
for x in (-1.5, -.5, .5, 1.5): bx(A, .11, .34, .16, (x, .02, .02), '#ffb52e', e=.05)
A = M['cible2'] = Atelier(733) # baignoire de mousse
with A.at((0, 0, 0), 0, (1.18, 1, .95)): lt(A, [(.0005, .22), (.8, .24), (1.12, .45), (1.27, .8), (1.34, 1.0), (1.42, 1.06), (1.42, 1.14), (1.3, 1.14), (1.2, 1.0)], '#ff8fb8', n=56); tore(A, 1.36, .1, (0, 1.1, 0), '#ffffff', 1, 56)
for a in (.7, 2.44, 3.84, 5.58): b(A, .24, (math.sin(a) * 1.0, .16, math.cos(a) * .85), '#ffd23f', (1, .9, 1), 14)
for i in range(34): a = i * 2.4; r = 1.12 * math.sqrt((i + .5) / 34); b(A, A.r.uniform(.24, .4), (math.sin(a) * r * 1.15, 1.02 + A.r.uniform(-.02, .16) * (1.2 - r), math.cos(a) * r * .95), ('#ffffff', '#f2fbff', '#e6f4ff')[i % 3], n=14)
tb(A, [(1.45, .9, -.5), (1.6, 1.7, -.5), (1.3, 1.95, -.4), (1.05, 1.7, -.35)], .09, '#ffd23f', 12, 6); [b(A, .1, (1.52, 1.35, -.5 + s * .2), '#ff6f61', n=10) for s in (-1, 1)]
b(A, .24, (-.85, 1.36, .45), '#ffd93b', (1.25, .9, 1), 14); b(A, .17, (-1.02, 1.62, .5), '#ffd93b', n=14); b(A, .07, (-1.2, 1.6, .54), '#ff8a3d', (1.4, .6, 1), 8)
A = M['cible3'] = Atelier(734) # la culotte en or de mémé, ouverte vers le ciel entre deux poteaux
with A.at((0, 1.62, 0)):
    culotte(A, ORC, ORF, -1, 1.12, ORF); [b(A, .16, (math.sin(a) * 1.17, .1, math.cos(a) * 1.17), '#fff3c0', (1, .8, 1), 10) for a in np.arange(22) / 22 * TAU]
    for x, y, s in ((-.72, -.62, 1), (.74, -.56, 1.1), (0, -1.22, .9)): gonfle(A, lambda t: (.98 * math.sin(t) ** 3 * .2 * s, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16.5 * .2 * s), .06, '#ff5f8f', (x, y, 1.02 if x else 1.0), 24, 8, (0, x * .8, 0))
for s in (-1, 1): tb(A, [(s * 1.62, -.3, 0), (s * 1.62, 1.2, 0), (s * 1.62, 2.1, 0)], .15, '#ff6f8f', 16, 5); b(A, .24, (s * 1.62, 2.2, 0), ORC, n=18); tb(A, [(s * 1.6, 1.95, 0), (s * 1.02, 1.62, 0)], .06, '#ffffff', 8, 2); b(A, .46, (s * 1.62, 0, 0), VERTS_, (1, .3, 1), 12)
# ---------- Linge des grandes cordes : accroché à y = 0 ----------
CH = [(.0, 0), (.42, 0), (.95, -.36), (.72, -.78), (.46, -.6), (.46, -1.5), (-.46, -1.5), (-.46, -.6), (-.72, -.78), (-.95, -.36), (-.42, 0)]
A = M['linge0'] = Atelier(740); plat(A, CH, .13, LINGE, centre=(0, -.55)); [b(A, .05, (0, -.35 - i * .28, .14), '#b8b8c8', n=8) for i in range(4)]
A = M['linge1'] = Atelier(741); plat(A, [(0, 0), (.6, 0), (.62, -.28), (.25, -.62), (.16, -.84), (-.16, -.84), (-.25, -.62), (-.62, -.28), (-.6, 0)], .12, LINGE, centre=(0, -.35)); tb(A, [(-.58, -.07, .05), (0, -.09, .13), (.58, -.07, .05)], .05, '#c4c4d2', 8, 4)
A = M['linge2'] = Atelier(742); plat(A, [(0, 0), (.22, 0), (.24, -.8), (.72, -1.02), (.72, -1.3), (.4, -1.4), (-.2, -1.3), (-.24, -.9), (-.22, 0)], .13, LINGE, centre=(.02, -1.02), n=80, m=14); [tb(A, [(-.23, -.12 - i * .16, .06), (0, -.12 - i * .16, .1), (.23, -.12 - i * .16, .06)], .045, '#c4c4d2', 8, 3) for i in range(2)]
A = M['linge3'] = Atelier(743); plat(A, [(0, 0), (.46, 0), (.56, -1.75), (.12, -1.75), (0, -.62), (-.12, -1.75), (-.56, -1.75), (-.46, 0)], .13, LINGE, centre=(0, -.4), n=80, m=14); tb(A, [(-.45, -.09, .05), (0, -.1, .12), (.45, -.09, .05)], .05, '#c4c4d2', 8, 4)
A = M['linge4'] = Atelier(744); plat(A, [(0, -.1), (.28, 0), (.4, -.35), (.3, -.7), (.85, -1.7), (0, -1.82), (-.85, -1.7), (-.3, -.7), (-.4, -.35), (-.28, 0)], .13, LINGE, centre=(0, -.85)); tb(A, [(-.3, -.7, .06), (0, -.72, .13), (.3, -.7, .06)], .055, '#c4c4d2', 8, 4)
A = M['pince'] = Atelier(745); [bx(A, .12, .42, .1, (0, 0, s * .06), '#ffb52e', (s * .1, 0, 0), .05) for s in (-1, 1)]
# ---------- Mamies, chat, pigeon ----------
def mamie(A, robe, peau, chev, k): # buste accoudé ; les coudes sont à y = 0
    b(A, .62, (0, -.05, -.12), robe, (1.05, 1.0, .75), 24); [b(A, .1, (x, y, z), CREME, n=8) for x, y, z in ((-.3, .15, .32), (.25, .3, .3), (0, -.05, .38), (.42, -.02, .22))]; b(A, .44, (0, .86, .02), peau, (1.02, 1, .95), 26); b(A, .47, (0, 1.0, -.1), chev, (1.04, .92, .95), 24); b(A, .27, (0, 1.5, -.12), chev, n=18)
    [b(A, .15, (s * (.4 - .1 * abs(i)), 1.12 + .12 * i, .22 - .06 * i), chev, n=10) for s in (-1, 1) for i in range(3)]; b(A, .11, (0, .82, .46), fonce(peau, .9), n=10)
    for s in (-1, 1): b(A, .1, (s * .17, .92, .4), '#ffffff', (1, 1.1, .5), 12); b(A, .055, (s * .16, .92, .455), ENCRE, n=8); tore(A, .15, .025, (s * .17, .92, .45), ('#ff5f8f', '#4f8df0', '#ffb52e')[k], 1, 20, (PI / 2, 0, 0)); b(A, .1, (s * .29, .75, .32), '#ff9f9f', (1, .7, .5), 10)
    tb(A, [(-.14, .68, .4), (0, .61, .43), (.14, .68, .4)], .035, '#c8405a', 8, 4); tb(A, [(-.5, .22, 0), (-.72, .05, .3), (-.3, .02, .5)], [.17, .14, .11], robe, 12, 5); b(A, .13, (-.24, .04, .52), peau, n=10); tore(A, .4, .07, (0, .46, .0), CREME, 1, 24)
    tb(A, [(.5, .22, 0), (.86, .4, .1), (.86, .95, .15)], [.17, .14, .11], robe, 12, 5); b(A, .14, (.86, 1.05, .16), peau, n=10)
    if k == 0: tb(A, [(.42, 1.2, .2), (.86, 1.2, .2), (1.3, 1.2, .2)], .13, BOISC_, 14, 3); [b(A, .08, (x, 1.2, .2), '#ff6f61', (1.5, 1, 1), 8) for x in (.24, 1.48)]
    if k == 1: tb(A, [(.86, .95, .2), (.86, 1.5, .2)], .05, BOIS, 8, 2); b(A, .3, (.86, 1.78, .2), '#4a4a68', (1, 1, .22), 20)
    if k == 2: plat(A, [(0, 0), (.5, -.1), (.42, -.7), (-.02, -.62)], .06, '#ffffff', (.84, 1.3, .24))
for k, a in enumerate((('#8f7af0', PEAU[0], '#f4f1ff'), ('#ff7f8f', PEAU[2], '#d8d4ea'), ('#3fb8a8', PEAU[1], '#ffffff'))): mamie(M.setdefault(f'mamie{k}', Atelier(750 + k)), *a, k)
A = M['chat'] = Atelier(755); b(A, .42, (0, .36, 0), '#ff9f4a', (.95, 1, .9), 20); b(A, .32, (0, .92, .1), '#ff9f4a', (1.1, .95, 1), 20); b(A, .24, (0, .32, .24), CREME, (1, 1.2, .8), 14); [lt(A, [(.12, 0), (.08, .12), (.0005, .24)], '#ff9f4a', (s * .2, 1.12, .08), 12, 2, (0, 0, -s * .3)) for s in (-1, 1)]; [b(A, .06, (s * .13, .97, .38), ENCRE, (1, 1.3, .6), 9) for s in (-1, 1)]; b(A, .045, (0, .87, .43), '#ff6f8f', n=8); tb(A, [(.25, .1, -.2), (.7, .15, -.1), (.75, .6, 0), (.6, .85, 0)], .09, '#f08530', 10, 5); [b(A, .12, (s * .17, .07, .3), CREME, (1, .7, 1.2), 10) for s in (-1, 1)]
A = M['pigeon'] = Atelier(756); b(A, .26, (0, .3, 0), '#aab4e0', (.9, .9, 1.35), 16); b(A, .16, (0, .58, .24), '#7f8cc8', n=14); lt(A, [(.05, 0), (.0005, .14)], '#ffb52e', (0, .56, .38), 8, 1, (PI / 2, 0, 0)); [b(A, .035, (s * .1, .62, .34), ENCRE, n=7) for s in (-1, 1)]; [b(A, .2, (s * .2, .34, -.05), '#d5dbf5', (.35, .7, 1.3), 12) for s in (-1, 1)]; b(A, .14, (0, .3, -.4), '#7f8cc8', (.9, .4, 1.4), 10); [tb(A, [(s * .08, .1, .02), (s * .08, 0, .04)], .025, '#ff8a5c', 6, 1) for s in (-1, 1)]
# ---------- Cour : arbre, massif, banc, vélo de linge, nuage ----------
A = M['arbre'] = Atelier(760); tb(A, [(0, -.2, 0), (.1, 1.4, 0), (-.05, 2.8, 0)], [.42, .27, .24], BOIS, 18, 5); [b(A, r, p, c, (1.05, .92, 1), 26) for p, r, c in (((0, 4.2, 0), 1.5, '#5cc85a'), ((-1.1, 3.7, .3), 1.1, '#4fba55'), ((1.15, 3.8, .1), 1.1, '#6fd65f'), ((.2, 5.2, -.1), 1.1, '#86e06a'))]; [b(A, .17, (x + math.sin(t) * r * 1.02, y + h * r * .9, math.cos(t) * r * .97 * math.sqrt(1 - h * h)), '#ff5f5f', n=10) for x, y, r, t, h in ((0, 4.2, 1.5, .1, -.2), (0, 4.2, 1.5, .75, .1), (0, 4.2, 1.5, -.6, .25), (-1.1, 3.95, 1.1, -.7, -.1), (-1.1, 3.95, 1.1, -1.9, .1), (1.15, 3.9, 1.1, .9, -.1), (1.15, 3.9, 1.1, 1.9, .2), (.2, 5.2, 1.1, .2, .2), (.2, 5.2, 1.1, 2.6, .1), (0, 4.2, 1.5, 3.1, -.1))]
A = M['massif'] = Atelier(761); bx(A, 3.6, .6, 1.1, (0, .28, 0), '#e8764f', e=.2); bx(A, 3.8, .2, 1.3, (0, .58, 0), CREME, e=.09); [b(A, .42, (x, .82, z), (VERTS_, VERTC)[i % 2], (1.1, .85, 1), 14) for i, (x, z) in enumerate(((-1.4, 0), (-.7, .1), (0, -.05), (.7, .1), (1.4, 0)))]; [fleur(A, (-1.5 + i * .5, .95, .2 * math.sin(i * 2)), 1.25, ('#ff5f8f', '#ffd23f', '#ffffff', '#b07fff')[i % 4]) for i in range(7)]
A = M['banc'] = Atelier(762); [bx(A, 2.6, .14, .28, (0, .62, z), BOISC_, e=.06) for z in (-.3, 0, .3)]; [bx(A, 2.6, .26, .12, (0, y, -.48), BOISC_, (-.12, 0, 0), .05) for y in (.95, 1.28)]; [tb(A, [(s * 1.05, 0, .35), (s * 1.05, .55, .3), (s * 1.05, .55, -.45), (s * 1.05, 1.4, -.55)], .08, '#4f8df0', 10, 5) for s in (-1, 1)]
A = M['nuage'] = Atelier(763); [b(A, r, p, '#ffffff', (1.15, .7, 1), 22) for p, r in (((0, 0, 0), 2.2), ((-2.4, -.3, .2), 1.6), ((2.5, -.25, 0), 1.7), ((-.9, .8, -.2), 1.5), ((1.2, .9, -.1), 1.4), ((4.2, -.5, 0), 1.0), ((-4.0, -.5, 0), .95))]
A = M['bulle'] = Atelier(764); b(A, .5, (0, 0, 0), '#ffffff', n=12)

ESSAI = 'essai' in sys.argv; MAT = materials(); objs = []; Sc = cycles(48); N = 16 if ESSAI else 96
for i, (n, A) in enumerate(M.items()):
    for o in A.build(n, MAT): o.location = (i * 320, 0, 0); objs.append(o); o.visible_shadow = not o.name.endswith('lumiere')
for m in MAT.values(): n = m.node_tree.nodes['Principled BSDF'].inputs['Normal']; [m.node_tree.links.remove(l) for l in list(n.links)]
log('sommets', sum(len(o.data.vertices) for o in objs), {o.name: len(o.data.vertices) for o in objs if len(o.data.vertices) > 7000})
W = bpy.data.worlds.new('ciel'); Sc.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[1].default_value = 1.05
nt = W.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mr = nt.nodes.new('ShaderNodeMapRange'); cr = nt.nodes.new('ShaderNodeValToRGB'); mr.inputs['From Min'].default_value = -1; e = cr.color_ramp.elements
e[0].position = .3; e[0].color = (*lin('#ffe0b8'), 1); e[1].position = .75; e[1].color = (*lin('#cfe4ff'), 1); nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
so = sun((-12, 26, 18), '#fff0d2', 2.8); so.hide_render = True; cuire(objs, 'jourA', ('DIRECT', 'INDIRECT'), N); log('cuisson 1'); so.hide_render = False; bg.inputs[1].default_value = 0; cuire(objs, 'jourB', ('INDIRECT',), N); log('cuisson 2')
for o in objs:
    if 'lumiere' in o.name: continue
    me = o.data; me.color_attributes.new('jour', 'FLOAT_COLOR', 'POINT'); c = combler(me, lire(me, 'jourA') + lire(me, 'jourB'))
    if o.name.split('_')[0] in ('bulle', 'sangle', 'anneau', 'cape', 'pince', 'slip', 'parachute', 'slipbord', 'toilebord', 'drap', 'linge0', 'linge1', 'linge2', 'linge3', 'linge4'): m = c.mean(0); c = (c * .35 + m * .65 if o.name.split('_')[0] in ('slip', 'parachute', 'slipbord', 'toilebord', 'cape') else np.tile(m, (len(c), 1))).astype(np.float32)  # ils tournent : lumière presque égale partout
    me.color_attributes['jour'].data.foreach_set('color', np.concatenate([c, np.ones((len(c), 1), np.float32)], 1).ravel())
exporter(objs, os.path.join(HERE, '..', 'public', 'brume3d', 'slip'), ('jour',), nom=lambda o: o.name.rsplit('_', 1)[0]); log('exporté')
