# Matières réalistes communes aux décors des mini-jeux : bois, pierre, sable, herbe, écorce, tissu, neige, biscuit… Une seule image par matière, valable pour toutes les couleurs.
# Rouge et vert : pente du relief ; bleu : clair ou foncé (128 = neutre). La couleur vient du modèle (« teinte »), le jeu projette l'image sur les trois côtés (public/js/brume/matieres.js).
# python textures_reelles.py [matière…]   (demande numpy, scipy, pillow)  ->  public/brume3d/r-*.webp
import sys, os, math
from PIL import ImageDraw
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'textures_avenue.py'), encoding='utf8').read().split('\n# Briques')[0])
QUOI = sys.argv[1:]; norme = lambda a: (a - a.mean()) / (a.std() + 1e-6)
def sortir(nom, haut, clair, force):
    """haut : relief en points ; clair : écart de clarté autour de 0"""
    dx = (np.roll(haut, -1, 1) - np.roll(haut, 1, 1)) * .5 * force; dy = (np.roll(haut, -1, 0) - np.roll(haut, 1, 0)) * .5 * force; k = 1 / np.sqrt(dx * dx + dy * dy + 1)
    im = np.stack([-dx * k * .5 + .5, dy * k * .5 + .5, np.clip(.5 + clair - clair.mean(), 0, 1)], -1); Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(os.path.join(DST, f'r-{nom}.webp'), quality=84, method=6); print(nom, round(float(clair.std()), 3), flush=True)
B = lambda *e: nuage(N, *e)
def etire(sx, sy): return norme(flou(R.normal(size=(N, N)).astype(np.float32), (sy, sx)))
def plisse(a, w): # déplace une image selon un bruit
    wx, wy = B((60, 1), (20, .4)) * w, B((60, 1), (20, .4)) * w; from scipy.ndimage import map_coordinates; return map_coordinates(a, [Y + wy, X + wx], order=1, mode='wrap')
def crete(s): a = np.abs(B((s, 1))); return 1 - np.clip(a / 1.4, 0, 1)
def cellules(n, tremble=.45, seed=3):
    """distance au premier et au deuxième voisin, numéro de la cellule"""
    from scipy.spatial import cKDTree
    r = np.random.default_rng(seed); g = np.stack(np.meshgrid(np.arange(n), np.arange(n)), -1).reshape(-1, 2) + .5 + r.uniform(-tremble, tremble, (n * n, 2)); g = g / n * N; P = np.concatenate([g + (i * N, j * N) for i in (-1, 0, 1) for j in (-1, 0, 1)])
    d, k = cKDTree(P).query(np.stack([X.ravel(), Y.ravel()], 1), 2, workers=-1); return d[:, 0].reshape(N, N) * n / N, d[:, 1].reshape(N, N) * n / N, (k[:, 0] % (n * n)).reshape(N, N)
def traits(nb, long, large, angle, dangle, courbe=.3, feuille=False, seed=5):
    """brins ou feuilles peints les uns sur les autres : clarté et relief"""
    r = np.random.default_rng(seed); im = Image.new('L', (N, N), 40); h = Image.new('L', (N, N), 30); d, e = ImageDraw.Draw(im), ImageDraw.Draw(h)
    for i in range(nb):
        x, y = r.uniform(0, N, 2); a = r.normal(angle, dangle); L = long * r.uniform(.6, 1.3); w = large * r.uniform(.7, 1.3); b = a + r.normal(0, courbe); k = i / nb; c = int(60 + 120 * k * r.uniform(.75, 1.1) + r.uniform(-14, 14)); z = int(40 + 190 * k)
        m = (x + math.cos(a) * L * .5, y + math.sin(a) * L * .5); f = (m[0] + math.cos(b) * L * .5, m[1] + math.sin(b) * L * .5); nx, ny = -math.sin(a) * w, math.cos(a) * w
        for ox in ((0, -N, N) if min(x, f[0]) < long or max(x, f[0]) > N - long else (0,)):
            for oy in ((0, -N, N) if min(y, f[1]) < long or max(y, f[1]) > N - long else (0,)):
                A, M_, F, G, D = [(p[0] + ox, p[1] + oy) for p in ((x, y), m, f, (m[0] + nx, m[1] + ny), (m[0] - nx, m[1] - ny))]
                d.polygon([A, G, F, M_], fill=min(255, c + 16)); d.polygon([A, M_, F, D], fill=max(0, c - 16)); e.polygon([A, G, F, M_], fill=min(255, z + 10)); e.polygon([A, M_, F, D], fill=z)
                if feuille: d.line([A, M_, F], fill=min(255, c + 45), width=1)
    v = lambda q: np.asarray(q, np.float32) / 255
    return v(im), flou(v(h), .7)
f1, f2 = B((1.1, 1), (2.6, .8)), B((7, 1), (18, 1)); gros = B((90, 1), (40, .7)); T = {}
def bois():
    g = etire(110, 1.3); g2 = etire(70, 3.5); g3 = etire(160, 22); v = plisse(np.sin(Y / N * 62 + g3 * 3.4), 6); p = np.clip(etire(16, .8) - 1.5, 0, 2); sortir('bois', g * .35 + v * .3 - p * .9, g * .045 + g2 * .04 + v * .055 - p * .12 + gros * .03, 1.0)
def planche(): # bois peint, usé
    g = etire(120, 1.2); g2 = etire(60, 6); sortir('peint', g * .3 + g2 * .25, g * .022 + g2 * .024 + gros * .025, .9)
def pierre():
    a = (g1.mean(-1) - 1); b = B((3, 1), (12, 1.2), (40, 1)); tr = np.clip(B((2.2, 1)) - 1.7, 0, 2); fi = fissures(N, 9, 260); sortir('pierre', a * 3 + b * .8 - tr * 1.4 - fi * 1.6, a * .5 + b * .035 + gros * .035 - tr * .12 - fi * .16, 1.0)
def rocaille():
    a = plisse(crete(46), 14); b = plisse(crete(17), 8); c = B((2, 1), (6, 1)); s = plisse(np.sin(Y / N * 6.2832 * 7 + B((70, 1)) * 2), 10); h = a * 9 + b * 4 + s * 1.2 + c * .5; sortir('rocaille', -h, -norme(h) * .07 + c * .035 + gros * .04 + s * .02, .62)
def sable():
    v = np.sin((Y / N * 6.2832 * 9 + B((60, 1), (120, .8)) * 1.6)); gr = R.random((N, N)); g = f1 * .55 + norme(flou((gr > .985).astype(np.float32), .7)) * .28; sortir('sable', g * .6 + v * 1.7 + f2 * .7, g * .05 + v * .022 + f2 * .02 + gros * .03, .9)
def terre():
    d1, d2, k = cellules(34); m = np.clip((d2 - d1) * 3, 0, 1); t = R.normal(0, 1, 34 * 34)[k]; sortir('terre', m * 2.4 * (t > -.3) + f2 * 1.4 + f1 * .5, m * .06 * (t > -.3) + t * .02 + f1 * .035 + f2 * .04 + gros * .04, .8)
def herbe():
    c, h = traits(15000, 46, 2.6, -1.57, .75); sortir('herbe', h * 11, (c - .5) * .62 + gros * .035, .8)
def gazon():
    c, h = traits(26000, 26, 1.9, -1.57, .9, seed=8); sortir('gazon', h * 7, (c - .5) * .42 + gros * .03, .7)
def feuillage():
    c, h = traits(5200, 62, 15, 1.2, 1.9, .5, True); sortir('feuillage', h * 26, (c - .5) * .8, .8)
def ecorce():
    a = plisse(1 - np.abs(etire(9, 46)) / 1.6, 9); b = etire(3, 20); a = np.clip(a, 0, 1); j = np.exp(-((plisse(Y, 24) % 128 - 64) / 5) ** 2) * (B((30, 1)) > .3); h = -a * 7 + b * .9 - flou(j, 2) * 3; sortir('ecorce', h, norme(h) * .085 + f1 * .025 + gros * .03, .75)
def tissu():
    n = 128; u, v = X / N * n, Y / N * n; q = (np.floor(u) + np.floor(v)) % 2; a = np.sin((u % 1) * np.pi) ** .6; b = np.sin((v % 1) * np.pi) ** .6; h = np.where(q, a * (.55 + .45 * b), b * (.55 + .45 * a)); fl = etire(1, 40) * .5 + etire(40, 1) * .5; sortir('tissu', h * 1.8 + f2 * .8, (h - .6) * .22 + fl * .025 + f2 * .015 + gros * .012, .9)
def eponge(): # éponge, tissu éponge
    c, h = traits(30000, 15, 3.2, 0, 3, 1.2, seed=11); sortir('bouclette', h * 7, (c - .5) * .34 + gros * .015, .8)
def metal():
    r = etire(90, .8) * .5; t = B((5, 1), (16, 1)); sortir('metal', r * .12 + gros * .5, r * .018 + t * .012 + gros * .02, .8)
def lisse():
    p = B((5, 1), (9, 1)); sortir('lisse', p * .16 + gros * .35, p * .006 + gros * .02 + f2 * .008, 1.0)
def email(): # carrelage, porcelaine : presque plat, légères ondulations
    sortir('email', B((26, 1), (60, 1)) * .9, gros * .014 + B((1, 1)) * .006, 1.0)
def crepi():
    a = B((4, 1), (9, 1.2)); sortir('crepi', np.clip(a, -1, 1.2) * 1.5 + f1 * .3, a * .03 + f1 * .018 + gros * .035 + coule * .018, .9)
def neige():
    d = B((9, 1), (30, 1.4), (70, 1.6)); br = norme(flou((R.random((N, N)) > .994).astype(np.float32), .6)); sortir('neige', d * 3 + f1 * .5, d * .016 + br * .04 + f1 * .018, .55)
def glace():
    r = np.random.default_rng(12); im = Image.new('L', (N, N), 0); d = ImageDraw.Draw(im)
    for _ in range(520):
        x, y = r.uniform(0, N, 2); q = r.uniform(80, 500); a = r.uniform(0, 360); s = r.uniform(12, 60); c = int(r.uniform(50, 230))
        for ox in (-N, 0, N):
            for oy in (-N, 0, N): d.arc((x - q + ox, y - q + oy, x + q + ox, y + q + oy), a, a + s, fill=c, width=1)
    u = flou(np.asarray(im, np.float32) / 255, .5); sortir('glace', -u * 1.4 + B((50, 1)) * .8, u * .30 + B((20, 1), (60, 1)) * .03, .8)
def papier():
    a = etire(4, 1.2) + etire(1.2, 4); sortir('papier', f1 * .35 + a * .2 + f2 * .3, f1 * .012 + a * .008 + gros * .012, .9)
def toile(): # toile de peintre
    n = 96; u, v = X / N * n, Y / N * n; q = (np.floor(u) + np.floor(v)) % 2; a = np.sin((u % 1) * np.pi); b = np.sin((v % 1) * np.pi); h = np.where(q, a, b); sortir('toile', h * 3 + f2 * .5, (h - .6) * .12 + f1 * .015 + gros * .012, .8)
def biscuit():
    t = np.clip(B((3.2, 1)) - 1.15, 0, 1.4); t2 = np.clip(B((9, 1)) - 1.5, 0, 1.2); m = B((3, 1), (7, 1), (24, 1)); sortir('biscuit', m * 1.3 - t * 3.4 - t2 * 4 + f1 * .4, m * .035 - t * .13 - t2 * .10 + f1 * .025 + gros * .05, .85)
def mie(): # pain, éponge de bain, génoise
    d1, d2, k = cellules(30, .5); d3, d4, k2 = cellules(74, .5, 9); q = R.uniform(.15, .75, 900)[k]; q2 = R.uniform(.1, .6, 74 * 74)[k2]; h = np.clip((d1 - q * .62) * 5, -1, 0) * 1 + np.clip((d3 - q2 * .6) * 5, -1, 0) * .5; h = flou(h, 1); sortir('mie', h * 6 + f2 * .7, h * .24 + f1 * .02 + gros * .03, .8)
def creme():
    s = plisse(np.sin(Y / N * 6.2832 * 11), 16); b = np.clip(B((2.4, 1)) - 2, 0, 1); sortir('creme', s * 1.1 + f2 * .9 - b * 2, s * .012 + f2 * .012 - b * .10 + gros * .012, .8)
def sucre():
    d1, d2, k = cellules(170, .5); t = R.normal(0, 1, 170 * 170)[k]; sortir('sucre', (1 - d1) * 2.6 + t * .5, t * .05 + (.5 - d1) * .09, .7)
def peau(): # cuir, écailles fines, peau d'animal
    d1, d2, k = cellules(80, .45); m = np.clip((d2 - d1) * 2.4, 0, 1); sortir('peau', m * 1.7 + f2 * .7, (m - .6) * .07 + f2 * .02 + gros * .035, .8)
def poil():
    c, h = traits(24000, 54, 1.7, 1.57, .32, .25, seed=14); sortir('poil', h * 8, (c - .5) * .42 + gros * .03, .7)
def plume():
    c, h = traits(2600, 110, 30, 1.57, .16, .1, True, 15); sortir('plume', h * 16, (c - .5) * .42 + gros * .02, .6)
def paille():
    c, h = traits(9000, 130, 3.4, 1.57, .3, .15, seed=16); sortir('paille', h * 9, (c - .5) * .6 + gros * .03, .8)
def carton():
    sortir('beton', (g2.mean(-1) - 1) * 4 + f2 * .6, (g2.mean(-1) - 1) * .6 + gros * .04 + sal * .015, .9)
F = dict(bois=bois, peint=planche, pierre=pierre, rocaille=rocaille, sable=sable, terre=terre, herbe=herbe, gazon=gazon, feuillage=feuillage, ecorce=ecorce, tissu=tissu, bouclette=eponge, metal=metal, lisse=lisse, email=email, crepi=crepi, neige=neige, glace=glace, papier=papier, toile=toile, biscuit=biscuit, mie=mie, creme=creme, sucre=sucre, peau=peau, poil=poil, plume=plume, paille=paille, beton=carton)
for k in QUOI or F: F[k]()
